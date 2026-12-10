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
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&', '<': '<', '>': '>', '"': '"', "'": '&#39;'
  })[char]);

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
    if (values.includes(previous)) category.value = previous;
    else selectedCategory = category.value = 'all';
  }

  function renderCard(record) {
    const examples = Array.isArray(record.examples) ? record.examples : [];
    const cat = categoryKey(record);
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
    const normalizedQuery = normalize(query);
    const levels = scopeLevels(selectedLevel, includeLower);
    filtered = records.filter((record) => {
      const matchesLevel = !levels || levels.some((l) => String(l) === String(record.level));
      const matchesCategory = selectedCategory === 'all' || categoryKey(record) === selectedCategory;
      const matchesQuery = !normalizedQuery || searchText(record).includes(normalizedQuery);
      return matchesLevel && matchesCategory && matchesQuery;
    });
    page = 1;
    renderResults();
  }

  function renderResults() {
    if (!list) return;
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE) || 1);
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    if (!records.length && loadFailed) {
      list.innerHTML = '<div class="hsk-grammar-empty">' +
        '<p>Không tải được dữ liệu ngữ pháp.</p>' +
        '<button type="button" class="btn secondary" id="hsk-grammar-retry">Thử tải lại dữ liệu</button></div>';
    } else if (!slice.length) {
      list.innerHTML = '<div class="hsk-grammar-empty">Không có mục ngữ pháp khớp bộ lọc hiện tại.</div>';
    } else {
      list.innerHTML = slice.map(renderCard).join('');
    }
    if (count) {
      const scopeHint = selectedLevel === 'all'
        ? 'toàn bộ'
        : (includeLower && selectedLevel !== '1' ? 'tích lũy' : 'riêng') + ' ' + levelLabel(selectedLevel);
      count.textContent = filtered.length + ' mục ngữ pháp' + (records.length ? ' · ' + scopeHint : '');
    }
    if (pageLabel) pageLabel.textContent = 'Trang ' + page + '/' + pages;
    root.querySelectorAll('[data-grammar-prev]').forEach((btn) => { btn.disabled = page <= 1; });
    root.querySelectorAll('[data-grammar-next]').forEach((btn) => { btn.disabled = page >= pages; });
  }

  function loadData() {
    if (loadPromise) return loadPromise;
    loadFailed = false;
    setStatus('Đang tải danh sách ngữ pháp HSK 3.0…', false);
    loadPromise = fetch(DATA_URL).then((response) => {
      if (!response.ok) throw new Error('Không tải được dữ liệu ngữ pháp HSK (' + response.status + ').');
      return response.json();
    }).then((data) => {
      if (!data || !Array.isArray(data.records) || data.records.length !== 593) {
        throw new Error('File ngữ pháp không đủ 593 mục hoặc sai định dạng.');
      }
      records = data.records;
      const expected = LEVEL_COUNTS;
      const actual = {};
      records.forEach((record) => { actual[String(record.level)] = (actual[String(record.level)] || 0) + 1; });
      if (Object.keys(expected).some((key) => actual[key] !== expected[key])) {
        throw new Error('Số lượng ngữ pháp theo cấp HSK không khớp dữ liệu chuẩn.');
      }
      renderCategories();
      renderLevelButtons();
      renderScopeControls();
      applyFilters();
      const badge = $('#hsk-grammar-source-badge');
      if (badge) badge.textContent = '593 mục · HSK 3.0';
      setStatus('Đã nạp đủ 593 mục. Nội dung ngữ pháp và ví dụ giữ nguyên tiếng Trung theo đề cương CTI.', false);
      return records;
    }).catch((error) => {
      loadPromise = null;
      loadFailed = true;
      records = [];
      filtered = [];
      setStatus((error && error.message) || 'Không tải được dữ liệu ngữ pháp. Hãy thử tải lại.', true);
      renderResults();
      return [];
    });
    return loadPromise;
  }

  root.addEventListener('click', (event) => {
    const levelButton = event.target.closest('[data-grammar-level]');
    if (levelButton) {
      selectedLevel = levelButton.dataset.grammarLevel || 'all';
      if (selectedLevel === 'all' || selectedLevel === '1') includeLower = false;
      renderLevelButtons();
      renderScopeControls();
      applyFilters();
      return;
    }
    if (event.target.closest('[data-grammar-prev]')) {
      page = Math.max(1, page - 1);
      renderResults();
      return;
    }
    if (event.target.closest('[data-grammar-next]')) {
      page += 1;
      renderResults();
      return;
    }
    if (event.target.closest('#hsk-grammar-reset')) {
      selectedLevel = 'all';
      includeLower = false;
      selectedCategory = 'all';
      query = '';
      if (search) search.value = '';
      if (category) category.value = 'all';
      renderLevelButtons();
      renderScopeControls();
      applyFilters();
      return;
    }
    if (event.target.closest('#hsk-grammar-retry')) {
      loadPromise = null;
      loadData();
    }
  });

  root.addEventListener('change', (event) => {
    const scopeInput = event.target.closest('input[name="hsk-grammar-scope"]');
    if (scopeInput) {
      includeLower = scopeInput.value === 'cumulative';
      renderScopeControls();
      applyFilters();
    }
  });

  if (search) {
    search.addEventListener('input', () => {
      query = search.value;
      applyFilters();
    });
  }
  if (category) {
    category.addEventListener('change', () => {
      selectedCategory = category.value;
      applyFilters();
    });
  }

  renderLevelButtons();
  renderScopeControls();
  setStatus('Đang tải danh sách ngữ pháp HSK 3.0…', false);
  loadData();

  win.BVT_HSK_GRAMMAR = {
    ready: () => records.length === 593,
    getRecords: () => records.slice(),
    counts: LEVELS.reduce((result, item) => {
      if (item.value !== 'all') result[item.value] = item.count;
      return result;
    }, {}),
    reload: () => { loadPromise = null; return loadData(); }
  };
})(window, document);
