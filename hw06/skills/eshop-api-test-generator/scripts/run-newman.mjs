import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  collectionMarker, csvName, expectedCheckIds, fixtureOption, knownBugIssues, loadCases,
  readJson, renderCsv, requireArgs, segmentName, segmentsOf, stepsOf, writeJson,
} from './generate.mjs';

const require = createRequire(import.meta.url);
const newman = require.resolve('newman/bin/newman.js');

function validateEnvironment(path) {
  const env = readJson(path);
  const enabled = new Map(env.values.filter((item) => item.enabled !== false).map((item) => [item.key, item.value]));
  if (!enabled.get('studentId')) throw new Error('Environment must provide studentId');
  const baseUrl = new URL(enabled.get('baseUrl'));
  if (!['localhost', '127.0.0.1', '[::1]'].includes(baseUrl.hostname) ||
      !['http:', 'https:'].includes(baseUrl.protocol) || baseUrl.username || baseUrl.password ||
      baseUrl.pathname !== '/' || baseUrl.search || baseUrl.hash) {
    throw new Error('Use the loopback baseUrl of the isolated EShop instance');
  }
}

function checkArtifacts(doc, options, segments) {
  const collection = readJson(options.collection);
  if (!collection.item?.some((item) => item.name === doc.apiId && item.description === collectionMarker(doc))) {
    throw new Error('Shared collection is missing or stale for ' + doc.apiId + '; rebuild from the approved JSON');
  }
  for (const { mode, cases } of segments) {
    if (mode === 'csv') {
      const file = join(options['data-dir'], csvName(doc.apiId));
      if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== renderCsv(cases)) {
        throw new Error('CSV no longer matches approved cases; rebuild the artifacts');
      }
    }
  }
}

function summarizeSegment(raw, segment, skip, unskipCases, reportName) {
  const actual = new Map();
  for (const execution of raw.run.executions) {
    for (const assertion of execution.assertions ?? []) {
      const match = /^\[([A-Z0-9-]+)\] ([a-z0-9-]+:[a-z0-9-]+)(?: \(Issue (.+)\))?$/.exec(assertion.assertion);
      if (!match) throw new Error('Unexpected assertion name in ' + reportName);
      const [, caseId, checkId, reportedIssue] = match;
      const mapKey = caseId + ' ' + checkId;
      if (actual.has(mapKey)) throw new Error('Duplicate assertion in run: ' + mapKey);
      actual.set(mapKey, {
        result: assertion.skipped ? 'SKIPPED' : assertion.error ? 'FAIL' : 'PASS',
        httpStatus: execution.response?.code ?? null,
        reportedIssue,
      });
    }
  }
  const results = segment.cases.map((test) => {
    const issues = knownBugIssues(test);
    const assertions = stepsOf(test).flatMap((step) => expectedCheckIds(step).map((id) => {
      const checkId = step.id + ':' + id;
      const mapKey = test.id + ' ' + checkId;
      const { reportedIssue, ...observation } = actual.get(mapKey) ?? { result: 'MISSING', httpStatus: null };
      actual.delete(mapKey);
      const issue = ['FAIL', 'SKIPPED'].includes(observation.result) ? issues[checkId] ?? null : null;
      if (observation.result === 'SKIPPED' && (!skip || unskipCases.has(test.id) || !issue || reportedIssue !== issue)) {
        throw new Error('Unapproved skip: ' + mapKey);
      }
      return { id: checkId, ...observation, issue };
    }));
    const result = assertions.some(({ result }) => result === 'FAIL' || result === 'MISSING') ? 'FAIL'
      : assertions.some(({ result }) => result === 'SKIPPED') ? 'SKIPPED' : 'PASS';
    return { caseId: test.id, mode: segment.mode, result, assertions };
  });
  if (actual.size) throw new Error('Run included assertions outside the planned cases');
  return results;
}

