'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const hsk = require('../hsk-dictionary.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));

test('CTI snapshot has 11,000 official rows and the expected primary-level totals', () => {
  assert.equal(data.total, 11000);
  assert.equal(data.records.length, 11000);
  assert.deepEqual(data.primaryLevelCounts, {
    '一级': 300,
    '二级': 200,
    '三级': 500,
    '四级': 1000,
    '五级': 1600,
    '六级': 1800,
    '七-九级': 5600
  });
  assert.equal(data.source, 'https://www.chinesetest.cn/syllabus');
  assert.equal(data.snapshotDate, '2026-12-05');
});

test('official combined level labels are preserved and grouped only by their leading level', () => {
  const combined = data.records.find(record => record.levelName.includes('（'));
  assert.ok(combined, 'snapshot should retain CTI combined-level annotations');
  assert.ok(combined.word && combined.pinyin && combined.cixing);
  assert.equal(hsk.primaryLevel(combined.levelName), combined.levelName.slice(0, combined.levelName.indexOf('（')));
  assert.equal(hsk.primaryLevel('七-九级'), '七-九级');
  const mainLevel = hsk.primaryLevel(combined.levelName);
  const otherLevel = combined.levelName.match(/（([^）]+)）/)?.[1];
  assert.notEqual(mainLevel, otherLevel, 'a parenthetical level must not be counted as a second primary level');
});

test('dictionary matching requires both the normalized Chinese headword and Pinyin', () => {
  assert.equal(hsk.normalizePinyin('nǚ'), hsk.normalizePinyin('nü\u030c'));
  assert.notEqual(hsk.normalizePinyin('nǚ'), hsk.normalizePinyin('nü'));
  const rowWrongPronunciation = ['行', '行', 'háng', 'hàng: row/line'];
  const rowRightPronunciation = ['行', '行', 'xíng', 'to walk; to go'];
  const index = hsk.buildDictionaryIndex([rowWrongPronunciation, rowRightPronunciation]);
  assert.equal(hsk.findExactGloss({ word: '行', pinyin: 'xíng' }, index), rowRightPronunciation);
  assert.equal(hsk.findExactGloss({ word: '行', pinyin: 'háng' }, index), rowWrongPronunciation);
  assert.equal(hsk.findExactGloss({ word: '行', pinyin: 'hàng' }, index), null);
});

test('dictionary matching accepts simplified or traditional headwords and strips CTI homograph suffixes', () => {
  const row = ['重庆', '重慶', 'chóng qìng', 'Trùng Khánh'];
  const index = hsk.buildDictionaryIndex([row]);
  assert.equal(hsk.findExactGloss({ word: '重慶', pinyin: 'chóngqìng' }, index), row);
  const homograph = ['半', '半', 'bàn', 'một nửa'];
  assert.equal(hsk.findExactGloss({ word: '半1', pinyin: 'bàn' }, hsk.buildDictionaryIndex([homograph])), homograph);
});

test('HSK filter searches official word, Pinyin and part of speech inside the selected primary level', () => {
  const rows = [
    { word: '爱', pinyin: 'ài', cixing: '动', levelName: '一级' },
    { word: '重慶', pinyin: 'chóngqìng', cixing: '名', levelName: '二级（四级）' }
  ];
  const glossIndex = hsk.buildDictionaryIndex([['爱', '愛', 'ài', 'Yêu; thích'], ['重慶', '重庆', 'chóngqìng', 'Trùng Khánh']]);
  assert.deepEqual(hsk.filterRecords(rows, '一级', 'ài').map(record => record.word), ['爱']);
  assert.deepEqual(hsk.filterRecords(rows, '一级', 'yeu', glossIndex).map(record => record.word), ['爱']);
  assert.deepEqual(hsk.filterRecords(rows, '二级', 'trung khanh', glossIndex).map(record => record.word), ['重慶']);
  assert.deepEqual(hsk.filterRecords(rows, 'all', '名').map(record => record.word), ['重慶']);
  assert.deepEqual(hsk.filterRecords(rows, '四级', '').map(record => record.word), []);
});

