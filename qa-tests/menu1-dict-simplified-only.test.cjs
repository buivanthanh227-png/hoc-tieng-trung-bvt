'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function slice(start, end) {
  const a = html.indexOf(start);
  const b = html.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `missing block ${start}`);
  return html.slice(a, b);
}

test('dictionary cards show the simplified headword without a traditional badge', () => {
  const card = slice("const [simp,,py,meaning,hsk]=dictionary[i];", 'container.appendChild(card);');
  assert.match(card, /<div class="hanzi">\$\{escapeHTML\(simp\)\}<\/div>/);
  assert.doesNotMatch(card, /word-traditional/, 'the traditional badge must stay out of the card');
  assert.doesNotMatch(html, /#panel-dict \.word-traditional/, 'the badge styles must be deleted too');
});

test('no traditional characters remain in the dictionary copy', () => {
  assert.doesNotMatch(html, /Phồn thể/, 'the menu must not mention traditional characters');
  assert.doesNotMatch(html, /chữ phồn thể/);
  assert.match(html, /Không tìm thấy từ phù hợp\. Thử Pinyin hoặc một nghĩa gần đúng\./);
});

test('the AI explanation prompt asks about the simplified word only', () => {
  const start = html.indexOf('function askDictionaryAi(row){');
  const end = html.indexOf('function ', html.indexOf('Giải thích bằng tiếng Việt dễ hiểu', start));
  const prompt = html.slice(start, end);
  assert.match(prompt, /'- Chữ Hán: '\+hanzi/);
  assert.doesNotMatch(prompt, /phồn thể/i);
  assert.doesNotMatch(prompt, /traditional/);
});

test('the per word radical analysis lists the simplified form only', () => {
  const start = html.indexOf('function radicalWordForms(');
  const end = html.indexOf('async function renderWordRadicals', start);
  const context = vm.createContext({ String, Array });
  vm.runInContext(html.slice(start, end), context, { timeout: 5000 });
  const forms = context.radicalWordForms('银行', '銀行');
  assert.deepEqual(JSON.parse(JSON.stringify(forms)), [{ label: 'Giản thể', text: '银行' }]);
  assert.deepEqual(JSON.parse(JSON.stringify(context.radicalWordForms(''))), []);
});

test('the writing dialog opened from a dictionary row reads row[0] only', () => {
  const picker = slice('function strokePickerEntries(row){', 'function renderStrokePicker');
  assert.doesNotMatch(picker, /row\[1\]/);
  assert.doesNotMatch(picker, /Phồn thể/);
  const modal = slice('function openStrokeModal', 'function closeStrokeModal');
  assert.doesNotMatch(modal, /row\[1\]/);
  assert.doesNotMatch(modal, /Phồn thể/);
  const radicals = slice('function renderWordRadicals', 'window.selectRadical=');
  assert.doesNotMatch(radicals, /traditional/);
});
