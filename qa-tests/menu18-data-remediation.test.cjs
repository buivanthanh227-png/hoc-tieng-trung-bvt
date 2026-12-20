'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const parse = file => JSON.parse(read(file));

const levels = ['hsk1', 'hsk2', 'hsk3', 'hsk4', 'hsk5', 'hsk6', 'hsk7-9'];
const courses = Object.fromEntries(levels.map(level => [level, parse('data/' + level + '-course-lessons.json')]));
const dictionary = parse('data/hsk-3.0-cti-2026-12-05.json');
const grammarBank = parse('data/menu1-grammar-593-vi.json');
const dictionaryById = new Map(dictionary.records.map(row => [String(row.id), row]));
const grammarById = new Map(grammarBank.records.map(row => [row.id, row]));

function allStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach(item => allStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach(item => allStrings(item, out));
  return out;
}

function allCourseText() {
  return levels.map(level => allStrings(courses[level]).join('\n')).join('\n');
}

function wordById(level, id) {
  return courses[level].lessons.flatMap(lesson => lesson.words || []).find(word => String(word[0]) === String(id));
}

test('all Menu 18 data files parse and keep their lesson and vocabulary totals', () => {
  const expected = { hsk1: 15, hsk2: 15, hsk3: 15, hsk4: 15, hsk5: 15, hsk6: 15, 'hsk7-9': 45 };
  const expectedWords = { hsk1: 300, hsk2: 200, hsk3: 500, hsk4: 1000, hsk5: 1600, hsk6: 1800, 'hsk7-9': 5600 };
  for (const level of levels) {
    const course = courses[level];
    assert.equal(course.lessons.length, expected[level], level + ' lesson count changed');
    const words = course.lessons.flatMap(lesson => lesson.words || []);
    assert.equal(words.length, expectedWords[level], level + ' vocabulary count changed');
    assert.equal(new Set(words.map(word => String(word[0]))).size, words.length, level + ' has duplicate vocabulary IDs');
    if (course.totalVocabulary != null) assert.equal(course.totalVocabulary, expectedWords[level], level + ' declared vocabulary total changed');
  }
  assert.equal(courses['hsk7-9'].version, 'V43.0');
  assert.equal(courses['hsk7-9'].totalGrammar, 134);
  const grammar = courses['hsk7-9'].lessons.flatMap(lesson => lesson.grammar || []);
  assert.equal(grammar.length, 134);
  assert.equal(new Set(grammar.map(item => item.id)).size, 134);
});

test('HSK 1 quiz no longer leaks the answer and no longer repeats a correct option', () => {
  const lesson1 = courses.hsk1.lessons.find(lesson => lesson.n === 1);
  const lesson3 = courses.hsk1.lessons.find(lesson => lesson.n === 3);
  assert.deepEqual(lesson1.quiz[0][1], ['您好', '你好', '再见']);
  assert.equal(lesson1.quiz[0][4], '', 'question Pinyin must not reveal 您好 before answering');
  assert.deepEqual(lesson3.quiz[1][1], ['bù shì', 'bǔ shì', 'bú shì']);
  assert.equal(new Set(lesson3.quiz[1][1]).size, 3);
  assert.equal(lesson3.quiz[1][1][lesson3.quiz[1][2]], 'bú shì');
});

test('HSK 2 dialogues keep speaker Hanzi and speaker Pinyin aligned', () => {
  const speakers = {
    '王老师': 'Wáng lǎoshī',
    '小安': 'Xiǎo Ān',
    '李文': 'Lǐ Wén',
    '店员': 'diàn yuán',
    '小雪': 'Xiǎo Xuě',
    '老师': 'lǎoshī'
  };
  for (const lesson of courses.hsk2.lessons) {
    for (const dialogue of lesson.dialogues || []) {
      for (const line of dialogue.lines || []) {
        assert.ok(speakers[line[0]], 'Unknown HSK 2 speaker: ' + line[0]);
        assert.equal(line[4], speakers[line[0]], 'Speaker Pinyin mismatch in HSK 2 lesson ' + lesson.n + ': ' + line[0]);
      }
    }
  }
});

