'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const hsk = require('../hsk-dictionary.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const cvdict = JSON.parse(fs.readFileSync(path.join(root, 'data/cvdict-vi-2024-tones-122523.json'), 'utf8'));
const hskData = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));

function sliceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Missing source slice: ${startMarker}`);
  return html.slice(start, end);
}

const practicePoolSource = sliceBetween('function practicePool(){', '\nfunction updatePracticeLengthFilter()');
const dictionaryLoaderSource = sliceBetween('function setDictSourceBadge(', '\nasync function init(){');
const preparedRows = hsk.buildPracticeSet(hskData.records, '一级', cvdict).rows
  .map((row) => [row[0], row[1], row[2], row[3], 'HSK1']);

function patternFromPool(name) {
  const match = practicePoolSource.match(new RegExp(`const ${name}=(\\/[^\\n]+?\\/[a-z]*);`));
  assert.ok(match, `practicePool pattern missing: ${name}`);
  return Function(`return (${match[1]});`)();
}

function makePracticeContext() {
  const context = {
    practiceWordLength: '1',
    studyHskLevel: '一级',
    studySourceFor: () => 'hsk',
    practicePoolCache: new Map(),
    hskPracticeCache: new Map([['一级', { rows: preparedRows }]]),
    dictionary: cvdict,
    buildSeed: () => []
  };
  vm.createContext(context);
  vm.runInContext(sliceBetween('function simpleGloss(raw){', '\nfunction gloss(word)'), context);
  vm.runInContext(sliceBetween('function practiceRandomWordKey(row){', '\nfunction shufflePracticeWordKeys'), context);
  vm.runInContext(practicePoolSource, context);
  assert.equal(typeof context.practicePool, 'function');
  return context;
}

function poolWords(context, length) {
  context.practiceWordLength = length;
  context.practicePoolCache.clear();
  const words = context.practicePool().map((row) => row[0]);
  assert.equal(new Set(words).size, words.length, `pool length ${length} must not contain duplicates`);
  return words;
}

function makeDictionaryLoaderContext({ fetchImpl, fetchTextImpl, protocol = 'https:' }) {
  const status = { hidden: true, className: '', textContent: '' };
  const updateButton = { disabled: false, addEventListener() {} };
  const elements = { 'dict-status': status, 'update-dict': updateButton };
  const context = {
    console, Error, Array, Promise, setTimeout, clearTimeout, AbortController,
    location: { protocol },
    dictionary: [['你', '你', 'nǐ', 'bạn']],
    BUNDLED_DICTIONARY_VERSION: 'cedict-vi-2024-tones-122523',
    BUNDLED_DICTIONARY_URL: './data/cvdict-vi-2024-tones-122523.json',
    DATA_URLS: ['https://example.test/CVDICT.u8'],
    $: (id) => elements[id] || null,
    fetch: fetchImpl,
    fetchDictionaryText: fetchTextImpl,
    parseCVDICT: () => Array.from({ length: 50000 }, () => ['漢', '漢', 'hàn', 'chữ Hán']),
    mergeRows: (rows) => rows,
    buildSeed: () => [['你', '你', 'nǐ', 'bạn']],
    setDictionary(rows) { context.dictionary = rows; },
    setTopStatus(value) { context.topStatus = value; },
    idbPut: async () => true,
    localStorage: { getItem: () => null, setItem() {} }
  };
  vm.createContext(context);
  vm.runInContext(dictionaryLoaderSource, context);
  return { context, status, updateButton };
}

test('Menu 1.2 dictionary loaders tolerate the absent dict-source-badge element', async () => {
  assert.doesNotMatch(html, /\$\('dict-source-badge'\)\.textContent\s*=/);
  assert.match(html, /function setDictSourceBadge\(text\)\{const badge=\$\('dict-source-badge'\);if\(badge\)badge\.textContent=text;\}/);

  const bundledRow = ['漢', '漢', 'hàn', 'chữ Hán'];
  const bundled = makeDictionaryLoaderContext({
    fetchImpl: async () => ({ ok: true, json: async () => Array.from({ length: 120000 }, () => bundledRow) })
  });
  assert.equal(await bundled.context.loadBundledDictionary({ forceRefresh: true }), true);
  assert.equal(bundled.context.topStatus, 'Từ điển đầy đủ đã sẵn sàng');

  const bundledFailure = makeDictionaryLoaderContext({
    fetchImpl: async () => { throw new Error('offline'); }
  });
  assert.equal(await bundledFailure.context.loadBundledDictionary({ forceRefresh: true }), false);
  assert.match(bundledFailure.status.textContent, /Chưa tải được bộ từ điển đầy đủ/);
});

test('downloadDictionary re-enables the update button after success and failure without a badge element', async () => {
  const success = makeDictionaryLoaderContext({
    fetchImpl: async () => { throw new Error('not used'); },
    fetchTextImpl: async () => '漢 hàn chữ Hán'.repeat(1000)
  });
  await success.context.downloadDictionary();
  assert.equal(success.updateButton.disabled, false);
  assert.equal(success.context.topStatus, 'Đã nạp từ điển CVDICT');

  const failure = makeDictionaryLoaderContext({
    fetchImpl: async () => { throw new Error('not used'); },
    fetchTextImpl: async () => { throw new Error('offline'); }
  });
  await failure.context.downloadDictionary();
  assert.equal(failure.updateButton.disabled, false);
  assert.match(failure.status.textContent, /Chưa tải được bộ từ điển lớn/);
});

test('practicePool keeps học words while still filtering a standalone họ meaning', () => {
  const metaMeaning = patternFromPool('metaMeaning');
  assert.equal(metaMeaning.test('học sinh'), false);
  assert.equal(metaMeaning.test('học'), false);
  assert.equal(metaMeaning.test('họ'), true);
  assert.equal(metaMeaning.test('Họ Nguyễn'), true);

  const context = makePracticeContext();
  const byLength = {
    1: poolWords(context, '1'),
    2: poolWords(context, '2'),
    3: poolWords(context, '3')
  };
  assert.ok(byLength[1].includes('学'), '学 should be in the HSK1 length-1 pool');
  for (const word of ['同学', '学生', '学习']) assert.ok(byLength[2].includes(word), `${word} should be in the HSK1 length-2 pool`);
  for (const word of ['小学生', '中学生']) assert.ok(byLength[3].includes(word), `${word} should be in the HSK1 length-3 pool`);
});

test('practicePool accepts ǚ pinyin without loosening other pinyin characters', () => {
  const pinyinPattern = patternFromPool('pinyinPattern');
  for (const pinyin of ['nǚ', "nǚ'ér", 'nǚpéngyou', 'nǚshì']) assert.ok(pinyinPattern.test(pinyin), `${pinyin} should be accepted`);
  assert.equal(pinyinPattern.test('nǚ*'), false);
  assert.equal(pinyinPattern.test('nǚ1'), false);

  const context = makePracticeContext();
  const byLength = {
    1: poolWords(context, '1'),
    2: poolWords(context, '2'),
    3: poolWords(context, '3')
  };
  assert.ok(byLength[1].includes('女'), '女 should be in the HSK1 length-1 pool');
  for (const word of ['女儿', '女士']) assert.ok(byLength[2].includes(word), `${word} should be in the HSK1 length-2 pool`);
  assert.ok(byLength[3].includes('女朋友'), '女朋友 should be in the HSK1 length-3 pool');
});
