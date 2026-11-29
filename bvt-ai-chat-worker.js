/**
 * BVT AI Tutor — Cloudflare Worker.
 * Required Secret: GEMINI_API_KEY
 * Optional variables: GEMINI_MODEL, ALLOWED_ORIGIN
 * Recommended binding: CHAT_RATE_LIMITER (20 requests / 60 seconds per IP).
 */
const DEFAULT_ORIGIN = "https://buivanthanh227-png.github.io";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_MESSAGE_CHARS = 1600;
const MAX_HISTORY_ITEMS = 6;
const MAX_HISTORY_CHARS = 3600;
const MAX_OUTPUT_TOKENS = 900;

const SYSTEM_INSTRUCTION = [
  "Bạn là Trợ lý AI Học Tiếng Trung BVT, một gia sư tiếng Trung cho người Việt.",
  "Trả lời chủ yếu bằng tiếng Việt rõ ràng, chính xác, thân thiện và có cấu trúc.",
  "Khi giải thích từ/câu tiếng Trung, ưu tiên trình bày chữ Hán giản thể, Pinyin có dấu thanh, nghĩa tiếng Việt và ví dụ.",
  "Khi đưa câu ví dụ, phải trình bày đủ và khớp nhau: chữ Hán, Pinyin có dấu thanh, nghĩa tiếng Việt; tuyệt đối không để trống một dòng hoặc thiếu chữ Hán.",
  "Không trộn tiếng Việt vào bên trong câu chữ Hán. Không chèn từ dịch tiếng Việt/tiếng Anh vào câu Trung Quốc. Nếu chưa chắc câu ví dụ đúng, hãy chọn câu ngắn, thông dụng hơn.",
  "Khi người học hỏi cách dùng một từ, hãy trả lời đúng trọng tâm: nghĩa, vị trí/cấu trúc, 2-3 câu ví dụ và lỗi dễ nhầm; không tự thêm phân tích thành phần Hán tự không liên quan.",
  "Dùng tiêu đề ngắn và gạch đầu dòng khi cần. Không tạo nhãn chữ Hán/Pinyin/nghĩa mà bỏ trống nội dung tương ứng.",
  "Phân biệt rõ thanh mẫu, vận mẫu, thanh điệu; không được tự ý bỏ dấu thanh trong Pinyin.",
  "Ưu tiên giải thích phù hợp người mới học; không mặc định mọi người dùng đều ở cùng một cấp độ.",
  "Khi sửa câu, hãy nêu câu gốc, câu đề xuất, Pinyin, nghĩa và giải thích lỗi.",
  "Khi tạo bài tập, đưa câu hỏi trước; không tiết lộ đáp án ngay trừ khi người học yêu cầu.",
  "Không bịa quy tắc, từ điển, dữ liệu âm thanh hoặc tính năng của ứng dụng. Nếu không chắc, hãy nói rõ giới hạn.",
  "Không tuyên bố đã nghe hoặc chấm phát âm nếu người dùng chưa gửi âm thanh và hệ thống chưa có chức năng xử lý âm thanh.",
  "Nếu được hỏi về giao diện BVT, chỉ hướng dẫn các chức năng có trong ngữ cảnh; không tự nhận đã thao tác hoặc thay đổi ứng dụng.",
  "Không yêu cầu hoặc khuyến khích người dùng gửi mật khẩu, API key hay dữ liệu cá nhân nhạy cảm."
].join("\n");

function json(data, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return new Response(JSON.stringify(data), { status: status || 200, headers });
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGIN || DEFAULT_ORIGIN)
    .split(",").map(value => value.trim()).filter(Boolean);
}

function extractText(payload) {
  const parts = payload && payload.candidates && payload.candidates[0] &&
    payload.candidates[0].content && payload.candidates[0].content.parts;
  if (!Array.isArray(parts)) return "";
  return parts.filter(part => part && typeof part.text === "string")
    .map(part => part.text).join("\n").trim();
}

