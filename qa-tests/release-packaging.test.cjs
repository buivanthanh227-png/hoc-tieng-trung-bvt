'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const html = read('index.html');
const sw = read('sw.js');
const workflow = read('.github/workflows/deploy-pages.yml');
const manifest = JSON.parse(read('manifest.webmanifest'));
const datasetPath = path.join(ROOT, 'data/cvdict-vi-2024-tones-122523.json');

function metaValue(name, attribute = 'name') {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tag = html.match(new RegExp(`<meta\\s+${attribute}=["']${escaped}["'][^>]*>`, 'i'));
  if (!tag) return null;
  return tag[0].match(/content=["']([^"']*)["']/i)?.[1] || null;
}

test('visible app version remains synchronized with the manifest and README', () => {
  const expected = 'V42.10.24';
  assert.equal(manifest.name.split('· ').at(-1), expected);
  const expectedTitle = `Học Tiếng Trung BVT — Từ điển và công cụ luyện tập · ${expected}`;
  assert.equal(html.match(/<title>([^<]+)<\/title>/)?.[1], expectedTitle);
  assert.equal(metaValue('og:title', 'property'), expectedTitle);
  assert.equal(metaValue('twitter:title'), expectedTitle);
  assert.ok(html.includes('<div class="bvt-footer-version-row-v2"><strong>HỌC TIẾNG TRUNG · Phiên bản V42.10.24</strong></div>'));
  assert.ok(read('README.md').includes(`Phiên bản phát hành hiện tại: **${expected}**.`));
  assert.ok(workflow.includes(`if target != "${expected}"`));
  assert.ok(workflow.includes('title_pattern.subn'));
  assert.ok(workflow.includes('og_title_pattern.subn'));
  assert.ok(workflow.includes('twitter_title_pattern.subn'));
  assert.ok(workflow.includes('footer_pattern.subn'));
  assert.ok(!workflow.includes('version_pattern.subn'), 'do not rewrite historical/runtime versions across the whole HTML artifact');
  assert.ok(!workflow.includes('id="bvt-dictionary-count-placement"'), 'production verification must not require the removed duplicate dictionary count');
  assert.ok(html.includes('menu3-pinyin-fix-v42.10.24.js'), 'the separately versioned Menu 3 runtime path must remain pinned');
});

test('dictionary is an external versioned asset and not embedded in the HTML', () => {
  const url = './data/cvdict-vi-2024-tones-122523.json';
  assert.ok(html.includes("const BUNDLED_DICTIONARY_VERSION='cedict-vi-2024-tones-122523'"));
  assert.ok(html.includes(`const BUNDLED_DICTIONARY_URL='${url}'`));
  assert.ok(html.includes('await new Promise(resolve=>'));
  assert.ok(html.includes('requestIdleCallback(()=>resolve(),{timeout:1200})'));
  assert.ok(html.includes('if(cachedVersion===BUNDLED_DICTIONARY_VERSION)'));
  assert.ok(html.includes('CVDICT đã lưu'));
  assert.ok(html.includes('Ứng dụng vẫn có bộ từ cơ bản'));
  assert.ok(fs.existsSync(datasetPath), 'versioned dictionary asset must exist');
  assert.ok(fs.statSync(path.join(ROOT, 'index.html')).size < 1_500_000, 'HTML shell should stay below 1.5 MB');

  const entries = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
  assert.ok(Array.isArray(entries));
  assert.ok(entries.length >= 120_000, `expected full dictionary, got ${entries.length}`);
  assert.ok(entries.every(row => Array.isArray(row) && row.length >= 4 && row.slice(0, 4).every(value => typeof value === 'string')));
  assert.ok(entries.some(row => row[0] === '你好'), 'common lookup sample should remain in the extracted dataset');
  assert.ok(workflow.includes('cp data/cvdict-vi-2024-tones-122523.json site/data/'));
});

test('failed forced dictionary refresh preserves a previously loaded full dictionary', async () => {
  const start = html.indexOf('async function loadBundledDictionary(');
  const end = html.indexOf('\nasync function init(){', start);
  assert.ok(start >= 0 && end > start, 'dictionary loader function must be present');

  const status = { hidden: true, className: '', textContent: '' };
  const badge = { textContent: 'CVDICT bản dữ liệu riêng' };
  const context = {
    dictionary: Array.from({ length: 120_000 }, () => ['漢', '漢', 'hàn', 'chữ Hán']),
    BUNDLED_DICTIONARY_VERSION: 'cedict-vi-2024-tones-122523',
    BUNDLED_DICTIONARY_URL: './data/cvdict-vi-2024-tones-122523.json',
    $: id => ({ 'dict-status': status, 'dict-source-badge': badge })[id],
    fetch: async () => { throw new Error('offline'); },
    mergeRows: rows => rows,
    buildSeed: () => [['你', '你', 'nǐ', 'bạn']],
    setDictionary() { throw new Error('must retain the already-loaded dictionary'); },
    setTopStatus(value) { context.topStatus = value; },
    Error,
    Array,
    Promise
  };
  vm.createContext(context);
  vm.runInContext(html.slice(start, end), context);

  const loaded = await context.loadBundledDictionary({ forceRefresh: true });
  assert.equal(loaded, false);
  assert.equal(context.dictionary.length, 120_000);
  assert.match(status.textContent, /Dữ liệu đang dùng vẫn được giữ nguyên/);
  assert.equal(badge.textContent, 'CVDICT bản dữ liệu riêng');
  assert.equal(context.topStatus, 'Từ điển đầy đủ vẫn sẵn sàng');
});

test('share and search metadata have canonical URL, descriptions, image assets and crawler files', () => {
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
  assert.equal(canonical, 'https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/');
  assert.equal(metaValue('robots'), 'index,follow');
  for (const key of ['og:type', 'og:site_name', 'og:locale', 'og:url', 'og:title', 'og:description', 'og:image', 'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']) {
    assert.ok(metaValue(key, 'property') || metaValue(key), `metadata missing: ${key}`);
  }
  assert.equal(metaValue('og:url', 'property'), canonical);
  const image = metaValue('og:image', 'property');
  assert.match(image, /\/icon-v41-512\.png$/);
  assert.ok(fs.existsSync(path.join(ROOT, 'icon-v41-512.png')));
  assert.ok(read('sitemap.xml').includes(`<loc>${canonical}</loc>`));
  assert.match(read('robots.txt'), /Sitemap: https:\/\/buivanthanh227-png\.github\.io\/hoc-tieng-trung-bvt\/sitemap\.xml/);
  assert.ok(workflow.includes('cp robots.txt sitemap.xml site/'));
  assert.ok(workflow.includes('"$BASE_URL/sitemap.xml"'));
  assert.ok(workflow.includes('"$BASE_URL/robots.txt"'));
});
