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
  assert.ok(words.every(w => w.length >= 4 && w[0] && w[1] && w[2] && w[3]));
  assert.ok(words.every(w => w.length === 4 || typeof w[4] === 'string'), 'HSK 7-9 words carry a POS field when available');
  assert.ok(words.some(w => w.length === 5 && w[4]), 'HSK 7-9 vocabulary exposes part of speech');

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

test('Menu 18 splits HSK 7-9 into three 15-lesson groups without touching HSK 1-6 totals', () => {
  for (const [level, start, end, total, code] of [[7, 1, 15, 1868, 'C1'], [8, 16, 30, 1867, 'C2'], [9, 31, 45, 1865, 'C3']]) {
    const entry = "'" + level + "':{url:'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261220-remediation-a',total:" + total
      + ",totalLessons:15,range:[" + start + ',' + end + "],code:'" + code + "',sourceLevel:'7-9'}";
    assert.ok(script.includes(entry), 'missing HSK 7-9 group config ' + level);
  }
  assert.ok(!script.includes("'7-9':{url:"), 'the single 45-lesson HSK 7-9 entry must be gone');
  for (const [level, total, suffix] of [[3, 500, '20261220-remediation-a'], [4, 1000, '20261220-remediation-a'], [5, 1600, '20261220-remediation-a'], [6, 1800, '20261220-remediation-a']]) {
    assert.ok(script.includes("'" + level + "':{url:'./data/hsk" + level + "-course-lessons.json?v=hsk" + level + "-course-" + suffix + "',total:" + total + '}'));
  }
  assert.ok(script.includes("const LEVELS=['1','2','3','4','5','6','7','8','9']"));
  assert.ok(script.includes('function lessonRange(){const config=HSK_COURSE_CONFIG[active];return config&&config.range?config.range:[1,lessonTotal()];}'));
  assert.ok(script.includes('function isLastLesson(){return activeLessonNumber>=lessonRange()[1];}'));
  assert.ok(script.includes('function navActions(){const range=lessonRange(),first=activeLessonNumber<=range[0],last=activeLessonNumber>=range[1],label=courseGroupLabel(active);'));
  assert.ok(script.includes("if(target.closest('[data-next-lesson]')){if(!isLastLesson())open(activeLessonNumber+1);return;}"));
  assert.ok(script.includes('async function open(n=1){'));
  assert.ok(script.includes('const range=lessonRange(),requested=Number(n)||range[0];'));
  assert.ok(script.includes('if(requested<range[0]||requested>range[1])return;'));
  assert.ok(script.includes('if(config.sourceLevel)return loadHsk79Level(config);'));
  assert.ok(script.includes('function levelMatches(data){'));
  assert.ok(script.includes("validateCourseDataset(d,{label:'HSK 7-9',level:'7-9',total:5600,lessonCount:45,minGrammar:2,grammarIds:134,totalGrammar:134,declaredTotal:true})"), 'the shared aggregate still validates all 45 lessons, 5600 words and 134 grammar IDs');
  assert.ok(script.includes('new Set(ids).size!==total'));
  assert.ok(script.includes('new Set(gids).size!==grammarIds'));
  assert.equal(course.lessons.filter(l => l.n <= 15).length, 15);
  assert.equal(course.lessons.filter(l => l.n >= 16 && l.n <= 30).length, 15);
  assert.equal(course.lessons.filter(l => l.n >= 31).length, 15);
});

