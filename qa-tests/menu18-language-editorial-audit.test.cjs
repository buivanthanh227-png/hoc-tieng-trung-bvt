'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const load = file => JSON.parse(read(file));

const hsk1 = load('data/hsk1-course-lessons.json');
const hsk2 = load('data/hsk2-course-lessons.json');
const hsk3 = load('data/hsk3-course-lessons.json');
const hsk4 = load('data/hsk4-course-lessons.json');
const hsk5 = load('data/hsk5-course-lessons.json');
const hsk6 = load('data/hsk6-course-lessons.json');
const hsk79 = load('data/hsk7-9-course-lessons.json');
const grammarBank = load('data/menu1-grammar-593-vi.json');

const lesson = (course, n) => course.lessons.find(item => item.n === n);
const grammar = id => grammarBank.records.find(item => item.id === id);
const word = (course, headword) => course.lessons.flatMap(item => item.words).find(item => item[1] === headword);
const CJK = /[\u3400-\u9fff]/;
const VIETNAMESE = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

test('Menu 18 language audit keeps release V43.0 and the HSK course totals', () => {
  assert.equal(hsk79.version, 'V43.0');
  assert.equal(hsk79.lessons.length, 45);
  assert.equal(hsk79.lessons.reduce((total, item) => total + item.words.length, 0), 5600);
  assert.equal(hsk79.lessons.flatMap(item => item.grammar).length, 134);
  for (const [course, expected] of [[hsk1, 15], [hsk2, 15], [hsk3, 15], [hsk4, 15], [hsk5, 15], [hsk6, 15]]) {
    assert.equal(course.lessons.length, expected);
  }
});

test('HSK 1 and HSK 3 listening answers are balanced across three positions', () => {
  for (const course of [hsk1, hsk3]) {
    const counts = [0, 0, 0];
    for (const item of course.lessons) counts[item.listening.answer] += 1;
    assert.deepEqual(counts, [5, 5, 5]);
  }
});

test('HSK 1-6 listening answers are balanced across three positions', () => {
  for (const course of [hsk1, hsk2, hsk3, hsk4, hsk5, hsk6]) {
    const counts = [0, 0, 0];
    for (const item of course.lessons) counts[item.listening.answer] += 1;
    assert.deepEqual(counts, [5, 5, 5]);
  }
});

test('HSK 4-6 quiz prompts include Vietnamese guidance', () => {
  for (const course of [hsk4, hsk5, hsk6]) {
    for (const item of course.lessons) {
      for (const [index, question] of item.quiz.entries()) {
        assert.ok(VIETNAMESE.test(question[0]), `lesson ${item.n} quiz ${index}`);
        assert.ok(VIETNAMESE.test(question[3]), `lesson ${item.n} quiz ${index} explanation`);
      }
    }
  }
});

test('HSK 8 C2 quiz and listening answers are balanced across three positions', () => {
  const c2 = hsk79.lessons.filter(item => item.n >= 16 && item.n <= 30);
  const quiz = [0, 0, 0];
  const listening = [0, 0, 0];
  for (const item of c2) {
    for (const question of item.quiz) quiz[question[2]] += 1;
    listening[item.listening.answer] += 1;
  }
  assert.deepEqual(quiz, [25, 25, 25]);
  assert.deepEqual(listening, [5, 5, 5]);
});

test('HSK 2 and HSK 4 polyphonic pinyin corrections stay applied', () => {
  assert.ok(lesson(hsk2, 8).listening.py.includes('bǐ jiào cháng'));
  assert.ok(lesson(hsk4, 1).listening.py.includes('jí shí tiáo zhěng'));
  assert.ok(lesson(hsk4, 1).dialogues[0].lines[3][2].includes('jí shí tiáo zhěng'));
  assert.ok(lesson(hsk4, 13).dialogues[2].lines[3][2].includes('shāng liang'));
  assert.equal(word(hsk4, '商量')[2], 'shāngliang');
});

test('HSK 2/4/5 numeral 一 uses tone sandhi in audited examples', () => {
  assert.ok(lesson(hsk2, 3).listening.py.includes('yì zhāng dì tú'));
  assert.ok(lesson(hsk2, 3).listening.py.includes('yì běn shū'));
  assert.ok(lesson(hsk2, 5).dialogues[0].lines[0][2].includes('dì yī cì'));
  assert.ok(lesson(hsk4, 1).reading.py.includes('yí bù yí bù'));
  assert.ok(lesson(hsk4, 1).dialogues[1].lines[1][2].includes('yí biàn'));
  assert.ok(lesson(hsk4, 8).reading.titlePinyin.includes('yí cì'));
  assert.ok(lesson(hsk5, 1).reading.py.includes('yì zhǒng kě xíng'));
});

