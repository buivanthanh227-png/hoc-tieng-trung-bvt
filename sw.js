'use strict';
const CACHE_NAME = 'hoc-trung-app-shell-v42-10-24-radical-art-v1-dict-lazy-ai-chat-v16-hsk-v9-iconless-menus-layout-v1-20261206-hsk-grammar-v1-20261210-fixd';
const PINYIN_AUDIO_CACHE = 'bvt-pinyin-audio-assets-v42-10';
const PINYIN_AUDIO_ORIGIN = 'https://cdn.jsdelivr.net';
const PINYIN_AUDIO_PATH = '/gh/hugolpz/audio-cmn@f759a0f18f27690742957619e1248ed91e9b3f2c/64k/syllabs/';

const REQUIRED_APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './sw.js',
  './icon.svg',
  './icon-v41-192.png',
  './icon-v41-512.png',
  './apple-touch-icon-v41.png',
  './menu3-pinyin-fix-v42.10.24.js',
  './hsk-dictionary.js',
  './luyen-so/',
  './luyen-so/index.html'
];

const OPTIONAL_APP_FILES = [
  './asr-worker.js',
  './asr-voice-worker.js',
  './asr-cloudflare-worker.js',
  './ocr-worker.js',
  './bvt-ai-chat-widget.js',
  './assets/bvt-ai-chat-widget-logo-transparent.webp',
  './hsk-grammar-browser.js?v=hsk-grammar-593-20261210d',
  './hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210d'
];

const RUNTIME_CACHE_FILES = [
  './data/cvdict-vi-2024-tones-122523.json',
  './data/hsk-3.0-cti-2026-12-05.json',
  './data/hsk-grammar-3.0-cti-2026-12-10.json'
];

const APP_FILES = REQUIRED_APP_FILES.concat(OPTIONAL_APP_FILES, RUNTIME_CACHE_FILES);

function isPinyinAudioRequest(url) {
  return url.origin === PINYIN_AUDIO_ORIGIN && url.pathname.startsWith(PINYIN_AUDIO_PATH);
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(REQUIRED_APP_FILES.map(file => cache.add(file)));
    await Promise.allSettled(
      OPTIONAL_APP_FILES.map(file => cache.add(file))
    ).then(results => {
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.warn('[SW] Optional asset was not precached: ' + OPTIONAL_APP_FILES[index], result.reason);
        }
      });
    });
    self.skipWaiting();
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
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (isPinyinAudioRequest(url)) {
    event.respondWith(cacheFirst(request, PINYIN_AUDIO_CACHE));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (RUNTIME_CACHE_FILES.some(file => url.pathname.endsWith(file.replace('./', '/')))) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(networkFirst(request));
});
