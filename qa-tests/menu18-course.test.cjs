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
const data = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
const courseData = JSON.parse(read('data/hsk1-course-lessons.json'));
const grammarData = JSON.parse(read('data/menu1-grammar-593-vi.json'));

test('Menu 18 runtime parses and is included in the main app', () => {
  assert.doesNotThrow(() => new vm.Script(script));
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-b'));
  assert.ok(script.includes("tab.dataset.tab='hsk-course'"));
  assert.ok(script.includes('.course-play-all+.course-play-all{margin-left:8px}'));
});


test('Menu 18 omits redundant instructional notes in dialogue, listening and audio sections', () => {
  assert.ok(!script.includes('Hội thoại được biên soạn theo tình huống giao tiếp của bài.'));
  assert.ok(!script.includes('Nghe đoạn sau, không nhìn chữ trong lần nghe đầu tiên.'));
  assert.ok(!script.includes('Phát lần lượt từ vựng, ví dụ phát âm, ví dụ ngữ pháp'));
  assert.ok(!script.includes('Đối chiếu Menu 1.3 · ID'));
  assert.ok(!script.includes('Điểm ngữ pháp trọng tâm · HSK'));
});

test('Every lesson vocabulary term can send a contextual usage question to the general AI chat', () => {
  const vocabularyRenderer = script.slice(script.indexOf("const words=part(2"), script.indexOf("const pron=part(3"));
  assert.ok(vocabularyRenderer.includes('data-course-ask-ai="1"'));
  assert.ok(vocabularyRenderer.includes('+ASK_AI_ICON+'), 'the button must draw the shared robot mark');
  assert.ok(vocabularyRenderer.includes('<span class="hsk-ask-ai-label">HỎI AI</span>'));
  assert.ok(vocabularyRenderer.includes('aria-label="Hỏi AI về cách dùng '));
  assert.ok(script.includes("target.closest('[data-course-ask-ai]')"));
  assert.ok(script.includes('askAiAboutCourseWord(askAiButton)'));
  assert.ok(script.includes("target.BVTAiChat.ask(prompt)"));
  assert.ok(script.includes("target.BVTAiChat.open(prompt)"));
  assert.ok(script.includes("'- Chữ Hán: '+word[1]"));
  assert.ok(script.includes("'- Pinyin: '+word[2]"));
  assert.ok(script.includes("'- Nghĩa tiếng Việt: '+word[3]"));
  assert.ok(script.includes("'- Bài học: '+activeLessonData.n+' · '+activeLessonData.title"));
  assert.ok(script.includes('+COURSE_AI_STYLE'));
  assert.ok(script.includes('grid-template-columns:minmax(88px,120px) minmax(0,1fr) 36px 36px 48px!important'));
  const runtimeUrl = './menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-b';
  assert.ok(html.includes(runtimeUrl));
  assert.ok(sw.includes(runtimeUrl));
});

test('Menu 18 hides learner-facing HSK IDs while preserving the internal ID mapping and improves vocabulary layout', () => {
  const vocabularyRenderer = script.slice(script.indexOf("const words=part(2"), script.indexOf("const pron=part(3"));
  assert.ok(vocabularyRenderer.includes('data-hsk-id="'));
  assert.ok(vocabularyRenderer.includes('course-word-pinyin'));
  assert.ok(vocabularyRenderer.indexOf('course-word-pinyin') < vocabularyRenderer.indexOf('<strong>'));
  assert.ok(!vocabularyRenderer.includes('ID kho HSK BVT:'));
  assert.ok(vocabularyRenderer.includes('Từ chuyên đề bổ sung · ngoài kho CTI'));
  assert.ok(script.includes('const WORD_LAYOUT_STYLE='));
  assert.ok(script.includes('font-size:42px!important'));
  assert.ok(script.includes('font-size:36px!important'));
  assert.ok(script.includes('font-size:17px;font-weight:850'));
  assert.ok(script.includes('font-size:16px;line-height:1.25'));
  assert.ok(script.includes('grid-column:3;grid-row:1'));
  assert.ok(script.includes('grid-column:4;grid-row:1'));
  assert.ok(script.includes('grid-column:5;grid-row:1'));
  assert.ok(script.includes('grid-template-columns:minmax(64px,76px) minmax(0,1fr) 30px 30px 48px!important'), 'the ask-AI column must hold the 48px button on small phones');
  assert.ok(script.includes('+WORD_LAYOUT_STYLE'));
});

test('Nine HSK level buttons (1-6 plus three HSK 7-9 groups) and HSK 1 Lesson 01 are present', () => {
  assert.ok(script.includes("const LEVELS=['1','2','3','4','5','6','7','8','9']"));
  assert.ok(script.includes('AI小语，你好！'));
  assert.ok(script.includes('Xin chào, AI Tiểu Ngữ'));
  assert.ok(script.includes('Cấp độ này đang được chuẩn bị.'));
});

