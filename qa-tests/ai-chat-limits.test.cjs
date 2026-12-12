'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const workerSource = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-worker.js'), 'utf8');
const widgetSource = fs.readFileSync(path.join(ROOT, 'bvt-ai-chat-widget.js'), 'utf8');
const grammarBrowserSource = fs.readFileSync(path.join(ROOT, 'hsk-grammar-browser.js'), 'utf8');
const hskDictionarySource = fs.readFileSync(path.join(ROOT, 'hsk-dictionary.js'), 'utf8');

let workerPromise;
async function loadWorker() {
  if (!workerPromise) {
    const encoded = Buffer.from(workerSource, 'utf8').toString('base64');
    workerPromise = import('data:text/javascript;base64,' + encoded).then(module => module.default);
  }
  return workerPromise;
}

async function invokeWorkerWithSequence(worker, payload, upstreamResponses) {
  const captured = [];
  const queue = upstreamResponses.slice();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    captured.push(JSON.parse(init.body));
    const next = queue.shift();
    if (!next) throw new Error('unexpected extra upstream call');
    return new Response(JSON.stringify(next.body), {
      status: next.status,
      headers: { 'Content-Type': 'application/json' }
    });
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
    return { status: response.status, body: await response.json(), captured };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

function geminiOk(text, finishReason, extra) {
  return {
    status: 200,
    body: {
      candidates: [Object.assign({
        content: { parts: [{ text }] },
        finishReason: finishReason || 'STOP'
      }, extra || {})]
    }
  };
}

// --- Replicate buildAiPrompt của hsk-grammar-browser.js (dòng 16-109) để đo độ dài thật ---
const CATEGORY_VI = {
  '语素': 'Ngữ tố / hình vị', '前缀': 'Tiền tố', '后缀': 'Hậu tố', '词': 'Từ', '词类': 'Từ loại',
  '名词': 'Danh từ', '动词': 'Động từ', '形容词': 'Tính từ', '代词': 'Đại từ', '数词': 'Số từ',
  '量词': 'Lượng từ', '副词': 'Phó từ', '介词': 'Giới từ', '连词': 'Liên từ', '助词': 'Trợ từ',
  '叹词': 'Thán từ', '词组': 'Cụm từ', '句子': 'Câu', '单句': 'Câu đơn', '复句': 'Câu phức',
  '句类': 'Loại câu', '语序': 'Trật tự từ', '补语': 'Bổ ngữ', '状语': 'Trạng ngữ', '定语': 'Định ngữ',
  '主语': 'Chủ ngữ', '谓语': 'Vị ngữ', '宾语': 'Tân ngữ', '比较': 'So sánh', '存在': 'Tồn tại',
  '被动': 'Bị động', '把字句': 'Câu chữ 把', '被字句': 'Câu chữ 被', '疑问': 'Nghi vấn',
  '否定': 'Phủ định', '时态': 'Thì / thời thái', '语气': 'Ngữ khí', '固定格式': 'Cấu trúc cố định',
  '常用句式': 'Mẫu câu thường dùng'
};
function levelLabel(level) { return String(level) === '7-9' ? 'HSK 7–9' : 'HSK ' + level; }
function categoryKey(record) {
  return [record.category, record.subcategory, record.detail]
    .map((part) => typeof part === 'string' ? part.trim() : '')
    .filter(Boolean).join(' › ');
}
function categoryViHint(record) {
  return [record.category, record.subcategory, record.detail].filter(Boolean)
    .map((part) => CATEGORY_VI[part] || part).join(' · ');
}
function normalizeExamples(record) {
  const zhs = Array.isArray(record.examples) ? record.examples : [];
  const pys = Array.isArray(record.examplesPinyin) ? record.examplesPinyin : [];
  const vis = Array.isArray(record.examplesVi) ? record.examplesVi : [];
  return zhs.map(function (ex, i) {
    if (ex && typeof ex === 'object') {
      return { zh: String(ex.zh || ''), pinyin: String(ex.pinyin || ''), vi: String(ex.vi || '') };
    }
    return { zh: String(ex || ''), pinyin: String(pys[i] || ''), vi: String(vis[i] || '') };
  });
}
function exampleZh(ex) { return typeof ex === 'string' ? ex : String((ex && ex.zh) || ''); }
function examplePinyin(ex) { return typeof ex === 'string' ? '' : String((ex && ex.pinyin) || ''); }
function exampleVi(ex) { return typeof ex === 'string' ? '' : String((ex && ex.vi) || ''); }
function buildGrammarAiPrompt(record) {
  const examples = normalizeExamples(record).slice(0, 5).map((example, index) => (index + 1) + '. ' + exampleZh(example) + (examplePinyin(example) ? ' / ' + examplePinyin(example) : '') + (exampleVi(example) ? ' — ' + exampleVi(example) : '')).join('\n');
  const category = categoryKey(record);
  const sourceGrammar = String(record.grammar || '').trim() || '(để trống trong nguồn CTI)';
  return [
    'Hãy giải thích CÁCH DÙNG mục ngữ pháp HSK này bằng tiếng Việt, phù hợp người mới học.',
    'Không cần dịch lại câu ví dụ nếu đã có phiên âm/nghĩa; tập trung cấu trúc, điều kiện dùng, lưu ý.',
    'Cấp độ: ' + levelLabel(record.level),
    'Mục: ' + (record.grammar || category),
    'Pinyin: ' + (String(record.grammarPinyin || '').trim() || '(không có)'),
    'Nghĩa tiếng Việt: ' + (String(record.grammarVi || '').trim() || '(không có)'),
    'Nội dung ô ngữ pháp gốc: ' + sourceGrammar,
    'Nhóm: ' + category,
    'Gợi ý nhóm (VI): ' + categoryViHint(record),
    'Ví dụ (kèm pinyin/nghĩa nếu có):',
    examples || '(không có ví dụ)'
  ].join('\n');
}
function buildVocabAiPrompt(hanzi, pinyin, meaningVi, hskLevel) {
  return [
    'Hãy giải thích chi tiết cách sử dụng từ vựng tiếng Trung sau:', '',
    '- Chữ Hán: ' + hanzi,
    '- Pinyin: ' + pinyin,
    '- Nghĩa tiếng Việt: ' + meaningVi,
    '- Cấp độ HSK: ' + hskLevel, '',
    'Hãy giải thích cách dùng từ trong thực tế, các ngữ cảnh thường gặp, vị trí và chức năng của từ trong câu, những lỗi người học sơ cấp dễ mắc phải.', '',
    'Đưa ra một số câu ví dụ tiếng Trung kèm Pinyin và bản dịch tiếng Việt. Nếu từ này có từ gần nghĩa hoặc dễ nhầm lẫn, hãy phân biệt rõ cách sử dụng.', '',
    'Giải thích bằng tiếng Việt dễ hiểu, ưu tiên ví dụ phù hợp với cấp độ HSK của người học.'
  ].join('\n');
}
function occurrences(text, needle) { return text.split(needle).length - 1; }

// ---------- Nhóm 1: Giới hạn đầu vào ----------
test('Giới hạn mới: message 4000, output 2048, đúng 1 lần tiếp tục, widget timeout 90000', () => {
  assert.match(workerSource, /MAX_MESSAGE_CHARS = 4000/);
  assert.match(workerSource, /MAX_OUTPUT_TOKENS = 2048/);
  assert.match(workerSource, /MAX_CONTINUATION_ATTEMPTS = 1/);
  assert.match(widgetSource, /timeoutMs: 90000/);
  // Giới hạn bảo vệ request và tệp đính kèm giữ nguyên
  assert.match(workerSource, /MAX_REQUEST_CHARS = 12 \* 1024 \* 1024/);
  assert.match(workerSource, /MAX_ATTACHMENT_BYTES = 5 \* 1024 \* 1024/);
  assert.match(workerSource, /MAX_TOTAL_ATTACHMENT_BYTES = 7 \* 1024 \* 1024/);
});

test('Worker chấp nhận prompt 1600, 2964 và 4000 ký tự', async () => {
  const worker = await loadWorker();
  for (const length of [1600, 2964, 4000]) {
    const result = await invokeWorkerWithSequence(worker, { message: 'a'.repeat(length) }, [geminiOk('Đáp án hợp lệ.')]);
    assert.equal(result.status, 200, 'prompt ' + length + ' ký tự phải được chấp nhận');
    assert.equal(result.captured.length, 1);
    assert.equal(result.captured[0].generationConfig.maxOutputTokens, 2048);
  }
});

test('Worker từ chối prompt vượt 4000 ký tự bằng HTTP 413 trước khi gọi Gemini', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'a'.repeat(4001) }, []);
  assert.equal(result.status, 413);
  assert.match(result.body.error.message, /4000/);
  assert.equal(result.captured.length, 0);
});

