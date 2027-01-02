'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const dictionary = fs.readFileSync(path.join(root, 'hsk-dictionary.js'), 'utf8');

const HIDDEN_TABS = ['vi-zh', 'zh-vi', 'write', 'read', 'combine', 'vocab-training', 'library'];
const KEPT_TABS = ['dict', 'ocr', 'translate3', 'voice-translate', 'number', 'radicals', 'multilingual-image', 'multilingual-voice', 'pinyin-audio', 'hanzi-memory'];

test('Giao diện tinh gọn 1.0 hides menus 5,6,7,8,9,10,13 without renumbering the rest', () => {
  for (const tab of HIDDEN_TABS) {
    assert.match(html, new RegExp('<button class="tab" data-tab="' + tab + '" type="button" hidden aria-hidden="true">'), tab + ' must stay in the DOM but hidden');
  }
  for (const tab of KEPT_TABS) {
    assert.match(html, new RegExp('<button class="tab[^"]*" data-tab="' + tab + '" type="button">'), tab + ' must stay visible');
    assert.doesNotMatch(html, new RegExp('<button class="tab[^"]*" data-tab="' + tab + '"[^>]*hidden'), tab + ' must not be hidden');
  }
  // Exactly the seven retired tabs are hidden, nothing else.
  assert.equal((html.match(/class="tab[^"]*" data-tab="[^"]*" type="button" hidden aria-hidden="true"/g) || []).length, 7);
  // Menu numbers stay as they are: the visible tabs keep their original numbers.
  assert.match(html, /data-tab="number"[^>]*><span class="tab-number" aria-hidden="true">11<\/span>/);
  assert.match(html, /data-tab="radicals"[^>]*><span class="tab-number" aria-hidden="true">12<\/span>/);
  assert.match(html, /data-tab="pinyin-audio"[^>]*><span class="tab-number" aria-hidden="true">16<\/span>/);
  assert.match(html, /data-tab="hanzi-memory"[^>]*><span class="tab-number" aria-hidden="true">17<\/span>/);
});