test('Menu 18 level buttons show verified vocabulary, grammar, reading and listening totals', () => {
  const officialGrammar = { '1': 70, '2': 78, '3': 96, '4': 95, '5': 70, '6': 50 };
  for (const [level, count] of Object.entries(officialGrammar)) {
    assert.equal(grammarData.records.filter(row => String(row.level) === level).length, count, 'HSK ' + level + ' grammar bank count');
    const course = JSON.parse(read('data/hsk' + level + '-course-lessons.json'));
    const courseGrammar = course.lessons.reduce((total, row) => total + row.grammar.length, 0);
    assert.ok(script.includes("'" + level + "':{grammar:'" + courseGrammar + " cấu trúc trong bài · " + count + " mục CTI',reading:15,listening:15,dialogues:45}"), 'HSK ' + level + ' grammar label separates in-lesson structures from CTI entries');
    assert.equal(course.lessons.length, 15);
    assert.equal(course.lessons.filter(row => row.reading).length, 15, 'HSK ' + level + ' reading lessons');
    assert.equal(course.lessons.filter(row => row.listening).length, 15, 'HSK ' + level + ' listening lessons');
    assert.equal(course.lessons.reduce((total, row) => total + row.dialogues.length, 0), 45, 'HSK ' + level + ' dialogue count');
  }
  assert.ok(script.includes('function levelMeta(n){'));
  assert.ok(script.includes("return ['15 bài',vocabulary,stats.grammar,stats.reading+' bài đọc',stats.listening+' bài nghe',stats.dialogues+' hội thoại'].filter(Boolean).join(' · ');"));
});

test('Menu 18 keeps a compact vertical selector and opens a separate lesson-list screen', () => {
  assert.ok(script.includes('#course-levels{display:grid;grid-template-columns:1fr;gap:10px}'));
  assert.ok(script.includes('#course-levels button>b{font-size:14px;'));
  assert.ok(script.includes('#course-levels small{margin:0;color:#fff;font-size:12px;'));
  assert.ok(script.includes('@media(max-width:700px){#course-levels{grid-template-columns:1fr;gap:8px}'));
  assert.ok(script.includes('min-height:46px;padding:7px 11px'));
  assert.ok(script.includes('#course-levels button>b{font-size:13px}'));
  assert.ok(script.includes('#course-levels small{font-size:11px;line-height:1.25}'));
  assert.ok(script.includes('min-height:48px;padding:8px 12px'));
  assert.ok(script.includes('@media(max-width:700px){#course-levels{grid-template-columns:1fr;gap:8px}'));
  assert.ok(script.includes('function renderLevelLessonList(title,rows)'));
  assert.ok(script.includes('data-back-levels'));
  assert.ok(script.includes('levelBox.hidden=true;list.hidden=false;'));
  assert.ok(script.includes("if(target.closest('[data-back-levels]')){list.hidden=true;levelBox.hidden=false;"));
  assert.ok(script.includes("requestAnimationFrame(()=>levelBox.scrollIntoView({behavior:'smooth',block:'start'}))"));
  assert.ok(script.includes('Chọn cấp HSK'));
  assert.ok(script.includes('@keyframes course-list-enter'));
  assert.ok(script.includes('@media(prefers-reduced-motion:reduce)'));
});

test('Twelve lesson vocabulary terms map to exact BVT HSK IDs', () => {
  const expected = [['147','你好'],['26','大家'],['71','好'],['248','学生'],['124','们'],['107','老师'],['150','您'],['148','你们'],['241','谢谢'],['14','不客气'],['211','同学'],['271','再见']];
  for (const [id, word] of expected) {
    assert.ok(script.includes("['" + id + "','" + word + "'"));
    assert.ok(data.records.some(row => String(row.id) === id && row.word === word));
  }
});

test('HSK 1 lesson 1 is data-driven and keeps ten shared sections with audio last', () => {
  const first = courseData.lessons[0];
  assert.equal(first.n, 1);
  assert.equal(first.title, 'AI小语，你好！');
  assert.equal(first.words.length, 12);
  assert.equal(first.dialogues.length, 3);
  assert.equal(first.quiz.length, 5);
  assert.equal(first.writing.length, 6);
  assert.ok(script.includes('function render(){renderOtherLesson();}'));
  assert.ok(script.includes('Array.from({length:10}'));
  assert.ok(!script.includes('function render(){lesson.innerHTML='));
  assert.equal(first.reading.zh, '妈种麻，我放马。马吃麻，妈骂马。');
});

