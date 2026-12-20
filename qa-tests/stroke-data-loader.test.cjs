'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'stroke-data-loader.js'), 'utf8');

const VALID = {
  strokes: ['M 0 0 L 1 1', 'M 2 2 L 3 3'],
  medians: [[[0, 0], [1, 1]], [[2, 2], [3, 3]]]
};

function ok(data) {
  return { ok: true, status: 200, json: async () => data };
}

function notFound() {
  return { ok: false, status: 404, json: async () => { throw new Error('not json'); } };
}

function badJson() {
  return { ok: true, status: 200, json: async () => { throw new SyntaxError('bad json'); } };
}

function makeLoader(handler) {
  const calls = [];
  const fetchStub = async url => {
    calls.push(url);
    return handler(url, calls.length);
  };
  const sandbox = {
    fetch: fetchStub,
    AbortController,
    setTimeout,
    clearTimeout,
    encodeURIComponent,
    console: { info() {}, warn() {} },
    Number,
    Map,
    Promise,
    String,
    Object,
    Array,
    RegExp,
    Math,
    JSON,
    Error,
    TypeError,
    SyntaxError
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox, { filename: 'stroke-data-loader.js' });
  return { loader: sandbox.BVTStrokeData, calls };
}

test('fileFor maps simplified, traditional and astral characters to exact codepoint paths', () => {
  const { loader } = makeLoader(() => ok(VALID));
  assert.equal(loader.fileFor('你'), './data/stroke-data/v2.0.1/4F60.json');
  assert.equal(loader.fileFor('一'), './data/stroke-data/v2.0.1/4E00.json');
  assert.equal(loader.fileFor('縣'), './data/stroke-data/v2.0.1/7E23.json');
  assert.equal(loader.fileFor('𠈌'), './data/stroke-data/v2.0.1/2020C.json');
  assert.equal(loader.VERSION, '2.0.1');
  assert.match(loader.CDN_BASE, /hanzi-writer-data@2\.0\.1\/$/);
});

test('traditional and astral characters load their own local files without CDN fallback', async () => {
  const { loader, calls } = makeLoader(() => ok(VALID));
  assert.deepEqual(await loader.load('縣'), VALID);
  assert.deepEqual(await loader.load('𠈌'), VALID);
  assert.equal(calls.length, 2);
  assert.match(calls[0], /7E23\.json$/);
  assert.match(calls[1], /2020C\.json$/);
});

test('local data is used without contacting the CDN', async () => {
  const { loader, calls } = makeLoader(() => ok(VALID));
  const data = await loader.load('你');
  assert.deepEqual(data, VALID);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /4F60\.json$/);
});

test('local 404 falls back to the pinned CDN', async () => {
  const { loader, calls } = makeLoader(url => (url.includes('4F60.json') ? notFound() : ok(VALID)));
  const data = await loader.load('你');
  assert.deepEqual(data, VALID);
  assert.equal(calls.length, 2);
  assert.match(calls[0], /4F60\.json$/);
  assert.match(calls[1], /hanzi-writer-data@2\.0\.1\/%E4%BD%A0\.json$/);
});

test('invalid local JSON falls back to the CDN', async () => {
  const { loader, calls } = makeLoader(url => (url.includes('4F60.json') ? badJson() : ok(VALID)));
  assert.deepEqual(await loader.load('你'), VALID);
  assert.equal(calls.length, 2);
});

test('invalid local stroke structure falls back to the CDN', async () => {
  const { loader, calls } = makeLoader(url =>
    url.includes('597D.json') ? ok({ strokes: [], medians: [] }) : ok(VALID)
  );
  assert.deepEqual(await loader.load('好'), VALID);
  assert.equal(calls.length, 2);
});

test('both sources returning 404 produces not_found', async () => {
  const { loader } = makeLoader(() => notFound());
  await assert.rejects(loader.load('一'), error => {
    assert.equal(error.code, 'not_found');
    assert.equal(error.char, '一');
    assert.equal(error.attempts.length, 2);
    return true;
  });
});