test('HSK 7-9 fixed-yi words keep first tone', () => {
  assert.ok(lesson(hsk79, 2).reading.py.includes('tóng yī zǔ shù zì'));
  assert.ok(lesson(hsk79, 2).reading.py.includes('dì yī jiàn'));
  assert.ok(lesson(hsk79, 9).dialogues[0].lines[2][2].includes('yī bān liǎng diǎn'));
  assert.ok(lesson(hsk79, 13).reading.py.includes('wéi yī shǒu duàn'));
  assert.ok(lesson(hsk79, 22).listening.py.includes('tǒng yī píng tái'));
  assert.ok(lesson(hsk79, 40).reading.py.includes('dān yī yì fǎ'));
});

test('HSK 7-9 cross-word 一 takes sandhi instead of fixed-yi protection', () => {
  assert.ok(lesson(hsk79, 19).pronunciation[1][3].includes('xì tǒng yì gǎi'));
  assert.ok(lesson(hsk79, 39).pronunciation[2][3].includes('hé tong yì jīng'));
  const grammar462 = lesson(hsk79, 6).grammar.find(item => item.id === 462);
  const grammar467 = lesson(hsk79, 8).grammar.find(item => item.id === 467);
  assert.ok(grammar462.examples[1].py.includes('yí bù kuà jìn'));
  assert.ok(grammar462.examples[2].py.includes('yícù ér jiù'));
  assert.ok(grammar467.examples[2].py.includes('yì jié mùtou'));
});

test('HSK 4 adverbial 地 is de while noun 地 stays dì', () => {
  const patient = lesson(hsk4, 3).grammar.find(item => item.zh === '他认真而耐心地解释。');
  const focused = lesson(hsk4, 4).grammar.find(item => item.zh === '他一心一意地准备考试。');
  assert.ok(patient.py.includes('nài xīn de'));
  assert.ok(focused.py.includes('yì xīn yí yì de'));
  assert.ok(lesson(hsk4, 6).listening.py.includes('dì tiě'));
  assert.ok(lesson(hsk4, 2).dialogues[0].lines[2][2].includes('dì zhǐ'));
});

test('HSK 5 writing practice uses bare vocabulary characters', () => {
  assert.ok(lesson(hsk5, 9).writing.includes('签'));
  assert.ok(!lesson(hsk5, 9).writing.includes('签1'));
  assert.ok(lesson(hsk5, 15).writing.includes('支'));
  assert.ok(!lesson(hsk5, 15).writing.includes('支1'));
  for (const item of hsk5.lessons) {
    for (const char of item.writing) assert.ok(!/\d/.test(char), char);
    assert.equal(item.writing.length, item.writingPinyin.length);
  }
});

test('HSK 5 dictionary-artifact glosses are replaced with study senses', () => {
  assert.equal(word(hsk5, '插')[3], 'cắm; chèn; xen vào');
  assert.equal(word(hsk5, '碰')[3], 'chạm; va; gặp');
  assert.ok(word(hsk5, '甲')[3].includes('giáp'));
  assert.ok(word(hsk5, '乙')[3].includes('ất'));
  assert.ok(word(hsk5, '生肖')[3].includes('con giáp'));
  for (const headword of ['插', '碰', '甲', '乙', '生肖']) {
    const gloss = word(hsk5, headword)[3];
    assert.ok(!CJK.test(gloss), headword);
    assert.ok(!/\[[^\]]*\]|biến thể|LT:/i.test(gloss), headword);
  }
});

test('HSK 5 and HSK 6 first quiz explanations are Vietnamese and lesson-specific', () => {
  for (const course of [hsk5, hsk6]) {
    for (const item of course.lessons) {
      const explanation = item.quiz[0][3];
      assert.ok(VIETNAMESE.test(explanation), `lesson ${item.n}`);
      assert.ok(explanation.length >= 80, `lesson ${item.n}`);
      assert.ok(!/^[^a-zA-ZÀ-ỹ]*$/.test(explanation));
    }
  }
  assert.ok(lesson(hsk5, 1).quiz[0][3].includes('人工智能与责任'));
  assert.ok(lesson(hsk6, 1).quiz[0][3].includes('算法偏差与公共问责'));
});

