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
      .normalize('NFKC')
      .toLocaleLowerCase('vi')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levelLabel(level) {
    return String(level) === '7-9' ? 'HSK 7–9' : 'HSK ' + level;
  }

  function categoryKey(record) {
    return [record.category, record.subcategory, record.detail].filter(Boolean).join(' › ');
  }

  function searchText(record) {
    return normalize([
      record.grammar,
      record.category,
      record.subcategory,
      record.detail,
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
    const levels = scopeLevels(selected, includeLower);
    return levels.reduce((sum, level) => sum + (LEVEL_COUNTS[String(level)] || 0), 0);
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
    if (selectedLevel === 'all') {
      scopeHost.hidden = true;
      scopeHost.innerHTML = '';
      return;
    }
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
      (selectedLevel === '1'
        ? ''
        : '<label class="hsk-grammar-scope-option' + (includeLower ? ' is-active' : '') + '">' +
          '<input type="radio" name="hsk-grammar-scope" value="cumulative"' + (includeLower ? ' checked' : '') + '>' +
          '<span>' + escapeHtml(cumLabel) + '</span></label>');
  }

  function renderCategories() {
    if (!category) return;
    const values = Array.from(new Set(records.map(categoryKey).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'zh'));
    const previous = selectedCategory;
    category.innerHTML = '<option value="all">Tất cả nhóm ngữ pháp</option>' +
      values.map((value) => '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>').join('');
    if (previous !== 'all' && values.includes(previous)) {
      category.value = previous;
      selectedCategory = previous;
    } else {
      category.value = 'all';
      selectedCategory = 'all';
    }
  }

  function renderItem(record) {
    const cat = categoryKey(record);
    const examples = Array.isArray(record.examples) ? record.examples : [];
    const grammarLabel = String(record.grammar || '').trim() || cat || 'Mục phân loại ngữ pháp';
    return '<article class="hsk-grammar-item">' +
      '<div class="hsk-grammar-item-meta"><span class="hsk-grammar-level-tag">' + escapeHtml(levelLabel(record.level)) +
      '</span><span class="hsk-grammar-category">' + escapeHtml(cat || 'Ngữ pháp') +
      '</span><span class="hsk-grammar-id">#' + escapeHtml(record.id) + '</span></div>' +
      '<h4 class="hsk-grammar-form" lang="zh">' + escapeHtml(grammarLabel) + '</h4>' +
      (examples.length
        ? '<details class="hsk-grammar-examples"><summary>Xem ' + examples.length + ' câu ví dụ tiếng Trung</summary><ol>' +
          examples.map((example) => '<li lang="zh">' + escapeHtml(example) + '</li>').join('') +
          '</ol></details>'
        : '<p class="hsk-grammar-no-example">Nguồn không kèm câu ví dụ cho mục này.</p>') +
      '</article>';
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
    page = 1;
    render();
  }

  function render() {
    renderLevelButtons();
    renderScopeControls();
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (page > pages) page = pages;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    if (count) count.textContent = total + ' mục ngữ pháp';
    if (pageLabel) pageLabel.textContent = 'Trang ' + page + '/' + pages;
    if (list) list.innerHTML = slice.length ? slice.map(renderItem).join('') : '<p class="hsk-grammar-empty">Không có mục ngữ pháp khớp bộ lọc.</p>';
    root.querySelectorAll('[data-grammar-page]').forEach((btn) => {
      const dir = btn.getAttribute('data-grammar-page');
      btn.disabled = dir === 'prev' ? page <= 1 : page >= pages;
    });
  }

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
      const dir = pageBtn.getAttribute('data-grammar-page');
      page += dir === 'prev' ? -1 : 1;
      render();
      return;
    }
    if (event.target.closest('[data-grammar-retry]')) {
      loadData();
    }
  });

  root.addEventListener('change', (event) => {
    const t = event.target;
    if (t && t.name === 'hsk-grammar-scope') {
      includeLower = t.value === 'cumulative';
      applyFilters();
    }
    if (t && t.id === 'hsk-grammar-category') {
      selectedCategory = t.value || 'all';
      applyFilters();
    }
  });

  if (search) {
    search.addEventListener('input', () => {
      query = search.value || '';
      applyFilters();
    });
  }

  const reset = $('#hsk-grammar-reset');
  if (reset) {
    reset.addEventListener('click', () => {
      selectedLevel = 'all';
      includeLower = false;
      selectedCategory = 'all';
      query = '';
      if (search) search.value = '';
      if (category) category.value = 'all';
      applyFilters();
    });
  }

  renderLevelButtons();
  renderScopeControls();
  loadData();

  win.BvtHskGrammarBrowser = {
    getRecords: () => records.slice(),
    getFiltered: () => filtered.slice(),
    getLevelCounts: () => Object.assign({}, LEVEL_COUNTS),
    reload: () => { loadPromise = null; return loadData(); }
  };
})(window, document);
