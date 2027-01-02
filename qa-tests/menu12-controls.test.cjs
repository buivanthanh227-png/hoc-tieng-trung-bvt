'use strict';

// Menu 1.2 controls: an always-reachable "Tất cả" level chip, labelled action buttons,
// and two writing modes (basic = one pass per stroke, advanced = cumulative repetition).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const runtime = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');
const hskData = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));
const glossData = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-vi-gloss-20270101.json'), 'utf8'));

function sandbox(extra) {
  const createEl = tag => ({
    tagName: String(tag || 'div').toUpperCase(), className: '', textContent: '', innerHTML: '', title: '', value: '',
    disabled: false, hidden: false, dataset: {}, style: {}, attributes: {}, children: [], listeners: {},
    classList: { _set: new Set(), add(c) { this._set.add(c); }, contains(c) { return this._set.has(c); } },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    append(...n) { this.children.push(...n); }, appendChild(n) { this.children.push(n); return n; },
    replaceChildren() { this.children = []; },
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); },
    focus() {}, dispatchEvent() { return true; }, click() {}
  });
  const elements = {
    'hsk-vocabulary-browser': createEl('section'), 'hsk-search': createEl('input'), 'hsk-status': createEl('div'),
    'hsk-result-count': createEl('span'), 'hsk-page-label': createEl('span'),
    'hsk-prev-page-top': createEl('button'), 'hsk-next-page-top': createEl('button'),
    'hsk-prev-page': createEl('button'), 'hsk-next-page': createEl('button'), 'hsk-vocabulary-list': createEl('div')
  };
  const levelButtons = ['', '一级', '二级', '三级', '四级', '五级', '六级', '七-九级'].map(level => {
    const button = createEl('button');
    button.dataset.hskLevel = level;
    if (level === '') button.dataset.hskAll = 'true';
    return button;
  });
  elements['hsk-vocabulary-browser'].querySelectorAll = sel => {
    if (sel === '[data-hsk-level]') return levelButtons;
    if (sel === '[data-hsk-prev]') return [elements['hsk-prev-page-top'], elements['hsk-prev-page']];
    if (sel === '[data-hsk-next]') return [elements['hsk-next-page-top'], elements['hsk-next-page']];
    return [];
  };
  const docMock = { getElementById: id => elements[id] || null, querySelectorAll: () => [], createElement: t => createEl(t) };
  const stored = {};
  const box = {
    window: null, document: docMock, dictionary: [],
    localStorage: { setItem(k, v) { stored[k] = v; }, getItem: k => (k in stored ? stored[k] : null), removeItem(k) { delete stored[k]; } },
    fetch: async url => String(url).includes('hsk-3.0-vi-gloss')
      ? { ok: true, status: 200, json: async () => ({ records: glossData.records }) }
      : { ok: true, status: 200, json: async () => ({ records: hskData.records }) },
    Event: function (n) { this.type = n; },
    CustomEvent: function (n, o) { this.type = n; this.detail = o && o.detail; },
    dispatchEvent() {}, setTimeout, console
  };
  Object.assign(box, extra || {});
  box.window = box;
  vm.runInNewContext(runtime, box, { filename: 'hsk-dictionary.js' });
  return { elements, levelButtons, box, stored };
}

