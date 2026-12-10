'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const embeddedMatch = html.match(/<script id="companion-embedded" type="text\/plain">([^<]+)<\/script>/);
assert.ok(embeddedMatch, 'Menu 18 embedded app must exist');
const ui = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');
const migration = fs.readFileSync(path.join(root, 'supabase/migrations/20261209120000_menu18_saved_vocabulary.sql'), 'utf8');

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.ok(start >= 0, `marker missing: ${startMarker}`);
  const end = source.indexOf(endMarker, start);
  assert.ok(end > start, `end marker missing: ${endMarker}`);
  return source.slice(start, end);
}

test('Menu 18 vocabulary bank uses its own Supabase table, not the personal library', () => {
  assert.ok(ui.includes('const MENU18_VOCAB_TABLE="menu18_saved_vocabulary";'), 'dedicated table name must be defined');
  assert.ok(ui.includes('supabase.from(MENU18_VOCAB_TABLE)'), 'vocabulary reads and writes must go through the dedicated table');
  assert.ok(ui.includes('user_id:userId'), 'inserted rows must carry the owner id');
  assert.ok(ui.includes('error.code==="23505"'), 'duplicate words must be reported, not silently stored twice');
  assert.ok(!ui.includes('BVTListMenu18Vocabulary'), 'Menu 18 must not read vocabulary from the personal library bridge');
  assert.ok(!ui.includes('BVTDeleteMenu18Vocabulary'), 'Menu 18 must not delete vocabulary through the personal library bridge');
});

test('Dictionary add and manual add never write to the personal library', () => {
  const dictionaryScript = between(ui, '<script id="menu18-dictionary-add-search-script">', '</script>');
  assert.ok(!dictionaryScript.includes('BVTSavePersonalStudyText'), 'Menu 1 dictionary add must not call the personal library');
  assert.ok(dictionaryScript.includes('BVTMenu18Vocabulary'), 'Menu 1 dictionary add must use the Menu 18 vocabulary API');
  assert.ok(dictionaryScript.includes('window.parent.BVTSearchMenu18Dictionary'), 'search must still use the Menu 1 dictionary source');
  const manualAdd = between(ui, 'const submit=$("saved-vocabulary-add-submit");', 'saved-vocabulary-add-form").reset();');
  assert.ok(!manualAdd.includes('BVTSavePersonalStudyText'), 'manual add must not call the personal library');
  assert.ok(manualAdd.includes('addMenu18Vocabulary({word,pinyin,meaning})'), 'manual add must use the Menu 18 vocabulary API');
});

test('OCR-selected vocabulary is saved only to the private Menu 18 vocabulary table', () => {
  const saveHelper = between(ui, 'async function saveVocabularyToLibrary(items,buttons=[]) {', 'function renderOcrVocabulary(words) {');
  assert.ok(saveHelper.includes('listMenu18Vocabulary()'), 'OCR save must check the existing Menu 18 vocabulary bank');
  assert.ok(saveHelper.includes('await addMenu18Vocabulary(item)'), 'each selected OCR item must be inserted into Menu 18');
  assert.ok(saveHelper.includes('loadSavedVocabulary()'), 'the Menu 18 list must refresh after saving');
  assert.ok(!saveHelper.includes('BVTSavePersonalStudyText'), 'OCR save must never call the Menu 13 personal library');
  assert.ok(!ui.includes('window.parent.BVTSavePersonalStudyText'), 'the Menu 18 iframe must not send learner data to another menu');
  assert.ok(ui.includes('kho từ vựng riêng Menu 18'), 'success feedback must name the correct destination');
  assert.ok(ui.includes('filter(item=>item.checked&&!item.saved)'), 'only selected, not-yet-saved items are submitted');
});

test('Vocabulary list is reset and reloaded for each account session', () => {
  assert.ok(ui.includes('Promise.resolve().then(loadSavedVocabulary);'), 'login and logout must reload the vocabulary list');
  assert.ok(ui.includes('Đăng nhập để xem kho từ vựng Menu 18.'), 'signed-out state must not show another account data');
  assert.ok(ui.includes('if(ticket!==menu18VocabTicket)return;'), 'stale responses from a previous account must be ignored');
  assert.ok(ui.includes('.eq("user_id",userId)'), 'bulk delete must be scoped to the current account');
});

test('Menu 18 vocabulary migration isolates rows per user with RLS and least privilege', () => {
  assert.match(migration, /create table if not exists public\.menu18_saved_vocabulary/);
  assert.match(migration, /user_id\s+uuid not null default auth\.uid\(\)/);
  assert.match(migration, /unique \(user_id, hanzi\)/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /for select to authenticated\s+using \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /for insert to authenticated\s+with check \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /for delete to authenticated\s+using \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /revoke all on public\.menu18_saved_vocabulary from anon;/);
  assert.match(migration, /revoke all on public\.menu18_saved_vocabulary from authenticated;/);
  assert.match(migration, /grant select, insert, delete on public\.menu18_saved_vocabulary to authenticated;/);
  assert.ok(!/for update/i.test(migration), 'no update policy should be defined');
  assert.ok(!/service_role|SUPABASE_SECRET/i.test(migration), 'migration must not embed server secrets');
});

