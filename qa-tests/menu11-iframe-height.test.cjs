const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const standalone = fs.readFileSync(path.join(root, 'luyen-so', 'index.html'), 'utf8');
const embeddedMatch = html.match(/<script id="number-practice-embedded" type="text\/plain">([\s\S]*?)<\/script>/);
assert.ok(embeddedMatch, 'Menu 11 must keep its embedded number-practice document');
const embedded = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');

test('Menu 11 outer iframe does not reserve a tall fixed blank area', () => {
  assert.match(
    html,
    /\.number-practice-frame\{display:block;width:100%;height:480px;min-height:0;/
  );
  assert.match(html, /\.number-practice-frame\{height:480px;min-height:0;\}/);
  assert.doesNotMatch(html, /\.number-practice-frame\{[^}]*height:11(?:00|50)px/);
  assert.doesNotMatch(html, /\.number-practice-frame\{[^}]*min-height:700px/);
});

test('Menu 11 embedded and standalone documents do not impose a viewport-height floor', () => {
  assert.doesNotMatch(embedded, /body\s*\{[^}]*min-height:\s*100vh/i);
  assert.doesNotMatch(standalone, /body\s*\{[^}]*min-height:\s*100vh/i);
  assert.match(embedded, /min-height:\s*0;/);
  assert.match(standalone, /min-height:\s*0;/);
});

test('Menu 11 iframe reports the actual app box, not the iframe viewport scrollHeight', () => {
  assert.match(embedded, /const content=document\.querySelector\('\.app'\)/);
  assert.match(embedded, /content\.getBoundingClientRect\(\)\.height/);
  assert.match(embedded, /parseFloat\(bodyStyle\.paddingTop\)/);
  assert.match(embedded, /parseFloat\(bodyStyle\.paddingBottom\)/);
  assert.match(embedded, /observer\.observe\(content\)/);
  assert.doesNotMatch(embedded, /document\.documentElement\.scrollHeight|document\.body\?\.scrollHeight|document\.body\.scrollHeight/);
});

test('Menu 11 parent iframe accepts short measured heights without an artificial minimum', () => {
  assert.match(
    html,
    /data\.type!=='bvt-number-app-resize'[\s\S]*?height>100&&height<6000\)frame\.style\.height=Math\.ceil\(height\+2\)\+'px'/
  );
  assert.doesNotMatch(html, /Math\.max\(420,[^)]*height/);
});

test('Menu 11 uses compact mode cards and reduced workspace sizing for common viewports', () => {
  const styleOf = source => source.match(/<style>([\s\S]*?)<\/style>/)?.[1] || '';
  const normalizeStyle = source => styleOf(source).replace(/\r\n/g, '\n').replace(/\n{2,}/g, '\n\n').trim();
  const embeddedStyle = normalizeStyle(embedded);
  const standaloneStyle = normalizeStyle(standalone);
  assert.ok(embeddedStyle, 'embedded Menu 11 stylesheet exists');
  assert.equal(embeddedStyle, standaloneStyle, 'embedded and standalone Menu 11 layouts stay synchronized');

  const compactStyle = embeddedStyle.slice(embeddedStyle.indexOf('Menu 11: tighter sizing'));
  assert.match(compactStyle, /\.mode-btn, \.mode-btn:nth-child\(n\+5\) \{ min-height: 74px/);
  assert.match(compactStyle, /@media \(max-width: 1050px\)[\s\S]*?min-height: 66px/);
  assert.match(compactStyle, /@media \(max-width: 620px\)[\s\S]*?min-height: 58px/);
  assert.match(compactStyle, /@media \(max-width: 1050px\)[\s\S]*?grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(compactStyle, /@media \(max-width: 620px\)[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(compactStyle, /@media \(max-height: 740px\) and \(max-width: 620px\)/);
  assert.match(compactStyle, /\.display-card \{ min-height: 128px/);
  assert.match(compactStyle, /@media \(max-width: 620px\)[\s\S]*?\.display-card \{ min-height: 100px/);
  assert.doesNotMatch(compactStyle, /\.app-header|\.title-row|\.brand-logo|^\s*h1\s*\{/m);
});


test('Menu 11 no longer displays the author-credit line in the top-right header', () => {
  assert.doesNotMatch(embedded, /class="credit"|CÔNG CỤ ĐƯỢC PHÁT TRIỂN TỪ Ý TƯỞNG CỦA BÙI VĂN THANH/);
  assert.doesNotMatch(standalone, /class="credit"|CÔNG CỤ ĐƯỢC PHÁT TRIỂN TỪ Ý TƯỞNG CỦA BÙI VĂN THANH/);
});


test('Menu 11 removes the intro line and internal logo/title header', () => {
  const menu11 = html.split('<section id="panel-number"')[1]?.split('</section>')[0] || '';
  assert.ok(menu11, 'Menu 11 section exists');
  assert.doesNotMatch(menu11, /Đọc số từ 0 đến 999\.999, luyện thứ tự, ngẫu nhiên, kiểm tra, năm sinh và số điện thoại/);
  assert.doesNotMatch(embedded, /class="app-header"|class="title-row"|class="brand-logo"|<h1\b|>中<\/div>/);
  assert.doesNotMatch(standalone, /class="app-header"|class="title-row"|class="brand-logo"|<h1\b|>中<\/div>/);
});
