'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const askAiIconSource = script.match(/const ASK_AI_ICON[\s\S]*?<\/svg>';/)[0];
const sw = read('sw.js');
const deploy = read('.github/workflows/deploy-pages.yml');
const expected = {3:{words:500,grammar:96,uniqueGrammar:96},4:{words:1000,grammar:105,uniqueGrammar:95},5:{words:1600,grammar:70,uniqueGrammar:70},6:{words:1800,grammar:75,uniqueGrammar:75}};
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
  assert.match(script, /if\(!LEVELS\.includes\(active\)\)return/);
  assert.ok(script.includes("const LEVELS=['1','2','3','4','5','6','7','8','9']"));
  assert.match(script, /withTimeout\(active==='2'\?loadHsk2Data\(\):active==='1'\?loadLessonData\(\):loadHskLevel\(active\),courseTimeout\(active\)\)/);
  assert.match(script, /function render\(\)\{renderOtherLesson\(\);\}/);
});

test('The generic renderer builds ten shared lesson sections for HSK 3, 4, 5 and 6 data', () => {
    const posStart = script.indexOf('const COURSE_POS_MAP');
  const posFn = script.indexOf('function coursePosVi(', posStart);
  const posEnd = script.indexOf('\n', posFn);
  const nestedHelpers = ['function pyLine(', 'function grammarExamples(', 'function grammarAudioText('].map(marker => {
    const from = script.indexOf(marker);
    assert.ok(from >= 0, 'Missing renderer helper ' + marker);
    return script.slice(from, script.indexOf('\n', from));
  });
  assert.ok(posStart >= 0 && posFn > posStart && posEnd > posFn, 'Missing POS helper');
  const helpers = script.slice(posStart, posEnd) + '\n' + nestedHelpers.join('\n') + '\n';
const start = script.indexOf('function renderOtherLesson(){');
  const end = script.indexOf('\nfunction render(){', start);
  assert.ok(start >= 0 && end > start, 'Missing shared lesson renderer');
  const renderer = helpers + script.slice(start, end) + '\nrenderOtherLesson();';
  for (const [level, course] of Object.entries(courses)) {
    const target = {innerHTML:''};
    const sandbox = {
      activeLessonData: course.lessons[0],
      active: level,
      activeLessonNumber: 1,
      SOURCE: 'https://example.test/hsk1',
      SOURCE2: 'https://example.test/hsk2',
      lesson: target,
      COURSE_SECTIONS: {1:'Mục tiêu',2:'Từ vựng',3:'Phát âm',4:'Ngữ pháp',5:'Hội thoại',6:'Nghe',7:'Đọc',8:'Ôn tập',9:'Quiz',10:'Audio',11:'Viết luận',12:'Dịch',13:'Nói'},
      courseGroupLabel: () => 'HSK ' + level,
      lessonDisplay: () => 'HSK ' + level + ' · Bài 1/15',
      navActions: () => '<div class="course-nav-actions"><button data-next-lesson>Bài tiếp theo →</button></div>',
      esc: value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
    };
    vm.runInNewContext(askAiIconSource + renderer, sandbox);
    for (let part=1;part<=10;part++) assert.ok(target.innerHTML.includes('data-course-part="'+part+'"'), 'HSK '+level+' missing part '+part);
    assert.ok(target.innerHTML.includes('HSK ' + level + ' · Bài 1/15'));
    assert.ok(target.innerHTML.includes('data-next-lesson'));
  }
});

test('HSK 3–6 assets are included in Pages packaging and the offline shell', () => {
  const expectedAssets = [
    './data/hsk3-course-lessons.json?v=hsk3-course-20261220-remediation-a',
    './data/hsk4-course-lessons.json?v=hsk4-course-20261220-remediation-a',
    './data/hsk5-course-lessons.json?v=hsk5-course-20261220-remediation-a',
    './data/hsk6-course-lessons.json?v=hsk6-course-20261220-remediation-a'
  ];
  for (const asset of expectedAssets) assert.ok(sw.includes(asset), 'Missing offline asset '+asset);
  for (const level of [3,4,5,6]) assert.ok(deploy.includes('data/hsk'+level+'-course-lessons.json'));
  assert.match(sw, /hoc-trung-app-shell-v43-0-hsk-writing-modal-20270101y/);
});


