'use strict';
const CACHE_NAME = 'hoc-trung-app-shell-v42-10-24-radical-art-v1-dict-lazy-ai-chat-v16-hsk-v9-iconless-menus-layout-v1-20261206-hsk-grammar-v1-20261210-fixe';
const PINYIN_AUDIO_CACHE = 'bvt-pinyin-audio-assets-v42-10';
const PINYIN_AUDIO_ORIGIN = 'https://cdn.jsdelivr.net';
const PINYIN_AUDIO_PATH = '/gh/hugolpz/audio-cmn@f759a0f18f27690742957619e1248ed91e9b3f2c/64k/syllabs/';
const LOCAL_PINYIN_AUDIO_ENABLED = true;
const REQUIRED_APP_FILES = ['./index.html','./luyen-so/index.html','./manifest.webmanifest','./menu3-pinyin-fix-v42.10.24.js','./hsk-dictionary.js?v=hsk-v7-dual-source-20261206'];
const OPTIONAL_APP_FILES = ['./icon.svg','./icon-v41-192.png','./icon-v41-512.png','./apple-touch-icon-v41.png','./asr-worker.js','./asr-voice-worker.js','./asr-cloudflare-worker.js','./ocr-worker.js','./bvt-ai-chat-widget.js','./assets/bvt-ai-chat-widget-logo-transparent.webp','./hsk-grammar-browser.js?v=hsk-grammar-593-20261211a','./hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210e'];
const RUNTIME_CACHE_FILES = ['./data/cvdict-vi-2024-tones-122523.json','./data/hsk-3.0-cti-2026-12-05.json','./data/hsk-grammar-3.0-cti-2026-12-10.json'];
const APP_FILES = REQUIRED_APP_FILES.concat(OPTIONAL_APP_FILES, RUNTIME_CACHE_FILES);
const INDEX_URL = new URL('index.html', self.registration.scope).href;
async function injectMenu3RuntimeFix(response) {
  if (!response || !response.ok) return response;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return response;
  const html = await response.text();
  const patchUrl = new URL('menu3-pinyin-fix-v42.10.24.js?v=42.10.24-a11y-20261204', self.registration.scope).href;
  const scriptTag = '<script id="bvt-v421024-menu3-runtime" src="' + patchUrl + '" defer></script>';
  const aiWidgetUrl = new URL('bvt-ai-chat-widget.js?v=ai-chat-v16-20261201', self.registration.scope).href;
  const aiWidgetTag = '<script id="bvt-ai-chat-widget-runtime" src="' + aiWidgetUrl + '" defer></script>';
  let updated = html;
  if (!updated.includes('bvt-v421024-menu3-runtime') && !updated.includes(patchUrl)) {
    updated = updated.replace(/<\/body\s*>/i, scriptTag + '</body>');
  }
  if (!updated.includes('bvt-ai-chat-widget-runtime') && !updated.includes(aiWidgetUrl)) {
    updated = updated.replace(/<\/body\s*>/i, aiWidgetTag + '</body>');
  }
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('content-md5');
  return new Response(updated, { status: response.status, statusText: response.statusText, headers });
}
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
    await Promise.allSettled(OPTIONAL_APP_FILES.map(file => cache.add(file)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('hoc-trung-app-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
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
      const deliver = response => cacheKey === INDEX_URL ? injectMenu3RuntimeFix(response) : response;
      try {
        const response = await fetch(new Request(request, { cache: 'no-store' }));
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(cacheKey, response.clone()).catch(() => {});
        }
        return await deliver(response);
      } catch (_) {
        const fallback = (await caches.match(cacheKey)) || Response.error();
        return await deliver(fallback);
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const forceNetwork = request.cache === 'reload' || request.cache === 'no-cache';
    const cached = forceNetwork ? undefined : await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && APP_FILES.some(file => new URL(file, self.registration.scope).href === url.href)) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
