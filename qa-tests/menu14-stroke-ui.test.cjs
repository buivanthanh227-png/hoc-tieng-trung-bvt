'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Menu 1.4 uses one consistent uppercase title', () => {
  const html = read('index.html');
  const title = 'LUYỆN VIẾT HÁN TỰ THEO TỪNG NÉT';
  assert.ok(html.includes('<strong>' + title + '</strong>'));
  assert.ok(html.includes('>' + title + '</h2>'));
  assert.ok(!html.includes('LUYỆN VIẾT THEO THỨ TỰ NÉT'));
});

test('HSK word picker shows 20 words per page in a five-column grid', () => {
  const js = read('menu14-stroke-ui.js');
  const html = read('index.html');
  assert.match(js, /const PAGE_SIZE=20/);
  assert.match(js, /pool\.slice\(from,from\+PAGE_SIZE\)/);
  assert.ok(html.includes('id="menu14-prev-page"'));
  assert.ok(html.includes('id="menu14-next-page"'));
  assert.match(html, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(html, /grid-template-rows:repeat\(4,minmax\(56px,auto\)\)/);
});

test('Menu 1.4 renders Hanzi Y-up stroke data upright and maps finger input to the same coordinates', () => {
  const js = read('menu14-stroke-ui.js');
  assert.ok(js.includes('data.strokes.slice(0,practiceStage+1)'));
  assert.ok(js.includes('translate(0 1024) scale(1 -1)'));
  assert.match(js, /y:1024-Math\.max\(0,Math\.min\(1024,\(ev\.clientY-r\.top\)\/r\.height\*1024\)\)/);
  assert.ok(js.includes('p.y.toFixed(1)'));
  assert.ok(js.includes("'<g transform=\"translate(0 1024) scale(1 -1)\">'+paths+'</g></svg>'"));
});

test('Each HSK word tile numbers its visible position from 1 to 20 in red before the HSK level', () => {
  const js = read('menu14-stroke-ui.js');
  const html = read('index.html');
  assert.match(js, /num\.className='menu14-index'/);
  assert.match(js, /num\.textContent=String\(from\+i\+1\)/);
  assert.match(js, /meta\.append\(num,level\)/);
  assert.match(html, /\.menu14-result \.menu14-index\{[^}]*color:#b42318/);
});

test('Menu 1.4 script and service-worker cache versions are aligned', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const version = 'menu14-ui-v5-yup-numbered-20270101a';
  assert.ok(html.includes(version));
  assert.ok(sw.includes(version));
  assert.ok(sw.includes('hoc-trung-app-shell-v43-0-menu14-yup-numbered-20270101a'));
});