test('Redundant lesson handwriting section is removed while vocabulary handwriting remains', () => {
  assert.ok(!script.includes('LUYỆN VIẾT HÁN TỰ'));
  assert.ok(!script.includes('Mở Menu 7 – Luyện viết Hán tự'));
  assert.ok(!script.includes('data-writing'));
  assert.ok(script.includes('data-write-word="\'+esc(w[1])+\'"'));
  assert.ok(script.includes('window.__BVTMenu18OpenWriting(writeWord.dataset.writeWord)'));
  assert.ok(script.includes("const quiz=part(9,'KIỂM TRA CUỐI BÀI'"));
  assert.ok(script.includes("const audio=part(10,'NGHE – AUDIO BÀI HỌC'"));
});

test('Service Worker and Pages packaging include the Menu 18 runtime', () => {
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-b'));
  assert.ok(deploy.includes('cp menu18-hsk-course.js site/'));
  assert.ok(deploy.includes('test -f site/menu18-hsk-course.js'));
  assert.ok(deploy.includes('cp data/hsk1-course-lessons.json site/data/'));
  assert.ok(deploy.includes('test -f site/data/hsk1-course-lessons.json'));
  for (const [level,suffix] of [[3,'20261220-remediation-a'],[4,'20261220-remediation-a'],[5,'20261220-remediation-a'],[6,'20261220-remediation-a']]) {
    assert.ok(sw.includes('data/hsk'+level+'-course-lessons.json?v=hsk'+level+'-course-'+suffix));
    assert.ok(deploy.includes('data/hsk'+level+'-course-lessons.json'));
  }
});


test('Lesson vocabulary handwriting opens the shared modal without switching away from Menu 18', () => {
  assert.ok(script.includes('data-write-word="\'+esc(w[1])+\'"'));
  assert.ok(script.includes('window.__BVTMenu18OpenWriting(writeWord.dataset.writeWord)'));
  assert.ok(!script.includes('new SpeechSynthesisUtterance(s.dataset.speak)'));
  const bridgeStart = html.indexOf('window.__BVTMenu18OpenWriting=function(word){');
  const bridgeEnd = html.indexOf('};', bridgeStart);
  assert.ok(bridgeStart >= 0 && bridgeEnd > bridgeStart, 'Menu 18 writing bridge must exist');
  const bridge = html.slice(bridgeStart, bridgeEnd);
  assert.ok(bridge.includes('openStrokeModal(row)'), 'Use the shared Menu 1 writing modal');
  assert.ok(!bridge.includes('startPracticeForWord'), 'Do not switch to Menu 7 before opening the modal');
  assert.ok(!bridge.includes('switchTab'), 'Opening a vocabulary word must not change the active menu');
});

test('Pronunciation controls are present in lesson parts 3, 5 and 7', () => {
  for (const word of ['你好','不客气','老师，您好！','大家好！','你们好！','谢谢！','再见！']) assert.ok(courseData.lessons[0].dialogues.some(d=>d.lines.some(line=>line[1].includes(word))) || courseData.lessons[0].pronunciation.some(p=>p[2].includes(word)), 'Missing lesson 1 speech text ' + word);
});

test('Lesson recall validates answers live and remains available before the quiz', () => {
  assert.ok(script.includes("panel.addEventListener('input',e=>{const input=e.target.closest('[data-recall]')"));
  assert.ok(script.includes("const quiz=part(9,'KIỂM TRA CUỐI BÀI'"));
  assert.ok(script.includes('aria-live="polite"'));
  assert.ok(script.includes("window.addEventListener('click',event=>{const rawTarget=event.target;const target=rawTarget&&typeof rawTarget.closest==='function'?rawTarget:rawTarget?.parentElement;if(!target||!panel.contains(target)||typeof target.closest!=='function')return;event.stopPropagation();event.stopImmediatePropagation();"));
  assert.ok(script.includes("const openLesson=target.closest('[data-open-lesson]');if(openLesson){open(Number(openLesson.dataset.openLesson));return;}"));
});


test('Lesson header is compact and part navigation is a two-row grid without horizontal scrolling', () => {
  assert.ok(script.includes('grid-template-columns:repeat(6,minmax(0,1fr))'));
  assert.ok(script.includes('overflow-wrap:anywhere'));
  assert.ok(script.includes('Array.from({length:10}'));
  assert.ok(script.includes("COURSE_SECTIONS[i+1]"));
  assert.ok(!script.includes('overflow-x:auto'));
});

test('Lesson 2 offers one full vocabulary audio control and lesson 5 offers one audio control per dialogue text', () => {
  assert.ok(script.includes('data-course-play-all="vocabulary"'));
  assert.ok(script.includes("Nghe văn bản '+(i+1)"));
  assert.ok(script.includes('WORDS.map(w=>w[1]).join'));
  assert.ok(script.includes('window.__BVTMenu18Speak(playText.dataset.coursePlayText,playText)'));
});