test('HSK 7-9 group buttons, neutral labels and word provenance are rendered', () => {
  assert.ok(script.includes("function levelLabel(n){const config=HSK_COURSE_CONFIG[n];return config&&config.sourceLevel?'HSK 7–9 · '+config.code:'HSK '+n;}"));
  assert.ok(script.includes('function levelMeta(n){'));
  assert.ok(script.includes("config?config.total.toLocaleString('vi-VN')+' từ vựng':''"));
  assert.ok(script.includes("stats.reading+' bài đọc'"));
  assert.ok(script.includes("stats.listening+' bài nghe'"));
  assert.ok(script.includes("const group=courseGroupLabel(n),lessonRangeValues=config.range||[1,15],total=lessonRangeValues[1]-lessonRangeValues[0]+1;"));
  assert.ok(script.includes('course-group-note'));
  assert.ok(!script.includes('không phải cấp độ chính thức'), 'the explanatory notice must not be injected into the website UI');
  assert.ok(read('README.md').includes('không phải ba cấp độ HSK chính thức độc lập'), 'the HSK 7-9 pedagogical context remains documented in README');
  assert.ok(!script.includes('Giai đoạn '), 'phase headings are replaced by three separate levels');
  assert.ok(script.includes("const rawLevel=String(d.level||active),level=Number(rawLevel),label=courseGroupLabel(active),display=lessonDisplay(d.n);"));
  assert.ok(script.includes("d.wordSources[i].type!=='CTI'") && script.includes('course-word-source') && script.includes('Từ chuyên đề bổ sung · ngoài kho CTI'));
});

test('C1, C2 and C3 summaries match the grammar and exercises in each 15-lesson range', () => {
  for (const [level, start, end, grammarCount, code] of [[7, 1, 15, 50, 'C1'], [8, 16, 30, 45, 'C2'], [9, 31, 45, 39, 'C3']]) {
    const lessons = course.lessons.filter(row => row.n >= start && row.n <= end);
    assert.equal(lessons.length, 15, code + ' lesson count');
    assert.equal(lessons.filter(row => row.reading).length, 15, code + ' reading count');
    assert.equal(lessons.filter(row => row.listening).length, 15, code + ' listening count');
    assert.equal(lessons.reduce((total, row) => total + row.dialogues.length, 0), 45, code + ' dialogue count');
    const grammarIds = new Set(lessons.flatMap(row => row.grammar.map(item => item.id)));
    assert.equal(grammarIds.size, grammarCount, code + ' unique grammar ID count');
    assert.ok(script.includes("'" + level + "':{grammar:'" + grammarCount + " cấu trúc trong nhóm " + code + "',reading:15,listening:15,dialogues:45}"));
  }
});