test('HSK 6 titles, objectives, reading headings and assessments are level-specific', () => {
  const hsk5 = courses[5], hsk6 = courses[6];
  assert.equal(hsk6.version, 'HSK6-15-lesson-content-v4-canonical-grammar-with-hsk5-review-20261219');
  assert.equal(hsk6.lessons.length, 15);
  const unique = key => new Set(hsk6.lessons.map(lesson => key(lesson))).size;
  assert.equal(unique(lesson => lesson.title), 15, 'HSK 6 lesson titles must be distinct');
  assert.equal(unique(lesson => lesson.vi), 15, 'HSK 6 Vietnamese titles must be distinct');
  assert.equal(unique(lesson => lesson.theme), 15, 'HSK 6 themes must be distinct');
  assert.equal(unique(lesson => JSON.stringify(lesson.goals)), 15, 'HSK 6 objectives must be topic-specific');
  assert.equal(unique(lesson => lesson.reading.title), 15, 'HSK 6 reading headings must be distinct');
  assert.equal(unique(lesson => lesson.listening.question), 15, 'HSK 6 listening questions must be distinct');
  assert.equal(unique(lesson => JSON.stringify(lesson.quiz)), 15, 'HSK 6 quiz banks must be distinct');
  for (let index = 0; index < 15; index++) {
    const five = hsk5.lessons[index], six = hsk6.lessons[index];
    assert.notEqual(six.title, five.title, 'HSK 6 title duplicates HSK 5 lesson '+(index+1));
    assert.notEqual(six.vi, five.vi, 'HSK 6 Vietnamese title duplicates HSK 5 lesson '+(index+1));
    assert.notEqual(six.theme, five.theme, 'HSK 6 theme duplicates HSK 5 lesson '+(index+1));
    assert.notDeepEqual(six.goals, five.goals, 'HSK 6 objectives duplicate HSK 5 lesson '+(index+1));
    assert.notEqual(six.reading.title, five.reading.title, 'HSK 6 reading heading duplicates HSK 5 lesson '+(index+1));
    assert.notEqual(six.listening.question, five.listening.question, 'HSK 6 listening question duplicates HSK 5 lesson '+(index+1));
    assert.notDeepEqual(six.quiz, five.quiz, 'HSK 6 quiz duplicates HSK 5 lesson '+(index+1));
    assert.equal(six.quiz.length, 5);
    for (const [questionIndex, question] of six.quiz.entries()) {
      assert.equal(question[1].length, 3, 'HSK 6 lesson '+(index+1)+' question '+(questionIndex+1)+' needs three options');
      assert.ok(question[2] >= 0 && question[2] < 3, 'Invalid answer index');
      if (questionIndex > 0) {
        assert.equal(question[5].length, 3, 'Grammar question Pinyin options must align');
        const correct = question[1][question[2]];
        const grammar = six.grammar.find(item => item.zh === correct);
        assert.ok(grammar, 'Correct quiz answer must come from this lesson grammar');
        assert.equal(question[5][question[2]], grammar.py, 'Correct option Pinyin must match its grammar example');
      }
    }
    assert.ok(six.dialogues[0].lines[0][3].includes(six.vi), 'Lead translation must name the correct HSK 6 topic');
  }
});

