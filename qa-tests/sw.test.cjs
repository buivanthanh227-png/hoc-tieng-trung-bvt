'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const SCOPE = 'https://pages.example.test/hoc-tieng-trung-bvt/';
const WORKER_URL = new URL('sw.js', SCOPE).href;
const CACHE_NAME = 'hoc-trung-app-shell-v43-0-menu18-listening-button-gap-20261225a';

function createHarness(options = {}) {
  const entries = new Map();
  const listeners = new Map();
  const warnings = [];
  const failedAssets = new Set(options.failedAssets || []);
  let offline = Boolean(options.offline);
  let dictionaryBody = options.dictionaryBody || '["old-dictionary"]';
  const hskBody = options.hskBody || '{"records":[{"word":"爱"}]}';
  const grammarBody = options.grammarBody || '{"records":[{"id":1,"level":1,"grammar":"小—、第—"}]}';

  const toUrl = input => typeof input === 'string'
    ? new URL(input, WORKER_URL).href
    : input.url;

  const networkCalls = new Map();
  let strokeBody = options.strokeBody || '{"strokes":["M 0 0 L 1 1"],"medians":[[[0,0],[1,1]]]}';
  const networkFetch = async input => {
    const url = toUrl(input);
    networkCalls.set(url, (networkCalls.get(url) || 0) + 1);
    if (offline) throw new TypeError('Network unavailable');
    if (failedAssets.has(url)) return new Response('Not Found', { status: 404 });
    const isDictionary = url.includes('/data/cvdict-vi-2024-tones-122523.json');
    const isHsk = url.includes('/data/hsk-3.0-cti-2026-12-05.json');
    const isGrammar = url.includes('/data/hsk-grammar-3.0-cti-2026-12-10.json');
    const isStroke = url.includes('/data/stroke-data/');
    const body = isStroke
      ? strokeBody
      : (isDictionary
        ? dictionaryBody
        : (isHsk ? hskBody : (isGrammar ? grammarBody : (url.includes('/luyen-so/') ? 'LUYEN_SO_DOCUMENT' : (options.homeHtml || 'HOME_DOCUMENT')))));
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': (isDictionary || isHsk || isGrammar || isStroke) ? 'application/json' : 'text/html; charset=utf-8' }
    });
  };

  const cache = {
    async addAll(files) {
      const staged = [];
      for (const file of files) {
        const url = new URL(file, WORKER_URL).href;
        const response = await networkFetch(new Request(url));
        if (!response.ok) throw new TypeError('Required asset failed: ' + url);
        staged.push([url, response.clone()]);
      }
      for (const [url, response] of staged) entries.set(url, response);
    },
    async add(file) {
      const url = new URL(file, WORKER_URL).href;
      const response = await networkFetch(new Request(url));
      if (!response.ok) throw new TypeError('Optional asset failed: ' + url);
      entries.set(url, response.clone());
    },
    async put(request, response) {
      entries.set(toUrl(request), response.clone());
    },
    async match(request) {
      const response = entries.get(toUrl(request));
      return response ? response.clone() : undefined;
    }
  };

  const caches = {
    async open() { return cache; },
    async match(request) { return cache.match(request); },
    async keys() { return [CACHE_NAME]; },
    async delete() { entries.clear(); return true; }
  };

  const self = {
    registration: { scope: SCOPE },
    location: { origin: new URL(SCOPE).origin },
    clients: { async claim() {} },
    addEventListener(type, handler) { listeners.set(type, handler); },
    async skipWaiting() {}
  };

  const sandbox = {
    self,
    caches,
    fetch: networkFetch,
    URL,
    Request,
    Response,
    Headers,
    Blob,
    Promise,
    Number,
    Math,
    RegExp,
    String,
    Error,
    TypeError,
    console: { warn: (...args) => warnings.push(args.join(' ')) }
  };
  vm.runInNewContext(SOURCE, sandbox, { filename: 'sw.js' });

  return {
    entries,
    warnings,
    networkCalls,
    setOffline(value) { offline = Boolean(value); },
    setStrokeBody(value) { strokeBody = value; },
    setDictionaryBody(value) { dictionaryBody = value; },
    async install() {
      let pending;
      listeners.get('install')({ waitUntil(value) { pending = value; } });
      return pending;
    },
    async navigate(url) {
      let pending;
      const request = {
        method: 'GET',
        mode: 'navigate',
        url,
        headers: new Headers()
      };
      listeners.get('fetch')({
        request,
        respondWith(value) { pending = value; }
      });
      return pending;
    },
    async requestAsset(url, cache = 'default') {
      let pending;
      const request = new Request(url, { method: 'GET', cache });
      listeners.get('fetch')({ request, respondWith(value) { pending = value; } });
      return pending;
    }
  };
}

