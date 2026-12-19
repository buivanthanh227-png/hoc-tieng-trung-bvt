'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const grammar = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
const byId = id => grammar.records.find(record => record.id === id);

const FIXED = {
  '第一': /dì\s*yī/i,
  '统一': /tǒng\s*yī/i,
  '一般': /yī\s?bān/i,
  '同一': /tóng\s*yī/i,
  '唯一': /wéi\s*yī/i,
  '单一': /dān\s*yī/i,
  '一一': /yī\s*yī/i,
};

function assertPinyin(label, chinese, pinyin, word, expected) {
  assert.ok(
    expected.test(pinyin),
    `${label} ${word}: expected ${expected}, got "${pinyin}" | zh: ${chinese}`
  );
}

test('Menu 1.3 grammar bank covers all 593 records and 2054 examples', () => {
  assert.equal(grammar.records.length, 593);
  const ids = grammar.records.map(record => record.id);
  assert.equal(new Set(ids).size, 593, 'grammar IDs must be unique');
  assert.deepEqual([...ids].sort((a, b) => a - b), Array.from({ length: 593 }, (_, index) => index + 1));
  assert.equal(grammar.records.reduce((total, record) => total + record.examples.length, 0), 2054);
  assert.equal(grammar.metadata.totalItems, 593);
  assert.equal(grammar.metadata.totalExamples, 2054);
});

test('Menu 1.3 fixed-morpheme Pinyin is correct across the full 593-record bank', () => {
  const seen = Object.fromEntries(Object.keys(FIXED).map(word => [word, 0]));

  for (const record of grammar.records) {
    const structurePinyin = String(record.grammarPinyin || '');
    const structure = String(record.grammar || '');

    for (const [word, expected] of Object.entries(FIXED)) {
      if (structure.includes(word)) {
        seen[word] += 1;
        assertPinyin(`ID ${record.id} grammarPinyin`, structure, structurePinyin, word, expected);
      }
      if (structurePinyin.includes(word)) {
        seen[word] += 1;
        assertPinyin(`ID ${record.id} grammarPinyin field`, structure, structurePinyin, word, expected);
      }
    }

    for (const [index, example] of record.examples.entries()) {
      for (const [word, expected] of Object.entries(FIXED)) {
        if (String(example.zh || '').includes(word)) {
          seen[word] += 1;
          assertPinyin(`ID ${record.id} example ${index}`, example.zh, String(example.pinyin || ''), word, expected);
        }
      }
    }
  }

  // The scan must have exercised the known occurrences; zero counts for
  // 同一/唯一/单一 are valid because this bank currently has no such examples.
  assert.ok(seen['第一'] >= 12, 'full scan must include the 第一 examples');
  assert.ok(seen['统一'] >= 1, 'full scan must include the 统一 example');
  assert.ok(seen['一般'] >= 10, 'full scan must include the 一般 examples');
  assert.ok(seen['一一'] >= 1, 'full scan must include the 一一 example');
});

test('Menu 1.3 ID 474 and all 一般 records keep the corrected readings', () => {
  const firstLine = byId(474).examples.find(example => example.zh.includes('第一线'));
  assert.ok(firstLine, 'ID 474 must retain 第一线');
  assert.ok(firstLine.pinyin.includes('dì yī xiàn'), `ID 474 第一线: ${firstLine.pinyin}`);

  const unified = byId(474).examples.find(example => example.zh.includes('统一'));
  assert.ok(unified, 'ID 474 must retain 统一');
  assert.ok(unified.pinyin.includes('tǒngyī'), `ID 474 统一: ${unified.pinyin}`);

  for (const id of [190, 262, 280, 421, 474]) {
    const record = byId(id);
    const examples = record.examples.filter(example => example.zh.includes('一般'));
    assert.ok(examples.length > 0, `ID ${id} must retain its 一般 examples`);
    for (const [index, example] of record.examples.entries()) {
      if (!example.zh.includes('一般')) continue;
      assert.match(example.pinyin, /yī\s?bān/i, `ID ${id} example ${index} 一般: ${example.pinyin}`);
      assert.doesNotMatch(example.pinyin, /y[ìí]\s?bān/i, `ID ${id} example ${index} must not use yì/yí: ${example.pinyin}`);
    }
    if (record.grammar.includes('一般')) {
      assert.match(record.grammarPinyin, /yī\s?bān/i, `ID ${id} grammarPinyin: ${record.grammarPinyin}`);
      assert.doesNotMatch(record.grammarPinyin, /y[ìí]\s?bān/i, `ID ${id} grammarPinyin must not use yì/yí: ${record.grammarPinyin}`);
    }
  }
});
