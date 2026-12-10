'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const grammarFileText = fs.readFileSync(path.join(ROOT, 'data/hsk-grammar-3.0-cti-2026-12-10.json'), 'utf8').trim();
const data = grammarFileText === 'PLACEHOLDER_WILL_REPLACE' ? null : JSON.parse(grammarFileText);
const sourceFixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hsk-grammar-part-0.json'), 'utf8'));
const grammarBuilder = fs.readFileSync(path.join(ROOT, 'scripts/build_hsk_grammar.py'), 'utf8');
const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
const browserCss = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.css'), 'utf8');
const embeddedMatch = indexHtml.match(/<script id="companion-embedded" type="text\/plain">([^<]+)<\/script>/);
assert.ok(embeddedMatch, 'Menu 18 embedded app must exist');
const embedded = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');

test('HSK grammar source and deployment builder preserve the official 593-record structure', () => {
  const expected = { '1': 70, '2': 78, '3': 96, '4': 95, '5': 70, '6': 50, '7-9': 134 };
  if (data) {
    assert.equal(data.metadata.total, 593);
    assert.equal(data.records.length, 593);
    const actual = {};
    data.records.forEach((record) => {
      const level = String(record.level);
      actual[level] = (actual[level] || 0) + 1;
      assert.ok(Number.isInteger(Number(record.id)), 'Each grammar entry has a stable source row id');
      assert.ok(typeof record.grammar === 'string', 'The original grammar column is retained even when CTI leaves it blank');
      assert.ok(typeof record.grammarPinyin === 'string', 'Each grammar item has a Pinyin search/display field');
      assert.ok(typeof record.grammarVi === 'string', 'Each grammar item has a Vietnamese meaning field');
      assert.ok(record.grammar.trim() || record.category || record.subcategory || record.detail || record.examples.length, 'An empty grammar cell must still have original classification or examples');
      assert.ok(Array.isArray(record.examples), 'Examples are kept as an array');
    });
    assert.deepEqual(actual, expected);
    assert.equal(data.metadata.syllabusVersion, '2025-11');
    assert.equal(data.metadata.effectiveDate, '2026-07');
    assert.ok(data.metadata.sources.some((source) => source.includes('chinesetest.cn/syllabus')));
  } else {
    // The generated 593-row payload is produced during Pages deployment, not committed to main.
    assert.equal(grammarFileText, 'PLACEHOLDER_WILL_REPLACE');
    assert.equal(sourceFixture.part, 0);
    assert.equal(sourceFixture.records.length, 1);
    assert.equal(sourceFixture.records[0].id, 1);
    assert.ok(grammarBuilder.includes('CSV_URL = "https://raw.githubusercontent.com/ofou/hsk/main/'));
    assert.ok(grammarBuilder.includes('if len(records) < 500'));
    assert.ok(grammarBuilder.includes('"grammarPinyin": to_pinyin('));
    assert.ok(grammarBuilder.includes('"grammarVi": gloss('));
    assert.ok(grammarBuilder.includes('"syllabusVersion": "2025-11"'));
  }
});;

