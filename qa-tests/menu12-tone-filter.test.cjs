'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const hsk = require('../hsk-dictionary.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');
const rows = JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8')).records;

function words(query, tone, level) {
  return hsk.filterRecords(rows, level || 'all', query, null, null, tone).map(record => record.word);
}

test('Menu 1.2 shows the same tone row as Menu 1.1 right under the search box', () => {
  const browser = html.slice(html.indexOf('<section id="hsk-vocabulary-browser"'), html.indexOf('</section>', html.indexOf('<section id="hsk-vocabulary-browser"')));
  const searchAt = browser.indexOf('id="hsk-search"');
  const pickerAt = browser.indexOf('id="hsk-tone-picker"');
  assert.ok(searchAt > 0, 'Menu 1.2 search box must stay in place');
  assert.ok(pickerAt > searchAt, 'the tone row must follow the search box');
  assert.ok(browser.indexOf('</div>', pickerAt) > pickerAt, 'the tone row must live in the same controls block');

  const labels = [...browser.matchAll(/data-hsk-tone="([1-5])"[^>]*>([^<]+)</g)].map(match => [match[1], match[2].trim()]);
  assert.deepEqual(labels, [['1', 'Thanh 1'], ['2', 'Thanh 2'], ['3', 'Thanh 3'], ['4', 'Thanh 4'], ['5', 'Khinh thanh']]);
  assert.ok(browser.includes('Chọn thanh điệu'), 'the tone row keeps the Menu 1.1 label');
  assert.equal((browser.match(/data-hsk-tone="[1-5]"[^>]*aria-pressed="false"/g) || []).length, 5, 'every tone starts unpressed');
});

test('the tone row is one horizontal line of five buttons with its own colours', () => {
  assert.match(html, /#panel-dict \.hsk-tone-buttons\{display:grid;grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/, 'five equal buttons in a single row');
  const toneColours = {};
  for (const tone of ['1', '2', '3', '4', '5']) {
    const rule = html.match(new RegExp('#panel-dict \\.hsk-tone-buttons button\\[data-hsk-tone="' + tone + '"\\]\\{background:(#[0-9a-f]{6})\\}'));
    assert.ok(rule, 'tone ' + tone + ' needs its own background');
    toneColours[tone] = rule[1];
  }
  assert.equal(new Set(Object.values(toneColours)).size, 5, 'each tone keeps a different colour');

  const tileColours = [...html.matchAll(/#panel-dict \.hsk-level-button\[data-hsk-level="[^"]+"\]\{background:(#[0-9a-f]{6})\}/g)].map(match => match[1]);
  const allTile = html.match(/#panel-dict \.hsk-level-button-all\{background:(#[0-9a-f]{6})/);
  assert.ok(allTile, 'the Tất cả tile keeps its amber background');
  tileColours.push(allTile[1]);
  assert.equal(tileColours.length, 8, 'Menu 1.2 has eight level tiles');
  for (const [tone, colour] of Object.entries(toneColours)) {
    assert.ok(!tileColours.includes(colour), 'tone ' + tone + ' colour ' + colour + ' must differ from every level tile');
  }
});

test('a chosen tone narrows the Pinyin search to that tone', () => {
  const first = words('yi', 1);
  const second = words('yi', 2);
  const third = words('yi', 3);
  const fourth = words('yi', 4);
  assert.ok(first.includes('一') && first.includes('衣服'), 'tone 1 keeps yī words');
  assert.ok(!first.includes('一半'), 'tone 1 drops yí words');
  assert.ok(second.includes('一半') && !second.includes('一'), 'tone 2 keeps yí words only');
  assert.ok(third.includes('已经') && !third.includes('一'), 'tone 3 keeps yǐ words only');
  assert.ok(fourth.includes('意思') && !fourth.includes('一'), 'tone 4 keeps yì words only');
  assert.ok(words('de', 5).includes('的'), 'neutral tone finds words written without a mark');
  assert.ok(words('shi', 4).includes('事'), 'the tone of the matched syllable decides, not the first syllable of the word');
  assert.ok(!words('shi', 4).includes('使'), 'a shǐ word must not appear under tone 4');
});

test('the tone row never changes a Hán search and explains itself when it narrows Pinyin', () => {
  assert.deepEqual(words('一', 2), words('一', null), 'a Hán query ignores the tone row');
  assert.ok(hsk.filterRecords(rows, 'all', 'yi', null, null, null).length > hsk.filterRecords(rows, 'all', 'yi', null, null, 1).length, 'no tone selected means no tone narrowing');

  const glossMap = hsk.buildGlossMap(JSON.parse(fs.readFileSync(path.join(root, 'data/hsk-3.0-vi-gloss-20270101.json'), 'utf8')));
  assert.ok(hsk.filterRecords(rows, 'all', 'học sinh', null, glossMap, null).map(record => record.word).includes('学生'), 'Vietnamese meaning search keeps working without a tone');
  assert.deepEqual(hsk.filterRecords(rows, 'all', 'học sinh', null, glossMap, 4), [], 'while a tone is on, the row narrows Pinyin only, exactly like the Menu 1.1 row');
  assert.match(script, /Bỏ chọn thanh để xem lại/, 'the empty state tells the learner how to leave the tone filter');
});

test('tone marks and tone digits typed by the learner agree with the picker', () => {
  assert.equal(hsk.pinyinToneMatches('yīfu', 'yi', 1), true);
  assert.equal(hsk.pinyinToneMatches('yīfu', 'yi', 2), false);
  assert.equal(hsk.pinyinToneMatches('guì', 'gui', 4), true, 'a mark on the second vowel of one syllable still counts');
  assert.equal(hsk.pinyinToneMatches('de', 'de', 5), true, 'an unmarked syllable is the neutral tone');
  assert.equal(hsk.pinyinToneMatches('yǐjīng', 'yi3', 3), true, 'tone digits are understood');
  assert.equal(hsk.pinyinToneMatches('yǐjīng', 'yǐ', 3), true, 'a typed tone mark is understood');
  assert.equal(hsk.pinyinToneMatches('yǐjīng', 'yǐ', 1), false, 'a typed tone mark that contradicts the picker finds nothing');
});

test('the picker is wired to the search and can be turned off again', () => {
  assert.match(script, /data-hsk-tone/, 'the module reads the tone buttons');
  assert.match(script, /selectedTone = selectedTone === next \? null : next;/, 'tapping the same tone clears the filter');
  assert.match(script, /filterRecords\(records, selectedLevel, searchInput\.value, index, glossMap, selectedTone\)/, 'the tone reaches the filter');
  assert.match(script, /Đã lọc Pinyin theo thanh/, 'the result count explains the active tone filter');
});
