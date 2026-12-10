'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Mobile editable controls use at least 16px to prevent iOS Safari zoom', () => {
  const match = html.match(/<style id="bvt-mobile-text-input-16px">([\s\S]*?)<\/style>/);
  assert.ok(match, 'mobile input accessibility override must exist');
  assert.match(match[1], /@media\(max-width:700px\)/);
  assert.match(match[1], /input:not\(\[type="button"\]\)/);
  assert.match(match[1], /select,textarea\{font-size:16px!important\}/);
  for (const type of ['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'file', 'hidden']) {
    assert.ok(match[1].includes(':not([type="' + type + '"])'), 'native control ' + type + ' should keep its own sizing');
  }
});
