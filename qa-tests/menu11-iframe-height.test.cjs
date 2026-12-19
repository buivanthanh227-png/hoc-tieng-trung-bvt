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