function stats(results) {
  const assertions = results.flatMap((test) => test.assertions);
  const skipped = assertions.filter((check) => check.result === 'SKIPPED');
  return {
    cases: results.length,
    passedCases: results.filter((test) => test.result === 'PASS').length,
    failedCases: results.filter((test) => test.result === 'FAIL').length,
    skippedCases: results.filter((test) => test.result === 'SKIPPED').length,
    passedAssertions: assertions.filter((check) => check.result === 'PASS').length,
    failedAssertions: assertions.filter((check) => check.result === 'FAIL').length,
    missingAssertions: assertions.filter((check) => check.result === 'MISSING').length,
    skippedAssertions: skipped.length,
    skippedIssues: Object.fromEntries([...new Set(skipped.map((check) => check.issue))].map(
      (issue) => [issue, skipped.filter((check) => check.issue === issue).length],
    )),
  };
}

const redacted = '[REDACTED]';
const tokenKey = /^(?:x)?(?:token|accesstoken|refreshtoken|idtoken|authtoken|bearertoken|csrftoken|xsrftoken|sessiontoken|resettoken|jwt)$/i;
const jwt = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;

function isTokenKey(name) {
  return tokenKey.test(name.replace(/[-_]/g, ''));
}

function collectBodyTokens(body, tokens) {
  if (typeof body === 'string') {
    for (const value of body.match(jwt) ?? []) tokens.add(value);
    try { body = JSON.parse(body); } catch { return; }
  }
  if (typeof body !== 'object' || body === null) return;
  for (const [key, value] of Object.entries(body)) {
    if (isTokenKey(key) && typeof value === 'string' && value.trim()) {
      tokens.add(value);
    } else if (typeof value === 'object' && value !== null) {
      collectBodyTokens(value, tokens);
    }
  }
}

