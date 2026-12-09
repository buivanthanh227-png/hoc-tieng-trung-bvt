'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const embeddedMatch = html.match(/<script id="companion-embedded" type="text\\/plain">([\\s\\S]*?)<\\/script>/);
assert.ok(embeddedMatch, 'Menu 18 must remain embedded in the main index.html');
const ui = Buffer.from(embeddedMatch[1].trim(), 'base64').toString('utf8');
const moduleMatch = ui.match(/<script type="module">([\\s\\S]*?)<\\/script>/);
assert.ok(moduleMatch, 'Menu 18 authenticated Supabase module must exist');
const moduleCode = moduleMatch[1].replace(/^\\s*import\\s+[\\s\\S]*?;\\s*/, '');
const worker = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-worker.js'), 'utf8');
const wrangler = fs.readFileSync(path.join(ROOT, 'wrangler.toml'), 'utf8');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

test('Menu 18 authenticated chat module parses and exposes persistent conversation controls', () => {
  assert.doesNotThrow(() => new AsyncFunction(moduleCode));
  for (const marker of [
    'id="chat-new-button"', 'id="chat-conversation-list"', 'id="chat-search"',
    'id="chat-compose-form"', 'id="chat-status"', 'id="question"',
    'async function loadChatConversations', 'async function createChatConversation',
    'async function openChatConversation', 'async function renameChatConversation',
    'async function deleteChatConversation', 'async function sendMenu18ChatMessage',
    'menu18_conversations', 'menu18_messages', 'CHAT_WORKER_ENDPOINT'
  ]) assert.ok(ui.includes(marker), 'Missing Menu 18 chat behavior: ' + marker);
  assert.ok(ui.includes('Authorization":"Bearer "+session.access_token'));
  assert.ok(!ui.includes('GEMINI_API_KEY') && !ui.includes('service_role'));
});

test('Menu 18 chat is responsive and preserves the separate guest chatbot', () => {
  assert.match(ui, /@media\\(max-width:850px\\).*#chat \\.chat-workspace/s);
  assert.match(ui, /max-height:52vh/);
  assert.match(worker, /if \\(accessToken\\)/);
  assert.match(worker, /let historyForModel = Array\\.isArray\\(body\\.history\\)/);
  assert.match(worker, /const needsNewsFeed = !authenticated/);
  assert.match(worker, /bvt-ai-tutor\\.buivanthanh227\\.workers\\.dev/);
});

test('Cloudflare Worker verifies Supabase JWT and persists assistant replies under owner RLS', () => {
  assert.doesNotThrow(() => new Function(worker.replace('export default {', 'const __worker = {')));
  for (const marker of [
    '/auth/v1/user', 'Authorization', 'verifySupabaseUser',
    'loadAuthenticatedHistory', 'menu18_conversations', 'menu18_messages',
    'persistAssistantMessage', 'status=eq.complete', 'authenticated.user.id',
    'Access-Control-Allow-Headers"] = "Content-Type, Authorization"'
  ]) assert.ok(worker.includes(marker), 'Worker must include ' + marker);
  assert.match(worker, /systemInstruction: \\{ parts: \\[\\{ text: authenticated \\?/);
  assert.match(worker, /!authenticated && shouldUseVietnamNewsFeed/);
  assert.doesNotMatch(worker, /GEMINI_API_KEY\\s*[:=]\\s*["'][^"']+["']/);
  assert.match(wrangler, /SUPABASE_URL = "https:\\/\\/xijhdqsfgatzbgimxjuo\\.supabase\\.co"/);
  assert.match(wrangler, /SUPABASE_PUBLISHABLE_KEY = "sb_publishable_/);
  assert.doesNotMatch(wrangler, /service_role|SUPABASE_SECRET_KEY/i);
});
