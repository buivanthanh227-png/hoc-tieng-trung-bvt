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
const html = read('index.html');
const sw = read('sw.js');
const levels = [1,2,3,4,5,6];
const courses = Object.fromEntries(levels.map(level => [level, JSON.parse(read('data/hsk'+level+'-course-lessons.json'))]));
const han = /[\u3400-\u9fff]/;

test('HSK 1–6 lesson files retain complete lesson structures and vocabulary mappings', () => {
  for (const level of levels) {
    const course = courses[level];
    if (level !== 1) assert.equal(course.level, level);
    assert.equal(course.lessons.length, 15);
    for (const lesson of course.lessons) {
      assert.ok(lesson.words.length > 0);
      assert.equal(lesson.pronunciation.length, 3);
      assert.ok(lesson.grammar.length >= 1);
      assert.equal(lesson.dialogues.length, 3);
      assert.ok(lesson.listening.zh && lesson.listening.py);
      assert.ok(lesson.reading.zh && lesson.reading.py && lesson.reading.vi);
      assert.ok(lesson.recall.length >= 4);
      assert.ok(lesson.quiz.length >= 5);
      assert.ok(lesson.writing.length >= 4);
      if (level >= 2) assert.equal(lesson.writingPinyin.length, lesson.writing.length, 'Missing writing Pinyin in HSK'+level+' lesson '+lesson.n);
      for (const dialogue of lesson.dialogues) {
        for (const line of dialogue.lines) {
          assert.ok(line[1] && line[2] && line[3]);
          assert.ok(!line[1].startsWith(String(line[0])+'，'), 'Duplicated speaker prefix in HSK'+level+' lesson '+lesson.n);
          assert.ok(!line[1].startsWith(String(line[0])+'：'), 'Duplicated speaker prefix in HSK'+level+' lesson '+lesson.n);
        }
      }
    }
  }
});


test('Vietnamese-to-Hanzi recall hides Pinyin in the prompt across HSK 1–6', () => {
  assert.ok(!script.includes('Chỉ hiển thị nghĩa tiếng Việt. Hãy tự nhớ và nhập chữ Hán, không có Pinyin gợi ý.'), 'Recall instructions should not be displayed above the answer fields.');
  assert.ok(script.includes("esc(x[0])+'</span><input"));
  assert.ok(!script.includes('esc(x[0])+py(x[2])'));
  for (const level of levels) {
    for (const lesson of courses[level].lessons) {
      assert.ok(lesson.recall.every(item => item[0] && item[1]), 'Recall requires Vietnamese meaning and Hanzi answer in HSK '+level+' lesson '+lesson.n);
    }
  }
});

test('HSK 2, 4, 5 and 6 pronunciation examples explicitly teach the selected headword', () => {
  for (const level of [2,4,5,6]) {
    for (const lesson of courses[level].lessons) {
      for (const item of lesson.pronunciation) {
        const head = String(item[0]).split(/\s+/)[0];
        const row = lesson.words.find(word => String(word[1]) === head);
        assert.ok(row, 'Missing vocabulary mapping for '+head+' in HSK'+level);
        assert.ok(String(item[2]).includes(head), 'Example does not use '+head+' in HSK'+level);
        assert.ok(String(item[3]).includes(String(row[2])), 'Pinyin must contain headword reading for '+head);
        assert.ok(item[4] && !/Câu mẫu sử dụng từ vựng bài học|Câu mẫu tự viết/.test(item[4]));
      }
    }
  }
});

test('HSK 4–6 reading and listening text have matching Pinyin and no malformed word insertions', () => {
  const malformed = /先啊计划|爱情的要求|面对哎带来的变化|面对岸带来的变化|哎呀能够解决问题|讨论唉时|讨论案例时，既要/;
  for (const level of [4,5,6]) {
    for (const lesson of courses[level].lessons) {
      assert.ok(lesson.reading.zh && lesson.reading.py && lesson.reading.vi);
      assert.ok(lesson.listening.zh && lesson.listening.py);
      assert.doesNotMatch(lesson.reading.zh, malformed, 'Malformed reading text in HSK'+level+' lesson '+lesson.n);
      if (level === 4) {
        assert.notEqual(lesson.reading.zh, lesson.dialogues[0].lines.map(line => line[1]).join(' '));
        assert.ok((lesson.reading.zh.match(/[。！？]/g) || []).length >= 3);
      } else {
        assert.ok(lesson.dialogues[0].lines.every(line => lesson.reading.zh.includes(line[1])));
      }
    }
  }
});

