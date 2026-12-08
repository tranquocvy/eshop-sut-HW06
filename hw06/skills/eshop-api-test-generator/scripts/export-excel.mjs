import ExcelJS from 'exceljs';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  collectionMarker, fixtureOption, knownBugsOf, loadCases, readJson, requireArgs,
} from './generate.mjs';

function style(sheet, wrap = false) {
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF184B61' } };
  header.height = 24;
  if (wrap) {
    sheet.eachRow((row, index) => {
      if (index > 1) row.alignment = { vertical: 'top', wrapText: true };
    });
  }
}

const text = (value) => value == null ? '' : JSON.stringify(value);

function addTests(workbook, doc, results, sheetName) {
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = [
    ['Case ID', 16], ['Title', 36], ['Techniques', 20], ['Preconditions', 32], ['Steps', 42],
    ['Request', 42], ['Expected', 42], ['Oracle', 15], ['Oracle references and reason', 42],
    ['Source', 14], ['Prompt IDs', 16], ['Case status', 15], ['Audit verdict', 16], ['Audit reason', 34],
    ['Student revision', 34], ['Known Issue', 24], ['Mode', 12], ['Actual HTTP / assertions', 36], ['Execution', 14],
  ].map(([header, width]) => ({ header, width }));
  for (const test of doc.cases) {
    const actual = results.get(test.id);
    const manual = test.execution.mode === 'MANUAL';
    const request = { ...doc.endpoint, ...test.request };
    sheet.addRow([
      test.id, test.title, test.techniques.join(', '), test.preconditions.join('\n'), manual ? '' : text(test.steps),
      manual ? request.method + ' ' + request.path : text(request), text(test.expected), test.oracle,
      [...test.oracleRefs, test.oracleReason].filter(Boolean).join('\n'), test.source,
      test.sourcePrompts.join(', '), test.status, test.audit.verdict ?? '', test.audit.reason ?? '',
      test.audit.revision ?? '', knownBugsOf(test).map(({ issue }) => issue).join(', '), test.execution.mode,
      actual?.assertions.map((check) => check.id + ': ' + check.result + ' (HTTP ' +
        (check.httpStatus ?? '—') + ')').join('\n') ?? test.execution.note ?? '',
      actual?.result ?? (manual && test.execution.note ? 'MANUAL' : 'NOT RUN'),
    ]);
  }
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columns.length } };
  style(sheet, true);
}

function countManual(doc) {
  return doc.cases.filter((test) => test.status === 'APPROVED' &&
    test.execution.mode === 'MANUAL' && test.execution.note).length;
}

function addSummary(workbook, doc, run) {
  const sheet = workbook.addWorksheet('Summary');
  sheet.columns = [{ header: 'Metric', width: 44 }, { header: 'Value', width: 86 }];
  const approved = doc.cases.filter((test) => test.status === 'APPROVED');
  const recordedManual = countManual(doc);
  sheet.addRows([
    ['API', doc.apiId],
    ['AI cases generated', doc.cases.filter((test) => test.source === 'AI').length],
    ['Student cases', doc.cases.filter((test) => test.source === 'STUDENT').length],
    ['Approved cases', approved.length],
    ['Excluded cases', doc.cases.filter((test) => test.status === 'EXCLUDED').length],
    ['Newman executed cases', run?.cases ?? 0],
    ['Manual cases with recorded results', recordedManual],
    ['Pass', run?.passedCases ?? 0],
    ['Fail', run?.failedCases ?? 0],
    ['Skipped cases', run?.skippedCases ?? 0],
    ['Not run (approved cases)', approved.length - (run?.cases ?? 0) - recordedManual],
    ['Passed assertions', run?.passedAssertions ?? 0],
    ['Failed assertions', run?.failedAssertions ?? 0],
    ['Missing assertions', run?.missingAssertions ?? 0],
    ['Skipped assertions', run?.skippedAssertions ?? 0],
    ['skipKnownBugs', run ? String(run.skipKnownBugs) : 'NOT RUN'],
  ]);
  for (const [issue, count] of Object.entries(run?.skippedIssues ?? {})) sheet.addRow(['Skipped assertions · ' + issue, count]);
  for (const test of doc.cases.filter((entry) => entry.oracle === 'CONVENTION')) {
    sheet.addRow(['CONVENTION · ' + test.id, test.oracleReason + ' · ' + test.oracleRefs.join(', ')]);
  }
  style(sheet, true);
}