test('Toàn bộ 593 prompt ngữ pháp HSK hiện tại không vượt giới hạn 4000', () => {
  // Tie-in: bản sao trong test bám đúng builder thật trong hsk-grammar-browser.js
  assert.ok(grammarBrowserSource.includes('function buildAiPrompt(record)'));
  assert.ok(grammarBrowserSource.includes('normalizeExamples(record).slice(0, 5)'));
  assert.ok(grammarBrowserSource.includes('Hãy giải thích CÁCH DÙNG mục ngữ pháp HSK này'));

  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const records = data.records || data;
  assert.equal(records.length, 593);
  let max = { id: null, len: 0 }, over1600 = 0;
  for (const record of records) {
    const len = buildGrammarAiPrompt(record).length;
    assert.ok(len <= 4000, 'prompt ID ' + record.id + ' dài ' + len + ' vượt 4000');
    if (len > max.len) max = { id: record.id, len };
    if (len > 1600) over1600++;
  }
  assert.equal(max.id, 521);
  assert.equal(max.len, 2964);
  assert.equal(over1600, 29, '29 prompt từng bị giới hạn cũ 1600 chặn phải được chấp nhận nay');
});

// ---------- Nhóm 2: Độ dài đầu ra ----------
test('STOP: trả lời bình thường, không gọi tiếp tục, không cảnh báo', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'Giải thích từ này' }, [geminiOk('Câu trả lời đầy đủ.', 'STOP')]);
  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 1);
  assert.equal(result.body.answer, 'Câu trả lời đầy đủ.');
  assert.doesNotMatch(result.body.answer, /CẢNH BÁO/);
});

