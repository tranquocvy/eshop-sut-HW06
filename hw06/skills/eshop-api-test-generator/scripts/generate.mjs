import Ajv from 'ajv';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
export const fixtureOption = { type: 'boolean', default: false };
export const segmentName = (apiId, mode) => apiId + '-' + mode;
export const csvName = (apiId) => apiId + '-partitions.csv';

export function writeJson(file, data) {
  save(file, JSON.stringify(data, null, 2) + '\n');
}

function save(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data, 'utf8');
}

export function requireArgs(positionals, values, required, size = 1) {
  if (positionals.length !== size || required.some((option) => !values[option])) {
    throw new Error('Expected ' + size + ' positional argument(s) and options ' + required.join(', '));
  }
}

function ensure(condition, message) {
  if (!condition) throw new Error(message);
}

const ajv = new Ajv({ allErrors: true, schemaId: 'auto' });
const validateCases = ajv.compile(readJson(new URL('../references/cases.schema.json', import.meta.url)));

export function loadCases(file, { fixture = false, ready = false } = {}) {
  const doc = readJson(file);
  ensure(validateCases(doc), 'Cases JSON: ' + ajv.errorsText(validateCases.errors));
  const prefix = doc.apiId.slice(0, 4).toUpperCase() + '-';
  const ids = new Set();
  const csvRows = [];
  validatePath(doc.endpoint.path);
  for (const [name, schema] of Object.entries(doc.responseSchemas)) {
    try {
      new Ajv({ allErrors: true, schemaId: 'auto' }).compile(schema);
    } catch (error) {
      throw new Error('Response schema ' + name + ': ' + error.message);
    }
  }
  for (const test of doc.cases) {
    ensure(test.id.startsWith(prefix) && !ids.has(test.id), 'Duplicate ID or wrong FR prefix: ' + test.id);
    ids.add(test.id);
    validateCase(test, doc.responseSchemas, ready);
    if (test.status === 'APPROVED' && test.execution.mode === 'CSV') csvRows.push(test);
  }
  ensure(fixture || doc.cases.filter((test) => test.source === 'AI').length >= 35, 'Expected at least 35 AI cases for this API');
  if (ready) {
    ensure(fixture || doc.cases.filter((test) => test.status === 'APPROVED' && test.source === 'STUDENT').length >= 5,
      'Expected at least five approved student cases');
    ensure(doc.cases.some((test) => test.status === 'APPROVED'), 'No approved cases to export');
    ensure(new Set(csvRows.map((test) => hasRequestBody(test.request))).size <= 1,
      'CSV cases for one API must agree on body presence; use REQUEST for a different shape');
  }
  return doc;
}

function validatePath(path) {
  ensure(!path.includes('..') && !path.includes('//'), 'Use an unambiguous relative API path: ' + path);
}

function hasRequestBody(request) {
  return Object.hasOwn(request, 'body') || Object.hasOwn(request, 'rawBody');
}