test('HSK 1 reading section offers full-section audio playback', () => {
  assert.ok(courseData.lessons[0].reading.zh.includes('妈种麻'));
  assert.ok(script.includes('data-course-play-text=') && script.includes('d.reading.zh'));
});

test('Lesson sections use the selected HSK palette rather than one fixed color', () => {
  assert.ok(script.includes('--course-main'));
  assert.ok(script.includes('var(--course-main),var(--course-dark)'));
  assert.ok(script.includes('.course-part-code{color:var(--course-main)}'));
  assert.ok(script.includes('.course-part-nav button{border-color:var(--course-border);background:var(--course-light);color:var(--course-ink)}'));
  assert.ok(script.includes('.course-word>div small{color:var(--course-main)}'));
  assert.ok(script.includes('.course-recall input.correct{border-color:#16a34a!important;background:#f0fdf4!important;color:#166534!important}'));
  assert.ok(script.includes('.course-recall label>span{font-size:16px;font-weight:800;line-height:1.45;color:#1e293b;overflow-wrap:anywhere}'));
  assert.ok(script.includes('.course-recall input{width:100%;max-width:112px;justify-self:end;min-height:44px;padding:7px 8px;font-size:16px;text-align:center}'));
  assert.ok(script.includes('grid-template-columns:minmax(0,1fr) minmax(82px,104px)'));
  assert.ok(script.includes("'<label><span>'+esc(x[0])+'</span><input type=\"text\" data-recall=\"'+i+'\""));
  assert.ok(script.includes('.course-question button.right,#panel-hsk-course [data-listen-answer].right{border-color:#16a34a!important;background:#f0fdf4!important;color:#166534!important}'));
  assert.ok(script.includes('.course-question button.wrong,#panel-hsk-course [data-listen-answer].wrong{border-color:#dc2626!important;background:#fff1f2!important;color:#991b1b!important}'));
  assert.ok(script.includes('.course-answer-feedback{font-size:14px;font-weight:900;line-height:1.5}'));
  assert.ok(script.includes('.course-answer-feedback.correct{color:#15803d}'));
  assert.ok(script.includes('.course-answer-feedback.wrong{color:#dc2626}'));
  assert.ok(script.includes("(ok?'Chính xác':'Sai')"), 'Quiz and listening feedback use clear, styled status labels.');
});

test('Menu 18 tab uses the approved fixed violet palette without changing HSK level palettes', () => {
  assert.ok(script.includes('--menu-color:#6D28D9'));
  assert.ok(script.includes('--menu-color:#7C3AED'));
  assert.ok(script.includes('--menu-color:#5B21B6'));
  assert.ok(script.includes('outline:2px solid #5B21B6'));
  assert.ok(script.includes('background:#EDE9FE;color:#5B21B6'));
  assert.ok(script.includes("'1':{main:'#6b21a8'"));
  assert.ok(script.includes("'2':{main:'#0f766e'"));
});

test('HSK 1 academic QA fixes are present in the data', () => {
  const lesson2 = courseData.lessons[1];
  const lesson6 = courseData.lessons[5];
  assert.equal(lesson2.words.find(w=>w[0]==='231')[3], 'ông; thưa ông (Mr.)');
  assert.equal(lesson6.listening.why, '一三八一二三四五六七八 nghĩa là 13812345678.');
  assert.equal(lesson6.listening.whyPinyin, 'yāo sān bā yāo èr sān sì wǔ liù qī bā');
  assert.ok(lesson6.reading.py.includes('xīn shǒujī'));
  assert.ok(lesson6.reading.py.includes('yāo sān bā yāo èr sān sì wǔ liù qī bā'));
});

