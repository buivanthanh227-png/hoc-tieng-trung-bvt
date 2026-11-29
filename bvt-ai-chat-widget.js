/* BVT AI Tutor widget. Shadow DOM isolates it from all existing BVT menus. */
(() => {
  'use strict';
  const DEFAULT_CONFIG = {
    endpoint: 'https://bvt-ai-tutor.buivanthanh227.workers.dev',
    title: 'Trợ lý AI Học Tiếng Trung!',
    storageKey: 'bvt-ai-tutor-history-v1',
    maxStoredMessages: 30,
    timeoutMs: 50000
  };
  const API_MAX_ITEMS = 6;
  const API_CLIP_CHARS = 900;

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

  // Mỗi cặp phải liền kề trong dữ liệu gốc. Phần tử lỗi không được lọc rồi ghép xuyên qua.
  function fromStored(raw, max) {
    if (!Array.isArray(raw)) return [];
    const chunks = [];
    for (let i = 0; i < raw.length;) {
      const user = raw[i];
      if (!user || typeof user !== 'object' || user.role !== 'user' ||
          typeof user.text !== 'string' || !user.text.trim()) { i++; continue; }
      const next = raw[i + 1], text = user.text.trim();
      if (user.state === 'pending') {
        chunks.push([{ role: 'user', text: text, state: 'failed' },
          { role: 'error', text: 'Lượt hỏi trước chưa hoàn tất. Bạn có thể gửi lại câu hỏi.' }]);
        i++;
      } else if (user.state === 'failed') {
        const errorText = next && next.role === 'error' && typeof next.text === 'string' && next.text.trim()
          ? next.text.trim() : 'Lượt hỏi trước chưa hoàn tất. Bạn có thể gửi lại câu hỏi.';
        chunks.push([{ role: 'user', text: text, state: 'failed' }, { role: 'error', text: errorText }]);
        i += next && next.role === 'error' ? 2 : 1;
      } else if (user.state === 'ok' || typeof user.state === 'undefined') {
        if (next && next.role === 'model' && typeof next.text === 'string' && next.text.trim()) {
          chunks.push([{ role: 'user', text: text, state: 'ok' }, { role: 'model', text: next.text.trim() }]);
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
      if (!user || user.role !== 'user' || typeof user.text !== 'string' || !user.text.trim()) { i++; continue; }
      const text = user.text.trim();
      if (user.state === 'pending') {
        chunks.push([{ role: 'user', text: text, state: 'pending' }]);
        i++;
      } else if (user.state === 'failed' && next && next.role === 'error' && typeof next.text === 'string') {
        chunks.push([{ role: 'user', text: text, state: 'failed' }, { role: 'error', text: next.text }]);
        i += 2;
      } else if (user.state === 'ok' && next && next.role === 'model' && typeof next.text === 'string') {
        chunks.push([{ role: 'user', text: text, state: 'ok' }, { role: 'model', text: next.text }]);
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
    async function send(rawText) {
      const text = String(rawText == null ? '' : rawText).trim();
      if (!text || busy) return false;
      if (!opts.endpoint || !/^https:\/\/.+/i.test(opts.endpoint)) {
        entries.push({ role: 'error', text: 'Giao diện đã sẵn sàng nhưng chưa kết nối máy chủ Gemini. Cần triển khai Cloudflare Worker và cấu hình endpoint trước khi sử dụng.' });
        notify();
        return false;
      }
      const requestEpoch = epoch, turnId = ++turnSeq;
      const payload = { message: text, history: buildApiHistory(entries), context: safeContext() };
      entries.push({ role: 'user', text: text, state: 'pending', turnId: turnId });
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
  style.textContent = '.launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2147483000;width:58px;height:58px;border:0;border-radius:50%;background:#1769e0;color:#fff;box-shadow:0 8px 26px #0f3d8b40;display:grid;place-items:center;cursor:pointer;font:600 13px system-ui;transition:transform .18s}.launcher:hover{transform:translateY(-2px)}.launcher svg{width:27px;height:27px}.panel{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 72px);z-index:2147483000;width:min(390px,calc(100vw - 28px));height:min(650px,calc(100dvh - 112px));min-height:360px;background:#fff;border:1px solid #dce5f2;border-radius:18px;box-shadow:0 18px 55px #142b4b30;display:none;overflow:hidden;color:#17243a;font:14px/1.45 system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}.panel.open{display:flex;flex-direction:column}.head{display:flex;align-items:center;gap:10px;padding:13px 14px;background:linear-gradient(120deg,#1558c9,#287fe9);color:white}.avatar{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#ffffff25}.avatar svg{width:22px;height:22px}.head-copy{min-width:0;flex:1}.head-title{font-size:14px;font-weight:750}.head-sub{font-size:11px;opacity:.88;margin-top:3px}.head-actions{display:flex;gap:5px}.icon-btn{width:32px;height:32px;border:0;border-radius:9px;background:#ffffff1c;color:#fff;display:grid;place-items:center;cursor:pointer;font-size:19px}.messages{flex:1;min-height:0;overflow:auto;padding:14px 12px 10px;background:#f6f8fc;display:flex;flex-direction:column;gap:11px;overscroll-behavior:contain}.msg{max-width:90%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.55}.msg.assistant{align-self:flex-start;background:#fff;border:1px solid #e5eaf2;border-top-left-radius:5px;color:#24344c}.msg.user{align-self:flex-end;background:#1769e0;color:#fff;border-top-right-radius:5px}.msg.error{border-color:#fecaca;background:#fff7f7;color:#991b1b}.suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 12px 10px;background:#f6f8fc}.suggestion{border:1px solid #c9daf6;background:#fff;color:#1558c9;border-radius:18px;padding:7px 10px;font:12px system-ui;cursor:pointer}.composer{background:#fff;border-top:1px solid #e8edf4;padding:10px 11px calc(10px + env(safe-area-inset-bottom))}.compose-row{display:flex;align-items:flex-end;gap:8px;border:1px solid #d7dfeb;border-radius:14px;padding:7px 8px 7px 11px}.compose-row:focus-within{border-color:#6da1ef;box-shadow:0 0 0 3px #1769e014}textarea{flex:1;resize:none;min-height:38px;max-height:110px;border:0;outline:0;background:transparent;color:#17243a;font:13px/1.45 system-ui;padding:8px 0}textarea::placeholder{color:#93a0b2}.send{flex:0 0 36px;width:36px;height:36px;border:0;border-radius:11px;background:#1769e0;color:white;display:grid;place-items:center;cursor:pointer}.send:disabled{opacity:.45;cursor:wait}.send svg{width:17px;height:17px}.foot{display:flex;justify-content:space-between;align-items:center;padding:6px 3px 0;color:#8a96a8;font-size:10px}.clear{border:0;background:transparent;color:#64748b;font:11px system-ui;cursor:pointer}.typing{display:inline-flex;gap:4px}.typing i{width:5px;height:5px;border-radius:50%;background:#8ca1bd;animation:bvt-bounce 1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes bvt-bounce{0%,60%,100%{transform:translateY(0);opacity:.55}30%{transform:translateY(-4px);opacity:1}}@media(max-width:520px){.panel{right:8px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 68px);width:calc(100vw - 16px);height:min(72dvh,640px);min-height:340px;border-radius:16px}.launcher{right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:54px;height:54px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}';
  style.textContent += "\n.launcher{width:auto;height:58px;min-width:58px;max-width:calc(100vw - 28px);padding:5px 15px 5px 5px;border:1px solid #d7e3f3;border-radius:34px;background:#fff;color:#173052;display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;box-shadow:0 8px 28px #0f3d8b35}\n.launcher-icon{width:46px;height:46px;flex:0 0 46px;border-radius:50%;background:#1769e0;color:#fff;display:grid;place-items:center}\n.launcher-icon svg{width:23px;height:23px}\n.launcher-copy{display:flex;flex-direction:column;gap:2px;min-width:0;white-space:nowrap}\n.launcher-title{font-size:12px;font-weight:800;line-height:1.25;color:#173052}\n.launcher-sub{font-size:10px;font-weight:500;line-height:1.25;color:#64748b}\n.msg{white-space:normal}\n.msg p{margin:0 0 7px}\n.msg p:last-child{margin-bottom:0}\n.msg h3{font-size:13px;line-height:1.35;margin:2px 0 7px;font-weight:800;color:#18365d}\n.msg ul,.msg ol{margin:2px 0 8px;padding-left:20px}\n.msg li{margin:3px 0}\n.msg blockquote{margin:3px 0 8px;padding:5px 9px;border-left:3px solid #91b4e8;background:#f4f7fc;color:#52647d;border-radius:0 7px 7px 0}\n.msg code{padding:1px 4px;border-radius:4px;background:#edf2f8;font:12px ui-monospace,SFMono-Regular,Consolas,monospace}\n.msg hr{border:0;border-top:1px solid #e1e7f0;margin:7px 0}\n@media(max-width:520px){.launcher{width:auto;height:56px;max-width:calc(100vw - 24px);padding-right:12px}.launcher-icon{width:44px;height:44px;flex-basis:44px}.launcher-title{font-size:11px}.launcher-sub{font-size:9px}}\n@media(max-height:520px){.panel{height:calc(100dvh - 92px);min-height:260px}}\n";
  style.textContent += '\n.msg.user.failed{opacity:.82;border:1px dashed #fca5a5}';
  shadow.appendChild(style);

  const markup = document.createElement('div');
  markup.innerHTML = '<button class="launcher" type="button" aria-label="Mở Trợ lý AI Học Tiếng Trung" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8v3a3 3 0 0 0 3 3h1v-6H5"/><path d="M12 3a8 8 0 0 1 8 8v3a3 3 0 0 1-3 3h-1v-6h3"/><path d="M9 20h6"/></svg></button><section class="panel" role="dialog" aria-label="Trợ lý AI Học Tiếng Trung" aria-modal="false"><header class="head"><div class="avatar">AI</div><div class="head-copy"><div class="head-title"></div><div class="head-sub">● Trợ giảng tiếng Trung BVT</div></div><div class="head-actions"><button class="icon-btn minimize" type="button" aria-label="Thu nhỏ">−</button><button class="icon-btn close" type="button" aria-label="Đóng">×</button></div></header><div class="messages" aria-live="polite" aria-relevant="additions"></div><div class="suggestions"><button class="suggestion" type="button">Cách dùng 什么 đặt câu</button><button class="suggestion" type="button">Phân biệt 是 và 有</button><button class="suggestion" type="button">Luyện 4 thanh điệu</button></div><form class="composer"><div class="compose-row"><textarea rows="1" maxlength="1600" placeholder="Nhập câu hỏi tiếng Trung..." aria-label="Nhập câu hỏi"></textarea><button class="send" type="submit" aria-label="Gửi câu hỏi">➤</button></div><div class="foot"><span>AI có thể mắc lỗi; hãy đối chiếu khi cần.</span><button class="clear" type="button">Xóa hội thoại</button></div></form></section>';
  shadow.appendChild(markup);
  const $ = selector => shadow.querySelector(selector);
  const launcher = $('.launcher'), panel = $('.panel'), messagesEl = $('.messages');
  launcher.innerHTML = "<span class=\"launcher-icon\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3a8 8 0 0 0-8 8v3a3 3 0 0 0 3 3h1v-6H5\"/><path d=\"M12 3a8 8 0 0 1 8 8v3a3 3 0 0 1-3 3h-1v-6h3\"/><path d=\"M9 20h6\"/></svg></span><span class=\"launcher-copy\"><span class=\"launcher-title\">Trợ lý AI học tiếng Trung</span><span class=\"launcher-sub\">Xin chào! Nhấn để hỏi tôi</span></span>";
  launcher.setAttribute('aria-label', 'Mở Trợ lý AI học tiếng Trung');
  const form = $('.composer'), input = $('textarea'), sendButton = $('.send');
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
    const pattern = new RegExp("(\\*\\*[^*]+?\\*\\*|" + tick + "[^" + tick + "]+" + tick + "|\\*[^*\\n]+?\\*)", "g");
    let last = 0;
    let match;
    while ((match = pattern.exec(source))) {
      if (match.index > last) target.appendChild(document.createTextNode(source.slice(last, match.index)));
      const token = match[0];
      let element;
      if (token.startsWith("**")) {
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

  function addMessage(role, text, error, failed) {
    const node = document.createElement('div');
    node.className = 'msg ' + (role === 'user' ? 'user' : 'assistant') +
      (error ? ' error' : '') + (failed ? ' failed' : '');
    renderMessageContent(node, text);
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  }
  function paintHistory() {
    messagesEl.replaceChildren();
    const entries = conversation.getEntries();
    sendButton.disabled = conversation.isBusy();
    if (!entries.length) {
      addMessage("model", "Xin chào! Tôi là **Trợ lý AI Học Tiếng Trung BVT**.\n\nBạn muốn học từ vựng, đặt câu, luyện Pinyin hay tìm hiểu ngữ pháp? Hãy gửi câu hỏi, tôi sẽ hướng dẫn bằng tiếng Việt và kèm chữ Hán, Pinyin cùng ví dụ khi phù hợp.");
    } else {
      entries.forEach(item => {
        if (item.role === 'user') addMessage('user', item.text, false, item.state === 'failed');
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
  function setOpen(open) {
    panel.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.style.display = open ? 'none' : 'flex';
    if (open) { paintHistory(); setTimeout(() => input.focus(), 50); }
  }
  launcher.addEventListener('click', () => setOpen(true));
  $('.close').addEventListener('click', () => setOpen(false));
  $('.minimize').addEventListener('click', () => setOpen(false));
  $('.clear').addEventListener('click', () => conversation.clear());
  shadow.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => { input.value = button.textContent; sendMessage(); }));
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
  });
  form.addEventListener('submit', event => { event.preventDefault(); sendMessage(); });

  function sendMessage() {
    const text = input.value.trim();
    if (!text || conversation.isBusy()) return;
    input.value = '';
    input.style.height = 'auto';
    const sending = conversation.send(text);
    if (sending && typeof sending.finally === 'function') {
      sending.finally(() => { if (!conversation.isBusy()) input.focus(); });
    }
  }
  paintHistory();
})();