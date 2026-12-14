const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('index.html', 'utf8');

test('Menu 16.1 exposes a scoped fullscreen control and exit path', () => {
  assert.match(source, /id="p16-fullscreen-open"[^>]*title="Toàn màn hình"/);
  assert.match(source, /id="p16-fullscreen-close"[^>]*title="Thoát toàn màn hình"/);
  assert.match(source, /id="bvt-menu16-fullscreen-runtime"/);
  assert.match(source, /event\.key==='Escape'/);
});

test('Menu 16.1 fullscreen gives portrait guidance without forced orientation', () => {
  assert.match(source, /id="p16-rotate-notice"/);
  assert.match(source, /VUI LÒNG XOAY NGANG ĐIỆN THOẠI ĐỂ XEM TOÀN BỘ BẢNG PHÁT ÂM/);
  assert.match(source, /matchMedia\?\.\('\(orientation: portrait\)'\)/);
  assert.doesNotMatch(source, /screen\.orientation\.lock|lockOrientation|mozRequestFullScreen|webkitRequestFullscreen/);
});

test('Menu 16.1 fullscreen fits the existing chart and preserves chart playback hooks', () => {
  assert.match(source, /\.p16-chart-table\{transform:scale\(var\(--p16-chart-scale,1\)\)/);
  assert.match(source, /const widthScale=availableWidth\/Math\.max\(1,width\),heightScale=availableHeight\/Math\.max\(1,height\)/);
  assert.match(source, /const appliedScale=Math\.max\(widthScale,heightScale\)/);
  assert.doesNotMatch(source, /const appliedScale=Math\.min\(/);
  assert.match(source, /table\.style\.transform=`scale\(\$\{appliedScale\}\)`/);
  assert.match(source, /p16-fullscreen-chart\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(86px,120px\)!important;grid-template-rows:1fr!important/);
  assert.match(source, /p16-fullscreen \.p16-tone-toolbar\{display:grid!important;grid-column:2!important;grid-row:1!important;grid-template-columns:1fr!important;grid-template-rows:repeat\(6,minmax\(0,1fr\)\)!important/);
  assert.match(source, /p16-fullscreen \.p16-table-scroll-wrap\{position:relative;display:block!important;grid-column:1!important;grid-row:1!important/);
  assert.match(source, /p16-fullscreen \.p16-chart-table\{width:max-content!important;min-width:100%!important;table-layout:auto!important\}/);
  assert.match(source, /p16-fullscreen \.p16-table-viewport\{width:100%!important;height:100%!important;max-width:none!important;overflow:hidden!important/);
  assert.match(source, /p16-fullscreen \.p16-chart-table th\.p16-final-head,#panel-pinyin-audio\.p16-fullscreen \.p16-chart-table th\.p16-row-head,#panel-pinyin-audio\.p16-fullscreen \.p16-chart-table td\.p16-group-cell\{width:auto!important;min-width:48px!important;max-width:none!important;white-space:nowrap!important/);
  assert.doesNotMatch(source, /white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important/);
  assert.doesNotMatch(source, /scaleX\(var\(--p16-chart-scale-x/);
  assert.match(source, /p16-fullscreen \.p16-chart-table \.p16-cell-play,#panel-pinyin-audio\.p16-fullscreen \.p16-chart-table \.p16-sequence-btn\{min-width:0!important;white-space:nowrap!important;overflow:visible!important/);
  assert.match(source, /data-chart-play/);
  assert.match(source, /function playSyllable\(/);
  assert.match(source, /p16-fullscreen-chart~\*/);
  assert.match(source, /@media \(min-width:701px\)\{#panel-pinyin-audio\.p16-fullscreen \.p16-fullscreen-chart\{grid-template-columns:minmax\(0,1fr\) minmax\(72px,96px\)!important\}\}/);
});

test('Menu 16.1 fullscreen prioritizes the chart over auxiliary chrome', () => {
  assert.match(source, /p16-fullscreen-chart \.p16-section-head\{display:none!important\}/);
  assert.match(source, /class="p16-fullscreen-hint">Nhấn vào đây để xem bảng phiên âm toàn màn hình<\/span>/);
  assert.match(source, /p16-fullscreen-hint\{flex:1 1 auto;min-width:0/);
  assert.doesNotMatch(source, /p16-audio-hint-row|Nhấn vào từng ô phiên âm trong bảng để phát âm tương ứng/);
  assert.match(source, /p16-fullscreen \.p16-tone-tab,#panel-pinyin-audio\.p16-fullscreen \.p16-read-btn\{width:100%!important;min-width:0!important;min-height:0!important;height:100%!important;box-sizing:border-box!important/);
  assert.match(source, /body\.p16-fullscreen-lock>\.topbar,/);
  assert.match(source, /body\.p16-fullscreen-lock>\.app-shell>#main-tabs,/);
});

test('Menu 16.1 fullscreen hides the current app banner and both navigation columns', () => {
  assert.match(source, /body\.p16-fullscreen-lock>\.topbar/);
  assert.match(source, /body\.p16-fullscreen-lock>\.app-shell>#main-tabs/);
  assert.match(source, /body\.p16-fullscreen-lock>\.app-shell>#menu-toggle/);
});

test('Menu 16.1 controls use Menu 1.1 tone colors plus distinct initials and finals colors', () => {
  assert.match(source, /p16-tone-tab\[data-chart-tone="1"\].*background:#2563eb/);
  assert.match(source, /p16-tone-tab\[data-chart-tone="2"\].*background:#0f9d72/);
  assert.match(source, /p16-tone-tab\[data-chart-tone="3"\].*background:#d97706/);
  assert.match(source, /p16-tone-tab\[data-chart-tone="4"\].*background:#dc2626/);
  assert.match(source, /#p16-read-initials\{background:#7c3aed/);
  assert.match(source, /#p16-read-finals\{background:#0891b2/);
});

test('Menu 16.1 normal mobile controls are compact and use three columns without changing fullscreen', () => {
  assert.match(source, /id="bvt-menu16-mobile-compact-controls"/);
  assert.match(source, /#panel-pinyin-audio:not\(.p16-fullscreen\) \.p16-tone-toolbar\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important;gap:4px!important;margin-bottom:8px!important\}/);
  assert.match(source, /#panel-pinyin-audio:not\(.p16-fullscreen\) \.p16-tone-tab,#panel-pinyin-audio:not\(.p16-fullscreen\) \.p16-read-btn\{min-height:32px!important;padding:4px 3px!important/);
  assert.match(source, /#panel-pinyin-audio:not\(.p16-fullscreen\) \.p16-tone-tab,#panel-pinyin-audio:not\(.p16-fullscreen\) \.p16-read-btn\{min-height:30px!important;padding:3px 2px!important;font-size:9px!important/);
});
