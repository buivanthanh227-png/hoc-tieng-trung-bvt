'use strict';

// Menu 1.2 must stay usable after Menu 1.1 (the 122k-row CVDICT dataset) is removed.
// These tests run the vocabulary browser with an EMPTY dictionary global, which is the
// exact state the app will be in once Menu 1.1 is deleted.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const hsk = require('../hsk-dictionary.js');

const root = path.join(__dirname, '..');
const hskData = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));
const gloss = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-vi-gloss-20270101.json'), 'utf8'));
const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const deployWorkflow = fs.readFileSync(path.join(root, '.github/workflows/deploy-pages.yml'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('the baked gloss file covers every official HSK record by id', () => {
  assert.equal(gloss.total, 11000);
  assert.equal(gloss.records.length, 11000);
  assert.deepEqual(gloss.statusCounts, { ok: 10980, needs_review: 6, missing: 14 });
  const officialIds = hskData.records.map(record => String(record.id));
  const bakedIds = gloss.records.map(record => String(record.id));
  assert.deepEqual(bakedIds, officialIds, 'baked rows must follow the official record ids exactly');
  for (const entry of gloss.records) {
    assert.equal(typeof entry.vi, 'string');
    assert.ok(entry.pinyin.length > 0, 'every baked row keeps its own Pinyin: ' + entry.id);
    if (entry.status === 'ok') assert.ok(entry.vi.length > 0, 'an ok row must carry a Vietnamese gloss: ' + entry.id);
    else assert.equal(entry.vi, '', 'only unresolved rows may stay empty: ' + entry.id);
  }
});

test('the baked gloss text matches what Menu 1.2 renders today from CVDICT', () => {
  const cvdict = JSON.parse(fs.readFileSync(path.join(root, 'data/cvdict-vi-2024-tones-122523.json'), 'utf8'));
  const index = hsk.buildDictionaryIndex(cvdict);
  const baked = hsk.buildGlossMap(gloss);
  let compared = 0;
  for (const record of hskData.records) {
    const row = hsk.findExactGloss(record, index);
    const fromBaked = hsk.glossFor(record, null, baked);
    if (!row) {
      assert.equal(fromBaked.vi, '', 'unresolved records must stay unresolved: ' + record.word);
      continue;
    }
    assert.equal(fromBaked.vi, String(row[3]), 'gloss drift for ' + record.word);
    assert.equal(fromBaked.source, 'gloss');
    compared += 1;
  }
  assert.equal(compared, 10980);
});

test('glossFor resolves without any CVDICT rows present', () => {
  const baked = hsk.buildGlossMap(gloss);
  const empty = hsk.buildDictionaryIndex([]);
  const byWord = word => hskData.records.find(record => record.word === word);
  for (const [word, expected] of [['爱', 'yêu'], ['大学', 'trường đại học'], ['后', 'sau đó']]) {
    const resolved = hsk.glossFor(byWord(word), empty, baked);
    assert.equal(resolved.source, 'gloss', word + ' must come from the baked file');
    assert.ok(resolved.vi.includes(expected), word + ' should gloss to ' + expected + ', got ' + resolved.vi);
  }
  // Unresolved rows report their baked status instead of pretending to have a meaning.
  const unresolved = gloss.records.find(entry => entry.status === 'needs_review');
  const record = hskData.records.find(item => String(item.id) === unresolved.id);
  assert.equal(hsk.glossFor(record, empty, baked).status, 'needs_review');
});

test('searching by Vietnamese meaning works with an empty CVDICT index', () => {
  const baked = hsk.buildGlossMap(gloss);
  const records = hskData.records.filter(record => ['一级', '二级'].includes(hsk.primaryLevel(record.levelName)));
  const hits = hsk.filterRecords(records, '一级', 'trường đại học', hsk.buildDictionaryIndex([]), baked);
  assert.ok(hits.length > 0, 'a Vietnamese meaning query must still match through the baked gloss map');
  assert.ok(hits.some(record => record.word === '大学'));
  assert.ok(hits.every(record => hsk.primaryLevel(record.levelName) === '一级'), 'the level filter still applies');
});

function sandbox(fetchImpl) {
  const runtime = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');
  const createEl = tag => ({
    tagName: String(tag || 'div').toUpperCase(), className: '', textContent: '', title: '', value: '', disabled: false,
    hidden: false, dataset: {}, style: {}, attributes: {}, children: [], listeners: {},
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
  const levelBtn = createEl('button');
  levelBtn.dataset.hskLevel = '一级';
  elements['hsk-vocabulary-browser'].querySelectorAll = sel => {
    if (sel === '[data-hsk-level]') return [levelBtn];
    if (sel === '[data-hsk-prev]') return [elements['hsk-prev-page-top'], elements['hsk-prev-page']];
    if (sel === '[data-hsk-next]') return [elements['hsk-next-page-top'], elements['hsk-next-page']];
    return [];
  };
  const docMock = { getElementById: id => elements[id] || null, querySelectorAll: () => [], createElement: t => createEl(t) };
  const box = {
    window: null, document: docMock,
    // Menu 1.1 is gone: no CVDICT rows, no dictionary global.
    dictionary: [],
    localStorage: { setItem() {}, getItem() { return null; } },
    fetch: fetchImpl,
    Event: function (n) { this.type = n; },
    CustomEvent: function (n, o) { this.type = n; this.detail = o && o.detail; },
    dispatchEvent() {}, setTimeout, console
  };
  box.window = box;
  vm.runInNewContext(runtime, box, { filename: 'hsk-dictionary.js' });
  return { elements, levelBtn, box };
}

test('Menu 1.2 renders Vietnamese meanings with no CVDICT rows loaded', async () => {
  const sample = hskData.records.map(record => ({ ...record }));
  const sampleGloss = gloss.records.map(entry => ({ ...entry }));
  const h = sandbox(async url => {
    if (String(url).includes('hsk-3.0-vi-gloss')) return { ok: true, status: 200, json: async () => ({ records: sampleGloss }) };
    return { ok: true, status: 200, json: async () => ({ records: sample }) };
  });
  h.elements['hsk-search'].value = '';
  h.levelBtn.listeners.click[0]();
  await new Promise(r => setTimeout(r, 40));
  const cards = h.elements['hsk-vocabulary-list'].children;
  assert.equal(cards.length, 10);
  cards.forEach((card, index) => {
    const meaning = card.children[1].children[2];
    assert.equal(meaning.textContent, sampleGloss[index].vi, 'card ' + index + ' must show the baked Vietnamese gloss');
    assert.notEqual(meaning.textContent, 'Chưa khớp nghĩa');
    assert.equal(card.children[1].children[1].textContent, sample[index].pinyin, 'Pinyin comes from the HSK snapshot itself');
  });
  assert.equal(h.elements['hsk-status'].hidden, true, 'no error banner when CVDICT is absent');
});

test('Menu 1.2 still loads when the gloss file cannot be fetched', async () => {
  const sample = hskData.records.map(record => ({ ...record }));
  const h = sandbox(async url => {
    if (String(url).includes('hsk-3.0-vi-gloss')) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ records: sample }) };
  });
  h.levelBtn.listeners.click[0]();
  await new Promise(r => setTimeout(r, 40));
  const cards = h.elements['hsk-vocabulary-list'].children;
  assert.equal(cards.length, 10, 'the word list still renders without the gloss file');
  assert.equal(cards[0].children[1].children[2].textContent, 'Chưa khớp nghĩa', 'the empty state is explicit, never invented');
  assert.equal(h.elements['hsk-status'].hidden, true);
});

test('the gloss dataset is shipped and precached like the other Menu 1.2 data files', () => {
  assert.ok(fs.existsSync(path.join(root, 'data/hsk-3.0-vi-gloss-20270101.json')));
  assert.ok(hsk.GLOSS_URL.includes('data/hsk-3.0-vi-gloss-20270101.json'));
  assert.ok(serviceWorker.includes('hsk-3.0-vi-gloss-20270101.json'), 'the service worker must cache the gloss file');
  assert.ok(html.includes(`src="./hsk-dictionary.js?v=hsk-v10-writing-modal-20270102f"`));
  // The Pages job copies an explicit allow-list; a missing entry ships a 404 and silently
  // sends Menu 1.2 back to CVDICT.
  assert.match(deployWorkflow, /cp data\/hsk-3\.0-vi-gloss-20270101\.json site\/data\//);
  assert.match(deployWorkflow, /test -f site\/data\/hsk-3\.0-vi-gloss-20270101\.json/);
});
