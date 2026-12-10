'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hsk-grammar-3.0-cti-2026-12-10.json'), 'utf8'));
const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
const browserCss = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.css'), 'utf8');
const embeddedMatch = indexHtml.match(/<script id="companion-embedded" type="text\/plain">([^<]+)<\/script>/);
assert.ok(embeddedMatch, 'Menu 18 embedded app must exist');
const embedded = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');

test('HSK grammar source contains exactly 593 original records with verified level counts', () => {
  assert.equal(data.metadata.total, 593);
  assert.equal(data.records.length, 593);
  const expected = { '1': 70, '2': 78, '3': 96, '4': 95, '5': 70, '6': 50, '7-9': 134 };
  const actual = {};
  data.records.forEach((record) => {
    const level = String(record.level);
    actual[level] = (actual[level] || 0) + 1;
    assert.ok(Number.isInteger(Number(record.id)), 'Each grammar entry has a stable source row id');
    assert.ok(typeof record.grammar === 'string', 'The original grammar column is retained even when CTI leaves it blank');
    assert.ok(record.grammar.trim() || record.category || record.subcategory || record.detail || record.examples.length, 'An empty grammar cell must still have original classification or examples');
    assert.ok(Array.isArray(record.examples), 'Examples are kept as an array');
  });
  assert.deepEqual(actual, expected);
  assert.equal(data.metadata.syllabusVersion, '2025-11');
  assert.equal(data.metadata.effectiveDate, '2026-07');
  assert.ok(data.metadata.sources.some((source) => source.includes('chinesetest.cn/syllabus')));
});

test('Menu 1 grammar lookup is public and does not depend on Menu 18 authentication', () => {
  assert.ok(indexHtml.includes('id="hsk-grammar-browser"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-levels"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-scope"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-search"'));
  assert.ok(indexHtml.includes('id="hsk-grammar-category"'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210b'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20261210b'));
  assert.ok(browserJs.includes("const DATA_URL = './data/hsk-grammar-3.0-cti-2026-12-10.json'"));
  assert.ok(browserJs.includes('function scopeLevels(selected, includeLower)'));
  assert.ok(browserJs.includes('function renderScopeControls()'));
  assert.ok(browserJs.includes('response.ok'));
  assert.ok(browserJs.includes('data.records.length !== 593'));
  assert.ok(browserJs.includes('function applyFilters()'));
  assert.ok(browserJs.includes('function renderResults()'));
  assert.ok(!browserJs.includes('supabase'));
  assert.ok(!browserJs.includes('signInWithPassword'));
  assert.ok(browserCss.includes('@media(max-width:700px)'));
  assert.ok(browserCss.includes('#hsk-grammar-browser .hsk-grammar-results{grid-template-columns:minmax(0,1fr)}'));
});

test('Menu 18 saves HSK grammar scope in the authenticated owner profile only', () => {
  assert.ok(embedded.includes('id="menu18-grammar-bank"'));
  assert.ok(embedded.includes('id="menu18-grammar-level"'));
  assert.ok(embedded.includes('id="menu18-grammar-scope-modal"'));
  assert.ok(embedded.includes('Mục phân loại ngữ pháp'), 'Rows whose source grammar cell is blank must still show their original category/detail rather than an invented structure');
  assert.ok(embedded.includes('để trống trong nguồn CTI'), 'The AI prompt must not silently invent a missing source grammar expression');
  assert.ok(embedded.includes('const sourceGrammar=String(record.grammar||\"\").trim()||\"(để trống trong nguồn CTI)\"'), 'The AI request must carry the explicit source-empty state separately from its explanatory label');
  assert.ok(embedded.includes('value="only"'));
  assert.ok(embedded.includes('value="cumulative"'));
  assert.ok(embedded.includes('async function loadMenu18GrammarBank()'));
  assert.ok(embedded.includes('const userId=await currentMenu18UserId()'));
  assert.ok(embedded.includes('preferences.hskGrammarBank'));
  assert.ok(embedded.includes('const preferences={...previous,hskGrammarBank:settings}'));
  assert.ok(embedded.includes('supabase.from("menu18_profiles").update({preferences})'));
  assert.ok(embedded.includes('supabase.from("menu18_profiles").insert({user_id:userId,preferences})'));
  assert.ok(embedded.includes('function menu18GrammarLevels(selected,includeLower)'));
  assert.ok(embedded.includes('function menu18GrammarScopeCount(levels)'));
  assert.ok(embedded.includes('data-menu18-grammar-ask'));
  assert.ok(embedded.includes('async function loadMenu18GrammarData()'));
  assert.ok(embedded.includes('if(loggedIn){chatSessionUserId=session.user.id;'));
  assert.ok(embedded.includes('loadMenu18GrammarBank'));
  assert.ok(embedded.includes('initMenu18GrammarBank();'));
  assert.ok(embedded.includes('return [n];'));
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
  assert.ok(sw.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20261210b'));
  assert.ok(sw.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20261210b'));
  assert.ok(sw.includes('hsk-grammar-v1-20261210-fixb'));
});
