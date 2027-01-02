'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const hsk = require('../hsk-dictionary.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const hskData = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));
const hskGloss = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-vi-gloss-20270101.json'), 'utf8'));

function sliceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Missing source slice: ${startMarker}`);
  return html.slice(start, end);
}

const practicePoolSource = sliceBetween('function practicePool(){', '\nfunction updatePracticeLengthFilter()');
const dictionaryLoaderSource = sliceBetween('function buildDictionaryFromHsk(', '\nasync function init(){');
const mapper = {};
vm.createContext(mapper);
vm.runInContext(sliceBetween('function buildDictionaryFromHsk(', '\nasync function loadHskDictionary(){'), mapper);
// Menu 1.1 is hidden: every menu now reads the same 11.000 HSK rows the app builds at boot.
const hskRows = mapper.buildDictionaryFromHsk(hskData, hskGloss);
const preparedRows = hsk.buildPracticeSet(hskData.records, '一级', hskRows).rows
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
    dictionary: hskRows,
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

function makeDictionaryLoaderContext({ rowsPayload, glossPayload, fetchImpl } = {}) {
  const status = { hidden: true, className: '', textContent: '' };
  const context = {
    console, Error, Array, Promise, Map, Set, String, JSON,
    dictionary: [['你', '', 'nǐ', 'bạn', '一级']],
    HSK_DICTIONARY_ROWS_URL: './data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b',
    HSK_DICTIONARY_GLOSS_URL: './data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a',
    $: (id) => (id === 'dict-status' ? status : null),
    fetch: fetchImpl,
    buildSeed: () => [['你', '', 'nǐ', 'bạn', '一级']],
    setDictionary(rows, source) { context.dictionary = rows; context.source = source; },
    setTopStatus(value) { context.topStatus = value; }
  };
  vm.createContext(context);
  vm.runInContext(dictionaryLoaderSource, context);
  context.rowsPayload = rowsPayload;
  context.glossPayload = glossPayload;
  return { context, status };
}

test('the boot dictionary is the HSK 3.0 dataset, never the retired 122k CVDICT file', async () => {
  assert.doesNotMatch(html, /cvdict-vi-2024-tones-122523\.json/i, 'the app must not request the retired dictionary');
  assert.match(html, /const HSK_DICTIONARY_ROWS_URL='\.\/data\/hsk-3\.0-cti-2026-12-05\.json\?v=hsk-vocabulary-20261211b'/);
  assert.match(html, /const HSK_DICTIONARY_GLOSS_URL='\.\/data\/hsk-3\.0-vi-gloss-20270101\.json\?v=hsk-gloss-20270101a'/);

  assert.equal(typeof mapper.buildDictionaryFromHsk, 'function');

  const rows = hskRows;
  assert.equal(rows.length, 11000, 'all HSK rows stay available to every menu');
  assert.equal(rows[0][0], '爱');
  assert.equal(rows[0][2], 'ài');
  assert.equal(rows[0][4], '一级');
  assert.ok(String(rows[0][3]).length > 0, 'the Vietnamese gloss comes from the audited gloss file');
  assert.equal(rows[0][1], '', 'the dataset holds no traditional form, so none is invented');

  const unglossed = mapper.buildDictionaryFromHsk({ records: [{ id: 'x', word: '測', pinyin: 'cè', levelName: '七-九级' }] }, { records: [] });
  assert.equal(unglossed.length, 1);
  assert.equal(unglossed[0].join('|'), '測||cè||七-九级', 'a missing gloss stays empty instead of being invented');
});

test('the HSK loader reports success and keeps the fallback rows when the network fails', async () => {
  const ok = makeDictionaryLoaderContext({
    rowsPayload: hskData,
    glossPayload: hskGloss,
    fetchImpl: async (url) => ({ ok: true, json: async () => (String(url).includes('gloss') ? hskGloss : hskData) })
  });
  assert.equal(await ok.context.loadHskDictionary(), true);
  assert.equal(ok.context.dictionary.length, 11000);
  assert.equal(ok.context.source, 'HSK 3.0 · 11.000 từ');
  assert.equal(ok.status.hidden, true);

  const failed = makeDictionaryLoaderContext({ fetchImpl: async () => { throw new Error('offline'); } });
  assert.equal(await failed.context.loadHskDictionary(), false);
  assert.equal(failed.context.dictionary.length, 1, 'the fallback rows stay in place');
  assert.match(failed.status.textContent, /Chưa tải được danh sách HSK 3\.0/);
  assert.equal(failed.status.hidden, false);

  const httpError = makeDictionaryLoaderContext({ fetchImpl: async () => ({ ok: false, status: 503 }) });
  assert.equal(await httpError.context.loadHskDictionary(), false);
  assert.match(httpError.status.textContent, /HTTP 503/);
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
