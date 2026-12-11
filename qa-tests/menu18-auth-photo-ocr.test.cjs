'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const embeddedMatch = html.match(/<script id="companion-embedded" type="text\/plain">([^<]+)<\/script>/);
assert.ok(embeddedMatch, 'Menu 18 embedded app must exist');
const ui = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');
const moduleMatch = ui.match(/<script type="module">([\s\S]*?)<\/script>/);
assert.ok(moduleMatch, 'Menu 18 must load its authenticated client module');
const moduleCode = moduleMatch[1].replace(/^\s*import\s+[\s\S]*?;\s*/, '');
const documentHub = fs.readFileSync(path.join(__dirname, '..', 'supabase/functions/document-hub/index.ts'), 'utf8');
const listDocuments = fs.readFileSync(path.join(__dirname, '..', 'supabase/functions/list-documents/index.ts'), 'utf8');
const saveOcr = fs.readFileSync(path.join(__dirname, '..', 'supabase/functions/save-ocr/index.ts'), 'utf8');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

test('Menu 18 authentication, private photo workflow and in-place OCR are syntactically valid', () => {
  assert.doesNotThrow(() => new AsyncFunction(moduleCode), 'Menu 18 module JavaScript must parse');
  for (const marker of [
    'signInWithPassword',
    'document-hub',
    'list-documents',
    'save-ocr',
    'async function recognizeDocument(code)',
    'async function compressForOcr(blob, originalName)',
    'https://bvt-ocr.buivanthanh227.workers.dev/ocr',
    'id="auth-screen"',
    'id="document-files"',
    'id="ocr-review-card"',
    'id="ocr-vocab-list"',
    'id="ocr-vocab-summary"',
    'data-copy-vocab',
    'data-add-vocab',
    'data-vocab-check',
    'saveVocabularyToLibrary',
    'ocr-vocab-add-selected',
    'ocr-vocab-select-all',
    'ocr-vocab-clear',
    'async function segmentRecognizedText()',
    'async function waitForMenu2Dictionary()',
    'id="ocr-copy-all"',
    'id="ocr-resegment-button"',
    'id="ocr-source-preview"',
  ]) {
    assert.ok(ui.includes(marker), 'Menu 18 must include ' + marker);
  }
  assert.ok(!ui.includes('signUp('), 'Public account registration must remain disabled during the one-user pilot');
  assert.ok(!/service_role|SUPABASE_SECRET_KEYS|SUPABASE_SECRET_KEY/i.test(ui), 'No server secret may be embedded in the public frontend');
  assert.ok(!ui.includes('sendToMenu2'), 'The old Menu 2 navigation handoff must be removed');
  assert.ok(!ui.includes('bvt-menu18-open-ocr') && !ui.includes('bvt-menu18-ocr-result'), 'The old cross-menu message bridge must be removed');
});

test('Menu 18 no longer depends on a Menu 2 return bridge', () => {
  assert.ok(!html.includes('id="ocr-send-to-menu18"'), 'Menu 2 return button must be removed');
  const bridgeMatch = html.match(/<script id="menu18-ocr-bridge">([\s\S]*?)<\/script>/);
  assert.ok(bridgeMatch, 'Retired bridge marker remains for deployment compatibility');
  assert.doesNotThrow(() => new Function(bridgeMatch[1]), 'Retired bridge marker must remain syntactically valid');
  assert.ok(bridgeMatch[1].includes('no Menu 2 tab switching'), 'The bridge must clearly be inert');
});

test('Menu 18 prototype metrics and lists do not contain invented learner data', () => {
  for (const marker of [
    'id="stat-documents" class="number">0',
    'id="stat-confirmed" class="number">0',
    'Lỗi sai đã ghi nhận</div><div class="number">0',
    'Chưa có nhiệm vụ học tập nào được tạo từ dữ liệu thật.',
    'Chưa có lỗi sai nào được ghi nhận.',
  ]) {
    assert.ok(ui.includes(marker), 'Expected an empty-state/zero metric: ' + marker);
  }
  for (const fake of ['>128</div>', '>12</div>', '>95 phút</div>', 'Phân biệt 你 và 您 giúp tôi.', 'Trật tự từ trong câu hỏi']) {
    assert.ok(!ui.includes(fake), 'Invented demo data must be absent: ' + fake);
  }
});