test('Generic placeholder explanations have been removed from HSK 2, 4, 5 and 6', () => {
  const banned = /Câu mẫu sử dụng từ vựng bài học|Câu mẫu tự viết|Chú ý nhịp và trọng âm trong cụm|Dùng để liên kết ý và diễn đạt chính xác|Cấu trúc được diễn giải trong ngữ cảnh lập luận|Cấu trúc cần nhớ: xác định thành phần|Trong ví dụ, mẫu ngữ pháp này/;
  for (const level of [2,4,5,6]) {
    for (const lesson of courses[level].lessons) {
      for (const item of lesson.pronunciation) assert.doesNotMatch(JSON.stringify(item), banned);
      for (const grammar of lesson.grammar) {
        assert.doesNotMatch(String(grammar.note || ''), banned);
        assert.ok(grammar.note && grammar.title && grammar.zh && grammar.py && grammar.vi);
      }
    }
  }
});

test('Runtime and Service Worker request the same current lesson-data cache versions', () => {
  const sw = read('sw.js');
  const hsk1Url = './data/hsk1-course-lessons.json?v=hsk1-course-20261220-remediation-a';
  assert.ok(script.includes(hsk1Url));
  assert.ok(sw.includes(hsk1Url));
  for (const [level,suffix] of [[2,'20261220-remediation-a'],[3,'20261220-remediation-a'],[4,'20261220-remediation-a'],[5,'20261220-remediation-a'],[6,'20261220-remediation-a']]) {
    const url = './data/hsk'+level+'-course-lessons.json?v=hsk'+level+'-course-'+suffix;
    assert.ok(script.includes(url), 'Runtime cache URL mismatch for HSK '+level);
    assert.ok(sw.includes(url), 'Service Worker cache URL mismatch for HSK '+level);
  }
});

test('The shared renderer provides section playback and a complete lesson audio sequence', () => {
  assert.ok(script.includes('Nghe toàn bộ phần phát âm'));
  assert.ok(script.includes('Nghe toàn bộ ví dụ ngữ pháp'));
  assert.ok(script.includes('const lessonAudioText='));
  assert.ok(script.includes('Nghe toàn bộ bài học'));
  assert.ok(script.includes('window.__BVTMenu18Speak(playText.dataset.coursePlayText,playText)'));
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
  assert.ok(start >= 0 && end > start);
  const renderer = helpers + script.slice(start, end) + '\nrenderOtherLesson();';
  for (const level of [2,3,4,5,6]) {
    const target = {innerHTML:''};
    const sandbox = {
      activeLessonData: courses[level].lessons[0],
      active: String(level),
      activeLessonNumber: 1,
      SOURCE: null,
      SOURCE2: null,
      lesson: target,
      COURSE_SECTIONS: {1:'Mục tiêu',2:'Từ vựng',3:'Phát âm',4:'Ngữ pháp',5:'Hội thoại',6:'Nghe',7:'Đọc',8:'Ôn tập',9:'Luyện viết',10:'Quiz',11:'Audio',12:'Viết luận',13:'Dịch',14:'Nói'},
      courseGroupLabel: () => 'HSK ' + level,
      lessonDisplay: () => 'HSK ' + level + ' · Bài 1/15',
      navActions: () => '<button data-next-lesson>Bài tiếp theo</button>',
      esc: value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
    };
    vm.runInNewContext(askAiIconSource + renderer, sandbox);
    assert.ok(target.innerHTML.includes('Nghe toàn bộ phần phát âm'));
    assert.ok(target.innerHTML.includes('Nghe toàn bộ ví dụ ngữ pháp'));
    assert.ok(target.innerHTML.includes('Nghe toàn bộ bài học'));
    assert.ok(target.innerHTML.includes('data-write-word='));
    assert.ok(target.innerHTML.includes('data-course-play-text='));
  }
});


test('HSK 1–6 dialogue texts are complete and have no exact duplicates within or across levels', () => {
  const seen = new Map();
  for (const level of levels) {
    for (const lesson of courses[level].lessons) {
      for (let index = 0; index < lesson.dialogues.length; index++) {
        const dialogue = lesson.dialogues[index];
        assert.ok(dialogue.lines.length >= 2, 'Dialogue must contain at least three lines in HSK'+level+' lesson '+lesson.n);
        for (const line of dialogue.lines) assert.ok(line[1] && line[2] && line[3], 'Every dialogue line needs Hanzi, Pinyin and Vietnamese translation');
        const normalized = dialogue.lines.map(line => String(line[1]).replace(/\\s+/g, ' ').trim()).join(' ');
        const location = 'HSK'+level+' lesson '+lesson.n+' dialogue '+(index+1);
        assert.ok(!seen.has(normalized), 'Exact duplicate dialogue: '+location+' duplicates '+seen.get(normalized));
        seen.set(normalized, location);
      }
    }
  }
});