test('HSK 3 quiz answers are balanced and the repaired content remains linked to CTI', () => {
  const course=courses[3], positions=[0,0,0];
  for (const lesson of course.lessons) {
    for (const q of lesson.quiz) positions[q[2]]++;
    for (const word of lesson.words) assert.doesNotMatch(word[1], /\d$/, 'Hanzi headword contains a numeric suffix');
    for (const grammar of lesson.grammar) {
      const ref=String(grammar.note).match(/CTI\s*#\s*(\d+)/i);
      assert.ok(ref && Number(ref[1])===grammar.id, 'Grammar ID must match its cited CTI record');
    }
  }
  assert.deepEqual(positions,[30,30,30]);
  assert.equal(course.lessons[11].quiz[1][1][course.lessons[11].quiz[1][2]],'接');
  assert.match(course.lessons[6].quiz[2][0],/秋天很凉快/);
  assert.equal(course.lessons[2].grammar[6].zh,'我们分开三年了。');
  assert.equal(course.lessons[10].grammar[5].zh,'他迟到让经理很生气。');
  assert.match(course.lessons[4].listening.py,/dàyī/);
  assert.equal(course.lessons[4].words.find(word => word[0] === '968')[3], 'lớn lên; trưởng thành');
  assert.ok(course.lessons[3].dialogues.flatMap(d=>d.lines).some(line=>line[2].includes('chángchang')));
});


test('HSK 3 has full source-aligned coverage for all 500 vocabulary IDs', () => {
  const course = courses[3];
  const dictionary = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
  const byId = new Map(dictionary.records.map(item => [String(item.id), item]));
  const words = course.lessons.flatMap(lesson => lesson.words);
  assert.equal(words.length, 500);
  assert.equal(new Set(words.map(word => String(word[0]))).size, 500);
  for (const word of words) {
    const source = byId.get(String(word[0]));
    assert.ok(source, 'Missing HSK dictionary ID ' + word[0]);
    assert.equal(word[1], String(source.word).replace(/\d+$/, ''), 'Hanzi mismatch for ID ' + word[0]);
    assert.equal(word[2], source.pinyin, 'Pinyin mismatch for ID ' + word[0]);
    assert.match(source.levelName, /^三级/, 'Vocabulary ID ' + word[0] + ' is not primarily HSK 3');
  }
});

test('HSK 3 has 96 unique grammar entries linked to the canonical Menu 1.3 bank', () => {
  const course = courses[3];
  const canonical = JSON.parse(read('data/menu1-grammar-593-vi.json'));
  const byId = new Map(canonical.records.map(item => [item.id, item]));
  const items = course.lessons.flatMap(lesson => lesson.grammar);
  assert.equal(items.length, 96);
  assert.equal(new Set(items.map(item => item.id)).size, 96);
  for (const item of items) {
    const source = byId.get(item.id);
    assert.ok(source, 'Missing canonical grammar ID ' + item.id);
    assert.equal(source.level, 3, 'Grammar ID ' + item.id + ' must be HSK 3');
    assert.match(item.note, new RegExp('CTI\\s*#\\s*' + item.id + '\\b'));
  }
});

test('HSK 3 repairs keep dialogue, reading and listening Pinyin usable and consistent', () => {
  const course = courses[3];
  for (const lesson of course.lessons) {
    for (const dialogue of lesson.dialogues) {
      for (const line of dialogue.lines) {
        assert.ok(line[1] && line[2] && line[3]);
        assert.match(line[2], /^[A-ZÀ-Ỹ]/, 'Dialogue Pinyin must start with an uppercase initial: ' + line[1]);
      }
    }
    assert.ok(lesson.reading.zh && lesson.reading.py && lesson.reading.vi, 'Reading must have Hanzi, Pinyin and Vietnamese');
    assert.ok(lesson.listening.zh && lesson.listening.py && lesson.listening.question, 'Listening must have Hanzi, Pinyin and a question');
    assert.equal(lesson.listening.options.length, 3, 'Listening must have three answer options');
  }
  assert.equal(course.lessons[0].dialogues[2].lines[2][1], '他们是什么时候开始交往的？');
  assert.equal(course.lessons[0].dialogues[2].lines[3][1], '他们去年春天开始交往的。');
  assert.equal(course.lessons[1].dialogues[0].lines[1][2], 'Tā gèzi bù gāo, tóufà hěn cháng, shì hēisè de.');
  assert.match(course.lessons[1].reading.zh, /不过很喜欢画画和跳舞/);
  assert.match(course.lessons[1].reading.py, /cónglái bù zháojí/);
  assert.match(course.lessons[2].reading.py, /wǒ qǐ de hěn zǎo/);
  assert.match(course.lessons[3].dialogues[1].lines[1][2], /^Hǎo,/);
  assert.match(course.lessons[4].reading.zh, /更合适的裙子/);
  assert.match(course.lessons[6].reading.zh, /小树也慢慢长高了/);
  assert.match(course.lessons[6].reading.py, /zhǎng gāo/);
  assert.match(course.lessons[6].listening.py, /xiàtiān què hěn cháng/);
  assert.match(course.lessons[10].grammar.find(item => item.id === 202).py, /hěn cháng shíjiān/);
  assert.match(course.lessons[13].reading.py, /hěn cháng de lìshǐ/);
  assert.match(course.lessons[14].dialogues[0].lines[1][1], /如果下雨/);
});

test('HSK 4 readings are independent texts, Pinyin matches Chinese lines and quiz keys are balanced', () => {
  const course=courses[4], positions=[0,0,0];
  for (const lesson of course.lessons) {
    for (const q of lesson.quiz) positions[q[2]]++;
    assert.ok(lesson.reading.title && lesson.reading.titlePinyin && lesson.reading.zh && lesson.reading.py && lesson.reading.vi);
    assert.notEqual(lesson.reading.zh,lesson.dialogues[0].lines.map(line=>line[1]).join(' '));
    assert.ok(lesson.grammar.every(grammar=>grammar.id===undefined || grammar.id!==0),
      'HSK4 must not expose placeholder grammar ID 0');
    for (const dialogue of lesson.dialogues) for (const line of dialogue.lines) {
      assert.ok(line[1] && line[2]);
      assert.ok(!/^xiǎo lín[, ]/.test(String(line[2]).toLowerCase()),
        'Dialogue Pinyin must not repeat an unspoken speaker name');
    }
  }
  assert.deepEqual(positions,[25,25,25]);
  assert.doesNotMatch(course.lessons[0].quiz[0][1][course.lessons[0].quiz[0][2]],/^啊$/);
  assert.match(course.lessons[0].quiz[1][1].join(' '),/因为时间紧，所以我们先确认重点。/);
  assert.match(course.lessons[0].quiz[1][1].join(' '),/虽然时间紧，但是我们先确认重点。/);
  assert.match(course.lessons[0].quiz[1][1].join(' '),/如果时间紧，我们就先确认重点。/);
});


test('HSK5 and HSK6 have independent, lesson-specific learning content', () => {
  const hsk5 = courses[5], hsk6 = courses[6];
  assert.equal(hsk5.version, 'HSK5-15-lesson-content-v3-canonical-grammar-20261219');
  assert.equal(hsk6.version, 'HSK6-15-lesson-content-v4-canonical-grammar-with-hsk5-review-20261219');
  for (const [level, course, goalCount] of [[5,hsk5,4],[6,hsk6,5]]) {
    assert.equal(new Set(course.lessons.map(x => JSON.stringify(x.goals))).size, 15);
    assert.ok(course.lessons.every(x => x.goals.length === goalCount));
    assert.equal(new Set(course.lessons.map(x => x.reading.zh)).size, 15);
    assert.equal(new Set(course.lessons.map(x => x.listening.zh)).size, 15);
    for (let slot = 0; slot < 3; slot++) {
      const texts = course.lessons.map(x => x.dialogues[slot].lines.map(line => line[1]).join(' '));
      assert.equal(new Set(texts).size, 15, 'HSK '+level+' dialogue '+(slot+1)+' must be unique');
    }
    const positions = [0,0,0];
    for (const lesson of course.lessons) {
      assert.ok(lesson.reading.py && lesson.reading.titlePinyin && lesson.listening.py);
      for (const q of lesson.quiz) {
        assert.equal(q[1].length, 3);
        assert.ok(q[2] >= 0 && q[2] < 3);
        positions[q[2]]++;
      }
    }
    assert.deepEqual(positions, [25,25,25], 'HSK '+level+' answer positions must be balanced');
    if (level === 5) {
      assert.equal(new Set(course.lessons.map(x => JSON.stringify(x.quiz))).size, 15);
    }
  }
  for (let i = 0; i < 15; i++) {
    assert.notEqual(hsk6.lessons[i].title, hsk5.lessons[i].title);
    assert.ok(!hsk6.lessons[i].title.startsWith(hsk5.lessons[i].title));
    assert.notEqual(hsk6.lessons[i].vi, hsk5.lessons[i].vi);
    assert.notEqual(hsk6.lessons[i].theme, hsk5.lessons[i].theme);
  }
});

test('HSK5-6 grammar maps to canonical Menu 1.3 IDs with distinct level progression', () => {
  const canonical = JSON.parse(read('data/menu1-grammar-593-vi.json')).records;
  const byId = new Map(canonical.map(item => [item.id, item]));
  const five = courses[5].lessons.flatMap(x => x.grammar);
  const six = courses[6].lessons.flatMap(x => x.grammar);
  const fiveCore = five.filter(x => x.sourceLevel === 5);
  const sixCore = six.filter(x => x.sourceLevel === 6);
  const sixReview = six.filter(x => x.sourceLevel === 5 && x.review === true);
  assert.equal(fiveCore.length, 70);
  assert.equal(new Set(fiveCore.map(x => x.id)).size, 70);
  assert.equal(sixCore.length, 50);
  assert.equal(new Set(sixCore.map(x => x.id)).size, 50);
  assert.equal(sixReview.length, 25);
  assert.equal(new Set(sixReview.map(x => x.id)).size, 25);
  assert.ok(five.every(x => x.sourceLevel === 5), 'HSK5 may only contain HSK5 grammar');
  assert.ok(six.every(x => [5,6].includes(x.sourceLevel)), 'HSK6 contains an unknown grammar source level');
  assert.equal(new Set(six.map(x => x.id)).size, 75, 'HSK6 core and review points must not duplicate');
  for (const item of [...five, ...six]) {
    const ref = byId.get(item.id);
    assert.ok(ref, 'Grammar ID is absent from canonical Menu 1.3: '+item.id);
    assert.equal(item.title, ref.grammar);
    assert.equal(item.sourceLevel, ref.level);
    assert.equal(item.zh, ref.examples[0].zh);
    assert.equal(item.py, ref.examples[0].pinyin);
    assert.equal(item.note, ref.grammarVi);
    assert.ok(item.vi);
  }
  for (const course of [courses[5], courses[6]]) {
    for (const lesson of course.lessons) {
      assert.ok(lesson.grammar.length >= 4);
      for (let q = 1; q <= 4; q++) {
        const question = lesson.quiz[q];
        const correct = lesson.grammar.find(g => g.zh === question[1][question[2]]);
        assert.ok(correct, 'Grammar quiz answer is not in lesson '+lesson.n);
        assert.equal(question[5][question[2]], correct.py);
      }
    }
  }
});

test('HSK 4 vocabulary is learner-facing and free of dictionary artifacts', () => {
  const words = courses[4].lessons.flatMap(lesson => lesson.words);
  assert.equal(words.length, 1000);
  assert.equal(new Set(words.map(word => String(word[0]))).size, 1000);
  for (const [id, hanzi, pinyin, meaning] of words) {
    assert.ok(id && hanzi && pinyin && meaning, 'Incomplete HSK4 word record: '+id);
    assert.doesNotMatch(String(hanzi), /\d$/, 'HSK4 headword contains a numeric suffix: '+hanzi);
    assert.ok(!String(meaning).startsWith('·'), 'HSK4 meaning starts with a dictionary bullet: '+hanzi);
    assert.ok(!/chưa có mục khớp|viết tắt của|biến thể|LT:|Lượng từ:|\||\[[a-z0-9 ]+\]/i.test(meaning),
      'Raw dictionary artifact in HSK4 word '+hanzi+': '+meaning);
  }
});

test('HSK 4 writing characters are clean and Pinyin matches the lesson word', () => {
  for (const lesson of courses[4].lessons) {
    assert.equal(lesson.writing.length, lesson.writingPinyin.length);
    const byHanzi = new Map(lesson.words.map(word => [word[1], word[2]]));
    for (let i = 0; i < lesson.writing.length; i++) {
      const character = lesson.writing[i];
      assert.doesNotMatch(String(character), /\d$/, 'HSK4 writing id has a numeric suffix in lesson '+lesson.n);
      if (byHanzi.has(character)) assert.equal(lesson.writingPinyin[i], byHanzi.get(character),
        'HSK4 writing Pinyin must match word Pinyin for '+character+' in lesson '+lesson.n);
    }
  }
});

test('HSK 4 grammar examples carry Vietnamese translations and recall mirrors them', () => {
  const grammar = courses[4].lessons.flatMap(lesson => lesson.grammar);
  assert.equal(grammar.length, 105);
  assert.equal(new Set(grammar.map(item => item.zh)).size, 95);
  const banned = ['这项工作无论大小都要认真。','我们一边走一边讨论。','你先看一看再决定。',
    '今天也得完成，不完成也得完成。','这部电影感人极了。'];
  for (const item of grammar) {
    assert.ok(item.vi && item.vi.length > 8, 'HSK4 grammar needs a sentence translation: '+item.zh);
    assert.notEqual(item.vi, item.title, 'HSK4 grammar vi must translate the example, not repeat the label');
    assert.ok(!banned.includes(item.zh), 'HSK4 grammar example does not match its structure: '+item.title);
  }
  for (const lesson of courses[4].lessons) {
    for (let i = 0; i < lesson.recall.length; i++) {
      assert.equal(lesson.recall[i][0], lesson.grammar[i].vi, 'Recall prompt must be the Vietnamese meaning');
      assert.equal(lesson.recall[i][1], lesson.grammar[i].zh, 'Recall answer must be the grammar example');
    }
  }
});

test('HSK 4 dialogues, listening and quiz questions are lesson-specific', () => {
  const course = courses[4];
  for (let slot = 0; slot < 3; slot++) {
    const texts = course.lessons.map(lesson => lesson.dialogues[slot].lines.map(line => line[1]).join(' '));
    assert.equal(new Set(texts).size, 15, 'HSK4 dialogue '+(slot+1)+' is reused across lessons');
  }
  const listening = course.lessons.map(lesson => lesson.listening.zh);
  assert.equal(new Set(listening).size, 15, 'HSK4 listening passages must be lesson-specific');
  const listenAnswers = [0,0,0];
  for (const lesson of course.lessons) {
    assert.equal(lesson.listening.options.length, 3);
    assert.ok(lesson.listening.answer >= 0 && lesson.listening.answer < 3);
    listenAnswers[lesson.listening.answer]++;
  }
  assert.deepEqual(listenAnswers, [5,5,5], 'HSK4 listening answers must be balanced');
  for (const qi of [2,3,4]) {
    const questions = course.lessons.map(lesson => JSON.stringify(lesson.quiz[qi]));
    assert.equal(new Set(questions).size, 15, 'HSK4 quiz question '+(qi+1)+' is reused across lessons');
  }
  const positions = [0,0,0];
  for (const lesson of course.lessons) {
    assert.equal(lesson.quiz.length, 5);
    for (const q of lesson.quiz) {
      assert.equal(q[1].length, 3);
      assert.ok(q[2] >= 0 && q[2] < 3);
      positions[q[2]]++;
    }
  }
  assert.deepEqual(positions, [25,25,25], 'HSK4 quiz answers must be balanced');
});

test('HSK 4 pronunciation examples are real sentences that use the headword', () => {
  const meta = /请先读|注意.*声调和词义|学会.*以后，试着用它表达/;
  for (const lesson of courses[4].lessons) {
    assert.equal(lesson.pronunciation.length, 3);
    for (const item of lesson.pronunciation) {
      assert.ok(String(item[2]).includes(String(item[0])), 'Pronunciation example must use '+item[0]);
      assert.doesNotMatch(String(item[2]), meta, 'Pronunciation example is still a meta instruction');
      assert.ok(item[4] && item[4].length > 5, 'Pronunciation example needs a Vietnamese translation');
    }
  }
});