test('HSK 2 dialogue translates 您 as second person, not a third person', () => {
  const line = courses.hsk2.lessons[0].dialogues[0].lines[2];
  assert.equal(line[1], '您姐姐来接我们，还请我们吃了北京烤鸭。');
  assert.match(line[3], /Chị gái của cô/);
  assert.equal(line[3].startsWith('Chị cô'), false);
});

test('HSK 2 次 quiz keeps the answer out of the question text', () => {
  const lesson = courses.hsk2.lessons.find(item => item.n === 1);
  const question = lesson.quiz.find(item => item[0].includes('"次"'));
  assert.ok(question);
  assert.doesNotMatch(question[0], /cì/);
  assert.deepEqual(question[5], ['', '', '']);
  assert.equal(question[6], 'cì');
});

test('HSK 2 listening text stays a passage, not a Vietnamese instruction', () => {
  for (const lesson of courses.hsk2.lessons) {
    assert.match(lesson.listening.zh, /[\u3400-\u9fff]/);
    assert.doesNotMatch(lesson.listening.zh, /Nghe đoạn|Hãy nghe|Chọn câu trả lời/);
  }
  const quiz = courses.hsk2.lessons[10].quiz[4];
  assert.equal(quiz[0].includes('nhất'), false);
});

test('HSK 3 lesson 1 blank does not duplicate 我们 before 咱们', () => {
  const lesson = courses.hsk3.lessons.find(item => item.n === 1);
  for (const question of lesson.quiz) {
    assert.doesNotMatch(question[0], /我们咱们/);
  }
  const question = lesson.quiz.find(item => item[0].includes('一起去图书馆'));
  assert.ok(question);
  assert.equal(question[1][question[2]], '咱们');
});

test('HSK 5 vocabulary 3351 matches the protected dictionary without an override', () => {
  const word = wordById('hsk5', 3351);
  const source = dictionaryById.get('3351');
  assert.equal(source.word, '一致');
  assert.equal(source.pinyin, 'yízhì');
  assert.equal(word[1], '一致');
  assert.equal(word[2], source.pinyin);
  assert.doesNotMatch(read('qa-tests/hsk5-course-audit.test.cjs'), /pinyinOverrides/);
});

test('HSK 5 first quiz options are unique and lesson-specific', () => {
  const genericA = '先确定宣传口号，再寻找支持材料';
  const genericB = '只比较短期费用，不分析背景';
  for (const lesson of courses.hsk5.lessons) {
    const question = lesson.quiz[0];
    assert.equal(new Set(question[1]).size, 3, 'Duplicate HSK 5 quiz option in lesson ' + lesson.n);
    assert.ok(!question[1].includes(genericA), 'Generic distractor remains in HSK 5 lesson ' + lesson.n);
    assert.ok(!question[1].includes(genericB), 'Generic distractor remains in HSK 5 lesson ' + lesson.n);
    assert.equal(question[1][question[2]], '先界定问题范围，并确认受影响群体');
  }
});

test('HSK 5 lesson 11 title translation names the actual topic', () => {
  const text = allStrings(courses.hsk5).join('\n');
  assert.match(text, /Cộng đồng mạng và thảo luận công cộng/);
  assert.equal(text.includes('Đưa quan điểm về tranh luận trực tuyến'), false);
});

test('potential complements use neutral bu', () => {
  const patterns = [
    /(?:shuō|xiě|fēn|kàn|tīng) bù qīng/,
    /(?:shuō|mài|màibù|ná|zū|chá|zuò|xiě|xiǎng|chóng fù|kàn|tīng|zhǎo) bù chū/,
    /(?:tīng|kàn) bù dǒng/,
    /shuì bù zháo/,
    /bù liǎo/,
    /(?:jīng|duì|děng|zhí|chéng dān) bù qǐ/,
    /gān bù wán/,
    /zhē bù zhù/,
    /chuǎn bù guò/,
    /gù bù shàng/,
    /(?:zhēng|jiě|zhōu zhuǎn|lí|dǎ) bù kāi/
  ];
  const strings = allStrings({ courses, grammarBank });
  for (const value of strings) {
    for (const pattern of patterns) assert.doesNotMatch(value, pattern);
  }
  assert.ok(strings.some(value => value.includes('shuō bu qīng')));
  assert.ok(strings.some(value => value.includes('tīng bu dǒng')));
  assert.ok(strings.some(value => value.includes('shuì bu zháo')));
  assert.ok(strings.some(value => value.includes('bù chū mén')));
});

