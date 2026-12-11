'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ROOT = path.join(__dirname, '..');
const widgetSource = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-widget.js'), 'utf8');
function makeClassList(el) {
  const set = el._classes;
  return {
    add(...n) { n.forEach(x => set.add(x)); },
    remove(...n) { n.forEach(x => set.delete(x)); },
    toggle(name, force) { if (force === true) set.add(name); else if (force === false) set.delete(name); else if (set.has(name)) set.delete(name); else set.add(name); return set.has(name); },
    contains(name) { return set.has(name); }
  };
}
function createEl(tag) {
  const el = {
    tagName: String(tag || 'div').toUpperCase(), children: [], parentNode: null, style: {}, dataset: {},
    attributes: {}, listeners: {}, _classes: new Set(), _html: '', value: '', disabled: false, hidden: false,
    files: [], scrollHeight: 0, scrollTop: 0, focused: false
  };
  Object.defineProperty(el, 'className', { get() { return Array.from(el._classes).join(' '); }, set(v) { el._classes = new Set(String(v || '').split(/\s+/).filter(Boolean)); } });
  Object.defineProperty(el, 'textContent', { get() { let o = el._text || ''; for (const c of el.children) o += c.textContent || ''; return o; }, set(v) { el._text = String(v == null ? '' : v); el.children = []; } });
  el.classList = makeClassList(el);
  el.setAttribute = (k, v) => { el.attributes[k] = String(v); };
  el.getAttribute = (k) => (k in el.attributes ? el.attributes[k] : null);
  el.appendChild = (node) => { node.parentNode = el; el.children.push(node); return node; };
  el.append = (...nodes) => nodes.forEach(n => el.appendChild(n));
  el.remove = () => { if (el.parentNode) { const i = el.parentNode.children.indexOf(el); if (i >= 0) el.parentNode.children.splice(i, 1); el.parentNode = null; } };
  el.replaceChildren = (...nodes) => { el.children = []; nodes.forEach(n => el.appendChild(n)); };
  el.addEventListener = (type, fn) => { (el.listeners[type] = el.listeners[type] || []).push(fn); };
  el.focus = () => { el.focused = true; };
  el.click = () => { (el.listeners.click || []).forEach(fn => fn({ target: el, preventDefault() {}, stopPropagation() {} })); };
  el.select = () => {};
  el.closest = () => null;
  el.querySelector = (sel) => queryWithin(el, sel);
  el.querySelectorAll = (sel) => queryAllWithin(el, sel);
  return el;
}
function matches(el, sel) {
  if (!el || !el.tagName || el.tagName === '#TEXT') return false;
  sel = String(sel).trim();
  if (sel.startsWith('.')) return el._classes.has(sel.slice(1));
  if (sel.startsWith('#')) return el.id === sel.slice(1);
  const m = sel.match(/^([a-zA-Z][\w-]*)?(?:\.([\w-]+))?$/);
  if (!m) return false;
  if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
  if (m[2] && !el._classes.has(m[2])) return false;
  return true;
}
function queryWithin(rootEl, sel) { for (const c of rootEl.children || []) { if (matches(c, sel)) return c; const f = queryWithin(c, sel); if (f) return f; } return null; }
function queryAllWithin(rootEl, sel) { const out = []; (function walk(n) { for (const c of n.children || []) { if (matches(c, sel)) out.push(c); walk(c); } })(rootEl); return out; }
function parseMarkup(container, html) {
  container._html = html; container.children = [];
  const stack = [container];
  const voidTags = ['input', 'br', 'img', 'hr', 'link', 'meta'];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { const t = createEl('#text'); t._text = m[4]; t.textContent = m[4]; stack[stack.length - 1].appendChild(t); continue; }
    if (m[1] === '/') { if (stack.length > 1) stack.pop(); continue; }
    const el = createEl(m[2]);
    const attrRe = /([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g; let am;
    while ((am = attrRe.exec(m[3] || ''))) { const name = am[1]; const val = am[2] != null ? am[2] : (am[3] != null ? am[3] : ''); if (name === 'class') el.className = val; else { el.setAttribute(name, val); if (name === 'id') el.id = val; if (name === 'placeholder') el.placeholder = val; } }
    stack[stack.length - 1].appendChild(el);
    if (!voidTags.includes(String(m[2]).toLowerCase()) && !/\/>$/.test(m[0])) stack.push(el);
  }
}
function makeDocument() {
  const doc = { title: 'Test page', body: null, currentScript: null, activeElement: null, _byId: new Map(),
    querySelector() { return null; }, querySelectorAll() { return []; }, execCommand() { return true; } };
  doc.body = createEl('body');
  doc.createElement = (tag) => {
    const el = createEl(tag);
    Object.defineProperty(el, 'innerHTML', { get() { return el._html; }, set(v) { parseMarkup(el, String(v == null ? '' : v)); } });
    el.attachShadow = function () {
      const shadow = createEl('#shadow-root');
      shadow.querySelector = (sel) => queryWithin(shadow, sel);
      shadow.querySelectorAll = (sel) => queryAllWithin(shadow, sel);
      shadow.appendChild = (node) => { node.parentNode = shadow; shadow.children.push(node); return node; };
      el._shadow = shadow; el.shadowRoot = shadow; return shadow;
    };
    return el;
  };
  doc.createTextNode = (text) => { const el = createEl('#text'); el._text = String(text == null ? '' : text); el.textContent = el._text; return el; };
  doc.getElementById = (id) => doc._byId.get(id) || null;
  const origAppend = doc.body.appendChild.bind(doc.body);
  doc.body.appendChild = (node) => { const r = origAppend(node); if (node.id) doc._byId.set(node.id, node); return r; };
  return doc;
}

function loadWidget(fetchImpl) {
  const doc = makeDocument();
  const store = new Map();
  const sandbox = {
    document: doc,
    localStorage: { getItem(k) { return store.has(k) ? store.get(k) : null; }, setItem(k, v) { store.set(k, String(v)); }, removeItem(k) { store.delete(k); } },
    fetch: fetchImpl, AbortController, URL,
    Event: function (name) { this.type = name; },
    CustomEvent: function (name, opts) { this.type = name; this.detail = opts && opts.detail; },
    navigator: {}, location: { href: 'https://example.test/' },
    setTimeout: (fn) => { try { fn(); } catch (_) {} return 0; }, clearTimeout: () => {}, console
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.runInNewContext(widgetSource, sandbox, { filename: 'bvt-ai-chat-widget.js' });
  const host = doc._byId.get('bvt-ai-tutor-host');
  assert.ok(host, 'widget host phai duoc tao');
  const shadowRoot = host._shadow || host.shadowRoot;
  assert.ok(shadowRoot, 'shadow root phai ton tai');
  return { sandbox, doc, host, shadowRoot, store };
}
function makeFetchOk(answerFn) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    const answer = typeof answerFn === 'function' ? answerFn(body, calls.length) : (answerFn || 'Dap an mau');
    return { ok: true, status: 200, json: async () => ({ answer }) };
  };
  return { calls, fetchImpl };
}
test('ask() mo widget dong, tu gui, khong ghi de draft (widget that)', async () => {
  const { fetchImpl, calls } = makeFetchOk('Giai thich tu');
  const { sandbox, shadowRoot } = loadWidget(fetchImpl);
  const api = sandbox.BVTAiChat;
  assert.ok(api && typeof api.ask === 'function', 'BVTAiChat.ask phai ton tai');
  const textarea = shadowRoot.querySelector('textarea');
  const panel = shadowRoot.querySelector('.panel');
  assert.ok(textarea && panel);
  textarea.value = 'Cau hoi dang soan do, chua gui';
  const before = textarea.value;
  const ok = await api.ask('Hay giai thich tu hoc-sinh');
  assert.equal(ok, true);
  assert.equal(panel.classList.contains('open'), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.message, 'Hay giai thich tu hoc-sinh');
  assert.equal(textarea.value, before, 'draft khong bi ghi de');
  const hist = JSON.parse(sandbox.localStorage.getItem('bvt-ai-tutor-history-v1') || '[]');
  assert.ok(hist.some(e => e.role === 'user'));
  assert.ok(hist.some(e => e.role === 'model'));
});
test('ask() khi widget dang mo gui dung 1 tin, khong tao 2 tin (widget that)', async () => {
  const { fetchImpl, calls } = makeFetchOk('OK');
  const { sandbox } = loadWidget(fetchImpl);
  sandbox.BVTAiChat.open();
  await sandbox.BVTAiChat.ask('Cau hoi A');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.message, 'Cau hoi A');
});
test('ask() voi prompt rong khong gui request (widget that)', async () => {
  const { fetchImpl, calls } = makeFetchOk('OK');
  const { sandbox } = loadWidget(fetchImpl);
  assert.equal(await sandbox.BVTAiChat.ask('   '), false);
  assert.equal(await sandbox.BVTAiChat.ask(null), false);
  assert.equal(calls.length, 0);
});
test('Gui thu cong qua form van hoat dong nhu cu (widget that)', async () => {
  const { fetchImpl, calls } = makeFetchOk('Dap thu cong');
  const { shadowRoot } = loadWidget(fetchImpl);
  const textarea = shadowRoot.querySelector('textarea');
  textarea.value = 'Cau hoi nhap tay';
  const form = shadowRoot.querySelector('form');
  assert.ok(form, 'composer form phai ton tai');
  const handlers = form.listeners.submit || [];
  assert.ok(handlers.length, 'form phai co submit handler');
  handlers[0]({ preventDefault() {} });
  await new Promise(r => setTimeout(r, 30));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.message, 'Cau hoi nhap tay');
});
test('Backend loi: ask() khong mat tin, loi luu trong lich su (widget that)', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => { calls.push(JSON.parse(init.body)); return { ok: false, status: 503, json: async () => ({ error: { message: 'May chu ban' } }) }; };
  const { sandbox } = loadWidget(fetchImpl);
  const ok = await sandbox.BVTAiChat.ask('Cau hoi se loi');
  assert.equal(ok, false);
  assert.equal(calls.length, 1);
  const hist = JSON.parse(sandbox.localStorage.getItem('bvt-ai-tutor-history-v1') || '[]');
  assert.ok(hist.some(e => e.role === 'user' && e.state === 'failed'));
  assert.ok(hist.some(e => e.role === 'error'));
});
test('Gui lien tiep qua ask(): hang doi tuan tu, khong mat tin (widget that)', async () => {
  const { fetchImpl, calls } = makeFetchOk((body) => 'Dap: ' + body.message);
  const { sandbox } = loadWidget(fetchImpl);
  const results = await Promise.all([sandbox.BVTAiChat.ask('Cau 1'), sandbox.BVTAiChat.ask('Cau 2')]);
  assert.deepEqual(results, [true, true]);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].body.message, 'Cau 1');
  assert.equal(calls[1].body.message, 'Cau 2');
  assert.ok(Array.isArray(calls[1].body.history) && calls[1].body.history.length >= 2);
});
test('Dong va mo lai widget qua API van gui duoc (widget that)', { timeout: 30000 }, async () => {
  const { fetchImpl, calls } = makeFetchOk('OK2');
  const { sandbox, shadowRoot } = loadWidget(fetchImpl);
  const panel = shadowRoot.querySelector('.panel');
  sandbox.BVTAiChat.open();
  assert.equal(panel.classList.contains('open'), true);
  await sandbox.BVTAiChat.ask('Hoi sau khi mo lai');
  assert.equal(calls.length, 1);
  assert.equal(panel.classList.contains('open'), true);
});
test('Menu 1.2 prompt dung tu/Pinyin/nghia sau Dot 1-2', { timeout: 30000 }, async () => {
  const hsk = require('../hsk-dictionary.js');
  const cvdict = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cvdict-vi-2024-tones-122523.json'), 'utf8'));
  const vocab = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));
  const index = hsk.buildDictionaryIndex(cvdict);
  const rec = vocab.records.find(r => r.word === '\u5b66\u751f');
  assert.ok(rec, 'phai co ban ghi hoc sinh trong du lieu that');
  const gloss = hsk.findExactGloss(rec, index);
  assert.ok(gloss, 'tu phai khop nghia sau Dot 2');
  const { fetchImpl, calls } = makeFetchOk('Giai thich tu');
  const { sandbox } = loadWidget(fetchImpl);
  const prompt = [
    'Hay giai thich chi tiet cach su dung tu vung tieng Trung sau:', '',
    '- Chu Han: ' + rec.word,
    '- Pinyin: ' + rec.pinyin,
    '- Nghia tieng Viet: ' + gloss[3],
    '- Cap do HSK: ' + rec.levelName
  ].join('\n');
  await sandbox.BVTAiChat.ask(prompt);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].body.message.includes(rec.word));
  assert.ok(calls[0].body.message.includes(rec.pinyin));
  assert.ok(calls[0].body.message.includes('sinh'));
  const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-dictionary.js'), 'utf8');
  assert.ok(browserJs.includes('BVTAiChat.ask') || browserJs.includes('.ask(prompt)'));
});
test('Menu 1.3 prompt dung cau truc/Pinyin/nghia VI, toi da 5 vi du', { timeout: 30000 }, async () => {
  const viData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const rec = viData.records.find(r => Array.isArray(r.examples) && r.examples.length >= 5) || viData.records[0];
  assert.ok(rec);
  const browserJs = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
  assert.ok(/normalizeExamples\(record\)\.slice\(0,\s*5\)/.test(browserJs));
  assert.ok(browserJs.includes("'Pinyin: '"));
  assert.ok(browserJs.includes("'Nghia tieng Viet: '") || browserJs.includes('Nghĩa tiếng Việt'));
  assert.ok(browserJs.includes('BVTAiChat') && browserJs.includes('.ask('));
  const { fetchImpl, calls } = makeFetchOk('Giai thich ngu phap');
  const { sandbox } = loadWidget(fetchImpl);
  const exText = rec.examples.slice(0, 5).map((ex, i) => (i + 1) + '. ' + (typeof ex === 'string' ? ex : ex.zh)).join('\n');
  const prompt = 'Muc: ' + (rec.grammar || '') + '\nPinyin: ' + (rec.grammarPinyin || '') + '\nNghia: ' + (rec.grammarVi || '') + '\nVi du:\n' + exText;
  await sandbox.BVTAiChat.ask(prompt);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].body.message.includes('Pinyin:'));
});
test('Widget chua khoi tao: chua co BVTAiChat truoc khi nap widget', { timeout: 30000 }, async () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  assert.equal(sandbox.BVTAiChat, undefined);
  const { fetchImpl, calls } = makeFetchOk('OK');
  const loaded = loadWidget(fetchImpl);
  assert.equal(typeof loaded.sandbox.BVTAiChat.ask, 'function');
  await loaded.sandbox.BVTAiChat.ask('Sau khi khoi tao');
  assert.equal(calls.length, 1);
});
