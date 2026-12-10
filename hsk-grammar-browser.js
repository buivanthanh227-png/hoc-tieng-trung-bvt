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

  const root = doc.getElementById('hsk-grammar-browser');
  if (!root) return;

  const $ = (selector) => root.querySelector(selector);
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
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
    return level === '7-9' ? 'HSK 7–9' : 'HSK ' + level;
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

  let records = [];
  let filtered = [];
  let selectedLevel = 'all';
  let selectedCategory = 'all';
  let query = '';
  let page = 1;
  let loadPromise = null;

  const list = $('#hsk-grammar-results');
  const status = $('#hsk-grammar-status');
  const count = $('#hsk-grammar-count');
  const pageLabel = $('#hsk-grammar-page');
  const search = $('#hsk-grammar-search');
  const category = $('#hsk-grammar-category');

  function setStatus(message, isError) {
    status.textContent = message || '';
    status.classList.toggle('is-error', !!isError);
  }

  function renderLevelButtons() {
    const host = $('#hsk-grammar-levels');
    host.innerHTML = LEVELS.map((item) =>
      '<button type="button" class="hsk-grammar-level' +
      (item.value === selectedLevel ? ' is-active' : '') +
      '" data-grammar-level="' + escapeHtml(item.value) +
      '" aria-pressed="' + (item.value === selectedLevel ? 'true' : 'false') + '">' +
      '<span>' + escapeHtml(item.label) + '</span><small>' + item.count + ' mục</small></button>'
    ).join('');
  }

  function renderCategories() {
    const values = Array.from(new Set(records.map(categoryKey).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'zh'));
    const previous = selectedCategory;
    category.innerHTML = '<option value="all">Tất cả nhóm ngữ pháp</option>' +
      values.map((value) => '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>').join('');
    if (values.includes(previous)) category.value = previous;
    else selectedCategory = category.value = 'all';
  }

  function renderCard(record) {
    const examples = Array.isArray(record.examples) ? record.examples : [];
    const category = categoryKey(record);
    const grammarLabel = String(record.grammar || '').trim() || category || 'Mục phân loại ngữ pháp';
    return '<article class="hsk-grammar-item">' +
      '<div class="hsk-grammar-item-meta"><span class="hsk-grammar-level-tag">' + escapeHtml(levelLabel(record.level)) +
      '</span><span class="hsk-grammar-category">' + escapeHtml(categoryKey(record) || 'Ngữ pháp') +
      '</span><span class="hsk-grammar-id">#' + escapeHtml(record.id) + '</span></div>' +
      '<h4 class="hsk-grammar-form">' + escapeHtml(grammarLabel) + '</h4>' +
      (examples.length
        ? '<details class="hsk-grammar-examples"><summary>Xem ' + examples.length + ' câu ví dụ tiếng Trung</summary><ol>' +
          examples.map((example) => '<li lang="zh">' + escapeHtml(example) + '</li>').join('') +
          '</ol></details>'
        : '<p class="hsk-grammar-no-example">Nguồn không kèm câu ví dụ cho mục này.</p>') +
      '</article>';
  }

  function applyFilters() {
    const normalizedQuery = normalize(query);
    filtered = records.filter((record) => {
      const matchesLevel = selectedLevel === 'all' || String(record.level) === selectedLevel;
      const matchesCategory = selectedCategory === 'all' || categoryKey(record) === selectedCategory;
      const matchesQuery = !normalizedQuery || searchText(record).includes(normalizedQuery);
      return matchesLevel && matchesCategory && matchesQuery;
    });
    page = 1;
    renderResults();
  }

  function renderResults() {
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    page = Math.min(Math.max(page, 1), pages);
    const start = (page - 1) * PAGE_SIZE;
    const visible = filtered.slice(start, start + PAGE_SIZE);

    count.textContent = filtered.length.toLocaleString('vi-VN') + ' mục ngữ pháp';
    pageLabel.textContent = 'Trang ' + page + '/' + pages;
    root.querySelectorAll('[data-grammar-prev]').forEach((button) => { button.disabled = page <= 1; });
    root.querySelectorAll('[data-grammar-next]').forEach((button) => { button.disabled = page >= pages; });

    if (!visible.length) {
      list.innerHTML = '<div class="hsk-grammar-empty">Không tìm thấy mục phù hợp. Hãy thử từ khóa tiếng Trung khác hoặc bỏ bớt bộ lọc.</div>';
      return;
    }
    list.innerHTML = visible.map(renderCard).join('');
  }

  async function loadData() {
    if (records.length) return records;
    if (loadPromise) return loadPromise;
    loadPromise = fetch(DATA_URL).then((response) => {
      if (!response.ok) throw new Error('Không tải được dữ liệu ngữ pháp (' + response.status + ').');
      return response.json();
    }).then((data) => {
      if (!data || !Array.isArray(data.records) || data.records.length !== 593) {
        throw new Error('Dữ liệu ngữ pháp không đủ 593 mục hoặc sai định dạng.');
      }
      records = data.records;
      const expected = { '1': 70, '2': 78, '3': 96, '4': 95, '5': 70, '6': 50, '7-9': 134 };
      const actual = {};
      records.forEach((record) => { actual[String(record.level)] = (actual[String(record.level)] || 0) + 1; });
      if (Object.keys(expected).some((key) => actual[key] !== expected[key])) {
        throw new Error('Số lượng ngữ pháp theo cấp HSK không khớp dữ liệu chuẩn.');
      }
      renderCategories();
      renderLevelButtons();
      applyFilters();
      const badge = $('#hsk-grammar-source-badge');
      if (badge) badge.textContent = '593 mục · HSK 3.0';
      setStatus('Đã nạp đủ 593 mục. Nội dung ngữ pháp và ví dụ giữ nguyên tiếng Trung theo đề cương.', false);
      return records;
    }).catch((error) => {
      loadPromise = null;
      setStatus((error && error.message) || 'Không tải được dữ liệu ngữ pháp. Hãy thử tải lại.', true);
      list.innerHTML = '<button type="button" class="btn secondary" id="hsk-grammar-retry">Thử tải lại dữ liệu</button>';
      return [];
    });
    return loadPromise;
  }

  root.addEventListener('click', (event) => {
    const levelButton = event.target.closest('[data-grammar-level]');
    if (levelButton) {
      selectedLevel = levelButton.dataset.grammarLevel || 'all';
      renderLevelButtons();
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
      selectedCategory = 'all';
      query = '';
      search.value = '';
      category.value = 'all';
      renderLevelButtons();
      applyFilters();
      return;
    }
    if (event.target.closest('#hsk-grammar-retry')) loadData();
  });

  search.addEventListener('input', () => {
    query = search.value;
    applyFilters();
  });
  category.addEventListener('change', () => {
    selectedCategory = category.value;
    applyFilters();
  });

  setStatus('Đang tải danh sách ngữ pháp HSK 3.0…', false);
  loadData();
  win.BVT_HSK_GRAMMAR = {
    ready: () => records.length === 593,
    getRecords: () => records.slice(),
    counts: LEVELS.reduce((result, item) => { if (item.value !== 'all') result[item.value] = item.count; return result; }, {})
  };
})(window, document);
