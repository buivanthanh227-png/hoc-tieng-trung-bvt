'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const course = JSON.parse(read('data/hsk7-9-course-lessons.json'));
const overrides = JSON.parse(read('content/hsk7-9/grammar-overrides.json'));
const runtime = read('menu18-hsk-course.js');
const html = read('index.html');
const builder = read('scripts/build_hsk7_9_course.py');
const c2 = course.lessons.filter(lesson => lesson.n >= 16 && lesson.n <= 30);
const c2Grammar = c2.flatMap(lesson => lesson.grammar);
const allPinyin = c2.flatMap(lesson => [
  ...lesson.words.map(word => word[2]),
  ...lesson.grammar.flatMap(item => item.examples.map(example => example.py))
]);

test('HSK 8 C2 keeps 15 lessons, 1,867 vocabulary slots and 45 grammar structures', () => {
  assert.equal(c2.length, 15);
  assert.equal(c2.reduce((total, lesson) => total + lesson.words.length, 0), 1867);
  assert.equal(c2Grammar.length, 45);
  assert.equal(c2Grammar.reduce((total, item) => total + item.examples.length, 0), 91);
  assert.equal(c2.reduce((total, lesson) => total + lesson.dialogues.length, 0), 45);
  assert.equal(c2.reduce((total, lesson) => total + lesson.quiz.length, 0), 75);
  assert.equal(c2.reduce((total, lesson) => total + lesson.recall.length, 0), 75);
  assert.equal(course.lessons.length, 45);
  assert.equal(course.lessons.reduce((total, lesson) => total + lesson.words.length, 0), 5600);
  assert.equal(course.lessons.flatMap(lesson => lesson.grammar).length, 134);
});

test('HSK 8 C2 lessons keep complete section counts and valid answer indexes', () => {
  for (const lesson of c2) {
    assert.ok(lesson.words.length === 124 || lesson.words.length === 125, `lesson ${lesson.n} vocabulary`);
    assert.equal(lesson.grammar.length, 3, `lesson ${lesson.n} grammar`);
    assert.equal(lesson.dialogues.length, 3, `lesson ${lesson.n} dialogues`);
    assert.equal(lesson.quiz.length, 5, `lesson ${lesson.n} quiz`);
    assert.equal(lesson.recall.length, 5, `lesson ${lesson.n} recall`);
    assert.ok(lesson.listening.answer >= 0 && lesson.listening.answer < lesson.listening.options.length, `lesson ${lesson.n} listening`);
    for (const quiz of lesson.quiz) {
      assert.ok(quiz[2] >= 0 && quiz[2] < quiz[1].length, `lesson ${lesson.n} quiz answer`);
    }
    const vocabulary = new Set(lesson.words.map(word => word[1]));
    for (const [, hanzi] of lesson.recall) {
      assert.ok(vocabulary.has(hanzi), `lesson ${lesson.n} recall ${hanzi}`);
    }
  }
});

test('HSK 8 C2 vocabulary and grammar IDs remain unique', () => {
  const wordIds = c2.flatMap(lesson => lesson.words.map(word => word[0]));
  const grammarIds = c2Grammar.map(item => item.id);
  assert.equal(new Set(wordIds).size, wordIds.length);
  assert.equal(new Set(grammarIds).size, grammarIds.length);
  assert.equal(wordIds.length, 1867);
  assert.equal(grammarIds.length, 45);
});