test('HSK 1 course contains all 15 lessons and maps all 300 vocabulary IDs exactly once', () => {
  assert.equal(courseData.lessons.length, 15);
  assert.deepEqual(courseData.lessons.map(x=>x.n), Array.from({length:15},(_,i)=>i+1));
  const all = courseData.lessons.flatMap(x=>x.words.map(w=>[w[0],w[1]]));
  assert.equal(all.length,300);
  assert.equal(new Set(all.map(x=>x[0])).size,300);
  for(const [id,word] of all){const r=data.records.find(x=>String(x.id)===id);assert.ok(r,'Missing HSK ID '+id);assert.equal(String(r.word).replace(/[0-9]+$/,''),word,'Wrong word for ID '+id);}
});
test('All 15 lessons include the complete approved 11-part interaction sequence', () => {
  for(const l of courseData.lessons){
    assert.ok(l.goals.length>=3);assert.ok(l.words.length>=(l.n===1?12:20));
    assert.equal(l.pronunciation.length,3);assert.ok(l.grammar.length>=3);
    assert.equal(l.dialogues.length,3);assert.ok(l.dialogues.every(x=>x.lines.length>=2));
    assert.ok(l.listening.zh&&l.listening.question&&l.listening.options.length===3);
    assert.ok(l.reading.zh&&l.reading.py&&l.reading.vi);
    assert.ok(l.recall.length>=4);assert.equal(l.quiz.length,5);assert.ok(l.writing.length>=4);
    for(const g of l.grammar)if(g.id!=null)assert.ok(grammarData.records.some(x=>x.id===g.id&&x.level===1),'Invalid HSK1 grammar ID '+g.id);
  }
  assert.equal(courseData.lessons[0].grammar[0].id,9);
  assert.equal(courseData.lessons[0].grammar[1].id,2);
  assert.equal(Object.hasOwn(courseData.lessons[0].grammar[2],'id'),false);
  assert.ok(script.includes('renderOtherLesson'));
});
test('New HSK 1 lessons provide audio, handwriting, live recall and graded listening', () => {
  assert.ok(script.includes('data-course-play-all="vocabulary"'));
  assert.ok(script.includes('data-course-play-text'));
  assert.ok(script.includes('data-write-word'));
  assert.ok(script.includes('data-listen-answer'));
  assert.ok(script.includes('currentRecall[Number(input.dataset.recall)]?.[1]'));
  assert.ok(script.includes('currentQuiz[Number(a.closest'));
  assert.ok(script.includes('data-open-lesson'));
  assert.ok(script.includes("const LESSONS_URL='./data/hsk1-course-lessons.json?v=hsk1-course-20261220-remediation-a'"));
});
test('All lesson data is stored separately from protected HSK source snapshots', () => {
  assert.ok(courseData.lessons.every(x=>x.words.every(w=>w.length===4&&w[0]&&w[1]&&w[2]&&w[3])));
  assert.ok(!script.includes('data/hsk-grammar-3.0-cti-2026-12-10.json'));
});


test('Lesson clicks are not mistaken for level selection because the panel also carries data-level for its theme', () => {
  assert.ok(script.includes("const l=target.closest('#course-levels [data-level]');if(l){choose(l.dataset.level);syncAiLauncher();return;}"));
  assert.ok(!script.includes("const l=target.closest('[data-level]');if(l){choose(l.dataset.level);return;}"));
  assert.ok(script.includes("const openLesson=target.closest('[data-open-lesson]');if(openLesson){open(Number(openLesson.dataset.openLesson));return;}"));
  assert.ok(script.includes("const rawTarget=e.target;const target=rawTarget&&typeof rawTarget.closest==='function'?rawTarget:rawTarget?.parentElement;if(!target||typeof target.closest!=='function')return;"));
});

test('HSK 1 learner-facing Chinese in course material includes Pinyin', () => {
  assert.ok(script.includes('AI Xiǎoyǔ, nǐ hǎo!'));
  const first = courseData.lessons[0];
  assert.ok(first.goals.some(x => x.includes('你 (nǐ)') || x.includes('你')));
  assert.ok(first.words.some(w => w[1] === '学生' && w[2] === 'xuésheng'));
  assert.ok(first.dialogues.some(d => d.lines.some(line => line[0].includes('学生们') && line[4].includes('Xuéshengmen'))));
  assert.ok(script.includes("['Xin chào','你好','nǐ hǎo']"));
  for (const lesson of courseData.lessons) {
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
    for (let qi=0;qi<lesson.quiz.length;qi++) {
      const q=lesson.quiz[qi];
      // Lesson 3 asks learners to infer 不 sandhi; hide the answer Pinyin hint.
      const intentionallyHiddenToneHint=lesson.n===3&&qi===1;
      if (/[\u3400-\u9fff]/.test(q[0] || '')&&!intentionallyHiddenToneHint) assert.ok(q[4]);
      for (let i=0;i<q[1].length;i++) if (/[\u3400-\u9fff]/.test(q[1][i] || '')) assert.ok(q[5][i]);
      if (/[\u3400-\u9fff]/.test(q[3] || '')) assert.ok(q[6]);
    }
    for (let i=0;i<lesson.writing.length;i++) assert.ok(lesson.writingPinyin[i]);
  }
});

test('Every HSK lesson view offers direct navigation to the next lesson', () => {
  assert.ok(script.includes('function navActions(){const range=lessonRange(),first=activeLessonNumber<=range[0],last=activeLessonNumber>=range[1]'));
  assert.ok(script.includes('data-prev-lesson'));
  assert.ok(script.includes('function isLastLesson(){return activeLessonNumber>=lessonRange()[1];}'));
  assert.ok(script.includes("if(target.closest('[data-next-lesson]')){if(!isLastLesson())open(activeLessonNumber+1);return;}"));
  assert.ok(script.includes('course-footer') && script.includes("'+navActions()+'"));
});