test('required offline documents are precached and optional worker failures are reported', async () => {
  const failedWorker = new URL('asr-worker.js', SCOPE).href;
  const harness = createHarness({ failedAssets: [failedWorker] });

  await harness.install();

  assert.ok(harness.entries.has(new URL('index.html', SCOPE).href));
  assert.ok(harness.entries.has(new URL('luyen-so/index.html', SCOPE).href));
  assert.ok(harness.entries.has(new URL('manifest.webmanifest', SCOPE).href));
  assert.ok(harness.warnings.some(message => message.includes('asr-worker.js')));
});

test('HSK grammar JSON is cached lazily after first use and remains available offline', async () => {
  const grammarUrl = new URL('data/hsk-grammar-3.0-cti-2026-12-10.json', SCOPE).href;
  const harness = createHarness({ grammarBody: '{"metadata":{"total":593},"records":[{"id":1,"level":1,"grammar":"小—、第—"}]}' });
  await harness.install();

  assert.equal(harness.entries.has(grammarUrl), false, 'large grammar dataset must not be downloaded during service-worker installation');

  const first = await harness.requestAsset(grammarUrl);
  assert.equal(first.status, 200);
  assert.match(await first.text(), /"total":593/);
  assert.equal(harness.entries.has(grammarUrl), true, 'the first successful request should populate the runtime cache');

  harness.setOffline(true);
  const offline = await harness.requestAsset(grammarUrl);
  assert.equal(offline.status, 200);
  assert.match(await offline.text(), /"小—、第—"/);
});

test('failure to cache a required document aborts installation and clears its incomplete cache', async () => {
  const missingPage = new URL('luyen-so/index.html', SCOPE).href;
  const harness = createHarness({ failedAssets: [missingPage] });

  await assert.rejects(harness.install(), /Required asset failed/);
  assert.equal(harness.entries.size, 0);
});

test('offline navigation serves the matching document and never substitutes home for an unknown path', async () => {
  const harness = createHarness();
  await harness.install();
  harness.setOffline(true);

  const numberPractice = await harness.navigate(new URL('luyen-so/', SCOPE).href);
  assert.equal(numberPractice.status, 200);
  assert.equal(await numberPractice.text(), 'LUYEN_SO_DOCUMENT');

  const home = await harness.navigate(SCOPE);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), 'HOME_DOCUMENT');

  const unknown = await harness.navigate(new URL('not-published/', SCOPE).href);
  assert.equal(unknown.status, 0);
});


test('large bundled dictionary is lazy-cached, refresh bypasses stale cache, and latest data works offline', async () => {
  const dictionaryUrl = new URL('data/cvdict-vi-2024-tones-122523.json', SCOPE).href;
  const harness = createHarness();

  await harness.install();
  assert.equal(harness.entries.has(dictionaryUrl), false, 'large dictionary must not delay app-shell installation');

  const onlineResponse = await harness.requestAsset(dictionaryUrl);
  assert.equal(onlineResponse.status, 200);
  assert.equal(await onlineResponse.text(), '["old-dictionary"]');
  assert.equal(harness.entries.has(dictionaryUrl), true, 'requested dictionary should be saved to runtime cache');

  harness.setDictionaryBody('["new-dictionary"]');
  const refreshedResponse = await harness.requestAsset(dictionaryUrl, 'reload');
  assert.equal(refreshedResponse.status, 200);
  assert.equal(await refreshedResponse.text(), '["new-dictionary"]', 'cache: reload should fetch the versioned asset from network');

  harness.setOffline(true);
  const offlineResponse = await harness.requestAsset(dictionaryUrl);
  assert.equal(offlineResponse.status, 200);
  assert.equal(await offlineResponse.text(), '["new-dictionary"]');
});

