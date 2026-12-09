const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Menu 18 has five distinct category palettes with progressively lighter nested surfaces', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const match = source.match(/id="companion-embedded" type="text\\/plain">([\\s\\S]*?)<\\/script>/);
  assert.ok(match, 'embedded Menu 18 payload exists');
  const html = Buffer.from(match[1].trim(), 'base64').toString('utf8');
  assert.match(html, /menu18-five-color-hierarchy-v1/);
  const palettes = [
    ['home', '#6D28D9', '#EDE9FE', '#F1EDFF', '#F5F3FF', '#FAF8FF'],
    ['chat', '#1D4ED8', '#DBEAFE', '#EFF6FF', '#F8FBFF'],
    ['knowledge', '#0F766E', '#CCFBF1', '#E6FFFA', '#F3FFFD'],
    ['mistakes', '#C2410C', '#FFEDD5', '#FFF1E2', '#FFF4E6', '#FFFAF4'],
    ['plan', '#15803D', '#DCFCE7', '#ECFDF3', '#F6FFF8']
  ];
  for (const [page, ...colors] of palettes) {
    assert.ok(html.includes(`body[data-active-page="${page}"]`), `palette for ${page}`);
    for (const color of colors) assert.ok(html.includes(color), `${page} includes ${color}`);
  }
  const primaryColors = palettes.map(([, primary]) => primary);
  assert.equal(new Set(primaryColors).size, 5, 'all five category colors are unique');
  for (const page of ['home', 'chat', 'knowledge', 'mistakes', 'plan']) {
    assert.ok(html.includes(`.panel#${page}`), `nested cards are styled for ${page}`);
  }
});
