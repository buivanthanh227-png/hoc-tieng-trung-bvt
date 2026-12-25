'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const course = JSON.parse(read('data/hsk7-9-course-lessons.json'));
const hsk1 = JSON.parse(read('data/hsk1-course-lessons.json'));

function fakeElement(registry = {}) {
  const classes = new Set();
  const element = {
    tagName: 'DIV',
    dataset: {},
    style: {},
    hidden: false,
    textContent: '',
    innerHTML: '',
    children: [],
    classList: {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      toggle: (name, force) => (force ? classes.add(name) : classes.delete(name)),
      contains: name => classes.has(name),
    },
    append(child) { this.children.push(child); },
    insertBefore(child) { this.children.unshift(child); },
    setAttribute() {},
    addEventListener() {},
    removeEventListener() {},
    scrollIntoView() {},
    contains() { return true; },
    closest() { return null; },
    querySelector(selector) { return registry[selector] || null; },
    querySelectorAll() { return []; },
  };
  return element;
}

function clickTarget(dataset, closest = {}) {
  const node = fakeElement();
  node.dataset = dataset;
  node.closest = selector => (selector in closest ? closest[selector] : null);
  return node;
}

async function bootRuntime() {
  const levelBox = fakeElement();
  levelBox.hidden = false;
  const list = fakeElement();
  list.hidden = true;
  const lesson = fakeElement();
  lesson.hidden = true;
  const registry = { '#course-levels': levelBox, '#course-lessons': list, '#course-lesson': lesson };
  const column = fakeElement();
  const main = fakeElement();
  const head = fakeElement();
  const footer = fakeElement();
  const listeners = [];
  const document = {
    readyState: 'complete',
    head,
    createElement: () => fakeElement(registry),
    querySelector(selector) {
      if (selector === '#main-tabs .menu-col-right') return column;
      if (selector === 'main') return main;
      return null;
    },
    querySelectorAll: () => [],
    getElementById: id => (id === 'app-footer-meta' ? footer : null),
  };
  const window = {
    addEventListener(type, handler) { if (type === 'click') listeners.push(handler); },
  };
  const fetch = async url => {
    const file = String(url).split('?')[0].replace(/^\.\//, '');
    return { ok: true, status: 200, json: async () => JSON.parse(read(file)) };
  };
  const context = vm.createContext({ window, document, fetch, console, setTimeout, requestAnimationFrame: fn => fn() });
  vm.runInContext(script, context);
  const click = target => {
    const event = {
      target: typeof target.closest === 'function' ? target : clickTarget(target.dataset || {}, target.closest || {}),
      stopPropagation() {},
      stopImmediatePropagation() {},
    };
    for (const handler of listeners) handler(event);
  };
  const settle = async (check, label) => {
    for (let i = 0; i < 60; i += 1) {
      if (check()) return;
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    throw new Error('timeout waiting for ' + label);
  };
  return { window, list, lesson, click, settle };
}

async function openLesson(ui, level, number) {
  ui.click({ dataset: { level: String(level) }, closest: { '#course-levels [data-level]': { dataset: { level: String(level) } } } });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="' + number + '"'), 'lesson list for HSK ' + level);
  ui.click({ dataset: { openLesson: String(number) }, closest: { '[data-open-lesson]': { dataset: { openLesson: String(number) } } } });
  await ui.settle(() => ui.lesson.innerHTML.includes('ĐIỂM NGÔN NGỮ VÀ CẤU TRÚC'), 'lesson ' + number);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

test('Menu 18 renders every grammar example, not only the first', async () => {
  const ui = await bootRuntime();
  const target = course.lessons.find(lesson => lesson.n === 31);
  await openLesson(ui, 9, 31);
  for (const item of target.grammar) {
    for (const example of item.examples) {
      const grammarStart = ui.lesson.innerHTML.indexOf('data-course-part="4"');
      const grammarEnd = ui.lesson.innerHTML.indexOf('data-course-part="5"', grammarStart);
      const grammarHtml = ui.lesson.innerHTML.slice(grammarStart, grammarEnd);
      assert.ok(grammarHtml.includes('course-study-line'), 'grammar examples should use compact inline rows');
      assert.ok(!grammarHtml.includes('data-speak='), 'individual grammar example audio buttons should be removed');
      assert.ok(ui.lesson.innerHTML.includes(escapeHtml(example.zh)), 'grammar ' + item.id + ' example text missing');
      assert.ok(ui.lesson.innerHTML.includes(escapeHtml(example.vi)), 'grammar ' + item.id + ' Vietnamese example missing');
    }
  }
});

test('Menu 18 shows grammar usage and common-error notes when present', async () => {
  const ui = await bootRuntime();
  const target = course.lessons.find(lesson => lesson.n === 31);
  await openLesson(ui, 9, 31);
  for (const item of target.grammar) {
    assert.ok(item.usage, 'fixture grammar ' + item.id + ' should carry usage');
    assert.ok(item.error, 'fixture grammar ' + item.id + ' should carry error');
    assert.ok(ui.lesson.innerHTML.includes('Cách dùng:'), 'usage label missing');
    assert.ok(ui.lesson.innerHTML.includes(escapeHtml(item.usage)), 'usage text missing for ' + item.id);
    assert.ok(ui.lesson.innerHTML.includes('Lỗi thường gặp:'), 'error label missing');
    assert.ok(ui.lesson.innerHTML.includes(escapeHtml(item.error)), 'error text missing for ' + item.id);
  }
  assert.equal((ui.lesson.innerHTML.match(/class="course-grammar-usage"/g) || []).length, target.grammar.length);
  assert.equal((ui.lesson.innerHTML.match(/class="course-grammar-error"/g) || []).length, target.grammar.length);
});

test('Menu 18 grammar audio includes every example of the lesson', async () => {
  const ui = await bootRuntime();
  const target = course.lessons.find(lesson => lesson.n === 31);
  await openLesson(ui, 9, 31);
  assert.ok(ui.lesson.innerHTML.includes('data-course-play-text="' + escapeHtml(target.grammar[0].zh)), 'grammar play-all button misses its first example');
  for (const item of target.grammar) {
    const extra = item.examples.filter(example => example.zh !== item.zh);
    if (!extra.length) continue;
    const text = [item.zh, ...extra.map(example => example.zh)].join('。');
    assert.ok(ui.lesson.innerHTML.includes(escapeHtml(text)), 'grammar audio text misses examples for ' + item.id);
  }
});

test('HSK 1 grammar keeps its schema and renders no empty usage or error blocks', async () => {
  const ui = await bootRuntime();
  await openLesson(ui, 1, 1);
  const target = hsk1.lessons[0];
  for (const item of target.grammar) {
    assert.ok(ui.lesson.innerHTML.includes(escapeHtml(item.zh)), 'HSK 1 grammar example missing');
    assert.ok(ui.lesson.innerHTML.includes(escapeHtml(item.vi)), 'HSK 1 grammar translation missing');
  }
  assert.ok(!ui.lesson.innerHTML.includes('class="course-grammar-usage"'), 'HSK 1 must not render an empty usage block');
  assert.ok(!ui.lesson.innerHTML.includes('class="course-grammar-error"'), 'HSK 1 must not render an empty error block');
});

test('Grammar rendering keeps a guarded implementation without schema changes', () => {
  assert.ok(script.includes('function grammarExamples(g)'));
  assert.ok(script.includes('function grammarAudioText(g)'));
  assert.ok(script.includes("(g.usage?'<p class=\"course-grammar-usage\">"));
  assert.ok(script.includes("(g.error?'<p class=\"course-grammar-error\">"));
  for (const lesson of course.lessons) {
    for (const item of lesson.grammar) {
      assert.ok(Array.isArray(item.examples) && item.examples.length >= 1, 'grammar ' + item.id + ' example schema');
      assert.equal(item.zh, item.examples[0].zh, 'grammar ' + item.id + ' first example stays the lead example');
    }
  }
});


test('Menu 18 pronunciation, grammar and dialogue sections use compact rows without per-line audio buttons', async () => {
  const ui = await bootRuntime();
  await openLesson(ui, 2, 1);
  const html = ui.lesson.innerHTML;
  const section = n => {
    const start = html.indexOf('data-course-part="' + n + '"');
    const next = html.indexOf('data-course-part="' + (n + 1) + '"', start);
    return html.slice(start, next < 0 ? html.length : next);
  };
  assert.ok(script.includes("([3,4,5].includes(n)?' course-compact-study':''"), 'parts 3–5 should receive the compact section class');
  for (const n of [3, 4, 5]) {
    assert.ok(section(n).includes('course-study-line'), 'part ' + n + ' should group Hanzi, Pinyin and meaning');
    assert.ok(!section(n).includes('data-speak='), 'part ' + n + ' should not show per-item audio buttons');
  }
  assert.ok(section(3).includes('data-course-play-text='), 'pronunciation section keeps its play-all control');
  assert.ok(section(5).includes('data-course-play-text='), 'each dialogue keeps its play-whole-text control');
});