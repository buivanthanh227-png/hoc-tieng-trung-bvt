'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const html = read('index.html');
const sw = read('sw.js');
const deploy = read('.github/workflows/deploy-pages.yml');
const course = JSON.parse(read('data/hsk7-9-course-lessons.json'));

const REQUIRED_SECTIONS = ['goals', 'words', 'pronunciation', 'grammar', 'dialogues', 'listening', 'reading', 'recall', 'quiz', 'writing', 'writingTask', 'translation', 'speaking'];

test('HSK 7-9 aggregate keeps 45 lessons, 5600 word slots and 134 grammar IDs', () => {
  assert.equal(course.version, 'V43.0');
  assert.equal(String(course.level), '7-9');
  assert.equal(course.totalLessons, 45);
  assert.equal(course.lessons.length, 45);
  assert.deepEqual(course.lessons.map(l => l.n), Array.from({ length: 45 }, (_, i) => i + 1));
  assert.equal(course.lessons[0].n, 1);
  assert.equal(course.lessons[44].n, 45);
  assert.equal(course.totalVocabulary, 5600);
  assert.equal(course.totalGrammar, 134);

  const words = course.lessons.flatMap(l => l.words);
  assert.equal(words.length, 5600);
  const ids = words.map(w => String(w[0]));
  assert.equal(new Set(ids).size, 5600, 'every vocabulary slot must be unique');
  assert.ok(words.every(w => w.length === 4 && w[0] && w[1] && w[2] && w[3]));

  const grammarIds = course.lessons.flatMap(l => l.grammar.map(g => g.id));
  assert.equal(grammarIds.length, 134);
  assert.equal(new Set(grammarIds).size, 134, 'no duplicated grammar ID');
  assert.ok(grammarIds.every(id => Number.isInteger(id) && id > 0));
});

test('Every HSK 7-9 lesson keeps the fourteen approved sections', () => {
  for (const lesson of course.lessons) {
    for (const key of REQUIRED_SECTIONS) assert.ok(lesson[key], 'lesson ' + lesson.n + ' misses ' + key);
    assert.ok(lesson.title && lesson.vi && lesson.theme);
    assert.ok(lesson.goals.length >= 3);
    assert.equal(lesson.pronunciation.length, 3);
    assert.ok(lesson.grammar.length >= 2);
    assert.equal(lesson.dialogues.length, 3);
    assert.ok(lesson.dialogues.every(d => d.lines.length >= 2));
    assert.ok(lesson.listening.zh && lesson.listening.question && lesson.listening.options.length === 3);
    assert.ok(Number.isInteger(lesson.listening.answer));
    assert.ok(lesson.reading.zh && lesson.reading.py && lesson.reading.vi);
    assert.ok(lesson.recall.length >= 4);
    assert.equal(lesson.quiz.length, 5);
    assert.ok(lesson.quiz.every(q => Array.isArray(q[1]) && q[1].length === 3 && Number.isInteger(q[2])));
    assert.ok(lesson.writing.length >= 4);
    assert.equal(lesson.writingPinyin.length, lesson.writing.length);
    assert.ok(lesson.writingTask.modelZh && lesson.translation.zh2vi.zh && lesson.translation.vi2zh.zh && lesson.speaking.modelZh);
  }
});

test('HSK 7-9 vocabulary keeps CTI and supplemental words distinguishable', () => {
  const sources = course.lessons.flatMap(l => l.wordSources);
  assert.equal(sources.length, 5600);
  const cti = sources.filter(s => s.type === 'CTI');
  const supplemental = sources.filter(s => s.type !== 'CTI');
  assert.ok(cti.length > 0 && supplemental.length > 0);
  assert.equal(cti.length + supplemental.length, 5600);
  assert.ok(supplemental.every(s => Array.isArray(s.ref) && s.ref.length > 0), 'supplemental words need a source');
  assert.ok(cti.every(s => /^\d+$/.test(String(s.id))), 'CTI words keep numeric CTI IDs');
});

