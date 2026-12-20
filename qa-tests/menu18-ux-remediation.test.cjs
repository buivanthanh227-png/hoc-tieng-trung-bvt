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
const widget = read('bvt-ai-chat-widget.js');
const sw = read('sw.js');

function constLine(source, name) {
  const line = source.split('\n').find(value => value.startsWith('const ' + name + '='));
  assert.ok(line, name + ' is missing');
  return line.slice(('const ' + name + '=').length).replace(/;$/, '');
}

function constValue(source, name) {
  return vm.runInNewContext('(' + constLine(source, name) + ')');
}

function extractBalanced(source, marker) {
  const start = source.indexOf(marker);
  assert.ok(start >= 0, marker + ' is missing');
  let depth = 0;
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unbalanced block for ' + marker);
}

const config = constValue(script, 'HSK_COURSE_CONFIG');
const stats = constValue(script, 'LEVEL_CONTENT_STATS');
const sections = constValue(script, 'COURSE_SECTIONS');

test('AI launcher is hidden for an open lesson at every width and for the whole panel on small screens', () => {
  assert.ok(script.includes("host.classList.toggle('course-panel-open',visible)"));
  assert.ok(script.includes("host.classList.toggle('course-lesson-open',visible&&!lesson.hidden)"));
  assert.ok(widget.includes(':host(.course-lesson-open) .launcher-wrap{display:none!important}'));
  assert.ok(widget.includes('@media(max-width:1024px){:host(.course-panel-open) .launcher-wrap{display:none!important}}'));
  assert.ok(widget.includes('@media(max-width:700px){:host(.hsk2-lesson-open) .launcher-wrap,:host(.course-panel-open) .launcher-wrap{display:none!important}}'));
});

test('writing CTA sends the whole lesson writing list and refuses an empty Hanzi payload', () => {
  assert.ok(script.includes('const writingWords=activeLessonData&&Array.isArray(activeLessonData.writing)?activeLessonData.writing.filter(Boolean):[];'));
  assert.ok(script.includes('window.__BVTMenu18OpenWriting(writingWords)'));
  assert.ok(!script.includes('const firstWriting='));
  const openWriting = extractBalanced(html, 'window.__BVTMenu18OpenWriting=function(word)');
  assert.ok(openWriting.includes('Array.isArray(word)'));
  assert.ok(openWriting.includes('Không tìm thấy chữ Hán để luyện viết.'));
  assert.ok(openWriting.includes("title.textContent='Luyện viết '+chars.length+' chữ của bài'"));

  const calls = [];
  const context = {
    window: {},
    document: { getElementById: () => ({ textContent: '' }) },
    entryForWord: () => null,
    openStrokeModal: row => calls.push(row),
    toast: message => calls.push(message)
  };
  vm.runInNewContext(
    openWriting + '\nwindow.__BVTMenu18OpenWriting(["老人","邻居"]);window.__BVTMenu18OpenWriting("  ");',
    context
  );
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], '老人邻居');
  assert.equal(calls[1], 'Không tìm thấy chữ Hán để luyện viết.');
});

test('speech buttons keep their visible label and expose a speaking state', () => {
  const source = extractBalanced(html, 'function markSpeechButton(button,title)');
  const labelled = {
    textContent: '🔊 Nghe toàn bộ 5 từ vựng',
    title: '',
    attrs: {},
    querySelector() { return null; },
    getAttribute(name) { return this.attrs[name] || null; },
    setAttribute(name, value) { this.attrs[name] = value; }
  };
  vm.runInNewContext(source + '\nmarkSpeechButton(labelled,"Nghe từ vựng");', { labelled });
  assert.equal(labelled.textContent, '🔊 Nghe toàn bộ 5 từ vựng');
  assert.equal(labelled.attrs['aria-label'], 'Nghe từ vựng');
  assert.ok(html.includes("button.dataset.speaking='1';button.setAttribute('aria-busy','true');"));
  assert.ok(html.includes("button.removeAttribute('data-speaking');button.removeAttribute('aria-busy');"));
  assert.ok(html.includes('clearSpeaking();'));
});