function addCombinedSummary(workbook, exports) {
  const sheet = workbook.addWorksheet('Summary');
  sheet.columns = [
    ['API', 24], ['Total cases', 14], ['AI', 10], ['Student', 11], ['Executed (total)', 18],
    ['Newman executed', 18], ['Manual recorded', 17], ['Newman pass', 14], ['Newman fail', 14],
    ['Known bugs (issues)', 21], ['Strict results source', 73],
  ].map(([header, width]) => ({ header, width }));
  const totals = Array(9).fill(0);
  for (const { doc, run, reportSource } of exports) {
    const ai = doc.cases.filter((test) => test.source === 'AI').length;
    const student = doc.cases.filter((test) => test.source === 'STUDENT').length;
    const manual = countManual(doc);
    const issues = new Set(doc.cases.flatMap((test) => knownBugsOf(test).map(({ issue }) => issue)));
    const newman = run?.cases ?? 0;
    const counts = [doc.cases.length, ai, student, newman + manual, newman, manual,
      run?.passedCases ?? 0, run?.failedCases ?? 0, issues.size];
    counts.forEach((count, index) => { totals[index] += count; });
    sheet.addRow([doc.apiId, ...counts, reportSource]);
  }
  const lastApiRow = sheet.rowCount;
  const total = sheet.addRow(['Total', ...totals.map((result, index) => {
    const column = sheet.getColumn(index + 2).letter;
    return { formula: 'SUM(' + column + '2:' + column + lastApiRow + ')', result };
  })]);
  total.font = { bold: true };
  style(sheet, true);
}

function findStrictReports(directory, apiId, insideStrict = false) {
  const reports = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(directory, entry.name);
    const strict = insideStrict || entry.name === 'strict';
    if (strict && entry.name === apiId) {
      const summary = join(path, 'summary.json');
      if (existsSync(summary)) reports.push(summary);
    }
    reports.push(...findStrictReports(path, apiId, strict));
  }
  return reports;
}

function reportFor(casesPath, apiId) {
  const root = resolve(dirname(casesPath), '..', 'reports');
  if (!existsSync(root)) return null;
  const primary = join(root, apiId, 'summary.json');
  const login = join(root, 'fr02-known-bugs', 'strict', apiId, 'summary.json');
  if (apiId === 'fr02-login' && existsSync(login)) return login;
  const strict = findStrictReports(root, apiId)
    .map((file) => ({ file, modified: statSync(file).mtimeMs }))
    .sort((left, right) => right.modified - left.modified || left.file.localeCompare(right.file));
  return strict[0]?.file ?? (existsSync(primary) ? primary : null);
}

function loadExport(casesPath, { fixture, results }, combined) {
  const doc = loadCases(casesPath, { fixture, ready: true });
  const report = combined ? reportFor(casesPath, doc.apiId) : results;
  let run = report ? readJson(report) : null;
  let reportSource = run ? relative(resolve(dirname(casesPath), '..'), resolve(report)).replaceAll('\\', '/')
    : 'No saved strict results';
  if (run && (run.apiId !== doc.apiId || run.casesRevision !== collectionMarker(doc) ||
      (combined && run.skipKnownBugs !== false))) {
    const error = 'Newman results do not refer to the current revision of these cases';
    if (!combined) throw new Error(error);
    console.warn(doc.apiId + ': ' + error + ' or are not strict; exporting without Newman results.');
    run = null;
    reportSource = 'Omitted (revision or run mode mismatch)';
  }
  const actual = new Map((run?.results ?? []).map((test) => [test.caseId, test]));
  const approved = new Set(doc.cases.filter((test) => test.status === 'APPROVED' && test.execution.mode !== 'MANUAL')
    .map((test) => test.id));
  if (run && (actual.size !== run.cases || actual.size !== run.results.length ||
      [...actual.keys()].some((id) => !approved.has(id)))) {
    throw new Error(doc.apiId + ': Newman results have unexpected case IDs or counts');
  }
  return { doc, run, actual, reportSource };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { fixture: fixtureOption, out: { type: 'string' }, results: { type: 'string' } },
  });
  requireArgs(positionals, values, ['out'], Math.max(1, positionals.length));
  const combined = positionals.length > 1;
  if (combined && values.results) throw new Error('--results is for single-API exports');
  const exports = positionals.map((path) => loadExport(path, values, combined));

  const workbook = new ExcelJS.Workbook();
  if (combined) addCombinedSummary(workbook, exports);
  for (const { doc, run, actual } of exports) {
    addTests(workbook, doc, actual, combined ? 'Test Cases · ' + doc.apiId : 'Test Cases');
    console.log(doc.apiId + ': ' + doc.cases.length + ' case row(s), ' + actual.size + ' Newman result(s)');
    if (!combined) addSummary(workbook, doc, run);
  }
  mkdirSync(dirname(values.out), { recursive: true });
  await workbook.xlsx.writeFile(values.out);
  console.log('Wrote ' + workbook.worksheets.length + ' sheets to ' + values.out);
}

try { await main(); } catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
