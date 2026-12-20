'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const course = JSON.parse(read('data/hsk5-course-lessons.json'));
const dictionary = JSON.parse(read('data/hsk-3.0-cti-2026-12-05.json'));
const grammarBank = JSON.parse(read('data/menu1-grammar-593-vi.json'));
const dictionaryById = new Map(dictionary.records.map(row => [String(row.id), row]));
const grammarById = new Map(grammarBank.records.map(row => [row.id, row]));
const lessons = course.lessons;
const allWords = lessons.flatMap(lesson => lesson.words);
const allGrammar = lessons.flatMap(lesson => lesson.grammar);
const CJK = /[\u3400-\u9fff]/;
const CJK_PUNCTUATION = /[，。！？；：]/;

function countHanzi(text) {
  return (String(text).match(/[\u3400-\u9fff]/g) || []).length;
}

function countPinyinTokens(text) {
  return String(text).split(/\s+/).filter(token => /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹ]+$/.test(token)).length;
}

test('HSK 5 has 15 ordered lessons, 1,600 unique vocabulary IDs and 70 unique grammar IDs', () => {
  assert.equal(course.level, 5);
  assert.equal(course.totalVocabulary, 1600);
  assert.equal(lessons.length, 15);
  assert.deepEqual(lessons.map(lesson => lesson.n), Array.from({ length: 15 }, (_, i) => i + 1));
  assert.equal(allWords.length, 1600);
  assert.equal(new Set(allWords.map(word => String(word[0]))).size, 1600);
  assert.equal(allGrammar.length, 70);
  assert.equal(new Set(allGrammar.map(item => item.id)).size, 70);
  assert.ok(allGrammar.every(item => item.sourceLevel === 5));
});

test('HSK 5 vocabulary matches the protected HSK 3.0 dictionary exactly', () => {
  // 一致 is a lexicalised 一 word: the course keeps the verified yīzhì reading.
  // The protected CTI snapshot must not be edited, so the course exception is explicit here.
  const pinyinOverrides = new Map([['3351', 'yīzhì']]);
  for (const word of allWords) {
    const source = dictionaryById.get(String(word[0]));
    assert.ok(source, 'Missing HSK dictionary ID ' + word[0]);
    assert.equal(word[1], String(source.word).replace(/\d+$/, ''), 'Hanzi mismatch for ID ' + word[0]);
    assert.equal(word[2], pinyinOverrides.get(String(word[0])) || source.pinyin, 'Pinyin mismatch for ID ' + word[0]);
    assert.match(source.levelName, /^五级/, 'Vocabulary ID ' + word[0] + ' is not primarily HSK 5');
  }
});

test('HSK 5 vocabulary is learner-facing without numeric suffixes or raw CVDICT artifacts', () => {
  const banned = /chưa có mục khớp|biến thể của|viết tắt của|LT:|dùng trong tên|\||họ \[/i;
  for (const word of allWords) {
    assert.doesNotMatch(String(word[1]), /\d$/, 'Hanzi headword contains a numeric suffix: ' + word[1]);
    assert.ok(word[3] && word[3].trim(), 'Missing Vietnamese meaning for ID ' + word[0]);
    assert.doesNotMatch(String(word[3]), banned, 'Raw dictionary artifact for ID ' + word[0] + ': ' + word[3]);
  }
});

test('HSK 5 pronunciation examples are real sentences that use the focus word', () => {
  const meta = /请先读|注意.*声调和词义|学会.*以后，试着用它表达|Từ trọng tâm|Đọc đủ các âm tiết/;
  for (const lesson of lessons) {
    assert.equal(lesson.pronunciation.length, 3, 'Lesson ' + lesson.n + ' needs three pronunciation items');
    for (const item of lesson.pronunciation) {
      assert.ok(item[0] && item[1] && item[2] && item[3] && item[4], 'Incomplete pronunciation item in lesson ' + lesson.n);
      assert.ok(String(item[2]).includes(String(item[0])), 'Pronunciation example must use ' + item[0]);
      assert.doesNotMatch(String(item[2]), meta, 'Pronunciation example is still a meta instruction for ' + item[0]);
      assert.doesNotMatch(String(item[4]), meta, 'Pronunciation translation is still a meta instruction for ' + item[0]);
      assert.ok(CJK.test(item[2]) && CJK.test(item[4]) === false, 'Pronunciation example/translation language mismatch for ' + item[0]);
      const expectedTokens = countHanzi(item[2]) - countHanzi(item[0]) + 1;
      assert.equal(countPinyinTokens(item[3]), expectedTokens, 'Pronunciation Pinyin syllable count mismatch for ' + item[0]);
    }
  }
});

test('HSK 5 grammar maps to the canonical Menu 1.3 bank without alteration', () => {
  for (const item of allGrammar) {
    const source = grammarById.get(item.id);
    assert.ok(source, 'Missing canonical grammar ID ' + item.id);
    assert.equal(source.level, 5, 'Grammar ID ' + item.id + ' must be HSK 5');
    assert.equal(item.title, source.grammar);
    assert.equal(item.note, source.grammarVi);
    assert.equal(item.zh, source.examples[0].zh);
    assert.equal(item.py, source.examples[0].pinyin);
    assert.ok(item.vi && item.vi.trim(), 'Grammar ID ' + item.id + ' needs a Vietnamese sentence translation');
  }
});

test('HSK 5 dialogues, reading and listening keep complete Hanzi, Pinyin and Vietnamese fields', () => {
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
  }
  assert.equal(new Set(lessons.map(lesson => lesson.reading.zh)).size, 15);
  assert.equal(new Set(lessons.map(lesson => lesson.listening.zh)).size, 15);
  for (let slot = 0; slot < 3; slot++) {
    const texts = lessons.map(lesson => lesson.dialogues[slot].lines.map(line => line[1]).join(' '));
    assert.equal(new Set(texts).size, 15, 'Dialogue ' + (slot + 1) + ' is reused across lessons');
  }
});

