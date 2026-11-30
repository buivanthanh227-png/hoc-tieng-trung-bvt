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
  sandbox.setTimeout = setTimeout;
  sandbox.clearTimeout = clearTimeout;
  sandbox.__BVT_AI_TEST_MODE__ = true;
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
    { role: 'model', text: 'Đáp B' }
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

test('Widget gửi ảnh kèm câu hỏi nhưng chỉ lưu tên tệp, không lưu dữ liệu nhị phân', async () => {
  const api = loadWidgetCore();
  const storage = memoryStorage();
  let sent;
  const conversation = api.createConversation({
    endpoint: 'https://worker.test/',
    storage,
    fetchImpl: async (_url, init) => { sent = JSON.parse(init.body); return okResponse('Tôi đã xem ảnh.'); },
    AbortCtor: AbortController,
    timeoutMs: 2000
  });
  assert.equal(await conversation.send('Đọc chữ trong ảnh này', [
    { name: 'bai-tap.png', mimeType: 'image/png', size: 3, data: 'QUJD' }
  ]), true);
  assert.equal(sent.attachments.length, 1);
  assert.equal(sent.attachments[0].data, 'QUJD');
  const saved = JSON.parse(storage.getItem('bvt-ai-tutor-history-v1'));
  assert.equal(saved[0].attachments[0].name, 'bai-tap.png');
  assert.equal(Object.hasOwn(saved[0].attachments[0], 'data'), false);
  assert.equal(conversation.getEntries()[0].attachments[0].mimeType, 'image/png');
});

test('Widget cho phép gửi chỉ có tệp đính kèm, không bắt buộc nhập chữ', async () => {
  const api = loadWidgetCore();
  let sent;
  const conversation = api.createConversation({
    endpoint: 'https://worker.test/',
    fetchImpl: async (_url, init) => { sent = JSON.parse(init.body); return okResponse('Tôi đã xem tài liệu.'); },
    AbortCtor: AbortController,
    timeoutMs: 2000
  });
  assert.equal(await conversation.send('', [
    { name: 'tai-lieu.pdf', mimeType: 'application/pdf', size: 3, data: 'JVBERw==' }
  ]), true);
  assert.equal(sent.message, '');
  assert.equal(sent.attachments[0].mimeType, 'application/pdf');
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


async function invokeWorkerWithSequence(worker, payload, upstreamResponses) {
  const captured = [];
  const logs = [];
  const originalFetch = globalThis.fetch;
  const originalLog = console.log;
  globalThis.fetch = async (_url, init) => {
    captured.push(JSON.parse(init.body));
    const next = upstreamResponses.shift();
    return new Response(JSON.stringify(next.body), {
      status: next.status,
      headers: { 'Content-Type': 'application/json' }
    });
  };
  console.log = (...args) => logs.push(args.join(' '));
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
    return { status: response.status, body: await response.json(), captured, logs: logs.join('\n') };
  } finally {
    globalThis.fetch = originalFetch;
    console.log = originalLog;
  }
}

test('Worker gửi ảnh và PDF vào Gemini bằng inline_data, kèm nội dung TXT dưới dạng text', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, {
    message: 'Hãy giải thích nội dung này.',
    attachments: [
      { name: 'bai-tap.png', mimeType: 'image/png', data: 'QUJD' },
      { name: 'de-bai.pdf', mimeType: 'application/pdf', data: 'JVBERw==' },
      { name: 'ghi-chu.txt', mimeType: 'text/plain', text: '你好 nghĩa là xin chào.' }
    ]
  }, [
    { status: 200, body: { candidates: [{ content: { parts: [{ text: 'Đã đọc tệp.' }] } }] } }
  ]);
  assert.equal(result.status, 200);
  const parts = result.captured[0].contents[0].parts;
  assert.match(parts[0].text, /Hãy giải thích nội dung này/);
  assert.deepEqual(parts[1].inline_data, { mime_type: 'image/png', data: 'QUJD' });
  assert.deepEqual(parts[2].inline_data, { mime_type: 'application/pdf', data: 'JVBERw==' });
  assert.match(parts[3].text, /你好 nghĩa là xin chào/);
  assert.match(result.logs, /"attachmentsCount":3/);
});

