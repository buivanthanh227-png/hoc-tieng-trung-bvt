/* BVT AI Tutor widget. Shadow DOM isolates it from all existing BVT menus. */
(() => {
  'use strict';
  const DEFAULT_CONFIG = {
    endpoint: 'https://bvt-ai-tutor.buivanthanh227.workers.dev',
    title: 'Trợ Lý AI Đa Năng',
    storageKey: 'bvt-ai-tutor-history-v1',
    maxStoredMessages: 30,
    timeoutMs: 90000
  };
  const API_MAX_ITEMS = 6;
  const API_CLIP_CHARS = 900;
  const MAX_ATTACHMENTS = 3;
  const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
  const MAX_TOTAL_ATTACHMENT_BYTES = 7 * 1024 * 1024;
  const MAX_TEXT_ATTACHMENT_BYTES = 100 * 1024;
  const SUPPORTED_BINARY_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

  // Chỉ cặp user(state=ok) và model LIỀN KỀ mới được dùng làm ngữ cảnh.
  function completedPairs(entries) {
    const out = [];
    if (!Array.isArray(entries)) return out;
    for (let i = 0; i < entries.length - 1; i++) {
      const user = entries[i], model = entries[i + 1];
      if (!user || user.role !== 'user' || user.state !== 'ok') continue;
      if (!model || model.role !== 'model') continue;
      if (typeof user.text !== 'string' || typeof model.text !== 'string') continue;
      const u = user.text.trim(), m = model.text.trim();
      if (!u || !m) continue;
      out.push({ role: 'user', text: u }, { role: 'model', text: m });
      i++;
    }
    return out;
  }

  function storedLimit(max) {
    const n = Number(max) || 30;
    return Math.max(2, n - (n % 2));
  }

  function cleanAttachmentMeta(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, MAX_ATTACHMENTS).filter(item => item && typeof item === 'object')
      .map(item => ({
        name: String(item.name || 'Tệp đính kèm').slice(0, 120),
        mimeType: String(item.mimeType || 'application/octet-stream').slice(0, 80),
        size: Math.max(0, Number(item.size) || 0)
      }));
  }

  // Mỗi cặp phải liền kề trong dữ liệu gốc. Phần tử lỗi không được lọc rồi ghép xuyên qua.
  function fromStored(raw, max) {
    if (!Array.isArray(raw)) return [];
    const chunks = [];
    for (let i = 0; i < raw.length;) {
      const user = raw[i];
      if (!user || typeof user !== 'object' || user.role !== 'user' || typeof user.text !== 'string') { i++; continue; }
      const next = raw[i + 1], text = user.text.trim(), attachments = cleanAttachmentMeta(user.attachments);
      if (!text && !attachments.length) { i++; continue; }
      if (user.state === 'pending') {
        chunks.push([{ role: 'user', text: text, state: 'failed', ...(attachments.length ? { attachments: attachments } : {}) },
          { role: 'error', text: 'Lượt hỏi trước chưa hoàn tất. Bạn có thể gửi lại câu hỏi.' }]);
        i++;
      } else if (user.state === 'failed') {
        const errorText = next && next.role === 'error' && typeof next.text === 'string' && next.text.trim()
          ? next.text.trim() : 'Lượt hỏi trước chưa hoàn tất. Bạn có thể gửi lại câu hỏi.';
        chunks.push([{ role: 'user', text: text, state: 'failed', ...(attachments.length ? { attachments: attachments } : {}) }, { role: 'error', text: errorText }]);
        i += next && next.role === 'error' ? 2 : 1;
      } else if (user.state === 'ok' || typeof user.state === 'undefined') {
        if (next && next.role === 'model' && typeof next.text === 'string' && next.text.trim()) {
          chunks.push([{ role: 'user', text: text, state: 'ok', ...(attachments.length ? { attachments: attachments } : {}) }, { role: 'model', text: next.text.trim() }]);
          i += 2;
        } else i++;
      } else i++;
    }
    let count = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const limit = storedLimit(max);
    while (chunks.length && count > limit) count -= chunks.shift().length;
    return chunks.reduce((all, chunk) => all.concat(chunk), []);
  }

  // Giữ cả cặp thành công và cặp thất bại để người học xem lại sau khi reload.
  function toStored(entries, max) {
    const chunks = [];
    if (!Array.isArray(entries)) return [];
    for (let i = 0; i < entries.length;) {
      const user = entries[i], next = entries[i + 1];
      if (!user || user.role !== 'user' || typeof user.text !== 'string') { i++; continue; }
      const text = user.text.trim(), attachments = cleanAttachmentMeta(user.attachments);
      if (!text && !attachments.length) { i++; continue; }
      if (user.state === 'pending') {
        chunks.push([{ role: 'user', text: text, state: 'pending', ...(attachments.length ? { attachments: attachments } : {}) }]);
        i++;
      } else if (user.state === 'failed' && next && next.role === 'error' && typeof next.text === 'string') {
        chunks.push([{ role: 'user', text: text, state: 'failed', ...(attachments.length ? { attachments: attachments } : {}) }, { role: 'error', text: next.text }]);
        i += 2;
      } else if (user.state === 'ok' && next && next.role === 'model' && typeof next.text === 'string') {
        chunks.push([{ role: 'user', text: text, state: 'ok', ...(attachments.length ? { attachments: attachments } : {}) }, { role: 'model', text: next.text }]);
        i += 2;
      } else i++;
    }
    let count = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const limit = storedLimit(max);
    while (chunks.length && count > limit) count -= chunks.shift().length;
    return chunks.reduce((all, chunk) => all.concat(chunk), []);
  }

  function buildApiHistory(entries) {
    const pairs = completedPairs(entries).slice(-API_MAX_ITEMS);
    let budget = 2600;
    const kept = [];
    for (let i = pairs.length - 2; i >= 0; i -= 2) {
      const userText = pairs[i].text.slice(-API_CLIP_CHARS);
      const modelText = pairs[i + 1].text.slice(-API_CLIP_CHARS);
      const cost = userText.length + modelText.length;
      if (cost > budget) break;
      budget -= cost;
      kept.unshift({ role: 'user', text: userText }, { role: 'model', text: modelText });
    }
    return kept;
  }

  function createConversation(options) {
    const opts = Object.assign({}, DEFAULT_CONFIG, options || {});
    const storage = opts.storage || null;
    const fetchImpl = opts.fetchImpl;
    const AbortCtor = opts.AbortCtor || AbortController;
    const setTimer = opts.setTimer || ((fn, ms) => setTimeout(fn, ms));
    const clearTimer = opts.clearTimer || (id => clearTimeout(id));
    const notify = () => { if (typeof opts.onChange === 'function') opts.onChange(); };
    let entries = [], busy = false, epoch = 0, turnSeq = 0, inFlight = null;

    function readStored() {
      if (!storage) return [];
      try { return fromStored(JSON.parse(storage.getItem(opts.storageKey) || '[]'), opts.maxStoredMessages); }
      catch (_) { return []; }
    }
    function persist() {
      if (!storage) return;
      try { storage.setItem(opts.storageKey, JSON.stringify(toStored(entries, opts.maxStoredMessages))); }
      catch (_) {}
    }
    function markUser(turnId, state) {
      const item = entries.find(entry => entry.role === 'user' && entry.turnId === turnId);
      if (item) item.state = state;
    }
    function safeContext() {
      try { return typeof opts.getContext === 'function' ? (opts.getContext() || {}) : {}; }
      catch (_) { return {}; }
    }
    function errorMessageOf(error) {
      if (error && error.name === 'AbortError') return 'Yêu cầu mất quá nhiều thời gian. Bạn hãy thử lại.';
      return (error && error.message) || 'Không thể kết nối máy chủ AI.';
    }
    async function postToWorker(payload, signal) {
      const response = await fetchImpl(opts.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const serverMessage = data && data.error && data.error.message ? data.error.message : '';
        if (response.status === 400) throw new Error(serverMessage || 'Dữ liệu câu hỏi chưa đúng định dạng. Hãy thử gửi lại câu hỏi ngắn hơn.');
        if (response.status === 413) throw new Error('Nội dung gửi lên quá dài. Hãy rút gọn câu hỏi hoặc xóa bớt hội thoại cũ rồi thử lại.');
        throw new Error(serverMessage || 'Máy chủ đang bận (' + response.status + '). Vui lòng thử lại sau.');
      }
      const answer = typeof data.answer === 'string' ? data.answer.trim() : '';
      if (!answer) throw new Error('AI chưa trả về nội dung. Bạn hãy thử hỏi lại.');
      return answer;
    }
    async function send(rawText, rawAttachments) {
      const text = String(rawText == null ? '' : rawText).trim();
      const attachments = Array.isArray(rawAttachments) ? rawAttachments.slice(0, MAX_ATTACHMENTS) : [];
      if ((!text && !attachments.length) || busy) return false;
      if (!opts.endpoint || !/^https:\/\/.+/i.test(opts.endpoint)) {
        entries.push({ role: 'error', text: 'Giao diện đã sẵn sàng nhưng chưa kết nối máy chủ Gemini. Cần triển khai Cloudflare Worker và cấu hình endpoint trước khi sử dụng.' });
        notify();
        return false;
      }
      const requestEpoch = epoch, turnId = ++turnSeq;
      const payload = { message: text, history: buildApiHistory(entries), context: safeContext(), attachments: attachments };
      const attachmentMeta = cleanAttachmentMeta(attachments.map(item => ({
        name: item.name, mimeType: item.mimeType, size: item.size
      })));
      entries.push({ role: 'user', text: text, state: 'pending', turnId: turnId, attachments: attachmentMeta });
      busy = true;
      const controller = new AbortCtor();
      inFlight = controller;
      persist();
      notify();
      const timer = setTimer(() => controller.abort(), opts.timeoutMs);
      try {
        const answer = await postToWorker(payload, controller.signal);
        if (requestEpoch !== epoch) return false;
        markUser(turnId, 'ok');
        entries.push({ role: 'model', text: answer });
        persist();
        notify();
        return true;
      } catch (error) {
        if (requestEpoch !== epoch) return false;
        markUser(turnId, 'failed');
        entries.push({ role: 'error', text: errorMessageOf(error), turnId: turnId });
        persist();
        notify();
        return false;
      } finally {
        clearTimer(timer);
        if (requestEpoch === epoch) {
          busy = false;
          inFlight = null;
          notify();
        }
      }
    }
    function clear() {
      epoch++;
      if (inFlight) { try { inFlight.abort(); } catch (_) {} }
      inFlight = null;
      busy = false;
      entries = [];
      if (storage) {
        try { storage.removeItem(opts.storageKey); }
        catch (_) { try { storage.setItem(opts.storageKey, '[]'); } catch (__) {} }
      }
      notify();
    }
    entries = readStored();
    persist();
    return {
      send: send,
      clear: clear,
      isBusy: () => busy,
      getEntries: () => entries.map(entry => Object.assign({}, entry)),
      apiHistory: () => buildApiHistory(entries)
    };
  }

  if (globalThis.__BVT_AI_TEST_MODE__ === true && typeof globalThis.__BVT_AI_TEST_HOOK__ === 'function') {
    globalThis.__BVT_AI_TEST_HOOK__({
      completedPairs: completedPairs,
      fromStored: fromStored,
      toStored: toStored,
      buildApiHistory: buildApiHistory,
      createConversation: createConversation
    });
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__BVT_AI_TUTOR_WIDGET__) return;
  window.__BVT_AI_TUTOR_WIDGET__ = true;
  const CONFIG = Object.assign({}, DEFAULT_CONFIG, window.BVT_AI_CHAT_CONFIG || {});

  const host = document.createElement('div');
  host.id = 'bvt-ai-tutor-host';
  host.setAttribute('data-bvt-ai-widget', 'v1');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = '.launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2147483000;width:58px;height:58px;border:0;border-radius:50%;background:#1769e0;color:#fff;box-shadow:0 8px 26px #0f3d8b40;display:grid;place-items:center;cursor:pointer;font:600 13px system-ui;transition:transform .18s}.launcher:hover{transform:translateY(-2px)}.launcher svg{width:27px;height:27px}.panel{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 72px);z-index:2147483000;width:min(390px,calc(100vw - 28px));height:min(650px,calc(100dvh - 112px));min-height:360px;background:#fff;border:1px solid #dce5f2;border-radius:18px;box-shadow:0 18px 55px #142b4b30;display:none;overflow:hidden;color:#17243a;font:14px/1.45 system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}.panel.open{display:flex;flex-direction:column}.head{display:flex;align-items:center;gap:10px;padding:13px 14px;background:linear-gradient(120deg,#1558c9,#287fe9);color:white}.avatar{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#ffffff25}.avatar svg{width:22px;height:22px}.head-copy{min-width:0;flex:1}.head-title{font-size:14px;font-weight:750}.head-sub{font-size:11px;opacity:.88;margin-top:3px}.head-actions{display:flex;gap:5px}.icon-btn{width:32px;height:32px;border:0;border-radius:9px;background:#ffffff1c;color:#fff;display:grid;place-items:center;cursor:pointer;font-size:19px}.messages{flex:1;min-height:0;overflow:auto;padding:14px 12px 10px;background:#f6f8fc;display:flex;flex-direction:column;gap:11px;overscroll-behavior:contain}.msg{max-width:90%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.55}.msg.assistant{align-self:flex-start;background:#fff;border:1px solid #e5eaf2;border-top-left-radius:5px;color:#24344c}.msg.user{align-self:flex-end;background:#1769e0;color:#fff;border-top-right-radius:5px}.msg.error{border-color:#fecaca;background:#fff7f7;color:#991b1b}.suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 12px 10px;background:#f6f8fc}.suggestion{border:1px solid #c9daf6;background:#fff;color:#1558c9;border-radius:18px;padding:7px 10px;font:12px system-ui;cursor:pointer}.composer{background:#fff;border-top:1px solid #e8edf4;padding:10px 11px calc(10px + env(safe-area-inset-bottom))}.compose-row{display:flex;align-items:flex-end;gap:8px;border:1px solid #d7dfeb;border-radius:14px;padding:7px 8px 7px 11px}.compose-row:focus-within{border-color:#6da1ef;box-shadow:0 0 0 3px #1769e014}textarea{flex:1;resize:none;min-height:38px;max-height:110px;border:0;outline:0;background:transparent;color:#17243a;font:13px/1.45 system-ui;padding:8px 0}textarea::placeholder{color:#93a0b2}.send{flex:0 0 36px;width:36px;height:36px;border:0;border-radius:11px;background:#1769e0;color:white;display:grid;place-items:center;cursor:pointer}.send:disabled{opacity:.45;cursor:wait}.send svg{width:17px;height:17px}.foot{display:flex;justify-content:space-between;align-items:center;padding:6px 3px 0;color:#8a96a8;font-size:10px}.clear{border:0;background:transparent;color:#64748b;font:11px system-ui;cursor:pointer}.typing{display:inline-flex;gap:4px}.typing i{width:5px;height:5px;border-radius:50%;background:#8ca1bd;animation:bvt-bounce 1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes bvt-bounce{0%,60%,100%{transform:translateY(0);opacity:.55}30%{transform:translateY(-4px);opacity:1}}@media(max-width:520px){.panel{right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:calc(100vw - 16px);height:min(82dvh,calc(100dvh - 24px));min-height:0;border-radius:16px}.launcher{left:auto;right:max(12px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:54px;height:54px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}';
  style.textContent += "\n.launcher{width:auto;height:58px;min-width:58px;max-width:calc(100vw - 28px);padding:5px 15px 5px 5px;border:1px solid #d7e3f3;border-radius:34px;background:#fff;color:#173052;display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;box-shadow:0 8px 28px #0f3d8b35}\n.launcher-icon{width:46px;height:46px;flex:0 0 46px;border-radius:50%;background:#1769e0;color:#fff;display:grid;place-items:center}\n.launcher-icon svg{width:23px;height:23px}\n.launcher-copy{display:flex;flex-direction:column;gap:2px;min-width:0;white-space:nowrap}\n.launcher-title{font-size:12px;font-weight:800;line-height:1.25;color:#173052}\n.launcher-sub{font-size:10px;font-weight:500;line-height:1.25;color:#64748b}\n.msg{white-space:normal}\n.msg p{margin:0 0 7px}\n.msg p:last-child{margin-bottom:0}\n.msg h3{font-size:13px;line-height:1.35;margin:2px 0 7px;font-weight:800;color:#18365d}\n.msg ul,.msg ol{margin:2px 0 8px;padding-left:20px}\n.msg li{margin:3px 0}\n.msg blockquote{margin:3px 0 8px;padding:5px 9px;border-left:3px solid #91b4e8;background:#f4f7fc;color:#52647d;border-radius:0 7px 7px 0}\n.msg code{padding:1px 4px;border-radius:4px;background:#edf2f8;font:12px ui-monospace,SFMono-Regular,Consolas,monospace}\n.msg hr{border:0;border-top:1px solid #e1e7f0;margin:7px 0}\n@media(max-width:520px){.launcher{width:auto;height:56px;max-width:calc(100vw - 24px);padding-right:12px}.launcher-icon{width:44px;height:44px;flex-basis:44px}.launcher-title{font-size:11px}.launcher-sub{font-size:9px}}\n@media(max-height:520px){.panel{height:calc(100dvh - 92px);min-height:260px}}\n";
  style.textContent += '\n.msg.user.failed{opacity:.82;border:1px dashed #fca5a5}' +
    '\n.composer-tools{display:flex;align-items:center;gap:8px;padding:8px 2px 7px}' +
    '\n.attach-actions{display:flex;align-items:center;gap:7px}' +
    '\n.attach-btn{height:34px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc;color:#24517f;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;font:600 11px system-ui;cursor:pointer}' +
    '\n.attach-btn:hover{background:#edf4ff;border-color:#b9d0f1}' +
    '\n.attach-btn svg{width:16px;height:16px;flex:0 0 16px}' +
    '\n.attach-hint{font-size:10px;color:#8390a2;line-height:1.35}' +
    '\n.attachment-preview{display:flex;flex-wrap:wrap;gap:6px;padding:7px 2px 2px}' +
    '\n.attachment-chip{max-width:100%;display:inline-flex;align-items:center;gap:6px;border:1px solid #dbe5f1;border-radius:9px;background:#f8fafc;padding:5px 7px;color:#354b67;font:11px system-ui}' +
    '\n.attachment-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px}' +
    '\n.attachment-chip button{border:0;background:transparent;color:#75869b;font-size:16px;line-height:1;cursor:pointer;padding:0 1px}' +
    '\n.attachment-status{min-height:0;padding:0 2px;color:#64748b;font-size:10px}' +
    '\n.attachment-status.error{color:#b42318}' +
    '\n.msg-attachments{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}' +
    '\n.msg-attachment{display:inline-flex;align-items:center;gap:5px;border-radius:7px;background:#edf3fb;color:#405976;padding:4px 7px;font-size:10px;max-width:100%;overflow-wrap:anywhere}' +
    '\n@media(max-width:520px){.attach-hint{font-size:9px}.attach-btn{height:33px;padding:0 8px}.attachment-chip span{max-width:145px}}' +
    '\n.attachment-preview:empty{display:none}' +
    '\n.attach-btn:disabled{opacity:.45;cursor:wait}' +
    '\n.head-title{font-family:Nunito,Arial Rounded MT Bold,Avenir Next,system-ui,sans-serif;font-size:20px;font-weight:850;letter-spacing:.2px;line-height:1.25;color:#fff;text-shadow:0 1px 2px #082d7040}' +
    '\n.clear{display:inline-flex;align-items:center;justify-content:center;min-height:27px;padding:4px 9px;border:1px solid #dbe3ee;border-radius:8px;background:#f8fafc;color:#64748b;font:650 10px/1.2 system-ui,-apple-system,sans-serif;transition:transform .12s ease,background .12s ease,border-color .12s ease,box-shadow .12s ease; -webkit-tap-highlight-color:transparent}' +
    '\n.clear:hover{background:#fff1f2;border-color:#fecdd3;color:#be123c}' +
    '\n.clear:active{transform:scale(.94);background:#ffe4e6;border-color:#fda4af;box-shadow:inset 0 1px 3px #9f123940}' +
    '\n.clear:focus-visible{outline:2px solid #93b4e8;outline-offset:2px}' +
    '\n@media(max-width:520px){.head-title{font-size:18px}.clear{min-height:29px;padding:5px 9px}}';
  style.textContent += "\n.head{background:linear-gradient(115deg,#e85d04,#f59e0b 58%,#ffbd45)}.avatar{background:#ffffff2e;border:1px solid #ffffff55;overflow:hidden}.avatar svg{width:34px;height:34px}.launcher{height:62px!important;min-width:62px!important;max-width:calc(100vw - 24px)!important;padding:6px 16px 6px 6px!important;border:1px solid #fed7aa!important;border-radius:36px!important;background:linear-gradient(135deg,#fff,#fffaf2)!important;box-shadow:0 9px 28px #c65b1233!important;gap:11px!important}.launcher-icon{width:50px!important;height:50px!important;flex:0 0 50px!important;border-radius:50%!important;background:linear-gradient(145deg,#ffbd35,#ff8a00 55%,#ed4b12)!important;overflow:hidden;box-shadow:inset 0 2px 4px #fff8,0 2px 8px #d9770640}.launcher-icon svg{width:48px!important;height:48px!important}.launcher-title{font-family:'Nunito','Arial Rounded MT Bold','Avenir Next',system-ui,sans-serif!important;font-size:17px!important;font-weight:850!important;line-height:1.18!important;letter-spacing:.05px!important}.msg-actions{position:relative;display:flex;justify-content:flex-end;margin:5px -3px -3px 0}.msg-more{width:30px;height:26px;border:0;border-radius:8px;background:#f4f6fa;color:#64748b;font:700 20px/1 system-ui;cursor:pointer}.msg-more:active{transform:scale(.94);background:#ffedd5;color:#c2410c}.msg-menu{position:absolute;right:0;bottom:30px;z-index:5;min-width:148px;padding:5px;background:#fff;border:1px solid #e2e8f0;border-radius:11px;box-shadow:0 8px 25px #172b4d26;display:none}.msg-menu.open{display:block}.msg-menu button{display:block;width:100%;border:0;border-radius:7px;padding:9px 10px;background:#fff;color:#24344c;text-align:left;font:12px system-ui;cursor:pointer}.msg-menu button:active,.msg-menu button:hover{background:#fff3e6;color:#c2410c}.reply-context{display:none;align-items:center;gap:8px;margin:0 0 8px;padding:7px 9px;border-left:3px solid #f59e0b;border-radius:7px;background:#fff7ed;color:#7c4a18;font-size:11px}.reply-context.show{display:flex}.reply-context span{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.reply-context button{border:0;background:transparent;color:#9a6a37;font-size:17px;cursor:pointer}@media(max-width:520px){.launcher{height:60px!important;padding-right:13px!important}.launcher-icon{width:48px!important;height:48px!important;flex-basis:48px!important}.launcher-title{font-size:15px!important}}";
  style.textContent += "\n.head-title{font-size:25px!important;line-height:1.2!important}.avatar{width:54px!important;height:54px!important;flex:0 0 54px!important}.avatar svg{width:48px!important;height:48px!important}\n@media(max-width:520px){.head-title{font-size:22px!important}.avatar{width:50px!important;height:50px!important;flex-basis:50px!important}.avatar svg{width:44px!important;height:44px!important}}";
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap';
  shadow.appendChild(fontLink);

  style.textContent += "\n.launcher{width:min(300px,72vw)!important;height:auto!important;min-width:0!important;max-width:calc(100vw - 24px)!important;padding:0!important;border:0!important;border-radius:18px!important;background:transparent!important;box-shadow:0 7px 24px #7c4a1830!important;gap:0!important;overflow:visible!important}\n.launcher-banner{display:block;width:100%;height:auto;aspect-ratio:3/1;object-fit:contain;border-radius:18px;filter:drop-shadow(0 3px 5px #7c4a1820)}\n.launcher:hover{transform:translateY(-2px) scale(1.015)}\n.avatar{overflow:hidden;background:#ff9a12!important}\n.avatar img{width:38px;height:38px;object-fit:cover;object-position:left center}\n@media(max-width:520px){.launcher{width:min(270px,70vw)!important;right:max(12px,env(safe-area-inset-right))!important;bottom:max(12px,env(safe-area-inset-bottom))!important}.launcher-banner{border-radius:15px}}\n";
  style.textContent += "\n.launcher-wrap.is-panel-open{visibility:hidden!important;pointer-events:none!important}.launcher-wrap.is-panel-open .launcher,.launcher-wrap.is-panel-open .launcher-minimize{display:none!important;visibility:hidden!important;pointer-events:none!important}\n.launcher{position:fixed!important;right:max(16px,env(safe-area-inset-right))!important;bottom:max(18px,env(safe-area-inset-bottom))!important;left:auto!important;top:auto!important;z-index:2147483000!important;display:block!important;visibility:visible!important;opacity:1!important;width:min(230px,calc(100vw - 28px))!important;min-width:0!important;max-width:calc(100vw - 28px)!important;height:auto!important;min-height:0!important;aspect-ratio:3472/1296!important;padding:0!important;margin:0!important;border:0!important;border-radius:22px!important;background:transparent!important;box-shadow:none!important;overflow:visible!important;transform:none}\n.launcher-logo{display:block!important;width:100%!important;height:auto!important;max-width:none!important;min-width:0!important;aspect-ratio:3472/1296!important;object-fit:contain;filter:drop-shadow(0 5px 9px #8b5a2526)}\n.launcher:hover{transform:translateY(-2px) scale(1.012)}\n.launcher.is-minimized{display:grid!important;place-items:center!important;width:43px!important;height:43px!important;aspect-ratio:1!important;border-radius:50%!important;background:linear-gradient(145deg,#ffbd35,#ff8a00 55%,#ed4b12)!important;box-shadow:0 4px 14px #7c4a1840!important;overflow:hidden!important}\n.launcher.is-minimized .launcher-logo{display:none!important}\n.launcher-robot{display:none!important;width:31px;height:31px;place-items:center}\n.launcher-robot svg{width:31px;height:31px}\n.launcher.is-minimized .launcher-robot{display:grid!important}\n:host(.p16-fullscreen-hidden){display:none!important}\n.launcher-wrap{position:fixed!important;left:auto!important;right:max(16px,env(safe-area-inset-right))!important;bottom:max(18px,env(safe-area-inset-bottom))!important;z-index:2147483000!important;width:min(230px,calc(100vw - 28px))!important;aspect-ratio:3472/1296!important;isolation:isolate!important}\n.launcher-wrap .launcher{position:relative!important;right:auto!important;bottom:auto!important;inset:auto!important;width:100%!important;max-width:none!important;height:100%!important;aspect-ratio:auto!important;z-index:0!important}\n.launcher-minimize{position:absolute!important;right:-10px!important;top:-10px!important;z-index:2147483002!important;width:24px!important;height:24px!important;box-sizing:border-box!important;border:1.5px solid #fff!important;border-radius:50%!important;background:#b91c1c!important;color:#fff!important;box-shadow:0 2px 8px #0005!important;font:900 16px/1 system-ui!important;display:grid!important;place-items:center!important;cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation!important}\n.launcher-wrap.is-minimized{width:43px!important;height:43px!important;aspect-ratio:1!important}\n.launcher-wrap.is-minimized .launcher-minimize{display:none!important}\n@media(max-width:520px){.launcher-wrap{left:auto!important;right:max(14px,env(safe-area-inset-right))!important;bottom:max(16px,env(safe-area-inset-bottom))!important;width:min(150px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important}.launcher-wrap.is-minimized{width:43px!important;height:43px!important}.launcher-minimize{right:-7px!important;top:-7px!important;width:22px!important;height:22px!important;font-size:15px!important}}\n";
  shadow.appendChild(style);

  style.textContent += "\n:host(.course-lesson-open) .launcher-wrap{display:none!important}\n@media(max-width:700px){:host(.hsk2-lesson-open) .launcher-wrap,:host(.course-panel-open) .launcher-wrap{display:none!important}}\n@media(max-width:1024px){:host(.course-panel-open) .launcher-wrap{display:none!important}}\n";
  const markup = document.createElement('div');
  markup.innerHTML = '<div class="launcher-wrap"><button class="launcher" type="button" aria-label="Mở Trợ Lý AI Đa Năng" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8v3a3 3 0 0 0 3 3h1v-6H5"/><path d="M12 3a8 8 0 0 1 8 8v3a3 3 0 0 1-3 3h-1v-6h3"/><path d="M9 20h6"/></svg></button><button class="launcher-minimize" type="button" aria-label="Thu nhỏ Trợ Lý AI Đa Năng">−</button></div><section class="panel" role="dialog" aria-label="Trợ Lý AI Đa Năng" aria-modal="false"><header class="head"><div class="avatar"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#ff9a12"/><path d="M32 7v7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4" fill="#fff"/><rect x="12" y="15" width="40" height="35" rx="14" fill="#fff"/><rect x="17" y="21" width="30" height="21" rx="8" fill="#142b58"/><path d="M24 30q3-5 6 0m5 0q3-5 6 0" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M27 36q5 4 10 0" fill="none" stroke="#ff9a9a" stroke-width="2.5" stroke-linecap="round"/><path d="M8 25h5m38 0h5" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M23 48h18l5 8H18z" fill="#fff"/></svg></div><div class="head-copy"><div class="head-title"></div></div><div class="head-actions"><button class="icon-btn minimize" type="button" aria-label="Thu nhỏ">−</button><button class="icon-btn close" type="button" aria-label="Đóng">×</button></div></header><div class="messages" aria-live="polite" aria-relevant="additions"></div><form class="composer"><div class="attachment-preview" aria-live="polite"></div><div class="attachment-status" aria-live="polite"></div><div class="composer-tools"><div class="attach-actions"><button class="attach-btn camera" type="button" aria-label="Chụp ảnh hoặc mở camera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/></svg><span>Chụp ảnh</span></button><button class="attach-btn files" type="button" aria-label="Chọn ảnh hoặc tệp từ thiết bị"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.5 14.8 5.7a3 3 0 0 1 4.2 4.2l-8.5 8.5a5 5 0 0 1-7.1-7.1l8.5-8.5"/></svg><span>Ảnh / Tệp</span></button><input class="camera-input" type="file" accept="image/*" capture="environment" hidden><input class="file-input" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,.txt,.md,.csv" multiple hidden></div><span class="attach-hint">Ảnh, PDF, TXT, MD, CSV · tối đa 3 tệp</span></div><div class="reply-context" aria-live="polite"><span class="reply-label">Đang trả lời tin nhắn</span><button class="reply-clear" type="button" aria-label="Hủy trả lời">×</button></div><div class="compose-row"><textarea rows="1" maxlength="1600" placeholder="Nhập câu hỏi hoặc gửi ảnh, tài liệu..." aria-label="Nhập câu hỏi"></textarea><button class="send" type="submit" aria-label="Gửi câu hỏi">➤</button></div><div class="foot"><span>AI có thể mắc lỗi; hãy đối chiếu khi cần.</span><button class="clear" type="button">Xóa hội thoại</button></div></form></section>';
  shadow.appendChild(markup);
  const $ = selector => shadow.querySelector(selector);
  const launcherWrap = $('.launcher-wrap'), launcher = $('.launcher'), launcherMinimize = $('.launcher-minimize'), panel = $('.panel'), messagesEl = $('.messages');
  // Load the supplied logo relative to this widget script so subpaths and query versions remain safe.
  const widgetScriptUrl = document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : new URL('bvt-ai-chat-widget.js', window.location.href).href;
  const launcherLogoUrl = new URL('assets/bvt-ai-chat-widget-logo-transparent.webp?v=ai-chat-v17-20261219a', widgetScriptUrl).href;
  launcher.innerHTML = '<img class="launcher-logo" src="' + launcherLogoUrl + '" alt="Trợ lý AI đa năng" decoding="async" fetchpriority="high"><span class="launcher-robot" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#ff9a12"/><path d="M32 7v7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4" fill="#fff"/><rect x="12" y="15" width="40" height="35" rx="14" fill="#fff"/><rect x="17" y="21" width="30" height="21" rx="8" fill="#142b58"/><path d="M24 30q3-5 6 0m5 0q3-5 6 0" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M27 36q5 4 10 0" fill="none" stroke="#ff9a9a" stroke-width="2.5" stroke-linecap="round"/><path d="M8 25h5m38 0h5" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M23 48h18l5 8H18z" fill="#fff"/></svg></span>';
  launcher.setAttribute('aria-label', 'Mở Trợ Lý AI Đa Năng');
  const form = $('.composer'), input = $('textarea'), sendButton = $('.send');
  const replyContext = $('.reply-context'), replyLabel = $('.reply-label');
  let replyTarget = '';
  $('.reply-clear').addEventListener('click', () => { replyTarget = ''; replyContext.classList.remove('show'); });
  const cameraInput = $('.camera-input'), fileInput = $('.file-input');
  const attachmentPreview = $('.attachment-preview'), attachmentStatus = $('.attachment-status');
  const cameraButton = $('.camera'), filesButton = $('.files');
  let pendingFiles = [], preparingFiles = false;
  $('.head-title').textContent = CONFIG.title;
  let localStore = null;
  try { localStore = window.localStorage; } catch (_) {}
  const conversation = createConversation({
    endpoint: CONFIG.endpoint,
    storage: localStore,
    storageKey: CONFIG.storageKey,
    maxStoredMessages: CONFIG.maxStoredMessages,
    timeoutMs: CONFIG.timeoutMs,
    fetchImpl: (url, init) => window.fetch(url, init),
    AbortCtor: window.AbortController || AbortController,
    setTimer: (fn, ms) => setTimeout(fn, ms),
    clearTimer: id => clearTimeout(id),
    getContext: currentContext,
    onChange: paintHistory
  });
  function appendInline(target, source) {
    const tick = String.fromCharCode(96);
    const pattern = new RegExp("(\\[[^\\]]+\\]\\(https:\\/\\/[^\\s)]+\\)|\\*\\*[^*]+?\\*\\*|" + tick + "[^" + tick + "]+" + tick + "|\\*[^*\\n]+?\\*)", "g");
    let last = 0;
    let match;
    while ((match = pattern.exec(source))) {
      if (match.index > last) target.appendChild(document.createTextNode(source.slice(last, match.index)));
      const token = match[0];
      let element;
      if (token.startsWith("[")) {
        const link = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(token);
        if (link) {
          element = document.createElement("a");
          element.textContent = link[1];
          element.href = link[2];
          element.target = "_blank";
          element.rel = "noopener noreferrer";
        } else {
          element = document.createTextNode(token);
        }
      } else if (token.startsWith("**")) {
        element = document.createElement("strong");
        element.textContent = token.slice(2, -2);
      } else if (token.startsWith(tick)) {
        element = document.createElement("code");
        element.textContent = token.slice(1, -1);
      } else {
        element = document.createElement("em");
        element.textContent = token.slice(1, -1);
      }
      target.appendChild(element);
      last = match.index + token.length;
    }
    if (last < source.length) target.appendChild(document.createTextNode(source.slice(last)));
  }

  function renderMessageContent(container, source) {
    container.replaceChildren();
    const lines = String(source || "").replace(/\r\n?/g, "\n").split("\n");
    let paragraph = [];
    let list = null;
    let listKind = "";
    function flushParagraph() {
      if (!paragraph.length) return;
      const p = document.createElement("p");
      paragraph.forEach((line, index) => {
        if (index) p.appendChild(document.createElement("br"));
        appendInline(p, line);
      });
      container.appendChild(p);
      paragraph = [];
    }
    function closeList() { list = null; listKind = ""; }
    function addListItem(kind, value) {
      flushParagraph();
      if (!list || listKind !== kind) {
        closeList();
        list = document.createElement(kind === "ol" ? "ol" : "ul");
        listKind = kind;
        container.appendChild(list);
      }
      const li = document.createElement("li");
      appendInline(li, value);
      list.appendChild(li);
    }
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) { flushParagraph(); closeList(); continue; }
      if (/^[-*_]{3,}$/.test(line)) {
        flushParagraph(); closeList();
        container.appendChild(document.createElement("hr"));
        continue;
      }
      const heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) {
        flushParagraph(); closeList();
        const h = document.createElement("h3");
        appendInline(h, heading[2]);
        container.appendChild(h);
        continue;
      }
      const bullet = /^[-*•]\s+(.+)$/.exec(line);
      if (bullet) { addListItem("ul", bullet[1]); continue; }
      const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
      if (numbered) { addListItem("ol", numbered[1]); continue; }
      const quote = /^>\s?(.*)$/.exec(line);
      if (quote) {
        flushParagraph(); closeList();
        const blockquote = document.createElement("blockquote");
        appendInline(blockquote, quote[1]);
        container.appendChild(blockquote);
        continue;
      }
      closeList();
      paragraph.push(rawLine);
    }
    flushParagraph();
  }

  function addMessage(role, text, error, failed, attachments) {
    const node = document.createElement('div');
    node.className = 'msg ' + (role === 'user' ? 'user' : 'assistant') +
      (error ? ' error' : '') + (failed ? ' failed' : '');
    renderMessageContent(node, text || '');
    if (Array.isArray(attachments) && attachments.length) {
      const list = document.createElement('div');
      list.className = 'msg-attachments';
      attachments.forEach(file => {
        const chip = document.createElement('span');
        chip.className = 'msg-attachment';
        chip.textContent = (file.mimeType === 'application/pdf' ? 'PDF · ' :
          String(file.mimeType || '').startsWith('image/') ? 'Ảnh · ' : 'Tệp · ') + String(file.name || 'Tệp đính kèm');
        list.appendChild(chip);
      });
      node.appendChild(list);
    }
    if (role === 'model' && !error && !failed && String(text || '').trim()) {
      const actions = document.createElement('div'); actions.className = 'msg-actions';
      const more = document.createElement('button'); more.type = 'button'; more.className = 'msg-more'; more.textContent = '⋯'; more.setAttribute('aria-label', 'Tùy chọn tin nhắn');
      const menu = document.createElement('div'); menu.className = 'msg-menu';
      const copy = document.createElement('button'); copy.type = 'button'; copy.textContent = 'Sao chép tin nhắn';
      const reply = document.createElement('button'); reply.type = 'button'; reply.textContent = 'Trả lời tin nhắn';
      copy.addEventListener('click', async () => { try { if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(String(text)); else { const temp=document.createElement('textarea'); temp.value=String(text); temp.style.position='fixed'; temp.style.opacity='0'; shadow.appendChild(temp); temp.select(); document.execCommand('copy'); temp.remove(); } copy.textContent='Đã sao chép'; } catch (_) { copy.textContent='Không sao chép được'; } menu.classList.remove('open'); });
      reply.addEventListener('click', () => { replyTarget=String(text).slice(0,1200); replyLabel.textContent='Trả lời: '+replyTarget.replace(/\s+/g,' ').slice(0,110)+(replyTarget.length>110?'…':''); replyContext.classList.add('show'); menu.classList.remove('open'); input.focus(); });
      menu.append(copy,reply); more.addEventListener('click', event => { event.stopPropagation(); menu.classList.toggle('open'); }); actions.append(more,menu); node.appendChild(actions);
    }
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  }
  function paintHistory() {
    messagesEl.replaceChildren();
    const entries = conversation.getEntries();
    sendButton.disabled = conversation.isBusy();
    if (!entries.length) {
      addMessage("model", "Xin chào! Tôi là **Trợ Lý AI Đa Năng**.\n\nTôi có thể hỗ trợ nhiều chủ đề: hỏi đáp kiến thức, tìm kiếm thông tin mới, tóm tắt tin tức, phân tích hình ảnh và tài liệu, lập trình, công việc, dịch thuật và học tiếng Trung.\n\nBạn muốn tìm hiểu điều gì hôm nay?");
    } else {
      entries.forEach(item => {
        if (item.role === 'user') addMessage('user', item.text || (item.attachments && item.attachments.length ? 'Đã gửi tệp đính kèm' : ''), false, item.state === 'failed', item.attachments);
        else if (item.role === 'model') addMessage('model', item.text);
        else if (item.role === 'error') addMessage('model', item.text, true);
      });
    }
    if (conversation.isBusy()) {
      const typing = document.createElement('div');
      typing.className = 'msg assistant';
      typing.innerHTML = '<span class="typing" aria-label="Đang suy nghĩ"><i></i><i></i><i></i></span>';
      messagesEl.appendChild(typing);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }
  function currentContext() {
    const tab = document.querySelector('.tab.active,[role="tab"][aria-selected="true"],.main-tab.active');
    const active = document.querySelector('.panel.active,[id^="panel-"].active');
    return {
      pageTitle: document.title.slice(0, 100),
      activeMenu: ((tab && (tab.innerText || tab.textContent)) || (active && (active.getAttribute('aria-label') || active.id)) || '').trim().slice(0, 100)
    };
  }
  // Thu nhỏ chỉ áp dụng trong phiên hiện tại; mỗi lần tải lại luôn trở về banner ban đầu.
  let minimized = false;
  function setMinimized(value) {
    minimized = !!value;
    launcherWrap.classList.toggle('is-minimized', minimized);
    launcher.classList.toggle('is-minimized', minimized);
    launcher.setAttribute('aria-label', minimized ? 'Khôi phục Trợ Lý AI Đa Năng' : 'Mở Trợ Lý AI Đa Năng');
  }
  function syncFullscreenVisibility() {
    host.classList.toggle('p16-fullscreen-hidden', document.body.classList.contains('p16-fullscreen-lock'));
  }
  function setOpen(open) {
    panel.classList.toggle('open', open);
    launcherWrap.classList.toggle('is-panel-open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.style.display = open ? 'none' : '';
    if (open) { paintHistory(); setTimeout(() => input.focus(), 50); }
  }
  setMinimized(minimized);
  syncFullscreenVisibility();
  const FullscreenObserver = window.MutationObserver;
  if (typeof FullscreenObserver === 'function') {
    new FullscreenObserver(syncFullscreenVisibility).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  messagesEl.addEventListener('click', event => { if (!event.target.closest('.msg-actions')) shadow.querySelectorAll('.msg-menu.open').forEach(menu => menu.classList.remove('open')); });
  launcher.addEventListener('click', event => { if (event.target.closest && event.target.closest('.launcher-minimize')) return; if (minimized) { setMinimized(false); return; } setOpen(true); });
  const blockLauncherOpen = event => { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); };
  launcherMinimize.addEventListener('pointerdown', blockLauncherOpen);
  launcherMinimize.addEventListener('click', event => { blockLauncherOpen(event); setMinimized(true); setOpen(false); });
  $('.close').addEventListener('click', () => setOpen(false));
  $('.minimize').addEventListener('click', () => { setMinimized(true); setOpen(false); });
  $('.clear').addEventListener('click', () => conversation.clear());
  cameraButton.addEventListener('click', () => cameraInput.click());
  filesButton.addEventListener('click', () => fileInput.click());
  cameraInput.addEventListener('change', () => { addSelectedFiles(cameraInput.files); cameraInput.value = ''; });
  fileInput.addEventListener('change', () => { addSelectedFiles(fileInput.files); fileInput.value = ''; });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
  });
  form.addEventListener('submit', event => { event.preventDefault(); sendMessage(); });

  function setAttachmentStatus(message, isError) {
    attachmentStatus.textContent = message || '';
    attachmentStatus.classList.toggle('error', !!isError);
  }

  function fileMimeType(file) {
    const declared = String(file.type || '').toLowerCase();
    if (declared === 'text/csv' || declared === 'text/markdown') return 'text/plain';
    if (SUPPORTED_BINARY_TYPES.includes(declared) || declared === 'text/plain') return declared;
    const ext = String(file.name || '').toLowerCase().split('.').pop();
    const byExtension = ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
      pdf: 'application/pdf', txt: 'text/plain', md: 'text/plain', csv: 'text/plain' })[ext];
    return byExtension || declared;
  }

  function addSelectedFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    let total = pendingFiles.reduce((sum, file) => sum + file.size, 0);
    for (const file of incoming) {
      if (pendingFiles.length >= MAX_ATTACHMENTS) {
        setAttachmentStatus('Mỗi lượt gửi tối đa 3 tệp.', true);
        break;
      }
      const mimeType = fileMimeType(file);
      const isText = mimeType === 'text/plain';
      if (!SUPPORTED_BINARY_TYPES.includes(mimeType) && !isText) {
        setAttachmentStatus('Chỉ hỗ trợ ảnh JPG/PNG/WEBP, PDF và tệp TXT/MD/CSV. Tệp HEIC hoặc Word/Excel cần chuyển đổi trước.', true);
        continue;
      }
      const limit = isText ? MAX_TEXT_ATTACHMENT_BYTES : MAX_ATTACHMENT_BYTES;
      if (!file.size || file.size > limit) {
        setAttachmentStatus(isText ? 'Tệp văn bản tối đa 100 KB.' : 'Mỗi ảnh hoặc PDF tối đa 5 MB.', true);
        continue;
      }
      if (total + file.size > MAX_TOTAL_ATTACHMENT_BYTES) {
        setAttachmentStatus('Tổng dung lượng tệp trong một lượt gửi tối đa 7 MB.', true);
        break;
      }
      pendingFiles.push(file);
      total += file.size;
      setAttachmentStatus('', false);
    }
    renderPendingFiles();
  }

  function renderPendingFiles() {
    attachmentPreview.replaceChildren();
    pendingFiles.forEach((file, index) => {
      const chip = document.createElement('div');
      chip.className = 'attachment-chip';
      const label = document.createElement('span');
      const mime = fileMimeType(file);
      label.textContent = (mime === 'application/pdf' ? 'PDF · ' : mime === 'text/plain' ? 'TXT · ' : 'Ảnh · ') +
        file.name + ' (' + (file.size / 1024 / 1024 < 1 ? Math.max(1, Math.round(file.size / 1024)) + ' KB' : (file.size / 1024 / 1024).toFixed(1) + ' MB') + ')';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Bỏ tệp ' + file.name);
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        pendingFiles.splice(index, 1);
        renderPendingFiles();
        setAttachmentStatus('', false);
      });
      chip.append(label, remove);
      attachmentPreview.appendChild(chip);
    });
  }

  async function fileToBase64(file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
  }

  async function prepareAttachments() {
    const prepared = [];
    for (const file of pendingFiles) {
      const mimeType = fileMimeType(file);
      if (mimeType === 'text/plain') {
        prepared.push({ name: file.name, mimeType: mimeType, size: file.size, text: await file.text() });
      } else {
        prepared.push({ name: file.name, mimeType: mimeType, size: file.size, data: await fileToBase64(file) });
      }
    }
    return prepared;
  }

  let askQueue = Promise.resolve();
  function enqueueAsk(text) {
    const run = askQueue.then(async () => {
      for (let attempt = 0; attempt < 1000 && conversation.isBusy(); attempt++) {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      return conversation.send(text, []);
    });
    askQueue = run.then(() => undefined, () => undefined);
    return run;
  }
  window.BVTAiChat = {
    open: function () { setOpen(true); },
    isOpen: function () { return panel.classList.contains('open'); },
    ask: function (prompt) {
      const text = String(prompt == null ? '' : prompt).trim();
      if (!text) return Promise.resolve(false);
      setOpen(true);
      return enqueueAsk(text);
    }
  };

  async function sendMessage() {
    const text = input.value.trim();
    if ((!text && !pendingFiles.length) || conversation.isBusy() || preparingFiles) return;
    preparingFiles = true;
    sendButton.disabled = true;
    cameraButton.disabled = true;
    filesButton.disabled = true;
    try {
      const attachments = await prepareAttachments();
      input.value = '';
      input.style.height = 'auto';
      pendingFiles = [];
      renderPendingFiles();
      setAttachmentStatus('', false);
      const outgoingText = replyTarget ? 'Trả lời tin nhắn của trợ lý:\n> ' + replyTarget.replace(/\n/g,'\n> ') + '\n\n' + text : text;
      replyTarget = ''; replyContext.classList.remove('show');
      await conversation.send(outgoingText, attachments);
    } catch (_) {
      setAttachmentStatus('Không đọc được tệp. Hãy chọn lại ảnh hoặc tài liệu rồi thử lại.', true);
    } finally {
      preparingFiles = false;
      cameraButton.disabled = false;
      filesButton.disabled = false;
      sendButton.disabled = conversation.isBusy();
      if (!conversation.isBusy()) input.focus();
    }
  }
  paintHistory();
})();