function validateCase(test, schemas, ready) {
  const steps = stepsOf(test);
  const stepIds = new Set();
  const allChecks = new Set();
  const capturedStatuses = new Set();
  for (const step of steps) {
    ensure(!stepIds.has(step.id), test.id + ': duplicate step id ' + step.id);
    stepIds.add(step.id);
    if (step.request.path) validatePath(step.request.path);
    for (const name of Object.keys(step.request.headers ?? {})) {
      ensure(!/^(authorization|x-student-id|host)$/i.test(name), test.id + ': use bearerVariable and the collection header script');
    }
    for (const ref of [step.expected.schemaRef, step.expected.errorSchemaRef].filter(Boolean)) {
      ensure(Object.hasOwn(schemas, ref), test.id + ': unknown response schema ' + ref);
    }
    if (step.expected.errorSchemaRef) {
      const statuses = [].concat(step.expected.status);
      ensure(statuses.some((status) => status >= 200 && status < 300) &&
        statuses.some((status) => status === '4xx' || (status >= 400 && status < 500)),
      test.id + ': errorSchemaRef requires a success and a 4xx status');
    }
    for (const rule of step.expected.assertions ?? []) {
      if (rule.when) {
        ensure(capturedStatuses.has(rule.when.statusVariable),
          test.id + ': assertion needs HTTP status captured by an earlier step: ' + rule.when.statusVariable);
      }
    }
    for (const [name, selector] of Object.entries(step.capture ?? {})) {
      if (selector === 'status') capturedStatuses.add(name);
    }
    const checks = expectedCheckIds(step);
    ensure(new Set(checks).size === checks.length, test.id + ': duplicate assertion id in ' + step.id);
    for (const check of checks) allChecks.add(step.id + ':' + check);
  }
  if (test.execution.mode === 'CSV') {
    ensure(steps.length === 1 && !test.request.path && !test.request.delayMsBefore && !test.capture,
      test.id + ': CSV needs one request on the API endpoint without a delay or capture');
  }
  const assigned = new Set();
  for (const { assertionIds } of knownBugsOf(test)) {
    ensure(test.status === 'APPROVED' && test.execution.mode !== 'MANUAL',
      test.id + ': knownBug needs an approved automated case');
    for (const id of assertionIds) {
      ensure(allChecks.has(id), test.id + ': knownBug refers to an unknown assertion: ' + id);
      ensure(!assigned.has(id), test.id + ': assertion has more than one knownBug entry: ' + id);
      assigned.add(id);
    }
  }
  if (!ready) return;
  ensure(test.status !== 'DRAFT', test.id + ': complete review before export');
  if (test.source === 'AI') {
    ensure(test.audit.verdict && test.audit.reason?.trim(), test.id + ': AI case needs an audit verdict and reason');
    if (test.status === 'APPROVED' && test.audit.verdict !== 'VALID') {
      ensure(test.audit.revision?.trim(), test.id + ': document the student revision before export');
    }
  }
}

export function knownBugsOf(test) {
  if (!test.knownBug) return [];
  return Array.isArray(test.knownBug) ? test.knownBug : [test.knownBug];
}

export function knownBugIssues(test) {
  return Object.fromEntries(knownBugsOf(test).flatMap(({ issue, assertionIds }) =>
    assertionIds.map((id) => [id, issue])));
}

export function stepsOf(test) {
  const main = { id: 'main', request: test.request, expected: test.expected, capture: test.capture };
  return [...test.steps.before, main, ...test.steps.after];
}

export function expectedCheckIds(step) {
  const { expected } = step;
  const checks = ['status'];
  if (expected.contentType) checks.push('content-type');
  if (expected.errorSchemaRef) checks.push('response-schema');
  else if (expected.schemaRef) checks.push(expected.schemaIfJson ? 'schema-if-json' : 'schema');
  return [...checks, ...(expected.assertions ?? []).map((check) => check.id)];
}

export function segmentsOf(doc) {
  const approved = doc.cases.filter((test) => test.status === 'APPROVED');
  return [
    { mode: 'requests', cases: approved.filter((test) => test.execution.mode === 'REQUEST') },
    { mode: 'csv', cases: approved.filter((test) => test.execution.mode === 'CSV') },
  ].filter((segment) => segment.cases.length);
}

export function collectionMarker(doc) {
  const cases = doc.cases.filter((test) => test.execution.mode !== 'MANUAL');
  return 'HW06 generated ' + doc.apiId + ' sha256=' +
    createHash('sha256').update(JSON.stringify({ ...doc, cases })).digest('hex');
}

export function renderCsv(rows) {
  const quote = (value) => '"' + value.replaceAll('"', '""') + '"';
  return ['caseId,requestJson', ...rows.map((test) => [quote(test.id), quote(JSON.stringify(test.request))].join(','))].join('\n') + '\n';
}