function collectHeaderTokens(headers, tokens) {
  for (const { key, value } of headers ?? []) {
    if (typeof key !== 'string' || typeof value !== 'string') continue;
    if (key.toLowerCase() === 'authorization') {
      const credential = value.trim().split(/\s+/).at(-1);
      if (credential) tokens.add(credential);
    } else if (isTokenKey(key) && value.trim()) {
      tokens.add(value);
    } else if (/^(?:set-)?cookie$/i.test(key)) {
      for (const pair of value.split(';')) {
        const [name, ...parts] = pair.trim().split('=');
        const cookie = parts.join('=');
        if (isTokenKey(name) && cookie) tokens.add(cookie);
      }
    }
    for (const match of value.match(jwt) ?? []) tokens.add(match);
  }
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '\x60': '&#x60;', '=': '&#x3D;' };
  return value.replace(/[&<>"'\x60=]/g, (char) => entities[char]);
}

function publishableHtml(html, raw) {
  const tokens = new Set();
  for (const { request, response } of raw.run.executions) {
    collectHeaderTokens(request?.header, tokens);
    collectHeaderTokens(response?.header, tokens);
    collectBodyTokens(request?.body?.raw, tokens);
    for (const { key, value } of request?.url?.query ?? []) {
      if (typeof key === 'string' && isTokenKey(key) && typeof value === 'string' && value) tokens.add(value);
    }
    const bytes = response?.stream?.data ?? response?.stream;
    if (Array.isArray(bytes)) collectBodyTokens(Buffer.from(bytes).toString('utf8'), tokens);
    else collectBodyTokens(response?.body, tokens);
  }

  const variants = new Set();
  for (const value of tokens) {
    const escapedJson = JSON.stringify(value).slice(1, -1);
    for (const representation of [value, escapedJson, encodeURIComponent(value)]) {
      variants.add(representation);
      variants.add(escapeHtml(representation));
    }
  }
  const credentialsRow = /<tr>\s*<td[^>]*>\s*Authorization\s*<\/td>\s*<td[^>]*>[\s\S]*?<\/td>\s*<\/tr>/gi;
  let output = html.replace(credentialsRow, '');
  for (const token of [...variants].sort((left, right) => right.length - left.length)) {
    output = output.replaceAll(token, redacted);
  }
  return output.replace(jwt, redacted);
}

function runSegment(doc, segment, options, output, unskipCases) {
  const skip = options['skip-known-bugs'];
  const kind = segmentName(doc.apiId, segment.mode);
  const scratch = mkdtempSync(join(tmpdir(), 'hw06-newman-'));
  const rawReport = join(scratch, 'results.json');
  const rawHtml = join(scratch, 'report.html');
  const html = join(output, segment.mode + '.html');
  const args = [
    newman, 'run', resolve(options.collection), '--environment', resolve(options.environment),
    '--folder', kind, '--env-var', 'skipKnownBugs=' + skip,
    '--env-var', 'CI_UNSKIP_CASES=' + [...unskipCases].join(','),
    '--ignore-redirects', '--timeout-script', '65000',
    '--reporters', 'cli,htmlextra,json',
    '--reporter-json-export', rawReport,
    '--reporter-htmlextra-export', rawHtml,
    '--reporter-htmlextra-skipHeaders', 'Authorization,authorization',
  ];
  if (segment.mode === 'csv') args.push('--iteration-data', resolve(options['data-dir'], csvName(doc.apiId)));
  try {
    const processResult = spawnSync(process.execPath, args, { stdio: 'inherit' });
    if (processResult.error) throw processResult.error;
    if (!existsSync(rawReport) || !existsSync(rawHtml)) throw new Error('Newman did not write both reports for ' + kind);
    const raw = readJson(rawReport);
    writeFileSync(html, publishableHtml(readFileSync(rawHtml, 'utf8'), raw), 'utf8');
    const result = summarizeSegment(raw, segment, skip, unskipCases, kind);
    const exitCode = processResult.status ?? 1;
    writeJson(join(output, segment.mode + '.json'), {
      apiId: doc.apiId, folder: kind, exitCode, skipKnownBugs: skip,
      unskipCases: [...unskipCases], ...stats(result), results: result,
    });
    return { exitCode, result };
  } finally {
    rmSync(rawReport, { force: true });
    rmSync(rawHtml, { force: true });
    rmdirSync(scratch);
  }
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      fixture: fixtureOption,
      collection: { type: 'string' },
      environment: { type: 'string' },
      'data-dir': { type: 'string' },
      'reports-dir': { type: 'string' },
      'skip-known-bugs': { type: 'boolean', default: false },
    },
  });
  requireArgs(positionals, values, ['collection', 'environment', 'data-dir', 'reports-dir']);
  const skip = values['skip-known-bugs'];
  if (skip && process.env.CI !== 'true') {
    throw new Error('Skip mode is available only for a separate CI run with CI=true');
  }
  const unskipCases = new Set((process.env.CI_UNSKIP_CASES ?? '').split(',').map((id) => id.trim()).filter(Boolean));
  if (unskipCases.size && !skip) {
    throw new Error('CI_UNSKIP_CASES requires --skip-known-bugs');
  }
  validateEnvironment(values.environment);
  const doc = loadCases(positionals[0], { fixture: values.fixture, ready: true });
  const segments = segmentsOf(doc);
  const casesWithKnownBugs = new Set(segments.flatMap(({ cases }) => cases
    .filter((test) => test.knownBug).map((test) => test.id)));
  for (const id of unskipCases) {
    if (!casesWithKnownBugs.has(id)) throw new Error('CI_UNSKIP_CASES has no runnable case with a known bug: ' + id);
  }
  checkArtifacts(doc, values, segments);
  const output = join(values['reports-dir'], doc.apiId);
  mkdirSync(output, { recursive: true });
  const runs = segments.map((segment) => runSegment(doc, segment, values, output, unskipCases));
  const cases = runs.flatMap(({ result }) => result);
  if (new Set(cases.map((test) => test.caseId)).size !== cases.length) {
    throw new Error('One or more cases ran more than once');
  }
  const summary = {
    apiId: doc.apiId, casesRevision: collectionMarker(doc), skipKnownBugs: skip, unskipCases: [...unskipCases],
    ...stats(cases), results: cases,
  };
  writeJson(join(output, 'summary.json'), summary);
  console.log(doc.apiId + ': ' + summary.passedCases + ' passed, ' + summary.failedCases + ' failed, ' +
    summary.skippedCases + ' skipped cases. Skipped assertions: ' + summary.skippedAssertions);
  for (const [issue, count] of Object.entries(summary.skippedIssues)) console.log(issue + ': ' + count + ' skipped assertion(s)');
  if (summary.failedCases || runs.some(({ exitCode }) => exitCode !== 0)) process.exitCode = 1;
}

try { main(); } catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
