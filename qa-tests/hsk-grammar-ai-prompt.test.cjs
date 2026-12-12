'use strict';

// Menu 1 data-quality closure (Phan 3): bat prompt THAT do hsk-grammar-browser.js
// tao ra bang cach nap chinh file ung dung vao VM, kich hoat nut "Hoi AI ve cach
// dung" cua ID 521 va ID 474, va chan doi so truyen vao BVTAiChat.ask().
// KHONG sao chep/viet lai ham tao prompt trong file nay.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
const recordOf = (id) => viData.records.find((r) => r.id === id);

class FakeClassList {
  constructor() { this.set = new Set(); }
  toggle(name, force) {
    if (force === undefined) { this.set.has(name) ? this.set.delete(name) : this.set.add(name); }
    else if (force) this.set.add(name); else this.set.delete(name);
  }
  contains(name) { return this.set.has(name); }
  add(name) { this.set.add(name); }
  remove(name) { this.set.delete(name); }
}

class FakeElement {
  constructor(id) {
    this.id = id || ''; this.value = ''; this.name = '';
    this._html = ''; this.textContent = '';
    this.hidden = false; this.disabled = false;
    this.dataset = {}; this.classList = new FakeClassList();
    this.listeners = {}; this.attrs = {};
  }
  set innerHTML(v) { this._html = v; }
  get innerHTML() { return this._html; }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; }
  focus() {}
  scrollIntoView() {}
  closest() { return null; }
}