test('both sources failing at the network layer produces network_error', async () => {
  const { loader } = makeLoader(async () => { throw new TypeError('offline'); });
  await assert.rejects(loader.load('二'), error => {
    assert.equal(error.code, 'network_error');
    return true;
  });
});

test('local 404 plus unreachable CDN produces cdn_unreachable', async () => {
  const { loader } = makeLoader(url => {
    if (url.includes('4E09.json')) return notFound();
    throw new TypeError('blocked');
  });
  await assert.rejects(loader.load('三'), error => {
    assert.equal(error.code, 'cdn_unreachable');
    return true;
  });
});

test('both sources returning malformed JSON produces invalid_json', async () => {
  const { loader } = makeLoader(() => badJson());
  await assert.rejects(loader.load('四'), error => {
    assert.equal(error.code, 'invalid_json');
    return true;
  });
});

test('both sources returning invalid stroke structures produces invalid_strokes', async () => {
  const { loader } = makeLoader(() => ok({ strokes: ['not-a-path'], medians: [[[0, 0]]] }));
  await assert.rejects(loader.load('五'), error => {
    assert.equal(error.code, 'invalid_strokes');
    return true;
  });
});

test('successful loads are cached in memory', async () => {
  const { loader, calls } = makeLoader(() => ok(VALID));
  await loader.load('六');
  await loader.load('六');
  assert.equal(calls.length, 1);
});

test('concurrent loads for the same character share one request', async () => {
  let resolveResponse;
  const gate = new Promise(resolve => { resolveResponse = resolve; });
  const { loader, calls } = makeLoader(async () => {
    await gate;
    return ok(VALID);
  });
  const first = loader.load('七');
  const second = loader.load('七');
  resolveResponse();
  assert.deepEqual(await first, VALID);
  assert.deepEqual(await second, VALID);
  assert.equal(calls.length, 1);
});

test('hanziWriterLoader forwards data and typed errors to callbacks', async () => {
  const { loader } = makeLoader(url => (url.includes('516B.json') ? notFound() : notFound()));
  const loaded = await new Promise(resolve => {
    loader.hanziWriterLoader('八', data => resolve({ data }), error => resolve({ error }));
  });
  assert.equal(loaded.error.code, 'not_found');

  const { loader: goodLoader } = makeLoader(() => ok(VALID));
  const data = await new Promise(resolve => {
    goodLoader.hanziWriterLoader('九', value => resolve(value), error => resolve(error));
  });
  assert.deepEqual(data, VALID);
});

test('describeError returns a Vietnamese message for every known code', () => {
  const { loader } = makeLoader(() => ok(VALID));
  for (const code of ['network_error', 'cdn_unreachable', 'not_found', 'invalid_json', 'invalid_strokes', 'load_failed']) {
    const described = loader.describeError({ code });
    assert.equal(described.code, code);
    assert.ok(described.message.length > 10, `missing message for ${code}`);
  }
  assert.equal(loader.describeError(null).code, 'load_failed');
});

test('validate accepts valid payloads and rejects malformed ones', () => {
  const { loader } = makeLoader(() => ok(VALID));
  assert.equal(loader.validate(VALID), null);
  assert.equal(loader.validate({ ...VALID, radStrokes: [0, 1] }), null);
  assert.equal(loader.validate({ ...VALID, radStrokes: [2] }), 'invalid_strokes');
  assert.equal(loader.validate(null), 'invalid_strokes');
  assert.equal(loader.validate({ strokes: ['M 0 0'], medians: [] }), 'invalid_strokes');
  assert.equal(loader.validate({ strokes: ['M 0 0'], medians: [[[0, 0]]] }), 'invalid_strokes');
  assert.equal(loader.validate({ strokes: ['M 0 0'], medians: [[[0, Infinity], [1, 1]]] }), 'invalid_strokes');
  assert.equal(loader.validate({ strokes: ['L 0 0'], medians: [[[0, 0], [1, 1]]] }), 'invalid_strokes');
});