test('Menu 18 reads the shared Menu 2 dictionary but saves OCR vocabulary only to its own bank', () => {
  assert.ok(html.includes('window.BVTMenu18OCR='), 'Parent page must expose the existing Menu 2 OCR dictionary tokenizer as a read-only source');
  assert.ok(ui.includes('window.parent.BVTMenu18OCR'), 'Menu 18 may read the shared Menu 2 dictionary');
  assert.ok(ui.includes('await addMenu18Vocabulary(item)'), 'OCR-selected vocabulary must be written to the Menu 18 table');
  assert.ok(ui.includes('const MENU18_VOCAB_TABLE="menu18_saved_vocabulary"'), 'Menu 18 owns a dedicated vocabulary table');
  assert.ok(!ui.includes('window.parent.BVTSavePersonalStudyText'), 'Menu 18 must not write to Menu 13 or another menu');
  assert.ok(ui.includes('form.append("tags","ảnh chụp,menu18,ocr");'), 'Uploaded source documents must be marked as Menu 18 documents');
  assert.ok(ui.includes('max-height:190px'), 'Document list must be bounded on mobile');
  assert.ok(ui.includes('ocr-vocab-list'), 'Recognized words must render as vocabulary cards');
});

test('Menu 18 compact login and dashboard keep only the upper page navigation', () => {
  for (const removed of [
    'KHU VỰC CÁ NHÂN · ĐĂNG NHẬP VÀ KHO TÀI LIỆU RIÊNG TƯ',
    'Đăng nhập Menu 18',
    'Giai đoạn thử nghiệm chỉ tài khoản được cấp mới sử dụng được.',
    'Tài khoản đã xác minh đang có trong hệ thống:',
    'Chào bạn, hôm nay học gì?',
    'Mỗi ngày một chút, tích lũy thành tiến bộ.',
    'GÓC HỌC TẬP CỦA BẠN',
    '✦ Bạn Học Đồng Hành AI',
    'Học cùng kiến thức của bạn, ghi nhớ lỗi sai và nhắc ôn đúng lúc.',
    'Bắt đầu học',
    'Nhận diện điểm cần luyện tập thêm.',
    'LỖI SAI',
    'Chủ động sắp xếp nhịp độ học của bạn.',
    'KẾ HOẠCH',
  ]) {
    assert.ok(!ui.includes(removed), 'Removed Menu 18 copy must stay absent: ' + removed);
  }
  assert.ok(ui.includes('Đăng nhập để truy cập kho tài liệu và hồ sơ học tập cá nhân'));
  assert.equal((ui.match(/<button class="(?:nav )?active" data-page="home"/g) || []).length, 2, 'sidebar plus one upper navigation bar must be present');
  assert.ok(!ui.includes('class="today-nav-bottom"'), 'The duplicate lower navigation bar must be absent from the embedded app');
  assert.ok(ui.includes('aria-label="Điều hướng Menu 18 phía trên"'));
  assert.ok(!ui.includes('aria-label="Điều hướng Menu 18 phía dưới"'), 'The lower navigation must not be rendered');
  assert.ok(ui.includes('<div class="layout" id="app-shell" hidden>'), 'The signed-in workspace and its upper navigation stay hidden on the login screen');
  assert.ok(ui.includes("x.setAttribute('aria-pressed',String(selected))"), 'All copies must share active and accessible selection state');
  assert.ok(ui.includes('menu18-compact-dashboard-and-mirrored-navigation'));
  assert.ok(ui.includes('@media(max-height:650px)'));
  assert.ok(ui.includes('@media(max-width:370px)'));
  assert.ok(ui.includes('signInWithPassword'), 'Supabase authentication must remain in place');
  assert.ok(ui.includes('recognizeDocument(code)'), 'OCR workflow must remain in place');
});

