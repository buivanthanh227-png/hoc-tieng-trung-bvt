'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dataStart = html.indexOf('const RADICALS=');
const artEnd = html.indexOf('function radicalSearchText', dataStart);
assert.ok(dataStart >= 0 && artEnd > dataStart, 'Kangxi radical art source boundaries must exist');
const source = html.slice(dataStart, artEnd)
  + '\nglobalThis.__radicalArtApi={RADICALS,RADICAL_ART_BY_NO,RADICAL_ART_SHAPES,RADICAL_ART_AUDIT_OVERRIDES,radicalArtFor};';

function loadRadicalArt() {
  const context = vm.createContext({
    window: {},
    document: { getElementById: () => null }
  });
  vm.runInContext(source, context, { timeout: 10000, filename: 'radical-art.js' });
  return context.__radicalArtApi;
}

test('all 214 radical illustrations render a prominent glyph above a meaning-based image', () => {
  const api = loadRadicalArt();
  assert.equal(api.RADICALS.length, 214);
  assert.equal(api.RADICAL_ART_BY_NO.length, 214);
  assert.equal(new Set(api.RADICAL_ART_BY_NO).size, 214, 'each Kangxi radical must retain its own mapped motif');

  for (const radical of api.RADICALS) {
    const svg = api.radicalArtFor(radical);
    const type = api.RADICAL_ART_BY_NO[radical.no - 1];
    const meaning = radical.meaning || radical.pinyin || 'Minh họa bộ thủ';
    assert.match(svg, /^<svg\b/);
    assert.match(svg, /viewBox="0 0 64 92"/);
    assert.ok(svg.includes(`data-radical-no="${radical.no}"`), `radical #${radical.no} must be labeled in the SVG`);
    assert.ok(svg.includes(`data-art-type="${type}"`), `radical #${radical.no} must retain its own motif type`);
    assert.ok(api.RADICAL_ART_SHAPES[type], `radical #${radical.no} must resolve to an illustration`);
    assert.ok(svg.includes(`aria-label="Bộ thủ ${radical.char} – ${meaning}"`), `radical #${radical.no} must have an accessible glyph and meaning`);
    assert.match(svg, /class="radical-art-glyph"[^>]*>/, `radical #${radical.no} must include a prominent glyph`);
    assert.ok(svg.includes(`>${radical.char}</text>`), `radical #${radical.no} must display its glyph`);
    assert.match(svg, /class="radical-art-shape"/, `radical #${radical.no} must include its individual motif`);
  }
});

test('menu and detail modal share the new illustration renderer and expose Vietnamese meaning', () => {
  const api = loadRadicalArt();
  assert.ok(Object.keys(api.RADICAL_ART_AUDIT_OVERRIDES).length > 0, 'previously reviewed motif corrections must remain available');
  assert.ok(html.includes('class="radical-visual">${radicalArtFor(r)}</span>'), 'menu card must use the shared SVG renderer directly');
  assert.ok(html.includes('class="radical-meaning">${r.meaning||\'Chưa có nghĩa tiếng Việt\'}</span>'), 'menu card must show Vietnamese meaning as its own line');
  assert.match(html, /radicalArtFor\(r,true\)/, 'detail modal must use the same shared SVG renderer');
  assert.match(html, /radical-art-glyph/);
  assert.match(html, /radical-art-shape/);
});