test('the level row starts with a bright "Tất cả · 11.000 từ" tile the same size as the rest', () => {
  const row = html.match(/<div class="hsk-level-buttons"[\s\S]*?<\/div>/);
  assert.ok(row, 'the level row must exist');
  const tiles = [...row[0].matchAll(/<button class="hsk-level-button[^"]*"[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.equal(tiles.length, 8, 'seven HSK levels plus Tất cả make two rows of four');
  assert.match(tiles[0], /data-hsk-all="true"/, 'Tất cả comes before HSK 1');
  assert.match(tiles[0], /<span>Tất cả<\/span>/);
  assert.match(tiles[0], /<small>11\.000 từ<\/small>/);
  assert.match(tiles[0], /aria-label="Tất cả · 11\.000 từ HSK 1 đến 9"/);
  assert.match(tiles[1], /data-hsk-level="一级"/);
  for (const tile of tiles) {
    assert.equal(tile.includes('hsk-level-button-all'), tile === tiles[0], 'only the first tile carries the all-level class');
  }

  const allRule = html.match(/#panel-dict \.hsk-level-button-all\{([^}]*)\}/);
  assert.ok(allRule, 'the tile needs its own style block');
  assert.doesNotMatch(allRule[1], /grid-column/, 'Tất cả is one tile, not a full-width bar');
  assert.match(allRule[1], /background:#fbbf24/, 'the tile uses a bright amber nobody else uses');
  assert.match(allRule[1], /color:#fff/, 'white letters match the other seven tiles');
  assert.match(allRule[1], /text-shadow:none/, 'plain white letters, no brown halo');
  assert.doesNotMatch(allRule[1], /rgba\(120,63,4/, 'no brown shadow may come back');
  assert.match(html, /\.hsk-level-button-all\[aria-pressed="true"\]\{[^}]*filter:none[^}]*\}/, 'pressing the amber tile must not darken it to olive');
  const pressedBase = html.indexOf('#panel-dict .hsk-level-button[aria-pressed="true"]{');
  const pressedAll = html.indexOf('.hsk-level-button-all[aria-pressed="true"]{');
  assert.ok(pressedAll > pressedBase && pressedBase >= 0, 'the amber override must come after the generic pressed rule');
  for (const colour of ['#6b21a8', '#0f766e', '#be185d', '#4d7c0f', '#a21caf', '#854d0e', '#3730a3']) {
    assert.doesNotMatch(allRule[1], new RegExp(colour), 'the tile must not reuse a level colour: ' + colour);
  }

  const grid = html.match(/#panel-dict \.hsk-level-buttons\{([^}]*)\}/);
  assert.match(grid[1], /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/, 'four columns give two rows of four tiles');
});

test('pressing "Tất cả" lists every HSK word instead of the start hint', async () => {
  const h = sandbox();
  h.box.BVT_HSK_DICTIONARY.init(h.box);
  const allButton = h.levelButtons[0];
  assert.equal(allButton.dataset.hskAll, 'true');
  allButton.listeners.click[0]();
  await new Promise(r => setTimeout(r, 60));
  assert.equal(h.elements['hsk-vocabulary-list'].children.length, 10, 'the first page of all 11.000 words renders');
  assert.equal(h.elements['hsk-result-count'].textContent, '11.000 mục');
  assert.equal(allButton.attributes['aria-pressed'], 'true');
  assert.equal(h.stored['bvt-study-hsk-level-v1'], undefined, 'pressing Tất cả clears the stored level');
  assert.equal(h.elements['hsk-status'].hidden, true);
});

test('"Tất cả" keeps working after the learner searched inside one level', async () => {
  const h = sandbox();
  h.box.BVT_HSK_DICTIONARY.init(h.box);
  const level1 = h.levelButtons[1];
  const allButton = h.levelButtons[0];
  level1.listeners.click[0]();
  await new Promise(r => setTimeout(r, 60));
  assert.equal(level1.attributes['aria-pressed'], 'true');
  assert.equal(allButton.attributes['aria-pressed'], 'false');

  const search = h.elements['hsk-search'];
  search.value = '学';
  search.listeners.input[0]();
  await new Promise(r => setTimeout(r, 60));
  const inLevel = h.elements['hsk-vocabulary-list'].children.length;

  allButton.listeners.click[0]();
  await new Promise(r => setTimeout(r, 60));
  const allLevels = h.elements['hsk-vocabulary-list'].children.length;
  assert.ok(allLevels >= inLevel, 'searching every level cannot return fewer cards than searching one level');
  assert.equal(allButton.attributes['aria-pressed'], 'true');
  assert.equal(search.disabled, false, 'the search box stays usable while every level is shown');
});

test('cards label every action in Vietnamese and expose both writing modes', async () => {
  const openedBasic = [];
  const openedAdvanced = [];
  const h = sandbox({
    __bvtOpenBasicWriting: entry => { openedBasic.push(entry); return true; },
    BVTHSKWriting: { open: row => { openedAdvanced.push(row); return true; } }
  });
  h.box.BVT_HSK_DICTIONARY.init(h.box);
  h.levelButtons[1].listeners.click[0]();
  await new Promise(r => setTimeout(r, 60));
  const actions = h.elements['hsk-vocabulary-list'].children[0].children[3];
  assert.equal(actions.children.length, 7);
  assert.match(actions.children[0].innerHTML, /Phát Âm/);
  assert.match(actions.children[1].innerHTML, /Luyện Đọc/);
  assert.match(actions.children[2].innerHTML, /Viết Cơ Bản/);
  assert.match(actions.children[3].innerHTML, /Viết Nâng Cao/);
  assert.match(actions.children[4].innerHTML, /HỎI AI/);
  assert.match(actions.children[5].innerHTML, /Thêm Vào So Sánh/);
  assert.match(actions.children[6].innerHTML, /Thêm Vào Để Nhớ/);

  actions.children[2].listeners.click[0]();
  assert.equal(openedBasic.length, 1, 'Viết Cơ Bản opens the single-pass dialog');
  assert.equal(openedBasic[0].word, String(hskData.records[0].word));
  assert.equal(openedBasic[0].pinyin, String(hskData.records[0].pinyin));
  assert.ok(openedBasic[0].meaning.length > 0, 'the basic dialog receives the Vietnamese meaning');

  actions.children[3].listeners.click[0]();
  assert.equal(openedAdvanced.length, 1, 'Viết Nâng Cao opens the cumulative dialog');
  assert.equal(openedAdvanced[0].word, String(hskData.records[0].word));
  assert.equal(openedBasic.length, 1, 'the two writing modes are separate buttons');
});

test('a failed basic-writing bridge reports a state instead of doing nothing', async () => {
  const h = sandbox();
  h.box.BVT_HSK_DICTIONARY.init(h.box);
  h.levelButtons[1].listeners.click[0]();
  await new Promise(r => setTimeout(r, 60));
  const actions = h.elements['hsk-vocabulary-list'].children[0].children[3];
  actions.children[2].listeners.click[0]();
  assert.equal(h.elements['hsk-status'].hidden, false);
  assert.match(h.elements['hsk-status'].textContent, /viết cơ bản/i);
});

test('index.html provides the single-pass writing bridge Menu 1.2 calls', () => {
  assert.match(html, /window\.__bvtOpenBasicWriting=function\(entry\)\{/);
  const bridge = html.slice(html.indexOf('window.__bvtOpenBasicWriting=function(entry){'));
  const body = bridge.slice(0, bridge.indexOf('window.__BVTMenu18OpenWriting'));
  assert.match(body, /openStrokeModal\(\[word,word,String\(entry\.pinyin\|\|''\),String\(entry\.meaning\|\|''\)\]\)/,
    'the basic mode reuses the Menu 1.1 stroke dialog with one pass per stroke');
  assert.match(body, /test\(word\)/, 'the bridge refuses inputs that hold no Hanzi');
});

test('the basic dialog writes each stroke once while the advanced dialog repeats', () => {
  const strokeModal = html.slice(html.indexOf('function openStrokeModal('), html.indexOf('function closeStrokeModal('));
  assert.match(strokeModal, /loadStrokeCharacter\(activeStrokeChar\)/, 'the basic dialog opens a single character stage');

  const advanced = fs.readFileSync(path.join(root, 'hsk-writing-modal.js'), 'utf8');
  assert.match(advanced, /if\(currentStroke>=practiceStage\)\{practiceStage\+\+;currentStroke=0;stageDrawings=\[\];\}else currentStroke\+\+;/,
    'the advanced dialog grows the required stroke sequence after every completed round');
  assert.match(advanced, /boardSvg\(path\)[\s\S]*data\.strokes\.slice\(0,practiceStage\+1\)/,
    'each advanced round shows one more guide stroke than the previous round');
});