test('Menu 18 active category drives pastel banner and function colors with compact home navigation', () => {
  assert.ok(ui.includes('<body data-active-page="home">'), 'Home theme must be initialized before interaction');
  for (const [page, feature, dark, soft] of [
    ['home', '#6d28d9', '#5b21b6', '#ede9fe'],
    ['chat', '#7c3aed', '#5b21b6', '#ede9fe'],
    ['knowledge', '#0f766e', '#115e59', '#ccfbf1'],
    ['mistakes', '#c2410c', '#9a3412', '#ffedd5'],
    ['plan', '#15803d', '#166534', '#dcfce7'],
  ]) {
    assert.ok(ui.includes(`body[data-active-page="${page}"]{--active-feature:${feature};--active-dark:${dark};--active-soft:${soft}}`), `Active theme exists for ${page}`);
    assert.ok(ui.includes(`.today-nav-top button[data-page="${page}"],.today-nav-bottom button[data-page="${page}"]{--feature:${feature};--feature-dark:${dark};--feature-soft:${soft}}`), `Pastel navigation tile exists for ${page}`);
  }
  assert.ok(ui.includes('body[data-active-page] .top{background:var(--active-soft);color:var(--active-dark)'), 'Header banner follows the selected category palette');
  assert.ok(ui.includes('.panel.active .heading h1{color:var(--feature-dark)}'), 'Category title uses its feature color');
  assert.ok(ui.includes('.panel.active .banner{background:var(--feature-soft)}'), 'Any in-panel banner follows the active pastel theme');
  assert.ok(ui.includes('.panel#home .banner{background:var(--feature-soft)}'), 'The home dashboard banner uses the same violet family as Menu 18');
  assert.ok(ui.includes('.today-nav-top button[data-page="home"],.today-nav-bottom button[data-page="home"]{--feature:#6d28d9;--feature-dark:#5b21b6;--feature-soft:#ede9fe}'), 'Both top and bottom Hôm nay navigation strips use the same violet palette');
  assert.ok(ui.includes('.auth-screen{min-height:0;min-height:initial;padding:12px 14px 18px;align-items:flex-start;background:#f7f4fc}'), 'The login card starts near the top instead of centering inside a tall iframe');
  assert.ok(ui.includes('<title>AI BOT, BẠN HỌC ĐỒNG HÀNH — MENU 18</title>'), 'The embedded browser title uses the new Menu 18 name');
  assert.ok(ui.includes('<div class="brand"><span class="menu18-number" aria-label="Menu 18">18</span><span>AI BOT, BẠN HỌC ĐỒNG HÀNH</span></div>'), 'The embedded header shows the Menu 18 number badge followed by the new name');
  assert.ok(!ui.includes('AI BẠN HỌC ĐỒNG HÀNH'), 'The former Menu 18 brand name is not shown inside the embedded app');
  assert.ok(ui.includes('.account-email{color:#fff!important;background:#37205d'), 'Account name stays white with readable contrast');
  assert.ok(ui.includes('body[data-active-page="home"] .today-nav-bottom{position:static'), 'Home navigation follows the dashboard instead of leaving a large gap');
  assert.ok(ui.includes('@media(min-width:851px){.side .nav{gap:8px;padding:8px 10px;margin:4px 0;line-height:1.3}'), 'Desktop sidebar rows stay compact');
});


test('Menu 18 public name, number badge and outer brand palette are synchronized', () => {
  assert.ok(html.includes('aria-label="AI BOT, BẠN HỌC ĐỒNG HÀNH"'), 'Outer Menu 18 label uses the exact new uppercase name');
  assert.ok(html.includes('title="AI BOT, BẠN HỌC ĐỒNG HÀNH"'), 'Outer navigation exposes the new name accessibly');
  assert.ok(html.includes('title="AI BOT, BẠN HỌC ĐỒNG HÀNH"'), 'Iframe title should identify the renamed Menu 18');
  assert.ok(html.includes("companion:{main:'#6D28D9',alt:'#5B21B6'}"), 'Outer panel accent uses the Menu 18 violet palette');
  assert.ok(html.includes('background:#ffffffb8!important;color:#17212b!important;-webkit-text-fill-color:#17212b!important;border:1px solid #17212b30!important'), 'Menu 18 number badge uses the same translucent white tile, dark text and border as the other menus');
  assert.ok(!html.includes('data-tab="companion"] > .tab-number,\nhtml body .app-shell #main-tabs .tab[data-tab="companion"].active > .tab-number{background:#f3f4f6'), 'Menu 18 number badge must not use a brighter solid-gray tile');
  assert.ok(html.includes('#panel-companion{padding:0!important;min-height:0}'), 'Menu 18 outer panel must not force a viewport-height blank area');
  assert.ok(html.includes('#panel-companion #companion-frame{display:block;width:100%;height:1100px;min-height:0;'), 'Desktop iframe must allow compact login sizing');
  assert.ok(html.includes('#companion-frame{height:1450px;min-height:0;border-radius:10px}'), 'Mobile iframe must not impose a viewport-sized minimum height');
  assert.ok(html.includes("event.source!==frame.contentWindow||(event.origin!==window.location.origin&&event.origin!=='null')"), 'Parent accepts resize messages only from the Menu 18 iframe and supports opaque srcdoc origins');
  assert.ok(html.includes("data.type!=='bvt-menu18-frame-size'"), 'Parent validates the Menu 18 resize message type');
  assert.ok(html.includes('const maxHeight=data.loggedIn?6000:650'), 'Parent clamps login and signed-in iframe heights to separate safe ranges');
  assert.ok(ui.includes('function notifyParentFrameSize(loggedIn)'), 'Embedded app reports login state and its compact height');
  assert.ok(ui.includes('top?.getBoundingClientRect().height')&&ui.includes('auth?.getBoundingClientRect().height'), 'Login iframe height is calculated from visible content');
  assert.ok(ui.includes('new ResizeObserver('), 'Login iframe height updates if its status/card content changes');
  assert.ok(!html.includes('AI Bạn Học Đồng Hành'), 'Former title is not left in outer navigation or iframe fallback');
});


