'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const menu3Runtime = fs.readFileSync(path.join(__dirname, '..', 'menu3-pinyin-fix-v42.10.24.js'), 'utf8');

function sourceFunction(signature, endMarker) {
  const start = html.indexOf(signature);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Missing function source: ${signature}`);
  return html.slice(start, end + 2);
}

test('primary navigation preserves the 17 learning menus and removes Menu 18', () => {
  const nav = html.match(/<nav id="main-tabs"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav, 'primary navigation must exist');
  const buttons = [...nav.matchAll(/<button\b[^>]*class="[^"]*\btab\b[^"]*"[^>]*data-tab="([^"]+)"/g)];
  assert.equal(buttons.length, 17);
  assert.deepEqual(buttons.map((match) => Number(nav.slice(match.index).match(/<span class="tab-number"[^>]*>(\d+)<\/span>/)?.[1])), Array.from({ length: 17 }, (_, index) => index + 1));
  assert.doesNotMatch(nav, /data-tab="companion"/);
  assert.doesNotMatch(html, /<section id="panel-companion"/);
  assert.doesNotMatch(html, /id="companion-frame"/);
});

test('the page loads exactly one current Menu 3 runtime and no retired runtime URL', () => {
  const tags = [...html.matchAll(/<script id="bvt-v\d+-menu3-runtime"[^>]*src="([^"]+)"/g)];
  assert.equal(tags.length, 1);
  assert.equal(tags[0][1], './menu3-pinyin-fix-v42.10.24.js?v=42.10.24-a11y-20261204');
  assert.doesNotMatch(html, /menu3-pinyin-fix-v42\.10\.23\.js/);
});

test('the JavaScript notice remains a noscript-only fallback', () => {
  assert.match(html, /<noscript>\s*<div class="source-status error">Trình duyệt hiện không chạy JavaScript/);
  assert.equal((html.match(/<noscript>/g) || []).length, 1);
});

test('Menu 11 keeps its iframe placeholder and lazy-loads embedded HTML only when selected', () => {
  assert.match(html, /<iframe id="number-practice-frame"[^>]*src="about:blank"[^>]*title="Luyện Số Tiếng Trung"/);
  const loader = sourceFunction('function loadEmbeddedNumberPractice(){', '\n}\nwindow.returnToDictionaryCharacterStroke');
  assert.match(loader, /if\(!frame\|\|frame\.dataset\.embeddedLoaded==='true'\)return/);
  assert.match(loader, /frame\.srcdoc=html;frame\.dataset\.embeddedLoaded='true'/);
  const switchTab = sourceFunction('function switchTab(tab){', '\n}\n// Initialize the full page palette');
  assert.match(switchTab, /if\(tab==='number'\)loadEmbeddedNumberPractice\(\)/);
});

test('Menu 3 and the legacy practice translation are never shown as two active panels', () => {
  const switchTab = sourceFunction('function switchTab(tab){', '\n}\n// Initialize the full page palette');
  const panelPractice = { id: 'panel-practice', active: false, classList: { toggle(_name, value) { panelPractice.active = value; } }, style: { setProperty() {} } };
  const panelTranslate3 = { id: 'panel-translate3', active: false, classList: { toggle(_name, value) { panelTranslate3.active = value; } }, style: { setProperty() {} } };
  const cards = {
    'panel-practice': panelPractice,
    'panel-translate3': panelTranslate3,
    'quick-translate-card': { hidden: true },
    'quick-translate-card3': { querySelector: () => ({}) },
    'practice-exercise-card': { hidden: false },
    'practice-stats-card': { hidden: false },
    'practice-back': { hidden: false }
  };
  const context = {
    clearReadAsrStatus() {},
    PRACTICE_NAV_MODES: new Set(),
    practiceMode: 'vi-zh',
    practiceReturnTab: null,
    BVT_FUNCTION_COLORS: { dict: { main: '#b91c1c', alt: '#dc2626' }, translate3: { main: '#0891b2', alt: '#0e7490' } },
    $: id => cards[id],
    bvtSyncFunctionHeading() {},
    bvtSyncActiveFunctionHeading() {},
    document: {
      documentElement: { dataset: {}, style: { setProperty() {} } },
      querySelectorAll(selector) {
        if (selector === '.panel') return [panelPractice, panelTranslate3];
        if (selector === '.tab') return [];
        return [];
      }
    },
    window: { matchMedia: () => ({ matches: false }), scrollTo() {} }
  };
  vm.createContext(context);
  vm.runInContext(switchTab, context, { timeout: 10000 });
  context.switchTab('translate3');
  assert.equal(panelTranslate3.active, true);
  assert.equal(panelPractice.active, false);
  assert.equal(cards['quick-translate-card'].hidden, false, 'the legacy card remains inside its inactive panel');
  assert.equal([panelPractice, panelTranslate3].filter(panel => panel.active).length, 1);
});

test('the browser title and share titles use the same current release title', () => {
  const title = 'HỌC TIẾNG TRUNG BVT-V43.0';
  assert.ok(html.includes(`<title>${title}</title>`));
  assert.ok(html.includes(`<meta property="og:title" content="${title}">`));
  assert.ok(html.includes(`<meta name="twitter:title" content="${title}">`));
});

test('slogan and all 17 menu labels remain readable text without decorative menu icons', () => {
  assert.ok(html.includes('<span>HỌC THÊM MỘT NGÔN NGỮ</span> <span>SỐNG THÊM MỘT CUỘC ĐỜI</span>'));
  const nav = html.match(/<nav id="main-tabs"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.equal((nav.match(/class="tab(?: active)?"/g) || []).length, 17);
  assert.doesNotMatch(nav, /class="tab-icon/);
  const dictionaryButton = nav.match(/<button class="tab active" data-tab="dict"[\s\S]*?<\/button>/)?.[0] || '';
  const dictionaryLabel = [...dictionaryButton.matchAll(/<span class="tab-label-line[^\"]*"[^>]*>([\s\S]*?)<\/span>/g)].map(match => match[1]).join(' ');
  assert.equal(dictionaryLabel, 'TỪ ĐIỂN VÀ NGỮ PHÁP HSK 3.0 (1 ĐẾN 9)');
  const menuLabelLineCss = html.match(/html body \.app-shell #main-tabs \.tab \.tab-label-line\s*\{([^}]*)\}/)?.[1] || '';
  assert.match(menuLabelLineCss, /color:#fff!important/);
  assert.match(menuLabelLineCss, /-webkit-text-fill-color:#fff!important/);
  assert.match(html, /\.tab-label\{[\s\S]*?line-height:1\.35!important/);
  assert.match(html, /@media\(max-width:700px\)\{\s*html body \.app-shell #main-tabs \.tab \.tab-label\{font-size:13px!important;line-height:1\.35!important\}/);
  assert.doesNotMatch(html, /iconNode\.className='function-title-icon'|querySelector\('\.tab-icon'\)/);
  assert.match(html, /data-tab="multilingual-image"[^>]*>[\s\S]*?\.tab-number,?[\s\S]*?color:#111827!important/);
  assert.match(html, /data-tab="multilingual-voice"[^>]*>[\s\S]*?\.tab-number,?[\s\S]*?color:#111827!important/);
  assert.doesNotMatch(html, /<h2 class="section-title" data-function-number="1"[^>]*>TỪ ĐIỂN VÀ NGỮ PHÁP HSK 3.0 1&gt;9<\/h2>/);
});

test('multilingual voice source and translation target counts are described separately', () => {
  assert.match(html, /NGÔN NGỮ NGUỒN NHẬN DIỆN \(<span id="bvt-mv-source-count">84<\/span> NGÔN NGỮ\)/);
  assert.match(html, /DỊCH SANG \(<span id="bvt-mv-target-count">100<\/span> NGÔN NGỮ\)/);
});

test('Pinyin answer mode has a natural visible label and an accessible group name', () => {
  assert.match(html, /<span id="p16-answer-mode-label">Chọn phần muốn trả lời<\/span><div class="p16-mode-row" role="group" aria-labelledby="p16-answer-mode-label">/);
});

test('icon-only speech and close/remove controls have accessible names', () => {
  assert.match(html, /id="voice-play-transcript"[^>]*aria-label="Đọc nội dung nhận diện"/);
  assert.match(html, /id="voice-play-result"[^>]*aria-label="Đọc bản dịch"/);
  assert.match(html, /button\.setAttribute\('aria-label',title\|\|'Phát âm nội dung này'\)/);
  assert.match(html, /else if\(!String\(button\.textContent\|\|''\)\.trim\(\)\)button\.textContent='🔊'/);
  assert.match(html, /data-hm-remove="\$\{esc\(k\)\}" aria-label="Loại bỏ \$\{esc\(v\.zh\)\} khỏi danh sách từ"/);
  assert.match(html, /class="homework3x-modal-close" aria-label="Đóng cửa sổ kết quả"/);
  assert.match(menu3Runtime, /data-detail-close aria-label="Đóng cửa sổ kết quả" title="Đóng cửa sổ kết quả"/);
});

test('all icon-free menu labels wrap within their numbered tabs across screen sizes', () => {
  const styles = html.match(/<style id="bvt-menu-wrap-form-hsk-palette-v1">([\s\S]*?)<\/style>/)?.[1] || '';
  assert.ok(styles, 'final navigation and form override stylesheet should exist');
  assert.match(styles, /\.tab-label\{[\s\S]*?white-space:normal!important;[\s\S]*?overflow-wrap:anywhere!important/);
  assert.match(styles, /\.tab-main\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)!important/);
  assert.match(styles, /@media\(max-width:1179px\)[\s\S]*?width:100%!important[\s\S]*?min-height:58px!important/);
  assert.match(styles, /@media\(max-width:700px\)[\s\S]*?min-height:52px!important/);
  assert.match(styles, /@media\(min-width:1180px\)[\s\S]*?min-height:58px!important/);
});

test('multilingual function headings 14 and 15 have black numerals on accent-tinted badges', () => {
  const styles = html.match(/<style id="bvt-menu-wrap-form-hsk-palette-v1">([\s\S]*?)<\/style>/)?.[1] || '';
  assert.match(styles, /#panel-multilingual-image \.ml-heading\[data-function-number\]::before,[\s\S]*?#panel-multilingual-voice \.ml-heading\[data-function-number\]::before/);
  assert.match(styles, /background:color-mix\(in srgb,var\(--ml-accent\) 19%,white\)!important;color:#000!important/);
  assert.match(styles, /border-radius:8px!important/);
});

test('editable fields share a common size without targeting checkbox, radio, range, file or hidden controls', () => {
  const styles = html.match(/<style id="bvt-menu-wrap-form-hsk-palette-v1">([\s\S]*?)<\/style>/)?.[1] || '';
  assert.match(styles, /input\[type="search"\],input\[type="number"\]/);
  assert.match(styles, /min-height:42px!important;padding:8px 11px!important/);
  assert.match(styles, /\.panel textarea\{[\s\S]*?min-height:88px!important/);
  assert.doesNotMatch(styles, /input\[type="(?:checkbox|radio|range|file|hidden)"\]/);
});