test('MAX_TOKENS rồi tiếp tục STOP: ghép đúng một lần, không lặp nội dung', async () => {
  const worker = await loadWorker();
  const part1 = 'Phần đầu của câu trả lời rất dài';
  const part2 = 'phần tiếp theo kết thúc trọn vẹn.';
  const result = await invokeWorkerWithSequence(worker, { message: 'Viết dài' }, [
    geminiOk(part1, 'MAX_TOKENS'),
    geminiOk(part2, 'STOP'),
    geminiOk('KHÔNG ĐƯỢC GỌI LẦN BA', 'STOP')
  ]);
  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 2, 'chỉ được gọi tiếp đúng một lần');
  // Request tiếp tục: phần đã có làm ngữ cảnh model + lệnh tiếp tục không lặp lại
  const cont = result.captured[1];
  assert.deepEqual(cont.contents.map(item => item.role), ['user', 'model', 'user']);
  assert.equal(cont.contents[1].parts[0].text, part1);
  assert.match(cont.contents[2].parts[0].text, /tiếp tục chính xác từ chỗ dừng/);
  assert.match(cont.contents[2].parts[0].text, /không lặp lại nội dung đã trả lời/);
  assert.ok(!Object.hasOwn(cont, 'continuationToken'), 'MAX_TOKENS không token không dùng continuationToken');
  // Ghép: mỗi phần xuất hiện đúng một lần, không cảnh báo chưa hoàn chỉnh
  assert.equal(occurrences(result.body.answer, part1), 1);
  assert.equal(occurrences(result.body.answer, part2), 1);
  assert.doesNotMatch(result.body.answer, /CẢNH BÁO/);
  assert.doesNotMatch(result.body.answer, /KHÔNG ĐƯỢC GỌI LẦN BA/);
});