// These functions execute in the Postman sandbox after being embedded in a collection.
function prepareRequest(config, resetCaptures) {
  if (resetCaptures) {
    for (const name of Object.keys(pm.collectionVariables.toObject())) {
      if (name.startsWith('case_')) pm.collectionVariables.unset(name);
    }
  }
  function requiredVariable(name) {
    const value = pm.variables.get(name);
    if (value === undefined || value === null || value === '') {
      pm.execution.skipRequest();
      throw new Error('Missing request variable: ' + name);
    }
    return value;
  }
  for (const match of pm.request.url.toString().matchAll(/\{\{(case_[A-Za-z0-9_]+)\}\}/g)) {
    requiredVariable(match[1]);
  }
  function readValue(value) {
    if (typeof value === 'string') {
      const match = /^\{\{([A-Za-z][A-Za-z0-9_]*)\}\}$/.exec(value);
      return match ? requiredVariable(match[1]) : pm.variables.replaceIn(value);
    }
    if (Array.isArray(value)) return value.map(readValue);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, readValue(item)]));
    }
    return value;
  }
  if (config.bearerVariable) {
    let token = requiredVariable(config.bearerVariable);
    if (config.invalidateBearerSignature) {
      if (typeof token !== 'string' || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
        pm.execution.skipRequest();
        throw new Error('Expected a three-part JWT fixture');
      }
      const [header, payload, signature] = token.split('.');
      const first = signature[0] === 'A' ? 'B' : 'A';
      token = [header, payload, first + signature.slice(1)].join('.');
    }
    pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + token });
  }
  for (const [key, value] of Object.entries(config.headers ?? {})) {
    pm.request.headers.upsert({ key, value: String(readValue(value)) });
  }
  pm.request.url.query.clear();
  for (const [key, value] of Object.entries(config.query ?? {})) {
    pm.request.url.query.add({ key, value: value === null ? '' : String(readValue(value)) });
  }
  const rawBody = Object.prototype.hasOwnProperty.call(config, 'rawBody');
  if (rawBody || Object.prototype.hasOwnProperty.call(config, 'body')) {
    const raw = rawBody ? config.rawBody : JSON.stringify(readValue(config.body));
    pm.request.body.update({ mode: 'raw', raw });
    if (!pm.request.headers.has('Content-Type')) {
      pm.request.headers.upsert({ key: 'Content-Type', value: 'application/json' });
    }
  }
  if (config.delayMsBefore) setTimeout(function () {}, config.delayMsBefore);
}

