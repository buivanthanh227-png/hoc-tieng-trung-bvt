'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

function loadAdjacentRadical(records) {
  const start = html.indexOf('function adjacentRadical(');
  const end = html.indexOf('\nfunction navigateRadical(', start);
  assert.ok(start >= 0 && end > start, 'adjacent radical lookup helper must exist');
  const context = vm.createContext({ RADICALS: records });
  vm.runInContext(html.slice(start, end) + '\nthis.adjacentRadical=adjacentRadical;', context);
  return context.adjacentRadical;
}

test('radical navigation follows the adjacent Kangxi sequence and stops at both ends', () => {
  const records = [
    { no: 1, char: '一' },
    { no: 2, char: '丨' },
    { no: 3, char: '丶' }
  ];
  const adjacentRadical = loadAdjacentRadical(records);
  assert.equal(adjacentRadical(1, -1), null);
  assert.equal(adjacentRadical(1, 1).no, 2);
  assert.equal(adjacentRadical(2, -1).no, 1);
  assert.equal(adjacentRadical(2, 1).no, 3);
  assert.equal(adjacentRadical(3, 1), null);
  assert.equal(adjacentRadical(999, 1), null);
});

test('radical art caption only appears for a vocabulary example or the special stroke note', () => {
  assert.doesNotMatch(html, /Chữ bộ thủ được đặt nổi bật phía trên hình gợi nghĩa\./);
  const start = html.indexOf('function radicalModalArtCaption(r){');
  const end = html.indexOf('\nfunction openRadicalStrokeModal(', start);
  assert.ok(start >= 0 && end > start, 'radical art caption helper must exist');
  const context = vm.createContext({ RADICAL_EXAMPLES: { 1: '一心', 167: '' } });
  vm.runInContext(html.slice(start, end) + '\nthis.radicalModalArtCaption=radicalModalArtCaption;', context);
  assert.equal(context.radicalModalArtCaption({ no: 1 }), 'Ví dụ từ vựng: 一心');
  assert.equal(context.radicalModalArtCaption({ no: 2 }), '');
  assert.equal(context.radicalModalArtCaption({ no: 167 }), 'Dạng giản thể 钅 có 5 nét; dạng chuẩn 金 có 8 nét.');
  assert.match(html, /artCaption\.hidden=!artCaption\.textContent/);
});