test('得 is de, dé or děi according to its grammatical role', () => {
  const text = allCourseText();
  for (const bad of [
    'jué dé', 'jì dé', 'hài xiū dé', 'xiào dé', 'chēng dé zhù', 'shuì dé zhè',
    'chū liǎo shì', 'shě bù dé', 'hèn bù dé', 'dòng cí+dé', 'xíng róng cí+dé',
    'X dé yào mìng', 'bú jiàn dé', 'miǎn dé'
  ]) {
    assert.equal(text.includes(bad), false, 'Uncorrected 得 pinyin: ' + bad);
  }
  assert.equal(text.includes('hái dé'), false, '还得 must be hái děi');
  assert.ok(text.includes('hái děi hé duì'), '还得核对 must use děi');
  assert.ok(text.includes('zhí dé'), '值得 must keep dé');
  for (const match of text.matchAll(/zhí de/g)) {
    const before = text.slice(Math.max(0, match.index - 6), match.index);
    assert.ok(/(?:jià |jià|biǎn )$/.test(before), '值得 was incorrectly written zhí de');
  }
  assert.equal(wordById('hsk2', 333)[2], 'de');
  assert.equal(wordById('hsk3', 583)[2], 'dé');
  assert.equal(wordById('hsk3', 587)[2], 'děi');
});

test('应 is yīng in 应邀请 and 应当, but yìng in 应对/应急/应用', () => {
  const text = allCourseText();
  assert.equal(text.includes('yìng yāo qǐng'), false);
  assert.equal(text.includes('yìng dāng'), false);
  assert.equal((text.match(/yīng yāo qǐng/g) || []).length, 15);
  assert.ok(text.includes('zhèng cè yīng dāng'));
  assert.ok(text.includes('yìng duì'));
  assert.ok(text.includes('yìng jí'));
  assert.ok(text.includes('yìng yòng'));
});

test('一 follows the source dictionary and sentence sandhi without a blanket rule', () => {
  const text = allCourseText();
  assert.equal(text.includes('yīzhì'), false);
  assert.equal(text.includes('yī zhì'), false);
  assert.equal(wordById('hsk5', 3351)[2], dictionaryById.get('3351').pinyin);
  assert.equal(wordById('hsk7-9', 'X40-79')[2], 'yízhìxìng');
  assert.equal(wordById('hsk7-9', 'X42-101')[2], 'luójí yízhìxìng');
  assert.equal(wordById('hsk7-9', 'X44-39')[2], 'dáchéng yízhì');
  assert.equal(wordById('hsk7-9', 10231)[2], 'yìshǒu');
  assert.equal(wordById('hsk5', 3143)[2], 'tóngyī');
  assert.equal(wordById('hsk5', 3145)[2], 'tǒngyī');
  assert.equal(wordById('hsk5', 2241)[2], 'dānyī');
  assert.equal(dictionaryById.get('10239').pinyin, 'yīxiàn');
  assert.ok(text.includes('yí xiàn jiù yuán'));
  assert.equal(text.includes('yī tiáo'), true);
  assert.equal((text.match(/yī tiáo/g) || []).length, 1, 'Only 同一条 may keep yī');
  assert.ok(text.includes('tóng yī tiáo'));
});

test('中位数 keeps zhōng and the course spelling convention', () => {
  assert.equal(wordById('hsk7-9', 'X41-31')[2], 'zhōngwèishù');
  const text = allCourseText();
  assert.ok(text.includes('zhōng wèi shù'));
  assert.equal(text.includes('zhòng wèi shù'), false);
});

test('classifier 打 is dá and 卷 keeps juǎn/juàn readings', () => {
  const lesson = courses.hsk4.lessons.find(item => item.n === 1);
  const classifier = lesson.grammar.find(item => item.title === '专用名量词');
  assert.ok(classifier);
  assert.equal(classifier.py, 'yì dá pí jiǔ fàng zài zhuō shàng 。');
  assert.ok(classifier.titlePinyin.includes('zhuān yòng míng liàng cí'));
  const bank = grammarById.get(247);
  assert.match(bank.grammarPinyin, /dá、dài/);
  assert.equal(wordById('hsk6', 4353)[2], 'juǎn');
  assert.equal(wordById('hsk6', 4354)[2], 'juàn');
  assert.equal(wordById('hsk6', 4718)[2], 'róuruǎn');
});

