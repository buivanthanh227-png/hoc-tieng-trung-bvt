'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const course = JSON.parse(read('data/hsk6-course-lessons.json'));
const dictionary = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
const grammarBank = JSON.parse(read('data/menu1-grammar-593-vi.json'));
const dictionaryById = new Map(dictionary.records.map(row => [String(row.id), row]));
const grammarById = new Map(grammarBank.records.map(row => [row.id, row]));
const lessons = course.lessons;
const allWords = lessons.flatMap(lesson => lesson.words);
const allGrammar = lessons.flatMap(lesson => lesson.grammar);
const CJK = /[\u3400-\u9fff]/;
const CJK_PUNCTUATION = /[，。！？；：]/;
const VIETNAMESE_LETTERS = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

function countHanzi(text) {
  return (String(text).match(/[\u3400-\u9fff]/g) || []).length;
}

function countPinyinTokens(text) {
  return String(text).split(/\s+/).filter(token => /^[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹ'’]+$/.test(token)).length;
}

test('HSK 6 has 15 ordered lessons, 1,800 unique vocabulary IDs and 75 unique grammar IDs', () => {
  assert.equal(course.level, 6);
  assert.equal(course.totalVocabulary, 1800);
  assert.equal(lessons.length, 15);
  assert.deepEqual(lessons.map(lesson => lesson.n), Array.from({ length: 15 }, (_, i) => i + 1));
  assert.equal(allWords.length, 1800);
  assert.equal(new Set(allWords.map(word => String(word[0]))).size, 1800);
  assert.equal(allGrammar.length, 75);
  assert.equal(new Set(allGrammar.map(item => item.id)).size, 75);
  assert.ok(allGrammar.every(item => item.sourceLevel === 5 || item.sourceLevel === 6));
});

test('HSK 6 vocabulary matches the protected HSK 3.0 dictionary exactly', () => {
  for (const word of allWords) {
    const source = dictionaryById.get(String(word[0]));
    assert.ok(source, 'Missing HSK dictionary ID ' + word[0]);
    assert.equal(word[1], String(source.word).replace(/\d+$/, ''), 'Hanzi mismatch for ID ' + word[0]);
    assert.equal(word[2], source.pinyin, 'Pinyin mismatch for ID ' + word[0]);
    assert.match(source.levelName, /^六级/, 'Vocabulary ID ' + word[0] + ' is not primarily HSK 6');
  }
});

test('HSK 6 vocabulary is learner-facing without numeric suffixes or raw CVDICT artifacts', () => {
  const banned = /chưa có mục khớp|biến thể của|viết tắt của|LT:|dùng trong tên|\||họ \[|^xem /i;
  for (const word of allWords) {
    assert.doesNotMatch(String(word[1]), /\d$/, 'Hanzi headword contains a numeric suffix: ' + word[1]);
    assert.ok(word[3] && word[3].trim(), 'Missing Vietnamese meaning for ID ' + word[0]);
    assert.doesNotMatch(String(word[3]), banned, 'Raw dictionary artifact for ID ' + word[0] + ': ' + word[3]);
    assert.doesNotMatch(String(word[3]), CJK, 'Chinese text leaked into the Vietnamese meaning for ID ' + word[0]);
  }
});

test('HSK 6 pronunciation examples are real sentences that use the focus word', () => {
  const meta = /请先读|注意.*声调和词义|学会.*以后，试着用它表达|Từ trọng tâm|Đọc đủ các âm tiết/;
  for (const lesson of lessons) {
    assert.equal(lesson.pronunciation.length, 3, 'Lesson ' + lesson.n + ' needs three pronunciation items');
    for (const item of lesson.pronunciation) {
      assert.ok(item[0] && item[1] && item[2] && item[3] && item[4], 'Incomplete pronunciation item in lesson ' + lesson.n);
      const word = lesson.words.find(entry => entry[1] === item[0]);
      assert.ok(word, 'Pronunciation word is not in the lesson vocabulary: ' + item[0]);
      assert.ok(String(item[2]).includes(String(item[0])), 'Pronunciation example must use ' + item[0]);
      assert.ok(String(item[3]).includes(String(word[2])), 'Pronunciation Pinyin must contain the headword reading for ' + item[0]);
      assert.doesNotMatch(String(item[2]), meta, 'Pronunciation example is still a meta instruction for ' + item[0]);
      assert.doesNotMatch(String(item[4]), meta, 'Pronunciation translation is still a meta instruction for ' + item[0]);
      assert.ok(CJK.test(item[2]) && CJK.test(item[4]) === false, 'Pronunciation example/translation language mismatch for ' + item[0]);
      const expectedTokens = countHanzi(item[2]) - countHanzi(item[0]) + 1;
      assert.equal(countPinyinTokens(item[3]), expectedTokens, 'Pronunciation Pinyin syllable count mismatch for ' + item[0]);
    }
  }
});

test('HSK 6 grammar maps to the canonical Menu 1.3 bank without alteration', () => {
  for (const item of allGrammar) {
    const source = grammarById.get(item.id);
    assert.ok(source, 'Missing canonical grammar ID ' + item.id);
    assert.equal(source.level, item.sourceLevel, 'Grammar ID ' + item.id + ' source level mismatch');
    assert.equal(item.title, source.grammar);
    assert.equal(item.note, source.grammarVi);
    assert.equal(item.zh, source.examples[0].zh);
    assert.equal(item.py, source.examples[0].pinyin);
    assert.ok(item.vi && item.vi.trim(), 'Grammar ID ' + item.id + ' needs a Vietnamese sentence translation');
  }
});

test('HSK 6 dialogues, reading and listening keep complete Hanzi, Pinyin and Vietnamese fields', () => {
  for (const lesson of lessons) {
    assert.equal(lesson.dialogues.length, 3);
    for (const dialogue of lesson.dialogues) {
      assert.ok(dialogue.title && dialogue.titlePinyin);
      for (const line of dialogue.lines) {
        assert.equal(line.length, 6);
        assert.ok(line[0] && line[1] && line[2] && line[3] && line[4]);
        assert.doesNotMatch(String(line[3]), CJK_PUNCTUATION, 'Vietnamese dialogue line uses Chinese punctuation: ' + line[3]);
      }
    }
    for (const key of ['title', 'titlePinyin', 'zh', 'py', 'vi']) assert.ok(lesson.reading[key], 'Reading ' + key + ' missing in lesson ' + lesson.n);
    for (const key of ['zh', 'py', 'vi', 'question', 'why']) assert.ok(lesson.listening[key], 'Listening ' + key + ' missing in lesson ' + lesson.n);
    assert.equal(lesson.listening.options.length, 3);
    assert.equal(new Set(lesson.listening.options).size, 3, 'Listening options must be distinct in lesson ' + lesson.n);
    const correctOption = lesson.listening.options[lesson.listening.answer];
    assert.ok(CJK.test(correctOption), 'Listening correct option must be Chinese in lesson ' + lesson.n);
    assert.doesNotMatch(correctOption, VIETNAMESE_LETTERS, 'Listening correct option mixes Vietnamese into Chinese in lesson ' + lesson.n);
  }
  assert.equal(new Set(lessons.map(lesson => lesson.reading.zh)).size, 15);
  assert.equal(new Set(lessons.map(lesson => lesson.listening.zh)).size, 15);
  for (let slot = 0; slot < 3; slot++) {
    const texts = lessons.map(lesson => lesson.dialogues[slot].lines.map(line => line[1]).join(' '));
    assert.equal(new Set(texts).size, 15, 'Dialogue ' + (slot + 1) + ' is reused across lessons');
  }
});

test('HSK 6 recall prompts are Vietnamese cues with Chinese answers', () => {
  for (const lesson of lessons) {
    assert.equal(lesson.recall.length, 5);
    for (const item of lesson.recall) {
      assert.ok(item[0] && item[1], 'Incomplete recall item in lesson ' + lesson.n);
      assert.doesNotMatch(item[0], CJK, 'Recall prompt must be Vietnamese in lesson ' + lesson.n);
      assert.doesNotMatch(item[0], CJK_PUNCTUATION, 'Recall prompt uses Chinese punctuation in lesson ' + lesson.n);
      assert.ok(CJK.test(item[1]), 'Recall answer must be Chinese in lesson ' + lesson.n);
    }
  }
});

test('HSK 6 quiz and listening keys are correct and balanced', () => {
  const quizPositions = [0, 0, 0];
  const listeningPositions = [0, 0, 0];
  for (const lesson of lessons) {
    assert.equal(lesson.quiz.length, 5);
    for (const [index, question] of lesson.quiz.entries()) {
      assert.equal(question[1].length, 3);
      assert.ok(question[2] >= 0 && question[2] < 3);
      assert.ok(question[3] && question[3].trim(), 'Quiz explanation missing in lesson ' + lesson.n + ' question ' + (index + 1));
      quizPositions[question[2]]++;
      if (index > 0) {
        const structure = question[0].match(/“([^”]+)”/g).pop().replace(/[“”]/g, '');
        const grammar = lesson.grammar.find(item => item.title === structure);
        assert.ok(grammar, 'Quiz structure not found in lesson ' + lesson.n + ': ' + structure);
        assert.equal(question[1][question[2]], grammar.zh, 'Quiz answer does not match the grammar example');
        assert.equal(question[5][question[2]], grammar.py, 'Quiz answer Pinyin does not match the grammar example');
      }
    }
    assert.equal(lesson.listening.options.length, 3);
    assert.ok(lesson.listening.answer >= 0 && lesson.listening.answer < 3);
    listeningPositions[lesson.listening.answer]++;
  }
  assert.deepEqual(quizPositions, [25, 25, 25]);
  assert.deepEqual(listeningPositions, [5, 5, 5]);
});

test('HSK 6 repaired vocabulary, pronunciation, listening and recall stay fixed', () => {
  const byId = new Map(allWords.map(word => [String(word[0]), word]));
  const expected = {
    '3766': ['乘', 'nhân (phép nhân); lợi dụng'],
    '4009': ['副', 'phó; phụ (cấp dưới)'],
    '4013': ['该', 'đó; ấy (chỉ người/vật đã nhắc)'],
    '4341': ['局', 'ván; hiệp; trận (lượng từ)'],
    '4342': ['局', 'cục; sở; văn phòng'],
    '4450': ['料', 'nguyên liệu; vật liệu'],
    '4451': ['料', 'dự đoán; liệu tưởng'],
    '4469': ['露', 'lộ ra; để lộ'],
    '4769': ['升', 'lít (đơn vị thể tích)'],
    '4854': ['所', 'trợ từ kết cấu “cái mà” (đứng trước động từ)'],
    '5068': ['新媒体', 'truyền thông mới'],
    '5069': ['新能源', 'năng lượng mới'],
    '5253': ['则', 'thì; vậy thì'],
    '5295': ['支', 'ủng hộ; chi trả; chống đỡ'],
    '3726': ['肠', 'ruột'],
    '3944': ['恶心', 'buồn nôn; ghê tởm'],
    '4425': ['老鼠', 'con chuột'],
    '5014': ['下功夫', 'bỏ công sức; nỗ lực'],
    '5208': ['与其', 'thay vì; chi bằng'],
    '5333': ['众所周知', 'ai cũng biết; nổi tiếng'],
    '3616': ['版', 'bản in; phiên bản; trang'],
    '3613': ['败', 'thua; thất bại; làm hỏng'],
    '3879': ['倒车', 'lùi xe'],
    '4043': ['革命', 'cách mạng'],
    '5093': ['血管', 'mạch máu'],
    '5062': ['心灵', 'tâm hồn; tinh thần']
  };
  for (const [id, [hanzi, meaning]] of Object.entries(expected)) {
    const word = byId.get(id);
    assert.ok(word, 'Missing repaired word ' + id);
    assert.equal(word[1], hanzi, 'Repaired Hanzi mismatch for ' + id);
    assert.equal(word[3], meaning, 'Repaired meaning mismatch for ' + id);
  }
  const pronunciation = new Map(lessons.flatMap(lesson => lesson.pronunciation).map(item => [item[0], item]));
  assert.equal(pronunciation.get('岸')[2], '我们沿着河岸慢慢散步。');
  assert.equal(pronunciation.get('案例')[2], '老师用真实案例讲解法律原则。');
  assert.equal(pronunciation.get('饥饿')[2], '长期饥饿会损害健康。');
  assert.equal(pronunciation.get('镇')[2], '这个小镇非常安静。');
  assert.equal(lessons[0].listening.options[lessons[0].listening.answer], '既要处理自动化决策中的偏差如何被识别、解释并纠正，也要保障缺少数字服务渠道的老年人与残障人士的权利。');
  assert.equal(lessons[0].recall[0][0], 'Tóm tắt vấn đề cốt lõi của “Sai lệch thuật toán và trách nhiệm giải trình công” từ góc độ thể chế.');
});

test('Menu 18 loads the repaired HSK 6 data and packages it for Pages and offline use', () => {
  const runtime = read('menu18-hsk-course.js');
  const sw = read('sw.js');
  const deploy = read('.github/workflows/deploy-pages.yml');
  const html = read('index.html');
  assert.ok(runtime.includes("'6':{url:'./data/hsk6-course-lessons.json?v=hsk6-course-20261220-remediation-a',total:1800}"));
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-a'));
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-a'));
  assert.ok(sw.includes('data/hsk6-course-lessons.json?v=hsk6-course-20261220-remediation-a'));
  assert.ok(deploy.includes('data/hsk6-course-lessons.json'));
  assert.ok(sw.includes('hoc-trung-app-shell-v43-0-menu14-cumulative-flipfix-20270101d'));
});

test('HSK 1-5 protected course data keeps its audited counts', () => {
  const expected = { 1: 300, 2: 200, 3: 500, 4: 1000, 5: 1600 };
  for (const [level, total] of Object.entries(expected)) {
    const data = JSON.parse(read('data/hsk' + level + '-course-lessons.json'));
    assert.equal(data.lessons.length, 15, 'HSK ' + level + ' lesson count changed');
    const words = data.lessons.flatMap(lesson => lesson.words);
    assert.equal(words.length, total, 'HSK ' + level + ' vocabulary count changed');
    assert.equal(new Set(words.map(word => String(word[0]))).size, total, 'HSK ' + level + ' vocabulary IDs changed');
  }
});
