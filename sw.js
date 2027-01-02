'use strict';
const CACHE_NAME = 'hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103a';
const STROKE_DATA_VERSION = '2.0.1';
const STROKE_DATA_PATH = '/data/stroke-data/';
const REQUIRED_APP_FILES = ['./index.html','./luyen-so/index.html','./manifest.webmanifest','./hsk-stroke-engine.js?v=hsk-stroke-engine-v1-20270101d','./hsk-writing-modal.js?v=hsk-writing-modal-v2-20270103a','./menu3-pinyin-fix-v42.10.24.js?v=42.10.24-a11y-20261204','./hsk-dictionary.js?v=hsk-v12-tinh-gon-1-0-20270103a','./vendor/hanzi-writer-3.5.0.min.js?v=hw-3-5-0-20261220a','./stroke-data-loader.js?v=stroke-local-v2-0-1-20261220b','./menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-b','./data/hsk1-course-lessons.json?v=hsk1-course-20261220-remediation-a','./data/hsk2-course-lessons.json?v=hsk2-course-20261220-remediation-a','./data/hsk3-course-lessons.json?v=hsk3-course-20261220-remediation-a','./data/hsk4-course-lessons.json?v=hsk4-course-20261220-remediation-a','./data/hsk5-course-lessons.json?v=hsk5-course-20261220-remediation-a','./data/hsk6-course-lessons.json?v=hsk6-course-20261220-remediation-a','./vocab-stores.js?v=tinh-gon-1-0-20270103a','./hanzi-compare.js?v=tinh-gon-1-0-20270103a'];
// HSK 7-9 is a large (~2.7 MB) course file. It is precached as optional so the
// first offline open of C1/C2/C3 works without blocking the required app shell.
const OPTIONAL_APP_FILES = ['./icon.svg','./icon-v41-192.png','./icon-v41-512.png','./apple-touch-icon-v41.png','./asr-worker.js','./asr-voice-worker.js','./asr-cloudflare-worker.js','./ocr-worker.js','./bvt-ai-chat-widget.js?v=ai-chat-v17-20261220-remediation-a','./assets/bvt-ai-chat-widget-logo-transparent.webp?v=ai-chat-v17-20261219a','./hsk-grammar-browser.js?v=hsk-grammar-593-20261220-remediation-a','./hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-e','./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261220-remediation-a','./data/hanzi-structure-unihan.json?v=tinh-gon-1-0-20270103a'];
const RUNTIME_CACHE_FILES = ['./data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b','./data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a','./data/hsk-grammar-3.0-cti-2026-12-10.json?v=hsk-grammar-data-20261211b','./data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261220-remediation-a','./data/menu14/hsk-stroke-index.v1.json'];
// The 2026-12-10 grammar file is a build-time placeholder in the repository and is
// replaced by scripts/build_hsk_grammar.py during Pages deployment. Runtime code reads
// menu1-grammar-593-vi.json, so this entry is retained only for lazy compatibility.
const APP_FILES = REQUIRED_APP_FILES.concat(OPTIONAL_APP_FILES, RUNTIME_CACHE_FILES);
const INDEX_URL = new URL('index.html', self.registration.scope).href;
function navigationCacheKey(input) {
  const url = new URL(typeof input === 'string' ? input : input.url);
  url.search = ''; url.hash = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  return url.href;
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try { await cache.addAll(REQUIRED_APP_FILES); }
    catch (error) { await caches.delete(CACHE_NAME); throw error; }
    const optional = Promise.allSettled(OPTIONAL_APP_FILES.map(async file => {
      try { await cache.add(file); }
      catch (error) { console.warn('Optional app asset precache failed:', file, error && error.message ? error.message : error); }
    }));
    await self.skipWaiting();
    await optional;
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('hoc-trung-app-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await Promise.all(keys.filter(key => /^hoc-trung-app-shell-v/.test(key) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cacheKey = navigationCacheKey(request.url);
      try {
        const response = await fetch(new Request(request, { cache: 'no-store' }));
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(cacheKey, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        const fallback = (await caches.match(cacheKey)) || Response.error();
        return fallback;
      }
    })());
    return;
  }
  if (url.pathname.includes(STROKE_DATA_PATH)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const forceNetwork = request.cache === 'reload' || request.cache === 'no-cache';
      if (!forceNetwork) {
        const hit = await cache.match(request);
        if (hit) return hit;
      }
      try {
        const response = await fetch(request);
        const type = response.headers.get('content-type') || '';
        if (response.ok && type.includes('application/json')) {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const forceNetwork = request.cache === 'reload' || request.cache === 'no-cache';
    try {
      const response = await fetch(request);
      if (response.ok) {
        const isKnownAsset = APP_FILES.some(file => new URL(file, self.registration.scope).href === url.href)
          || url.pathname.includes('/data/menu14/hsk-stroke-index.v1.json')
          || url.pathname.includes('/data/hsk-3.0-cti-2026-12-05.json')
          || url.pathname.includes('/data/hsk-3.0-vi-gloss-20270101.json')
          || url.pathname.includes('/data/hsk-grammar-3.0-cti-2026-12-10.json')
          || url.pathname.includes('/data/menu1-grammar-593-vi.json')
          || url.pathname.includes('/data/hsk7-9-course-lessons.json');
        if (isKnownAsset) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone()).catch(() => {});
        }
      }
      return response;
    } catch (_) {
      if (forceNetwork) {
        const fallback = await caches.match(request);
        if (fallback) return fallback;
      }
      const fallback = await caches.match(request);
      return fallback || Response.error();
    }
  })());
});