test('Menu 18 title replaces the level picker heading and does not show count/status notes under levels', () => {
  assert.ok(script.includes('<h3>18. GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)</h3>'));
  assert.ok(script.includes("tab.setAttribute('aria-label','18. GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)')"));
  assert.ok(script.includes('<span class="tab-label-line">GIÁO TRÌNH HSK 3.0</span><span class="tab-label-line">(1 ĐẾN 9)</span>'));
  assert.ok(!script.includes('CHỌN CẤP ĐỘ'));
  assert.ok(!script.includes('id="course-status"'));
  // Pagination has a live page-status label inside the vocabulary section; the old global course-status banner remains absent.
  assert.ok(!script.includes('Đang tải danh sách 15 bài HSK'));
  assert.ok(!script.includes('Tham chiếu New HSK Course 1 và 2 trên Bdemy'));
});

test('HSK 1-2 course provenance is documented in README, not the website footer', () => {
  const footer = html.split('<footer class="app-footer-meta" id="app-footer-meta">')[1]?.split('</footer>')[0] || '';
  assert.ok(footer.includes('CÔNG CỤ ĐƯỢC PHÁT TRIỂN TỪ Ý TƯỞNG CỦA BÙI VĂN THANH'));
  assert.ok(!footer.includes('Bdemy'));
  assert.ok(!footer.includes('Giáo trình HSK 1 và HSK 2'));
  const readme = read('README.md');
  assert.ok(readme.includes('New HSK Course 1 và New HSK Course 2 trên Bdemy'));
  assert.ok(readme.includes('bdemy.co/library/new-hsk-course-1-textbook/read'));
});


test('HSK 1 lessons 10, 11 and 14 use natural, internally consistent Chinese', () => {
  const lesson10 = courseData.lessons[9];
  assert.equal(lesson10.dialogues[2].lines[1][1], '我要一些苹果。');
  assert.equal(lesson10.dialogues[2].lines[1][2], 'Wǒ yào yìxiē píngguǒ.');
  assert.equal(lesson10.dialogues[2].lines[1][3], 'Tôi muốn một ít táo.');

  const lesson11 = courseData.lessons[10];
  assert.ok(lesson11.reading.zh.includes('我现在读大学。'));
  assert.ok(lesson11.reading.zh.includes('以后我想做老师。'));
  assert.ok(!lesson11.reading.zh.includes('我想读大学'));
  assert.ok(lesson11.reading.py.includes('Wǒ xiànzài dú dàxué'));
  assert.ok(lesson11.reading.vi.includes('Hiện nay tôi đang học đại học'));

  const lesson14 = courseData.lessons[13];
  const lesson14Text = JSON.stringify({
    title: lesson14.title,
    dialogues: lesson14.dialogues,
    reading: lesson14.reading,
    listening: lesson14.listening,
    grammar: lesson14.grammar,
    quiz: lesson14.quiz
  });
  assert.ok(lesson14Text.includes('一部电影'));
  assert.ok(!lesson14Text.includes('一个电影'));
  assert.ok(lesson14Text.includes('yí bù diànyǐng'));
});