test('Menu 18 runtime registers HSK 7-9 without touching HSK 1-6 totals', () => {
  assert.ok(script.includes("'7-9':{url:'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261219a',total:5600,totalLessons:45}"));
  for (const [level, total, suffix] of [[3, 500, '20261218-remediation-a'], [4, 1000, '20261218-remediation-a'], [5, 1600, '20261219b'], [6, 1800, '20261219b']]) {
    assert.ok(script.includes("'" + level + "':{url:'./data/hsk" + level + "-course-lessons.json?v=hsk" + level + "-course-" + suffix + "',total:" + total + '}'));
  }
  assert.ok(script.includes("const LEVELS=['1','2','3','4','5','6','7-9']"));
  assert.ok(script.includes('function lessonTotal(){const config=HSK_COURSE_CONFIG[active];return config&&config.totalLessons?config.totalLessons:15;}'));
  assert.ok(script.includes('function navActions(){const last=activeLessonNumber>=lessonTotal();'));
  assert.ok(script.includes("if(activeLessonNumber<lessonTotal())open(activeLessonNumber+1);"));
  assert.ok(script.includes("async function open(n=1){if(!LEVELS.includes(active))return;"));
  assert.ok(script.includes("if(key==='7-9')return loadHsk79Level(config);"));
  assert.ok(script.includes('d.lessons.length!==45'));
  assert.ok(script.includes('new Set(ids).size!==5600'));
  assert.ok(script.includes('new Set(grammarIds).size!==134'));
});

test('HSK 7-9 level button, list grouping and word provenance are rendered', () => {
  assert.ok(script.includes("(n==='7-9'?'HSK 7–9':'HSK '+n)"));
  assert.ok(script.includes("config.totalLessons?config.totalLessons+' bài · '+config.total.toLocaleString('vi-VN')+' từ vựng'"));
  assert.ok(script.includes("const levelTag=n==='7-9'?'HSK 7–9':'HSK'+n;"));
  assert.ok(script.includes('Giai đoạn '));
  assert.ok(script.includes('course-phase'));
  assert.ok(script.includes("const rawLevel=String(d.level||active),level=Number(rawLevel),label=rawLevel==='7-9'?'HSK 7–9':'HSK'+level"));
  assert.ok(script.includes("d.wordSources[i].type!=='CTI'?'Từ chuyên đề bổ sung · ngoài kho CTI'"));
});

test('Pages packaging and service worker ship the HSK 7-9 aggregate', () => {
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261219-hsk7-9-a'));
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261219-hsk7-9-a'));
  assert.ok(sw.includes("'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261219a'"));
  assert.ok(sw.includes("url.pathname.includes('/data/hsk7-9-course-lessons.json')"));
  assert.ok(deploy.includes('cp data/hsk7-9-course-lessons.json site/data/'));
  assert.ok(deploy.includes('test -f site/data/hsk7-9-course-lessons.json'));
  assert.ok(sw.includes("const CACHE_NAME = 'hoc-trung-app-shell-v43-0-menu18-hsk5-6-content-20261219b'"));
});

test('HSK 1-6 course data and configuration stay unchanged', () => {
  const totals = { 1: 300, 2: 200, 3: 500, 4: 1000, 5: 1600, 6: 1800 };
  for (const level of [1, 2, 3, 4, 5, 6]) {
    const data = JSON.parse(read('data/hsk' + level + '-course-lessons.json'));
    assert.equal(data.lessons.length, 15, 'HSK ' + level + ' must keep 15 lessons');
    assert.deepEqual(data.lessons.map(l => l.n), Array.from({ length: 15 }, (_, i) => i + 1));
    const words = data.lessons.flatMap(l => l.words);
    assert.equal(words.length, totals[level], 'HSK ' + level + ' vocabulary total changed');
  }
  assert.ok(script.includes("'1':{main:'#6b21a8'"));
  assert.ok(script.includes("'2':{main:'#0f766e'"));
});