test('HSK 1 Chinese-structure explanations include Vietnamese guidance', () => {
  const checks = [[3, 4, 'chúng tôi đều là học sinh'], [7, 1, 'Tiểu An đi làm'], [12, 1, 'hôm qua tuyết rơi']];
  for (const [n, index, phrase] of checks) {
    const explanation = lesson(hsk1, n).quiz[index][3];
    assert.ok(explanation.includes(phrase), `${n}/${index}`);
    assert.ok(VIETNAMESE.test(explanation), `${n}/${index}`);
  }
});

test('HSK 7-9 generated pinyin keeps noun 地 as dì', () => {
  assert.ok(lesson(hsk79, 7).reading.py.includes('zhōng shí de xué xí'));
  assert.ok(lesson(hsk79, 8).dialogues[1].lines[0][2].includes('zhè piàn dì yǐ qián'));
  assert.ok(lesson(hsk79, 8).dialogues[1].lines[1][2].includes('dì shì wǒ men'));
  assert.ok(lesson(hsk79, 13).dialogues[1].titlePinyin.includes('dì tiě zhàn'));
  assert.ok(lesson(hsk79, 13).dialogues[2].lines[3][2].includes('liǎng kuài dì'));
  assert.ok(lesson(hsk79, 37).dialogues[0].lines[4][2].includes('dì jià'));
  assert.ok(lesson(hsk79, 13).translation.zh2vi.pinyin.includes('lǜ dì'));
});

test('Grammar bank pinyin corrections stay applied', () => {
  const expectations = [
    [462, 'hútu'],
    [464, 'zhème zhe'],
    [465, 'zěnme zhe'],
    [470, 'qīnglài'],
    [475, 'zhǐzhāi'],
    [476, 'fǎndào'],
    [476, 'kuānkuò'],
    [476, 'guàngjiē'],
    [476, 'tímù'],
    [481, 'gǎi háng'],
    [499, 'xū zhǎng'],
    [503, 'páng bó'],
    [507, 'Kā shí'],
    [541, 'rén děi wàng qián kàn'],
    [548, 'zániàn'],
    [550, 'zhèndì'],
    [559, 'yǐnfā'],
    [582, 'yuè gǎn']
  ];
  for (const [id, token] of expectations) {
    const record = grammar(id);
    const text = record.examples.map(item => item.pinyin).join(' ');
    assert.ok(text.includes(token), `${id}: ${token}`);
  }
});

test('Grammar bank text and pinyin stay aligned in audited examples', () => {
  const example = (id, zh) => grammar(id).examples.find(item => item.zh.includes(zh));
  const checks = [
    [166, '我一直都住在北京。', 'Wǒ yìzhí dōu zhù zài Běijīng.', 'Tôi vẫn luôn sống ở Bắc Kinh.'],
    [169, '我跟哥哥差不多高。', 'Wǒ gēn gēge chàbuduō gāo.', 'Tôi cao gần bằng anh trai tôi.'],
    [202, '哭没有用。', 'Kū méiyǒu yòng.', 'Khóc cũng vô ích.'],
    [259, '放在桌上的', 'zhuō shàng', null],
    [295, '冰激凌', 'bīngjīlíng', null],
    [441, '把钱还给我', 'bǎ qián huán gěi wǒ', null],
    [462, '免不了会遇到', 'miǎn bu liǎo', null],
    [467, '一幢两层高', 'yí zhuàng liǎng céng', null],
    [467, '谈一宗生意', 'tán yì zōng shēngyì', null],
    [475, '绝不会干这种傻事', 'gàn zhè zhǒng shǎ shì', null],
    [180, '首都北京', 'Shǒudū Běijīng, tā yí ge rén, wǒmen xuésheng.', 'Thủ đô Bắc Kinh, cô ấy một mình, chúng tôi học sinh.'],
    [252, '计划学习一年', 'jìhuà xuéxí yì nián', null],
    [297, '不应该负责任吗', 'fù zérèn ma', null],
    [542, '最密集的地方', 'zuì mìjí de dìfāng', null],
    [553, '垃圾食品', 'lājī shípǐn, yóunì zhìjí', null]
  ];
  for (const [id, zh, pinyin, vi] of checks) {
    const item = example(id, zh);
    assert.ok(item, `${id}: ${zh}`);
    assert.ok(item.pinyin.includes(pinyin), `${id}: ${pinyin}`);
    if (vi) assert.equal(item.vi, vi, `${id}: ${zh}`);
  }
});

