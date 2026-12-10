(function (win, doc) {
  'use strict';

  const DATA_URL = './data/hsk-grammar-3.0-cti-2026-12-10.json';
  const PAGE_SIZE = 15;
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
    .replace(/&/g, '&'+'amp;')
    .replace(/</g, '&'+'lt;')
    .replace(/>/g, '&'+'gt;')
    .replace(/"/g, '&'+'quot;')
    .replace(/'/g, '&#39;');

  function normalize(value) {
    return String(value == null ? '' : value)
      .normalize('NFKC').toLocaleLowerCase('vi').normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }
  function levelLabel(level) { return String(level) === '7-9' ? 'HSK 7–9' : 'HSK ' + level; }
  function categoryKey(record) {
    return [record.category, record.subcategory, record.detail].filter(Boolean).join(' › ');
  }
  function categoryViHint(record) {
    return [record.category, record.subcategory, record.detail].filter(Boolean)
      .map((part) => CATEGORY_VI[part] || part).join(' · ');
  }
  function searchText(record) {
    return normalize([
      record.grammar, record.category, record.subcategory, record.detail, categoryViHint(record),
      ...(Array.isArray(record.examples) ? record.examples : [])
    ].join(' '));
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
  function buildAiPrompt(record, mode) {
    const examples = (record.examples || []).map((example, index) => (index + 1) + '. ' + example).join('\n');
    const category = categoryKey(record);
    const sourceGrammar = String(record.grammar || '').trim() || '(để trống trong nguồn CTI)';
    if (mode === 'translate') {
      return [
        'Bạn là giáo viên tiếng Trung cho người Việt mới học.',
        'Hãy giải thích mục ngữ pháp HSK sau bằng tiếng Việt dễ hiểu, và phiên âm Pinyin (có dấu) cho cấu trúc + từng câu ví dụ.',
        'Trình bày rõ 3 phần: (1) Nghĩa / cách dùng tiếng Việt, (2) Phiên âm Pinyin, (3) Dịch nghĩa các câu ví dụ.',
        'Không thay đổi dữ liệu gốc tiếng Trung; chỉ bổ sung giải thích.',
        'Cấp độ: ' + levelLabel(record.level),
        'Nhóm phân loại (gốc): ' + category,
        'Gợi ý nhóm (VI): ' + categoryViHint(record),
        'Nội dung ngữ pháp gốc: ' + sourceGrammar,
        'Câu ví dụ gốc:', examples || '(không có ví dụ trong nguồn)'
      ].join('\n');
    }
    return [
      'Hãy giải thích mục ngữ pháp HSK này bằng tiếng Việt, phù hợp người mới học.',
      'Cấp độ: ' + levelLabel(record.level),
      'Mục: ' + (record.grammar || category),
      'Nội dung ô ngữ pháp gốc: ' + sourceGrammar,
      'Nhóm: ' + category,
      'Gợi ý nhóm (VI): ' + categoryViHint(record),
      'Ví dụ gốc:', examples || '(không có ví dụ)',
      'Phân biệt rõ dữ liệu gốc trong danh mục và phần giải thích/bổ sung của bạn. Có thể thêm phiên âm Pinyin cho ví dụ.'
    ].join('\n');
  }
  function askAi(record, mode) {
    const prompt = buildAiPrompt(record, mode);
    if (win.BVTAiChat && typeof win.BVTAiChat.open === 'function') {
      win.BVTAiChat.open(prompt);
      return;
    }
    const host = doc.getElementById('bvt-ai-tutor-host');
    const shadow = host && host.shadowRoot;
    if (shadow) {
      const input = shadow.querySelector('textarea');
      const launcher = shadow.querySelector('.launcher');
      const panel = shadow.querySelector('.panel');
      if (panel) panel.classList.add('open');
      if (launcher) {
        launcher.style.display = 'none';
        launcher.setAttribute('aria-expanded', 'true');
      }
      if (input) {
        input.value = prompt;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(function () { input.focus(); }, 60);
      }
      setStatus('Đã mở AI chat đa năng với câu hỏi về mục ngữ pháp này.', false);
      return;
    }
    if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) {
      win.navigator.clipboard.writeText(prompt).then(function () {
        setStatus('Đã chép câu hỏi vào clipboard. Mở AI chat đa năng và dán vào.', false);
      }).catch(function () {
        setStatus('Không mở được AI chat. Hãy dùng widget AI ở góc màn hình.', true);
      });
    } else {
      setStatus('Không mở được AI chat. Hãy dùng widget AI ở góc màn hình.', true);
    }
  }

  let records = [];
  let filtered = [];
  let selectedLevel = 'all';
  let includeLower = false;
  let selectedCategory = 'all';
  let query = '';
  let page = 1;
  let loadPromise = null;
  let loadFailed = false;

  const list = $('#hsk-grammar-results');
  const status = $('#hsk-grammar-status');
  const count = $('#hsk-grammar-count');
  const pageLabel = $('#hsk-grammar-page');
  const search = $('#hsk-grammar-search');
  const category = $('#hsk-grammar-category');
  const scopeHost = $('#hsk-grammar-scope');

  function setStatus(message, isError) {
    if (!status) return;
    status.textContent = message || '';
    status.classList.toggle('is-error', !!isError);
  }
  function renderLevelButtons() {
    const host = $('#hsk-grammar-levels');
    if (!host) return;
    host.innerHTML = LEVELS.map((item) =>
      '<button type="button" class="hsk-grammar-level' +
      (item.value === selectedLevel ? ' is-active' : '') +
      '" data-grammar-level="' + escapeHtml(item.value) +
      '" aria-pressed="' + (item.value === selectedLevel ? 'true' : 'false') + '">' +
      '<span>' + escapeHtml(item.label) + '</span><small>' + item.count + ' mục</small></button>'
    ).join('');
  }
  function renderScopeControls() {
    if (!scopeHost) return;
    if (selectedLevel === 'all') { scopeHost.hidden = true; scopeHost.innerHTML = ''; return; }
    const onlyCount = scopeCount(selectedLevel, false);
    const cumCount = scopeCount(selectedLevel, true);
    const label = levelLabel(selectedLevel);
    const cumLabel = selectedLevel === '7-9'
      ? 'HSK 1–6 + HSK 7–9 · ' + cumCount + ' mục'
      : 'HSK 1 đến ' + label + ' · ' + cumCount + ' mục';
    scopeHost.hidden = false;
    scopeHost.innerHTML =
      '<span class="hsk-grammar-scope-label">Phạm vi:</span>' +
      '<label class="hsk-grammar-scope-option' + (!includeLower ? ' is-active' : '') + '">' +
      '<input type="radio" name="hsk-grammar-scope" value="only"' + (!includeLower ? ' checked' : '') + '>' +
      '<span>Chỉ ' + escapeHtml(label) + ' · ' + onlyCount + ' mục</span></label>' +
      (selectedLevel === '1' ? '' :
        '<label class="hsk-grammar-scope-option' + (includeLower ? ' is-active' : '') + '">' +
        '<input type="radio" name="hsk-grammar-scope" value="cumulative"' + (includeLower ? ' checked' : '') + '>' +
        '<span>' + escapeHtml(cumLabel) + '</span></label>');
  }
  function renderCategories() {
    if (!category) return;
    const values = Array.from(new Set(records.map(categoryKey).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'zh'));
    const previous = selectedCategory;
    category.innerHTML = '<option value="all">Tất cả nhóm ngữ pháp</option>' +
      values.map((value) => '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>').join('');
    if (previous !== 'all' && values.includes(previous)) { category.value = previous; selectedCategory = previous; }
    else { category.value = 'all'; selectedCategory = 'all'; }
  }
  function renderItem(record, ordinal, totalInFilter) {
    const cat = categoryKey(record);
    const catVi = categoryViHint(record);
    const examples = Array.isArray(record.examples) ? record.examples : [];
    const grammarLabel = String(record.grammar || '').trim() || cat || 'Mục phân loại ngữ pháp';
    return '<article class="hsk-grammar-item" data-grammar-id="' + escapeHtml(record.id) + '">' +
      '<div class="hsk-grammar-item-meta">' +
      '<span class="hsk-grammar-ordinal" title="Thứ tự trong bộ lọc hiện tại">' + ordinal + '/' + totalInFilter + '</span>' +
      '<span class="hsk-grammar-level-tag">' + escapeHtml(levelLabel(record.level)) + '</span>' +
      '<span class="hsk-grammar-category" lang="zh">' + escapeHtml(cat || 'Ngữ pháp') + '</span>' +
      '<span class="hsk-grammar-id">#' + escapeHtml(record.id) + '</span></div>' +
      '<h4 class="hsk-grammar-form" lang="zh">' + escapeHtml(grammarLabel) + '</h4>' +
      '<div class="hsk-grammar-help">' +
      '<div class="hsk-grammar-help-row"><span class="hsk-grammar-help-label">Gợi ý nhóm (VI)</span><span class="hsk-grammar-help-value">' + escapeHtml(catVi || '—') + '</span></div>' +
      '<p class="hsk-grammar-help-note">Nội dung gốc chỉ có tiếng Trung. Bấm “Dịch & phiên âm” hoặc “Hỏi AI” để nhận giải thích tiếng Việt và Pinyin (qua AI chat đa năng).</p>' +
      '</div>' +
      (examples.length
        ? '<details class="hsk-grammar-examples"><summary>Xem ' + examples.length + ' câu ví dụ tiếng Trung</summary><ol>' +
          examples.map((example, i) => '<li lang="zh"><span class="hsk-grammar-example-no">' + (i + 1) + '.</span> ' + escapeHtml(example) + '</li>').join('') +
          '</ol></details>'
        : '<p class="hsk-grammar-no-example">Nguồn không kèm câu ví dụ cho mục này.</p>') +
      '<div class="hsk-grammar-item-actions">' +
      '<button type="button" class="btn secondary tiny" data-grammar-translate="' + escapeHtml(record.id) + '">Dịch & phiên âm</button>' +
      '<button type="button" class="btn tiny" data-grammar-ask="' + escapeHtml(record.id) + '">Hỏi AI</button>' +
      '</div></article>';
  }
  function applyFilters() {
    const levels = scopeLevels(selectedLevel, includeLower);
    const q = normalize(query);
    filtered = records.filter((record) => {
      if (levels && !levels.map(String).includes(String(record.level))) return false;
      if (selectedCategory !== 'all' && categoryKey(record) !== selectedCategory) return false;
      if (q && !searchText(record).includes(q)) return false;
      return true;
    });
    filtered.sort((a, b) => Number(a.id) - Number(b.id));
    page = 1;
    render();
  }
  function render() {
    renderLevelButtons();
    renderScopeControls();
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE) || 1);
    if (page > pages) page = pages;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    if (count) {
      count.textContent = total + ' mục ngữ pháp' +
        (selectedLevel !== 'all' ? ' · đánh số 1–' + total + ' trong phạm vi đang xem' : '');
    }
    if (pageLabel) pageLabel.textContent = 'Trang ' + page + '/' + pages;
    if (list) {
      list.innerHTML = slice.length
        ? slice.map((record, index) => renderItem(record, start + index + 1, total)).join('')
        : '<p class="hsk-grammar-empty">Không có mục ngữ pháp khớp bộ lọc.</p>';
    }
    root.querySelectorAll('[data-grammar-page]').forEach((btn) => {
      const dir = btn.getAttribute('data-grammar-page');
      btn.disabled = dir === 'prev' ? page <= 1 : page >= pages;
    });
  }
  function findRecord(id) { return records.find((item) => String(item.id) === String(id)); }
  function loadData() {
    if (loadPromise) return loadPromise;
    setStatus('Đang nạp dữ liệu ngữ pháp HSK 3.0…');
    loadPromise = fetch(DATA_URL, { cache: 'default' })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        records = Array.isArray(data.records) ? data.records : [];
        loadFailed = false;
        setStatus('Đã nạp ' + records.length + ' mục từ đề cương HSK 3.0 CTI.');
        renderCategories();
        applyFilters();
      })
      .catch((err) => {
        loadFailed = true;
        loadPromise = null;
        setStatus('Không tải được dữ liệu ngữ pháp. ' + (err && err.message ? err.message : '') + ' Hãy thử lại.', true);
        if (list) {
          list.innerHTML = '<p class="hsk-grammar-empty"><button type="button" class="btn secondary" data-grammar-retry>Thử tải lại</button></p>';
        }
      });
    return loadPromise;
  }

  root.addEventListener('click', (event) => {
    const levelBtn = event.target.closest('[data-grammar-level]');
    if (levelBtn) {
      selectedLevel = levelBtn.getAttribute('data-grammar-level') || 'all';
      includeLower = false;
      applyFilters();
      return;
    }
    const pageBtn = event.target.closest('[data-grammar-page]');
    if (pageBtn) {
      page += pageBtn.getAttribute('data-grammar-page') === 'prev' ? -1 : 1;
      render();
      return;
    }
    if (event.target.closest('[data-grammar-retry]')) { loadData(); return; }
    const askBtn = event.target.closest('[data-grammar-ask]');
    if (askBtn) {
      const record = findRecord(askBtn.getAttribute('data-grammar-ask'));
      if (record) askAi(record, 'ask');
      return;
    }
    const trBtn = event.target.closest('[data-grammar-translate]');
    if (trBtn) {
      const record = findRecord(trBtn.getAttribute('data-grammar-translate'));
      if (record) askAi(record, 'translate');
    }
  });
  root.addEventListener('change', (event) => {
    const t = event.target;
    if (t && t.name === 'hsk-grammar-scope') { includeLower = t.value === 'cumulative'; applyFilters(); }
    if (t && t.id === 'hsk-grammar-category') { selectedCategory = t.value || 'all'; applyFilters(); }
  });
  if (search) search.addEventListener('input', () => { query = search.value || ''; applyFilters(); });
  const reset = $('#hsk-grammar-reset');
  if (reset) {
    reset.addEventListener('click', () => {
      selectedLevel = 'all'; includeLower = false; selectedCategory = 'all'; query = '';
      if (search) search.value = '';
      if (category) category.value = 'all';
      applyFilters();
    });
  }
  renderLevelButtons();
  loadData();
  win.BVTHskGrammarBrowser = {
    reload: () => { loadPromise = null; return loadData(); },
    getFilteredCount: () => filtered.length
  };
})(window, document);