test('grammar bank 340, 540 and 553 keep the neutral-tone 头/头儿 readings', () => {
  const r340 = grammarById.get(340);
  assert.equal(r340.grammarPinyin, '—tou');
  assert.ok(r340.examples.some(item => item.pinyin.includes('shí tou')));
  assert.ok(r340.examples.some(item => item.pinyin.includes('lǐ tou')));
  const r540 = grammarById.get(540);
  assert.ok(r540.grammarPinyin.includes('tour'));
  assert.ok(r540.examples.some(item => item.pinyin.includes('chī tour')));
  assert.ok(r540.examples.some(item => item.pinyin.includes('kàn tour')));
  const r553 = grammarById.get(553);
  assert.ok(r553.grammarPinyin.includes('tour'));
  assert.ok(r553.examples.some(item => item.pinyin.includes('kàn tour')));
  assert.ok(r553.examples.some(item => item.pinyin.includes('chī tour')));
  assert.equal(grammarBank.records.length, 593);
  assert.equal(new Set(grammarBank.records.map(item => item.id)).size, 593);
});

test('grammar bank 382 keeps 不得 neutral across the pattern and examples', () => {
  const record = grammarById.get(382);
  assert.equal(record.grammarPinyin, 'dòngcí + de/bu de');
  assert.match(record.grammarVi, /bu de/);
  assert.equal(record.examples[0].pinyin.includes('kāi bu de'), true);
  for (const example of record.examples) {
    if (example.zh.includes('不得')) assert.ok(example.pinyin.includes('bu de'), example.pinyin);
  }
});

test('grammar bank explains 非得……不可 alongside 非得……才……', () => {
  const r580 = grammarById.get(580);
  assert.match(r580.grammarVi, /非得……不可/);
  const lesson = courses['hsk7-9'].lessons.find(item => (item.grammar || []).some(g => g.id === 580));
  const item = lesson.grammar.find(g => g.id === 580);
  assert.match(item.note, /非得……不可/);
  assert.match(item.usage, /非得……不可/);
});

test('Vietnamese study senses remain correct for the audited words', () => {
  const expected = {
    '不管': /bất kể/i,
    '不然': /nếu không|bằng không/i,
    '曾经': /đã từng|từng/i,
    '别': /đừng/i,
    '材质': /chất liệu|vật liệu/i,
    '不止': /không chỉ|chẳng những/i,
    '芬芳': /thơm|hương thơm/i,
    '营利': /sinh lời|lợi nhuận|kinh doanh/i,
    '庆典': /lễ kỷ niệm|lễ hội mừng|đại lễ|lễ khánh thành/i,
    '讨': /đòi|yêu cầu|đối xử|thảo luận|tìm/i
  };
  for (const [word, pattern] of Object.entries(expected)) {
    const entry = levels.flatMap(level => courses[level].lessons.flatMap(lesson => lesson.words || []))
      .find(item => item[1] === word);
    assert.ok(entry, 'Missing vocabulary entry: ' + word);
    assert.match(entry[3], pattern, 'Vietnamese sense is wrong for ' + word);
  }
  const nin = levels.flatMap(level => courses[level].lessons.flatMap(lesson => lesson.words || []))
    .find(item => item[1] === '您');
  assert.match(nin[3], /bạn/i);
  assert.doesNotMatch(nin[3], /anh ấy|cô ấy|ông ấy/);
});

test('HSK 5 and HSK 6 listening text is not a copy of the reading text', () => {
  for (const level of ['hsk5', 'hsk6']) {
    for (const lesson of courses[level].lessons) {
      assert.notEqual(lesson.listening.py, lesson.reading.py, level + ' lesson ' + lesson.n + ' reuses reading text as listening');
    }
  }
});

test('HSK 1 lesson 15 does not test 等 outside the taught vocabulary', () => {
  const lesson = courses.hsk1.lessons.find(item => item.n === 15);
  assert.equal(lesson.words.some(word => word[1].includes('等')), false);
  assert.equal(lesson.recall.some(item => item[1].includes('等')), false);
});
