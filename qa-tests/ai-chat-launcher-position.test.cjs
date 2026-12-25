'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const widget = fs.readFileSync(path.join(root, 'bvt-ai-chat-widget.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('AI chat launcher is anchored to the bottom-right corner on every viewport', () => {
  assert.ok(
    widget.includes('.launcher-wrap{position:fixed!important;left:auto!important;right:max(16px,env(safe-area-inset-right))!important;bottom:max(18px,env(safe-area-inset-bottom))!important;'),
    'desktop launcher wrapper must sit on the right edge'
  );
  assert.ok(
    widget.includes('@media(max-width:520px){.launcher-wrap{left:auto!important;right:max(14px,env(safe-area-inset-right))!important;bottom:max(16px,env(safe-area-inset-bottom))!important;'),
    'mobile launcher wrapper must keep the right edge and safe-area padding'
  );
  assert.ok(
    widget.includes('.launcher{left:auto;right:max(12px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:54px;height:54px}'),
    'mobile launcher fallback rule must not pull the button back to the left'
  );
  assert.doesNotMatch(widget, /\.launcher-wrap\{[^}]*right:auto/, 'no launcher wrapper rule may reset the right edge');
  assert.doesNotMatch(widget, /\.launcher-wrap\{[^}]*left:max\(/, 'no launcher wrapper rule may anchor to the left');
});

test('AI chat panel opens anchored right without leaving the viewport', () => {
  assert.ok(widget.includes('.panel{position:fixed;right:max(18px,env(safe-area-inset-right));'));
  assert.ok(widget.includes('width:min(390px,calc(100vw - 28px))'));
  assert.ok(widget.includes('@media(max-width:520px){.panel{right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:calc(100vw - 16px);'));
  assert.doesNotMatch(widget, /\.panel\{[^}]*left:\d/, 'panel must not be left anchored');
});

test('Minimize control and restored launcher stay inside the right anchored wrapper', () => {
  assert.ok(widget.includes('.launcher-minimize{position:absolute!important;right:-10px!important;top:-10px!important;'));
  assert.ok(widget.includes('.launcher-wrap.is-minimized{width:43px!important;height:43px!important;aspect-ratio:1!important}'));
  assert.ok(widget.includes('.launcher.is-minimized{display:grid!important;'));
  assert.match(widget, /setMinimized\(/);
});

test('AI chat behaviour and public API are untouched by the repositioning', () => {
  assert.ok(widget.includes('attachShadow({ mode: \'open\' })'));
  assert.ok(widget.includes('BVT_AI_CHAT_CONFIG'));
  assert.ok(widget.includes('BVTAiChat = {'));
  assert.match(widget, /ask\s*[:(]/);
  assert.ok(widget.includes("endpoint: 'https://bvt-ai-tutor.buivanthanh227.workers.dev'"));
  assert.ok(widget.includes('class="composer"'));
  assert.ok(widget.includes('class="attach-btn files"'));
  assert.ok(widget.includes('history'));
});

test('index.html loads the refreshed chat widget and Menu 18 runtime', () => {
  assert.ok(html.includes('<script id="bvt-ai-chat-widget-runtime" src="./bvt-ai-chat-widget.js?v=ai-chat-v17-20261220-remediation-a" defer></script>'));
  assert.ok(html.includes('<script id="bvt-menu18-hsk-course-runtime" src="./menu18-hsk-course.js?v=menu18-hsk-course-20261225-recall-meaning-priority-a" defer></script>'));
});
