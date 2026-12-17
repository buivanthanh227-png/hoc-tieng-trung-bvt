'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const levels = [1,2,3,4,5,6];
const courses = Object.fromEntries(levels.map(level => [level, JSON.parse(read('data/hsk'+level+'-course-lessons.json'))]));
const han = /[\u3400-\u9fff]/;

test('HSK 1–6 lesson files retain complete lesson structures and vocabulary mappings', () => {
  for (const level of levels) {
    const course = courses[level];
    if (level !== 1) assert.equal(course.level, level);
    assert.equal(course.lessons.length, level === 1 ? 14 : 15);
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
  assert.ok(script.includes('Chỉ hiển thị nghĩa tiếng Việt. Hãy tự nhớ và nhập chữ Hán, không có Pinyin gợi ý.'));
  assert.ok(!script.includes("esc(x[0])+py(x[2])+'</span><input type=\\\"text\\\" data-recall="));
  assert.ok(!script.includes("'+x[0]+'<small class=\\\"course-pinyin\\\">'+x[2]+'</small></span><input class=\\\"field\\\" data-recall="));
  const start = script.indexOf('function renderOtherLesson(){');
  const end = script.indexOf('\\nfunction render(){', start);
  const renderer = script.slice(start, end) + '\\nrenderOtherLesson();';
  for (const level of [2,3,4,5,6]) {
    const target = {innerHTML:''};
    const sandbox = {
      activeLessonData: courses[level].lessons[0],
      active: String(level),
      activeLessonNumber: 1,
      SOURCE: null,
      SOURCE2: null,
      lesson: target,
      navActions: () => '',
      esc: value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])),
      py: value => '<small class="course-pinyin">'+String(value ?? '')+'</small>'
    };
    vm.runInNewContext(renderer, sandbox);
    const recallStart = target.innerHTML.indexOf('ÔN TẬP – NGHĨA TIẾNG VIỆT → HÁN TỰ');
    assert.ok(recallStart >= 0, 'Missing Vietnamese-to-Hanzi recall in HSK '+level);
    const recallEnd = target.innerHTML.indexOf('id="course-result"', recallStart);
    const recallHtml = target.innerHTML.slice(recallStart, recallEnd);
    assert.doesNotMatch(recallHtml, /course-pinyin|pinyin/i, 'Pinyin leaked into HSK '+level+' recall prompt');
    assert.match(recallHtml, /Nhập chữ Hán/);
  }
});

test('HSK 2, 4, 5 and 6 pronunciation examples explicitly teach the selected headword', () => {
  for (const level of [2,4,5,6]) {
    for (const lesson of courses[level].lessons) {
      for (const item of lesson.pronunciation) {
        const head = String(item[0]).split(/\s+/)[0];
        const row = lesson.words.find(word => String(word[1]) === head);
        assert.ok(row, 'Missing vocabulary mapping for '+head+' in HSK'+level);
        assert.ok(String(item[2]).includes('“'+head+'”'), 'Example does not target '+head+' in HSK'+level);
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
      assert.ok(lesson.dialogues[0].lines.every(line => lesson.reading.zh.includes(line[1])));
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
  for (const [level,version] of [[2,'d'],[3,'b'],[4,'f'],[5,'f'],[6,'f']]) {
    const url = './data/hsk'+level+'-course-lessons.json?v=hsk'+level+'-course-20261217'+version;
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
  const start = script.indexOf('function renderOtherLesson(){');
  const end = script.indexOf('\nfunction render(){', start);
  assert.ok(start >= 0 && end > start);
  const renderer = script.slice(start, end) + '\nrenderOtherLesson();';
  for (const level of [2,3,4,5,6]) {
    const target = {innerHTML:''};
    const sandbox = {
      activeLessonData: courses[level].lessons[0],
      active: String(level),
      activeLessonNumber: 1,
      SOURCE: null,
      SOURCE2: null,
      lesson: target,
      navActions: () => '<button data-next-lesson>Bài tiếp theo</button>',
      esc: value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
    };
    vm.runInNewContext(renderer, sandbox);
    assert.ok(target.innerHTML.includes('Nghe toàn bộ phần phát âm'));
    assert.ok(target.innerHTML.includes('Nghe toàn bộ ví dụ ngữ pháp'));
    assert.ok(target.innerHTML.includes('Nghe toàn bộ bài học'));
    assert.ok(target.innerHTML.includes('data-write-word='));
    assert.ok(target.innerHTML.includes('data-course-play-text='));
  }
});
