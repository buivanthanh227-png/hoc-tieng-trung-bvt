'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const sw = read('sw.js');
const deploy = read('.github/workflows/deploy-pages.yml');
const expected = {3:{words:500,grammar:96,uniqueGrammar:96},4:{words:1000,grammar:105,uniqueGrammar:95},5:{words:1600,grammar:75,uniqueGrammar:70},6:{words:1800,grammar:75,uniqueGrammar:50}};
const courses = Object.fromEntries(Object.keys(expected).map(level => [level, JSON.parse(read('data/hsk'+level+'-course-lessons.json'))]));

test('HSK 3–6 each has 15 lessons and the complete unique vocabulary set', () => {
  for (const [level, limits] of Object.entries(expected)) {
    const course = courses[level];
    assert.equal(course.level, Number(level));
    assert.equal(course.lessons.length, 15);
    assert.deepEqual(course.lessons.map(x => x.n), Array.from({length:15}, (_,i)=>i+1));
    assert.equal(course.totalVocabulary, limits.words);
    const words = course.lessons.flatMap(x => x.words);
    assert.equal(words.length, limits.words);
    assert.equal(new Set(words.map(x => String(x[0]))).size, limits.words, 'Duplicate vocabulary ID in HSK '+level);
    assert.ok(words.every(x => x[0] && x[1] && x[2] && x[3]));
    const grammar = course.lessons.flatMap(x => x.grammar);
    assert.equal(grammar.length, limits.grammar);
    assert.equal(new Set(grammar.map(x => x.title)).size, limits.uniqueGrammar);
    assert.ok(course.lessons.every(x => x.dialogues.length === 3 && x.listening && x.reading && x.quiz.length >= 5 && x.writing.length >= 4));
  }
});

test('Menu 18 exposes HSK 3–6 as data-backed levels and loads their own lessons', () => {
  assert.match(script, /const HSK_COURSE_CONFIG=\{'3':\{url:'\.\/data\/hsk3-course-lessons\.json/);
  assert.match(script, /function loadHskLevel\(level\)/);
  assert.match(script, /if\(!\['1','2','3','4','5','6'\]\.includes\(active\)\)return/);
  assert.match(script, /active==='1'\?await loadLessonData\(\):await loadHskLevel\(active\)/);
  assert.match(script, /if\(active!=='1'\|\|activeLessonNumber>1\)\{renderOtherLesson\(\);return;/);
});

test('The generic renderer builds all 11 lesson sections for HSK 3, 4, 5 and 6 data', () => {
  const start = script.indexOf('function renderOtherLesson(){');
  const end = script.indexOf('\nfunction render(){', start);
  assert.ok(start >= 0 && end > start, 'Missing shared lesson renderer');
  const renderer = script.slice(start, end) + '\nrenderOtherLesson();';
  for (const [level, course] of Object.entries(courses)) {
    const target = {innerHTML:''};
    const sandbox = {
      activeLessonData: course.lessons[0],
      active: level,
      activeLessonNumber: 1,
      SOURCE: 'https://example.test/hsk1',
      SOURCE2: 'https://example.test/hsk2',
      lesson: target,
      navActions: () => '<div class="course-nav-actions"><button data-next-lesson>Bài tiếp theo →</button></div>',
      esc: value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
    };
    vm.runInNewContext(renderer, sandbox);
    for (let part=1;part<=11;part++) assert.ok(target.innerHTML.includes('data-course-part="'+part+'"'), 'HSK '+level+' missing part '+part);
    assert.ok(target.innerHTML.includes('HSK'+level+'.Bài1'));
    assert.ok(target.innerHTML.includes('data-next-lesson'));
  }
});

test('HSK 3–6 assets are included in Pages packaging and the offline shell', () => {
  for (const [level,version] of [[3,'b'],[4,'f'],[5,'g'],[6,'g']]) {
    assert.ok(sw.includes('./data/hsk'+level+'-course-lessons.json?v=hsk'+level+'-course-20261217'+version));
    assert.ok(deploy.includes('data/hsk'+level+'-course-lessons.json'));
  }
  assert.match(sw, /hoc-trung-app-shell-v43-0-menu18-clean-layout-20261217f/);
});