test('Menu 18 keeps its course runtime and all HSK 1-9 course data', () => {
  assert.match(html, /<script id="bvt-menu18-hsk-course-runtime" src="\.\/menu18-hsk-course\.js/);
  for (const level of [1, 2, 3, 4, 5, 6]) {
    assert.ok(fs.existsSync(path.join(root, 'data/hsk' + level + '-course-lessons.json')), 'HSK ' + level + ' lessons must stay');
  }
  assert.ok(fs.existsSync(path.join(root, 'data/hsk7-9-course-lessons.json')));
});

test('Menu 1.2 word cards expose the seven required actions in order', () => {
  for (const action of ['read', 'compare', 'saved']) {
    assert.match(dictionary, new RegExp("dataset\\.hskAction = '" + action + "'"), 'missing card action ' + action);
  }
  assert.match(dictionary, /actions\.append\(speakBtn, readBtn, basicWriteBtn, writeBtn, askAiBtn, compareBtn, savedBtn\)/);
  assert.equal((dictionary.match(/hsk-card-action/g) || []).length, 3);
  assert.match(dictionary, /Thêm Vào So Sánh/);
  assert.match(dictionary, /Thêm Vào Để Nhớ/);
});

test('the practice hub offers every Menu 1.2 activity without preselecting words', () => {
  const hub = html.slice(html.indexOf('id="menu12-practice-hub"'), html.indexOf('id="hanzi-compare-card"'));
  for (const action of ['compare', 'write', 'read', 'reflex', 'typing', 'vi-zh', 'zh-vi', 'saved', 'library']) {
    assert.match(hub, new RegExp('data-menu12-action="' + action + '"'), 'missing hub action ' + action);
  }
  assert.match(hub, /Không cần chọn từ trước/);
});

test('compare and saved-word areas live inside Menu 1.2', () => {
  const panel = html.slice(html.indexOf('id="menu1-panel-hsk"'), html.indexOf('id="menu1-panel-grammar"'));
  assert.ok(panel.includes('id="hanzi-compare-card"'), 'the compare area must sit in Menu 1.2');
  assert.ok(panel.includes('id="saved-words-card"'), 'the saved-word area must sit in Menu 1.2');
  assert.ok(panel.includes('id="hanzi-compare-body"'));
  assert.match(panel, /Tối đa 8 chữ/);
  assert.match(panel, /未 – 末 – 朱/);
});

test('panels whose tab is hidden keep a way back to Menu 1.2', () => {
  assert.match(html, /\['panel-practice',\s*'panel-combine',\s*'panel-vocab-training',\s*'panel-library'\]\.forEach\(ensureBackBar\)/);
  assert.match(html, /Quay lại Từ vựng HSK 1\.2/);
  assert.match(html, /practiceReturnTab==='hsk12'/);
  assert.match(html, /window\.__bvtBackToMenu12/);
});

test('the read practice is labelled as speech recognition, never as pronunciation scoring', () => {
  const modal = html.slice(html.indexOf('id="hsk-read-modal"'), html.indexOf('id="hsk-read-modal"') + 3000);
  assert.match(modal, /không phải điểm phát âm/i);
  assert.match(modal, /không chấm thanh điệu/i);
  assert.doesNotMatch(modal, /chấm điểm phát âm chuẩn/i);
  assert.match(html, /Đây là kết quả nhận diện lời nói, không phải điểm phát âm/);
});

test('the redesign ships under its own label while V43.0 stays the release version', () => {
  assert.match(html, /Giao diện tinh gọn 1\.0/);
  assert.match(html, /<title>HỌC TIẾNG TRUNG BVT-V43\.0<\/title>/);
  assert.match(sw, /hoc-trung-app-shell-v43-0-tinh-gon-1-0-/);
});

test('the new runtime files load in order and are precached for offline use', () => {
  const storeScript = html.indexOf('src="./vocab-stores.js');
  const appScript = html.indexOf("const $ = id => document.getElementById(id);");
  assert.ok(storeScript > 0, 'vocab-stores.js must be loaded');
  assert.ok(appScript > 0, 'the main app script must be found');
  assert.ok(storeScript < appScript, 'the stores must exist before the main app script runs');
  assert.match(html, /<script id="bvt-hanzi-compare-runtime" src="\.\/hanzi-compare\.js\?v=/);
  assert.match(sw, /'\.\/vocab-stores\.js\?v=/);
  assert.match(sw, /'\.\/hanzi-compare\.js\?v=/);
  assert.match(sw, /'\.\/data\/hanzi-structure-unihan\.json\?v=/);
});

test('Menu 17 no longer points learners at hidden menus', () => {
  assert.doesNotMatch(html, /BỘ TỪ VỰNG \(MENU 10\)/);
  assert.doesNotMatch(html, /GHÉP CÂU \(MENU 9\)/);
  assert.match(html, /BỘ TỪ LUYỆN GÕ \(MENU 1\.2\)/);
  assert.match(html, /TỪ ĐANG LUYỆN TẬP \(MENU 1\.2\)/);
});

test('the saved-word list and the compare list never share storage keys', () => {
  const stores = fs.readFileSync(path.join(root, 'vocab-stores.js'), 'utf8');
  assert.match(stores, /COMPARE_KEY = 'bvt-hanzi-compare-v1'/);
  assert.match(stores, /SAVED_KEY = 'bvt-saved-words-v1'/);
  assert.match(stores, /MAX_COMPARE = 8/);
});

test('every panel whose tab is hidden still offers a way back to Menu 1.2', () => {
  const hiddenTabs = ['vi-zh', 'zh-vi', 'write', 'read', 'combine', 'vocab-training', 'library'];
  hiddenTabs.forEach(slug => {
    const tab = html.match(new RegExp('<button class="tab[^"]*" data-tab="' + slug + '"[^>]*>'));
    assert.ok(tab, 'tab ' + slug + ' must exist');
    assert.match(tab[0], /\shidden\b/, 'tab ' + slug + ' must stay hidden');
  });
  const panels = ['panel-combine', 'panel-vocab-training', 'panel-library', 'panel-practice'];
  panels.forEach(id => {
    const start = html.indexOf('<section id="' + id + '"');
    assert.ok(start > 0, id + ' must exist');
    const next = html.indexOf('<section id="panel-', start + 10);
    const chunk = html.slice(start, next > 0 ? next : html.length);
    assert.match(chunk, /data-menu12-back/, id + ' must offer a link back to Menu 1.2');
  });
  assert.match(html, /← Về Menu 1\.2/);
});

test('a hidden tab stays hidden even though the shell forces a display value on tabs', () => {
  assert.match(html, /html body \.app-shell #main-tabs \.tab\[hidden\]\{display:none!important\}/);
});

test('Menu 1 submenus show their names only, without 1.1/1.2/1.3 badges', () => {
  const grid = html.slice(html.indexOf('menu1-submenu-grid'), html.indexOf('id="menu1-panel-dict"'));
  assert.doesNotMatch(grid, /menu1-submenu-number/);
  assert.doesNotMatch(grid, /<span class="menu1-submenu-number">/);
  assert.match(grid, /<strong>TỪ ĐIỂN HSK 1 ĐẾN 9<\/strong>|TỪ ĐIỂN HSK 1 ĐẾN 9/);
  assert.match(grid, /NGỮ PHÁP HSK 3\.0/);
  assert.doesNotMatch(html, /#panel-dict \.menu1-submenu-number/);
});

test('the record buttons put the icon above the label "Thu âm"', () => {
  ['mic-btn', 'hsk-read-record'].forEach(id => {
    const tag = html.slice(html.indexOf('id="' + id + '"'));
    const button = tag.slice(0, tag.indexOf('</button>'));
    assert.match(button, /class="[^"]*hsk-mic[^"]*"/, id + ' must use the stacked mic style');
    assert.match(button, /class="hsk-mic-icon"/, id + ' needs an icon element');
    assert.match(button, /class="hsk-mic-label">Thu âm</, id + ' needs the label under the icon');
    assert.match(button, /aria-label="Thu âm"/);
  });
  assert.match(html, /\.hsk-mic\{display:inline-flex;flex-direction:column/);
});

test('the record label is updated through setMicLabel, never by overwriting the button text', () => {
  assert.match(html, /const MIC_VIEWS=\{/);
  assert.match(html, /function setMicLabel\(btn,state\)\{/);
  assert.doesNotMatch(html, /record\.textContent\s*=\s*'🎙️/);
  assert.doesNotMatch(html, /\$\('mic-btn'\)\.textContent/);
});