test('Tiếp tục vẫn MAX_TOKENS: giữ nội dung đã nhận và cảnh báo rõ ràng chưa hoàn chỉnh', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'Viết rất dài' }, [
    geminiOk('Phần một bị cắt', 'MAX_TOKENS'),
    geminiOk('phần hai cũng bị cắt', 'MAX_TOKENS'),
    geminiOk('KHÔNG ĐƯỢC GỌI THÊM', 'STOP')
  ]);
  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 2, 'không được tạo vòng lặp gọi API vô hạn');
  assert.ok(result.body.answer.includes('Phần một bị cắt'));
  assert.ok(result.body.answer.includes('phần hai cũng bị cắt'));
  assert.match(result.body.answer, /⚠️ CẢNH BÁO: Câu trả lời chưa hoàn chỉnh/);
  assert.doesNotMatch(result.body.answer, /KHÔNG ĐƯỢC GỌI THÊM/);
});

test('CONTINUATION có continuationToken: resend nguyên request kèm token top-level', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'Viết dài phần một' }, [
    geminiOk('Đoạn đầu chưa xong', 'CONTINUATION', { continuationToken: 'TEST-CONTINUATION-TOKEN' }),
    geminiOk('đoạn cuối hoàn chỉnh.', 'STOP')
  ]);
  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 2);
  assert.ok(!Object.hasOwn(result.captured[0], 'continuationToken'));
  assert.equal(result.captured[1].continuationToken, 'TEST-CONTINUATION-TOKEN');
  // Hợp đồng chính thức: contents giữ nguyên như request đầu, không append phần model đã sinh
  assert.deepEqual(result.captured[1].contents, result.captured[0].contents);
  assert.ok(result.body.answer.includes('Đoạn đầu chưa xong'));
  assert.ok(result.body.answer.includes('đoạn cuối hoàn chỉnh.'));
  assert.doesNotMatch(result.body.answer, /CẢNH BÁO/);
});

test('SAFETY: không coi là trả lời thành công', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'Câu hỏi kiểm tra' }, [
    { status: 200, body: { candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }] } }
  ]);
  assert.equal(result.status, 502);
  assert.match(result.body.error.message, /an toàn/);
  assert.equal(result.body.answer, undefined);
  assert.equal(result.captured.length, 1);
});

test('Không có candidate hoặc không có text: báo lỗi, không trả lời rỗng như thành công', async () => {
  const worker = await loadWorker();
  const noCandidate = await invokeWorkerWithSequence(worker, { message: 'Câu hỏi một' }, [
    { status: 200, body: {} }
  ]);
  assert.equal(noCandidate.status, 502);
  assert.match(noCandidate.body.error.message, /không có nội dung/);

  const noText = await invokeWorkerWithSequence(worker, { message: 'Câu hỏi hai' }, [
    { status: 200, body: { candidates: [{ finishReason: 'STOP', content: { parts: [] } }] } }
  ]);
  assert.equal(noText.status, 502);
  assert.match(noText.body.error.message, /dạng văn bản/);
});