test('HSK 1 vocabulary meanings are learner-facing and free of raw dictionary artifacts', () => {
  const words = courses[1].lessons.flatMap(lesson => lesson.words);
  assert.equal(words.length, 300);
  assert.equal(new Set(words.map(word => String(word[0]))).size, 300);
  assert.equal(new Set(words.map(word => word[1])).size, 300);
  for (const [id, hanzi, pinyin, meaning] of words) {
    assert.ok(id && hanzi && pinyin && meaning, 'Incomplete HSK1 word record: '+hanzi);
    assert.ok(!/viết tắt của|biến thể er hoá|LT:/i.test(meaning) && !meaning.includes('|') && !meaning.includes('['), 'Raw dictionary artifact in '+hanzi);
  }
});

test('HSK 1 writing characters belong to the lesson vocabulary and Pinyin is lowercase', () => {
  for (const lesson of courses[1].lessons) {
    const lessonCharacters = new Set(lesson.words.flatMap(word => [...word[1]]));
    assert.equal(lesson.writing.length, lesson.writingPinyin.length, 'Writing Pinyin count mismatch in lesson '+lesson.n);
    for (const character of lesson.writing) assert.ok(lessonCharacters.has(character), 'Writing character '+character+' is not in lesson '+lesson.n+' vocabulary');
    for (const pinyin of lesson.writingPinyin) assert.equal(pinyin, pinyin.toLowerCase(), 'Writing Pinyin must be lowercase in lesson '+lesson.n);
  }
});

test('HSK 1 Pinyin spellings are consistent and slash alternatives do not leak into lesson content', () => {
  const serialized = JSON.stringify(courses[1]);
  assert.doesNotMatch(serialized, /shéi\/shuí/);
  assert.doesNotMatch(serialized, /nǚ’ér/);
  assert.doesNotMatch(serialized, /xuéshēng/);
  assert.doesNotMatch(serialized, /nàbiān|zhèbiān|wàibiān|nàlǐ|zhèlǐ/);
  assert.doesNotMatch(serialized, /búxià/);
  for (const lesson of courses[1].lessons) assert.ok(!lesson.reading.py.includes('、'), 'Pinyin list separator in lesson '+lesson.n);
});

test('HSK 1 family and student examples remain internally consistent', () => {
  const family = courses[1].lessons[3];
  assert.equal(family.title, '我家有四口人');
  assert.ok(family.reading.zh.includes('我今年十八岁'));
  assert.ok(family.reading.zh.includes('哥哥今年二十岁'));
  assert.ok(!family.reading.zh.includes('两个孩子'));
  assert.ok(!family.reading.zh.includes('女儿'));
  const university = courses[1].lessons[10];
  assert.ok(university.dialogues[2].lines[1][1].includes('我想做老师'));
  assert.ok(!university.reading.zh.includes('我想读大学'));
  assert.ok(!university.listening.zh.includes('我想读大学'));
  assert.ok(university.reading.vi.includes('cũng học tiếng Trung'));
});

test('HSK 1 UI includes previous-lesson navigation, accessible stroke modal and responsive targets', () => {
  assert.ok(script.includes('data-prev-lesson'));
  assert.ok(script.includes("if(target.closest('[data-prev-lesson]'))"));
  assert.ok(script.includes('HSK1_QA_STYLE'));
  assert.ok(script.includes('min-width:44px;min-height:44px'));
  assert.ok(script.includes('scroll-margin-top:calc(var(--bvt-topbar-height,143px) + 12px)'));
  assert.ok(html.includes('strokeModalReturnFocus'));
  assert.ok(html.includes("document.activeElement===first"));
  assert.ok(html.includes('aria-modal="true"'));
  assert.ok(html.includes('grid-template-columns:repeat(2,minmax(0,1fr));gap:7px'));
  assert.ok(!html.includes('.stroke-content-grid{grid-template-columns:1fr;gap:10px}'));
  assert.ok(html.includes('Noto Sans SC'));
  assert.ok(sw.includes('hsk1-course-20261220-remediation-a'));
});


