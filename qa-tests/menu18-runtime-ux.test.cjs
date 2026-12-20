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
const widget = read('bvt-ai-chat-widget.js');

test('markSpeechButton keeps the visible action label and gives icon-only buttons a name', () => {
  const source = html.match(/function markSpeechButton\(button,title\)\{[\s\S]*?\n\}/)[0];
  const labelled = {
    textContent: '🔊 Nghe toàn bộ 5 từ vựng',
    title: '',
    attrs: {},
    querySelector() { return null; },
    getAttribute(name) { return this.attrs[name] || null; },
    setAttribute(name, value) { this.attrs[name] = value; }
  };
  const iconOnlyIcon = { textContent: '' };
  const iconOnly = {
    textContent: '',
    title: '',
    attrs: {},
    querySelector() { return iconOnlyIcon; },
    getAttribute(name) { return this.attrs[name] || null; },
    setAttribute(name, value) { this.attrs[name] = value; }
  };
  vm.runInNewContext(source + '\nmarkSpeechButton(labelled,"Nghe từ vựng");markSpeechButton(iconOnly,"Phát âm ví dụ");', { labelled, iconOnly });
  assert.equal(labelled.textContent, '🔊 Nghe toàn bộ 5 từ vựng');
  assert.equal(labelled.attrs['aria-label'], 'Nghe từ vựng');
  assert.equal(iconOnlyIcon.textContent, '🔊');
  assert.equal(iconOnly.attrs['aria-label'], 'Phát âm ví dụ');
});

test('withTimeout rejects a stalled lesson request instead of leaving the loading screen forever', async () => {
  const source = script.match(/function withTimeout\([^)]*\)\{[^\n]*\}/)[0];
  await assert.rejects(
    vm.runInNewContext(source + '\nwithTimeout(new Promise(() => {}), 5);', { Promise, setTimeout }),
    /timeout/
  );
});

test('recall normalization ignores whitespace and sentence punctuation but keeps Hanzi exact', () => {
  const source = script.match(/const normRecall=[\s\S]*?;\n/)[0];
  const context = {};
  vm.runInNewContext(source + '\nresult = [normRecall("《你好》。"), normRecall("你好"), normRecall("你好吗")];', context);
  assert.equal(context.result[0], '你好');
  assert.equal(context.result[0], context.result[1]);
  assert.notEqual(context.result[1], context.result[2]);
});

test('lesson loading and error states always offer a way back to the lesson list', () => {
  assert.ok(script.includes('class="course-return-btn" data-back'));
  assert.ok(script.includes('data-retry-lesson'));
  assert.ok(script.includes("lesson.innerHTML='<div class=\"course-loading\" role=\"status\"><div class=\"course-empty\">Đang tải '+esc(lessonDisplay(requested))"));
});

test('stale lesson responses cannot replace a newer lesson or a closed lesson', () => {
  assert.ok(script.includes('const token=++lessonRequestToken;'));
  assert.ok(script.includes('if(token!==lessonRequestToken||activeLessonNumber!==requested||lesson.hidden||!levelMatches(data))return;'));
});

test('recall waits for blur before painting a wrong answer and handles IME composition', () => {
  assert.ok(script.includes("paintRecall(input,state==='wrong'?'typing':state)"));
  assert.ok(script.includes("panel.addEventListener('compositionstart'"));
  assert.ok(script.includes("panel.addEventListener('compositionend'"));
  assert.ok(script.includes("panel.addEventListener('focusout'"));
});

test('Menu 18 returns to the HSK level picker when leaving the menu instead of restoring an open lesson', () => {
  assert.ok(script.includes('function resetCourseView(){'));
  assert.ok(script.includes("active='1';activeLessonNumber=1;activeLessonData=null;vocabularyPage=0;currentRecall=RECALL;currentQuiz=QUIZ;"));
  assert.ok(script.includes("levelBox.hidden=false;list.hidden=true;list.innerHTML='';lesson.hidden=true;lesson.innerHTML='';"));
  assert.ok(!script.includes('function saveCoursePosition'));
  assert.ok(!script.includes('function readCoursePosition'));
  assert.ok(!script.includes('savedPosition'));
  assert.ok(script.includes("window.localStorage.removeItem('bvt-menu18-last-position-v1')"));
  assert.ok(script.includes("if(tabButton&&tabButton.dataset.tab!=='hsk-course'&&!returningFromLessonWriting)resetCourseView();"));
  assert.ok(script.includes("const returningFromLessonWriting=!!(tabButton&&tabButton.dataset.tab==='write'&&writingReturnButton&&!writingReturnButton.hidden);"));
});

test('returning to the lesson list hides the writing return button and scrolls to the top', () => {
  assert.ok(script.includes("if(target.closest('[data-back]')){lesson.hidden=true;list.hidden=false;lesson.innerHTML='';if(writingReturnButton)writingReturnButton.hidden=true;"));
  assert.ok(script.includes("requestAnimationFrame(()=>list.scrollIntoView({behavior:'smooth',block:'start'}))"));
  assert.ok(script.includes("if(writingReturnButton&&(!tabButton||tabButton.dataset.tab!=='write'))writingReturnButton.hidden=true;"));
});

test('the AI launcher is hidden while a Menu 18 course panel is visible on mobile', () => {
  assert.ok(script.includes("host.classList.toggle('course-panel-open',visible)"));
  assert.ok(widget.includes(':host(.course-panel-open) .launcher-wrap'));
  assert.ok(widget.includes('@media(max-width:700px)'));
  assert.ok(widget.includes('@media(max-width:1024px){:host(.course-panel-open) .launcher-wrap{display:none!important}}'));
});

test('HSK 7-9 is precached as an optional asset so first offline open works', () => {
  const optional = sw.match(/const OPTIONAL_APP_FILES = \[([\s\S]*?)\];/)[1];
  const required = sw.match(/const REQUIRED_APP_FILES = \[([\s\S]*?)\];/)[1];
  assert.ok(optional.includes('hsk7-9-course-lessons.json'));
  assert.ok(!required.includes('hsk7-9-course-lessons.json'));
});

test('writing CTA switches to Menu 7 and opens the whole lesson writing list with a return button', () => {
  assert.ok(script.includes("document.querySelector('.tab[data-tab=\"write\"]')?.click();window.setTimeout(()=>window.__BVTMenu18OpenWriting(writingWords),0);"));
  assert.ok(script.includes("writingReturnButton.textContent='← Quay lại '+lessonDisplay(activeLessonNumber);writingReturnButton.hidden=false;"));
});

test('HSK 5 and HSK 6 quizzes do not repeat an identical option set inside a lesson', () => {
  for (const level of [5, 6]) {
    const course = JSON.parse(read(`data/hsk${level}-course-lessons.json`));
    for (const lesson of course.lessons) {
      const sets = lesson.quiz.map(question => JSON.stringify(question[1]));
      assert.equal(new Set(sets).size, sets.length, `HSK ${level} lesson ${lesson.n} repeats a quiz option set`);
      for (const question of lesson.quiz) {
        assert.ok(Number.isInteger(question[2]) && question[2] >= 0 && question[2] < question[1].length, `HSK ${level} lesson ${lesson.n} has an invalid answer index`);
        assert.equal(new Set(question[1]).size, question[1].length, `HSK ${level} lesson ${lesson.n} has duplicate options`);
      }
    }
  }
});
