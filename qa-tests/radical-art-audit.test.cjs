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
  + '\nglobalThis.__radicalArtApi={RADICALS,RADICAL_ART_BY_NO,RADICAL_ART_AUDIT_OVERRIDES,radicalArtFor};';

function loadRadicalArt() {
  const context = vm.createContext({
    window: {},
    document: { getElementById: () => null }
  });
  vm.runInContext(source, context, { timeout: 10000, filename: 'radical-art.js' });
  return context.__radicalArtApi;
}

const redrawnRadicalNumbers = [
  8, 14, 19, 21, 23, 26, 28, 29, 30, 33, 41, 43, 49, 53, 55, 56,
  60, 78, 79, 83, 89, 99, 101, 103, 123, 131, 135, 136, 138, 144,
  146, 151, 153, 188, 190, 196, 202, 207, 211, 212
];

test('all 214 radical illustrations render and retain their labeled glyphs', () => {
  const api = loadRadicalArt();
  assert.equal(api.RADICALS.length, 214);
  assert.equal(api.RADICAL_ART_BY_NO.length, 214);
  for (const radical of api.RADICALS) {
    const svg = api.radicalArtFor(radical);
    assert.match(svg, /^<svg\b/);
    assert.match(svg, new RegExp(`aria-label="${radical.meaning.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.ok(svg.includes(`<text x="51" y="54"`), `radical #${radical.no} must include its glyph label`);
  }
});

test('only the reviewed set uses audit redraws and both menu and modal share the SVG renderer', () => {
  const api = loadRadicalArt();
  const actual = Object.keys(api.RADICAL_ART_AUDIT_OVERRIDES);
  assert.equal(actual.length, redrawnRadicalNumbers.length);
  for (const no of redrawnRadicalNumbers) {
    const type = api.RADICAL_ART_BY_NO[no - 1];
    assert.ok(actual.includes(type), `radical #${no} (${type}) must use its reviewed redraw`);
    assert.ok(api.radicalArtFor(api.RADICALS[no - 1]).includes(api.RADICAL_ART_AUDIT_OVERRIDES[type]));
  }
  assert.match(html, /radicalArtFor\(r\)/, 'menu card must use the shared SVG renderer');
  assert.match(html, /radicalArtFor\(r,true\)/, 'detail modal must use the same shared SVG renderer');
});