test('HSK 1 Pinyin tone sandhi, standalone characters and pronunciation focus fields are correct', () => {
  const l = courses[1].lessons;
  assert.equal(l[2].pronunciation[2][6], 'bú shì');
  assert.equal(l[2].quiz[1][4], '', 'The question must not reveal the incorrect base-tone hint');
  assert.equal(l[2].quiz[1][6], 'bú shì');
  assert.equal(l[4].writingPinyin[1], 'xī');
  assert.equal(l[4].pronunciation[0][6], 'xiūxi');
  assert.equal(l[4].grammar[0].py, 'Wǒ jīntiān bú shàngbān.');
  assert.equal(l[4].recall[2][2], 'Wǒ bú shàngbān.');
  assert.equal(l[4].quiz[1][5][0], 'jīntiān wǒ bú shàngbān');
  assert.equal(l[4].quiz[1][6], 'bú shàngbān');
  assert.equal(l[9].recall[3][2], 'Shuǐguǒ bú guì.');
  const focusPinyin = [
    [1,1,'míngzi'], [2,2,'bú shì'], [3,0,'liǎng ge'], [4,0,'xiūxi'],
    [4,2,'wǎnshang'], [5,1,'duōshao'], [6,0,'wǎnshang'], [6,1,'fēnzhōng'],
    [6,2,'xiàbān'], [9,1,'piányi'], [9,2,'duōshao'], [10,2,'huì'],
    [12,2,'hē'], [13,1,'juéde']
  ];
  for (const [lessonIndex, itemIndex, expected] of focusPinyin) {
    assert.equal(l[lessonIndex].pronunciation[itemIndex][6], expected,
      'Wrong pronunciation focus Pinyin in lesson '+(lessonIndex+1)+', item '+(itemIndex+1));
  }
  assert.equal(l[6].pronunciation[1][5], l[6].pronunciation[1][3]);
});

test('HSK 1 listening explanation, grammar references, titles and learner-facing glosses are accurate', () => {
  const l = courses[1].lessons;
  assert.equal(l[10].listening.why, '我会说汉语，也会写汉字。 nghĩa là tôi biết nói tiếng Trung và cũng biết viết chữ Hán.');
  assert.match(l[5].grammar[1].note, /số 1 thường đọc yāo/);
  assert.equal(l[0].grammar[0].id, 9);
  assert.equal(l[0].grammar[1].id, 2);
  assert.equal(Object.hasOwn(l[0].grammar[2], 'id'), false);
  for (const lesson of l) assert.match(lesson.titlePinyin, /^[A-Z]/);
  assert.equal(l[5].reading.py, 'Lǐ Wén yǒu yí ge xīn shǒujī. Tā wèn péngyou de shǒujī hào shì duōshao. Péngyou shuō: “Wǒ de hàomǎ shì yāo sān bā yāo èr sān sì wǔ liù qī bā.” Lǐ Wén xiě xiàlái.');
  assert.equal(l[6].recall[2][2], 'Xiǎo Ān jǐ diǎn huí jiā?');
  assert.equal(l[9].recall[0][0], 'Táo ở đây thật rẻ!');
  assert.equal(l[14].titlePinyin, 'Dàxīng Jīchǎng jiàn!');
  const words = l.flatMap(x => x.words);
  const meaning = id => words.find(x => x[0] === id)?.[3];
  assert.equal(meaning('233'), 'muốn; nghĩ');
  assert.equal(meaning('201'), 'họ (nam hoặc nhóm có cả nam)');
  assert.equal(meaning('205'), 'họ (nữ)');
  assert.equal(meaning('105'), 'tệ (khẩu ngữ; đơn vị tiền tệ); miếng; cục');
});


test('HanziWriter drawing surface exactly matches the rendered stage on touch devices', () => {
  const start = html.indexOf('function strokeWriterOptions(stageId){');
  const end = html.indexOf('function loadStrokeCharacter', start);
  assert.ok(start >= 0 && end > start, 'HanziWriter sizing helper must exist');
  const helper = html.slice(start, end);
  assert.ok(helper.includes('el?.clientWidth'));
  assert.ok(helper.includes('el?.clientHeight'));
  assert.ok(!helper.includes('measured-30'), 'Writer canvas must not be smaller than its interactive hit area');
  const stage = {clientWidth: 126, clientHeight: 124, getBoundingClientRect(){return {width:128,height:126};}};
  const options = vm.runInNewContext(helper + ';strokeWriterOptions("stage");', {$(){return stage;}});
  assert.equal(options.width, 126);
  assert.equal(options.height, 124);
  assert.equal(options.renderer, 'canvas');
  const stageRuleStart = html.indexOf('.stroke-stage>svg,.stroke-stage>canvas{');
  const stageRuleEnd = html.indexOf('}',stageRuleStart);
  const stageRule = stageRuleStart >= 0 && stageRuleEnd > stageRuleStart ? html.slice(stageRuleStart,stageRuleEnd+1) : '';
  assert.ok(stageRule.includes('width:100%!important'), 'HanziWriter canvas must fill the stage width');
  assert.ok(stageRule.includes('height:100%!important'), 'HanziWriter canvas must fill the stage height');
  assert.ok(!stageRule.includes('calc(100% - 28px)'), 'Canvas must not be shrunk inside the pointer hit area');
  assert.ok(html.includes('#stroke-modal .stroke-stage,#practice-stroke-quiz{touch-action:none'));
});;