async function loadBrowser() {
  const elements = new Map();
  const make = (id) => { const el = new FakeElement(id); elements.set(id, el); return el; };
  for (const id of [
    'hsk-grammar-results', 'hsk-grammar-status', 'hsk-grammar-count', 'hsk-grammar-page',
    'hsk-grammar-search', 'hsk-grammar-category', 'hsk-grammar-structure',
    'hsk-grammar-structure-search', 'hsk-grammar-structure-list',
    'hsk-grammar-structure-clear', 'hsk-grammar-scope', 'hsk-grammar-levels',
    'hsk-grammar-reset', 'hsk-grammar-change-search'
  ]) make(id);

  const draft = { value: 'ban nhap nguoi dung dang nhap do' };
  const askCalls = [];
  const root = new FakeElement('hsk-grammar-browser');
  root.querySelector = (selector) => elements.get(String(selector).replace(/^#/, '')) || null;
  const documentMock = {
    getElementById(id) { return id === 'hsk-grammar-browser' ? root : (elements.get(id) || null); },
    activeElement: null
  };
  const sandbox = {
    window: null,
    document: documentMock,
    fetch: async (url) => {
      assert.match(String(url), /menu1-grammar-593-vi\.json/);
      return { ok: true, status: 200, json: async () => viData };
    },
    Response, Request, Headers, URL, console,
    BVTAiChat: {
      ask(prompt) { askCalls.push(prompt); return Promise.resolve(true); },
      open() { throw new Error('open() khong duoc dung khi ask() ton tai'); }
    }
  };
  sandbox.window = sandbox;
  sandbox.draft = draft;
  vm.runInNewContext(browserJs, sandbox, { filename: 'hsk-grammar-browser.js' });
  const api = sandbox.BVTHskGrammarBrowser;
  assert.ok(api, 'module that phai phoi BVTHskGrammarBrowser');
  for (let attempt = 0; attempt < 40 && api.getRecordCount() !== 593; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.equal(api.getRecordCount(), 593);

  function clickAskAi(id) {
    const before = askCalls.length;
    const button = new FakeElement('');
    button.setAttribute('data-grammar-ask', String(id));
    button.closest = (selector) => (selector === '[data-grammar-ask]' ? button : null);
    const clickListeners = root.listeners.click || [];
    assert.ok(clickListeners.length >= 1, 'root phai co click handler that');
    for (const fn of clickListeners) fn({ target: button });
    return askCalls.length - before;
  }
  return { api, askCalls, clickAskAi, draft };
}


test('ID 521: prompt that do ma that tao qua nut Hoi AI, dung cau truc/cap/vi du', async () => {
  const { askCalls, clickAskAi, draft } = await loadBrowser();
  const record = recordOf(521);
  assert.ok(record, 'ID 521 ton tai trong du lieu that');
  const sent = clickAskAi(521);
  assert.equal(sent, 1, 'moi lan click chi gui dung 1 prompt');
  assert.equal(askCalls.length, 1);
  const prompt = askCalls[0];
  assert.ok(typeof prompt === 'string' && prompt.length > 0, 'prompt khong rong');
  assert.ok(prompt.length <= 4000, 'prompt ID 521 dai ' + prompt.length + ' vuot 4000');
  assert.ok(prompt.includes(String(record.grammar)), 'prompt chua ten cau truc that cua ID 521');
  assert.ok(prompt.includes(String(record.grammarPinyin)), 'prompt chua Pinyin cau truc that');
  assert.ok(prompt.includes(String(record.grammarVi)), 'prompt chua giai thich tieng Viet that');
  assert.ok(prompt.includes('HSK ' + String(record.level).replace('-', '–')), 'prompt chua dung cap HSK cua ID 521');
  for (const ex of record.examples.slice(0, 5)) {
    assert.ok(prompt.includes(ex.zh), 'prompt chua dung vi du goc: ' + ex.zh.slice(0, 30));
  }
  if (record.examples[5]) assert.ok(!prompt.includes(record.examples[5].zh), 'prompt khong chua vi du thu 6');
  assert.equal(draft.value, 'ban nhap nguoi dung dang nhap do', 'ban nhap khong bi thay doi');
});

test('ID 474: prompt that qua click, dung cau truc/cap, vi du 1-5 khop du lieu goc', async () => {
  const { askCalls, clickAskAi, draft } = await loadBrowser();
  const record = recordOf(474);
  assert.ok(record, 'ID 474 ton tai trong du lieu that');
  assert.ok(record.examples.length > 5, 'ID 474 co nhieu hon 5 vi du trong du lieu that');
  const sent = clickAskAi(474);
  assert.equal(sent, 1, 'moi lan click chi gui dung 1 prompt');
  assert.equal(askCalls.length, 1);
  const prompt = askCalls[0];
  assert.ok(typeof prompt === 'string' && prompt.length > 0, 'prompt khong rong');
  assert.ok(prompt.length <= 4000, 'prompt ID 474 dai ' + prompt.length + ' vuot 4000');
  assert.ok(prompt.includes(String(record.grammar)), 'prompt chua ten cau truc that cua ID 474');
  assert.ok(prompt.includes(String(record.grammarPinyin)), 'prompt chua Pinyin cau truc that');
  assert.ok(prompt.includes(String(record.grammarVi)), 'prompt chua giai thich tieng Viet that');
  assert.ok(prompt.includes('HSK ' + String(record.level).replace('-', '–')), 'prompt chua dung cap HSK cua ID 474');
  for (const ex of record.examples.slice(0, 5)) {
    assert.ok(prompt.includes(ex.zh), 'prompt chua dung vi du goc: ' + ex.zh.slice(0, 30));
  }
  assert.ok(!prompt.includes(record.examples[5].zh), 'prompt khong chua vi du thu 6');
  assert.equal(draft.value, 'ban nhap nguoi dung dang nhap do', 'ban nhap khong bi thay doi');
});

test('Khong gui nham ID: prompt cua moi ID chi chua noi dung cua chinh ID do', async () => {
  const { askCalls, clickAskAi } = await loadBrowser();
  const r521 = recordOf(521);
  const r474 = recordOf(474);
  clickAskAi(521);
  clickAskAi(474);
  assert.equal(askCalls.length, 2, 'hai lan click gui dung hai prompt');
  const [p521, p474] = askCalls;
  assert.ok(p521.includes(String(r521.grammar)) && !p521.includes(String(r474.grammar)), 'prompt ID 521 khong chua cau truc ID 474');
  assert.ok(p474.includes(String(r474.grammar)) && !p474.includes(String(r521.grammar)), 'prompt ID 474 khong chua cau truc ID 521');
  assert.ok(p521 !== p474, 'hai prompt khac nhau');
});

test('File test nay khong chua ban sao logic tao prompt', () => {
  const selfText = fs.readFileSync(__filename, 'utf8');
  const forbidden = ['function ' + 'build' + 'AiPrompt'];
  assert.ok(!forbidden.some((s) => selfText.includes(s)), 'khong duoc dinh nghia lai ham tao prompt');
  assert.ok(browserJs.includes('function ' + 'build' + 'AiPrompt(record)'), 'ma that co ham tao prompt de doi chieu');
});