test('Worker hỗ trợ lượt gửi chỉ có ảnh, không yêu cầu câu hỏi chữ', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, {
    message: '',
    attachments: [{ name: 'anh.jpg', mimeType: 'image/jpeg', data: 'QUJD' }]
  }, [
    { status: 200, body: { candidates: [{ content: { parts: [{ text: 'Tôi thấy một bức ảnh.' }] } }] } }
  ]);
  assert.equal(result.status, 200);
  assert.match(result.captured[0].contents[0].parts[0].text, /phân tích nội dung tệp đính kèm/);
  assert.equal(result.captured[0].contents[0].parts[1].inline_data.mime_type, 'image/jpeg');
});

test('Worker từ chối định dạng không hỗ trợ và base64 sai trước khi gọi Gemini', async () => {
  const worker = await loadWorker();
  const unsupported = await invokeWorkerWithSequence(worker, {
    message: 'Đọc giúp tôi',
    attachments: [{ name: 'bang.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', data: 'QUJD' }]
  }, []);
  assert.equal(unsupported.status, 400);
  assert.match(unsupported.body.error.message, /Định dạng tệp chưa được hỗ trợ/);
  assert.equal(unsupported.captured.length, 0);

  const malformed = await invokeWorkerWithSequence(worker, {
    message: 'Đọc giúp tôi',
    attachments: [{ name: 'anh.png', mimeType: 'image/png', data: 'not-base64!' }]
  }, []);
  assert.equal(malformed.status, 400);
  assert.match(malformed.body.error.message, /Dữ liệu ảnh hoặc PDF không hợp lệ/);
  assert.equal(malformed.captured.length, 0);
});

test('FAILED_PRECONDITION trả về nguyên nhân vị trí thay vì báo sai định dạng câu hỏi', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, {
    message: '你好 nghĩa là gì?'
  }, [
    { status: 400, body: { error: {
      code: 400,
      status: 'FAILED_PRECONDITION',
      message: 'User location is not supported for the API use.'
    } } }
  ]);
  assert.equal(result.status, 502);
  assert.equal(result.body.error.providerMessage, 'User location is not supported for the API use.');
  assert.equal(result.body.error.providerCause, 'location_unsupported');
  assert.match(result.body.error.message, /vị trí mạng/);
  assert.doesNotMatch(result.body.error.message, /định dạng câu hỏi/);
  assert.match(result.logs, /"providerCause":"location_unsupported"/);
  assert.match(result.logs, /User location is not supported/);
});

test('FAILED_PRECONDITION do billing được phân loại riêng và che API key khỏi phản hồi/log', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, {
    message: '你好'
  }, [
    { status: 400, body: { error: {
      code: 400,
      status: 'FAILED_PRECONDITION',
      message: 'Billing is disabled for this project. API key: AIza123456789012345678901234567890'
    } } }
  ]);
  assert.equal(result.body.error.providerCause, 'billing_or_payment');
  assert.match(result.body.error.message, /Billing/);
  assert.match(result.body.error.providerMessage, /\[đã ẩn\]/);
  assert.doesNotMatch(result.body.error.message, /AIza123456789012345678901234567890/);
  assert.doesNotMatch(result.logs, /AIza123456789012345678901234567890/);
});

test('Worker giữ retry 400 một lần và log metadata không chứa nội dung hội thoại', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, {
    message: 'Câu hỏi mới bí mật',
    history: [
      { role: 'user', text: 'Câu cũ bí mật' },
      { role: 'model', text: 'Đáp cũ bí mật' }
    ]
  }, [
    { status: 400, body: { error: {
      code: 400,
      status: 'INVALID_ARGUMENT',
      message: 'Invalid value at contents[1].parts[0].text'
    } } },
    { status: 200, body: { candidates: [{ content: { parts: [{ text: 'Đáp án retry' }] } }] } }
  ]);

  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 2);
  assert.deepEqual(result.captured[0].contents.map(item => item.role), ['user', 'model', 'user']);
  assert.deepEqual(result.captured[1].contents.map(item => item.role), ['user']);
  assert.match(result.captured[1].contents[0].parts[0].text, /Câu hỏi mới bí mật$/);
  assert.match(result.logs, /"firstStatus":400/);
  assert.match(result.logs, /"retried":true/);
  assert.match(result.logs, /"finalStatus":200/);
  assert.doesNotMatch(result.logs, /Câu hỏi mới bí mật|Câu cũ bí mật|Đáp cũ bí mật|TEST-ONLY-NOT-A-SECRET/);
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


