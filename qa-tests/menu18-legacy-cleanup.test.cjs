'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const exists = file => fs.existsSync(path.join(ROOT, file));

const indexHtml = read('index.html');
const workerSource = read('bvt-ai-chat-worker.js');
const wrangler = read('wrangler.toml');
const sw = read('sw.js');
const courseRuntime = read('menu18-hsk-course.js');

test('Menu 18 AI Bot UI, login and document hub are absent from index.html', () => {
  const retired = [
    'data-tab="companion"',
    'id="panel-companion"',
    'id="companion-frame"',
    'id="companion-embedded"',
    'AI BOT, BẠN HỌC ĐỒNG HÀNH',
    'Đăng nhập Menu 18',
    'KHU VỰC CÁ NHÂN',
    'menu18_profiles',
    'menu18_conversations',
    'menu18_messages',
    'menu18_saved_vocabulary',
    'document-hub',
    'list-documents',
    'save-ocr',
    'supabase'
  ];
  for (const marker of retired) {
    assert.ok(!indexHtml.includes(marker), 'retired Menu 18 marker still in index.html: ' + marker);
  }
});

test('legacy Supabase Edge Function source is deleted while migrations stay', () => {
  assert.ok(!exists('supabase/functions'), 'supabase/functions must stay deleted');
  for (const migration of [
    'supabase/migrations/20261209120000_menu18_saved_vocabulary.sql',
    'supabase/migrations/20261209150206_menu18_personal_data_foundation.sql'
  ]) {
    assert.ok(exists(migration), 'historical migration must be kept: ' + migration);
  }
});

test('chat Worker has no authenticated personal-data branch', () => {
  for (const marker of [
    'verifySupabaseUser',
    'loadAuthenticatedHistory',
    'loadAuthenticatedKnowledge',
    'persistAssistantMessage',
    'menu18_profiles',
    'menu18_conversations',
    'menu18_messages',
    'menu18_saved_vocabulary',
    'SUPABASE_URL',
    'Authorization',
    'conversationId'
  ]) {
    assert.ok(!workerSource.includes(marker), 'legacy Worker marker still present: ' + marker);
  }
  assert.match(workerSource, /return json\(\{ answer: finalAnswer \}, 200, corsOrigin\);/);
  assert.match(workerSource, /const needsNewsFeed = shouldUseVietnamNewsFeed\(message, historyForModel\);/);
});

test('wrangler.toml no longer carries Supabase configuration', () => {
  assert.ok(!/SUPABASE_/i.test(wrangler));
  assert.match(wrangler, /name = "bvt-ai-tutor"/);
  assert.match(wrangler, /CHAT_RATE_LIMITER/);
});

test('current Menu 18 HSK course runtime, data and shared hooks remain', () => {
  assert.ok(exists('menu18-hsk-course.js'));
  assert.ok(indexHtml.includes('<script id="bvt-menu18-hsk-course-runtime" src="./menu18-hsk-course.js?'));
  assert.ok(indexHtml.includes('window.__BVTMenu18Speak'));
  assert.ok(indexHtml.includes('window.__BVTMenu18OpenWriting'));
  assert.ok(indexHtml.includes('window.__bvtOpenBasicWriting'));
  assert.ok(sw.includes('./menu18-hsk-course.js?'));
  assert.match(courseRuntime, /GIÁO TRÌNH HSK 3\.0/);
  for (let level = 1; level <= 6; level += 1) {
    const file = 'data/hsk' + level + '-course-lessons.json';
    assert.ok(exists(file), file + ' is missing');
    assert.equal(JSON.parse(read(file)).lessons.length, 15, file + ' must keep 15 lessons');
  }
  assert.equal(JSON.parse(read('data/hsk7-9-course-lessons.json')).lessons.length, 45);
  assert.match(read('data/hsk-3.0-cti-2026-12-05.json'), /"records"|\[/);
});

test('shared AI chat widget is still declared by the app', () => {
  assert.ok(indexHtml.includes('<script id="bvt-ai-chat-widget-runtime" src="./bvt-ai-chat-widget.js?'));
  assert.ok(exists('bvt-ai-chat-widget.js'));
  assert.ok(sw.includes('./bvt-ai-chat-widget.js?'));
});

test('documentation describes Menu 18 as the HSK course and records the removal', () => {
  const brief = read('docs/PROJECT_CONTEXT_MENU18.md');
  const agents = read('AGENTS.md');
  assert.match(brief, /GIÁO TRÌNH HSK 3\.0 \(1 ĐẾN 9\)/);
  assert.match(brief, /Không có đăng nhập, hồ sơ người học, kho tài liệu riêng/);
  assert.match(brief, /2027-01-02/);
  assert.match(brief, /document-hub/);
  assert.match(agents, /V43\.0/);
  assert.match(agents, /Legacy Menu 18 removal \(2027-01-02\)/);
  assert.ok(!agents.includes('V42.10.24'), 'AGENTS.md must not present V42.10.24 as the current release');
});
