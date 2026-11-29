'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const widgetSource = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-widget.js'), 'utf8');
const workerSource = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-worker.js'), 'utf8');

function loadWidgetCore() {
  let api;
  const sandbox = {};
  sandbox.globalThis = sandbox;
  sandbox.__BVT_AI_TEST_HOOK__ = value => { api = value; };
  vm.runInNewContext(widgetSource, sandbox, { filename: 'bvt-ai-chat-widget.js' });
  assert.ok(api, 'widget test hook should be registered');
  return api;
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}
function okResponse(answer) {
  return { ok: true, status: 200, json: async () => ({ answer }) };
}
function errorResponse(status, message) {
  return { ok: false, status, json: async () => ({ error: { message } }) };
}

test('Widget chỉ lấy cặp liền kề user(state=ok) → model', () => {
  const api = loadWidgetCore();
  const input = [
    { role: 'user', text: 'pending', state: 'pending' },
    { role: 'model', text: 'không ghép' },
    { role: 'user', text: 'failed', state: 'failed' },
    { role: 'error', text: 'lỗi' },
    { role: 'user', text: 'đúng', state: 'ok' },
    { role: 'model', text: 'đáp đúng' },
    { role: 'user', text: 'mồ côi', state: 'ok' },
    { role: 'invalid', text: 'ranh giới' },
    { role: 'model', text: 'không ghép xuyên ranh giới' }
  ];
  assert.deepEqual(clone(api.completedPairs(input)), [
    { role: 'user', text: 'đúng' }, { role: 'model', text: 'đáp đúng' }
  ]);
  assert.deepEqual(clone(api.buildApiHistory(input)), [
    { role: 'user', text: 'đúng' }, { role: 'model', text: 'đáp đúng' }
  ]);
});

test('localStorage cũ không ghép user và model qua một phần tử hỏng', () => {
  const api = loadWidgetCore();
  const restored = api.fromStored([
    { role: 'user', text: 'Câu A' },
    { role: 'invalid', text: 'dữ liệu hỏng' },
    { role: 'model', text: 'Đáp A' },
    { role: 'user', text: 'Câu B' },
    { role: 'model', text: 'Đáp B' }
  ], 30);
  assert.deepEqual(clone(restored), [
    { role: 'user', text: 'Câu B', state: 'ok' },
    { role: 'model', text: 'Đáp B', state: 'ok' }
  ]);
});

test('Câu hỏi thất bại và lỗi vẫn hiển thị sau reload nhưng không vào payload Gemini', async () => {
  const api = loadWidgetCore();
  const storage = memoryStorage();
  const sent = [];
  const replies = [errorResponse(429, 'Quá giới hạn'), okResponse('Đáp án B'), okResponse('Đáp án C')];
  const makeConversation = () => api.createConversation({
    endpoint: 'https://worker.test/',
    storage,
    fetchImpl: async (_url, init) => { sent.push(JSON.parse(init.body)); return replies.shift(); },
    AbortCtor: AbortController,
    timeoutMs: 2000
  });
  const first = makeConversation();
  assert.equal(await first.send('Câu A thất bại'), false);
  const stored = JSON.parse(storage.getItem('bvt-ai-tutor-history-v1'));
  assert.equal(stored[0].state, 'failed');
  assert.equal(stored[1].role, 'error');

  const reloaded = makeConversation();
  const shown = clone(reloaded.getEntries());
  assert.equal(shown[0].text, 'Câu A thất bại');
  assert.equal(shown[0].state, 'failed');
  assert.equal(shown[1].role, 'error');
  assert.deepEqual(clone(reloaded.apiHistory()), []);

  assert.equal(await reloaded.send('Câu B thành công'), true);
  assert.deepEqual(sent[1].history, []);
  assert.equal(await reloaded.send('Câu C tiếp theo'), true);
  assert.deepEqual(sent[2].history, [
    { role: 'user', text: 'Câu B thành công' },
    { role: 'model', text: 'Đáp án B' }
  ]);
  assert.equal(reloaded.getEntries()[0].text, 'Câu A thất bại');
});