test('dictionary page exposes button-based lazy HSK 3.0 browsing and passes assets through Pages and Service Worker', () => {
  for (const marker of ['hsk-vocabulary-browser', 'hsk-level-buttons', 'data-hsk-level="一级"', 'data-hsk-level="七-九级"', 'hsk-search', 'hsk-vocabulary-list', 'hsk-dictionary.js']) {
    assert.ok(html.includes(marker), `missing HSK UI/runtime marker: ${marker}`);
  }
  for (const count of ['300 từ', '200 từ', '500 từ', '1.000 từ', '1.600 từ', '1.800 từ', '5.600 từ']) {
    assert.ok(html.includes(count), `missing HSK level word count: ${count}`);
  }
  const hskColors = ['#6b21a8', '#0f766e', '#be185d', '#4d7c0f', '#a21caf', '#854d0e', '#3730a3'];
  const toneColors = ['#2563eb', '#0f9d72', '#d97706', '#dc2626', '#64748b'];
  assert.equal(new Set(hskColors).size, 7, 'each HSK level should have its own color');
  assert.ok(hskColors.every(color => !toneColors.includes(color)), 'HSK buttons should not reuse tone-button colors');
  assert.doesNotMatch(html, /Vui lòng chọn cấp HSK/i);
  const levelButtonsEnd = html.indexOf('</div>', html.indexOf('class="hsk-level-buttons"'));
  const searchStart = html.indexOf('id="hsk-search"');
  assert.ok(levelButtonsEnd >= 0 && searchStart > levelButtonsEnd, 'HSK search should follow the level buttons');
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/deploy-pages.yml'), 'utf8');
  assert.ok(workflow.includes('data/hsk-3.0-cti-2026-12-05.json'));
  assert.ok(workflow.includes('cp hsk-dictionary.js site/'));
  const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.ok(serviceWorker.includes('data/hsk-3.0-cti-2026-12-05.json'));
  assert.ok(serviceWorker.includes("'./hsk-dictionary.js?v=hsk-v7-dual-source-20261211d'"));
});

test('practice HSK selectors reuse all seven Menu 1 colors with a visible selected state', () => {
  const palette = [
    ['一级', '#6b21a8'], ['二级', '#0f766e'], ['三级', '#be185d'], ['四级', '#4d7c0f'],
    ['五级', '#a21caf'], ['六级', '#854d0e'], ['七-九级', '#3730a3']
  ];
  for (const [level, color] of palette) {
    assert.ok(html.includes(`#panel-dict .hsk-level-button[data-hsk-level="${level}"]{background:${color}}`), `Menu 1 color missing for ${level}`);
    assert.ok(html.includes(`.study-hsk-level-btn[data-study-hsk-level="${level}"]{background:${color}!important;border-color:${color}!important}`), `practice button does not reuse Menu 1 color for ${level}`);
  }
  assert.match(html, /\.study-hsk-level-btn\[aria-pressed="true"\][\s\S]*?filter:brightness\(\.82\)!important/);
  assert.match(html, /\.study-hsk-level-btn small\{color:rgba\(255,255,255,\.94\)!important\}/);
});