test('HSK 2 lesson audio reads focus words and example sentences, not Vietnamese instructions', () => {
  const audioLine = script.match(/const lessonAudioText=[\s\S]*?;\n/)[0];
  assert.ok(audioLine.includes('isHsk2?[x[0],x[2]]:[x[2]]'), 'HSK 2 audio must include both the focus word and its example sentence');
  assert.ok(!audioLine.includes('x[1]'), 'Vietnamese pronunciation instructions must never be spoken as lesson audio');
  const pronunciationLine = script.match(/const pron=part\(3[\s\S]*?;\n/)[0];
  assert.ok(pronunciationLine.includes('d.pronunciation.flatMap(x=>[x[0],x[2]])'));
});

test('Pinyin quiz questions hide the question Pinyin until after the learner answers', () => {
  const quizLine = script.match(/const quiz=part\(9[\s\S]*?;\n/)[0];
  assert.ok(quizLine.includes('hideQuestionPinyin'));
  assert.ok(quizLine.includes("py(hideQuestionPinyin?'':q[4])"));
  const hsk2 = JSON.parse(read('data/hsk2-course-lessons.json'));
  const pinyinQuestions = hsk2.lessons.flatMap(lesson => lesson.quiz).filter(question => /Pinyin nào/.test(question[0]));
  assert.ok(pinyinQuestions.length >= 15, 'every HSK 2 lesson keeps its Pinyin identification question');
  assert.ok(pinyinQuestions.every(question => question[4]), 'question Pinyin data remains available for post-answer feedback');
});

test('All HSK course loaders share one dataset validator', () => {
  assert.ok(script.includes('function validateCourseDataset('));
  assert.ok(script.includes("validateCourseDataset(d,{label:'HSK 1',total:300,minGrammar:3})"));
  assert.ok(script.includes("validateCourseDataset(d,{label:'HSK 2',level:2,total:200,minGrammar:3,declaredTotal:true})"));
  assert.ok(script.includes("validateCourseDataset(d,{label:'HSK '+key,level:key,total:config.total,minGrammar:1,declaredTotal:true})"));
  assert.ok(script.includes("validateCourseDataset(d,{label:'HSK 7-9',level:'7-9',total:5600,lessonCount:45,minGrammar:2,grammarIds:134,totalGrammar:134,declaredTotal:true})"));
});

test('Service worker registration version matches the current cache release', () => {
  assert.ok(html.includes('sw.js?v=bvt-cache-20261225-menu18-compact-study-notes-b'));
  assert.ok(sw.includes("CACHE_NAME = 'hoc-trung-app-shell-v43-0-hsk-writing-modal-20270101z'"));
});


test('Menu 18 shows no more than ten vocabulary words per page', () => {
  const start = script.indexOf(" const words=part(2");
  const end = script.indexOf("const pron=part(3", start);
  assert.ok(start >= 0 && end > start);
  const words = script.slice(start, end);
  assert.ok(words.includes('id="course-word-list"'));
  assert.ok(words.includes("(i>=10?' hidden':'')"));
  assert.ok(words.includes('data-vocab-page="-1"'));
  assert.ok(words.includes('data-vocab-page="1"'));
  assert.ok(words.includes('Math.ceil(d.words.length/10)'));
  assert.ok(!words.includes('Mỗi trang hiển thị tối đa 10 từ'),'The removed explanatory sentence must stay absent');
  assert.ok(!words.includes('Danh sách được đối chiếu theo ID từ vựng HSK 3.0 BVT'));
  assert.ok(script.includes("const vocabPageButton=target.closest('[data-vocab-page]')"));
  assert.ok(script.includes('Math.ceil(total/10)'));
  assert.ok(script.includes("card.hidden=index<first||index>=last"));
  assert.ok(script.includes('vocabularyPage=0'));
  assert.ok(script.includes("lesson.querySelector('#course-word-list')?.scrollIntoView({behavior:'smooth',block:'start'})"));
});

test('Menu 18 vocabulary pagination advances and returns in ten-word steps', () => {
  const start = script.indexOf('function handleCourseClick(e){');
  const end = script.indexOf("window.addEventListener('click',event=>{", start);
  assert.ok(start >= 0 && end > start, 'Missing isolated course click handler');
  const cards = Array.from({length:23}, () => ({hidden:true}));
  const status = {textContent:''};
  const previous = {disabled:true};
  const next = {disabled:false};
  const lessonMock = {
    querySelectorAll(selector) {
      assert.equal(selector, '#course-word-list .course-word');
      return cards;
    },
    querySelector(selector) {
      return ({
        '[data-vocab-page-status]':status,
        '[data-vocab-page="-1"]':previous,
        '[data-vocab-page="1"]':next
      })[selector] || null;
    }
  };
  const context = vm.createContext({
    lesson:lessonMock,
    activeLessonData:{words:Array.from({length:23},(_,i)=>[String(i)])},
    vocabularyPage:0,
    window:{}
  });
  const click = delta => {
    const button = {dataset:{vocabPage:String(delta)}};
    const target = {closest(selector) { return selector === '[data-vocab-page]' ? button : null; }};
    const event = {target,stopPropagation(){}};
    context.event = event;
    vm.runInContext(script.slice(start,end)+'handleCourseClick(event);',context);
  };
  click(1);
  assert.equal(context.vocabularyPage,1);
  assert.deepEqual(cards.slice(0,10).map(x=>x.hidden),Array(10).fill(true));
  assert.deepEqual(cards.slice(10,20).map(x=>x.hidden),Array(10).fill(false));
  assert.deepEqual(cards.slice(20).map(x=>x.hidden),Array(3).fill(true));
  assert.equal(status.textContent,'Trang 2 / 3 · Từ 11–20 / 23');
  assert.equal(previous.disabled,false);
  assert.equal(next.disabled,false);
  click(1);
  assert.equal(context.vocabularyPage,2);
  assert.deepEqual(cards.slice(20).map(x=>x.hidden),Array(3).fill(false));
  assert.equal(status.textContent,'Trang 3 / 3 · Từ 21–23 / 23');
  assert.equal(next.disabled,true);
  click(-1);
  assert.equal(context.vocabularyPage,1);
  assert.equal(status.textContent,'Trang 2 / 3 · Từ 11–20 / 23');
});

test('Menu 18 resets to the HSK level picker when leaving the menu', () => {
  const start = script.indexOf('function resetCourseView(){');
  const end = script.indexOf('levelBox.innerHTML=LEVELS.map', start);
  assert.ok(start >= 0 && end > start, 'Missing Menu 18 view reset function');
  const buttons = [{},{},{}];
  const removedKeys = [];
  const context = vm.createContext({
    lessonRequestToken:4,active:'6',activeLessonNumber:18,activeLessonData:{words:[['1']]},
    vocabularyPage:2,currentRecall:['old'],currentQuiz:['old'],RECALL:['fresh-recall'],QUIZ:['fresh-quiz'],
    panel:{dataset:{level:'6'}},
    levelBox:{hidden:true,querySelectorAll(){return buttons.map(b=>({setAttribute(name,value){b[name]=value;}}));}},
    list:{hidden:false,innerHTML:'old list'},
    lesson:{hidden:false,innerHTML:'old lesson'},
    window:{localStorage:{removeItem(key){removedKeys.push(key);}}},
    syncAiLauncher(){}
  });
  vm.runInContext(script.slice(start,end)+';resetCourseView();',context);
  assert.equal(context.active,'1');
  assert.equal(context.activeLessonNumber,1);
  assert.equal(context.activeLessonData,null);
  assert.equal(context.vocabularyPage,0);
  assert.deepEqual(Array.from(context.currentRecall),['fresh-recall']);
  assert.deepEqual(Array.from(context.currentQuiz),['fresh-quiz']);
  assert.equal(context.panel.dataset.level,'1');
  assert.equal(context.levelBox.hidden,false);
  assert.equal(context.list.hidden,true);
  assert.equal(context.list.innerHTML,'');
  assert.equal(context.lesson.hidden,true);
  assert.equal(context.lesson.innerHTML,'');
  assert.equal(context.lessonRequestToken,5);
  assert.deepEqual(removedKeys,['bvt-menu18-last-position-v1']);
  assert.deepEqual(buttons.map(b=>b['aria-pressed']),['false','false','false']);
  assert.ok(!script.includes('function saveCoursePosition'));
  assert.ok(!script.includes('function readCoursePosition'));
  assert.ok(!script.includes('savedPosition'));
  const navStart = script.indexOf("document.querySelector('#main-tabs')?.addEventListener");
  const navEnd = script.indexOf("panel.dataset.level=active",navStart);
  const navHandler = script.slice(navStart,navEnd);
  assert.ok(navHandler.includes("tabButton.dataset.tab!=='hsk-course'"));
});

test('the Menu 18 ask-AI button is the same robot button as Menu 1.2',()=>{
 const course=read('menu18-hsk-course.js'),dict=read('hsk-dictionary.js');
 const icon=src=>{
   const found=src.match(/const ASK_AI_ICON\s*=([\s\S]*?);\n/);
   assert.ok(found,'ASK_AI_ICON must be declared');
   return (found[1].match(/'[^']*'/g)||[]).map(chunk=>chunk.slice(1,-1)).join('');
 };
 const courseSvg=icon(course);
 assert.equal(courseSvg,icon(dict),'both buttons must draw the exact same robot mark');
 assert.match(courseSvg,/fill-rule="evenodd"/);
 assert.match(courseSvg,/M9 8\.9/,'left eye');
 assert.match(courseSvg,/M15 8\.9/,'right eye');
 assert.match(courseSvg,/M8\.9 13\.9h6\.2/,'smile');
 assert.match(course,/<span class="hsk-ask-ai-label">HỎI AI<\/span>/);
 assert.doesNotMatch(course,/<span>Hỏi<\/span><span>AI<\/span>/,'the old two word label must be gone');
 const rule=course.match(/#panel-hsk-course \.course-word>button\[data-course-ask-ai\]\{[^}]*\}/)[0];
 assert.match(rule,/width:48px/);assert.match(rule,/height:48px/);
 assert.match(rule,/border-radius:10px/);assert.match(rule,/padding:7px 5px/);
 assert.match(rule,/font-size:11px/);assert.match(rule,/letter-spacing:-\.25px/);
 assert.match(course,/\.hsk-ask-ai-icon\{display:block;flex:0 0 auto;width:20px;height:20px;color:#fff\}/);
 assert.match(course,/\.hsk-ask-ai-label\{font-size:9\.5px;font-weight:900;line-height:1;letter-spacing:-\.2px;white-space:nowrap\}/);
});