test('speak and write controls keep a 44x44 minimum touch target in every level theme', () => {
  const remediation = script.slice(
    script.indexOf('const REMEDIATION_STYLE='),
    script.indexOf('const HSK2_QA_STYLE=')
  );
  for (const selector of [
    '.course-word>button',
    'button[data-speak]',
    '[data-write-word]',
    '.course-question button',
    '[data-listen-answer]',
    '.course-part-nav button'
  ]) {
    assert.ok(remediation.includes(selector), selector + ' must be covered by the touch-target rule');
  }
  assert.ok(remediation.includes('min-width:44px;min-height:44px'));
});

test('recall waits for a completed answer and offers an explicit check action', () => {
  assert.ok(script.includes("paintRecall(input,state==='wrong'?'typing':state)"));
  assert.ok(script.includes("panel.addEventListener('compositionstart'"));
  assert.ok(script.includes("panel.addEventListener('compositionend'"));
  assert.ok(script.includes("panel.addEventListener('focusout'"));
  assert.ok(script.includes('data-check-recall>✓ Kiểm tra câu trả lời</button>'));
  assert.ok(script.includes("if(target.closest('[data-check-recall]')){updateRecallSummary(true);return;}"));
  assert.ok(script.includes('aria-label="Nhập chữ Hán cho: '));

  const normSource = script.split('\n').find(line => line.startsWith('const normRecall='));
  const normContext = {};
  vm.runInNewContext(normSource + '\nresult=[normRecall("《你好》。"),normRecall("你好"),normRecall("你好吗")];', normContext);
  assert.equal(normContext.result[0], '你好');
  assert.equal(normContext.result[0], normContext.result[1]);
  assert.notEqual(normContext.result[1], normContext.result[2]);

  const summarySource = extractBalanced(script, 'function updateRecallSummary(grade)');
  const typingResult = { textContent: '' };
  const typingFields = [
    { value: 'a', dataset: { state: 'typing' } },
    { value: '', dataset: {} }
  ];
  vm.runInNewContext(summarySource + '\nupdateRecallSummary();', {
    lesson: {
      querySelectorAll: () => typingFields,
      querySelector: () => typingResult
    },
    paintRecall() {},
    recallState: () => 'wrong'
  });
  assert.match(typingResult.textContent, /đang nhập/);
  assert.doesNotMatch(typingResult.textContent, /đúng 0 câu/);

  const gradedResult = { textContent: '' };
  const gradedFields = [
    { value: 'a', dataset: { state: 'correct' } },
    { value: '', dataset: {} }
  ];
  vm.runInNewContext(summarySource + '\nupdateRecallSummary();', {
    lesson: {
      querySelectorAll: () => gradedFields,
      querySelector: () => gradedResult
    },
    paintRecall() {},
    recallState: () => 'wrong'
  });
  assert.match(gradedResult.textContent, /đã chấm 1 câu, đúng 1 câu/);

  const finalResult = { textContent: '' };
  const finalFields = [
    { value: 'a', dataset: { state: 'correct' } },
    { value: 'b', dataset: { state: 'wrong' } }
  ];
  vm.runInNewContext(summarySource + '\nupdateRecallSummary();', {
    lesson: {
      querySelectorAll: () => finalFields,
      querySelector: () => finalResult
    },
    paintRecall() {},
    recallState: () => 'wrong'
  });
  assert.match(finalResult.textContent, /Kết quả: 1\/2 câu đúng/);
});