function checkResponse(test, schema, kind, errorSchema) {
  const label = '[' + test.id + '] ' + kind + ':';
  let body;
  let jsonError;
  try {
    body = pm.response.json();
  } catch (error) {
    jsonError = error;
  }
  const lookup = (object, path) => path.reduce((value, key) => value == null ? undefined : value[key], object);
  function payload() {
    if (jsonError) throw jsonError;
    return body;
  }
  function message() {
    if (jsonError) {
      const mediaType = pm.response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
      const text = pm.response.text();
      return (!mediaType || mediaType === 'text/plain') && text.trim() ? text : undefined;
    }
    const fields = [body?.message, body?.error?.message, body?.error, body];
    return fields.find((value) => typeof value === 'string' && value.trim());
  }
  function comparisonValues(rule) {
    if (rule.source === 'message') return [message()];
    const response = payload();
    if (rule.source === 'profile') {
      return [response, response?.user]
        .filter((object) => object && Object.hasOwn(object, 'id') && Object.hasOwn(object, 'email'))
        .map((object) => lookup(object, rule.path));
    }
    return [lookup(response, rule.path)];
  }
  const valueOf = (value) => {
    if (typeof value !== 'string') return value;
    const match = /^\{\{([A-Za-z][A-Za-z0-9_]*)\}\}$/.exec(value);
    return match ? pm.variables.get(match[1]) : pm.variables.replaceIn(value);
  };
  const unskipCases = (pm.variables.get('CI_UNSKIP_CASES') ?? '').split(',');
  const skipKnownBugs = pm.variables.get('skipKnownBugs') === 'true' && !unskipCases.includes(test.id);
  function check(id, fn) {
    const key = kind + ':' + id;
    const issue = test.knownBugIssues[key];
    if (skipKnownBugs && issue) {
      pm.test.skip(label + id + ' (Issue ' + issue + ')');
    } else {
      pm.test(label + id, fn);
    }
  }
  const statuses = [].concat(test.expected.status);
  const code = pm.response.code;
  const matchesStatus = (actual, target) => target === actual || (target === '4xx' && actual >= 400 && actual < 500);
  const statusMatches = statuses.some((status) => matchesStatus(code, status));
  check('status', () => pm.expect(statusMatches, 'Expected HTTP ' + statuses.join('/') + ', got ' + code).to.equal(true));
  if (test.expected.contentType) {
    check('content-type', () => {
      const actual = (pm.response.headers.get('Content-Type') ?? '').split(';')[0].trim().toLowerCase();
      pm.expect(actual).to.equal(test.expected.contentType);
    });
  }
  if (errorSchema) {
    check('response-schema', () => {
      pm.expect(statusMatches, 'Response status must select a planned schema').to.equal(true);
      if (!matchesStatus(code, '4xx')) {
        pm.response.to.have.jsonSchema(schema);
      } else if (!jsonError) {
        pm.response.to.have.jsonSchema(errorSchema);
      }
    });
  } else if (schema) {
    if (test.expected.schemaIfJson) {
      check('schema-if-json', () => {
        if (!jsonError) pm.response.to.have.jsonSchema(schema);
      });
    } else {
      check('schema', () => pm.response.to.have.jsonSchema(schema));
    }
  }
  for (const rule of test.expected.assertions ?? []) {
    check(rule.id, () => {
      if (rule.when) {
        const priorStatus = Number(pm.variables.get(rule.when.statusVariable));
        pm.expect(Number.isInteger(priorStatus) && priorStatus >= 100 && priorStatus < 600,
          'Missing captured HTTP status: ' + rule.when.statusVariable).to.equal(true);
        if (!matchesStatus(priorStatus, rule.when.status)) return;
      }
      if (rule.op === 'equals' || rule.op === 'notEquals') {
        const expected = valueOf(rule.value);
        pm.expect(expected, 'Missing expected comparison value').not.to.equal(undefined);
        const present = comparisonValues(rule).filter((value) => value !== undefined);
        pm.expect(present, 'No observed value to compare').not.to.be.empty;
        for (const actual of present) {
          if (rule.op === 'notEquals') pm.expect(actual).not.to.eql(expected);
          else pm.expect(actual).to.eql(expected);
        }
        return;
      }
      const actual = lookup(payload(), rule.path);
      switch (rule.op) {
        case 'exists': pm.expect(actual).not.to.equal(undefined); break;
        case 'absent': pm.expect(actual).to.equal(undefined); break;
        case 'lengthEquals': pm.expect(actual).to.have.lengthOf(rule.value); break;
        case 'matchingCount': {
          pm.expect(actual).to.be.an('array');
          const entries = Object.entries(rule.where).map(([key, value]) => [key, valueOf(value)]);
          for (const [key, value] of entries) pm.expect(value, 'Missing expected ' + key).not.to.equal(undefined);
          pm.expect(actual.filter((item) => item && entries.every(([key, value]) => item[key] === value)))
            .to.have.lengthOf(rule.value);
          break;
        }
      }
    });
  }
  if (statusMatches) {
    for (const [name, selector] of Object.entries(test.capture ?? {})) {
      const value = selector === 'status' ? code : selector === 'message' ? message() : lookup(payload(), selector);
      if (value !== undefined) pm.collectionVariables.set(name, value);
    }
  }
}

function event(listen, source) {
  return { listen, script: { type: 'text/javascript', exec: ['(() => {', ...source.split('\n'), '})();'] } };
}

function requestTemplate(endpoint, hasBody) {
  const request = { method: endpoint.method, header: [], url: '{{baseUrl}}' + endpoint.path };
  if (hasBody) request.body = { mode: 'raw', raw: '{}' };
  return request;
}

const asCode = JSON.stringify;