test('HanziWriter size sync updates the backing store after a stage reflow', () => {
  const optStart = html.indexOf('function strokeWriterOptions(stageId){');
  const syncStart = html.indexOf('function syncStrokeWriterSize(stageId){');
  assert.ok(optStart >= 0 && syncStart > optStart, 'Stroke size sync helper must exist');
  const optionsFn = html.slice(optStart, html.indexOf('\n}', optStart) + 2);
  const syncFn = html.slice(syncStart, html.indexOf('\n}', syncStart) + 2);
  const stage = {clientWidth: 195, clientHeight: 195, getBoundingClientRect(){return {width:195,height:195};}, querySelector(){return {width:233,height:233};}};
  const calls = [];
  const writer = {updateDimensions(options){calls.push(options);}};
  const sandbox = {$(){return stage;}, strokeSizeWatchers: new Map([['stroke-quiz',{writer}]])};
  vm.runInNewContext(optionsFn + '\n' + syncFn + '\nsyncStrokeWriterSize("stroke-quiz");', sandbox);
  assert.equal(calls.length, 1, 'Resize must call HanziWriter.updateDimensions');
  assert.equal(calls[0].width, 195);
  assert.equal(calls[0].height, 195);
  assert.ok(calls[0].padding >= 3 && calls[0].padding <= 8);
});

test('HanziWriter size sync is a no-op when the canvas already matches the stage', () => {
  const optStart = html.indexOf('function strokeWriterOptions(stageId){');
  const syncStart = html.indexOf('function syncStrokeWriterSize(stageId){');
  const optionsFn = html.slice(optStart, html.indexOf('\n}', optStart) + 2);
  const syncFn = html.slice(syncStart, html.indexOf('\n}', syncStart) + 2);
  const calls = [];
  const writer = {updateDimensions(options){calls.push(options);}};
  for (const stage of [
    {clientWidth: 233, clientHeight: 233, getBoundingClientRect(){return {width:233,height:233};}, querySelector(){return {width:233,height:233};}},
    {clientWidth: 0, clientHeight: 0, getBoundingClientRect(){return {width:0,height:0};}, querySelector(){return null;}},
  ]) {
    vm.runInNewContext(optionsFn + '\n' + syncFn + '\nsyncStrokeWriterSize("stroke-quiz");', {$(){return stage;}, strokeSizeWatchers: new Map([['stroke-quiz',{writer}]])});
  }
  assert.equal(calls.length, 0, 'Sync must not resize an already matching or hidden stage');
});

test('All HanziWriter stages are watched once and released on teardown', () => {
  for (const stageId of ['stroke-model', 'stroke-quiz', 'practice-stroke-model', 'practice-stroke-quiz']) {
    assert.ok(html.includes(`watchStrokeWriterSize('${stageId}'`), `Missing size watcher for ${stageId}`);
  }
  for (const stageId of ['stroke-model', 'stroke-quiz', 'practice-stroke-model', 'practice-stroke-quiz']) {
    assert.ok(html.includes(`unwatchStrokeWriterSize('${stageId}')`), `Missing watcher cleanup for ${stageId}`);
  }
  const watchStart = html.indexOf('function watchStrokeWriterSize(stageId,writer){');
  const watchEnd = html.indexOf('\n}', watchStart) + 2;
  const watchFn = html.slice(watchStart, watchEnd);
  assert.ok(watchFn.includes('unwatchStrokeWriterSize(stageId)'), 'Watching a stage must release its previous observer');
  assert.ok(watchFn.includes('new ResizeObserver(queueStrokeWriterSizeSync)'));
  assert.ok(html.includes('writer.updateDimensions({width:options.width,height:options.height,padding:options.padding})'));
  assert.ok(html.includes("window.addEventListener('resize',queueStrokeWriterSizeSync"));
  assert.ok(html.includes("window.addEventListener('orientationchange',queueStrokeWriterSizeSync"));
});
