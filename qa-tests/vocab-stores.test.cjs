'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const { createStores } = require(path.join(__dirname, '..', 'vocab-stores.js'));

function memoryStorage(seed) {
  const data = new Map(Object.entries(seed || {}));
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(key, String(value)); },
    removeItem: key => { data.delete(key); },
    dump: () => Object.fromEntries(data)
  };
}

test('the compare list keeps at most eight characters and never duplicates one', () => {
  const stores = createStores({ storage: memoryStorage() });
  assert.equal(stores.compare.add({ word: '未', pinyin: 'wèi', vi: 'chưa' }).status, 'added');
  assert.equal(stores.compare.add({ word: '未', pinyin: 'wèi' }).status, 'duplicate');
  for (const word of ['末', '朱', '本', '木', '林', '森', '休']) {
    assert.equal(stores.compare.add({ word }).status, 'added');
  }
  assert.equal(stores.compare.list().length, 8);
  assert.equal(stores.compare.add({ word: '人' }).status, 'full');
  assert.equal(stores.compare.list().length, 8);
  assert.equal(stores.compare.has('末'), true);
  assert.equal(stores.compare.remove('末').length, 7);
  assert.equal(stores.compare.has('末'), false);
  assert.equal(stores.compare.clear().length, 0);
});

test('the compare list survives a reload because it is read back from storage', () => {
  const storage = memoryStorage();
  const first = createStores({ storage });
  first.compare.add({ word: '未', pinyin: 'wèi', vi: 'chưa', level: 'HSK 4' });
  first.compare.add({ word: '末', pinyin: 'mò', vi: 'cuối' });
  const second = createStores({ storage });
  const words = second.compare.list().map(item => item.word);
  assert.deepEqual(words, ['未', '末']);
  assert.equal(second.compare.list()[0].vi, 'chưa');
});

test('the saved-word list is independent from the compare list', () => {
  const storage = memoryStorage();
  const stores = createStores({ storage });
  stores.compare.add({ word: '未' });
  stores.saved.add({ word: '学生', pinyin: 'xuésheng', vi: 'học sinh' });
  assert.equal(stores.compare.list().length, 1);
  assert.equal(stores.saved.list().length, 1);
  const keys = Object.keys(storage.dump());
  assert.deepEqual(keys.sort(), ['bvt-hanzi-compare-v1', 'bvt-saved-words-v1']);
});

test('saved words dedupe by word plus pinyin, search by Hanzi, Pinyin and meaning', () => {
  const stores = createStores({ storage: memoryStorage() });
  assert.equal(stores.saved.add({ word: '学生', pinyin: 'xuésheng', vi: 'học sinh' }).status, 'added');
  assert.equal(stores.saved.add({ word: '学生', pinyin: 'xuésheng' }).status, 'duplicate');
  stores.saved.add({ word: '老师', pinyin: 'lǎoshī', vi: 'giáo viên' });
  assert.equal(stores.saved.has('学生'), true);
  assert.equal(stores.saved.has('学生', 'xuésheng'), true);
  assert.deepEqual(stores.saved.search('学').map(item => item.word), ['学生']);
  assert.deepEqual(stores.saved.search('lǎo').map(item => item.word), ['老师']);
  assert.deepEqual(stores.saved.search('giáo').map(item => item.word), ['老师']);
  assert.equal(stores.saved.search('').length, 2);
  assert.equal(stores.saved.remove('学生', 'xuésheng').length, 1);
});

test('saved words export and import round-trip without losing data', () => {
  const storage = memoryStorage();
  const stores = createStores({ storage });
  stores.saved.add({ word: '学生', pinyin: 'xuésheng', vi: 'học sinh', level: '一级' });
  stores.saved.add({ word: '老师', pinyin: 'lǎoshī', vi: 'giáo viên', level: '二级' });
  const text = stores.saved.exportText();
  const parsed = JSON.parse(text);
  assert.equal(parsed.version, 1);
  assert.equal(parsed.words.length, 2);

  const restored = createStores({ storage: memoryStorage() });
  const result = restored.saved.importText(text);
  assert.equal(result.status, 'ok');
  assert.equal(result.added, 2);
  assert.equal(restored.saved.list().length, 2);

  const again = restored.saved.importText(text);
  assert.equal(again.added, 0, 'importing the same file twice must not duplicate words');
  assert.equal(restored.saved.importText('not json').status, 'invalid');
  assert.equal(restored.saved.importText('{"words":"x"}').status, 'invalid');
});

test('clearing the saved list only removes the saved key', () => {
  const storage = memoryStorage({ 'bvt-hanzi-compare-v1': JSON.stringify([{ word: '未' }]) });
  const stores = createStores({ storage });
  stores.saved.add({ word: '学生' });
  stores.saved.clear();
  assert.equal(stores.saved.list().length, 0);
  assert.equal(stores.compare.list().length, 1, 'the compare list must survive');
});

test('empty or malformed entries are rejected instead of stored', () => {
  const stores = createStores({ storage: memoryStorage({ 'bvt-saved-words-v1': 'broken json' }) });
  assert.equal(stores.saved.list().length, 0, 'broken storage must not throw');
  assert.equal(stores.saved.add({ word: '' }).status, 'invalid');
  assert.equal(stores.saved.add({}).status, 'invalid');
  assert.equal(stores.compare.add({ word: '   ' }).status, 'invalid');
});

test('word normalisation strips CTI suffixes and spaces before comparing', () => {
  const stores = createStores({ storage: memoryStorage() });
  stores.compare.add({ word: '后1' });
  assert.equal(stores.compare.has('后'), true);
  assert.equal(stores.normalizeWord(' 学 生 2 '), '学生');
});