function asRequests(doc, test) {
  const steps = stepsOf(test);
  const issues = knownBugIssues(test);
  return steps.map((step, index) => {
    const endpoint = step.id === 'main' && !step.request.path ? doc.endpoint : step.request;
    const request = requestTemplate(endpoint, hasRequestBody(step.request));
    const checks = { id: test.id, expected: step.expected, knownBugIssues: issues, capture: step.capture };
    const schema = doc.responseSchemas[step.expected.schemaRef] ?? null;
    const errorSchema = doc.responseSchemas[step.expected.errorSchemaRef] ?? null;
    return {
      name: test.id + ' ' + step.id,
      request,
      event: [
        event('prerequest', prepareRequest.toString() + '\nprepareRequest(' + asCode(step.request) + ', ' + asCode(index === 0) + ');'),
        event('test', checkResponse.toString() + '\ncheckResponse(' + asCode(checks) + ', ' + asCode(schema) +
          ', ' + asCode(step.id) + ', ' + asCode(errorSchema) + ');'),
      ],
    };
  });
}

function asCsvRequest(doc, cases) {
  const table = Object.fromEntries(cases.map((test) => [
    test.id, { id: test.id, expected: test.expected, knownBugIssues: knownBugIssues(test) },
  ]));
  return {
    name: doc.apiId + ' CSV partitions',
    request: requestTemplate(doc.endpoint, hasRequestBody(cases[0].request)),
    event: [
      event('prerequest', prepareRequest.toString() + "\nprepareRequest(JSON.parse(pm.iterationData.get('requestJson')), true);"),
      event('test', checkResponse.toString() + '\nconst tests = ' + asCode(table) +
        ";\nconst test = tests[pm.iterationData.get('caseId')];\nif (!test) throw new Error('Unknown caseId in CSV');\n" +
        'const schemas = ' + asCode(doc.responseSchemas) +
        ";\ncheckResponse(test, schemas[test.expected.schemaRef], 'main', schemas[test.expected.errorSchemaRef]);"),
    ],
  };
}

function build(doc, options) {
  const collection = readJson(options.collection);
  ensure(collection.info?.name === 'HW06' && Array.isArray(collection.item), 'Expected the shared HW06 collection');
  ensure(collection.event?.some((item) => item.listen === 'prerequest' &&
    item.script?.exec?.join('\n').includes('X-Student-Id')), 'Missing collection-level X-Student-Id script');
  const segments = segmentsOf(doc);
  const folders = segments.map(({ mode, cases }) => {
    if (mode === 'csv') save(join(options['data-dir'], csvName(doc.apiId)), renderCsv(cases));
    const items = mode === 'csv' ? [asCsvRequest(doc, cases)] : cases.flatMap((test) => asRequests(doc, test));
    return { name: segmentName(doc.apiId, mode), item: items };
  });
  const existing = collection.item.findIndex((item) => item.name === doc.apiId);
  const generated = { name: doc.apiId, description: collectionMarker(doc), item: folders };
  if (existing === -1) {
    collection.item.push(generated);
  } else {
    ensure(collection.item[existing].description?.startsWith('HW06 generated ' + doc.apiId + ' sha256='),
      'A non-generated folder already uses the API id');
    collection.item[existing] = generated;
  }
  writeJson(options.out, collection);
  return segments.reduce((count, segment) => count + segment.cases.length, 0);
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { fixture: fixtureOption, collection: { type: 'string' }, out: { type: 'string' }, 'data-dir': { type: 'string' } },
  });
  const [command, file] = positionals;
  ensure(command === 'validate' || command === 'build', 'Use generate.mjs validate|build <cases.json>');
  const ready = command === 'build';
  requireArgs(positionals, values, ready ? ['collection', 'out', 'data-dir'] : [], 2);
  const doc = loadCases(file, { fixture: values.fixture, ready });
  const count = ready ? build(doc, values) : doc.cases.length;
  console.log(command + ': ' + doc.apiId + ', ' + count + (ready ? ' automated cases' : ' cases'));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
