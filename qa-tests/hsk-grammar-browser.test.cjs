'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const grammarFileText = fs.readFileSync(path.join(ROOT, 'data/hsk-grammar-3.0-cti-2026-12-10.json'), 'utf8').trim();
const data = grammarFileText === 'PLACEHOLDER_WILL_REPLACE' ? null : JSON.parse(grammarFileText);
const sourceFixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hsk-grammar-part-0.json'), 'utf8'));
const grammarBuilder = fs.readFileSync(path.join(ROOT, 'scripts/build_hsk_grammar.py'), 'utf8');
const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
const browserCss = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.css'), 'utf8');
assert.doesNotMatch(indexHtml, /<script id="companion-embedded" type="text\/plain">/);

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
  assert.ok(indexHtml.includes('id="hsk-grammar-structure-search"'));
  assert.ok(!indexHtml.includes('id="hsk-grammar-category"'));
  assert.ok(!indexHtml.includes('id="hsk-grammar-search"'));
  assert.ok(!indexHtml.includes('hsk-grammar-source-badge'));
  assert.ok(!indexHtml.includes('hsk-grammar-intro'));
  assert.ok(!indexHtml.includes('Đã nạp 593 mục'));
  assert.ok(!indexHtml.includes('593 mục ngữ pháp · 10 mục/trang'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20270103c'));
  assert.ok(indexHtml.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20270103c'));
  assert.ok(browserJs.includes("const DATA_URL = './data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261220-remediation-a'"))
  assert.ok(browserJs.includes('function scopeLevels(selected, includeLower)'));
  assert.ok(browserJs.includes('function renderScopeControls()'));
  assert.ok(browserJs.includes('res.ok'));
  assert.ok(browserJs.includes('records = Array.isArray(data.records) ? data.records : []'));
  assert.ok(browserJs.includes('function applyFilters()'));
  assert.ok(browserJs.includes('record.grammarPinyin'));
  assert.ok(browserJs.includes('record.grammarVi'));
  assert.ok(browserJs.includes('hsk-grammar-lookup-pinyin'));
  assert.ok(browserJs.includes('hsk-grammar-lookup-vi'));
  const grammarCardTemplate = browserJs.slice(browserJs.indexOf('function renderItem('), browserJs.indexOf('function applyFilters()'));
  assert.ok(!grammarCardTemplate.includes('hsk-grammar-category'), 'Grammar card should not repeat the category breadcrumb');
  assert.ok(!grammarCardTemplate.includes('hsk-grammar-id'), 'Grammar card should not repeat the ID as #number');
  assert.ok(grammarCardTemplate.includes('hsk-grammar-ordinal'), 'Grammar card must retain the colored ordinal badge');
  assert.ok(grammarCardTemplate.includes('hsk-grammar-level-tag'), 'Grammar card must retain the HSK level tag');
  assert.ok(!browserJs.includes('Câu ví dụ đã có phiên âm và nghĩa gợi ý.'));
  assert.ok(browserCss.includes('.hsk-grammar-lookup-pinyin'));
  assert.ok(browserCss.includes('.hsk-grammar-lookup-vi'));
  assert.ok(browserCss.includes('background:#fffbeb;color:#92400e'), 'Grammar ordinal must reuse Menu 1.2 amber number badge');
  assert.ok(browserCss.includes('background:#fff1f2;color:#b42318'), 'Grammar Hanzi must use the same rose treatment as Menu 1.2');
  assert.ok(browserCss.includes('background:#eff6ff;color:#1d4ed8'), 'Grammar Pinyin must use the same blue treatment as Menu 1.2');
  assert.ok(browserJs.includes('hsk-grammar-structure-hanzi'));
  assert.ok(browserJs.includes('hsk-grammar-structure-pinyin'));
  const searchSuggestionTemplate = browserJs.slice(browserJs.indexOf('structureList.innerHTML = values.length'), browserJs.indexOf('structureList.hidden ='));
  assert.ok(!searchSuggestionTemplate.includes('hsk-grammar-structure-category'), 'Search suggestions must not repeat the small Chinese category breadcrumb');
  assert.ok(searchSuggestionTemplate.includes('hsk-grammar-structure-hanzi'), 'Search suggestions must retain the grammar expression in Hanzi');
  assert.ok(searchSuggestionTemplate.includes('hsk-grammar-structure-pinyin'), 'Search suggestions must retain Pinyin');
  assert.ok(browserJs.includes('hsk-grammar-ordinal'));
  assert.ok(browserJs.includes('function render()'));
  assert.ok(browserJs.includes("structureList.hidden = selectedStructure !== 'all' || document.activeElement !== structureSearch"), 'Selecting a grammar must close the suggestion list even after mobile input blur');
  assert.ok(browserJs.includes("selectedCard.scrollIntoView({ behavior: 'smooth', block: 'start' })"), 'Selecting a grammar must scroll its card into view');
  assert.ok(browserJs.includes("root.classList.toggle('has-selected-grammar', selectedStructure !== 'all')"), 'Selected grammar must collapse the search field');
  assert.ok(browserJs.includes("changeSearch.addEventListener('click'"), 'User must be able to reopen search without clearing the current card unexpectedly');
  assert.ok(browserCss.includes('.has-selected-grammar .hsk-grammar-filters > label[for="hsk-grammar-structure-search"]{display:none}'), 'Mobile search field must be hidden while a grammar is selected');
  assert.ok(browserCss.includes('scroll-margin-top:110px'), 'Selected grammar card must clear the sticky mobile header when scrolled into view');
  assert.ok(!browserJs.includes('supabase'));
  assert.ok(!browserJs.includes('signInWithPassword'));
  assert.ok(browserCss.includes('@media(max-width:700px)'));
  assert.ok(browserCss.includes('#hsk-grammar-browser .hsk-grammar-results{grid-template-columns:minmax(0,1fr)}'));
});

test('Menu 1 has three tab cards and mutually exclusive tabpanels', () => {
  assert.ok(indexHtml.includes('1.1'));
  assert.ok(indexHtml.includes('TỪ ĐIỂN TIẾNG TRUNG'));
  assert.ok(indexHtml.includes('120.827 TỪ'));
  assert.ok(indexHtml.includes('1.2'));
  assert.ok(indexHtml.includes('TỪ ĐIỂN HSK 1 ĐẾN 9'));
  assert.ok(indexHtml.includes('11.000 TỪ HSK 3.0'));
  assert.ok(indexHtml.includes('1.3'));
  assert.ok(indexHtml.includes('NGỮ PHÁP HSK 3.0'));
  assert.ok(indexHtml.includes('593 LOẠI NGỮ PHÁP'));
  assert.ok(indexHtml.includes('#panel-dict .menu1-submenu-dict{background:#dbeafe'));
  assert.ok(indexHtml.includes('#panel-dict .menu1-submenu-hsk{background:#d1fae5'));
  assert.ok(indexHtml.includes('#panel-dict .menu1-submenu-grammar{background:#ede9fe'));
  assert.ok(indexHtml.includes('role="tablist"'));
  assert.ok(indexHtml.includes('role="tab"'));
  assert.ok(indexHtml.includes('role="tabpanel"'));
  assert.ok(indexHtml.includes('id="menu1-panel-dict"'));
  assert.ok(indexHtml.includes('id="menu1-panel-hsk"'));
  assert.ok(indexHtml.includes('id="menu1-panel-grammar"'));
  assert.ok(!indexHtml.includes('#panel-dict .menu1-submenu-grid{overflow-x:auto'));
  assert.ok(indexHtml.includes('grid-template-columns:repeat(3,minmax(0,1fr));'));
  assert.ok(!indexHtml.includes('grid-template-columns:1fr;gap:7px'));
  assert.ok(!indexHtml.includes("const targets={dict:'dict-advanced-search'"));
});

test('HSK grammar prompt preserves blank source labels and 593 scope totals remain intact', () => {
  assert.ok(!browserJs.includes("root.dataset.aiTarget === 'menu18'"));
  assert.ok(!browserJs.includes('BVTMenu18AskGrammar'));
  assert.ok(browserJs.includes('Mục phân loại ngữ pháp'), 'Rows whose source grammar cell is blank must still show their original category/detail rather than an invented structure');
  assert.ok(browserJs.includes('để trống trong nguồn CTI'), 'The AI prompt must not silently invent a missing source grammar expression');
  assert.ok(browserJs.includes('const sourceGrammar = String(record.grammar || \'\').trim() || \'(để trống trong nguồn CTI)\''), 'The AI request must carry the explicit source-empty state separately from its explanatory label');

  const counts = { 1: 70, 2: 78, 3: 96, 4: 95, 5: 70, 6: 50, '7-9': 134 };
  const sum = (...levels) => levels.reduce((total, level) => total + counts[level], 0);
  assert.equal(counts[4], 95, 'HSK 4 only contains 95 grammar entries');
  assert.equal(sum(1, 2, 3, 4), 339, 'Cumulative HSK 1–4 contains 339 grammar entries');
  assert.equal(counts['7-9'], 134, 'The official advanced grammar group remains HSK 7–9 as one combined band');
  assert.equal(sum(1, 2, 3, 4, 5, 6, '7-9'), 593);
});

test('HSK grammar level buttons and tags reuse the Menu 1.2 palette, All gets its own distinct color, and the search label is renamed', () => {
  const palette = [
    ['一级', '1', '#6b21a8'], ['二级', '2', '#0f766e'], ['三级', '3', '#be185d'],
    ['四级', '4', '#4d7c0f'], ['五级', '5', '#a21caf'], ['六级', '6', '#854d0e'],
    ['七-九级', '7-9', '#3730a3'],
  ];
  for (const [vocabLevel, grammarLevel, color] of palette) {
    assert.ok(indexHtml.includes('#panel-dict .hsk-level-button[data-hsk-level="' + vocabLevel + '"]{background:' + color + '}'), 'Menu 1.2 palette source missing for ' + vocabLevel);
    assert.ok(browserCss.includes('.hsk-grammar-level[data-grammar-level="' + grammarLevel + '"]{background:' + color + '}'), 'Menu 1.3 button does not reuse Menu 1.2 color for HSK ' + grammarLevel);
    assert.ok(browserCss.includes('.hsk-grammar-level-tag[data-grammar-level-tag="' + grammarLevel + '"]{background:' + color + ';color:#fff}'), 'Menu 1.3 card tag does not reuse Menu 1.2 color for HSK ' + grammarLevel);
  }
  assert.ok(browserCss.includes('.hsk-grammar-level[data-grammar-level="all"]{background:#fbbf24;text-shadow:none'), 'All button must reuse the Menu 1.2 Tất cả amber with plain white letters');
  assert.ok(!palette.some(([, , color]) => color === '#fbbf24'), 'All color must differ from every HSK level color');
  assert.ok(browserCss.includes('.hsk-grammar-level[data-grammar-level="all"].is-active{filter:none'), 'the active amber tile keeps its colour instead of being darkened');
  assert.ok(browserJs.includes('data-grammar-level-tag="'), 'Each grammar card tag must carry its HSK level for coloring');
  assert.ok(indexHtml.includes('TÌM NGỮ PHÁP HSK 3.0'), 'Menu 1.3 search label must be renamed');
  assert.ok(!indexHtml.includes('<label for="hsk-grammar-structure-search">CẤU TRÚC NGỮ PHÁP'), 'Old Menu 1.3 search label must be gone');
});

test('Service worker caches the public grammar assets with the updated revision', () => {
  const sw = require('node:fs').readFileSync(require('node:path').join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('hsk-grammar-browser.js?v=hsk-grammar-593-20270103c'));
  assert.ok(sw.includes('hsk-grammar-browser.css?v=hsk-grammar-3.0-20270103c'));
  assert.ok(sw.includes('menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261220-remediation-a'));
});

test('Menu 1.3 cache revision and service worker namespace cannot fall back to stale values', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const stale = [
    'hsk-grammar-593-20261211l',
    'hsk-grammar-3.0-20261211l',
    'hsk-grammar-593-20261219-editorial-b',
    'hsk-grammar-vi-20261219-editorial-a',
    'hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219a',
    'hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b'
  ];
  for (const value of stale) {
    assert.ok(!indexHtml.includes(value), `index.html must not reference stale cache value ${value}`);
    assert.ok(!sw.includes(value), `sw.js must not reference stale cache value ${value}`);
  }
  assert.ok(sw.includes("const CACHE_NAME = 'hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103c'"));
});

