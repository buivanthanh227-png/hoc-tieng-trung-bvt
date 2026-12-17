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
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261217k'));
  assert.ok(script.includes("tab.dataset.tab='hsk-course'"));
});

test('Seven HSK levels and HSK 1 Lesson 01 are present', () => {
  assert.ok(script.includes("const LEVELS=['1','2','3','4','5','6','7-9']"));
  assert.ok(script.includes('AI小语，你好！'));
  assert.ok(script.includes('Xin chào, AI Tiểu Ngữ'));
  assert.ok(script.includes('Cấp độ này đang được chuẩn bị.'));
});

test('Twelve lesson vocabulary terms map to exact BVT HSK IDs', () => {
  const expected = [['147','你好'],['26','大家'],['71','好'],['248','学生'],['124','们'],['107','老师'],['150','您'],['148','你们'],['241','谢谢'],['14','不客气'],['211','同学'],['271','再见']];
  for (const [id, word] of expected) {
    assert.ok(script.includes("['" + id + "','" + word + "'"));
    assert.ok(data.records.some(row => String(row.id) === id && row.word === word));
  }
});

test('Lesson 1 contains Vietnamese learning sections, Bdemy audio, review and quiz', () => {
  for (const section of ['MỤC TIÊU BÀI HỌC','TỪ VỰNG TRỌNG TÂM','PHÁT ÂM VÀ THANH ĐIỆU','ĐIỂM NGÔN NGỮ VÀ LỄ NGHI GIAO TIẾP','BÀI KHÓA','NGHE – AUDIO','VIDEO / HOẠT HÌNH','LUYỆN ĐỌC NHANH','ÔN TẬP','LUYỆN VIẾT HÁN TỰ','KIỂM TRA CUỐI BÀI']) {
    assert.ok(script.includes(section), 'Missing lesson section: ' + section);
  }
  assert.ok(script.includes('https://bdemy.co/library/new-hsk-course-1-textbook/read'));
  assert.ok(script.includes('data-check'));
  assert.ok(script.includes('data-answer'));
  assert.ok(script.includes('data-writing'));
});

test('HSK 1 Lesson 1 has ten sections with audio last and no video', () => {
  for (let i = 1; i <= 10; i++) {
    assert.ok(script.includes('HSK1.Bài1-' + i), 'Missing lesson part label ' + i);
    assert.ok(script.includes('data-course-part="' + i + '"'), 'Missing lesson part anchor ' + i);
  }
  assert.ok(script.includes('data-jump-part='));
  assert.ok(script.includes('const LESSON_INDEX='));
  assert.ok(script.includes('AI小语，你好！'));
  assert.ok(script.indexOf('KIỂM TRA CUỐI BÀI') < script.indexOf('NGHE – AUDIO BÀI HỌC'));
  assert.ok(!script.includes('VIDEO / HOẠT HÌNH NHÂN VẬT'));
  assert.ok(!script.includes('TONGUE TWISTER'));
});

test('Writing practice provides a return button to the preserved HSK 1 lesson', () => {
  assert.ok(script.includes('course-return-btn'));
  assert.ok(script.includes('← Quay lại bài học'));
  assert.ok(script.includes("tab.click();lesson.hidden=false"));
  assert.ok(script.includes("if(writingReturnButton)writingReturnButton.hidden=false"));
});

test('Service Worker and Pages packaging include the Menu 18 runtime', () => {
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261217k'));
  assert.ok(deploy.includes('cp menu18-hsk-course.js site/'));
  assert.ok(deploy.includes('test -f site/menu18-hsk-course.js'));
  assert.ok(deploy.includes('cp data/hsk1-course-lessons.json site/data/'));
  assert.ok(deploy.includes('test -f site/data/hsk1-course-lessons.json'));
});


test('Lesson vocabulary handwriting uses the shared Menu 1.1 writing modal without duplicate speech handlers', () => {
  assert.ok(script.includes('data-write-word="\'+w[1]+\'"'));
  assert.ok(script.includes('window.__BVTMenu18OpenWriting(writeWord.dataset.writeWord)'));
  assert.ok(!script.includes('new SpeechSynthesisUtterance(s.dataset.speak)'));
});

test('Pronunciation controls are present in lesson parts 3, 5 and 7', () => {
  for (const word of ['你好','不客气','您','大家好！','老师，再见！','妈种麻，我放马。','马吃麻，妈骂马。']) assert.ok(script.includes('data-speak="' + word + '"'), 'Missing speech control for ' + word);
});

test('Lesson 8 validates each answer live and Menu 7 returns to part 9', () => {
  assert.ok(script.includes("panel.addEventListener('input',e=>{const input=e.target.closest('[data-recall]')"));
  assert.ok(script.includes("const writingPart=active==='1'&&activeLessonNumber===1?8:9"));
  assert.ok(script.includes("lesson.querySelector('#course-part-'+writingPart)?.scrollIntoView"));
  assert.ok(script.includes('aria-live="polite"'));
});