test('Worker dùng RSS báo Việt Nam cho tin tức mà không gọi Google Search grounding', async () => {
  const worker = await loadWorker();
  const calls = [];
  const originalFetch = globalThis.fetch;
  function sampleRss(publisher, domain) {
    const items = Array.from({ length: 6 }, (_, index) =>
      '<item><title>' + publisher + ': Tin thời sự số ' + (index + 1) + '</title><link>https://' + domain + '/tin-' + (index + 1) + '.html</link><description><![CDATA[Tóm tắt tin thời sự hôm nay.]]></description><pubDate>Mon, 30 Nov 2026 09:00:00 +0700</pubDate></item>'
    ).join('');
    return '<?xml version="1.0"?><rss><channel>' + items + '</channel></rss>';
  }
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('/rss/')) {
      const isVn = String(url).includes('vnexpress');
      calls.push({ type: 'rss', url: String(url) });
      return new Response(sampleRss(isVn ? 'VnExpress' : 'Tuổi Trẻ', isVn ? 'vnexpress.net' : 'tuoitre.vn'), { status: 200, headers: { 'Content-Type': 'application/rss+xml' } });
    }
    calls.push({ type: 'gemini', body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Tóm tắt các tin từ nguồn RSS.' }] } }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const request = new Request('https://worker.test/', { method: 'POST', headers: { Origin: 'https://buivanthanh227-png.github.io', 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Hôm nay có những tin tức nổi bật nào ở Việt Nam?' }) });
    const response = await worker.fetch(request, { GEMINI_API_KEY: 'TEST-ONLY-NOT-A-SECRET', CHAT_RATE_LIMITER: { limit: async () => ({ success: true }) } });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(calls.filter(call => call.type === 'rss').length, 2);
    const gemini = calls.find(call => call.type === 'gemini').body;
    assert.equal(Object.hasOwn(gemini, 'tools'), false);
    assert.match(gemini.contents[0].parts[0].text, /NGUỒN TIN RSS VIỆT NAM/);
    assert.match(body.answer, /Nguồn tin RSS đã kiểm tra/);
    assert.ok(body.answer.includes("https://vnexpress.net/tin-1.html"));
    assert.ok(body.answer.includes("https://tuoitre.vn/tin-1.html"));
    assert.equal((body.answer.match(/^\\d+\\. \\[/gm) || []).length, 7, 'danh sách nguồn RSS phải khớp giới hạn 7 tin');
  } finally { globalThis.fetch = originalFetch; }
});


test('Worker phân biệt hết quota với Gemini quá tải tạm thời', async () => {
  const worker = await loadWorker();
  const quota = await invokeWorkerWithSequence(worker, { message: 'Hỏi kiến thức' }, [
    { status: 429, body: { error: {
      code: 429, status: 'RESOURCE_EXHAUSTED',
      message: 'Quota exceeded for requests per day on free tier.'
    } } }
  ]);
  assert.equal(quota.status, 429);
  assert.match(quota.body.error.message, /chạm hạn mức sử dụng API/);
  assert.match(quota.body.error.message, /không có nghĩa là bạn bị tính phí/);
  assert.equal(quota.body.error.providerCause, 'quota_exhausted');

  const overloaded = await invokeWorkerWithSequence(worker, { message: 'Hỏi kiến thức' }, [
    { status: 503, body: { error: {
      code: 503, status: 'UNAVAILABLE', message: 'The model is overloaded. Please try again later.'
    } } }
  ]);
  assert.equal(overloaded.status, 502);
  assert.match(overloaded.body.error.message, /đang quá tải/);
  assert.doesNotMatch(overloaded.body.error.message, /chạm hạn mức/);
  assert.equal(overloaded.body.error.providerCause, 'temporarily_overloaded');
});