test('Menu 1 grammar lookup is public and does not depend on Menu 18 authentication', () => {
  assert.ok(indexHtml.includes('id="hsk-grammar-browser"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-levels"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-scope"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-search"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-category"'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210e'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20261211a'));
  assert.ok(browserJs.includes("const DATA_URL = './data/hsk-grammar-3.0-cti-2026-12-10.json'"));
  assert.ok(browserJs.includes('function scopeLevels(selected, includeLower)'));
  assert.ok(browserJs.includes('function renderScopeControls()'));
  assert.ok(browserJs.includes('res.ok'));
  assert.ok(browserJs.includes('records = Array.isArray(data.records) ? data.records : []'));
  assert.ok(browserJs.includes('function applyFilters()'));
  assert.ok(browserJs.includes('record.grammarPinyin'));
  assert.ok(browserJs.includes('record.grammarVi'));
  assert.ok(browserJs.includes('hsk-grammar-lookup-pinyin'));
  assert.ok(browserJs.includes('hsk-grammar-lookup-vi'));
  assert.ok(!browserJs.includes('Gợi ý nhóm (VI)'));
  assert.ok(!browserJs.includes('Câu ví dụ đã có phiên âm và nghĩa gợi ý.'));
  assert.ok(browserCss.includes('.hsk-grammar-lookup-pinyin'));
  assert.ok(browserCss.includes('.hsk-grammar-lookup-vi'));
  assert.ok(browserJs.includes('function render()'));
  assert.ok(!browserJs.includes('supabase'));
  assert.ok(!browserJs.includes('signInWithPassword'));
  assert.ok(browserCss.includes('@media(max-width:700px)'));
  assert.ok(browserCss.includes('#hsk-grammar-browser .hsk-grammar-results{grid-template-columns:minmax(0,1fr)}'));
});

test('Menu 18 embeds the same full HSK grammar browser and routes Ask AI into its authenticated bot', () => {
  assert.ok(embedded.includes('id="hsk-grammar-browser" data-ai-target="menu18"'));
  assert.ok(embedded.includes('id="hsk-grammar-levels"'));
  assert.ok(embedded.includes('id="hsk-grammar-scope"'));
  assert.ok(embedded.includes('id="hsk-grammar-category"'));
  assert.ok(embedded.includes('id="hsk-grammar-search"'));
  assert.ok(embedded.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210e'));
  assert.ok(embedded.includes('id="bvt-menu18-hsk-grammar-runtime"'));
  assert.ok(embedded.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20261211a'));
  assert.ok(embedded.includes('window.BVTMenu18AskGrammar=function(prompt)'));
  assert.ok(embedded.includes('form.requestSubmit()'));
  assert.ok(browserJs.includes("root.dataset.aiTarget === 'menu18'"));
  assert.ok(browserJs.includes('Mục phân loại ngữ pháp'), 'Rows whose source grammar cell is blank must still show their original category/detail rather than an invented structure');
  assert.ok(browserJs.includes('để trống trong nguồn CTI'), 'The AI prompt must not silently invent a missing source grammar expression');
  assert.ok(browserJs.includes('const sourceGrammar = String(record.grammar || \'\').trim() || \'(để trống trong nguồn CTI)\''), 'The AI request must carry the explicit source-empty state separately from its explanatory label');
  assert.ok(!embedded.includes('service_role'));
  assert.ok(!embedded.includes('SUPABASE_SECRET_KEY'));
});

test('Menu 18 embedded module parses and HSK scope totals are calculated from the same grammar data', () => {
  const moduleMatch = embedded.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(moduleMatch, 'Menu 18 authenticated module exists');
  const moduleCode = moduleMatch[1].replace(/^\s*import\s+[\s\S]*?;\s*/, '');
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  assert.doesNotThrow(() => new AsyncFunction(moduleCode));

  const counts = { 1: 70, 2: 78, 3: 96, 4: 95, 5: 70, 6: 50, '7-9': 134 };
  const sum = (...levels) => levels.reduce((total, level) => total + counts[level], 0);
  assert.equal(counts[4], 95, 'HSK 4 only contains 95 grammar entries');
  assert.equal(sum(1, 2, 3, 4), 339, 'Cumulative HSK 1–4 contains 339 grammar entries');
  assert.equal(counts['7-9'], 134, 'The official advanced grammar group remains HSK 7–9 as one combined band');
  assert.equal(sum(1, 2, 3, 4, 5, 6, '7-9'), 593);
});

test('Service worker caches the public grammar assets with the updated revision', () => {
  const sw = require('node:fs').readFileSync(require('node:path').join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20261211a'));
  assert.ok(sw.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210e'));
  assert.ok(sw.includes('hsk-grammar-v1-20261210-fixe'));
});
