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
  assert.ok(js.includes('translate(61 61) scale(.88) translate(0 1024) scale(1 -1)'));
  assert.ok(js.includes('y:1024-Math.max(0,Math.min(1024,(sy-61)/.88))'));
  assert.ok(js.includes('p.y.toFixed(1)'));
  assert.ok(js.includes("scale(1 -1)\">'+paths+'</g></svg>"));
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
  const version = 'menu14-ui-v9-inline-hsk-writing-20270101b';
  assert.ok(html.includes(version));
  assert.ok(sw.includes(version));
  assert.ok(sw.includes('hoc-trung-app-shell-v43-0-inline-hsk-writing-20270101b'));
});


test('Menu 1.4 writing UI is mounted from Menu 1.2 while the 1.4 tab remains present', () => {
  const html = read('index.html');
  const runtime = read('hsk-dictionary.js');
  assert.ok(html.includes('id="hsk-writing-practice-host"'));
  assert.ok(html.includes('id="menu1-tab-strokes"'));
  assert.ok(html.includes('đã được tích hợp vào nút ✍️'));
  assert.ok(runtime.includes('writingHost.appendChild(strokeTool)'));
  assert.ok(runtime.includes("api.selectWord({ word: hanzi, level: record.levelName || '' })"));
});

test('Menu 1.4 removes redundant helper copy and keeps the practice workspace in mobile flow', () => {
  const html = read('index.html');
  const js = read('menu14-stroke-ui.js');
  assert.ok(!html.includes('Chọn cấp độ HSK để xem 20 từ mỗi trang.'));
  assert.ok(!html.includes('Viết theo nét mẫu mờ, đúng điểm bắt đầu và chiều nét.'));
  assert.ok(!js.includes('Chọn từ HSK hoặc nhập chữ Hán. Bài luyện hướng dẫn từng nét trên giấy ô ly.'));
  assert.ok(html.includes('.menu14-workspace{position:relative;z-index:0;display:block;clear:both;margin-top:12px;scroll-margin-top:'));
  assert.ok(js.includes("e.workspace.scrollIntoView({behavior:'smooth',block:'start'})"));
  assert.ok(js.includes("status('Hoàn thành!','success')"));
  assert.ok(!js.includes('Mỗi ô đã được luyện lại đầy đủ các nét tích lũy.'));
  assert.ok(!js.includes('đã luyện đủ'));
});

test('Menu 1.4 clips sample and user strokes to the inside of each Tianzige cell', () => {
  const js = read('menu14-stroke-ui.js');
  assert.equal(js.split('clip-path="url(#menu14-grid-clip)"').length - 1, 2);
  assert.ok(js.includes('<rect x="27" y="27" width="970" height="970"/>'));
  assert.ok(js.includes('Math.max(0,Math.min(1024,(sx-61)/.88))'));
});


test('Menu 1.4 mobile word list keeps all four rows tappable', () => {
  const html = read('index.html');
  assert.ok(html.includes('.menu14-results{max-height:none;overflow:visible;grid-template-rows:repeat(4,minmax(56px,auto));touch-action:pan-y}'));
  assert.ok(html.includes('.menu14-result{touch-action:pan-y;position:relative;z-index:1}'));
});

test('Menu 1.4 scales glyphs inward and inversely maps touch coordinates', () => {
  const js = read('menu14-stroke-ui.js');
  assert.equal(js.split('translate(61 61) scale(.88) translate(0 1024) scale(1 -1)').length - 1, 2);
  assert.ok(js.includes('(sx-61)/.88'));
  assert.ok(js.includes('(sy-61)/.88'));
});
