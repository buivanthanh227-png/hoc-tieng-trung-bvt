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
const vocab = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
const course = JSON.parse(read('data/hsk2-course-lessons.json'));

test('HSK 2 lesson runtime parses and uses the New HSK Course 2 source', () => {
  assert.doesNotThrow(() => new vm.Script(script));
  assert.equal(course.level, 2);
  assert.ok(course.sourceStatus, 'Source status remains metadata, not learner-facing UI');
  assert.match(script, /const HSK2_URL='\.\/data\/hsk2-course-lessons\.json/);
  assert.match(script, /function loadHsk2Data\(/);
  assert.ok(script.includes("window.addEventListener('click',event=>{const rawTarget=event.target;const target=rawTarget&&typeof rawTarget.closest==='function'?rawTarget:rawTarget?.parentElement;if(!target||!panel.contains(target)||typeof target.closest!=='function')return;event.stopPropagation();event.stopImmediatePropagation();"));
  assert.match(script, /withTimeout\(active==='2'\?loadHsk2Data\(\)/);
});

test('HSK 2 has all 15 textbook lessons in the approved printed order', () => {
  assert.equal(course.lessons.length, 15);
  assert.deepEqual(course.lessons.map(x => x.n), Array.from({length:15}, (_,i)=>i+1));
  assert.deepEqual(course.lessons.map(x => x.title), [
    '她请我们吃了北京烤鸭','还是打车去北大吧','我想去西安旅游','你穿红色的很好看',
    '第一次去中国朋友家','小雪，生日快乐！','他篮球打得很好','虽然你忘了，但是我记得',
    '我去买杯奶茶','就要考试了','我最喜欢吃中国菜','这里比北京冷多了',
    '我们爱上中文课','一个人过年多没意思啊','我想再去一次中国'
  ]);
});

test('All 200 HSK 2 words map one-to-one to official BVT vocabulary IDs 301–500', () => {
  const words = course.lessons.flatMap(x => x.words);
  assert.equal(words.length, 200);
  assert.equal(new Set(words.map(x => x[0])).size, 200);
  for (const [id, word, pinyin, meaning] of words) {
    assert.ok(id && word && pinyin && meaning, 'Incomplete HSK 2 vocabulary row: '+id);
    const record = vocab.records.find(x => String(x.id) === id);
    assert.ok(record, 'Unknown HSK ID '+id);
    assert.equal(String(record.word).replace(/[0-9]+$/, ''), word, 'Wrong headword for ID '+id);
    assert.ok(Number(id) >= 301 && Number(id) <= 500);
  }
});

test('Every HSK 2 lesson retains course data after removing the duplicate handwriting section', () => {
  for (const lesson of course.lessons) {
    assert.ok(lesson.goals.length >= 3);
    assert.ok(lesson.words.length >= 10);
    assert.equal(lesson.pronunciation.length, 3);
    assert.equal(lesson.grammar.length, 3);
    assert.equal(lesson.dialogues.length, 3);
    assert.ok(lesson.dialogues.every(d => d.lines.length >= 3));
    assert.ok(lesson.listening.zh && lesson.listening.question);
    assert.equal(lesson.listening.options.length, 3);
    assert.ok(lesson.reading.zh && lesson.reading.vi);
    assert.ok(lesson.recall.length >= 4);
    assert.equal(lesson.quiz.length, 5);
    assert.ok(lesson.writing.length >= 4);
    assert.ok(lesson.words.every(w => !w[3].startsWith('từ vựng HSK 2')));
  }
  assert.equal(course.lessons.reduce((n,x)=>n+x.grammar.length,0),45);
  assert.equal(course.lessons.reduce((n,x)=>n+x.words.length,0),200);
});

test('HSK 1-6 use the exact Menu 1.2 palette and HSK 7-9 groups keep distinct identity colours', () => {
  const expected = {'1':'#6b21a8','2':'#0f766e','3':'#be185d','4':'#4d7c0f','5':'#a21caf','6':'#854d0e','7':'#3730a3','8':'#c2410c','9':'#334155'};
  assert.notEqual(expected['9'], expected['2'], 'C3 must use a colour distinct from HSK 2');
  for (const [level, color] of Object.entries(expected)) {
    assert.match(script, new RegExp("'"+level+"':\\{main:'"+color.replace('#','\\#')+"'"), 'Wrong Menu 1.2 color for HSK '+level);
  }
  assert.match(script, /LEVEL_THEME_STYLE/);
  assert.match(script, /--course-main/);
  assert.match(script, /function handleCourseClick\(e\)\{e\.stopPropagation\(\)/);
  assert.doesNotMatch(script, /document\.documentElement\.style\.setProperty\('--red'/);
  assert.doesNotMatch(script, /tab\.style\.setProperty\('--menu-color'/);
  assert.ok(script.includes("window.addEventListener('click',event=>{const rawTarget=event.target;const target=rawTarget&&typeof rawTarget.closest==='function'?rawTarget:rawTarget?.parentElement;if(!target||!panel.contains(target)||typeof target.closest!=='function')return;event.stopPropagation();event.stopImmediatePropagation();"));
  assert.doesNotMatch(script, /bindLessonButtons\(\)/);
  assert.match(script, /data-course-play-all/);
  assert.match(script, /window\.__BVTMenu18Speak\(/);
  assert.match(script, /window\.__BVTMenu18OpenWriting\(/);
  assert.match(script, /data-listen-answer/);
  assert.match(script, /currentRecall\[Number\(input\.dataset\.recall\)\]\?\.\[1\]/);
  assert.match(script, /currentQuiz\[Number\(a\.closest/);
});

test('HSK lesson rows use isolated delegated navigation for HSK 1 and HSK 2', () => {
  assert.match(script, /function handleCourseClick\(e\)\{/);
  assert.ok(script.includes("const openLesson=target.closest('[data-open-lesson]');if(openLesson){open(Number(openLesson.dataset.openLesson));return;}"));
  assert.ok(script.includes("window.addEventListener('click',event=>{const rawTarget=event.target;const target=rawTarget&&typeof rawTarget.closest==='function'?rawTarget:rawTarget?.parentElement;if(!target||!panel.contains(target)||typeof target.closest!=='function')return;event.stopPropagation();event.stopImmediatePropagation();"));
  assert.doesNotMatch(script, /bindLessonButtons/);
  assert.doesNotMatch(script, /lesson\.addEventListener\('click'/);
});

test('HSK 2 lesson renderer produces the ten shared lesson sections', () => {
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
  const start = script.indexOf('function renderOtherLesson()');
  const end = script.indexOf('function render()', start);
  assert.ok(start >= 0 && end > start, 'Missing generic lesson renderer');
  const target = {innerHTML: ''};
  const sandbox = {
    activeLessonData: course.lessons[0],
    SOURCE: 'https://bdemy.co/library/new-hsk-course-1-textbook/read',
    SOURCE2: 'https://bdemy.co/library/new-hsk-course-2-textbook/read',
    esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); },
    lesson: target,
    active: '2',
    COURSE_SECTIONS: {1:'Mục tiêu',2:'Từ vựng',3:'Phát âm',4:'Ngữ pháp',5:'Hội thoại',6:'Nghe',7:'Đọc',8:'Ôn tập',9:'Luyện viết',10:'Quiz',11:'Audio',12:'Viết luận',13:'Dịch',14:'Nói'},
    courseGroupLabel() { return 'HSK 2'; },
    lessonDisplay() { return 'HSK 2 · Bài 1/15'; },
    navActions() { return '<div class="course-nav-actions"><button data-back>← Danh sách bài</button><button data-next-lesson>Bài tiếp theo →</button></div>'; }
  };
  vm.runInNewContext(askAiIconSource + helpers + script.slice(start, end) + 'renderOtherLesson();', sandbox);
  for (const part of Array.from({length:10}, (_,i)=>'data-course-part="'+(i+1)+'"')) {
    assert.ok(target.innerHTML.includes(part), 'Missing HSK 2 lesson part '+part);
  }
  assert.ok(target.innerHTML.includes('HSK 2 · Bài 1/15'));
  assert.ok(target.innerHTML.includes('Tā qǐng wǒmen chī le Běijīng kǎoyā'));
  assert.ok(target.innerHTML.includes('Wáng lǎoshī'));
  assert.ok(target.innerHTML.includes('Bài tiếp theo →'));
  assert.ok(target.innerHTML.includes('她请我们吃了北京烤鸭'));
  assert.ok(target.innerHTML.includes('ĐIỂM NGÔN NGỮ VÀ CẤU TRÚC'));
});

test('Menu 18 pronunciation actions stay inside the course and do not bubble to global navigation', () => {
  const start = script.indexOf('function handleCourseClick(e){');
  const end = script.indexOf("window.addEventListener('click',event=>{const rawTarget=event.target", start);
  assert.ok(start >= 0 && end > start, 'Missing isolated course click handler');
  const invoked = [];
  let stopped = false;
  const speaker = {dataset: {speak: '你好'}};
  const target = {closest(selector) { return selector === '[data-speak]' ? speaker : null; }};
  const sandbox = {window: {__BVTMenu18Speak(text, button) { invoked.push([text, button]); }}};
  const event = {target, stopPropagation() { stopped = true; }};
  vm.runInNewContext(script.slice(start, end) + 'handleCourseClick(event);', {...sandbox, event});
  assert.equal(stopped, true);
  assert.equal(invoked.length, 1);
  assert.equal(invoked[0][0], '你好');
});

test('Non-navigation lesson controls do not reveal the HSK lesson list', () => {
 const start=script.indexOf('function handleCourseClick(e){');
 const end=script.indexOf("window.addEventListener('click',event=>{const rawTarget=event.target",start);
 assert.ok(start>=0&&end>start);
 const calls=[];
 const list={hidden:true},lesson={hidden:false,querySelectorAll(){return[];}};
 const play={dataset:{coursePlayAll:'vocabulary'}},write={dataset:{writeWord:'你好'}};
 const listen={dataset:{listenAnswer:'0'},classList:{add(){},remove(){}},closest(s){return s==='[data-listen-question]'?listenNode:null;}};
 const feedback={textContent:'',innerHTML:''};
 const listenNode={querySelectorAll(){return[listen];},querySelector(){return feedback;}};
 const cases=[
  ['play all',{'[data-course-play-all]':play}],
  ['write',{'[data-write-word]':write}],
  ['listen answer',{'[data-listen-answer]':listen,'[data-listen-question]':listenNode}],
  ['recall input',{}]
 ];
 const runner=script.slice(start,end)+'handleCourseClick(event);';
 for(const [name,map] of cases){
  const target={closest(s){return map[s]||null;}};
  const event={target,stopped:false,stopPropagation(){this.stopped=true;}};
  const sandbox={
   window:{__BVTMenu18Speak(v){calls.push(['speak',v]);},__BVTMenu18OpenWriting(v){calls.push(['write',v]);}},
   esc(value){return String(value??'');},
   list,lesson,active:'2',activeLessonNumber:1,activeLessonData:{words:[['301','你好']],listening:{answer:0,why:'Đúng'}},
   writingReturnButton:{textContent:''},currentRecall:[],currentQuiz:[],
   lessonDisplay(){return 'HSK 2 · Bài 1/15';},saveCoursePosition(){},
   document:{querySelector(){return null;}},choose(){},open(){}
  };
  vm.runInNewContext(runner,{...sandbox,event});
  assert.equal(event.stopped,true,name+' must stop click bubbling');
  assert.equal(list.hidden,true,name+' must not reveal the lesson list');
  assert.equal(lesson.hidden,false,name+' must keep the lesson visible');
 }
 assert.deepEqual(calls,[['speak','你好'],['write','你好']]);
 assert.match(feedback.innerHTML,/Chính xác/);
});

test('HSK 1 lesson 1 has ten sections, with external audio last and no video or English label', () => {
  assert.match(script, /Array\.from\(\{length:10\}/);
  assert.ok(script.includes("const audio=part(10,'NGHE – AUDIO BÀI HỌC'"));
  assert.ok(script.indexOf("const quiz=part(9") < script.indexOf("const audio=part(10,'NGHE – AUDIO BÀI HỌC'"));
  assert.doesNotMatch(script, /VIDEO \/ HOẠT HÌNH|course-animation|TONGUE TWISTER/);
});

test('Data-driven HSK lessons put external audio after the quiz', () => {
  assert.ok(script.indexOf('const quiz=part(9') < script.indexOf("const audio=part(10,'NGHE – AUDIO BÀI HỌC'"));
  assert.ok(script.includes('quiz,audio'));
  assert.doesNotMatch(script, /VIDEO \/ HOẠT HÌNH|course-animation/);
});

test('HSK 2 is packaged and precached for first-load and offline use', () => {
  assert.match(sw, /hoc-trung-app-shell-v43-0-hsk-writing-modal-20270101y/);
  assert.match(sw, /'\.\/data\/hsk2-course-lessons\.json\?v=hsk2-course-20261220-remediation-a'/);
  assert.match(deploy, /cp data\/hsk2-course-lessons\.json site\/data\//);
  assert.match(deploy, /test -f site\/data\/hsk2-course-lessons\.json/);
});

test('HSK 2 Chinese content has non-empty Pinyin across every learner-facing section', () => {
  for (const lesson of course.lessons) {
    assert.ok(lesson.titlePinyin);
    assert.equal(lesson.goalsPinyin.length, lesson.goals.length);
    for (const grammar of lesson.grammar) {
      if (/[\u3400-\u9fff]/.test(grammar.title || '')) assert.ok(grammar.titlePinyin);
      if (/[\u3400-\u9fff]/.test(grammar.note || '')) assert.ok(grammar.notePinyin);
      if (/[\u3400-\u9fff]/.test(grammar.zh || '')) assert.ok(grammar.py);
      if (/[\u3400-\u9fff]/.test(grammar.vi || '')) assert.ok(grammar.viPinyin);
    }
    for (const item of lesson.pronunciation) {
      if (/[\u3400-\u9fff]/.test(item[1] || '')) assert.ok(item[6]);
      if (/[\u3400-\u9fff]/.test(item[2] || '')) assert.ok(item[5]);
      if (/[\u3400-\u9fff]/.test(item[4] || '')) assert.ok(item[7]);
    }
    for (const dialogue of lesson.dialogues) {
      if (/[\u3400-\u9fff]/.test(dialogue.title || '')) assert.ok(dialogue.titlePinyin);
      for (const line of dialogue.lines) {
      if (/[\u3400-\u9fff]/.test(line[0] || '')) assert.ok(line[4]);
      if (/[\u3400-\u9fff]/.test(line[1] || '')) assert.ok(line[2]);
      if (/[\u3400-\u9fff]/.test(line[3] || '')) assert.ok(line[5]);
      }
    }
    assert.ok(lesson.listening.py);
    if (/[\u3400-\u9fff]/.test(lesson.listening.question || '')) assert.ok(lesson.listening.questionPinyin);
    if (/[\u3400-\u9fff]/.test(lesson.listening.why || '')) assert.ok(lesson.listening.whyPinyin);
    for (let i=0;i<lesson.listening.options.length;i++) if (/[\u3400-\u9fff]/.test(lesson.listening.options[i] || '')) assert.ok(lesson.listening.optionsPinyin[i]);
    assert.ok(lesson.reading.py);
    if (/[\u3400-\u9fff]/.test(lesson.reading.title || '')) assert.ok(lesson.reading.titlePinyin);
    if (/[\u3400-\u9fff]/.test(lesson.reading.vi || '')) assert.ok(lesson.reading.viPinyin);
    for (const item of lesson.recall) {
      if (/[\u3400-\u9fff]/.test(item[0] || '')) assert.ok(item[3]);
      if (/[\u3400-\u9fff]/.test(item[1] || '')) assert.ok(item[2]);
    }
    for (const q of lesson.quiz) {
      if (/[\u3400-\u9fff]/.test(q[0] || '')) assert.ok(q[4]);
      for (let i=0;i<q[1].length;i++) if (/[\u3400-\u9fff]/.test(q[1][i] || '')) assert.ok(q[5][i]);
      if (/[\u3400-\u9fff]/.test(q[3] || '')) assert.ok(q[6]);
    }
    for (let i=0;i<lesson.writing.length;i++) assert.ok(lesson.writingPinyin[i]);
    for (const question of lesson.quiz) {
      if (/[\u3400-\u9fff]/.test(question[0] || '')) assert.ok(question[4]);
      for (let i=0;i<question[1].length;i++) if (/[\u3400-\u9fff]/.test(question[1][i] || '')) assert.ok(question[5][i]);
    }
  }
});

test('HSK 2 reading passages are coherent, lesson-specific and independent from dialogue templates', () => {
  const placeholder = /Đọc và hiểu câu theo ngữ cảnh của bài/i;
  const dialogueSet = new Set();
  for (const lesson of course.lessons) {
    assert.ok(lesson.reading.vi && !placeholder.test(lesson.reading.vi));
    assert.ok(lesson.reading.vi.length >= 35);
    assert.ok(lesson.reading.zh && lesson.reading.py);
    assert.ok((lesson.reading.zh.match(/[。！？]/g) || []).length >= 3,
      'Reading should contain a connected multi-sentence passage in lesson ' + lesson.n);
    assert.notEqual(lesson.reading.zh, lesson.dialogues[0].lines.map(line => line[1]).join(' '),
      'Reading must not reuse the main dialogue in lesson ' + lesson.n);
    for (const dialogue of lesson.dialogues.slice(1)) {
      const speakers = dialogue.lines.map(line => line[0]);
      assert.equal(new Set(speakers).size, 2, 'Extended dialogues must retain two alternating speakers in lesson ' + lesson.n);
      assert.equal(speakers[0], speakers[2]);
      assert.equal(speakers[1], speakers[3]);
      assert.ok(dialogue.lines.every(line => line[4]), 'Speaker Pinyin must be preserved in lesson ' + lesson.n);

      assert.equal(dialogue.lines.length, 4);
      const transcript = dialogue.lines.map(line => line[1]).join(' ');
      assert.ok(!dialogueSet.has(transcript), 'Extended dialogue is duplicated in lesson ' + lesson.n);
      dialogueSet.add(transcript);
      for (const line of dialogue.lines) {
        assert.ok(line[1] && line[2] && line[3]);
        assert.doesNotMatch(line[1], /^关于“|^你觉得“/,
          'Meta-topic dialogue template remains in lesson ' + lesson.n);
      }
    }
    assert.equal(lesson.grammar.some(grammar => grammar.id === 0), false,
      'Do not expose fake grammar-bank IDs in lesson ' + lesson.n);
    assert.equal(lesson.quiz.length, 5);
    for (const question of lesson.quiz) {
      assert.doesNotMatch(question[0], /Bài học này tập trung|Nghe hội thoại và chọn chủ đề|Hoàn thành việc học bài/);
      assert.ok(question[1].length === 3);
      const hasHanzi = question[1].map(option => Array.from(option).some(char => char >= '一' && char <= '龥'));
      assert.ok(hasHanzi.every(Boolean) || hasHanzi.every(value => !value),
        'Quiz options must not mix Hanzi and Vietnamese in lesson ' + lesson.n);
      assert.doesNotMatch(question[1].join(' '), /因为我很但是他|我昨天是学校吗/);
    }
    assert.ok(lesson.listening.options.every(option => !Array.from(option).some(char => char >= '一' && char <= '龥')),
      'Listening choices must use one language in lesson ' + lesson.n);
  }
  assert.equal(dialogueSet.size, 30);
});
test('HSK 2 quiz and listening answers are not always in the first option', () => {
  const quizPositions = [0, 0, 0];
  const listeningPositions = [0, 0, 0];
  for (const lesson of course.lessons) {
    for (const question of lesson.quiz) quizPositions[question[2]]++;
    listeningPositions[lesson.listening.answer]++;
    assert.notEqual(lesson.listening.zh, lesson.dialogues[0].lines.map(line => line[1]).join(' '),
      'Listening must be a distinct passage, not a copy of the main dialogue, in lesson ' + lesson.n);
    assert.ok(lesson.listening.py && lesson.listening.py.length > 20,
      'Listening Pinyin must be present in lesson ' + lesson.n);
    assert.doesNotMatch(lesson.listening.zh, /[。！？][。！？]/,
      'Listening text contains duplicated punctuation in lesson ' + lesson.n);
  }
  assert.ok(quizPositions.every(count => count >= 20),
    'Quiz correct answers must be distributed across A/B/C; got ' + quizPositions.join('/'));
  assert.ok(listeningPositions.every(count => count >= 4),
    'Listening correct answers must not all use the first option; got ' + listeningPositions.join('/'));
});

test('HSK 2 quiz answer positions and listening answer positions are balanced', () => {
  const quizPositions=[0,0,0], listeningPositions=[0,0,0];
  for (const lesson of course.lessons) {
    for (const question of lesson.quiz) quizPositions[question[2]]++;
    listeningPositions[lesson.listening.answer]++;
  }
  assert.deepEqual(quizPositions,[25,25,25]);
  assert.deepEqual(listeningPositions,[5,5,5]);
});


test('HSK 2 QA remediation regressions: pinyin, recall, writing, gloss, coverage and source status', () => {
  const cjk = /[\u3400-\u9fff]/;
  const viPunct = /[。？！，；：、]/;
  const listeningTexts = new Set();
  for (const lesson of course.lessons) {
    for (const item of lesson.pronunciation) {
      assert.equal(item[5], item[3], 'Pronunciation pinyin must match the displayed Chinese sentence in lesson ' + lesson.n);
      assert.ok(item[5], 'Pronunciation pinyin must be present in lesson ' + lesson.n);
      assert.doesNotMatch(item[1], /xem nghĩa trong phần từ vựng/, 'Placeholder pronunciation description remains in lesson ' + lesson.n);
    }
    for (const item of lesson.recall) {
      assert.ok(item[0] && !cjk.test(item[0]), 'Recall label must be Vietnamese in lesson ' + lesson.n);
      assert.ok(!viPunct.test(item[0]), 'Recall Vietnamese must not use Chinese punctuation in lesson ' + lesson.n);
    }
    assert.ok(!/^Tôi muốn dùng từ vựng/.test(lesson.recall[3][0]), 'Recall item 4 must not be a meta prompt in lesson ' + lesson.n);
    for (const word of lesson.writing) assert.doesNotMatch(word, /\d/, 'Writing entry must not contain an ID suffix in lesson ' + lesson.n);
    for (const py of lesson.writingPinyin) assert.doesNotMatch(py, /\d/, 'Writing pinyin must not contain an ID suffix in lesson ' + lesson.n);
    assert.deepEqual(lesson.goalsPinyin, ['', '', ''], 'Goals are Vietnamese and must not show keyword pinyin in lesson ' + lesson.n);
    for (const grammar of lesson.grammar) { assert.ok(Array.isArray(grammar.sourceIds), 'Grammar must expose sourceIds in lesson ' + lesson.n); assert.equal(grammar.sourceLevel, 2, 'Grammar must declare sourceLevel 2 in lesson ' + lesson.n); }
    const text = [lesson.title, ...lesson.grammar.map(g => g.zh), ...lesson.dialogues.flatMap(d => d.lines.map(l => l[1])), lesson.listening.zh, lesson.reading.zh, ...lesson.recall.map(r => r[1]), ...lesson.pronunciation.map(x => x[2])].join(' ');
    for (const word of lesson.words) assert.ok(text.includes(word[1]), 'Lesson word not used in Chinese text: ' + word[1] + ' (lesson ' + lesson.n + ')');
    assert.notEqual(lesson.listening.zh, lesson.dialogues[0].lines.map(l => l[1]).join(' '), 'Listening must be distinct from the main dialogue in lesson ' + lesson.n);
    assert.ok(!listeningTexts.has(lesson.listening.zh), 'Listening passage duplicated in lesson ' + lesson.n);
    listeningTexts.add(lesson.listening.zh);
    for (const question of lesson.quiz) {
      assert.doesNotMatch(question[3], /^Câu đầu tiên minh họa/, 'Q2 explanation must not hardcode the first option in lesson ' + lesson.n);
      if (question[0].startsWith('Câu cuối')) assert.ok(question[3].includes('câu cuối'), 'Q4 explanation must refer to the last line in lesson ' + lesson.n);
    }
  }
  const byId = id => course.lessons.flatMap(l => l.words).find(w => w[0] === id);
  assert.match(byId('351')[3], /từng/i);
  assert.match(byId('347')[3], /đi qua/i);
  assert.match(byId('357')[3], /tiêu/i);
  assert.match(byId('358')[3], /hoa/i);
  assert.match(course.sourceStatus, /404/);
  assert.match(script, /d\.pronunciation\.flatMap\(x=>\[x\[0\],x\[2\]\]\)/);
  assert.match(script, /normRecall/);
  assert.match(script, /HSK2_QA_STYLE/);
  assert.match(script, /Đang tải danh sách bài học/);
  assert.doesNotMatch(script, /Nguồn tham chiếu Bdemy|course-search-input|course-search-results|course-search/);
  assert.match(script, /updateLevelLessonRows\(d\.lessons\.map\(x=>/);
  const widget = read('bvt-ai-chat-widget.js');
  assert.ok(widget.includes("host.id = 'bvt-ai-tutor-host'"));
  assert.ok(widget.includes(':host(.hsk2-lesson-open)'));
});