test('HSK 8 audit fixes stay applied in generated content', () => {
  const doubledXianzai = c2Grammar.flatMap(item => item.examples).filter(example => example.py.includes('xiàn zài xiàn zài'));
  assert.equal(doubledXianzai.length, 1, 'only 现在陷在 should produce two xiàn zài syllables');
  assert.ok(doubledXianzai[0].zh.includes('现在陷在'));
  assert.ok(!JSON.stringify(c2).includes('quỷ tinh tinh nghịch'));
  assert.ok(!JSON.stringify(c2).includes('liên kết bóng rổ'));
  assert.ok(!JSON.stringify(c2).includes('cứu济'));
  assert.ok(!JSON.stringify(c2).includes('bẩy ngoặt'));
  const byId = new Map(c2Grammar.map(item => [String(item.id), item]));
  assert.match(byId.get('494').note, /mẫu cố định bốn chữ/);
  assert.match(byId.get('517').examples[0].py, /xiān děi/);
  assert.match(byId.get('522').examples[1].py, /xìng zi/);
  assert.match(byId.get('532').examples[1].py, /gào su/);
  assert.match(byId.get('534').examples[0].py, /luò de ge/);
  assert.match(byId.get('540').examples[0].py, /chī tour/);
  assert.match(byId.get('494').examples[0].py, /rào de bǎ chē/);
  assert.match(byId.get('499').examples[1].py, /dào de zǎo/);
  assert.match(byId.get('509').examples[0].zh, /一口道地的北京口音/);
  assert.match(byId.get('509').examples[0].py, /yì kǒu dào dì de/);
  assert.match(byId.get('509').examples[1].py, /bù hǎo yì si de/);
  assert.match(byId.get('514').examples[1].py, /xīn píng qì hé de shuō/);
  assert.match(byId.get('542').examples[0].zh, /最密集的地方/);
  assert.match(byId.get('542').examples[0].py, /zuì mìjí de dìfāng/);
  assert.match(byId.get('528').examples[0].py, /yūn de chī le tǔ/);
  assert.match(byId.get('528').examples[1].py, /xiè lòu/);
  assert.match(byId.get('528').examples[1].py, /wǎn shang/);
  assert.match(byId.get('497').examples[1].py, /dà bù fen/);
  assert.match(byId.get('509').examples[0].py, /zǎo shang/);
  assert.match(byId.get('509').examples[0].py, /wǎn shang/);
  assert.match(byId.get('524').examples[0].py, /shì qing/);
  assert.match(byId.get('537').examples[1].py, /shì qing/);
  assert.match(byId.get('532').examples[1].py, /bù tíng de ān wèi/);
  assert.match(byId.get('541').examples[1].py, /rén děi wàng qián kàn/);
  const lesson16 = c2.find(lesson => lesson.n === 16);
  const lesson19 = c2.find(lesson => lesson.n === 19);
  const lesson22 = c2.find(lesson => lesson.n === 22);
  const lesson24 = c2.find(lesson => lesson.n === 24);
  const lesson25 = c2.find(lesson => lesson.n === 25);
  const lesson28 = c2.find(lesson => lesson.n === 28);
  const lesson29 = c2.find(lesson => lesson.n === 29);
  assert.match(lesson16.writingTask.modelPinyin, /bù fen/);
  assert.ok(!lesson16.writingTask.modelPinyin.includes('bù fèn'));
  assert.match(lesson19.reading.py, /míng zi/);
  assert.match(lesson19.reading.py, /zǎo shang/);
  assert.match(lesson19.dialogues[0].lines.find(line => line[1].includes('位置'))[2], /wèi zhì/);
  assert.match(lesson25.writingTask.modelPinyin, /xué shēng/);
  assert.match(lesson29.dialogues[0].lines.find(line => line[1].includes('含糊'))[2], /hán hu/);
  assert.match(lesson22.dialogues[0].titlePinyin, /yí kuài kòng dì/);
  assert.match(lesson22.writingTask.modelPinyin, /yī céng zhù hù/);
  assert.match(lesson22.writingTask.modelPinyin, /yī lóu bù chéng dān/);
  assert.match(lesson24.pronunciation.find(row => row[2].includes('怎么数'))[3], /zěn me shǔ/);
  assert.match(lesson28.pronunciation.find(row => row[2].includes('铺开'))[3], /pū kāi/);
  assert.match(lesson29.pronunciation.find(row => row[2].includes('泄露'))[3], /xiè lòu/);
  assert.ok(JSON.stringify(lesson29).includes('xiè lòu'));
  assert.ok(!JSON.stringify(c2).includes('dū huì'));
});

test('HSK 8 grammar overrides stay scoped to C2 and are loaded by the builder', () => {
  const ids = Object.keys(overrides).map(Number);
  assert.equal(ids.length, 31);
  assert.ok(ids.every(id => id >= 494 && id <= 553));
  assert.ok(builder.includes('grammar_overrides_path'));
  assert.ok(builder.includes("override.get('examples')"));
  assert.ok(builder.includes("lesson.get('pinyinOverrides')"));
});

test('HSK 8 layout and writing fallback stay available in the shared runtime', () => {
  assert.ok(runtime.includes('scroll-margin-top:calc(var(--bvt-topbar-height,143px) + 12px)'));
  assert.ok(html.includes("const values=Array.isArray(word)?word:[word];"));
  assert.ok(html.includes("const row=(raw.length===1?entryForWord(raw[0]):null)||[joined,joined,'Luyện viết',raw.length>1?'Các chữ cần luyện trong bài':'','']"));
});

test('中位数 keeps zhōng in both vocabulary and dialogue Pinyin', () => {
  const word = course.lessons.find(item => item.n === 41).words.find(item => item[1] === '中位数');
  assert.equal(word[2], 'zhōngwèishù');
  const line = course.lessons.find(item => item.n === 16).dialogues.flatMap(dialogue => dialogue.lines).find(item => item[1].includes('中位数'));
  assert.ok(line[2].includes('zhōng wèi shù'));
  assert.ok(!line[2].includes('zhòng wèi shù'));
});
