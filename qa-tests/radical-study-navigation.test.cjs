'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function loadAdjacentRadical(records) {
  const start = html.indexOf('function adjacentRadical(');
  const end = html.indexOf('\nfunction navigateRadical(', start);
  assert.ok(start >= 0 && end > start, 'adjacent radical lookup helper must exist');
  const context = vm.createContext({ RADICALS: records });
  vm.runInContext(html.slice(start, end) + '\nthis.adjacentRadical=adjacentRadical;', context);
  return context.adjacentRadical;
}

test('radical navigation follows the adjacent Kangxi sequence and stops at both ends', () => {
  const records = [
    { no: 1, char: '一' },
    { no: 2, char: '丨' },
    { no: 3, char: '丶' }
  ];
  const adjacentRadical = loadAdjacentRadical(records);
  assert.equal(adjacentRadical(1, -1), null);
  assert.equal(adjacentRadical(1, 1).no, 2);
  assert.equal(adjacentRadical(2, -1).no, 1);
  assert.equal(adjacentRadical(2, 1).no, 3);
  assert.equal(adjacentRadical(3, 1), null);
  assert.equal(adjacentRadical(999, 1), null);
});

test('radical modal binds pronunciation and Vietnamese meaning separately and exposes accessible navigation', () => {
  assert.match(html, /id="radical-modal-pinyin"/);
  assert.match(html, /id="radical-modal-meaning"/);
  assert.match(html, /id="radical-modal-order"/);
  assert.match(html, /id="radical-modal-prev"[^>]*aria-label="Xem bộ thủ đứng trước"/);
  assert.match(html, /id="radical-modal-next"[^>]*aria-label="Xem bộ thủ đứng sau"/);
  assert.match(html, /\$\('radical-modal-pinyin'\)\.textContent=r\.pinyin/);
  assert.match(html, /\$\('radical-modal-meaning'\)\.textContent=r\.meaning/);
  assert.match(html, /previousButton\.disabled=!previous;nextButton\.disabled=!next/);
  assert.match(html, /radical-modal-prev'\)\?\.addEventListener\('click',\(\)=>navigateRadical\(-1\)\)/);
  assert.match(html, /radical-modal-next'\)\?\.addEventListener\('click',\(\)=>navigateRadical\(1\)\)/);
  const pinyinStyle = html.match(/radical-study-pinyin strong\{[^}]*font-size:(\d+)px/);
  const meaningStyle = html.match(/radical-study-meaning p\{[^}]*font-size:(\d+)px/);
  assert.ok(pinyinStyle && meaningStyle, 'pronunciation and meaning must have distinct typography');
  assert.ok(Number(pinyinStyle[1]) > Number(meaningStyle[1]), 'pronunciation must be larger than Vietnamese meaning');
});