test('HSK cards show an enlarged upper-left ordinal with balanced desktop, tablet, and mobile layouts', () => {
  assert.equal(hsk.PAGE_SIZE, 10);
  const styleStart = html.indexOf('<style id="bvt-hsk-dictionary-styles">');
  const styleEnd = html.indexOf('</style>', styleStart);
  assert.ok(styleStart >= 0 && styleEnd > styleStart, 'HSK-specific stylesheet should exist');
  const styles = html.slice(styleStart, styleEnd);
  const tabletStart = styles.indexOf('@media(min-width:561px) and (max-width:900px)');
  const mobileStart = styles.indexOf('@media(max-width:560px)');
  const narrowStart = styles.indexOf('@media(max-width:360px)');
  const tabletStyles = styles.slice(tabletStart, mobileStart);
  const mobileStyles = styles.slice(mobileStart, narrowStart);
  const narrowStyles = styles.slice(narrowStart);
  assert.match(styles, /\.hsk-word-card\{[^}]*grid-template-columns:38px minmax\(0,1fr\) auto/);
  assert.match(styles, /\.hsk-word-number\{[^}]*grid-column:1;grid-row:1;align-self:start;[^}]*font-size:11px/);
  assert.match(styles, /\.hsk-word-number\{[^}]*white-space:nowrap/);
  assert.match(styles, /\.hsk-word-meta\{[^}]*font-size:11px/);
  assert.match(tabletStyles, /#panel-dict \.hsk-word-card\{grid-template-columns:36px minmax\(0,1fr\) auto/);
  assert.match(tabletStyles, /#panel-dict \.hsk-word-number\{width:32px;min-width:32px/);
  assert.match(mobileStyles, /#panel-dict \.hsk-word-card\{grid-template-columns:34px minmax\(0,1fr\) auto/);
  assert.match(mobileStyles, /#panel-dict \.hsk-word-number\{width:30px;min-width:30px;min-height:24px/);
  assert.match(narrowStyles, /#panel-dict \.hsk-word-card\{grid-template-columns:32px minmax\(0,1fr\) auto/);
  assert.match(narrowStyles, /#panel-dict \.hsk-word-number\{width:28px;min-width:28px;min-height:23px;font-size:10\.5px/);
  assert.match(styles, /\.hsk-word-main\{[^}]*grid-column:2\/-1/);
  assert.match(styles, /\.hsk-word-main\{[^}]*display:grid;grid-template-columns:minmax\(54px/);
  assert.match(styles, /\.hsk-word-hanzi\{[^}]*color:var\(--hsk-hanzi\)/);
  assert.match(styles, /\.hsk-word-pinyin\{[^}]*color:var\(--hsk-pinyin\)/);
  assert.match(styles, /\.hsk-word-meaning\{[^}]*color:var\(--hsk-meaning\)[^}]*-webkit-line-clamp:2/);
  assert.match(styles, /--hsk-hanzi:#b42318;--hsk-pinyin:#1d4ed8;--hsk-meaning:#047857/);
  assert.match(styles, /\.hsk-lookup-button\{[^}]*grid-column:3;grid-row:2;[^}]*min-height:24px/);
  assert.match(mobileStyles, /#panel-dict \.hsk-lookup-button\{grid-column:3;grid-row:2;min-height:24px/);
});

test('practice set includes only exact Hanzi-plus-Pinyin matches from the selected HSK level', () => {
  const records = [
    { word: '爱', pinyin: 'ài', levelName: '一级' },
    { word: '行', pinyin: 'xíng', levelName: '一级' },
    { word: '行', pinyin: 'háng', levelName: '一级' },
    { word: '猫', pinyin: 'māo', levelName: '二级' }
  ];
  const dictionary = [
    ['爱', '愛', 'ài', 'Yêu; thích'],
    ['行', '行', 'xíng', 'Đi; đi bộ'],
    ['行', '行', 'háng', 'Hàng; dòng'],
    ['猫', '貓', 'māo', 'Mèo']
  ];
  const set = hsk.buildPracticeSet(records, '一级', dictionary);
  assert.equal(set.total, 3);
  assert.equal(set.matched, 3);
  assert.equal(set.missing, 0);
  assert.deepEqual(set.rows, dictionary.slice(0, 3));
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const scope of ['practice', 'combine', 'vocab']) {
    assert.ok(html.includes(`data-study-source-picker=\"${scope}\"`), `missing ${scope} source picker`);
  }
  assert.match(html, /PRACTICE_RANDOM_ORDER_KEY\+bag\.scope/);
  assert.match(html, /PRACTICE_RANDOM_PROGRESS_KEY\+bag\.scope/);
  assert.match(html, /if\(reloadPractice&&PRACTICE_NAV_MODES\.has\(activeTab\)/);
  assert.match(html, /function practicePoolStatus\(\)/);
  assert.match(html, /\$\{isHsk\?studyLevelName\(\):'Từ điển'\} không có \$\{practiceLengthLabel\(\)\} phù hợp để luyện/);
  assert.match(html, /Không tải được dữ liệu \$\{studyLevelName\(\)\}/);
  assert.match(html, /Đang tải \$\{studyLevelName\(\)\}…/);
  assert.match(html, /không có từ phù hợp với nội dung tìm kiếm/);
  assert.match(html, /if\(!matched\)[\s\S]*Dữ liệu \$\{studyLevelName\(\)\} chưa sẵn sàng/);
  assert.match(html, /\$\{studyLevelName\(\)\} hiện chưa có mục nào ghép được nghĩa trong từ điển/);
});

test('HSK pagination helper never returns more than ten rows', () => {
  const rows = Array.from({ length: 11000 }, (_, index) => index);
  assert.deepEqual(hsk.pageRecords(rows, 1), rows.slice(0, 10));
  assert.deepEqual(hsk.pageRecords(rows, 2), rows.slice(10, 20));
  assert.deepEqual(hsk.pageRecords(rows, 1100), rows.slice(10990, 11000));
  assert.equal(hsk.pageRecords(rows, 1).length, 10);
});

test('HSK ordinals count within each level and continue across pages', () => {
  const rows = [
    ...Array.from({ length: 20 }, (_, index) => ({ word: 'level1-' + index, levelName: '一级' })),
    ...Array.from({ length: 3 }, (_, index) => ({ word: 'level2-' + index, levelName: '二级' }))
  ];
  const ordinals = hsk.buildOrdinalMap(rows);
  const level1 = rows.filter(record => record.levelName === '一级');
  const level2 = rows.filter(record => record.levelName === '二级');
  assert.deepEqual(hsk.pageRecords(level1, 1).map(record => ordinals.get(record)), [1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual(hsk.pageRecords(level1, 2).map(record => ordinals.get(record)), [11,12,13,14,15,16,17,18,19,20]);
  assert.deepEqual(level2.map(record => ordinals.get(record)), [1,2,3]);
  assert.deepEqual(hsk.filterRecords(rows, '一级', 'level1-1').map(record => ordinals.get(record)), [2,11,12,13,14,15,16,17,18,19,20]);
});

test('HSK browser is permanently visible, starts without a selected level and paginates from both ends', () => {
  assert.ok(html.includes('<section id="hsk-vocabulary-browser" class="hsk-browser">'));
  assert.ok(!html.includes('<h3 class="hsk-browser-title">'));
  assert.ok(!html.includes('Duyệt từ vựng HSK 3.0'));
  assert.doesNotMatch(html, /<details id="hsk-vocabulary-browser"|<summary>Duyệt từ vựng HSK/);
  assert.doesNotMatch(html, /id="hsk-level-select"/, 'legacy level select should be removed');
  assert.match(html, /id="hsk-search"[^>]*disabled/);
  assert.match(html, /placeholder="Nhập chữ Hán, phiên âm hoặc nghĩa tiếng Việt"/);
  assert.match(html, /id="hsk-prev-page-top" data-hsk-prev/);
  assert.match(html, /id="hsk-next-page-top" data-hsk-next/);
  assert.match(html, /id="hsk-prev-page" data-hsk-prev/);
  assert.match(html, /id="hsk-next-page" data-hsk-next/);

  const runtime = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');
  assert.match(runtime, /querySelectorAll\('\[data-hsk-level\]'\)/);
  assert.match(runtime, /button\.addEventListener\('click', \(\) => activateLevel\(button\.dataset\.hskLevel\)\)/);
  assert.match(runtime, /if \(!selectedLevel\) \{[\s\S]*?hsk-empty[\s\S]*?return;/);
  assert.match(runtime, /if \(records\) render\(\);\s*else loadData\(\)\.catch/);
  assert.match(runtime, /data-hsk-prev/);
  assert.match(runtime, /data-hsk-next/);
  assert.match(runtime, /buildOrdinalMap\(records\)/);
  assert.match(runtime, /hsk-word-number/);
  assert.match(runtime, /findExactGloss\(record, dictionaryIndex\)/);
  assert.doesNotMatch(runtime, /Nguồn CTI · snapshot/);

  const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(html, /bvt-hsk-dictionary-runtime" src="\.\/hsk-dictionary\.js\?v=hsk-v7-dual-source-20261211d"/);
  assert.match(serviceWorker, /const CACHE_NAME = 'hoc-trung-app-shell-v43-0-menu1-ai-level-colors-20261212'/);
  assert.match(serviceWorker, /hsk-grammar-browser\.js\?v=hsk-grammar-593-20261211f/);
  assert.match(serviceWorker, /hsk-grammar-browser\.css\?v=hsk-grammar-3\.0-20261211i/);
  assert.match(serviceWorker, /\.\/data\/hsk-grammar-3\.0-cti-2026-12-10\.json/);
  assert.match(serviceWorker, /\.\/hsk-dictionary\.js\?v=hsk-v7-dual-source-20261211d/);
  assert.ok(!html.includes('hsk-dictionary-modal'));
  assert.ok(!html.includes('data-hsk-modal-close'));
  assert.doesNotMatch(runtime, /hsk-dictionary-modal|openHskDictionaryModal|closeHskDictionaryModal|renderHskDictionaryModal/);
  assert.match(runtime, /lookupInTab11/);
  assert.match(runtime, /TRA TRONG TỪ ĐIỂN/);
  assert.match(runtime, /Hỏi AI về cách dùng/);
  assert.match(html, /\.hsk-word-actions\{[^}]*display:flex/);
  assert.match(html, /\.hsk-ask-ai-button\{/);
});

test('Menu 1.2 HSK cards render Ask AI button alongside dictionary lookup and pass exact word context', async () => {
  const runtime = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');
  function createEl(tag) {
    const el = {
      tagName: tag.toUpperCase(),
      className: '',
      textContent: '',
      title: '',
      type: '',
      value: '',
      disabled: false,
      hidden: false,
      dataset: {},
      style: {},
      attributes: {},
      children: [],
      listeners: {},
      classList: {
        _set: new Set(),
        add(c) { this._set.add(c); },
        contains(c) { return this._set.has(c); }
      },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      append(...nodes) { this.children.push(...nodes); },
      appendChild(node) { this.children.push(node); return node; },
      replaceChildren() { this.children = []; },
      addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
      focus() { this.focused = true; },
      dispatchEvent() { return true; }
    };
    return el;
  }
  const elements = {
    'hsk-vocabulary-browser': createEl('details'),
    'hsk-search': createEl('input'),
    'hsk-status': createEl('div'),
    'hsk-result-count': createEl('span'),
    'hsk-vocabulary-list': createEl('div'),
    'hsk-page-label': createEl('span'),
    'hsk-prev-page-top': createEl('button'),
    'hsk-next-page-top': createEl('button'),
    'hsk-prev-page': createEl('button'),
    'hsk-next-page': createEl('button')
  };
  const levelBtn = createEl('button');
  levelBtn.dataset.hskLevel = '一级';
  elements['hsk-vocabulary-browser'].querySelectorAll = (sel) => {
    if (sel === '[data-hsk-level]') return [levelBtn];
    if (sel === '[data-hsk-prev]') return [elements['hsk-prev-page-top'], elements['hsk-prev-page']];
    if (sel === '[data-hsk-next]') return [elements['hsk-next-page-top'], elements['hsk-next-page']];
    return [];
  };
  const openedPrompts = [];
  const shadowInput = createEl('textarea');
  const shadowLauncher = createEl('button');
  const shadowPanel = createEl('section');
  const tutorHost = {
    shadowRoot: {
      querySelector(sel) {
        if (sel === 'textarea') return shadowInput;
        if (sel === '.launcher') return shadowLauncher;
        if (sel === '.panel') return shadowPanel;
        return null;
      }
    }
  };
  const sampleRecords = Array.from({ length: 11000 }, (_, i) => ({
    id: String(i + 1),
    word: i === 0 ? '爱' : (i === 1 ? '本1' : '词' + i),
    pinyin: i === 0 ? 'ài' : (i === 1 ? 'běn' : 'cí'),
    cixing: '动',
    levelName: '一级'
  }));
  const docMock = {
    getElementById(id) {
      if (id === 'bvt-ai-tutor-host') return tutorHost;
      return elements[id] || null;
    },
    querySelectorAll() { return []; },
    createElement: createEl
  };
  const sandbox = {
    window: null,
    document: docMock,
    dictionary: [
      ['爱', '愛', 'ài', 'yêu; thích'],
      ['本', '本', 'běn', 'quyển; gốc']
    ],
    localStorage: { setItem() {}, getItem() { return null; } },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ records: sampleRecords }) }),
    Event: function (name) { this.type = name; },
    CustomEvent: function (name, opts) { this.type = name; this.detail = opts && opts.detail; },
    dispatchEvent() {},
    setTimeout(fn) { fn(); },
    console
  };
  sandbox.window = sandbox;
  sandbox.BVTAiChat = { open(prompt) { openedPrompts.push(prompt); } };
  vm.runInNewContext(runtime, sandbox, { filename: 'hsk-dictionary.js' });

  levelBtn.listeners.click[0]();
  await new Promise(r => setTimeout(r, 20));

  const cards = elements['hsk-vocabulary-list'].children;
  assert.equal(cards.length, 10);
  const secondCardActions = cards[1].children[3];
  assert.equal(secondCardActions.className, 'hsk-word-actions');
  assert.equal(secondCardActions.children[0].textContent, 'TRA TRONG TỪ ĐIỂN');
  assert.equal(secondCardActions.children[1].textContent, 'Hỏi AI về cách dùng');

  secondCardActions.children[1].listeners.click[0]();
  assert.equal(openedPrompts.length, 1);
  assert.match(openedPrompts[0], /- Chữ Hán: 本/);
  assert.match(openedPrompts[0], /- Pinyin: běn/);
  assert.match(openedPrompts[0], /- Nghĩa tiếng Việt: quyển; gốc/);
  assert.match(openedPrompts[0], /- Cấp độ HSK: 一级/);
  assert.doesNotMatch(openedPrompts[0], /爱/);

  delete sandbox.BVTAiChat;
  const firstCardActions = cards[0].children[3];
  firstCardActions.children[1].listeners.click[0]();
  assert.equal(shadowPanel.classList.contains('open'), true);
  assert.equal(shadowLauncher.style.display, 'none');
  assert.match(shadowInput.value, /- Chữ Hán: 爱/);
  assert.match(shadowInput.value, /- Pinyin: ài/);
  assert.match(shadowInput.value, /- Nghĩa tiếng Việt: yêu; thích/);
});

test('CVDICT gloss coverage is exact and does not infer meanings for mismatched readings', () => {
  const cvdict = JSON.parse(fs.readFileSync(path.join(root, 'data/cvdict-vi-2024-tones-122523.json'), 'utf8'));
  const index = hsk.buildDictionaryIndex(cvdict);
  let exact = 0;
  let noHanzi = 0;
  let noExactPinyin = 0;
  for (const record of data.records) {
    if (hsk.findExactGloss(record, index)) exact += 1;
    else if (!index.has(hsk.normalizeWord(record.word))) noHanzi += 1;
    else noExactPinyin += 1;
  }
  assert.deepEqual({ exact, noHanzi, noExactPinyin }, { exact: 10727, noHanzi: 12, noExactPinyin: 261 });
});

test('CTI part-of-speech codes have Vietnamese labels while retaining their official code', () => {
  assert.equal(hsk.formatPartOfSpeech('名、（动）'), 'danh từ (名) · động từ （动）');
  assert.equal(hsk.formatPartOfSpeech('拟声、前缀'), 'từ tượng thanh (拟声) · tiền tố (前缀)');
});
