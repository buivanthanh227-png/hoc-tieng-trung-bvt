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

test('Menu 18 uses Menu 2 dictionary output and offers copy plus add-to-learning-library actions', () => {
  assert.ok(html.includes('window.BVTMenu18OCR='), 'Parent page must expose the existing Menu 2 OCR dictionary tokenizer');
  assert.ok(html.includes('window.BVTSavePersonalStudyText='), 'Personal learning library must expose a save method to the same-origin iframe');
  assert.ok(ui.includes('window.parent.BVTMenu18OCR'), 'Menu 18 must call the parent Menu 2 dictionary');
  assert.ok(ui.includes('window.parent.BVTSavePersonalStudyText'), 'Menu 18 add-to-library action must call the personal library');
  assert.ok(ui.includes('max-height:190px'), 'Document list must be bounded on mobile');
  assert.ok(ui.includes('ocr-vocab-list'), 'Recognized words must render as vocabulary cards');
});
