(function (win, doc) {
  'use strict';
  const DATA_URL = './data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261220-remediation-a';
  const PAGE_SIZE = 10;
  const LEVELS = [
    { value: 'all', label: 'Tất cả', count: 593 },
    { value: '1', label: 'HSK 1', count: 70 },
    { value: '2', label: 'HSK 2', count: 78 },
    { value: '3', label: 'HSK 3', count: 96 },
    { value: '4', label: 'HSK 4', count: 95 },
    { value: '5', label: 'HSK 5', count: 70 },
    { value: '6', label: 'HSK 6', count: 50 },
    { value: '7-9', label: 'HSK 7–9', count: 134 }
  ];
  const LEVEL_COUNTS = { '1': 70, '2': 78, '3': 96, '4': 95, '5': 70, '6': 50, '7-9': 134 };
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
  const root = doc.getElementById('hsk-grammar-browser');
  if (!root) return;
  const $ = (selector) => root.querySelector(selector);
  const escapeHtml = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&'+'amp;').replace(/</g, '&'+'lt;').replace(/>/g, '&'+'gt;')
    .replace(/\"/g, '&'+'quot;').replace(/'/g, '&#39;');
  const TONE_MARKS = { '\u0304': 1, '\u0301': 2, '\u030C': 3, '\u0300': 4 };
  function firstSyllableTone(pinyin) {
    const text = String(pinyin == null ? '' : pinyin).normalize('NFD');
    const syllable = text.split(/[^\p{L}\u0300-\u036f]+/u).find(Boolean);
    if (!syllable) return 0;
    for (const ch of syllable) {
      const tone = TONE_MARKS[ch];
      if (tone) return tone;
    }
    return /\p{L}/u.test(syllable) ? 5 : 0;
  }
  function toneMatches(record, tone) {
    if (tone === null || tone === undefined) return true;
    return firstSyllableTone(record && record.grammarPinyin) === Number(tone);
  }
  function normalize(value) {
    return String(value == null ? '' : value).normalize('NFKC').toLocaleLowerCase('vi').normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }
  function levelLabel(level) { return String(level) === '7-9' ? 'HSK 7–9' : 'HSK ' + level; }
  function categoryKey(record) {
    return [record.category, record.subcategory, record.detail]
      .map((part) => typeof part === 'string' ? part.trim() : '')
      .filter(Boolean).join(' › ');
  }
  function categoryParts(record) {
    return [record.category, record.subcategory, record.detail]
      .map((part) => typeof part === 'string' ? part.trim() : '')
      .filter(Boolean);
  }
  function categoryPrefixes(record) {
    const parts = categoryParts(record), prefixes = [];
    for (let index = 1; index <= parts.length; index += 1) prefixes.push(parts.slice(0, index).join(' › '));
    return prefixes;
  }
  function categoryMatches(record, selected) {
    if (!selected || selected === 'all') return true;
    const key = categoryKey(record);
    return key === selected || key.startsWith(selected + ' › ');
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
  function searchText(record) {
    return normalize([record.id, '#' + record.id, record.grammar, record.grammarPinyin, record.grammarVi, record.category, record.subcategory, record.detail, categoryKey(record), categoryViHint(record),
      ...normalizeExamples(record).map(function (ex) { return [ex.zh, ex.pinyin, ex.vi].filter(Boolean).join(' '); })].join(' '));
  }
  function scopeLevels(selected, includeLower) {
    if (selected === 'all') return null;
    if (selected === '7-9') return includeLower ? [1, 2, 3, 4, 5, 6, '7-9'] : ['7-9'];
    const n = Number(selected);
    if (!Number.isFinite(n) || n < 1) return [1];
    if (includeLower) return Array.from({ length: n }, (_, i) => i + 1);
    return [n];
  }
  function scopeCount(selected, includeLower) {
    if (selected === 'all') return 593;
    return scopeLevels(selected, includeLower).reduce((sum, level) => sum + (LEVEL_COUNTS[String(level)] || 0), 0);
  }
  function buildAiPrompt(record) {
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
  function askAi(record) {
    const prompt = buildAiPrompt(record);
    const findAsk = () => {
      const from = (target) => target && target.BVTAiChat && typeof target.BVTAiChat.ask === 'function'
        ? () => target.BVTAiChat.ask(prompt)
        : (target && target.BVTAiChat && typeof target.BVTAiChat.open === 'function'
          ? () => target.BVTAiChat.open(prompt) : null);
      let found = from(win);
      if (!found) { try { found = from(win.parent); } catch (_) {} }
      return found;
    };
    const immediate = findAsk();
    if (immediate) { immediate(); return; }
    // Widget có thể chưa nạp xong (script defer): chờ tối đa ~3 giây rồi mới báo lỗi.
    let waited = 0;
    const poll = () => {
      const ask = findAsk();
      if (ask) { ask(); setStatus('Đã gửi câu hỏi cách dùng sang AI chat.', false); return; }
      waited += 100;
      if (waited >= 3000) { setStatus('Không mở được AI chat. Hãy hard refresh trang.', true); return; }
      setTimeout(poll, 100);
    };
    setTimeout(poll, 100);
  }
  let records = [], filtered = [], selectedLevel = 'all', includeLower = false, selectedCategory = 'all', selectedStructure = 'all', query = '', selectedTone = null, page = 1, loadPromise = null;
  const list = $('#hsk-grammar-results'), status = $('#hsk-grammar-status'), count = $('#hsk-grammar-count');
  const pageLabel = $('#hsk-grammar-page'), search = $('#hsk-grammar-search'), category = $('#hsk-grammar-category'), structure = $('#hsk-grammar-structure'), scopeHost = $('#hsk-grammar-scope');
  const structureSearch = $('#hsk-grammar-structure-search'), structureList = $('#hsk-grammar-structure-list'), structureClear = $('#hsk-grammar-structure-clear'), changeSearch = $('#hsk-grammar-change-search');
  function setStatus(message, isError) {
    if (!status) return; status.textContent = message || ''; status.classList.toggle('is-error', !!isError);
  }
  function renderLevelButtons() {
    const host = $('#hsk-grammar-levels'); if (!host) return;
    host.innerHTML = LEVELS.map((item) =>
      '<button type="button" class="hsk-grammar-level' + (item.value === selectedLevel ? ' is-active' : '') +
      '" data-grammar-level="' + escapeHtml(item.value) + '" aria-pressed="' + (item.value === selectedLevel ? 'true' : 'false') +
      '"><span>' + escapeHtml(item.label) + '</span><small>' + item.count + ' mục</small></button>').join('');
  }
  function renderScopeControls() {
    if (!scopeHost) return;
    if (selectedLevel === 'all') { scopeHost.hidden = true; scopeHost.innerHTML = ''; return; }
    const onlyCount = scopeCount(selectedLevel, false), cumCount = scopeCount(selectedLevel, true), label = levelLabel(selectedLevel);
    const cumLabel = selectedLevel === '7-9' ? 'HSK 1–6 + HSK 7–9 · ' + cumCount + ' mục' : 'HSK 1 đến ' + label + ' · ' + cumCount + ' mục';
    scopeHost.hidden = false;
    scopeHost.innerHTML = '<span class="hsk-grammar-scope-label">Phạm vi:</span>' +
      '<label class="hsk-grammar-scope-option' + (!includeLower ? ' is-active' : '') + '"><input type="radio" name="hsk-grammar-scope" value="only"' +
      (!includeLower ? ' checked' : '') + '><span>Chỉ ' + escapeHtml(label) + ' · ' + onlyCount + ' mục</span></label>' +
      (selectedLevel === '1' ? '' : '<label class="hsk-grammar-scope-option' + (includeLower ? ' is-active' : '') +
      '"><input type="radio" name="hsk-grammar-scope" value="cumulative"' + (includeLower ? ' checked' : '') +
      '><span>' + escapeHtml(cumLabel) + '</span></label>');
  }
  function renderCategories() {
    if (!category) return;
    const counts = new Map();
    records.forEach((record) => {
      categoryPrefixes(record).forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    });
    const values = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, 'zh'));
    const previous = selectedCategory;
    category.innerHTML = '<option value="all">Tất cả nhóm ngữ pháp</option>' +
      values.map((value) => '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + ' (' + counts.get(value) + ' mục)</option>').join('');
    if (previous !== 'all' && values.includes(previous)) { category.value = previous; selectedCategory = previous; }
    else { category.value = 'all'; selectedCategory = 'all'; }
  }
  function renderStructures() {
    if (structureSearch && structureList) {
      const levels = scopeLevels(selectedLevel, includeLower);
      const q = normalize(query);
      const values = records.filter((record) => !levels || levels.map(String).includes(String(record.level)))
        .filter((record) => {
          if (!q) return true;
          if (/^\d+$/.test(q)) return String(record.id).includes(String(Number(q)));
          return searchText(record).includes(q);
        })
        .slice()
        .sort((a, b) => Number(a.id) - Number(b.id));
      structureList.innerHTML = values.length
        ? values.slice(0, 80).map((record) => {
          const grammar = String(record.grammar || '').trim() || categoryKey(record) || 'Mục phân loại ngữ pháp';
          const pinyin = String(record.grammarPinyin || '').trim();
          return '<button type=\"button\" class=\"hsk-grammar-structure-option' + (String(selectedStructure) === String(record.id) ? ' is-active' : '') +
            '\" role=\"option\" data-grammar-structure-id=\"' + escapeHtml(record.id) + '\">' +
            '<strong><span class=\"hsk-grammar-ordinal\">' + escapeHtml(record.id) + '</span>' +
            '<span class=\"hsk-grammar-level-tag\" data-grammar-level-tag=\"' + escapeHtml(String(record.level)) + '\">' + escapeHtml(levelLabel(record.level)) + '</span>' +
            '<span class=\"hsk-grammar-structure-hanzi\" lang=\"zh\">' + escapeHtml(grammar) + '</span></strong>' +
            '<small><span class=\"hsk-grammar-structure-pinyin\" lang=\"zh-Latn\">' + escapeHtml(pinyin) + '</span></small></button>';
        }).join('') + (values.length > 80
          ? '<div class="hsk-grammar-footer">Hiển thị 80/' + values.length + ' – nhập từ khóa để tìm trong toàn bộ danh sách</div>'
          : '')
        : '<div class="hsk-grammar-empty">Không có cấu trúc khớp lựa chọn.</div>';
      // Once a suggestion is selected, keep the dropdown closed even if iOS blurs the input.
      structureList.hidden = selectedStructure !== 'all' || document.activeElement !== structureSearch;
      if (structureClear) structureClear.hidden = selectedStructure === 'all';
      return;
    }
    if (!structure) return;
    const levels = scopeLevels(selectedLevel, includeLower);
    const previous = selectedStructure;
    const values = records.filter((record) => !levels || levels.map(String).includes(String(record.level)))
      .slice()
      .sort((a, b) => Number(a.id) - Number(b.id));
    structure.innerHTML = '<option value="all">Tất cả cấu trúc</option>' +
      values.map((record) => {
        const grammar = String(record.grammar || '').trim() || categoryKey(record) || 'Mục phân loại ngữ pháp';
        const pinyin = String(record.grammarPinyin || '').trim();
        const label = record.id + ' | ' + levelLabel(record.level) + ' | ' + grammar + (pinyin ? ' | ' + pinyin : '');
        return '<option value="' + escapeHtml(record.id) + '">' + escapeHtml(label) + '</option>';
      }).join('');
    if (previous !== 'all' && values.some((record) => String(record.id) === String(previous))) {
      structure.value = previous;
    } else {
      structure.value = 'all';
      selectedStructure = 'all';
    }
  }
  function renderItem(record, ordinal, totalInFilter) {
    const cat = categoryKey(record), catVi = categoryViHint(record);
    const examples = normalizeExamples(record);
    const grammarLabel = String(record.grammar || '').trim() || cat || 'Mục phân loại ngữ pháp';
    const examplesHtml = examples.length
      ? '<div class="hsk-grammar-examples"><div class="hsk-grammar-examples-title">Câu ví dụ (' + examples.length + ')</div><ol>' +
        examples.map((example, i) => {
          const zh = exampleZh(example), py = examplePinyin(example), vi = exampleVi(example);
          return '<li class="hsk-grammar-example-item">' +
            '<div class="hsk-grammar-ex-zh" lang="zh"><span class="hsk-grammar-example-no">' + (i + 1) + '.</span> ' + escapeHtml(zh) + '</div>' +
            (py ? '<div class="hsk-grammar-ex-py">' + escapeHtml(py) + '</div>' : '') +
            (vi ? '<div class="hsk-grammar-ex-vi">' + escapeHtml(vi) + '</div>' : '') +
            '</li>';
        }).join('') + '</ol></div>'
      : '<p class="hsk-grammar-no-example">Nguồn không kèm câu ví dụ cho mục này.</p>';
    return '<article class="hsk-grammar-item" data-grammar-id="' + escapeHtml(record.id) + '">' +
      '<div class="hsk-grammar-item-meta"><span class="hsk-grammar-ordinal">' + escapeHtml(record.id) + '</span>' +
      '<span class="hsk-grammar-level-tag" data-grammar-level-tag="' + escapeHtml(String(record.level)) + '">' + escapeHtml(levelLabel(record.level)) + '</span>' +
      '</div>' +
      '<h4 class="hsk-grammar-form" lang="zh">' + escapeHtml(grammarLabel) + '</h4>' +
      '<div class="hsk-grammar-lookup-pinyin" lang="zh-Latn">' + escapeHtml(record.grammarPinyin || '') + '</div>' +
      '<div class="hsk-grammar-lookup-vi">' + escapeHtml(record.grammarVi || catVi || 'Chưa có nghĩa tiếng Việt trong dữ liệu nguồn') + '</div>' +
      examplesHtml +
      '<div class="hsk-grammar-item-actions"><button type="button" class="btn tiny" data-grammar-ask="' + escapeHtml(record.id) + '">Hỏi AI về cách dùng</button></div></article>';
  }
  function applyFilters() {
    const levels = scopeLevels(selectedLevel, includeLower);
    const q = normalize(query);
    filtered = records.filter((record) => {
      if (levels && !levels.map(String).includes(String(record.level))) return false;
      if (!categoryMatches(record, selectedCategory)) return false;
      if (selectedStructure !== 'all' && String(record.id) !== String(selectedStructure)) return false;
      if (!toneMatches(record, selectedTone)) return false;
      if (q) {
        if (/^\d+$/.test(q) && String(record.id) !== String(Number(q))) return false;
        if (!/^\d+$/.test(q) && !searchText(record).includes(q)) return false;
      }
      return true;
    });
    filtered.sort((a, b) => Number(a.id) - Number(b.id));
    page = 1; render();
  }
  function render() {
    renderLevelButtons(); renderScopeControls(); renderStructures();
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE) || 1);
    if (page > pages) page = pages; if (page < 1) page = 1;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    if (pageLabel) pageLabel.textContent = 'Trang ' + page + '/' + pages;
    if (list) list.innerHTML = slice.length
      ? slice.map((record, index) => renderItem(record, start + index + 1, total)).join('')
      : '<p class="hsk-grammar-empty">Không có mục ngữ pháp khớp bộ lọc.</p>';
    root.querySelectorAll('[data-grammar-prev]').forEach((btn) => { btn.disabled = page <= 1; });
    root.querySelectorAll('[data-grammar-next]').forEach((btn) => { btn.disabled = page >= pages; });
  }
  function findRecord(id) { return records.find((item) => String(item.id) === String(id)); }
  function loadData() {
    if (loadPromise) return loadPromise;
    loadPromise = fetch(DATA_URL, { cache: 'default' })
      .then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then((data) => {
        records = Array.isArray(data.records) ? data.records : [];
        renderCategories(); applyFilters();
      })
      .catch((err) => {
        loadPromise = null;
        setStatus('Không tải được dữ liệu ngữ pháp. ' + (err && err.message ? err.message : ''), true);
        if (list) list.innerHTML = '<p class="hsk-grammar-empty"><button type="button" class="btn secondary" data-grammar-retry>Thử tải lại</button></p>';
      });
    return loadPromise;
  }
  root.addEventListener('click', (event) => {
    const levelBtn = event.target.closest('[data-grammar-level]');
    if (levelBtn) { selectedLevel = levelBtn.getAttribute('data-grammar-level') || 'all'; includeLower = false; selectedStructure = 'all'; query = ''; if (structureSearch) structureSearch.value = ''; applyFilters(); return; }
    const structureBtn = event.target.closest('[data-grammar-structure-id]');
    if (structureBtn) {
      selectedStructure = structureBtn.getAttribute('data-grammar-structure-id') || 'all';
      const record = findRecord(selectedStructure);
      if (record && structureSearch) {
        structureSearch.value = record.id + ' | ' + levelLabel(record.level) + ' | ' + (record.grammar || '');
        query = '';
      }
      if (structureClear) structureClear.hidden = selectedStructure === 'all';
      root.classList.toggle('has-selected-grammar', selectedStructure !== 'all');
      if (changeSearch) changeSearch.hidden = selectedStructure === 'all';
      applyFilters();
      // Show the selected grammar card immediately; this is especially important on narrow mobile screens.
      if (structureList) structureList.hidden = true;
      const selectedCard = list && list.querySelector('[data-grammar-id="' + selectedStructure + '"]');
      if (selectedCard && typeof selectedCard.scrollIntoView === 'function') {
        selectedCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (event.target.closest('[data-grammar-prev]')) { if (page > 1) { page -= 1; render(); } return; }
    if (event.target.closest('[data-grammar-next]')) {
      const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE) || 1);
      if (page < pages) { page += 1; render(); } return;
    }
    if (event.target.closest('[data-grammar-retry]')) { loadData(); return; }
    const askBtn = event.target.closest('[data-grammar-ask]');
    if (askBtn) { const record = findRecord(askBtn.getAttribute('data-grammar-ask')); if (record) askAi(record); }
  });
  root.addEventListener('change', (event) => {
    const t = event.target;
    if (t && t.name === 'hsk-grammar-scope') { includeLower = t.value === 'cumulative'; applyFilters(); }
    if (t && t.id === 'hsk-grammar-category') { selectedCategory = t.value || 'all'; applyFilters(); }
    if (t && t.id === 'hsk-grammar-structure') { selectedStructure = t.value || 'all'; applyFilters(); }
  });
  const tonePicker = $('#hsk-grammar-tone-picker');
  const toneButtons = tonePicker ? Array.from(tonePicker.querySelectorAll('[data-hsk-tone]')) : [];
  function syncToneButtons() {
    toneButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.hskTone) === selectedTone));
    });
  }
  toneButtons.forEach((button) => button.addEventListener('click', () => {
    const next = Number(button.dataset.hskTone);
    selectedTone = selectedTone === next ? null : next;
    syncToneButtons();
    applyFilters();
  }));
  if (search) search.addEventListener('input', () => { query = search.value || ''; applyFilters(); });
  if (structureSearch) {
    structureSearch.addEventListener('focus', () => { if (structureList) structureList.hidden = false; });
    structureSearch.addEventListener('input', () => {
      if (selectedStructure !== 'all') selectedStructure = 'all';
      query = structureSearch.value || '';
      if (structureClear) structureClear.hidden = true;
      applyFilters();
      if (structureList) structureList.hidden = false;
    });
  }
  if (structureClear) structureClear.addEventListener('click', () => {
    // Clear the typed query without unexpectedly clearing a selected grammar card.
    if (selectedStructure !== 'all') return;
    query = '';
    if (structureSearch) structureSearch.value = '';
    structureClear.hidden = true;
    if (structureList) structureList.hidden = true;
    applyFilters();
  });
  if (changeSearch) changeSearch.addEventListener('click', () => {
    selectedStructure = 'all';
    query = '';
    if (structureSearch) structureSearch.value = '';
    if (structureClear) structureClear.hidden = true;
    if (structureList) structureList.hidden = true;
    root.classList.remove('has-selected-grammar');
    changeSearch.hidden = true;
    applyFilters();
    if (structureSearch) structureSearch.focus();
  });
  const reset = $('#hsk-grammar-reset');
  if (reset) reset.addEventListener('click', () => {
    selectedLevel = 'all'; includeLower = false; selectedCategory = 'all'; selectedStructure = 'all'; query = '';
    if (search) search.value = ''; if (category) category.value = 'all'; if (structure) structure.value = 'all';
    if (structureSearch) structureSearch.value = ''; if (structureList) structureList.hidden = true; if (structureClear) structureClear.hidden = true;
    root.classList.remove('has-selected-grammar'); if (changeSearch) changeSearch.hidden = true;
    selectedTone = null; syncToneButtons();
    applyFilters();
  });
  renderLevelButtons(); loadData();
  win.BVTHskGrammarBrowser = {
    reload: () => { loadPromise = null; return loadData(); },
    getFilteredCount: () => filtered.length,
    getFilteredIds: () => filtered.map((record) => record.id),
    getStructureIds: () => {
      const levels = scopeLevels(selectedLevel, includeLower);
      return records.filter((record) => !levels || levels.map(String).includes(String(record.level)))
        .map((record) => record.id).sort((a, b) => Number(a) - Number(b));
    },
    getCategoryCount: (value) => records.filter((record) => categoryMatches(record, value)).length,
    getCategoryPrefixes: () => Array.from(new Set(records.flatMap(categoryPrefixes))).sort((a, b) => a.localeCompare(b, 'zh')),
    setCategory: (value) => { selectedCategory = value || 'all'; page = 1; applyFilters(); },
    setStructure: (value) => { selectedStructure = value || 'all'; page = 1; if (structureSearch) structureSearch.value = value === 'all' ? '' : String(value); applyFilters(); },
    setQuery: (value) => { query = String(value || ''); if (structureSearch) structureSearch.value = query; if (search) search.value = query; page = 1; applyFilters(); },
    setLevel: (value) => { selectedLevel = value || 'all'; includeLower = false; selectedStructure = 'all'; query = ''; if (structureSearch) structureSearch.value = ''; page = 1; applyFilters(); renderScopeControls(); },
    setIncludeLower: (value) => { includeLower = !!value; page = 1; applyFilters(); },
    reset: () => { selectedLevel = 'all'; includeLower = false; selectedCategory = 'all'; selectedStructure = 'all'; query = ''; selectedTone = null; syncToneButtons(); if (search) search.value = ''; if (category) category.value = 'all'; if (structure) structure.value = 'all'; if (structureSearch) structureSearch.value = ''; if (structureList) structureList.hidden = true; if (structureClear) structureClear.hidden = true; page = 1; applyFilters(); },
    getRecordCount: () => records.length,
    setTone: (value) => { selectedTone = value === null || value === undefined || value === '' ? null : Number(value); syncToneButtons(); page = 1; applyFilters(); },
    getTone: () => selectedTone,
    firstSyllableTone
  };
})(window, document);
