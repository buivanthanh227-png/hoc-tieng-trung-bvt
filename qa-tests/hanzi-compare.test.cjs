'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const compareApi = require(path.join(root, 'hanzi-compare.js'));
const structure = JSON.parse(fs.readFileSync(path.join(root, 'data/hanzi-structure-unihan.json'), 'utf8'));
const byChar = new Map(structure.characters.map(row => [row.char, row]));

function strokesFor(char) {
  const hex = char.codePointAt(0).toString(16).toUpperCase();
  return JSON.parse(fs.readFileSync(path.join(root, 'data/stroke-data/v2.0.1', hex + '.json'), 'utf8'));
}

test('the structure dataset comes from Unihan and never invents components', () => {
  assert.equal(structure.schemaVersion, 1);
  assert.match(structure.source.name, /Unihan/);
  assert.match(structure.source.license, /Unicode License/);
  assert.equal(structure.components, 'unavailable', 'components must be declared unavailable, not guessed');
  assert.equal(structure.characters.length, 3088);
  for (const row of structure.characters.slice(0, 50)) {
    assert.equal(typeof row.strokeCount, 'number');
    assert.ok(!('components' in row), 'no row may carry invented components');
  }
});

test('未 – 末 – 朱 keep real radical and stroke data', () => {
  const wei = byChar.get('未');
  const mo = byChar.get('末');
  const zhu = byChar.get('朱');
  assert.equal(wei.radical.char, '木');
  assert.equal(wei.radical.no, 75);
  assert.equal(mo.radical.char, '木');
  assert.equal(zhu.radical.char, '木');
  assert.deepEqual([wei.additionalStrokes, mo.additionalStrokes, zhu.additionalStrokes], [1, 1, 2]);
  assert.deepEqual([wei.strokeCount, mo.strokeCount, zhu.strokeCount], [5, 5, 6]);
});

test('characters without radical data stay empty instead of borrowing a radical', () => {
  const missing = structure.characters.filter(row => !row.radical);
  assert.equal(structure.coverage.withRadical + missing.length, 3088);
  assert.equal(missing.length, 3088 - structure.coverage.withRadical);
  for (const row of missing.slice(0, 5)) assert.equal(row.radical, null);
});

test('stroke comparison flags the two horizontals of 未 and 末, not every stroke', () => {
  const wei = strokesFor('未');
  const mo = strokesFor('末');
  const diff = compareApi.strokeDiffFor(wei.medians, mo.medians);
  assert.equal(diff.counts[0], 5);
  assert.equal(diff.counts[1], 5);
  assert.deepEqual(diff.different, [1, 2], 'the two horizontal strokes differ in length');
  assert.equal(diff.same, 3);
});

test('stroke comparison reports the extra stroke of 朱', () => {
  const wei = strokesFor('未');
  const zhu = strokesFor('朱');
  const diff = compareApi.strokeDiffFor(wei.medians, zhu.medians);
  assert.equal(diff.extraOther, 1);
  assert.equal(diff.different.length, 5);
});

test('missing stroke data returns null instead of a made-up comparison', () => {
  assert.equal(compareApi.strokeDiffFor(null, []), null);
  assert.equal(compareApi.strokeDiffFor([], []).counts[0], 0);
});

test('the compare view labels absent facts as unavailable data', () => {
  const source = fs.readFileSync(path.join(root, 'hanzi-compare.js'), 'utf8');
  assert.match(source, /Chưa có dữ liệu/);
  assert.match(source, /Thành phần cấu tạo/);
  assert.match(source, /So khớp hình học nét vẽ/);
  assert.match(source, /không phải nhận xét của AI/);
});
