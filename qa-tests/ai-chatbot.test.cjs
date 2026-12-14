'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const widget = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-widget.js'), 'utf8');
const worker = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-worker.js'), 'utf8');
const wrangler = fs.readFileSync(path.join(ROOT, 'wrangler.toml'), 'utf8');

test('BVT AI widget is isolated and does not expose an API key', () => {
  assert.match(widget, /attachShadow\(\{ mode: 'open' \}\)/);
  assert.match(widget, /bvt-ai-tutor-host/);
  assert.match(widget, /BVT_AI_CHAT_CONFIG/);
  assert.doesNotMatch(widget, /GEMINI_API_KEY|AIza[0-9A-Za-z_-]{20,}/);
});
test('BVT AI widget uses a separate endpoint and bounded local history', () => {
  assert.ok(widget.includes("endpoint: 'https://bvt-ai-tutor.buivanthanh227.workers.dev'"));
  assert.doesNotMatch(widget, /https:\/\/bvt-ai-tutor\.workers\.dev/);
  assert.match(widget, /function completedPairs\(entries\)/);
  assert.match(widget, /user\.state !== 'ok'/);
  assert.match(widget, /function buildApiHistory\(entries\)/);
  assert.match(widget, /function fromStored\(raw, max\)/);
  assert.match(widget, /maxStoredMessages: 30/);
  assert.match(widget, /AbortController/);
  assert.match(widget, /Trợ Lý AI Đa Năng/);
  assert.doesNotMatch(widget, /Trợ giảng tiếng Trung BVT|Trợ lý AI BVT|Trợ lý AI đa năng BVT/);
  assert.match(widget, /renderMessageContent/);
  assert.match(widget, /launcher-sub/);
  assert.match(widget, /budget = 2600/);
});
test('Gemini Worker keeps the key server-side and restricts browser origins', () => {
  assert.match(worker, /env\.GEMINI_API_KEY/);
  assert.match(worker, /Access-Control-Allow-Origin/);
  assert.match(worker, /allowedOrigins\(env\)\.includes\(origin\)/);
  assert.match(worker, /CHAT_RATE_LIMITER/);
  assert.doesNotMatch(worker, /AIza[0-9A-Za-z_-]{20,}/);
});
test('Gemini Worker uses the verified model as its safe default and remains configurable', () => {
  assert.match(worker, /DEFAULT_MODEL = "gemini-3\.5-flash-lite"/);
  assert.match(wrangler, /GEMINI_MODEL = "gemini-3\.5-flash-lite"/);
  assert.match(worker, /env\.GEMINI_MODEL \|\| DEFAULT_MODEL/);
});
test('Gemini Worker bounds user input, conversation history and output tokens', () => {
  assert.match(worker, /MAX_MESSAGE_CHARS = 4000/);
  assert.match(worker, /MAX_HISTORY_ITEMS = 6/);
  assert.match(worker, /MAX_OUTPUT_TOKENS = 2048/);
  assert.match(worker, /MAX_CONTINUATION_ATTEMPTS = 1/);
  assert.match(worker, /:generateContent/);
});

test('Gemini Worker retries a 400 response without conversation history', () => {
  assert.match(worker, /upstream\.status === 400 && contents\.length > 1/);
  assert.match(worker, /finalContents = \[contents\[contents\.length - 1\]\]/);
  assert.match(worker, /requestGemini\(finalContents\)/);
});
test('Gemini teaching prompt requires complete, consistent Hanzi and Pinyin examples', () => {
  assert.match(worker, /không để trống một dòng hoặc thiếu chữ Hán/);
  assert.match(worker, /Không trộn tiếng Việt vào bên trong câu chữ Hán/);
});


test('AI chat widget exposes orange branding and per-answer copy/reply actions', () => {
  assert.match(widget, /launcher-title/);
  assert.match(widget, /#ff9a12/);
  assert.match(widget, /Sao chép tin nhắn/);
  assert.match(widget, /Trả lời tin nhắn/);
  assert.match(widget, /replyTarget/);
});

test('AI widget has an external minus button, restores the original banner, and hides in Menu 16.1 fullscreen', () => {
  assert.match(widget, /class="launcher-wrap"/);
  assert.match(widget, /class="launcher-minimize"/);
  assert.match(widget, /aria-label="Thu nhỏ Trợ Lý AI Đa Năng"/);
  assert.match(widget, /class="launcher-robot"/);
  assert.match(widget, /\.launcher\.is-minimized\{display:grid!important/);
  assert.match(widget, /width:43px!important;height:43px!important/);
  assert.doesNotMatch(widget, /const uiStorageKey = CONFIG\.storageKey \+ '-ui-v1'/);
  assert.doesNotMatch(widget, /localStorage\?\.setItem\(uiStorageKey/);
  assert.match(widget, /let minimized = false/);
  assert.match(widget, /if \(minimized\) \{ setMinimized\(false\); return; \}/);
  assert.match(widget, /classList\.toggle\('p16-fullscreen-hidden'/);
  assert.match(widget, /const FullscreenObserver = window\.MutationObserver/);
  assert.match(widget, /new FullscreenObserver\(syncFullscreenVisibility\)/);
  assert.match(widget, /launcherMinimize.addEventListener\('pointerdown'/);
  assert.match(widget, /launcherMinimize.addEventListener\('click'/);
  assert.match(widget, /right:-10px!important;top:-10px!important/);
  assert.match(widget, /width:24px!important;height:24px!important/);
  assert.match(widget, /right:-7px!important;top:-7px!important/);
  assert.match(widget, /width:22px!important;height:22px!important;font-size:15px!important/);
  assert.match(widget, /event.stopImmediatePropagation/);
  assert.match(widget, /setMinimized\(true\); setOpen\(false\)/);
});