test('quiz success and failure colours cannot be overridden by the level theme', () => {
  const remediation = script.slice(
    script.indexOf('const REMEDIATION_STYLE='),
    script.indexOf('const HSK2_QA_STYLE=')
  );
  assert.ok(remediation.includes('.course-question button.right,#panel-hsk-course [data-listen-answer].right{border-color:#16a34a!important;background:#f0fdf4!important;color:#166534!important}'));
  assert.ok(remediation.includes('.course-question button.wrong,#panel-hsk-course [data-listen-answer].wrong{border-color:#dc2626!important;background:#fff1f2!important;color:#991b1b!important}'));
  assert.ok(script.includes('button.right{border-color:#16a34a;color:#166534}'));
  assert.ok(script.includes('button.wrong{border-color:#dc2626;color:#991b1b}'));
  assert.ok(script.includes("if(!ok)node.querySelector('[data-answer=\"'+q[2]+'\"]')?.classList.add('right');"));
  assert.ok(script.includes("if(!ok)node.querySelector('[data-listen-answer=\"'+activeLessonData.listening.answer+'\"]')?.classList.add('right');"));
  assert.ok(script.includes("(ok?'Chính xác. ':'Chưa đúng. ')"));
});

test('loading, timeout and retry states always keep a way back and a clear message', () => {
  assert.ok(script.includes('class="course-loading" role="status"'));
  assert.ok(script.includes('class="course-return-btn" data-back'));
  assert.ok(script.includes('data-retry-lesson="'));
  assert.ok(script.includes('data-retry-level="'));
  assert.ok(script.includes('data-back-levels'));
  assert.ok(script.includes('Mạng có thể chậm. Bạn có thể chờ hoặc quay lại danh sách bài.'));
  assert.ok(script.includes('Bạn đang ngoại tuyến và '));

  const timeoutSource = extractBalanced(script, 'function withTimeout(promise,ms=15000)');
  return assert.rejects(
    vm.runInNewContext(timeoutSource + '\nwithTimeout(new Promise(()=>{}),5);', { Promise, setTimeout }),
    /timeout/
  );
});

test('timeouts clear the cached loader so retry is not stuck on the same promise', () => {
  assert.ok(script.includes('function clearLevelDataCache(level)'));
  assert.ok(script.includes("if(String(error&&error.message||'').includes('timeout'))clearLevelDataCache(active);"));
  assert.ok(script.includes("if(String(error&&error.message||'').includes('timeout'))clearLevelDataCache('2');"));
  assert.ok(script.includes("if(String(error&&error.message||'').includes('timeout'))clearLevelDataCache(n);"));
  assert.ok(script.includes('const token=++lessonRequestToken;'));
  assert.ok(script.includes('if(token!==lessonRequestToken||activeLessonNumber!==requested||lesson.hidden||!levelMatches(data))return;'));
  assert.ok(script.includes("if(active!=='2'||list.hidden)return;"));
  assert.ok(script.includes('if(active!==n||list.hidden)return;'));

  const timeoutSource = extractBalanced(script, 'function courseTimeout(level)');
  const context = { HSK_COURSE_CONFIG: config };
  vm.runInNewContext(timeoutSource + '\nresult=[courseTimeout("3"),courseTimeout("7"),courseTimeout("9")];', context);
  assert.deepEqual(Array.from(context.result), [15000, 30000, 30000]);
});

test('C1/C2/C3 lessons expose their group and ordinal in the lesson header and loading message', () => {
  assert.deepEqual(Array.from(config['7'].range), [1, 15]);
  assert.deepEqual(Array.from(config['8'].range), [16, 30]);
  assert.deepEqual(Array.from(config['9'].range), [31, 45]);
  assert.equal(config['7'].code, 'C1');
  assert.equal(config['8'].code, 'C2');
  assert.equal(config['9'].code, 'C3');
  assert.ok(script.includes("courseGroupLabel(active)+' · Bài '+lessonOrdinal(n)+'/'+total"));
  assert.ok(script.includes("esc(group)+' · Bài '+ordinal+'/'+total"));
  assert.ok(script.includes("Đang tải '+esc(lessonDisplay(requested))"));

  const context = {
    HSK_COURSE_CONFIG: config,
    active: '8',
    lessonTotal: () => 15
  };
  vm.runInNewContext(
    [
      extractBalanced(script, 'function courseGroupLabel(n)'),
      extractBalanced(script, 'function lessonOrdinal(n)'),
      extractBalanced(script, 'function lessonRange()'),
      extractBalanced(script, 'function lessonDisplay(n)'),
      'result=[lessonDisplay(16),lessonDisplay(30)];'
    ].join('\n'),
    context
  );
  assert.deepEqual(Array.from(context.result), ['C2 · Bài 1/15', 'C2 · Bài 15/15']);
});