// ---------- Nhóm 3: HSK thực tế ----------
test('HSK thực tế: từ vựng HSK 1 và cấp cao gửi qua worker được chấp nhận', async () => {
  const worker = await loadWorker();
  assert.ok(hskDictionarySource.includes('Hãy giải thích chi tiết cách sử dụng từ vựng tiếng Trung sau:'));
  const vocab = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hsk-3.0-cti-2026-12-05.json'), 'utf8'));
  const records = vocab.records || vocab;
  const cleanWord = (r) => String(r.word || '').replace(/[0-9]+$/, '');
  const promptOf = (r) => buildVocabAiPrompt(cleanWord(r), String(r.pinyin || ''), 'nghĩa tiếng Việt mẫu', String(r.levelName || ''));
  const hsk1 = records.find(r => String(r.levelName) === '一级');
  const highLevel = records.find(r => /七级|7/.test(String(r.levelName || ''))) || records[records.length - 1];
  assert.ok(hsk1 && highLevel, 'phải tìm được từ HSK 1 và từ cấp cao trong dữ liệu thật');
  for (const record of [hsk1, highLevel]) {
    const prompt = promptOf(record);
    assert.ok(prompt.length <= 4000, 'prompt từ vựng ' + cleanWord(record) + ' vượt 4000');
    const result = await invokeWorkerWithSequence(worker, { message: prompt }, [geminiOk('Giải thích cách dùng.')]);
    assert.equal(result.status, 200, 'prompt từ vựng ' + cleanWord(record) + ' phải qua worker');
  }
});

test('HSK thực tế: ngữ pháp ngắn, ID 521 dài nhất và ID 474 nhiều ví dụ đều được chấp nhận', async () => {
  const worker = await loadWorker();
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu1-grammar-593-vi.json'), 'utf8'));
  const records = data.records || data;
  const byId = (id) => records.find(r => String(r.id) === String(id));
  const lengths = records.map(r => ({ record: r, len: buildGrammarAiPrompt(r).length }));
  const shortest = lengths.reduce((a, b) => (a.len <= b.len ? a : b));
  assert.ok(shortest.len <= 1600, 'cấu trúc ngắn nhất phải nằm trong giới hạn cũ để làm mốc hồi quy');

  const cases = [
    { label: 'ngữ pháp ngắn nhất ID ' + shortest.record.id, prompt: buildGrammarAiPrompt(shortest.record), expectedLen: shortest.len },
    { label: 'ngữ pháp ID 521', prompt: buildGrammarAiPrompt(byId(521)), expectedLen: 2964 },
    { label: 'ngữ pháp ID 474', prompt: buildGrammarAiPrompt(byId(474)), expectedLen: 2644 }
  ];
  for (const c of cases) {
    assert.equal(c.prompt.length, c.expectedLen, c.label + ' độ dài prompt thay đổi');
    assert.ok(c.prompt.length <= 4000, c.label + ' vượt 4000');
    const result = await invokeWorkerWithSequence(worker, { message: c.prompt }, [geminiOk('Giải thích cấu trúc này.')]);
    assert.equal(result.status, 200, c.label + ' phải qua worker (trước đây bị HTTP 413 nếu >1600)');
  }
  // ID 474 có nhiều ví dụ nguồn nhưng prompt chỉ lấy tối đa 5 ví dụ đầu
  assert.ok(Array.isArray(byId(474).examples) && byId(474).examples.length > 5);
});

// ---------- Nhóm 4: Hồi quy có mục tiêu (phần còn lại nằm trong toàn bộ suite) ----------
test('Hồi quy: mặc định không có finishReason (mock cũ) vẫn trả lời bình thường như trước', async () => {
  const worker = await loadWorker();
  const result = await invokeWorkerWithSequence(worker, { message: 'Hỏi AI đa năng' }, [
    { status: 200, body: { candidates: [{ content: { parts: [{ text: 'Đáp án tương thích ngược.' }] } }] } }
  ]);
  assert.equal(result.status, 200);
  assert.equal(result.captured.length, 1, 'không finishReason thì không được tự ý gọi tiếp');
  assert.equal(result.body.answer, 'Đáp án tương thích ngược.');
});
