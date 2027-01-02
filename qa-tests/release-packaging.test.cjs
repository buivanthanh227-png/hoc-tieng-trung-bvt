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
  const expected = 'V43.0';
  const expectedTitle = `HỌC TIẾNG TRUNG BVT-${expected}`;
  assert.equal(manifest.name, expectedTitle);
  assert.equal(html.match(/<title>([^<]+)<\/title>/)?.[1], expectedTitle);
  assert.equal(metaValue('og:title', 'property'), expectedTitle);
  assert.equal(metaValue('twitter:title'), expectedTitle);
  const footer = html.split('<footer class="app-footer-meta" id="app-footer-meta">')[1]?.split('</footer>')[0] || '';
  assert.ok(footer.includes('CÔNG CỤ ĐƯỢC PHÁT TRIỂN TỪ Ý TƯỞNG CỦA BÙI VĂN THANH'));
  assert.equal((footer.match(/<div\b/g) || []).length, 1, 'footer contains only the author-credit line');
  assert.doesNotMatch(footer, /Phiên bản|bvt-clock|local-visit-stats|Nguồn:|HSK 7–9 —/i);
  assert.ok(html.includes('<title>HỌC TIẾNG TRUNG BVT-V43.0</title>'), 'release version remains in the website title');
  assert.doesNotMatch(html, /bvt-footer-meta-move-v[12]|bvt-v4273-header-clock/);
  const readme = read('README.md');
  assert.ok(readme.includes(`# ${expectedTitle}`));
  assert.ok(readme.includes(`Phiên bản phát hành hiện tại:** **${expected}`));
  assert.ok(workflow.includes(`"version":"${expected}"`), 'the packaged build-info must report the current release version');
  assert.ok(!workflow.includes('version_pattern.subn'), 'do not rewrite historical/runtime versions across the whole HTML artifact');
  assert.ok(!workflow.includes('id="bvt-dictionary-count-placement"'), 'production packaging must not require the removed duplicate dictionary count');
  assert.ok(html.includes('menu3-pinyin-fix-v42.10.24.js'), 'the separately versioned Menu 3 runtime path must remain pinned');
});

test('the retired 122k CVDICT dictionary stays in the repo as a backup but is never shipped', () => {
  assert.doesNotMatch(html, /cvdict-vi-2024-tones-122523\.json/i, 'the HTML must not request the retired dictionary');
  assert.doesNotMatch(sw, /cvdict/i, 'the service worker must not cache the retired dictionary');
  assert.ok(!workflow.includes('cp data/cvdict-vi-2024-tones-122523.json site/data/'), 'Pages must stop copying the 12 MB file');
  assert.ok(workflow.includes('CVDICT must not be published'), 'packaging must fail loudly if the file reappears in site/');
  assert.ok(html.includes("const HSK_DICTIONARY_ROWS_URL='./data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b'"));
  assert.ok(html.includes("const HSK_DICTIONARY_GLOSS_URL='./data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a'"));
  assert.ok(fs.existsSync(datasetPath), 'the CVDICT file remains available on disk as the documented backup');
  assert.ok(fs.statSync(path.join(ROOT, 'index.html')).size < 1_500_000, 'HTML shell should stay below 1.5 MB');

  const entries = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
  assert.ok(Array.isArray(entries));
  assert.ok(entries.length >= 120_000, `expected the backup dictionary, got ${entries.length}`);
});

test('a failed HSK boot keeps the fallback rows and says so instead of pretending to have data', async () => {
  const start = html.indexOf('async function loadHskDictionary(');
  const end = html.indexOf('\nasync function init(){', start);
  assert.ok(start >= 0 && end > start, 'the HSK loader must be present');

  const status = { hidden: true, className: '', textContent: '' };
  const context = {
    dictionary: [['你', '', 'nǐ', 'bạn', '一级']],
    HSK_DICTIONARY_ROWS_URL: './data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b',
    HSK_DICTIONARY_GLOSS_URL: './data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a',
    $: id => (id === 'dict-status' ? status : null),
    fetch: async () => { throw new Error('offline'); },
    setDictionary() { throw new Error('must not install rows when the download fails'); },
    setTopStatus(value) { context.topStatus = value; },
    buildDictionaryFromHsk: () => { throw new Error('must not map rows when the download fails'); },
    Error,
    Array,
    Promise
  };
  vm.createContext(context);
  vm.runInContext(html.slice(start, end), context);

  assert.equal(await context.loadHskDictionary(), false);
  assert.equal(context.dictionary.length, 1);
  assert.match(status.textContent, /Chưa tải được danh sách HSK 3\.0 \(offline\)/);
  assert.equal(context.topStatus, 'Chưa tải được dữ liệu HSK 3.0 · đang dùng bộ từ dự phòng');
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
  assert.ok(workflow.includes('cp robots.txt sitemap.xml site/'), 'the packaged site must include the crawler files');
  assert.ok(fs.existsSync(path.join(ROOT, 'robots.txt')));
  assert.ok(fs.existsSync(path.join(ROOT, 'sitemap.xml')));
});