test('radical modal binds pronunciation and Vietnamese meaning separately and exposes accessible navigation', () => {
  assert.match(html, /id="radical-modal-pinyin"/);
  assert.match(html, /id="radical-modal-meaning"/);
  const artCard = html.match(/<div class="radical-modal-art">([\s\S]*?)<\/div>\n\s*<h3[^>]*>Hoạt ảnh thứ tự nét<\/h3>/);
  assert.ok(artCard, 'radical artwork card must remain before the stroke animation');
  assert.match(artCard[1], /class="radical-modal-study"[\s\S]*id="radical-modal-pinyin"[\s\S]*id="radical-modal-meaning"/,
    'pronunciation and meaning must sit beside the radical illustration');
  assert.doesNotMatch(html.slice(html.indexOf('id="radical-modal-title"'), html.indexOf('class="radical-modal-navigation"')), /class="radical-modal-study"/,
    'pronunciation and meaning must not occupy a separate row above the navigation');
  assert.match(html, /#radical-modal-stroke-stage\{width:min\(230px,66vw\);max-width:100%;aspect-ratio:1\/1/,
    'stroke animation should be compact to reduce modal height');
  assert.match(html, /id="radical-modal-order"/);
  assert.match(html, /id="radical-modal-prev"[^>]*aria-label="Xem bộ thủ đứng trước"/);
  assert.match(html, /id="radical-modal-next"[^>]*aria-label="Xem bộ thủ đứng sau"/);
  assert.match(html, /\$\('radical-modal-pinyin'\)\.textContent=r\.pinyin/);
  assert.match(html, /\$\('radical-modal-meaning'\)\.textContent=r\.meaning/);
  assert.match(html, /previousButton\.disabled=!previous;nextButton\.disabled=!next/);
  assert.match(html, /radical-modal-prev'\)\?\.addEventListener\('click',\(\)=>navigateRadical\(-1\)\)/);
  assert.match(html, /radical-modal-next'\)\?\.addEventListener\('click',\(\)=>navigateRadical\(1\)\)/);
  const pinyinStyle = html.match(/radical-study-pinyin strong\{[^}]*color:(#[0-9a-f]+);font-size:(\d+)px/);
  const meaningStyle = html.match(/radical-study-meaning p\{[^}]*color:(#[0-9a-f]+);font-size:(\d+)px;font-weight:(\d+)/);
  assert.ok(pinyinStyle && meaningStyle, 'pronunciation and meaning must have distinct typography');
  assert.equal(pinyinStyle[1], '#6d28d9', 'pronunciation must stay purple');
  assert.equal(meaningStyle[1], '#0f766e', 'Vietnamese meaning must use a distinct teal color');
  assert.notEqual(pinyinStyle[1], meaningStyle[1]);
  assert.ok(Number(pinyinStyle[2]) > Number(meaningStyle[2]), 'pronunciation must remain larger than Vietnamese meaning');
  assert.ok(Number(meaningStyle[2]) >= 16, 'Vietnamese meaning must be slightly larger than before');
  assert.ok(Number(meaningStyle[3]) >= 600, 'Vietnamese meaning must be emphasized in bold');
});

test('opening a radical from Menu 1 preserves the source word and character for the return button', () => {
  assert.match(html, /id="radical-modal-return" class="btn secondary" type="button" hidden>← Quay lại chữ đang tra/);
  assert.match(html, /radicalAnalysisHtml\(info,false,\{wordIndex,character:ch\}\)/,
    'each analyzed character must pass its source dictionary index and character to the radical button');
  assert.match(html, /window\.setRadicalModalOriginTab\?\.\(activeTab,window\.scrollY\)/);
  assert.match(html, /const sourceRow=ro\.dataset\.returnWordIndex!==undefined\?dictionary\[Number\(ro\.dataset\.returnWordIndex\)\]:null/);
  assert.match(html, /sourceRow\?\{row:sourceRow,char:ro\.dataset\.returnChar\|\|''\}:null/);
  assert.match(html, /window\.setRadicalReturnContext\?\.\(returnContext\);window\.selectRadical\?\.\(number\)/);
  assert.match(html, /window\.setRadicalReturnContext=function\(context\)\{radicalReturnContext=context\|\|null;[\s\S]*b\.hidden=!radicalReturnContext/);
  assert.match(html, /function returnFromRadicalModal\(\)\{[\s\S]*window\.returnToDictionaryCharacterStroke\?\.\(context\);/);
  assert.match(html, /window\.returnToDictionaryCharacterStroke=function\(context\)\{if\(!context\?\.row\)return;document\.querySelector\('\.tab\[data-tab="dict"\]'\)\?\.click\(\);setTimeout\(\(\)=>openStrokeModal\(context\.row,context\.char\|\|''\),90\);\};/);
});

test('closing a radical modal opened from Menu 1 restores its source tab and scroll position', () => {
  const start = html.indexOf('function closeRadicalStrokeModal(){');
  const end = html.indexOf('\nfunction loadRadicalStroke(', start);
  assert.ok(start >= 0 && end > start, 'radical modal close helper must exist');
  const calls = [];
  const modal = { hidden: false };
  const context = vm.createContext({
    $: id => id === 'radical-stroke-modal' ? modal : null,
    document: { body: { style: { overflow: 'hidden' } } },
    radicalWriter: { pauseAnimation() { calls.push('pause'); } },
    radicalModalOriginTab: 'dict',
    radicalModalOriginScrollY: 248,
    activeTab: 'radicals',
    switchTab(tab) { calls.push(['switch', tab]); context.activeTab = tab; },
    window: {
      setRadicalReturnContext(value) { calls.push(['return-context', value]); },
      scrollTo(x, y) { calls.push(['scroll', x, y]); }
    }
  });
  vm.runInContext(html.slice(start, end) + '\nglobalThis.closeRadicalStrokeModal=closeRadicalStrokeModal;', context);
  context.closeRadicalStrokeModal();
  assert.equal(modal.hidden, true);
  assert.equal(context.activeTab, 'dict');
  assert.equal(context.document.body.style.overflow, '');
  assert.deepEqual(calls.find(call => Array.isArray(call) && call[0] === 'switch'), ['switch', 'dict']);
  assert.deepEqual(calls.find(call => Array.isArray(call) && call[0] === 'scroll'), ['scroll', 0, 248]);
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'return-context' && call[1] === null));
  assert.equal(context.radicalModalOriginTab, null);
  assert.equal(context.radicalModalOriginScrollY, null);
});
