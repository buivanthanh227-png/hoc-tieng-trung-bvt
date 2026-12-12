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
const cvdict = JSON.parse(fs.readFileSync(path.join(root, 'data/cvdict-vi-2024-tones-122523.json'), 'utf8'));
const targets = [
  { word: '只', pinyin: 'zhī', meaning: 'lượng từ', length: '1' },
  { word: '没关系', pinyin: 'méi guānxi', meaning: 'không sao', length: '3' },
  { word: '米饭', pinyin: 'mǐfàn', meaning: 'cơm', length: '2' },
  { word: '漂亮', pinyin: 'piàoliang', meaning: 'đẹp', length: '2' },
  { word: '生病', pinyin: 'shēngbìng', meaning: 'ốm', length: '2' },
  { word: '中文', pinyin: 'zhōngwén', meaning: 'Trung Quốc', length: '2' }
];

function sliceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Thiếu đoạn mã: ${startMarker}`);
  return html.slice(start, end);
}

function makePracticeContext(rows) {
  const context = {
    practiceWordLength: '1',
    studyHskLevel: '一级',
    studySourceFor: () => 'hsk',
    practicePoolCache: new Map(),
    hskPracticeCache: new Map([['一级', { rows }]]),
    dictionary: cvdict,
    buildSeed: () => []
  };
  vm.createContext(context);
  vm.runInContext(sliceBetween('function simpleGloss(raw){', '\nfunction gloss(word)'), context);
  vm.runInContext(sliceBetween('function practiceRandomWordKey(row){', '\nfunction shufflePracticeWordKeys'), context);
  vm.runInContext(sliceBetween('function practicePool(){', '\nfunction updatePracticeLengthFilter'), context);
  return context;
}

test('HSK 1 ghép đủ 300 mục và khôi phục đúng sáu từ luyện tập', () => {
  const records = hskData.records.filter(record => hsk.primaryLevel(record.levelName) === '一级');
  assert.equal(records.length, 300);

  const set = hsk.buildPracticeSet(hskData.records, '一级', cvdict);
  assert.equal(set.total, 300);
  assert.equal(set.matched, 300);
  assert.equal(set.missing, 0);
  assert.equal(new Set(set.rows.map(row => `${row[0]}|${row[2]}`)).size, 300);

  const index = hsk.buildDictionaryIndex(cvdict);
  for (const target of targets) {
    const record = records.find(item => item.word === target.word && hsk.normalizePinyin(item.pinyin) === hsk.normalizePinyin(target.pinyin));
    assert.ok(record, `Thiếu bản ghi HSK: ${target.word} ${target.pinyin}`);
    const gloss = hsk.findExactGloss(record, index);
    assert.ok(gloss, `Không ghép được CVDICT: ${target.word}`);
    assert.equal(hsk.normalizePinyin(gloss[2]), hsk.normalizePinyin(target.pinyin));
    assert.match(gloss[3].toLowerCase(), new RegExp(target.meaning.toLowerCase()));
    if (target.word === '只') {
      assert.match(gloss[3], /lượng từ/);
      const wrongReading = hskData.records.find(item => item.word === '只' && item.pinyin === 'zhǐ');
      const wrongGloss = hsk.findExactGloss(wrongReading, index);
      assert.ok(wrongGloss);
      assert.match(wrongGloss[3], /chỉ/);
      assert.doesNotMatch(wrongGloss[3], /lượng từ/);
    }
  }

  const preparedRows = set.rows.map(row => [row[0], row[1], row[2], row[3], 'HSK1']);
  const context = makePracticeContext(preparedRows);
  const poolByLength = new Map();
  for (const length of ['1', '2', '3']) {
    context.practiceWordLength = length;
    context.practicePoolCache.clear();
    const pool = context.practicePool();
    poolByLength.set(length, pool);
    assert.equal(new Set(pool.map(row => row[0])).size, pool.length);
  }

  for (const target of targets) {
    const pool = poolByLength.get(target.length);
    assert.ok(pool.some(row => row[0] === target.word), `${target.word} phải có trong practicePool độ dài ${target.length}`);
  }
});
