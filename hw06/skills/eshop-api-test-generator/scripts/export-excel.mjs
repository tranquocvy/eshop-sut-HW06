import ExcelJS from 'exceljs';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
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

function addTests(workbook, doc, results) {
  const sheet = workbook.addWorksheet('Test Cases');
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

function addSummary(workbook, doc, run) {
  const sheet = workbook.addWorksheet('Summary');
  sheet.columns = [{ header: 'Metric', width: 44 }, { header: 'Value', width: 86 }];
  const approved = doc.cases.filter((test) => test.status === 'APPROVED');
  const recordedManual = approved.filter((test) => test.execution.mode === 'MANUAL' && test.execution.note).length;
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

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { fixture: fixtureOption, out: { type: 'string' }, results: { type: 'string' } },
  });
  requireArgs(positionals, values, ['out']);
  const doc = loadCases(positionals[0], { fixture: values.fixture, ready: true });
  const run = values.results ? readJson(values.results) : null;
  if (run && (run.apiId !== doc.apiId || run.casesRevision !== collectionMarker(doc))) {
    throw new Error('Newman results do not refer to the current revision of these cases');
  }
  const results = new Map((run?.results ?? []).map((test) => [test.caseId, test]));
  const approved = new Set(doc.cases.filter((test) => test.status === 'APPROVED' && test.execution.mode !== 'MANUAL')
    .map((test) => test.id));
  if (run && (results.size !== run.cases || results.size !== run.results.length ||
      [...results.keys()].some((id) => !approved.has(id)))) {
    throw new Error('Newman results have unexpected case IDs or counts');
  }
  const workbook = new ExcelJS.Workbook();
  addTests(workbook, doc, results);
  addSummary(workbook, doc, run);
  mkdirSync(dirname(values.out), { recursive: true });
  await workbook.xlsx.writeFile(values.out);
  console.log('Wrote Excel for ' + doc.apiId + ' with ' + doc.cases.length + ' case row(s)');
}

try { await main(); } catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