test('Menu 18 login iframe collapses to the login content and expands after authentication', () => {
  assert.ok(ui.includes("const parentTargetOrigin=window.location.origin==='null'?'*':window.location.origin"), 'Opaque srcdoc uses a valid parent message target origin');
  assert.ok(ui.includes('window.parent.postMessage({type:"bvt-menu18-frame-size",loggedIn:!!loggedIn,height},parentTargetOrigin)'), 'Both authenticated and unauthenticated views report measured content height to the parent');
  assert.ok(ui.includes('layoutBottom=(layout?.getBoundingClientRect().bottom||0)+window.scrollY'), 'Authenticated view reports the actual workspace bottom');
  assert.ok(ui.includes('notifyParentFrameSize(loggedIn)'), 'Every auth-state transition recalculates iframe height');
  assert.ok(ui.includes('#app-shell.layout[hidden],#auth-screen.auth-screen[hidden],#account-bar.account-bar[hidden]{display:none!important}'), 'The hidden login/workspace states explicitly override the later #app-shell.layout display rule');
  assert.ok(ui.lastIndexOf('#app-shell.layout[hidden]') > ui.indexOf('#app-shell.layout{display:block!important;'), 'The signed-out visibility guard is applied after the layout display override');
  assert.ok(html.includes("const maxHeight=data.loggedIn?6000:650"), 'Parent applies a measured height after login instead of restoring the fixed iframe height');
});


test('Mobile menu toggle uses the selected function color with white text for all 18 menus', () => {
  assert.ok(html.includes('id="bvt-mobile-menu-toggle-and-menu18-login-gap-v1"'), 'Shared mobile menu-toggle contrast rules are present');
  assert.ok(html.includes('background:var(--menu-toggle-color,#b91c1c)!important'), 'Toggle background follows the active function palette');
  assert.ok(html.includes('color:#fff!important;-webkit-text-fill-color:#fff!important'), 'Both open and close labels remain white');
  assert.ok(html.includes("document.documentElement.style.setProperty('--menu-toggle-color',accent.main||accent.alt||'#b91c1c')"), 'Every selected menu updates the toggle palette');
});

test('Menu 18 mobile login footer gap is compact', () => {
  assert.ok(ui.includes('.auth-screen{padding-bottom:6px!important}'), 'Mobile login screen uses a compact bottom inset');
  assert.ok(ui.includes('.auth-status:empty{display:none!important;margin:0!important}'), 'Empty login status below the button does not add extra bottom gap');
  assert.ok(ui.includes('(auth?.getBoundingClientRect().height||0)+4'), 'Iframe height is measured tightly around the login content');
  assert.ok(html.includes('html[data-active-tab="companion"] body .app-shell>main{padding-bottom:0!important}'), 'Menu 18 removes the outer main bottom padding while signed out');
  assert.ok(html.includes('html[data-active-tab="companion"] body #app-footer-meta{margin-top:0!important;padding-top:5px!important}'), 'Attribution footer starts close to the Menu 18 frame');
  assert.ok(html.includes('html[data-active-tab="companion"] body #app-footer-meta .bvt-footer-credit-line-v2{margin:0!important}'), 'Attribution line has no extra top or bottom margin');
});

