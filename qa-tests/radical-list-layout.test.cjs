'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('the 214 radical list no longer draws illustrations', () => {
  assert.doesNotMatch(html, /radicalArtFor/, 'the per-radical SVG illustrator must be gone');
  assert.doesNotMatch(html, /RADICAL_ART_BY_NO|RADICAL_ART_SHAPES|RADICAL_ART_PALETTE|RADICAL_SVG_SHAPES/,
    'the illustration data tables must be gone');
  assert.doesNotMatch(html, /radical-art-svg|radical-art-glyph|radical-art-shape/, 'illustration markup must be gone');
  assert.doesNotMatch(html, /class="radical-visual">/, 'the card must not render an illustration slot');
  assert.doesNotMatch(html, /radical-illustration-box|radical-illustration-icon/, 'the detail illustration card must be gone');
  assert.doesNotMatch(html, /radical-modal-art-icon/, 'the stroke modal must not render an illustration');
  assert.doesNotMatch(html, /Danh sách theo thứ tự chuẩn 214 bộ thủ Kangxi/,
    'the long Kangxi explanation paragraph must be removed from the menu');
});

test('each radical card shows only the character, number, Pinyin, meaning and stroke count', () => {
  const start = html.indexOf('function renderRadicals(){');
  assert.ok(start >= 0, 'radical renderer must exist');
  const body = html.slice(start, html.indexOf('function adjacentRadical(', start));
  assert.match(body, /class="radical-glyph">'\+escapeHTML\(r\.char\)/);
  assert.match(body, /r\.no\+' · '\+pinyin/);
  assert.match(body, /class="radical-meaning">'\+meaning/);
  assert.match(body, /<small>'\+strokes/);
  assert.doesNotMatch(body, /Ví dụ: /, 'the vocabulary example must leave the compact card');
  assert.doesNotMatch(body, /<svg|radicalArtFor/, 'the card must stay free of drawings');
});

test('the radical list pages 20 radicals at a time in four columns', () => {
  assert.match(html, /const RADICAL_PAGE_SIZE=20;/);
  assert.match(html, /rows\.slice\(start,start\+RADICAL_PAGE_SIZE\)/);
  assert.match(html, /Math\.ceil\(rows\.length\/RADICAL_PAGE_SIZE\)/);
  assert.match(html, /id="radical-prev-page"[^>]*aria-label="Xem trang bộ thủ phía trước"/);
  assert.match(html, /id="radical-next-page"[^>]*aria-label="Xem trang bộ thủ phía sau"/);
  assert.match(html, /id="radical-page-status" aria-live="polite"/);
  assert.match(html, /\$\('radical-prev-page'\)\?\.addEventListener\('click'/);
  assert.match(html, /\$\('radical-next-page'\)\?\.addEventListener\('click'/);
  assert.match(html, /prev\.disabled=radicalPage<=0/);
  assert.match(html, /next\.disabled=radicalPage>=pages-1/);
  assert.match(html, /radicalPage=0;renderRadicals\(\);/, 'a new search must restart at page one');
  assert.match(html, /\.radical-grid\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\);gap:7px\}/,
    'the grid keeps four radicals per row');
  const grid = html.slice(html.indexOf('.radical-grid{'), html.indexOf('.radical-item{'));
  assert.doesNotMatch(grid, /repeat\([23],/, 'phone breakpoints must not fall back to two or three columns');
  const media = html.match(/@media\(max-width:520px\)\{[^}]*\.radical-grid\{[^}]*\}\}/);
  assert.ok(!media || !/repeat\([23],/.test(media[0]), 'the narrow breakpoint must keep four columns');
});