test('Lesson header is compact and part navigation is a two-row grid without horizontal scrolling', () => {
  assert.ok(script.includes('grid-template-columns:repeat(6,minmax(0,1fr))'));
  assert.ok(script.includes('overflow-wrap:anywhere'));
  assert.ok(script.includes('Bài 1-'+"'+(i+1)+'"));
  assert.ok(!script.includes('overflow-x:auto'));
});

test('Lesson 2 offers one full vocabulary audio control and lesson 5 offers one audio control per dialogue text', () => {
  assert.ok(script.includes('data-course-play-all="vocabulary"'));
  for (const label of ['Nghe văn bản 1','Nghe văn bản 2','Nghe văn bản 3']) assert.ok(script.includes(label));
  assert.ok(script.includes('WORDS.map(w=>w[1]).join'));
  assert.ok(script.includes('window.speakAuto(playText.dataset.coursePlayText,playText)'));
});

test('Lesson 7 offers full-section audio playback', () => {
  assert.ok(script.includes('data-course-play-text="妈种麻，我放马。马吃麻，妈骂马。"'));
});

test('Lesson header uses a compact light surface with unified readable blue text and larger part navigation labels', () => {
  assert.ok(script.includes('background:linear-gradient(135deg,#eff6ff,#f8fbff)'));
  assert.ok(script.includes('color:#1e3a8a!important;-webkit-text-fill-color:#1e3a8a!important'));
  assert.ok(script.includes('padding:8px 10px;border:1px solid #bfdbfe;border-radius:9px'));
  assert.ok(script.includes('.course-part-nav button{font-size:12px;min-height:36px}'));
  assert.ok(script.includes('.course-part-nav button{font-size:11px;padding:6px 2px}'));
});

test('HSK 1 course contains all 15 lessons and maps all 300 level-one vocabulary IDs exactly once', () => {
  assert.equal(courseData.lessons.length, 14);
  assert.deepEqual(courseData.lessons.map(x=>x.n), Array.from({length:14},(_,i)=>i+2));
  const first = [['147','你好'],['26','大家'],['71','好'],['248','学生'],['124','们'],['107','老师'],['150','您'],['148','你们'],['241','谢谢'],['14','不客气'],['211','同学'],['271','再见']];
  const all = [...first,...courseData.lessons.flatMap(x=>x.words.map(w=>[w[0],w[1]]))];
  assert.equal(all.length,300);
  assert.equal(new Set(all.map(x=>x[0])).size,300);
  for(const [id,word] of all){const r=data.records.find(x=>String(x.id)===id);assert.ok(r,'Missing HSK ID '+id);assert.equal(String(r.word).replace(/[0-9]+$/,''),word,'Wrong word for ID '+id);}
});
test('All 14 new lessons include the complete approved 11-part interaction sequence', () => {
  for(const l of courseData.lessons){
    assert.ok(l.goals.length>=3);assert.ok(l.words.length>=20);
    assert.equal(l.pronunciation.length,3);assert.ok(l.grammar.length>=3);
    assert.equal(l.dialogues.length,3);assert.ok(l.dialogues.every(x=>x.lines.length>=2));
    assert.ok(l.listening.zh&&l.listening.question&&l.listening.options.length===3);
    assert.ok(l.reading.zh&&l.reading.py&&l.reading.vi);
    assert.ok(l.recall.length>=4);assert.equal(l.quiz.length,5);assert.ok(l.writing.length>=4);
    for(const g of l.grammar)assert.ok(grammarData.records.some(x=>x.id===g.id&&x.level===1),'Invalid HSK1 grammar ID '+g.id);
  }
  assert.ok(script.includes('renderOtherLesson'));
});
test('New HSK 1 lessons provide audio, handwriting, live recall and graded listening', () => {
  assert.ok(script.includes('data-course-play-all="vocabulary"'));
  assert.ok(script.includes('data-course-play-text'));
  assert.ok(script.includes('data-write-word'));
  assert.ok(script.includes('data-listen-answer'));
  assert.ok(script.includes('currentRecall[Number(input.dataset.recall)][1]'));
  assert.ok(script.includes('currentQuiz[Number(a.closest'));
  assert.ok(script.includes('data-open-lesson'));
  assert.ok(script.includes("const LESSONS_URL='./data/hsk1-course-lessons.json?v=hsk1-course-20261217f'"));
});
test('All lesson data is stored separately from protected HSK source snapshots', () => {
  assert.ok(courseData.lessons.every(x=>x.words.every(w=>w.length===4&&w[0]&&w[1]&&w[2]&&w[3])));
  assert.ok(!script.includes('data/hsk-grammar-3.0-cti-2026-12-10.json'));
});