test('Menu 18 desktop footer follows the iframe without changing the desktop sidebar layout', () => {
  assert.ok(html.includes("const footerMeta=$('app-footer-meta'),appShell=document.querySelector?.('.app-shell'),companionPanel=$('panel-companion')"));
  assert.ok(html.includes("if(panelTab==='companion')companionPanel.appendChild(footerMeta)"), 'Footer moves directly after the Menu 18 content on desktop and mobile');
  assert.ok(html.includes('else if(footerMeta.parentElement===companionPanel)appShell.after(footerMeta)'), 'Footer returns to its normal location when another menu is selected');
  assert.ok(!html.includes('html[data-active-tab="companion"] body .app-shell #main-tabs{position:absolute'), 'Shared desktop navigation positioning is not changed');
});


test('Menu 18 signed-in workspace reports its real content height instead of the fixed iframe height', () => {
  assert.ok(ui.includes('id="menu18-signed-in-content-height-v1"'), 'Signed-in compact-height rules are embedded in Menu 18');
  assert.ok(ui.includes('body.menu18-session-active .layout{min-height:0!important;height:auto!important}'), 'Signed-in layout no longer inherits viewport-sized minimum height');
  assert.ok(ui.includes('body.menu18-session-active main{padding-bottom:12px!important}'), 'Desktop workspace removes oversized bottom padding');
  assert.ok(ui.includes('body.menu18-session-active main{padding-bottom:10px!important}'), 'Mobile workspace keeps only a compact bottom inset');
  assert.ok(ui.includes('body.menu18-session-active .today-nav-bottom{'), 'Mobile navigation becomes part of document flow so it is measured');
  assert.ok(ui.includes('layoutBottom=(layout?.getBoundingClientRect().bottom||0)+window.scrollY'), 'Iframe height is measured from the actual signed-in workspace bottom');
  assert.ok(ui.includes('navBottom=(bottomNav?.getBoundingClientRect().bottom||0)+window.scrollY'), 'Measured height includes the bottom navigation');
  assert.ok(ui.includes('new ResizeObserver(()=>{\n  if(!$("app-shell").hidden)notifyParentFrameSize(true);'), 'Workspace resizes are reported when its content changes');
  assert.ok(ui.includes('document.body.classList.toggle("menu18-session-active",loggedIn)'), 'Compact workspace rules apply only after sign-in');
  assert.ok(html.includes('const maxHeight=data.loggedIn?6000:650'), 'Parent iframe accepts the measured signed-in height rather than restoring 1,100/1,450px defaults');
  assert.ok(html.includes("frame.style.height=Math.max(300,Math.min(maxHeight,Math.ceil(height)))+'px'"), 'Parent applies the measured height with safe bounds');
});
test('Menu 18 document endpoints expose only the authenticated user records tagged menu18', () => {
  assert.ok(documentHub.includes('concat(["menu18"])'), 'uploads must be force-tagged as Menu 18 documents');
  assert.equal(documentHub.split('contains("tags", ["menu18"])').length - 1, 5, 'list/read/range/download/delete must all be scoped to Menu 18');
  assert.ok(listDocuments.includes('.contains("tags", ["menu18"])'), 'document listing must not leak other menu documents into Menu 18');
  assert.ok(saveOcr.includes('.contains("tags", ["menu18"])'), 'OCR text can only be saved to a Menu 18 document');
});