test('Menu 18 level buttons reuse the Menu 1.2 solid palette with white text', () => {
  const groupPalette = { '7': '#3730a3', '8': '#c2410c', '9': '#334155' };
  const dictColors = {};
  for (const m of html.matchAll(/#panel-dict \.hsk-level-button\[data-hsk-level="([^"]+)"\]\{background:(#[0-9a-f]{6})\}/g)) dictColors[m[1]] = m[2];
  const map = { '一级': '1', '二级': '2', '三级': '3', '四级': '4', '五级': '5', '六级': '6', '七-九级': '7' };
  for (const [vi, level] of Object.entries(map)) {
    assert.ok(dictColors[vi], 'Menu 1.2 palette missing ' + vi);
    assert.ok(script.includes("'" + level + "':{main:'" + dictColors[vi] + "'"), 'Menu 18 level ' + level + ' must reuse Menu 1.2 colour ' + dictColors[vi]);
  }
  assert.equal(dictColors['七-九级'], groupPalette['7'], 'C1 keeps the HSK 7-9 indigo from Menu 1.2');
  assert.notEqual(groupPalette['9'], dictColors['二级'], 'C3 must not reuse HSK 2 teal');
  for (const level of ['8', '9']) assert.ok(script.includes("'" + level + "':{main:'" + groupPalette[level] + "'"), 'HSK 7-9 group ' + level + ' must use its own identity colour');
  assert.ok(script.includes("const LEVEL_BUTTON_STYLE=Object.entries(LEVEL_THEMES).map(([level,t])=>'#course-levels [data-level=\"'+level+'\"]{background:'+t.main+'}').join('');"));
  assert.ok(script.includes('style.textContent=STYLE+LEVEL_THEME_STYLE+LEVEL_BUTTON_STYLE+HSK1_QA_STYLE'));
  assert.ok(script.includes('#course-levels{display:grid;grid-template-columns:1fr;gap:10px}'));
  assert.ok(script.includes('#course-levels button{display:grid;grid-template-columns:minmax(96px,124px) minmax(0,1fr) 12px;align-items:center;gap:8px;min-height:48px;padding:8px 12px;'));
  assert.ok(script.includes('#course-levels button>b{font-size:14px;'));
  assert.ok(script.includes('#course-levels small{margin:0;color:#fff;font-size:12px;'));
  assert.ok(script.includes('@media(max-width:700px){#course-levels{grid-template-columns:1fr;gap:8px}'));
  assert.ok(script.includes('#course-levels button>b{font-size:13px}'));
  assert.ok(script.includes('#course-levels small{font-size:11px;line-height:1.25}'));
  assert.ok(script.includes('#course-lessons .course-list-header{display:flex;'));
  assert.ok(script.includes('#course-lessons .course-lesson-items{display:grid;gap:7px}'));
  assert.ok(script.includes('#course-levels small{margin:0;color:#fff;font-size:12px;'));
  assert.ok(script.includes('#course-levels button[aria-pressed=true]{outline:3px solid rgba(15,23,42,.25);'));
  assert.ok(script.includes('#course-levels button:focus-visible{outline:3px solid #111827;'));
  const levelButtonRule = (script.match(/#course-levels button\{[^}]*\}/) || [''])[0];
  assert.ok(levelButtonRule.includes('color:#fff'), 'level button text must be white');
  assert.ok(!levelButtonRule.includes('background:#fff'), 'level buttons must not be white with coloured text');
});

test('Pages packaging and service worker ship the HSK 7-9 aggregate', () => {
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-a'));
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-a'));
  assert.ok(sw.includes("'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261220-remediation-a'"));
  assert.ok(sw.includes("url.pathname.includes('/data/hsk7-9-course-lessons.json')"));
  assert.ok(deploy.includes('cp data/hsk7-9-course-lessons.json site/data/'));
  assert.ok(deploy.includes('test -f site/data/hsk7-9-course-lessons.json'));
  assert.ok(sw.includes("const CACHE_NAME = 'hoc-trung-app-shell-v43-0-menu14-cumulative-flipfix-20270101d'"));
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
    getElementById: id => id === 'app-footer-meta' ? footer : null,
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
          if (selector === '[data-back-levels]' && target.backLevels) return {};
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
  return { window, levelBox, list, lesson, footer, click, settle };
}

const GROUPS = [['7', 1, 15], ['8', 16, 30], ['9', 31, 45]];

test('Menu 18 starts on the HSK selector and returns there from a level lesson list', async () => {
  const ui = await bootRuntime();
  assert.equal(ui.levelBox.hidden, false, 'the level selector is the initial view');
  assert.equal(ui.list.hidden, true, 'lesson rows stay hidden until a level is selected');
  assert.equal((ui.levelBox.innerHTML.match(/data-level=/g) || []).length, 9, 'all nine HSK choices stay visible');

  ui.click({ level: '8' });
  assert.equal(ui.levelBox.hidden, true, 'selecting a level hides the selector');
  assert.equal(ui.list.hidden, false, 'selecting a level opens its lesson list');
  assert.match(ui.list.innerHTML, /data-back-levels/);
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="30"'), 'HSK 8 lesson list');

  ui.click({ backLevels: true });
  assert.equal(ui.levelBox.hidden, false, 'back control restores the nine HSK choices');
  assert.equal(ui.list.hidden, true, 'back control hides the lesson list');
});

test('HSK 2 opens a separate fifteen-lesson list and returns to the level selector', async () => {
  const ui = await bootRuntime();
  ui.click({ level: '2' });
  assert.equal(ui.levelBox.hidden, true);
  assert.equal(ui.list.hidden, false);
  assert.match(ui.list.innerHTML, /data-back-levels/);
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="15"'), 'HSK 2 lesson list');
  assert.equal((ui.list.innerHTML.match(/data-open-lesson=/g) || []).length, 15);
  assert.match(ui.list.innerHTML, /HSK 2 · Bài 15\/15/);

  ui.click({ backLevels: true });
  assert.equal(ui.levelBox.hidden, false);
  assert.equal(ui.list.hidden, true);
});

test('Menu 18 exposes three HSK 7-9 groups of exactly fifteen lessons each', async () => {
  const ui = await bootRuntime();
  assert.deepEqual(Array.from(ui.window.BVT_HSK_COURSE.levels), ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  assert.match(ui.levelBox.innerHTML, /HSK 7–9 · C1/);
  assert.match(ui.levelBox.innerHTML, /HSK 7–9 · C2/);
  assert.match(ui.levelBox.innerHTML, /HSK 7–9 · C3/);
  assert.match(ui.levelBox.innerHTML, /15 bài · 1\.868 từ vựng · 50 cấu trúc trong nhóm C1 · 15 bài đọc · 15 bài nghe · 45 hội thoại/);
  assert.match(ui.levelBox.innerHTML, /15 bài · 1\.867 từ vựng · 45 cấu trúc trong nhóm C2 · 15 bài đọc · 15 bài nghe · 45 hội thoại/);
  assert.match(ui.levelBox.innerHTML, /15 bài · 1\.865 từ vựng · 39 cấu trúc trong nhóm C3 · 15 bài đọc · 15 bài nghe · 45 hội thoại/);

  for (const [level, start, end] of GROUPS) {
    const code = {'7':'C1','8':'C2','9':'C3'}[level];
    ui.click({ level });
    await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="' + end + '"'), 'group ' + level + ' list');
    const nums = [...ui.list.innerHTML.matchAll(/data-open-lesson="(\d+)"/g)].map(m => Number(m[1]));
    assert.equal(nums.length, 15, 'group ' + level + ' must list 15 lessons');
    assert.deepEqual(nums, Array.from({ length: 15 }, (_, i) => start + i), 'group ' + level + ' must list global lessons ' + start + '-' + end);
    assert.ok(!ui.list.innerHTML.includes('course-group-note'), 'the note is not repeated under each group');
    assert.equal(ui.footer.children.filter(child => child.id === 'bvt-hsk79-pedagogical-note').length, 0, 'the global footer must not contain the pedagogical note');
    assert.ok(!ui.list.innerHTML.includes('course-phase'), 'group ' + level + ' must not reuse phase headings');
    assert.ok(ui.list.innerHTML.includes(code + ' · Bài 15/15'), 'group ' + level + ' must show its own lesson ordinal');
  }
});

test('Every HSK 7-9 group opens its first, middle and last lesson with all thirteen sections', async () => {
  const ui = await bootRuntime();
  for (const [level, start, end] of GROUPS) {
    const code = {'7':'C1','8':'C2','9':'C3'}[level];
    const displayFor = n => code + ' · Bài ' + (n - start + 1) + '/15';
    ui.click({ level });
    await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="' + start + '"'), 'group ' + level + ' list');
    for (const n of [start, start + 7, end]) {
      ui.click({ lesson: n });
      await ui.settle(() => ui.lesson.innerHTML.includes(course.lessons[n - 1].title) && ui.lesson.innerHTML.includes('course-part-1'), 'lesson ' + n);
      assert.ok(ui.lesson.innerHTML.includes(displayFor(n)), 'lesson ' + n + ' ordinal');
      for (let part = 1; part <= 13; part += 1) assert.ok(ui.lesson.innerHTML.includes('course-part-' + part), 'lesson ' + n + ' part ' + part);
      assert.ok(ui.lesson.innerHTML.includes('BÀI VIẾT HỌC THUẬT'));
      assert.ok(ui.lesson.innerHTML.includes('DỊCH HAI CHIỀU'));
      assert.ok(ui.lesson.innerHTML.includes('LUYỆN NÓI'));
      assert.ok(ui.lesson.innerHTML.includes('data-listen-answer'));
      assert.ok(/data-hsk-id="[^"]+"/.test(ui.lesson.innerHTML), 'vocabulary ID remains in the rendered DOM for internal matching');
    }
  }
});

test('Lesson navigation never crosses the selected group boundary', async () => {
  const ui = await bootRuntime();
  for (const [level, start, end] of GROUPS) {
    const code = {'7':'C1','8':'C2','9':'C3'}[level];
    const displayFor = n => code + ' · Bài ' + (n - start + 1) + '/15';
    ui.click({ level });
    await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="' + end + '"'), 'group ' + level + ' list');
    ui.click({ lesson: end - 1 });
    await ui.settle(() => ui.lesson.innerHTML.includes(displayFor(end - 1)) && ui.lesson.innerHTML.includes('course-part-1'), 'lesson ' + (end - 1));
    assert.ok(!ui.lesson.innerHTML.includes('Đã hết bài'), 'group ' + level + ' mid lesson keeps next enabled');
    ui.click({ next: true });
    await ui.settle(() => ui.lesson.innerHTML.includes('Đã hết bài') && ui.lesson.innerHTML.includes(displayFor(end)), 'last lesson of group ' + level);
    assert.ok(ui.lesson.innerHTML.includes(displayFor(end)), 'group ' + level + ' last lesson ordinal');
    ui.click({ next: true });
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.ok(ui.lesson.innerHTML.includes(displayFor(end)), 'group ' + level + ' must not jump past lesson ' + end);
    ui.click({ back: true });
    await ui.settle(() => ui.lesson.hidden === true && ui.list.hidden === false, 'back to group ' + level);
    assert.equal((ui.list.innerHTML.match(/data-open-lesson=/g) || []).length, 15, 'back returns to the same 15-lesson group');
    assert.ok(ui.list.innerHTML.includes('data-open-lesson="' + start + '"'));
  }
});

test('Switching groups after opening a lesson shows the other group list', async () => {
  const ui = await bootRuntime();
  ui.click({ level: '7' });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="15"'), 'group 7 list');
  ui.click({ lesson: 9 });
  await ui.settle(() => ui.lesson.innerHTML.includes('C1 · Bài 9/15') && ui.lesson.innerHTML.includes('course-part-1'), 'lesson 9');
  ui.click({ level: '9' });
  await ui.settle(() => ui.list.innerHTML.includes('data-open-lesson="45"'), 'group 9 list');
  const nums = [...ui.list.innerHTML.matchAll(/data-open-lesson="(\d+)"/g)].map(m => Number(m[1]));
  assert.deepEqual(nums, Array.from({ length: 15 }, (_, i) => 31 + i));
});

test('HSK 1 keeps 15 lessons and its own level label after the HSK 7-9 split', async () => {
  const ui = await bootRuntime();
  ui.click({ level: '1' });
  assert.equal((ui.list.innerHTML.match(/data-open-lesson=/g) || []).length, 15);
  assert.ok(!ui.list.innerHTML.includes('course-phase'));
  assert.ok(!ui.list.innerHTML.includes('course-group-note'));
  ui.click({ lesson: 15 });
  await ui.settle(() => ui.lesson.innerHTML.includes('HSK 1 · Bài 15/15') && ui.lesson.innerHTML.includes('course-part-1'), 'HSK 1 lesson 15');
  assert.ok(!ui.lesson.innerHTML.includes('HSK 7–9'));
});

test('HSK 7 vocabulary exposes part of speech and balanced answer positions', () => {
  const hsk7 = course.lessons.filter(l => l.n <= 15);
  const hsk89 = course.lessons.filter(l => l.n > 15);
  const words = hsk7.flatMap(l => l.words);
  assert.ok(words.filter(w => w[4]).length > 1200, 'most HSK 7 words carry a part of speech');
  assert.ok(hsk89.every(l => l.words.every(w => w.length === 4)), 'HSK 8-9 word shape stays unchanged');
  const quizAnswers = hsk7.flatMap(l => l.quiz.map(q => q[2]));
  const listenAnswers = hsk7.map(l => l.listening.answer);
  for (const [label, answers] of [['quiz', quizAnswers], ['listening', listenAnswers]]) {
    const total = answers.length;
    for (let pos = 0; pos < 3; pos++) {
      const share = answers.filter(a => a === pos).length / total;
      assert.ok(share >= 0.15 && share <= 0.60, label + ' answer position ' + pos + ' is balanced (' + share + ')');
    }
  }
});

test('HSK 7 recall only uses vocabulary taught in the same or an earlier lesson', () => {
  const hsk7 = course.lessons.filter(l => l.n <= 15);
  const vocabByLesson = new Map();
  for (const lesson of course.lessons) vocabByLesson.set(lesson.n, new Set(lesson.words.map(w => w[1])));
  for (const lesson of hsk7) {
    const own = vocabByLesson.get(lesson.n);
    const earlier = new Set();
    for (let n = 1; n < lesson.n; n++) for (const word of vocabByLesson.get(n)) earlier.add(word);
    for (const [, zh] of lesson.recall) {
      assert.ok(own.has(zh) || earlier.has(zh), 'lesson ' + lesson.n + ' recall word ' + zh + ' must be taught already');
    }
  }
});

test('HSK 7-9 grammar examples keep corrected 得/地 readings', () => {
  const grammar = new Map(course.lessons.flatMap(l => l.grammar.map(g => [g.id, g])));
  const expect = (id, index, token) => {
    assert.ok(grammar.get(id).examples[index].py.includes(token), 'grammar ' + id + ' example ' + index + ' expects ' + token);
  };
  expect(505, 0, 'dōu děi gàn');
  expect(525, 0, 'xǐ huan de yào mìng');
  expect(525, 1, 'lěng de yào sǐ');
  expect(462, 0, 'bābudé');
  expect(526, 0, 'ér zi');
  expect(533, 0, 'nòng de');
  expect(521, 0, 'fā zhǎn de hǎo');
});

test('HSK 7-9 word cards render part of speech and keep HSK 1-6 untouched', () => {
  assert.ok(script.includes('coursePosVi(w[4])'));
  assert.ok(script.includes('COURSE_POS_MAP'));
  assert.ok(script.includes("'- Từ loại: '"));
});

test('HSK 7 glosses are free of dictionary artifacts and use the study sense', () => {
  const hsk7 = course.lessons.filter(l => l.n <= 15);
  const artifact = /\[[^\]]*\]|Lượng từ|\bLT:|\bCL:|biến thể của|viết tắt của|Châu tự trị|cách phát âm Đài Loan|thành ngữ hiện tại/;
  for (const lesson of hsk7) {
    for (const word of lesson.words) {
      assert.ok(!artifact.test(word[3]), 'artifact in ' + word[1] + ': ' + word[3]);
    }
  }
  const gloss = new Map(hsk7.flatMap(l => l.words.map(w => [w[1], w[3]])));
  assert.ok(gloss.get('文').includes('văn'));
  assert.ok(gloss.get('威信').includes('uy tín'));
  assert.ok(gloss.get('淡水').includes('nước ngọt'));
  assert.ok(gloss.get('平房').includes('nhà'));
  assert.ok(gloss.get('同仁').includes('đồng nghiệp'));
  assert.equal(gloss.get('同志'), 'đồng chí');
});

test('HSK 7 neutral-tone 得 words render with de', () => {
  const pinyinText = course.lessons
    .filter(l => l.n <= 15)
    .flatMap(l => l.dialogues.flatMap(d => d.lines.map(x => x[2])))
    .join(' ');
  assert.ok(pinyinText.includes('jué de'), '觉得 uses neutral de');
  assert.ok(!pinyinText.includes('jué dé'), '觉得 must not use dé');
  assert.ok(!pinyinText.includes('jì dé'), '记得 must not use dé');
});