test('Menu 1 uses the Vietnamese 593-record data for category and search combinations', async () => {
  const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const viDataText = JSON.stringify(viData);
  const elements = new Map();
  const makeElement = (id = '') => ({
    id,
    hidden: false,
    value: '',
    name: '',
    innerHTML: '',
    textContent: '',
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null },
  });
  for (const id of ['hsk-grammar-results','hsk-grammar-status','hsk-grammar-count','hsk-grammar-page','hsk-grammar-search','hsk-grammar-category','hsk-grammar-structure','hsk-grammar-structure-search','hsk-grammar-structure-list','hsk-grammar-structure-clear','hsk-grammar-scope','hsk-grammar-levels','hsk-grammar-reset']) elements.set(id, makeElement(id));
  const root = makeElement('hsk-grammar-browser');
  root.querySelector = (selector) => elements.get(selector.replace(/^#/, '')) || null;
  root.dataset = { aiTarget: 'menu1' };
  const documentMock = {
    getElementById(id) { return id === 'hsk-grammar-browser' ? root : elements.get(id) || null; }
  };
  const sandbox = {
    window: null,
    document: documentMock,
    fetch: async (url) => {
      assert.match(String(url), /menu1-grammar-593-vi\.json/);
      return { ok: true, status: 200, json: async () => viData };
    },
    Response,
    Request,
    Headers,
    URL,
    console,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(browserJs, sandbox, { filename: 'hsk-grammar-browser.js' });
  const api = sandbox.BVTHskGrammarBrowser;
  assert.ok(api);
  for (let attempt = 0; attempt < 20 && api.getRecordCount() !== 593; attempt += 1) await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(api.getRecordCount(), 593);
  assert.equal(viData.records.reduce((total, record) => total + record.examples.length, 0), 2054);

  const requiredCategories = {
    '词类 › 代词 › 人称代词': [9,77,158,412,463],
    '词类 › 代词 › 疑问代词': [8,76,155,156,157,465],
    '词类 › 动词 › 能愿动词': [4,5,6,74,152,245],
    '句子成分 › 补语 › 结果补语1': [118],
  };
  for (const [value, ids] of Object.entries(requiredCategories)) {
    api.reset();
    api.setCategory(value);
    assert.deepEqual(api.getFilteredIds(), ids);
  }
  api.reset();
  api.setQuery('今天我们学习第一课');
  assert.ok(api.getFilteredIds().includes(1));
  api.reset();
  api.setQuery('Jīntiān wǒmen xuéxí dì yī kè');
  assert.ok(api.getFilteredIds().includes(1));
  api.reset();
  api.setQuery('hôm nay chúng ta học');
  assert.ok(api.getFilteredIds().includes(1));
  api.reset();
  api.setCategory('词类 › 代词');
  api.setQuery('疑问');
  assert.ok(api.getFilteredIds().length > 0);
  api.reset();
  api.setLevel('5');
  assert.ok(api.getFilteredIds().every(id => viData.records.find(record => record.id === id).level === 5));
  api.reset();
  api.setLevel('1');
  assert.deepEqual(api.getStructureIds(), viData.records.filter(record => record.level === 1).map(record => record.id).sort((a,b)=>a-b));
  api.setQuery('15');
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  api.setLevel('1');
  api.setQuery('rất');
  assert.ok(api.getFilteredIds().includes(15));
  api.reset();
  api.setLevel('1');
  api.setQuery('非常');
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  api.setLevel('1');
  api.setQuery('fēicháng');
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  api.setLevel('1');
  api.setQuery('feichang');
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  api.setLevel('1');
  api.setStructure(15);
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  api.setStructure(15);
  api.setLevel('2');
  assert.ok(api.getFilteredIds().length === 78);
  assert.ok(api.getFilteredIds().every(id => viData.records.find(record => record.id === id).level === 2));
  api.reset();
  api.setLevel('2');
  assert.ok(api.getFilteredIds().length === 78);
  assert.ok(api.getFilteredIds().every(id => viData.records.find(record => record.id === id).level === 2));
  api.reset();
  api.setQuery('15');
  assert.deepEqual(api.getFilteredIds(), [15]);
  api.reset();
  assert.deepEqual(api.getStructureIds(), Array.from({ length: 593 }, (_, index) => index + 1));
  assert.equal(api.getFilteredCount(), 593);
  assert.ok(api.getCategoryPrefixes().includes('词类 › 代词 › 人称代词'));
  assert.ok(viDataText.length > 500000);
});

test('Dot 5: ID 475/476 ghep dung cap vi du bi tach, progress nhat quan, note nguon dung thuc te', () => {
  const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const progress = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-progress.json'), 'utf8'));
  const ids = viData.records.map(r => r.id);
  assert.equal(viData.records.length, 593);
  assert.equal(new Set(ids).size, 593, 'ID khong trung');
  assert.deepEqual([...ids].sort((a, b) => a - b), Array.from({ length: 593 }, (_, i) => i + 1), 'ID 1..593 khong mat');
  assert.equal(viData.records.reduce((n, r) => n + r.examples.length, 0), 2054);
  const byId = (id) => viData.records.find(r => r.id === id);
  assert.equal(byId(475).reviewStatus, 'completed');
  assert.equal(byId(476).reviewStatus, 'completed');
  assert.equal(byId(475).examples.length, 12, '475 ghep vi du 1+2 thanh mot cau');
  assert.equal(byId(476).examples.length, 68, '476 ghep vi du 14+15 thanh mot cau');
  assert.match(byId(475).examples[0].zh, /不见得不高雅，不见得不严肃，而那些所谓的非通俗小说，也并非都是精品。$/);
  assert.match(byId(475).examples[0].pinyin, /bú jiàn de bù gāoyǎ, bú jiàn de bù yánsù, ér nàxiē/);
  assert.match(byId(475).examples[0].vi, /tiểu thuyết bình dân cũng không nhất thiết thiếu thanh nhã hay nghiêm túc/);
  assert.match(byId(476).examples[13].zh, /这哪里还是一个贫穷落后的小村庄，分明是一个世外桃源！$/);
  assert.match(byId(476).examples[13].pinyin, /Zhè nǎlǐ háishi yí gè pínqióng luòhòu de xiǎo cūnzhuāng, fēnmíng shì/);
  assert.match(byId(476).examples[13].vi, /Đây còn đâu là một ngôi làng nghèo lạc hậu\? Rõ ràng là một chốn riêng thoát tục!$/);
  assert.ok(byId(475).examples.every(e => /[。！？“”]$/.test(e.zh.trim())), '475 khong con vi du ket thuc bang dau phay');
  assert.ok(byId(476).examples.every(e => /[。！？“”]$/.test(e.zh.trim())), '476 khong con vi du bi cat giua cau');
  const completed = viData.records.filter(r => r.reviewStatus === 'completed');
  const needsReview = viData.records.filter(r => r.reviewStatus === 'needs_review');
  assert.equal(progress.totalItems, 593);
  assert.equal(progress.completedItems, completed.length);
  assert.equal(progress.needsReviewItems, needsReview.length);
  assert.equal(progress.completedItems + progress.needsReviewItems + progress.pendingItems + progress.inProgressItems, 593);
  assert.deepEqual([...progress.completedIds].sort((a, b) => a - b), completed.map(r => r.id).sort((a, b) => a - b));
  assert.deepEqual([...progress.needsReviewIds].sort((a, b) => a - b), needsReview.map(r => r.id).sort((a, b) => a - b));
  assert.equal(progress.totalExamples, 2054);
  assert.equal(progress.completedExamples, completed.reduce((n, r) => n + r.examples.length, 0));
  assert.equal(viData.metadata.totalItems, 593);
  assert.equal(viData.metadata.completedItems, completed.length);
  assert.ok(!indexHtml.includes('bản dữ liệu hiện có giải thích tiếng Việt cho từng cấu trúc'), 'Nguồn dữ liệu không còn hiển thị ghi chú trong giao diện');
  assert.ok(browserJs.includes('const zh = exampleZh(example), py = examplePinyin(example), vi = exampleVi(example);'));
  assert.ok(browserJs.includes('<div class="hsk-grammar-ex-vi">'), 'Vietnamese translation is rendered for each example when available');
  assert.ok(!indexHtml.includes('chưa có bản dịch/giải thích tiếng Việt được biên soạn'));
  // Placeholder chi o file sinh luc deploy; nguon duoc xac minh qua builder + workflow, khong tu tao nguon.
  assert.equal(grammarFileText, 'PLACEHOLDER_WILL_REPLACE');
  assert.ok(grammarBuilder.includes('https://raw.githubusercontent.com/ofou/hsk/main/'));
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy-pages.yml'), 'utf8');
  assert.ok(workflow.includes('python scripts/build_hsk_grammar.py data/hsk-grammar-3.0-cti-2026-12-10.json'));
  assert.ok(workflow.includes('assert len(d["records"])==593'));
});

test('Grammar pattern 532 stays corrected in every shipped source', () => {
  const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const record = viData.records.find(r => r.id === 532);
  assert.equal(record.grammar, '不知……才好');
  assert.equal(record.grammarPinyin, 'bù zhī……cái hǎo');
  const notes = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/hsk7-9/grammar-notes.json'), 'utf8'));
  const note = notes['532'];
  assert.ok(note && JSON.stringify(note).includes('不知……才好'), 'grammar-notes must keep the corrected pattern');
  const tsv = fs.readFileSync(path.join(ROOT, 'content/hsk7-9/grammar-notes.tsv'), 'utf8');
  assert.ok(tsv.includes('不知……才好') && !tsv.includes('不知X是/才好'));
  const allocation = fs.readFileSync(path.join(ROOT, 'content/hsk7-9/grammar-allocation.json'), 'utf8');
  assert.ok(allocation.includes('不知……才好') && !allocation.includes('不知X是/才好'));
  const builder = fs.readFileSync(path.join(ROOT, 'scripts/build_hsk_grammar.py'), 'utf8');
  assert.ok(builder.includes('532: {"grammar": "不知……才好"'), 'deploy-time grammar build must apply the corrected pattern');
});

test('the grammar panel repeats the five tone buttons of the vocabulary panel', () => {
  const panel = indexHtml.slice(indexHtml.indexOf('id="menu1-panel-grammar"'), indexHtml.indexOf('id="menu1-panel-grammar"') + 3000);
  const picker = panel.slice(panel.indexOf('id="hsk-grammar-tone-picker"'));
  const pickerHtml = picker.slice(0, picker.indexOf('</div>\n    <button type="button" id="hsk-grammar-change-search"'));
  assert.ok(pickerHtml.length > 0, 'the tone picker sits under the grammar search field');
  assert.ok(panel.indexOf('id="hsk-grammar-structure-search"') < panel.indexOf('id="hsk-grammar-tone-picker"'),
    'the picker comes after the search field');
  const tones = [...pickerHtml.matchAll(/data-hsk-tone="(\d)" aria-pressed="false">([^<]+)</g)].map(m => [m[1], m[2]]);
  assert.deepEqual(tones, [['1','Thanh 1'],['2','Thanh 2'],['3','Thanh 3'],['4','Thanh 4'],['5','Khinh thanh']]);
  // Same classes as the vocabulary picker, so size, colour and order cannot drift apart.
  assert.match(panel, /<div class="hsk-tone-picker" id="hsk-grammar-tone-picker"/);
  assert.match(pickerHtml, /class="hsk-tone-buttons"/);
  assert.match(indexHtml, /#panel-dict \.hsk-tone-buttons button\[data-hsk-tone="5"\]\{background:#475569\}/);
  assert.match(browserCss, /#hsk-grammar-browser \.hsk-grammar-filters \.hsk-tone-picker\{grid-column:1\/-1/);
});

test('the grammar tone filter keeps only entries whose first Pinyin syllable carries that tone', async () => {
  const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const elements = new Map();
  const makeElement = (id = '') => ({
    id, hidden: false, value: '', name: '', innerHTML: '', textContent: '',
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null }
  });
  for (const id of ['hsk-grammar-results','hsk-grammar-status','hsk-grammar-count','hsk-grammar-page','hsk-grammar-search','hsk-grammar-category','hsk-grammar-structure','hsk-grammar-structure-search','hsk-grammar-structure-list','hsk-grammar-structure-clear','hsk-grammar-scope','hsk-grammar-levels','hsk-grammar-reset']) elements.set(id, makeElement(id));
  const root = makeElement('hsk-grammar-browser');
  root.querySelector = (selector) => elements.get(selector.replace(/^#/, '')) || null;
  root.dataset = { aiTarget: 'menu1' };
  const sandbox = {
    window: null,
    document: { getElementById: id => (id === 'hsk-grammar-browser' ? root : elements.get(id) || null) },
    fetch: async () => ({ ok: true, status: 200, json: async () => viData }),
    Response, Request, Headers, URL, console
  };
  sandbox.window = sandbox;
  vm.runInNewContext(browserJs, sandbox, { filename: 'hsk-grammar-browser.js' });
  const api = sandbox.BVTHskGrammarBrowser;
  for (let attempt = 0; attempt < 20 && api.getRecordCount() !== 593; attempt += 1) await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(api.getRecordCount(), 593);

  const expected = { 1: 81, 2: 119, 3: 122, 4: 221, 5: 50 };
  for (const [tone, count] of Object.entries(expected)) {
    api.reset();
    api.setTone(Number(tone));
    assert.equal(api.getTone(), Number(tone));
    const ids = api.getFilteredIds();
    assert.equal(ids.length, count, 'tone ' + tone + ' keeps ' + count + ' grammar entries');
    ids.forEach(id => {
      const record = viData.records.find(item => String(item.id) === String(id));
      assert.equal(api.firstSyllableTone(record.grammarPinyin), Number(tone));
    });
  }
  api.setTone(2);
  api.setTone(2);
  assert.equal(api.getFilteredIds().length, 119, 'pressing the same tone twice is a toggle, handled by the buttons');
  api.reset();
  assert.equal(api.getTone(), null);
  assert.equal(api.getFilteredIds().length, 593);
});