test('part navigation uses section names, accessible labels and optional sections', () => {
  assert.equal(sections[2], 'Từ vựng');
  assert.equal(sections[4], 'Ngữ pháp');
  assert.equal(sections[5], 'Hội thoại');
  assert.equal(sections[6], 'Nghe');
  assert.equal(sections[7], 'Đọc');
  assert.equal(sections[8], 'Ôn tập');
  assert.equal(sections[9], 'Luyện viết');
  assert.equal(sections[10], 'Quiz');
  assert.ok(script.includes('Array.from({length:11}'));
  assert.ok(script.includes('data-jump-part="'));
  assert.ok(script.includes('aria-label="Mở phần '));
  assert.ok(script.includes('aria-pressed="'));
  assert.ok(script.includes('[d.writingTask?12:0,d.translation?13:0,d.speaking?14:0]'));
  assert.ok(script.includes('b.setAttribute(\'aria-pressed\',String(on));'));
});

test('returning to the list scrolls to the top and reload restores a valid saved position', () => {
  assert.ok(script.includes('requestAnimationFrame(()=>list.scrollIntoView({behavior:\'smooth\',block:\'start\'}))'));
  assert.ok(script.includes('requestAnimationFrame(()=>levelBox.scrollIntoView({behavior:\'smooth\',block:\'start\'}))'));
  assert.ok(script.includes("const COURSE_POSITION_KEY='bvt-menu18-last-position-v1'"));
  assert.ok(script.includes('const savedPosition=readCoursePosition();'));
  assert.ok(script.includes('if(savedPosition){choose(savedPosition.level);if(savedPosition.open)window.setTimeout(()=>open(savedPosition.lesson),0);}'));

  const readSource = extractBalanced(script, 'function readCoursePosition()');
  const valid = {
    LEVELS: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
    HSK_COURSE_CONFIG: config,
    COURSE_POSITION_KEY: 'bvt-menu18-last-position-v1',
    window: { localStorage: { getItem: () => JSON.stringify({ level: '8', lesson: 30, open: true }) } }
  };
  vm.runInNewContext(readSource + '\nresult=readCoursePosition();', valid);
  assert.deepEqual({ ...valid.result }, { level: '8', lesson: 30, open: true });

  const invalid = {
    LEVELS: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
    HSK_COURSE_CONFIG: config,
    COURSE_POSITION_KEY: 'bvt-menu18-last-position-v1',
    window: { localStorage: { getItem: () => JSON.stringify({ level: '8', lesson: 31, open: true }) } }
  };
  vm.runInNewContext(readSource + '\nresult=readCoursePosition();', invalid);
  assert.equal(invalid.result, null);
});

test('service worker keeps HSK 1-6 required, HSK 7-9 optional and does not block activation on the large file', () => {
  const required = sw.match(/const REQUIRED_APP_FILES = \[([\s\S]*?)\];/)[1];
  const optional = sw.match(/const OPTIONAL_APP_FILES = \[([\s\S]*?)\];/)[1];
  for (let level = 1; level <= 6; level++) assert.ok(required.includes('hsk' + level + '-course-lessons.json'));
  assert.ok(!required.includes('hsk7-9-course-lessons.json'));
  assert.ok(optional.includes('hsk7-9-course-lessons.json'));
  assert.ok(sw.includes('const optional = Promise.allSettled(OPTIONAL_APP_FILES'));
  assert.ok(sw.indexOf('await self.skipWaiting();') < sw.indexOf('await optional;'));
  assert.ok(!sw.includes('PINYIN_AUDIO_CACHE'));
  assert.ok(!sw.includes('LOCAL_PINYIN_AUDIO_ENABLED'));
  assert.ok(sw.includes('build-time placeholder'));
  assert.ok(sw.includes("url.pathname.includes('/data/hsk7-9-course-lessons.json')"));
});