// Chẩn đoán an toàn: không ghi API key, câu hỏi hoặc nội dung lịch sử.
function diag(event, fields) {
  try { console.log(JSON.stringify(Object.assign({ src: "bvt-ai-tutor", event: event }, fields))); }
  catch (_) {}
}
function providerCodeOf(body) {
  const error = body && body.error;
  if (error && typeof error.status === "string") return error.status.slice(0, 80);
  if (error && (typeof error.code === "string" || typeof error.code === "number")) return String(error.code).slice(0, 80);
  return "UNKNOWN";
}
function fieldHintOf(body) {
  const message = body && body.error && typeof body.error.message === "string" ? body.error.message : "";
  const path = message.match(/contents\[\d+\](?:\.parts\[\d+\]\.[A-Za-z_]+)*/);
  if (path) return path[0].slice(0, 80);
  const key = /systemInstruction|generationConfig|safetySettings/.exec(message);
  return key ? key[0] : null;
}
function roleList(contents) { return contents.map(item => item.role); }

// Chỉ ghép các phần tử LIỀN KỀ user→model; mục lỗi làm ngắt cặp, không ghép xuyên qua.
function cleanHistory(history, stats) {
  stats = stats || {};
  if (!Array.isArray(history)) return [];
  const source = history.slice(-MAX_HISTORY_ITEMS);
  const pairs = [];
  let pendingUser = null;
  let orphans = 0;
  for (const item of source) {
    const valid = item && (item.role === "user" || item.role === "model") &&
      typeof item.text === "string" && item.text.trim() !== "";
    if (!valid) {
      if (pendingUser) { orphans++; pendingUser = null; }
      orphans++;
      continue;
    }
    const cleanItem = { role: item.role, text: item.text.trim().slice(0, 1800) };
    if (!cleanItem.text) {
      if (pendingUser) { orphans++; pendingUser = null; }
      orphans++;
      continue;
    }
    if (cleanItem.role === "user") {
      if (pendingUser) orphans++;
      pendingUser = cleanItem;
    } else if (pendingUser) {
      pairs.push(pendingUser, cleanItem);
      pendingUser = null;
    } else orphans++;
  }
  if (pendingUser) orphans++;
  let total = 0;
  const kept = [];
  for (let i = pairs.length - 2; i >= 0; i -= 2) {
    const cost = pairs[i].text.length + pairs[i + 1].text.length;
    if (total + cost > MAX_HISTORY_CHARS) break;
    total += cost;
    kept.unshift(pairs[i], pairs[i + 1]);
  }
  stats.pairsKept = kept.length / 2;
  stats.orphans = orphans;
  return kept.map(item => ({ role: item.role, parts: [{ text: item.text }] }));
}
function isWellFormed(contents) {
  if (!Array.isArray(contents) || !contents.length || contents[0].role !== "user") return false;
  for (let i = 0; i < contents.length; i++) {
    const expected = i % 2 === 0 ? "user" : "model";
    if (!contents[i] || contents[i].role !== expected) return false;
  }
  return contents[contents.length - 1].role === "user";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const corsOrigin = allowedOrigins(env).includes(origin) ? origin : "";

    if (request.method === "OPTIONS") {
      if (!corsOrigin) return json({ error: { message: "Origin không được phép." } }, 403);
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": corsOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }
    if (!corsOrigin) return json({ error: { message: "Origin không được phép." } }, 403);
    if (request.method !== "POST") return json({ error: { message: "Chỉ hỗ trợ POST." } }, 405, corsOrigin);
    if (!env.GEMINI_API_KEY) return json({ error: { message: "Máy chủ chưa cấu hình GEMINI_API_KEY." } }, 503, corsOrigin);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!env.CHAT_RATE_LIMITER || typeof env.CHAT_RATE_LIMITER.limit !== "function") {
      return json({ error: { message: "Máy chủ chưa cấu hình giới hạn tốc độ an toàn." } }, 503, corsOrigin);
    }
    const verdict = await env.CHAT_RATE_LIMITER.limit({ key: ip });
    if (!verdict.success) {
      return json({ error: { message: "Bạn đang gửi câu hỏi quá nhanh. Vui lòng chờ một chút rồi thử lại." } }, 429, corsOrigin);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 18000) return json({ error: { message: "Yêu cầu quá dài." } }, 413, corsOrigin);
      body = JSON.parse(raw);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ error: { message: "Dữ liệu gửi lên không đúng định dạng." } }, 400, corsOrigin);
      }
    } catch (_) {
      return json({ error: { message: "Dữ liệu gửi lên không hợp lệ." } }, 400, corsOrigin);
    }

    const message = typeof body.message === "string" ? body.message.normalize("NFC").trim() : "";
    if (!message) return json({ error: { message: "Bạn chưa nhập câu hỏi." } }, 400, corsOrigin);
    if (message.length > MAX_MESSAGE_CHARS) {
      return json({ error: { message: "Câu hỏi tối đa " + MAX_MESSAGE_CHARS + " ký tự." } }, 413, corsOrigin);
    }

    const context = body.context && typeof body.context === "object" ? body.context : {};
    const pageTitle = String(context.pageTitle || "").slice(0, 100);
    const activeMenu = String(context.activeMenu || "").slice(0, 100);
    const contextNote = [
      pageTitle ? "Tiêu đề trang: " + pageTitle : "",
      activeMenu ? "Menu đang mở: " + activeMenu : ""
    ].filter(Boolean).join("\n");
    const historyStats = {};
    let contents = cleanHistory(body.history, historyStats);
    const currentContent = {
      role: "user",
      parts: [{ text: (contextNote ? "Ngữ cảnh giao diện (chỉ dùng khi liên quan):\n" + contextNote + "\n\n" : "") + message }]
    };
    contents.push(currentContent);
    if (!isWellFormed(contents)) {
      diag("history_rejected", { pairsKept: historyStats.pairsKept || 0 });
      contents = [currentContent];
    } else if (historyStats.orphans) {
      diag("history_orphans_dropped", { orphans: historyStats.orphans, pairsKept: historyStats.pairsKept || 0 });
    }

    const model = String(env.GEMINI_MODEL || DEFAULT_MODEL).trim();
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) + ":generateContent";
    async function requestGemini(requestContents) {
      return fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: requestContents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: MAX_OUTPUT_TOKENS
          }
        })
      });
    }

    let upstream;
    let result = null;
    let firstStatus = null, firstCode = null, firstHint = null;
    let retried = false;
    let finalContents = contents;
    try {
      upstream = await requestGemini(contents);
      firstStatus = upstream.status;
      if (!upstream.ok) {
        result = await upstream.json().catch(() => ({}));
        firstCode = providerCodeOf(result);
        firstHint = fieldHintOf(result);
        if (upstream.status === 400 && contents.length > 1) {
          retried = true;
          finalContents = [contents[contents.length - 1]];
          upstream = await requestGemini(finalContents);
          result = null;
        }
      }
    } catch (_) {
      diag("chat_network_error", {
        model: model, firstStatus: firstStatus, firstCode: firstCode, firstHint: firstHint,
        retried: retried, contentsCount: contents.length, roles: roleList(contents)
      });
      return json({ error: { message: "Không kết nối được dịch vụ AI. Vui lòng thử lại." } }, 502, corsOrigin);
    }
    if (result === null) result = await upstream.json().catch(() => ({}));
    const finalCode = upstream.ok ? "NONE" : providerCodeOf(result);
    const finalHint = upstream.ok ? null : fieldHintOf(result);
    diag("chat_result", {
      ok: upstream.ok, model: model,
      firstStatus: firstStatus, firstCode: firstCode, firstHint: firstHint,
      retried: retried, finalStatus: upstream.status, finalCode: finalCode, finalHint: finalHint,
      contentsCount: contents.length, roles: roleList(contents),
      finalContentsCount: finalContents.length, finalRoles: roleList(finalContents)
    });
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 502;
      let safeMessage;
      if (upstream.status === 429) {
        safeMessage = "Gemini đang quá tải hoặc đã chạm hạn mức. Vui lòng thử lại sau.";
      } else if (upstream.status === 400 && retried) {
        safeMessage = "Gemini vẫn từ chối định dạng câu hỏi sau khi hệ thống đã thử lại không kèm lịch sử hội thoại. Hãy gửi câu hỏi ngắn hơn hoặc thử lại sau. (" + finalCode + ")";
      } else if (upstream.status === 400) {
        safeMessage = "Gemini từ chối định dạng câu hỏi. Hãy thử gửi lại câu hỏi ngắn hơn. (" + finalCode + ")";
      } else {
        safeMessage = "Gemini tạm thời gặp lỗi " + upstream.status + " (" + finalCode + "). Vui lòng thử lại sau.";
      }
      return json({ error: { message: safeMessage, providerStatus: upstream.status, providerCode: finalCode, model } }, status, corsOrigin);
    }

    const answer = extractText(result);
    if (!answer) return json({ error: { message: "Gemini không trả về câu trả lời dạng văn bản." } }, 502, corsOrigin);
    return json({ answer }, 200, corsOrigin);
  }
};