function fakeElement(registry = {}) {
  const element = {
    tagName: 'DIV',
    className: '',
    dataset: {},
    style: {},
    hidden: false,
    textContent: '',
    innerHTML: '',
    children: [],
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

async function bootRuntime() {
  const levelBox = fakeElement();
  const list = fakeElement();
  const lesson = fakeElement();
  const panel = fakeElement({
    '#course-levels': levelBox,
    '#course-lessons': list,
    '#course-lesson': lesson,
  });
  const column = fakeElement();
  const main = fakeElement();
  const head = fakeElement();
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
      target: {
        closest(selector) {
          if (selector === '#course-levels [data-level]' && target.level) return { dataset: { level: target.level } };
          if (selector === '[data-open-lesson]' && target.lesson) return { dataset: { openLesson: String(target.lesson) } };
          if (selector === '[data-next-lesson]' && target.next) return {};
          if (selector === '[data-back]' && target.back) return {};
          return null;
        },
      },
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
  return { window, levelBox, list, lesson, click, settle };
}

test('Menu 18 runtime lists 45 HSK 7-9 lessons and opens lesson 1, 23 and 45', async () => {
  const ui = await bootRuntime();
  assert.ok(ui.window.BVT_HSK_COURSE.levels.includes('7-9'));
  assert.match(ui.levelBox.innerHTML, /HSK 7–9/);
  assert.match(ui.levelBox.innerHTML, /45 bài · 5\.600 từ vựng/);

  ui.click({ level: '7-9' });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="45"'), 'HSK 7-9 lesson list');
  assert.equal((ui.list.innerHTML.match(/data-open-lesson=/g) || []).length, 45);
  assert.equal((ui.list.innerHTML.match(/class="course-phase"/g) || []).length, 3);
  assert.match(ui.list.innerHTML, /HSK 7–9\.Bài45/);

  for (const n of [1, 23, 45]) {
    ui.click({ lesson: n });
    await ui.settle(() => ui.lesson.innerHTML.includes('HSK 7–9.Bài' + n), 'lesson ' + n);
    assert.ok(ui.lesson.innerHTML.includes(course.lessons[n - 1].title), 'lesson ' + n + ' title');
    assert.ok(ui.lesson.innerHTML.includes('course-part-11'));
    assert.ok(ui.lesson.innerHTML.includes('course-part-12'));
    assert.ok(ui.lesson.innerHTML.includes('course-part-13'));
    assert.ok(ui.lesson.innerHTML.includes('course-part-14'));
    assert.ok(ui.lesson.innerHTML.includes('BÀI VIẾT HỌC THUẬT'));
    assert.ok(ui.lesson.innerHTML.includes('DỊCH HAI CHIỀU'));
    assert.ok(ui.lesson.innerHTML.includes('LUYỆN NÓI'));
    assert.ok(ui.lesson.innerHTML.includes('data-listen-answer'));
  }
});

test('Lesson navigation walks the full 45 lesson range and stops at the end', async () => {
  const ui = await bootRuntime();
  ui.click({ level: '7-9' });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="45"'), 'HSK 7-9 lesson list');

  ui.click({ lesson: 44 });
  await ui.settle(() => ui.lesson.innerHTML.includes('HSK 7–9.Bài44'), 'lesson 44');
  assert.ok(!ui.lesson.innerHTML.includes('Đã hết bài'));

  ui.click({ next: true });
  await ui.settle(() => ui.lesson.innerHTML.includes('HSK 7–9.Bài45'), 'lesson 45 after next');
  assert.ok(ui.lesson.innerHTML.includes('Đã hết bài'), 'lesson 45 must disable the next button');

  ui.click({ next: true });
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.ok(ui.lesson.innerHTML.includes('HSK 7–9.Bài45'), 'must not move past lesson 45');
});

test('HSK 1 keeps 15 lessons and its own level label after the 7-9 integration', async () => {
  const ui = await bootRuntime();
  ui.click({ level: '1' });
  assert.equal((ui.list.innerHTML.match(/data-open-lesson=/g) || []).length, 15);
  assert.ok(!ui.list.innerHTML.includes('course-phase'));
  ui.click({ lesson: 15 });
  await ui.settle(() => ui.lesson.innerHTML.includes('HSK1.Bài15'), 'HSK 1 lesson 15');
  assert.ok(!ui.lesson.innerHTML.includes('HSK 7–9'));
});