test('HTML, runtime and service worker cache versions stay synchronized and V43.0 is preserved', () => {
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261220-vocabulary-pagination-b'));
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261220-vocabulary-pagination-b'));
  assert.ok(html.includes('bvt-ai-chat-widget.js?v=ai-chat-v17-20261220-remediation-a'));
  assert.ok(sw.includes('bvt-ai-chat-widget.js?v=ai-chat-v17-20261220-remediation-a'));
  assert.ok(html.includes('sw.js?v=bvt-cache-20261220-menu18-remediation-a'));
  assert.ok(sw.includes("CACHE_NAME = 'hoc-trung-app-shell-v43-0-menu18-remediation-20261220a'"));
  assert.ok(html.includes('HỌC TIẾNG TRUNG BVT-V43.0'));
  assert.ok(read('manifest.webmanifest').includes('HỌC TIẾNG TRUNG BVT-V43.0'));
});

test('course data is escaped before it reaches lesson HTML', () => {
  const escLine = script.split('\n').find(line => line.startsWith('const esc='));
  const context = {};
  vm.runInNewContext(escLine + '\nresult=esc("<img src=x onerror=alert(1)> & \'quote\'");', context);
  assert.equal(context.result, '&lt;img src=x onerror=alert(1)&gt; &amp; &#39;quote&#39;');
  assert.ok(script.includes("esc(d.title)"));
  assert.ok(script.includes("esc(d.vi)"));
  assert.ok(script.includes("esc(d.theme)"));
  assert.ok(script.includes("esc(w[1])"));
  assert.ok(script.includes("esc(w[2])"));
  assert.ok(script.includes("esc(w[3])"));
  assert.ok(script.includes("esc(x.zh)"));
  assert.ok(script.includes("pyLine(x.py)"));
  assert.ok(script.includes("esc(x.vi)"));
});

test('level cards describe the real grammar entry count and the real CTI catalogue count', () => {
  const cti = JSON.parse(read('data/menu1-grammar-593-vi.json')).records;
  for (let level = 1; level <= 6; level++) {
    const course = JSON.parse(read('data/hsk' + level + '-course-lessons.json'));
    const entries = course.lessons.flatMap(lesson => lesson.grammar || []).length;
    const catalogue = cti.filter(record => String(record.level) === String(level)).length;
    assert.ok(stats[level].grammar.includes(entries + ' cấu trúc trong bài'), 'HSK ' + level + ' lesson grammar count');
    assert.ok(stats[level].grammar.includes(catalogue + ' mục CTI'), 'HSK ' + level + ' CTI count');
  }
  const advanced = JSON.parse(read('data/hsk7-9-course-lessons.json'));
  for (const [level, range, code] of [[7, [1, 15], 'C1'], [8, [16, 30], 'C2'], [9, [31, 45], 'C3']]) {
    const entries = advanced.lessons
      .filter(lesson => lesson.n >= range[0] && lesson.n <= range[1])
      .flatMap(lesson => lesson.grammar || []).length;
    assert.ok(stats[level].grammar.includes(entries + ' cấu trúc trong nhóm ' + code), code + ' grammar count');
  }
});

test('the Menu 18 AI prompt is preserved and opens the assistant without a production call in tests', () => {
  assert.ok(script.includes("'Hãy giải thích chi tiết cách sử dụng từ vựng tiếng Trung sau:'"));
  assert.ok(script.includes("'- Chữ Hán: '+word[1]"));
  assert.ok(script.includes("'- Pinyin: '+word[2]"));
  assert.ok(script.includes("'- Nghĩa tiếng Việt: '+word[3]"));
  assert.ok(script.includes("typeof target.BVTAiChat.ask==='function'"));
  assert.ok(script.includes("target.BVTAiChat.open(prompt)"));
  assert.ok(script.includes('button.textContent=\'Đang kết nối AI…\''));
  assert.ok(!script.includes('bvt-ai-chat-worker'));
  assert.ok(!script.includes('api.openai.com'));
  assert.ok(!script.includes('loadRecords'));
  assert.ok(!script.includes('vocab()'));
});
