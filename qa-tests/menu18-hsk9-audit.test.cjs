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
const grammar = JSON.parse(read('data/menu1-grammar-593-vi.json'));
const extra = JSON.parse(read('content/hsk7-9/extra-vocabulary.json'));
const hsk9 = course.lessons.filter(lesson => lesson.n >= 31);

const CJK = /[\u4e00-\u9fff]/;
const TONE_MARK = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;

test('HSK 9 keeps fifteen lessons with the audited content totals', () => {
  assert.equal(hsk9.length, 15);
  assert.deepEqual(hsk9.map(l => l.n), Array.from({ length: 15 }, (_, i) => 31 + i));
  assert.equal(hsk9.reduce((n, l) => n + l.words.length, 0), 1865);
  assert.equal(hsk9.reduce((n, l) => n + l.grammar.length, 0), 39);
  assert.equal(hsk9.reduce((n, l) => n + l.dialogues.length, 0), 45);
  assert.equal(hsk9.reduce((n, l) => n + l.grammar.reduce((m, g) => m + g.examples.length, 0), 0), 79);
  assert.equal(hsk9.reduce((n, l) => n + l.dialogues.reduce((m, d) => m + d.lines.length, 0), 0), 315);
});

test('HSK 9 vocabulary fields stay complete and free of dictionary metadata', () => {
  for (const lesson of hsk9) {
    for (const word of lesson.words) {
      assert.equal(word.length, 4, 'lesson ' + lesson.n + ' word shape');
      assert.ok(word[0] && word[1] && word[2] && word[3], 'lesson ' + lesson.n + ' empty word field');
      assert.match(word[1], /^[\u4e00-\u9fff]+$/, 'lesson ' + lesson.n + ' headword must be Hanzi');
      assert.match(word[2], TONE_MARK, 'lesson ' + lesson.n + ' pinyin needs a tone mark: ' + word[1]);
      assert.ok(!CJK.test(word[3]), 'lesson ' + lesson.n + ' Vietnamese gloss contains Hanzi: ' + word[1]);
      assert.ok(!/LT:|\[[a-zA-Z0-9]|\|/.test(word[3]), 'lesson ' + lesson.n + ' gloss keeps dictionary metadata: ' + word[1]);
    }
  }
});

test('HSK 9 quiz and listening answers are spread across all three positions', () => {
  const quiz = { 0: 0, 1: 0, 2: 0 };
  const listening = { 0: 0, 1: 0, 2: 0 };
  for (const lesson of hsk9) {
    assert.equal(lesson.quiz.length, 5);
    for (const question of lesson.quiz) {
      assert.equal(question[1].length, 3);
      assert.ok(Number.isInteger(question[2]) && question[2] >= 0 && question[2] <= 2);
      quiz[question[2]] += 1;
    }
    assert.ok(Number.isInteger(lesson.listening.answer) && lesson.listening.answer >= 0 && lesson.listening.answer <= 2);
    listening[lesson.listening.answer] += 1;
  }
  for (const index of [0, 1, 2]) {
    assert.ok(quiz[index] >= 15, 'quiz answer ' + index + ' is under-used: ' + quiz[index]);
    assert.ok(listening[index] >= 3, 'listening answer ' + index + ' is under-used: ' + listening[index]);
  }
});

test('HSK 9 grammar examples keep corrected pinyin and Vietnamese', () => {
  const records = new Map(grammar.records.map(record => [record.id, record]));
  const ids = hsk9.flatMap(lesson => lesson.grammar.map(item => item.id));
  assert.equal(ids.length, 39);
  const badPinyin = ['zhěduàn', 'jíduǎn', 'yìfán', 'shàngdāng', 'pínjǐ', 'zhīshì', 'yìshì', 'mònǐ', 'yánshén', 'jíjì', 'zérénxīn', 'héngliàng'];
  for (const id of ids) {
    const record = records.get(id);
    assert.ok(record, 'grammar ' + id + ' missing from Menu 1.3 source');
    assert.ok(record.grammarVi.length > 20, 'grammar ' + id + ' needs a Vietnamese explanation');
    for (const example of record.examples) {
      assert.ok(example.zh && example.pinyin && example.vi, 'grammar ' + id + ' example fields');
      assert.ok(!CJK.test(example.vi), 'grammar ' + id + ' Vietnamese example contains Hanzi');
      for (const token of badPinyin) assert.ok(!example.pinyin.includes(token), 'grammar ' + id + ' keeps ' + token);
    }
  }
});

test('HSK 9 reading translations have clean sentence spacing', () => {
  for (const lesson of hsk9) {
    assert.ok(!/[.!?][A-ZÀ-Ỹ]/.test(lesson.reading.vi), 'lesson ' + lesson.n + ' misses a space after a sentence');
    assert.ok(!/\s{2,}/.test(lesson.reading.vi), 'lesson ' + lesson.n + ' has double spaces');
  }
});

test('HSK 9 recall words belong to the lesson vocabulary or its key words', () => {
  for (const lesson of hsk9) {
    const allowed = new Set(lesson.words.map(word => word[1]));
    const source = JSON.parse(read('content/hsk7-9/lessons/lesson-' + lesson.n + '.json'));
    for (const keyWord of source.keyWords || []) allowed.add(keyWord);
    for (const pair of lesson.recall) {
      assert.ok(allowed.has(pair[1]), 'lesson ' + lesson.n + ' recall word outside vocabulary: ' + pair[1]);
    }
  }
});

test('HSK 9 supplemental pinyin spot checks stay corrected', () => {
  const expected = {
    '生物质能': 'shēngwùzhìnéng',
    '平行文本': 'píngxíng wénběn',
    '归档': 'guīdàng',
    '答辩稿': 'dábiàn gǎo',
    '毕业答辩': 'bìyè dábiàn',
    '答辩记录': 'dábiàn jìlù',
  };
  const found = new Map();
  for (const items of Object.values(extra.lessons)) {
    for (const item of items) if (expected[item.word]) found.set(item.word, item.pinyin);
  }
  for (const [word, pinyin] of Object.entries(expected)) {
    assert.equal(found.get(word), pinyin, 'supplemental pinyin for ' + word);
  }
});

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

function clickTarget(dataset, closest = {}, query = {}) {
  const node = fakeElement(query);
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
  const panel = fakeElement({
    '#course-levels': levelBox,
    '#course-lessons': list,
    '#course-lesson': lesson,
  });
  const column = fakeElement();
  const main = fakeElement();
  const head = fakeElement();
  const footer = fakeElement();
  const listeners = [];
  const panelRegistry = { '#course-levels': levelBox, '#course-lessons': list, '#course-lesson': lesson };
  const document = {
    readyState: 'complete',
    head,
    createElement: () => fakeElement(panelRegistry),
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
  return { window, levelBox, list, lesson, footer, click, settle };
}

async function openGroupNine(ui) {
  ui.click({ dataset: { level: '9' }, closest: { '#course-levels [data-level]': { dataset: { level: '9' } } } });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="45"'), 'HSK 9 lesson list');
}

async function openLesson(ui, number) {
  ui.click({ dataset: { openLesson: String(number) }, closest: { '[data-open-lesson]': { dataset: { openLesson: String(number) } } } });
  await ui.settle(() => ui.lesson.innerHTML.includes(course.lessons[number - 1].title) && ui.lesson.innerHTML.includes('course-part-1'), 'lesson ' + number);
}

test('HSK 9 opens all fifteen lessons with fourteen sections and matching vocabulary counts', async () => {
  const ui = await bootRuntime();
  await openGroupNine(ui);
  for (const lesson of hsk9) {
    await openLesson(ui, lesson.n);
    for (let part = 1; part <= 14; part += 1) {
      assert.ok(ui.lesson.innerHTML.includes('course-part-' + part), 'lesson ' + lesson.n + ' part ' + part);
    }
    assert.equal((ui.lesson.innerHTML.match(/class="course-word"/g) || []).length, lesson.words.length, 'lesson ' + lesson.n + ' word cards');
    assert.equal((ui.lesson.innerHTML.match(/data-question=/g) || []).length, 5, 'lesson ' + lesson.n + ' quiz questions');
    assert.equal((ui.lesson.innerHTML.match(/data-listen-answer=/g) || []).length, 3, 'lesson ' + lesson.n + ' listening options');
    assert.ok(ui.lesson.innerHTML.includes(lesson.title), 'lesson ' + lesson.n + ' title');
    assert.ok(ui.lesson.innerHTML.includes(lesson.reading.zh.slice(0, 20)), 'lesson ' + lesson.n + ' reading text');
  }
});

test('HSK 9 quiz, listening, TTS, writing and AI actions work', async () => {
  const ui = await bootRuntime();
  await openGroupNine(ui);
  await openLesson(ui, 31);

  const feedback = fakeElement();
  const answers = [0, 1, 2].map(index => {
    const node = clickTarget({ answer: String(index) });
    return node;
  });
  const question = clickTarget({ question: '0' }, {}, { p: feedback });
  question.querySelectorAll = () => answers;
  for (const answer of answers) {
    answer.closest = selector => (selector === '[data-answer]' ? answer : selector === '[data-question]' ? question : null);
  }
  const correctQuiz = course.lessons[30].quiz[0][2];
  ui.click(answers[correctQuiz]);
  assert.ok(answers[correctQuiz].classList.contains('right'), 'correct quiz answer gets right state');
  assert.match(feedback.innerHTML, /Chính xác/);
  ui.click(answers[(correctQuiz + 1) % 3]);
  assert.ok(answers[(correctQuiz + 1) % 3].classList.contains('wrong'), 'wrong quiz answer gets wrong state');
  assert.match(feedback.innerHTML, /Chưa đúng/);

  const listeningFeedback = fakeElement();
  const listeningButtons = [0, 1, 2].map(index => clickTarget({ listenAnswer: String(index) }));
  const listeningNode = clickTarget({}, {}, { p: listeningFeedback });
  listeningNode.querySelectorAll = () => listeningButtons;
  for (const button of listeningButtons) {
    button.closest = selector => (selector === '[data-listen-answer]' ? button : selector === '[data-listen-question]' ? listeningNode : null);
  }
  const correctListening = course.lessons[30].listening.answer;
  ui.click(listeningButtons[correctListening]);
  assert.ok(listeningButtons[correctListening].classList.contains('right'), 'listening answer feedback');
  assert.match(listeningFeedback.innerHTML, /Chính xác/);

  let spoken = null;
  ui.window.__BVTMenu18Speak = text => { spoken = text; };
  const speakButton = clickTarget({ speak: '饭碗' });
  speakButton.closest = selector => (selector === '[data-speak]' ? speakButton : null);
  ui.click(speakButton);
  assert.equal(spoken, '饭碗', 'TTS receives the word');

  let written = null;
  ui.window.__BVTMenu18OpenWriting = word => { written = word; };
  const writeButton = clickTarget({ writeWord: '饭碗' });
  writeButton.closest = selector => (selector === '[data-write-word]' ? writeButton : null);
  ui.click(writeButton);
  assert.equal(written, '饭碗', 'writing tool opens the word');

  let prompt = null;
  ui.window.BVTAiChat = { ask: value => { prompt = value; } };
  const article = clickTarget({ hskId: '6493' });
  const askButton = clickTarget({});
  askButton.closest = selector => {
    if (selector === '[data-course-ask-ai]') return askButton;
    if (selector === '.course-word') return article;
    return null;
  };
  ui.click(askButton);
  assert.ok(prompt, 'AI prompt is sent');
  assert.match(prompt, /饭碗/);
  assert.match(prompt, /fànwǎn/);
  assert.match(prompt, /HSK 7–9 · C3/);
  assert.match(prompt, /Bài học: 31/);
});

test('HSK 9 navigation stays inside lessons 31-45', async () => {
  const ui = await bootRuntime();
  await openGroupNine(ui);
  await openLesson(ui, 45);
  assert.ok(ui.lesson.innerHTML.includes('Đã hết bài'), 'lesson 45 disables next');
  ui.click({ dataset: {}, closest: { '[data-next-lesson]': {} } });
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.ok(ui.lesson.innerHTML.includes('C3 · Bài 15/15'), 'next cannot leave the group');

  await openLesson(ui, 31);
  ui.click({ dataset: {}, closest: { '[data-prev-lesson]': {} } });
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.ok(ui.lesson.innerHTML.includes('C3 · Bài 1/15'), 'previous cannot leave the group');
  ui.click({ dataset: {}, closest: { '[data-next-lesson]': {} } });
  await ui.settle(() => ui.lesson.innerHTML.includes('C3 · Bài 2/15') && ui.lesson.innerHTML.includes('course-part-1'), 'next lesson');
});