test('Grammar bank 一 follows the documented sandhi convention', () => {
  const example = (id, zh) => grammar(id).examples.find(item => item.zh.includes(zh));
  const checks = [
    [462, '一步跨进', 'yí bù kuà jìn'],
    [462, '一开始', 'Yì kāishǐ'],
    [462, '一下子', 'yí xiàzi'],
    [462, '进一步', 'jìnyíbù'],
    [462, '一顿数落', 'yí dùn'],
    [462, '一种张弛有度', 'yì zhǒng'],
    [462, '一个更华丽', 'yí gè'],
    [467, '一截木头', 'yì jié'],
    [467, '一幢两层高', 'yí zhuàng'],
    [467, '每一宗案件', 'měi yì zōng'],
    [467, '谈一宗生意', 'tán yì zōng'],
    [470, '修筑一条', 'yì tiáo'],
    [470, '一个人极力反对', 'yí gè rén'],
    [470, '思考一下', 'yí xià'],
    [470, '一座通高', 'yí zuò'],
    [476, '慢一拍', 'yì pāi'],
    [476, '一桩伤心', 'yì zhuāng'],
    [476, '丝毫不感兴趣', 'yì sīháo'],
    [476, '如人间仙境一般', 'yībān'],
    [476, '一分未得', 'yì fēn'],
    [476, '最长的一次', 'yí cì'],
    [476, '一两个小时', 'yì liǎng gè'],
    [470, '当他们第一次', 'dì yī']
  ];
  for (const [id, zh, pinyin] of checks) {
    const item = example(id, zh);
    assert.ok(item, `${id}: ${zh}`);
    assert.ok(item.pinyin.includes(pinyin), `${id}: ${pinyin}`);
  }
});

test('HSK 7-9 lesson 45 ellipsis markers are intentional and scoped', () => {
  const withMarker = [];
  for (const item of hsk79.lessons) {
    for (const point of item.grammar) {
      for (const text of [point.zh, ...point.examples.map(example => example.zh)]) {
        if (text.includes('【')) withMarker.push({ n: item.n, title: point.title, text });
      }
    }
  }
  assert.equal(withMarker.length, 6);
  for (const item of withMarker) {
    assert.equal(item.n, 45);
    assert.ok(['承前省略', '蒙后省略'].includes(item.title), item.title);
  }
  for (const point of lesson(hsk79, 45).grammar) {
    assert.ok(!point.py.includes('【') && !point.vi.includes('【'));
    for (const example of point.examples) {
      assert.ok(!example.py.includes('【') && !example.vi.includes('【'));
    }
  }
});

test('HSK 8 C2 glosses use study senses without dictionary metadata', () => {
  const c2Words = hsk79.lessons.filter(item => item.n >= 16 && item.n <= 30).flatMap(item => item.words);
  for (const item of c2Words) {
    assert.ok(!CJK.test(item[3]), `${item[1]}: ${item[3]}`);
    assert.ok(!/LT:|\[[a-zA-Z0-9]|biến thể|tên địa danh|xem thêm|Đài Loan/.test(item[3]), `${item[1]}: ${item[3]}`);
  }
  const gloss = headword => c2Words.find(item => item[1] === headword)[3];
  assert.ok(gloss('太平').includes('thái bình'));
  assert.ok(gloss('平和').includes('hòa bình'));
  assert.ok(gloss('清新').includes('trong lành'));
  assert.ok(gloss('懂事').includes('hiểu chuyện'));
  assert.ok(gloss('支票').includes('séc'));
  assert.ok(gloss('八卦').includes('tin đồn'));
  assert.ok(gloss('即可').includes('là đủ'));
  assert.ok(gloss('参见').includes('tham khảo'));
});

test('HSK 9 C3 扯 gloss removes the Taiwan pronunciation note', () => {
  const c3Words = hsk79.lessons.filter(item => item.n >= 31 && item.n <= 45).flatMap(item => item.words);
  const gloss = c3Words.find(item => item[1] === '扯')[3];
  assert.ok(gloss.includes('kéo'));
  assert.ok(!/Đài Loan|\[[a-zA-Z0-9]/.test(gloss), gloss);
});
