'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function pickerEntries() {
  const start = html.indexOf('const STROKE_HAN_RE=');
  const end = html.indexOf('function renderStrokePicker', start);
  assert.ok(start >= 0 && end > start, 'stroke picker helper block must be present');
  const context = vm.createContext({ Set, String, Array });
  vm.runInContext(html.slice(start, end), context, { timeout: 10000 });
  return context.strokePickerEntries;
}

test('stroke picker accepts BMP, compatibility and astral Han characters', () => {
  const entries = pickerEntries();
  assert.deepEqual(JSON.parse(JSON.stringify(entries(['我', '我']).map(entry => [entry.char, entry.label, entry.script]))), [
    ['我', 'Giản thể', 'simp']
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(entries(['县', '縣']).map(entry => [entry.char, entry.label, entry.script]))), [
    ['县', 'Giản thể', 'simp']
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(entries(['鹟', '鶲']).map(entry => entry.char))), ['鹟']);
  assert.deepEqual(JSON.parse(JSON.stringify(entries(['𠈌', '𠈌']).map(entry => [entry.char, entry.script]))), [
    ['𠈌', 'simp']
  ]);
});

test('the stroke modal practises the simplified headword only', () => {
  const start = html.indexOf('function openStrokeModal');
  const end = html.indexOf('function closeStrokeModal', start);
  const source = html.slice(start, end);
  assert.match(source, /strokePickerEntries\(row\)/);
  assert.match(source, /const simp=String\(row\[0\]\|\|''\);/);
  assert.doesNotMatch(source, /row\[1\]/, 'the traditional form must not reach the writing dialog');
  assert.match(source, /\$\('stroke-word-title'\)\.textContent=simp\|\|'Luyện viết chữ Hán'/);
  assert.match(source, /renderStrokePicker\(entries,activeStrokeChar\)/);
});

test('active picker state uses the exact character, not the button label text', () => {
  const start = html.indexOf('function updateStrokePicker');
  const end = html.indexOf('function strokeWriterOptions', start);
  const source = html.slice(start, end);
  assert.match(source, /b\.dataset\.char===ch/);
  assert.match(source, /aria-pressed/);
  assert.doesNotMatch(source, /b\.textContent===ch/);
});

test('picker markup and CSS expose a compact script label for mobile users', () => {
  assert.match(html, /\.stroke-char-script\{/);
  assert.match(html, /\.stroke-char-glyph\{/);
  assert.match(html, /@media\(max-width:520px\)\{\.stroke-char-button/);
  const start = html.indexOf('function renderStrokePicker');
  const end = html.indexOf('function openStrokeModal', start);
  const source = html.slice(start, end);
  assert.match(source, /document\.createElement\('span'\)/);
  assert.match(source, /label\.textContent=entry\.label/);
  assert.match(source, /aria-label/);
});

test('Menu 18 writing bridge accepts astral Han characters without a BMP-only regex', () => {
  const start = html.indexOf('window.__BVTMenu18OpenWriting=');
  const end = html.indexOf('function defaultRole', start);
  const source = html.slice(start, end);
  assert.match(source, /\\u\{20000\}-\\u\{2FA1F\}/);
  assert.doesNotMatch(source, /\[\\u3400-\\u9fff\]/);
});