test('request pending khi reload được chuyển thành thất bại có thông báo', () => {
  const api = loadWidgetCore();
  const restored = api.fromStored([{ role: 'user', text: 'đang chờ', state: 'pending' }], 30);
  assert.deepEqual(clone(restored), [
    { role: 'user', text: 'đang chờ', state: 'failed' },
    { role: 'error', text: 'Lượt hỏi trước chưa hoàn tất. Bạn có thể gửi lại câu hỏi.' }
  ]);
});

test('response đến muộn sau khi Xóa không khôi phục giao diện hoặc localStorage', async () => {
  const api = loadWidgetCore();
  const storage = memoryStorage();
  let resolveRequest;
  const conversation = api.createConversation({
    endpoint: 'https://worker.test/',
    storage,
    fetchImpl: () => new Promise(resolve => { resolveRequest = resolve; }),
    AbortCtor: AbortController,
    timeoutMs: 2000
  });
  const oldRequest = conversation.send('Câu hỏi cũ');
  assert.equal(conversation.isBusy(), true);
  conversation.clear();
  assert.equal(conversation.isBusy(), false);
  assert.equal(storage.getItem('bvt-ai-tutor-history-v1'), null);
  resolveRequest(okResponse('Câu trả lời đến muộn'));
  assert.equal(await oldRequest, false);
  assert.deepEqual(clone(conversation.getEntries()), []);
  assert.equal(storage.getItem('bvt-ai-tutor-history-v1'), null);
});

let workerPromise;
async function loadWorker() {
  if (!workerPromise) {
    const encoded = Buffer.from(workerSource, 'utf8').toString('base64');
    workerPromise = import('data:text/javascript;base64,' + encoded).then(module => module.default);
  }
  return workerPromise;
}
async function invokeWorker(worker, payload) {
  let captured;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    captured = JSON.parse(init.body);
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Câu trả lời thử nghiệm' }] } }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const request = new Request('https://worker.test/', {
      method: 'POST',
      headers: { Origin: 'https://buivanthanh227-png.github.io', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const response = await worker.fetch(request, {
      GEMINI_API_KEY: 'TEST-ONLY-NOT-A-SECRET',
      CHAT_RATE_LIMITER: { limit: async () => ({ success: true }) }
    });
    assert.equal(response.status, 200);
    return captured;
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test('Worker không ghép cặp qua phần tử sai định dạng', async () => {
  const worker = await loadWorker();
  const sent = await invokeWorker(worker, {
    message: 'Câu hỏi hiện tại',
    history: [
      { role: 'user', text: 'Câu A' },
      { role: 'invalid', text: 'phần tử hỏng' },
      { role: 'model', text: 'Đáp A' }
    ]
  });
  assert.deepEqual(sent.contents.map(item => item.role), ['user']);
  assert.match(sent.contents[0].parts[0].text, /Câu hỏi hiện tại$/);
});

test('Worker giữ cặp user mới nhất khi nhận hai user liên tiếp', async () => {
  const worker = await loadWorker();
  const sent = await invokeWorker(worker, {
    message: 'Câu C',
    history: [
      { role: 'user', text: 'Câu A thất bại' },
      { role: 'user', text: 'Câu B' },
      { role: 'model', text: 'Đáp B' }
    ]
  });
  assert.deepEqual(sent.contents.map(item => item.role), ['user', 'model', 'user']);
  assert.match(sent.contents[0].parts[0].text, /Câu B$/);
  assert.match(sent.contents[1].parts[0].text, /Đáp B$/);
  assert.match(sent.contents[2].parts[0].text, /Câu C$/);
});

test('Worker giữ cặp gần nhất khi vượt ngân sách lịch sử', async () => {
  const worker = await loadWorker();
  const repeat = char => char.repeat(800);
  const sent = await invokeWorker(worker, {
    message: 'Câu hiện tại',
    history: [
      { role: 'user', text: repeat('A') }, { role: 'model', text: repeat('a') },
      { role: 'user', text: repeat('B') }, { role: 'model', text: repeat('b') },
      { role: 'user', text: repeat('C') }, { role: 'model', text: repeat('c') }
    ]
  });
  assert.deepEqual(sent.contents.map(item => item.role), ['user', 'model', 'user', 'model', 'user']);
  assert.match(sent.contents[0].parts[0].text, /^B/);
  assert.match(sent.contents[2].parts[0].text, /^C/);
});