test('Desktop sidebar is hidden and the top navigation stays', () => {
  assert.match(ui, /@media\(min-width:851px\)\{\s*#app-shell\.layout\{display:block!important;grid-template-columns:minmax\(0,1fr\)!important;max-width:1380px!important\}/, 'desktop layout must have no side column');
  assert.ok(ui.includes('#app-shell>.side{display:none!important}'), 'desktop sidebar must be hidden');
  assert.match(ui, /@media\(max-width:850px\)\{\s*\.layout\{min-height:0\}/, 'mobile rules remain in place');
  assert.ok(ui.includes('<nav class="today-nav-top" aria-label="Điều hướng Menu 18 phía trên">'), 'top horizontal navigation must remain');
});

test('Embedded Menu 18 UI is valid UTF-8 and keeps the number badge and name', () => {
  assert.ok(!ui.includes('\uFFFD'), 'no replacement characters after decoding');
  assert.ok(ui.includes('<span class="menu18-number" aria-label="Menu 18">18</span><span>AI BOT, BẠN HỌC ĐỒNG HÀNH</span>'));
});

test('Dictionary search panel has one toggle handler and preserves focus behavior', () => {
  const dictionaryScript = between(ui, '<script id="menu18-dictionary-add-search-script">', '</script>');
  const moduleToggleHandlers = ui.match(/\$\("saved-vocabulary-add-toggle"\)\?\.addEventListener\("click"/g) || [];
  const dictionaryToggleHandlers = dictionaryScript.match(/toggle\.addEventListener\('click'/g) || [];
  assert.equal(moduleToggleHandlers.length, 0, 'the module must not register a second toggle handler');
  assert.equal(dictionaryToggleHandlers.length, 1, 'the dictionary IIFE must own the single toggle handler');
  assert.ok(dictionaryScript.includes('input.focus()'), 'opening the panel must focus the dictionary query field');
});

test('Dictionary search panel hidden state is not overridden by its layout rule', () => {
  assert.ok(ui.includes('#saved-vocabulary-add-form:not([hidden]){display:flex!important;'), 'the flex layout applies only while the panel is visible');
  assert.ok(!ui.includes('#saved-vocabulary-add-form{display:flex!important;'), 'no ID selector may force the hidden panel to display');
  assert.ok(ui.includes('.saved-vocabulary-add-form[hidden]{display:none}'), 'the hidden form state must remain defined');
});


test('Menu 18 saved vocabulary keeps working audio and handwriting actions through the parent bridge', () => {
  assert.ok(ui.includes('data-saved-vocab-action="speak"'), 'each saved word must render a pronunciation action');
  assert.ok(ui.includes('data-saved-vocab-action="write"'), 'each saved word must render a handwriting action');
  const actionHandler = between(ui, '$("saved-vocabulary-list")?.addEventListener("click",async event=>{', '$("saved-vocabulary-pagination")?.addEventListener("click"');
  assert.ok(actionHandler.includes('window.parent&&window.parent.BVTMenu18PracticeHanzi'), 'saved vocabulary actions must call the parent practice bridge');
  assert.ok(actionHandler.includes('bridge({action,word,pinyin:button.dataset.pinyin||"",meaning:button.dataset.meaning||""})'), 'the selected word and its learning details must be passed to the bridge');
  assert.ok(html.includes('window.BVTMenu18PracticeHanzi=function'), 'the main app must expose the Menu 18 practice bridge');
  assert.ok(html.includes("if(action==='speak'){speak(hanzi);return true;}"), 'pronunciation must use the main app Chinese speech queue');
  assert.ok(html.includes("if(action==='write'){setTimeout(()=>openStrokeModal(row,"), 'handwriting must open the existing stroke-practice modal');
  assert.ok(html.includes('function speak(text,button=null,onFinished=null)'), 'the Chinese pronunciation function must remain available');
  assert.ok(html.includes('function openStrokeModal(row,preferredChar='), 'the HanziWriter modal must remain available');
});

test('Menu 18 vocabulary copy buttons are compact and chat uses the unified violet interface', () => {
  assert.ok(ui.includes('<style id="menu18-vocabulary-chat-ux-v1">'), 'the final targeted UI refinement must be present');
  assert.ok(ui.includes('#knowledge .saved-vocabulary-copy{flex:0 0 34px!important;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;'), 'copy controls are smaller than the global 44px action controls');
  assert.ok(ui.includes('#knowledge .saved-vocabulary-copy{flex:0 0 30px!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;'), 'phone copy controls are reduced further');
  assert.ok(ui.includes('body[data-active-page="chat"]{--active-feature:#6D28D9;--active-dark:#5B21B6;'), 'chat category uses the Menu 18 violet brand palette');
  assert.ok(ui.includes('#chat .chat-history-panel{background:#F7F5FC!important;'), 'chat history has a neutral violet-tinted surface');
  assert.ok(ui.includes('#chat .chat-message.user{margin-left:auto!important;background:#EDE9FE!important;'), 'learner messages have a distinct but harmonious violet surface');
  assert.ok(ui.includes('@media(max-width:850px){\n #chat .chat-workspace{grid-template-columns:minmax(0,1fr)!important}'), 'chat layout adapts to phone and tablet widths');
});