test('Menu 18 uses consistent SVG icons and responsive touch targets without legacy action glyphs', () => {
  assert.ok(ui.includes('<svg class="menu18-icon-sprite"'), 'A shared, hidden SVG symbol sprite is embedded in Menu 18');
  assert.ok(ui.includes('window.menu18Icon=function(name)'), 'Controls use one shared SVG icon renderer');
  assert.ok(ui.includes('viewBox="0 0 24 24" aria-hidden="true" focusable="false"'), 'Icons are decorative and use a consistent accessible SVG view box');
  for (const name of ['home', 'chat', 'book', 'alert', 'calendar', 'lock', 'upload', 'copy', 'plus', 'trash', 'refresh', 'search', 'close', 'edit', 'volume', 'write']) {
    assert.ok(ui.includes(`id="menu18-icon-${name}"`), `The SVG sprite includes ${name}`);
  }
  assert.ok(ui.includes('min-height:44px!important'), 'Interactive controls have a minimum touch height');
  assert.ok(ui.includes('@media(max-width:850px)'), 'Tablet and phone layout rules are present');
  assert.ok(ui.includes('@media(max-width:560px)'), 'Small phone layout rules are present');
  assert.ok(ui.includes('#chat .chat-workspace{grid-template-columns:minmax(0,1fr)'), 'Chat collapses to one column at narrow widths');
  assert.ok(ui.includes('#ocr-vocab-list{grid-template-columns:minmax(0,1fr)!important}'), 'OCR vocabulary cards fit narrow screens');
  for (const glyph of ['＋', '✦', '☰', '↻', '📷']) {
    assert.ok(!ui.includes(glyph), `Legacy action glyph ${glyph} must not remain in Menu 18`);
  }
});




test('Menu 18 CSS patches stay inside the embedded document and escaped newline markers are not rendered', () => {
  const literalNewlineMarker = String.fromCharCode(92) + 'n';
  const styles = ui.split('<style').slice(1).map((part) => part.split('</style>')[0]);
  assert.ok(styles.length > 0, 'Menu 18 must contain its embedded styles');
  assert.ok(styles.every((css) => !css.includes(literalNewlineMarker)), 'CSS must not contain literal backslash-n markers');
  const outsideScripts = ui.split('<script').map((part, index) => index === 0 ? part : part.slice(part.indexOf('</script>') + 9)).join('');
  assert.ok(!outsideScripts.includes(literalNewlineMarker), 'HTML/CSS text must not expose literal backslash-n markers');
  const htmlEnd = ui.lastIndexOf('</html>');
  assert.equal(ui.indexOf('<style', htmlEnd), -1, 'No CSS patch may be appended after the closing html tag');
  const bodyEnd = ui.lastIndexOf('</body>');
  assert.ok(ui.indexOf('id="bvt-menu18-remove-lower-nav-v1"') < bodyEnd, 'Menu 18 layout CSS must remain inside the document body');
  assert.ok(ui.indexOf('id="menu18-vocabulary-ordinal-left-mobile-fix-v1"') < bodyEnd, 'Mobile vocabulary badge CSS must remain inside the document body');
  assert.equal(ui.split('<style').length - 1, ui.split('</style>').length - 1, 'Embedded document style tags must be balanced');
});


test('Menu 18 chat uses the full available width on desktop, tablet and phone', () => {
  const patchIndex = ui.lastIndexOf('id="menu18-chat-full-width-responsive-v1"');
  assert.ok(patchIndex > 0, 'The responsive full-width chat override must exist at the end of the embedded document');
  const patch = ui.slice(patchIndex, ui.indexOf('</style>', patchIndex));
  assert.ok(patch.includes('#chat .chat-workspace{'), 'The chat workspace receives a dedicated responsive layout');
  assert.ok(patch.includes('grid-template-columns:minmax(0,1fr)!important'), 'The chat uses one flexible column so a hidden history sidebar cannot leave an empty fixed-width grid track');
  assert.ok(patch.includes('#chat .chat-main{') && patch.includes('grid-column:1 / -1!important'), 'The visible conversation card spans the full chat workspace');
  assert.ok(patch.includes('width:100%!important') && patch.includes('max-width:none!important'), 'The conversation card does not retain a narrow fixed or capped width');
  assert.ok(patch.includes('#chat .chatbox{') && patch.includes('max-width:100%!important'), 'The message pane fills the conversation card');
  assert.ok(patch.includes('#chat .chat-compose textarea{flex:1 1 auto!important;width:0!important;min-width:0!important;'), 'The message input can expand without causing horizontal overflow');
  assert.ok(patch.includes('@media(max-width:850px)') && patch.includes('@media(max-width:560px)'), 'Tablet and phone layouts have explicit responsive handling');
  assert.ok(ui.lastIndexOf('id="menu18-chat-full-width-responsive-v1"') > ui.lastIndexOf('#chat .chat-workspace{grid-template-columns:minmax(220px,250px)'), 'The full-width override comes after older desktop two-column rules');
});
