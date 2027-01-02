'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const sw = read('sw.js');
const workflow = read('.github/workflows/deploy-pages.yml');
const hskData = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
const hskGloss = JSON.parse(read('data/hsk-3.0-vi-gloss-20270101.json'));

function sliceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Missing source slice: ${startMarker}`);
  return html.slice(start, end);
}

const mapper = {};
vm.createContext(mapper);
vm.runInContext(sliceBetween('function buildDictionaryFromHsk(', '\nasync function loadHskDictionary(){'), mapper);
const rows = mapper.buildDictionaryFromHsk(hskData, hskGloss);

test('Menu 1.1 is hidden while its panel, inputs and data stay in the repo as a backup', () => {
  const tabTag = (html.match(/<button[^>]*id="menu1-tab-dict"[^>]*>/) || [''])[0];
  assert.match(tabTag, /\bhidden\b/, 'the 1.1 card must be hidden');
  assert.match(tabTag, /aria-selected="false"/, 'a hidden card cannot be the selected tab');
  assert.doesNotMatch(tabTag, /is-active/, 'the hidden 1.1 card must not look active');
  assert.match((html.match(/<button[^>]*id="menu1-tab-hsk"[^>]*>/) || [''])[0], /aria-selected="true"/, 'Menu 1.2 takes the open tab');

  assert.match((html.match(/<div[^>]*id="menu1-panel-dict"[^>]*>/) || [''])[0], /\bhidden\b/, 'the 1.1 panel starts hidden');
  assert.doesNotMatch((html.match(/<div[^>]*id="menu1-panel-hsk"[^>]*>/) || [''])[0], /\bhidden\b/, 'the 1.2 panel is visible');

  for (const id of ['dict-search-meaning', 'dict-search-hanzi', 'dict-search-pinyin', 'dict-list']) {
    assert.ok(html.includes(`id="${id}"`), `backup markup for ${id} must stay in place`);
  }
  assert.match(html, /#panel-dict \.menu1-submenu-card\[hidden\]\{display:none!important\}/, 'the hidden card leaves no empty grid cell');
  assert.match(html, /#panel-dict \.menu1-submenu-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/, 'two visible cards share the row');
});

test('the dictionary-source button is gone and the 12 MB file is no longer downloaded', () => {
  assert.ok(!html.includes('id="update-dict"'), 'the dictionary source button is removed');
  assert.doesNotMatch(html, /cvdict-vi-2024-tones-122523\.json/i, 'no runtime code may request the retired file');
  assert.doesNotMatch(html, /BUNDLED_DICTIONARY_URL|loadBundledDictionary|downloadDictionary|CVDICT\.u8/, 'the old download paths are gone');
  assert.doesNotMatch(sw, /cvdict/i, 'the service worker neither precaches nor caches it');
  assert.ok(!workflow.includes('cp data/cvdict-vi-2024-tones-122523.json site/data/'), 'Pages no longer copies it');
  assert.ok(workflow.includes('CVDICT must not be published'), 'packaging fails if the file is ever published again');
  assert.ok(fs.existsSync(path.join(root, 'data/cvdict-vi-2024-tones-122523.json')), 'the file itself stays in the repository as the backup');
});

test('every menu that used the 1.1 dictionary now reads the 11.000 HSK rows', () => {
  assert.ok(html.includes("const HSK_DICTIONARY_ROWS_URL='./data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b'"));
  assert.ok(html.includes("const HSK_DICTIONARY_GLOSS_URL='./data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a'"));
  assert.match(html, /setDictionary\(rows,'HSK 3\.0 · 11\.000 từ'\);/, 'the boot rows are the HSK dataset');

  assert.equal(rows.length, 11000);
  assert.equal(rows[0].join('|'), '爱||ài|' + String(hskGloss.records[0].vi || '').trim() + '|一级');
  assert.equal(rows[0][1], '', 'no traditional form is invented for the HSK rows');

  const nver = rows.find(row => row[0] === '女儿');
  assert.equal(nver[2], "nǚ'ér", 'typographic apostrophes become the plain reading the menus expect');
  assert.ok(!rows.some(row => /[\u2018\u2019/]/.test(row[2])), 'no row keeps a typographic apostrophe or a slash reading');

  const emptyGloss = rows.filter(row => !row[3]);
  assert.equal(emptyGloss.length, 20, 'the snapshot keeps its 20 rows without a verified Vietnamese gloss');
  assert.ok(emptyGloss.every(row => row[3] === ''), 'an unverified gloss stays empty instead of being invented');

  const pinyin18Label = html.match(/rows\.forEach\(\(row,index\)=>add\(row,'([^']+)',index\)\)/);
  assert.equal(pinyin18Label && pinyin18Label[1], 'HSK 3.0', 'the pinyin index labels its rows with the real source');
});

test('the HSK row shape stays compatible with the menus that index it', () => {
  assert.ok(rows.every(row => Array.isArray(row) && row.length === 5), 'rows stay [chữ Hán, phồn thể, pinyin, nghĩa, cấp HSK]');
  assert.ok(rows.every(row => typeof row[0] === 'string' && row[0] && typeof row[2] === 'string' && row[2]));
  const levels = new Set(rows.map(row => row[4]));
  for (const level of ['一级', '二级', '三级', '四级', '五级', '六级', '七-九级']) assert.ok(levels.has(level), `level ${level} survives the mapping`);
  const unique = new Set(rows.map(row => row[0] + '|' + row[2]));
  assert.equal(unique.size, rows.length, 'no duplicated word+reading pair');
});
