/* Menu 1.4 UI: HSK search, character selection, stroke-by-stroke playback and touch quiz. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('menu14-stroke-tool');
  if (!root || !window.BVTMenu14StrokeEngine) return;
  const engine = window.BVTMenu14StrokeEngine();
  const els = {
    search: $('menu14-search'), level: $('menu14-level'), count: $('menu14-count'),
    results: $('menu14-results'), workspace: $('menu14-workspace'),
    word: $('menu14-selected-word'), meta: $('menu14-selected-meta'),
    picker: $('menu14-char-picker'), model: $('menu14-model'), quiz: $('menu14-quiz'),
    step: $('menu14-step-status'), quizStatus: $('menu14-quiz-status'),
    status: $('menu14-status'), play: $('menu14-play'), prev: $('menu14-prev'),
    next: $('menu14-next'), startQuiz: $('menu14-start-quiz')
  };
  let words = [], activeWord = null, activeChars = [], activeCharIndex = 0, initialized = false;
  let writerHandle = null, quizHandle = null, strokeCount = 0, shownStroke = -1;
  let searchTimer = null, selectionToken = 0;
  function setStatus(message, kind) {
    els.status.textContent = message;
    els.status.className = 'smallprint' + (kind ? ' menu14-status-' + kind : '');
  }
  function hanziChars(value) { return engine.extractHanzi(value); }
  const levelDigit = { '一':1, '二':2, '三':3, '四':4, '五':5, '六':6, '七':7, '八':8, '九':9 };
  function levelNumbers(value) {
    const text = String(value || '');
    const range = text.match(/([七])\s*[-–—~～至]\s*([九])级/);
    if (range) return [7, 8, 9];
    return [...text.matchAll(/([一二三四五六七八九])级/g)].map(match => levelDigit[match[1]]);
  }
  function levelLabel(value) {
    const text = String(value || '');
    if (/七\s*[-–—~～至]\s*九级/.test(text)) return 'HSK 7–9';
    const numbers = levelNumbers(text);
    return numbers.length ? 'HSK ' + numbers.join(' · ') : text;
  }
  function levelMatches(row, selected) {
    if (selected === 'all') return true;
    const wanted = levelNumbers(selected), actual = levelNumbers(row && row.level);
    return wanted.length && actual.length ? wanted.some(level => actual.includes(level)) : String(row && row.level) === String(selected);
  }
  function fitActiveWriters() {
    try { writerHandle && writerHandle.fit(); } catch (_) {}
    try { quizHandle && quizHandle.fit(); } catch (_) {}
  }
  if (typeof ResizeObserver === 'function') {
    const fitObserver = new ResizeObserver(fitActiveWriters);
    fitObserver.observe(els.model); fitObserver.observe(els.quiz);
  }
  window.addEventListener('resize', fitActiveWriters, { passive: true });
  function makeButton(label, className, action) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = className; button.textContent = label;
    button.addEventListener('click', action); return button;
  }
  function renderResults(query) {
    const q = String(query || '').trim(); els.results.replaceChildren();
    if (!q) { els.count.textContent = words.length.toLocaleString('vi-VN') + ' từ trong chỉ mục HSK'; return; }
    const level = els.level.value;
    const matches = words.filter(row => levelMatches(row, level) && row.word.includes(q)).slice(0, 24);
    els.count.textContent = matches.length ? 'Hiển thị ' + matches.length + ' kết quả phù hợp' : 'Không tìm thấy từ trong cấp độ đang chọn';
    matches.forEach(row => {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'menu14-result';
      const left = document.createElement('span'), word = document.createElement('b'), detail = document.createElement('small');
      word.textContent = row.word; detail.textContent = levelLabel(row.level); left.append(word, detail);
      const action = document.createElement('span'); action.className = 'suggestion-add'; action.textContent = 'Chọn →';
      btn.append(left, action); btn.addEventListener('click', () => selectWord(row)); els.results.appendChild(btn);
    });
    if (!matches.length && hanziChars(q).length) els.results.appendChild(makeButton('Luyện chữ nhập trực tiếp: ' + q, 'menu14-result', () => selectWord({ word:q, level:'Tự nhập', id:null })));
  }
  function stopWriters() {
    try { writerHandle?.pause(); } catch (_) {}
    try { quizHandle?.cancelQuiz(); } catch (_) {}
    writerHandle?.destroy(); quizHandle?.destroy(); writerHandle = null; quizHandle = null;
  }
  function renderCharacterPicker() {
    els.picker.replaceChildren();
    activeChars.forEach((char, index) => {
      const btn = makeButton(char, 'stroke-char-button' + (index === activeCharIndex ? ' active' : ''), () => loadCharacter(index));
      btn.setAttribute('aria-pressed', index === activeCharIndex ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Chữ ' + char + ', vị trí ' + (index + 1)); els.picker.appendChild(btn);
    });
  }
  async function loadCharacter(index) {
    const token = ++selectionToken, char = activeChars[index]; activeCharIndex = index;
    stopWriters(); renderCharacterPicker(); els.model.replaceChildren();
    els.quiz.innerHTML = '<span class="stroke-fallback-char">✍</span>';
    els.play.disabled = els.prev.disabled = els.next.disabled = els.startQuiz.disabled = true;
    els.step.textContent = 'Đang tải dữ liệu chữ ' + char + '…';
    els.quizStatus.textContent = 'Bắt đầu luyện để viết từng nét bằng ngón tay.';
    try {
      const info = await engine.getCharacterInfo(char), rect = els.model.getBoundingClientRect();
      const size = Math.max(150, Math.floor(Math.min(rect.width || 240, 280)));
      const handle = await engine.createWriter(els.model, char, {
        width:size,height:size,padding:8,showOutline:true,strokeAnimationSpeed:1,
        delayBetweenStrokes:260,strokeColor:'#b91c1c',outlineColor:'#cbd5e1'
      });
      if (token !== selectionToken) { handle.destroy(); return; }
      writerHandle = handle; handle.fit(); strokeCount = handle.data.strokes.length; shownStroke = -1;
      els.step.textContent = char + ' · ' + strokeCount + ' nét · Chưa phát nét nào';
      els.play.disabled = false; els.next.disabled = strokeCount === 0;
      els.prev.disabled = true; els.startQuiz.disabled = false;
      els.meta.textContent = (activeWord.level === 'Tự nhập' ? 'Chữ nhập trực tiếp' : levelLabel(activeWord.level)) +
        (info ? ' · ' + info.strokeCount + ' nét theo chỉ mục' : '');
    } catch (error) {
      if (token !== selectionToken) return;
      els.model.textContent = char; els.step.textContent = 'Không tải được dữ liệu nét cho chữ ' + char + '.';
      els.quizStatus.textContent = 'Hãy thử lại hoặc kiểm tra kết nối.';
      setStatus(error && error.message ? error.message : 'Lỗi tải dữ liệu nét.', 'error');
    }
  }
  async function selectWord(row) {
    const chars = hanziChars(row.word);
    if (!chars.length) { setStatus('Không tìm thấy chữ Hán trong mục đã chọn.', 'error'); return; }
    activeWord = row; activeChars = chars; activeCharIndex = 0;
    els.workspace.hidden = false; els.word.textContent = row.word;
    els.meta.textContent = row.level === 'Tự nhập' ? 'Chữ nhập trực tiếp' : levelLabel(row.level);
    renderCharacterPicker(); await loadCharacter(0);
    els.workspace.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function playAll() {
    if (!writerHandle) return;
    shownStroke = strokeCount - 1;
    els.step.textContent = activeChars[activeCharIndex] + ' · Đang phát toàn bộ ' + strokeCount + ' nét theo thứ tự.';
    writerHandle.replay(); els.prev.disabled = false; els.next.disabled = true;
  }
  function showStroke(index) {
    if (!writerHandle || index < 0 || index >= strokeCount) return;
    shownStroke = index; const writer = writerHandle.writer;
    try {
      writer.animateStroke(index, { onComplete: function () {
        if (writerHandle && shownStroke === index) els.step.textContent = activeChars[activeCharIndex] + ' · Nét ' + (index + 1) + '/' + strokeCount;
      }});
    } catch (_) { els.step.textContent = 'Không thể phát riêng nét này. Hãy dùng nút Xem toàn bộ.'; return; }
    els.step.textContent = activeChars[activeCharIndex] + ' · Đang xem nét ' + (index + 1) + '/' + strokeCount;
    els.prev.disabled = index === 0; els.next.disabled = index >= strokeCount - 1;
  }
  els.play.addEventListener('click', playAll);
  els.prev.addEventListener('click', () => showStroke(shownStroke - 1));
  els.next.addEventListener('click', () => showStroke(shownStroke + 1));
  els.startQuiz.addEventListener('click', async () => {
    if (!activeChars[activeCharIndex]) return;
    const token = selectionToken, char = activeChars[activeCharIndex];
    try {
      quizHandle?.destroy(); quizHandle = null; els.quiz.replaceChildren();
      els.quizStatus.textContent = 'Đang chuẩn bị vùng luyện viết…';
      const rect = els.quiz.getBoundingClientRect(), size = Math.max(150, Math.floor(Math.min(rect.width || 240, 280)));
      const handle = await engine.createQuiz(els.quiz, char, {
        width:size,height:size,padding:8,showCharacter:false,showOutline:false,
        strokeColor:'#15803d',drawingColor:'#202938',drawingWidth:5,strokeAnimationSpeed:1
      }, {
        showHintAfterMisses:2,
        onCorrectStroke:data => { if(token===selectionToken) els.quizStatus.textContent='Chính xác nét '+(data.strokeNum+1)+'. Còn '+data.strokesRemaining+' nét.'; },
        onMistake:data => { if(token===selectionToken) els.quizStatus.textContent='Chưa đúng nét '+(data.strokeNum+1)+'. Thử lại theo hướng dẫn.'; },
        onComplete:data => { if(token===selectionToken) { els.quizStatus.textContent='Hoàn thành chữ '+char+'! Số lần viết sai: '+data.totalMistakes+'.'; els.startQuiz.textContent='↻ Luyện lại'; } }
      });
      if (token !== selectionToken) { handle.destroy(); return; }
      quizHandle = handle; handle.fit(); els.quizStatus.textContent = 'Bắt đầu viết nét đầu tiên bằng ngón tay hoặc bút cảm ứng.';
      els.startQuiz.textContent = '↻ Bắt đầu lại';
    } catch (error) { if(token===selectionToken) els.quizStatus.textContent=error.message||'Không thể bắt đầu luyện viết.'; }
  });
  els.search.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer=setTimeout(()=>renderResults(els.search.value),100); });
  els.level.addEventListener('change', () => renderResults(els.search.value));
  async function init() {
    if (initialized) return;
    initialized = true;
    try {
      const index = await engine.loadIndex(); words = index.words || [];
      els.count.textContent = words.length.toLocaleString('vi-VN') + ' từ · ' + (index.characters||[]).length.toLocaleString('vi-VN') + ' chữ Hán';
      setStatus('Sẵn sàng. Dữ liệu thứ tự nét sẽ được tải theo từng chữ để tiết kiệm dung lượng.');
      renderResults('');
    } catch (error) {
      initialized = false;
      setStatus('Không tải được chỉ mục HSK: ' + (error.message||'lỗi không xác định'), 'error');
      els.count.textContent = 'Lỗi tải dữ liệu';
    }
  }
  const strokesTab = $('menu1-tab-strokes');
  const strokesPanel = $('menu1-panel-strokes');
  if (strokesPanel && !strokesPanel.hidden) init();
  else if (strokesTab) strokesTab.addEventListener('click', init);
  else init();
})();
