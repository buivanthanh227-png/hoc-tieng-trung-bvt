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

test('Menu 18 authentication and private photo document workflow are present and syntactically valid', () => {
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
  ]) {
    assert.ok(ui.includes(marker), 'Menu 18 must include ' + marker);
  }
  assert.ok(!ui.includes('signUp('), 'Public account registration must remain disabled during the one-user pilot');
  assert.ok(!/service_role|SUPABASE_SECRET_KEYS|SUPABASE_SECRET_KEY/i.test(ui), 'No server secret may be embedded in the public frontend');
});

test('Menu 2 bridge can hand OCR text back to the authenticated Menu 18 document review', () => {
  assert.ok(html.includes('id="ocr-send-to-menu18"'), 'Menu 2 must expose the handoff action');
  const bridgeMatch = html.match(/<script id="menu18-ocr-bridge">([\s\S]*?)<\/script>/);
  assert.ok(bridgeMatch, 'Main page must include the Menu 18/Menu 2 bridge');
  assert.doesNotThrow(() => new Function(bridgeMatch[1]), 'Menu 2 bridge JavaScript must parse');
  assert.ok(bridgeMatch[1].includes('event.source!==frame.contentWindow'), 'Bridge must validate the sending iframe');
  assert.ok(bridgeMatch[1].includes('bvt-menu18-ocr-result'), 'Bridge must return recognized text to Menu 18');
});