test('HSK 5 quiz and listening keys are correct and balanced', () => {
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

test('HSK 5 repaired vocabulary, pronunciation and punctuation stay fixed', () => {
  const byId = new Map(allWords.map(word => [String(word[0]), word]));
  const expected = {
    '2040': ['本', 'vốn; bản thân; này'],
    '2066': ['别', 'đừng (phó từ); rời khỏi; chia tay'],
    '2083': ['才', 'tài năng; khả năng'],
    '2132': ['称', 'cân (đo trọng lượng)'],
    '2133': ['称', 'gọi; xưng hô'],
    '2141': ['成年', 'trưởng thành'],
    '2284': ['调', 'điều chuyển; thuyên chuyển'],
    '2373': ['副', 'bộ; đôi; cặp (lượng từ)'],
    '2767': ['面', 'mặt; bề mặt'],
    '2779': ['命', 'sinh mệnh; số phận'],
    '2825': ['批', 'lô; đợt (lượng từ)'],
    '2826': ['批', 'phê bình; phê duyệt'],
    '2859': ['签', 'ký (tên)'],
    '2989': ['升', 'thăng (chức); tăng lên'],
    '2998': ['省', 'tiết kiệm; bỏ bớt'],
    '3098': ['所', 'nơi; lượng từ cho nhà, cơ quan'],
    '3183': ['为', 'bị; được (trong câu bị động 为…所…)'],
    '3198': ['喂', 'cho ăn; nuôi'],
    '3499': ['支', 'cây; chiếc (lượng từ cho bút, gậy...)'],
    '2165': ['重复', 'lặp lại'],
    '2748': ['骂', 'mắng; chửi'],
    '2808': ['欧洲', 'châu Âu'],
    '2873': ['墙', 'bức tường'],
    '3174': ['完善', 'hoàn thiện; hoàn chỉnh'],
    '2005': ['安', 'yên ổn; an toàn'],
    '2009': ['暗', 'tối; ngầm; bí mật'],
    '2502': ['环节', 'khâu; mắt xích; giai đoạn'],
    '2593': ['较', 'tương đối; khá']
  };
  for (const [id, [hanzi, meaning]] of Object.entries(expected)) {
    const word = byId.get(id);
    assert.ok(word, 'Missing repaired word ' + id);
    assert.equal(word[1], hanzi, 'Repaired Hanzi mismatch for ' + id);
    assert.equal(word[3], meaning, 'Repaired meaning mismatch for ' + id);
  }
  const pronunciation = new Map(lessons.flatMap(lesson => lesson.pronunciation).map(item => [item[0], item]));
  assert.equal(pronunciation.get('哎')[2], '哎，你怎么还没出发？');
  assert.equal(pronunciation.get('骂')[2], '父母不应该随便骂孩子。');
  assert.equal(pronunciation.get('完善')[2], '我们还需要完善这个方案。');
  assert.equal(pronunciation.get('政府')[2], '政府正在改善公共服务。');
  assert.equal(lessons[0].dialogues[2].lines[2][3], 'Cuối cùng, cần kiểm tra kết quả trước mắt lẫn những thay đổi dài hạn.');
});

test('Menu 18 loads the repaired HSK 5 data and packages it for Pages and offline use', () => {
  const runtime = read('menu18-hsk-course.js');
  const sw = read('sw.js');
  const deploy = read('.github/workflows/deploy-pages.yml');
  const html = read('index.html');
  assert.ok(runtime.includes("'5':{url:'./data/hsk5-course-lessons.json?v=hsk5-course-20261220-remediation-a',total:1600}"));
  assert.ok(html.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261220-vocabulary-pagination-b'));
  assert.ok(sw.includes('menu18-hsk-course.js?v=menu18-hsk-course-20261220-vocabulary-pagination-b'));
  assert.ok(sw.includes('data/hsk5-course-lessons.json?v=hsk5-course-20261220-remediation-a'));
  assert.ok(deploy.includes('data/hsk5-course-lessons.json'));
  assert.ok(sw.includes('hoc-trung-app-shell-v43-0-menu18-remediation-20261220a'));
});

test('HSK 1-4 protected course data keeps its audited counts', () => {
  const expected = { 1: 300, 2: 200, 3: 500, 4: 1000 };
  for (const [level, total] of Object.entries(expected)) {
    const data = JSON.parse(read('data/hsk' + level + '-course-lessons.json'));
    assert.equal(data.lessons.length, 15, 'HSK ' + level + ' lesson count changed');
    const words = data.lessons.flatMap(lesson => lesson.words);
    assert.equal(words.length, total, 'HSK ' + level + ' vocabulary count changed');
    assert.equal(new Set(words.map(word => String(word[0]))).size, total, 'HSK ' + level + ' vocabulary IDs changed');
  }
});