test('HSK vocabulary dataset is lazy-cached and remains available offline after first use', async () => {
  const hskUrl = new URL('data/hsk-3.0-cti-2026-12-05.json', SCOPE).href;
  const harness = createHarness({ hskBody: '{"records":[{"word":"爱"}]}' });

  await harness.install();
  assert.equal(harness.entries.has(hskUrl), false, 'large HSK data must not delay app-shell installation');
  const onlineResponse = await harness.requestAsset(hskUrl);
  assert.equal(onlineResponse.status, 200);
  assert.equal(await onlineResponse.text(), '{"records":[{"word":"爱"}]}');
  assert.equal(harness.entries.has(hskUrl), true, 'requested HSK dataset should be saved to runtime cache');

  harness.setOffline(true);
  const offlineResponse = await harness.requestAsset(hskUrl);
  assert.equal(offlineResponse.status, 200);
  assert.equal(await offlineResponse.text(), '{"records":[{"word":"爱"}]}');
});

test('Application assets are versioned and cache update is controlled', () => {
  assert.match(SOURCE, /menu3-pinyin-fix-v42\.10\.24\.js\?v=42\.10\.24-a11y-20261204/);
  assert.match(SOURCE, /hoc-trung-app-shell-v43-0-menu18-listening-button-gap-20261225a/);
  assert.match(SOURCE, /'\.\/hsk-dictionary\.js\?v=hsk-v7-dual-source-20261211e'/);
  assert.match(SOURCE, /const REQUIRED_APP_FILES = \[[\s\S]*?'\.\/data\/hsk1-course-lessons\.json\?v=hsk1-course-20261220-remediation-a'/);
  assert.match(SOURCE, /'\.\/data\/hsk2-course-lessons\.json\?v=hsk2-course-20261220-remediation-a'/);
  for (const [level,suffix] of [[3,"20261220-remediation-a"],[4,"20261220-remediation-a"],[5,"20261220-remediation-a"],[6,"20261220-remediation-a"]]) {
    assert.ok(SOURCE.includes("./data/hsk"+level+"-course-lessons.json?v=hsk"+level+"-course-"+suffix));
  }
  assert.match(SOURCE, /skipWaiting/);
  assert.match(SOURCE, /clients\.claim/);
  assert.doesNotMatch(SOURCE, /injectMenu3RuntimeFix|bvt-ai-chat-widget-runtime/);
});

test('Service Worker cache namespace and lazy assets include HSK and the AI tutor widget', () => {
  assert.match(SOURCE, /hoc-trung-app-shell-v43-0-menu18-listening-button-gap-20261225a/);
  assert.match(SOURCE, /const RUNTIME_CACHE_FILES = \[\s*'\.\/data\/cvdict-vi-2024-tones-122523\.json',[\s\S]*?'\.\/data\/hsk-3\.0-cti-2026-12-05\.json\?v=hsk-vocabulary-20261211b'/);
  assert.match(SOURCE, /'\.\/hsk-dictionary\.js\?v=hsk-v7-dual-source-20261211e'/);
  assert.match(SOURCE, /REQUIRED_APP_FILES\.concat\(OPTIONAL_APP_FILES, RUNTIME_CACHE_FILES\)/);
  assert.match(SOURCE, /bvt-ai-chat-widget\.js/);
  assert.match(SOURCE, /bvt-ai-chat-widget\.js\?v=ai-chat-v17-20261220-remediation-a/);
  assert.match(SOURCE, /ai-chat-v17-20261220-remediation-a/);
  assert.match(SOURCE, /assets\/bvt-ai-chat-widget-logo-transparent\.webp/);
  assert.doesNotMatch(SOURCE, /assets\/ai-assistant-logo\.jpg/, 'do not precache the retired asset omitted from the Pages package');
});

test('AI tutor launcher uses the supplied logo at a reduced, responsive size', () => {
  const widget = fs.readFileSync(path.join(__dirname, '..', 'bvt-ai-chat-widget.js'), 'utf8');
  const logoPath = path.join(__dirname, '..', 'assets', 'bvt-ai-chat-widget-logo-transparent.webp');
  assert.match(widget, /class="launcher-logo" src="/);
  assert.match(widget, /alt="Trợ lý AI đa năng"/);
  assert.match(widget, /new URL\('assets\/bvt-ai-chat-widget-logo-transparent\.webp\?v=ai-chat-v17-20261219a'/);
  assert.ok(widget.includes('.head-title{font-size:25px!important'));
  assert.ok(widget.includes('.avatar{width:54px!important;height:54px!important'));
  assert.ok(widget.includes('.avatar svg{width:48px!important;height:48px!important'));
  assert.ok(fs.existsSync(logoPath));
  assert.ok(fs.statSync(logoPath).size < 500_000);
  assert.ok(widget.includes('width:min(230px,calc(100vw - 28px))!important'));
  assert.ok(widget.includes('width:min(150px,calc(100vw - 24px))!important'));
  assert.match(widget, /aspect-ratio:3472\/1296/);
  assert.ok(widget.includes('position:fixed!important'));
  assert.ok(widget.includes('height:auto!important'));
  assert.ok(widget.includes('right:max(14px,env(safe-area-inset-right))!important'));
  assert.ok(widget.includes('bottom:max(16px,env(safe-area-inset-bottom))!important'));
  assert.doesNotMatch(widget, /class="launcher-logo" viewBox=/);
});

test('AI tutor is declared directly by HTML and no longer injected by the Service Worker', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<script id="bvt-ai-chat-widget-runtime" src="\.\/bvt-ai-chat-widget\.js\?v=ai-chat-v17-20261220-remediation-a" defer><\/script>/);
  assert.doesNotMatch(SOURCE, /injectMenu3RuntimeFix|aiWidgetTag|bvt-ai-chat-widget-runtime/);
});

test('local HanziWriter and stroke loader are precached while stroke data stays lazy', async () => {
  const harness = createHarness();
  await harness.install();
  assert.ok(harness.entries.has(new URL('vendor/hanzi-writer-3.5.0.min.js?v=hw-3-5-0-20261220a', SCOPE).href));
  assert.ok(harness.entries.has(new URL('stroke-data-loader.js?v=stroke-local-v2-0-1-20261220b', SCOPE).href));
  assert.equal([...harness.entries.keys()].some(key => key.includes('/data/stroke-data/')), false,
    'stroke data must not be downloaded during service-worker installation');
});

test('local stroke data is cached on first use and remains available offline', async () => {
  const strokeUrl = new URL('data/stroke-data/v2.0.1/4F60.json', SCOPE).href;
  const harness = createHarness({ strokeBody: '{"strokes":["M 0 0 L 1 1"],"medians":[[[0,0],[1,1]]]}' });
  await harness.install();
  assert.equal(harness.entries.has(strokeUrl), false);

  const first = await harness.requestAsset(strokeUrl);
  assert.equal(first.status, 200);
  assert.match(await first.text(), /"strokes"/);
  assert.equal(harness.entries.has(strokeUrl), true);

  harness.setOffline(true);
  const offline = await harness.requestAsset(strokeUrl);
  assert.equal(offline.status, 200);
  assert.match(await offline.text(), /"strokes"/);
});

test('cached stroke data is served cache-first without another network request', async () => {
  const strokeUrl = new URL('data/stroke-data/v2.0.1/4F60.json', SCOPE).href;
  const harness = createHarness();
  await harness.install();
  await harness.requestAsset(strokeUrl);
  const callsAfterFirst = harness.networkCalls.get(strokeUrl);
  assert.equal(callsAfterFirst, 1);

  harness.setOffline(true);
  const second = await harness.requestAsset(strokeUrl);
  assert.equal(second.status, 200);
  assert.equal(harness.networkCalls.get(strokeUrl), callsAfterFirst, 'cache hit must not touch the network');
});

test('cache reload bypasses cached stroke data and refreshes the entry', async () => {
  const strokeUrl = new URL('data/stroke-data/v2.0.1/4F60.json', SCOPE).href;
  const harness = createHarness({ strokeBody: '{"strokes":["M 0 0 L 1 1"],"medians":[[[0,0],[1,1]]]}' });
  await harness.install();
  await harness.requestAsset(strokeUrl);
  const callsAfterFirst = harness.networkCalls.get(strokeUrl);

  harness.setStrokeBody('{"strokes":["M 0 0 L 2 2"],"medians":[[[0,0],[2,2]]]}');
  const refreshed = await harness.requestAsset(strokeUrl, 'reload');
  assert.equal(refreshed.status, 200);
  assert.match(await refreshed.text(), /L 2 2/);
  assert.equal(harness.networkCalls.get(strokeUrl), callsAfterFirst + 1);
});

test('service worker stroke data version matches the vendored manifest', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/stroke-data/v2.0.1/manifest.json'), 'utf8'));
  assert.match(SOURCE, new RegExp(`const STROKE_DATA_VERSION = '${manifest.dataVersion.replace(/\./g, '\\.')}'`));
  assert.match(SOURCE, /const STROKE_DATA_PATH = '\/data\/stroke-data\/'/);
  assert.match(SOURCE, /vendor\/hanzi-writer-3\.5\.0\.min\.js\?v=hw-3-5-0-20261220a/);
  assert.match(SOURCE, /stroke-data-loader\.js\?v=stroke-local-v2-0-1-20261220b/);
});
