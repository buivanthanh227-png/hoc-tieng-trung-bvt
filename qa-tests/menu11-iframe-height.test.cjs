const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Menu 11 iframe starts compact instead of reserving a fixed tall blank area', () => {
  assert.match(
    html,
    /\.number-practice-frame\{display:block;width:100%;height:480px;min-height:0;/
  );
  assert.match(html, /\.number-practice-frame\{height:480px;min-height:0;\}/);
  assert.doesNotMatch(html, /\.number-practice-frame\{[^}]*height:11(?:00|50)px/);
  assert.doesNotMatch(html, /\.number-practice-frame\{[^}]*min-height:700px/);
});

test('Menu 11 iframe still grows to fit its measured embedded content', () => {
  assert.match(
    html,
    /data\.type!=='bvt-number-app-resize'[\s\S]*?frame\.style\.height=Math\.max\(420,Math\.ceil\(height\+12\)\)\+'px'/
  );
});
