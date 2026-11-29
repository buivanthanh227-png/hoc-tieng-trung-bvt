/* BVT AI Tutor widget. Shadow DOM isolates it from all existing BVT menus. */
(() => {
  'use strict';
  if (window.__BVT_AI_TUTOR_WIDGET__) return;
  window.__BVT_AI_TUTOR_WIDGET__ = true;
  const CONFIG = Object.assign({
    endpoint: 'https://bvt-ai-tutor.buivanthanh227.workers.dev',
    title: 'Trợ lý AI Học Tiếng Trung!',
    storageKey: 'bvt-ai-tutor-history-v1',
    maxStoredMessages: 30
  }, window.BVT_AI_CHAT_CONFIG || {});

  const host = document.createElement('div');
  host.id = 'bvt-ai-tutor-host';
  host.setAttribute('data-bvt-ai-widget', 'v1');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = '.launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2147483000;width:58px;height:58px;border:0;border-radius:50%;background:#1769e0;color:#fff;box-shadow:0 8px 26px #0f3d8b40;display:grid;place-items:center;cursor:pointer;font:600 13px system-ui;transition:transform .18s}.launcher:hover{transform:translateY(-2px)}.launcher svg{width:27px;height:27px}.panel{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 72px);z-index:2147483000;width:min(390px,calc(100vw - 28px));height:min(650px,calc(100dvh - 112px));min-height:360px;background:#fff;border:1px solid #dce5f2;border-radius:18px;box-shadow:0 18px 55px #142b4b30;display:none;overflow:hidden;color:#17243a;font:14px/1.45 system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}.panel.open{display:flex;flex-direction:column}.head{display:flex;align-items:center;gap:10px;padding:13px 14px;background:linear-gradient(120deg,#1558c9,#287fe9);color:white}.avatar{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#ffffff25}.avatar svg{width:22px;height:22px}.head-copy{min-width:0;flex:1}.head-title{font-size:14px;font-weight:750}.head-sub{font-size:11px;opacity:.88;margin-top:3px}.head-actions{display:flex;gap:5px}.icon-btn{width:32px;height:32px;border:0;border-radius:9px;background:#ffffff1c;color:#fff;display:grid;place-items:center;cursor:pointer;font-size:19px}.messages{flex:1;min-height:0;overflow:auto;padding:14px 12px 10px;background:#f6f8fc;display:flex;flex-direction:column;gap:11px;overscroll-behavior:contain}.msg{max-width:90%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.55}.msg.assistant{align-self:flex-start;background:#fff;border:1px solid #e5eaf2;border-top-left-radius:5px;color:#24344c}.msg.user{align-self:flex-end;background:#1769e0;color:#fff;border-top-right-radius:5px}.msg.error{border-color:#fecaca;background:#fff7f7;color:#991b1b}.suggestions{display:flex;flex-wrap:wrap;gap:7px;padding:0 12px 10px;background:#f6f8fc}.suggestion{border:1px solid #c9daf6;background:#fff;color:#1558c9;border-radius:18px;padding:7px 10px;font:12px system-ui;cursor:pointer}.composer{background:#fff;border-top:1px solid #e8edf4;padding:10px 11px calc(10px + env(safe-area-inset-bottom))}.compose-row{display:flex;align-items:flex-end;gap:8px;border:1px solid #d7dfeb;border-radius:14px;padding:7px 8px 7px 11px}.compose-row:focus-within{border-color:#6da1ef;box-shadow:0 0 0 3px #1769e014}textarea{flex:1;resize:none;min-height:38px;max-height:110px;border:0;outline:0;background:transparent;color:#17243a;font:13px/1.45 system-ui;padding:8px 0}textarea::placeholder{color:#93a0b2}.send{flex:0 0 36px;width:36px;height:36px;border:0;border-radius:11px;background:#1769e0;color:white;display:grid;place-items:center;cursor:pointer}.send:disabled{opacity:.45;cursor:wait}.send svg{width:17px;height:17px}.foot{display:flex;justify-content:space-between;align-items:center;padding:6px 3px 0;color:#8a96a8;font-size:10px}.clear{border:0;background:transparent;color:#64748b;font:11px system-ui;cursor:pointer}.typing{display:inline-flex;gap:4px}.typing i{width:5px;height:5px;border-radius:50%;background:#8ca1bd;animation:bvt-bounce 1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes bvt-bounce{0%,60%,100%{transform:translateY(0);opacity:.55}30%{transform:translateY(-4px);opacity:1}}@media(max-width:520px){.panel{right:8px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 68px);width:calc(100vw - 16px);height:min(72dvh,640px);min-height:340px;border-radius:16px}.launcher{right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:54px;height:54px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}';
  style.textContent += "\n.launcher{width:auto;height:58px;min-width:58px;max-width:calc(100vw - 28px);padding:5px 15px 5px 5px;border:1px solid #d7e3f3;border-radius:34px;background:#fff;color:#173052;display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;box-shadow:0 8px 28px #0f3d8b35}\n.launcher-icon{width:46px;height:46px;flex:0 0 46px;border-radius:50%;background:#1769e0;color:#fff;display:grid;place-items:center}\n.launcher-icon svg{width:23px;height:23px}\n.launcher-copy{display:flex;flex-direction:column;gap:2px;min-width:0;white-space:nowrap}\n.launcher-title{font-size:12px;font-weight:800;line-height:1.25;color:#173052}\n.launcher-sub{font-size:10px;font-weight:500;line-height:1.25;color:#64748b}\n.msg{white-space:normal}\n.msg p{margin:0 0 7px}\n.msg p:last-child{margin-bottom:0}\n.msg h3{font-size:13px;line-height:1.35;margin:2px 0 7px;font-weight:800;color:#18365d}\n.msg ul,.msg ol{margin:2px 0 8px;padding-left:20px}\n.msg li{margin:3px 0}\n.msg blockquote{margin:3px 0 8px;padding:5px 9px;border-left:3px solid #91b4e8;background:#f4f7fc;color:#52647d;border-radius:0 7px 7px 0}\n.msg code{padding:1px 4px;border-radius:4px;background:#edf2f8;font:12px ui-monospace,SFMono-Regular,Consolas,monospace}\n.msg hr{border:0;border-top:1px solid #e1e7f0;margin:7px 0}\n@media(max-width:520px){.launcher{width:auto;height:56px;max-width:calc(100vw - 24px);padding-right:12px}.launcher-icon{width:44px;height:44px;flex-basis:44px}.launcher-title{font-size:11px}.launcher-sub{font-size:9px}}\n@media(max-height:520px){.panel{height:calc(100dvh - 92px);min-height:260px}}\n";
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
  let history = [];
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '[]');
    if (Array.isArray(saved)) history = saved.filter(x => x && ['user','model'].includes(x.role) && typeof x.text === 'string').slice(-CONFIG.maxStoredMessages);
  } catch (_) {}
  function persist() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(history.slice(-CONFIG.maxStoredMessages))); } catch (_) {}
  }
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
    const lines = String(source || "").replace(/\\r\\n?/g, "\\n").split("\\n");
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
      const heading = /^(#{1,3})\\s+(.+)$/.exec(line);
      if (heading) {
        flushParagraph(); closeList();
        const h = document.createElement("h3");
        appendInline(h, heading[2]);
        container.appendChild(h);
        continue;
      }
      const bullet = /^[-*•]\\s+(.+)$/.exec(line);
      if (bullet) { addListItem("ul", bullet[1]); continue; }
      const numbered = /^\\d+[.)]\\s+(.+)$/.exec(line);
      if (numbered) { addListItem("ol", numbered[1]); continue; }
      const quote = /^>\\s?(.*)$/.exec(line);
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

  function addMessage(role, text, error) {
    const node = document.createElement('div');
    node.className = 'msg ' + (role === 'user' ? 'user' : 'assistant') + (error ? ' error' : '');
    renderMessageContent(node, text);
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  }
  function paintHistory() {
    messagesEl.replaceChildren();
    if (!history.length) {
      addMessage("model", "Xin chào! Tôi là **Trợ lý AI Học Tiếng Trung BVT**.\n\nBạn muốn học từ vựng, đặt câu, luyện Pinyin hay tìm hiểu ngữ pháp? Hãy gửi câu hỏi, tôi sẽ hướng dẫn bằng tiếng Việt và kèm chữ Hán, Pinyin cùng ví dụ khi phù hợp.");
    } else {
      history.forEach(item => addMessage(item.role, item.text));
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
  $('.clear').addEventListener('click', () => { history = []; persist(); paintHistory(); });
  shadow.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => { input.value = button.textContent; sendMessage(); }));
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
  });
  form.addEventListener('submit', event => { event.preventDefault(); sendMessage(); });

  async function sendMessage() {
    const text = input.value.trim();
    if (!text || sendButton.disabled) return;
    if (!CONFIG.endpoint || !/^https:\/\/.+/i.test(CONFIG.endpoint)) {
      addMessage('model', 'Giao diện đã sẵn sàng nhưng chưa kết nối máy chủ Gemini. Cần triển khai Cloudflare Worker và cấu hình endpoint trước khi sử dụng.', true);
      return;
    }
    history.push({ role: 'user', text });
    persist();
    addMessage('user', text);
    input.value = '';
    input.style.height = 'auto';
    sendButton.disabled = true;
    const typing = document.createElement('div');
    typing.className = 'msg assistant';
    typing.innerHTML = '<span class="typing" aria-label="Đang suy nghĩ"><i></i><i></i><i></i></span>';
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 50000);
    try {
      const response = await fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: (() => {
            const prior = history.slice(0, -1).slice(-6);
            while (prior.length && prior[0].role !== "user") prior.shift();
            if (prior.length && prior[prior.length - 1].role === "user") prior.pop();
            const compact = [];
            let budget = 2600;
            for (let i = prior.length - 1; i >= 0; i--) {
              const item = prior[i];
              if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") continue;
              const clipped = item.text.trim().slice(-900);
              if (!clipped || clipped.length > budget) break;
              compact.unshift({ role: item.role, text: clipped });
              budget -= clipped.length;
            }
            return compact;
          })(),
          context: currentContext()
        }),
        signal: controller.signal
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
      typing.remove();
      history.push({ role: 'model', text: answer });
      history = history.slice(-CONFIG.maxStoredMessages);
      persist();
      addMessage('model', answer);
    } catch (error) {
      typing.remove();
      addMessage('model', error && error.name === 'AbortError' ? 'Yêu cầu mất quá nhiều thời gian. Bạn hãy thử lại.' : (error.message || 'Không thể kết nối máy chủ AI.'), true);
    } finally {
      clearTimeout(timeout);
      sendButton.disabled = false;
      input.focus();
    }
  }
  paintHistory();
})();