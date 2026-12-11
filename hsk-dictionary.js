(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) {
    root.BVT_HSK_DICTIONARY = api;
    api.init(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const DATA_URL = './data/hsk-3.0-cti-2026-12-05.json?v=hsk-vocabulary-20261211b';
  const PAGE_SIZE = 10;
  const LEVELS = [
    { key: '一级', label: 'HSK 1', count: 300 },
    { key: '二级', label: 'HSK 2', count: 200 },
    { key: '三级', label: 'HSK 3', count: 500 },
    { key: '四级', label: 'HSK 4', count: 1000 },
    { key: '五级', label: 'HSK 5', count: 1600 },
    { key: '六级', label: 'HSK 6', count: 1800 },
    { key: '七-九级', label: 'HSK 7–9', count: 5600 }
  ];
  const POS_LABELS = {
    '名': 'danh từ', '动': 'động từ', '形': 'tính từ', '数': 'số từ', '量': 'lượng từ',
    '数量': 'số lượng', '代': 'đại từ', '副': 'phó từ', '介': 'giới từ', '连': 'liên từ',
    '助': 'trợ từ', '叹': 'thán từ', '拟声': 'từ tượng thanh', '前缀': 'tiền tố', '后缀': 'hậu tố'
  };

  function primaryLevel(levelName) {
    const match = String(levelName || '').match(/^(七-九级|[一二三四五六]级)/);
    return match ? match[1] : '';
  }

  function normalizeWord(value) {
    return String(value || '').normalize('NFKC').toLowerCase().trim().replace(/[0-9]+$/, '');
  }

  function normalizePinyin(value) {
    return String(value || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/u:/g, 'v')
      .replace(/ü/g, 'v')
      .normalize('NFD')
      .replace(/u\u0308/g, 'v')
      .replace(/[\s\-·/’']/g, '')
      .replace(/[^\p{L}\p{N}\u0300-\u036f]/gu, '');
  }

  function normalizeSearch(value) {
    return String(value || '')
      .normalize('NFKC')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function formatPartOfSpeech(value) {
    return String(value || '').split(/[、，,]/).map(part => {
      const raw = part.trim();
      const key = raw.replace(/[（）()]/g, '');
      return raw && POS_LABELS[key] ? POS_LABELS[key] + (/[（）()]/.test(raw) ? ' ' + raw : ' (' + raw + ')') : raw;
    }).filter(Boolean).join(' · ');
  }

  function buildDictionaryIndex(rows) {
    const index = new Map();
    (Array.isArray(rows) ? rows : []).forEach(row => {
      if (!Array.isArray(row)) return;
      const keys = new Set([normalizeWord(row[0]), normalizeWord(row[1])].filter(Boolean));
      keys.forEach(key => {
        if (!index.has(key)) index.set(key, []);
        if (!index.get(key).includes(row)) index.get(key).push(row);
      });
    });
    return index;
  }

  function findExactGloss(record, index) {
    const candidates = index && index.get(normalizeWord(record && record.word));
    if (!candidates || !candidates.length) return null;
    const pinyin = normalizePinyin(record.pinyin);
    if (!pinyin) return null;
    return candidates.find(row => normalizePinyin(row[2]) === pinyin) || null;
  }

  function filterRecords(records, level, query, dictionaryIndex) {
    const q = normalizeSearch(query);
    return (Array.isArray(records) ? records : []).filter(record => {
      if (level && level !== 'all' && primaryLevel(record.levelName) !== level) return false;
      if (!q) return true;
      const fields = [record.word, record.pinyin, record.cixing, record.levelName].map(normalizeSearch);
      return fields.some(value => value.includes(q)) || normalizeSearch(findExactGloss(record, dictionaryIndex)?.[3]).includes(q);
    });
  }

  function buildPracticeSet(records, level, dictionaryRows) {
    const source = Array.isArray(records) ? records : [];
    const rows = Array.isArray(dictionaryRows) ? dictionaryRows : [];
    const matches = source.filter(record => primaryLevel(record && record.levelName) === level);
    const index = buildDictionaryIndex(rows);
    const matchedRows = [];
    for (const record of matches) {
      const gloss = findExactGloss(record, index);
      if (gloss) matchedRows.push(gloss);
    }
    return { rows: matchedRows, total: matches.length, matched: matchedRows.length, missing: matches.length - matchedRows.length };
  }

  function pageRecords(records, page) {
    const currentPage = Number.isInteger(page) && page > 0 ? page : 1;
    const rows = Array.isArray(records) ? records : [];
    const start = (currentPage - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }

  function buildOrdinalMap(records) {
    const counts = new Map();
    const ordinals = new Map();
    (Array.isArray(records) ? records : []).forEach(record => {
      const level = primaryLevel(record && record.levelName);
      const ordinal = (counts.get(level) || 0) + 1;
      counts.set(level, ordinal);
      ordinals.set(record, ordinal);
    });
    return ordinals;
  }

  function getDictionaryRows(win) {
    if (Array.isArray(win.dictionary)) return win.dictionary;
    try {
      if (typeof dictionary !== 'undefined' && Array.isArray(dictionary)) return dictionary;
    } catch (_) {}
    return [];
  }

  function init(win) {
    const doc = win.document;
    const details = doc.getElementById('hsk-vocabulary-browser');
    if (!details || details.dataset.hskBound === 'true') return;
    details.dataset.hskBound = 'true';

    const levelButtons = Array.from(details.querySelectorAll('[data-hsk-level]'));
    const searchInput = doc.getElementById('hsk-search');
    const status = doc.getElementById('hsk-status');
    const count = doc.getElementById('hsk-result-count');
    const list = doc.getElementById('hsk-vocabulary-list');
    const prevButtons = Array.from(details.querySelectorAll('[data-hsk-prev]'));
    const nextButtons = Array.from(details.querySelectorAll('[data-hsk-next]'));
    const pageLabel = doc.getElementById('hsk-page-label');
    if (![searchInput, status, count, list, pageLabel].every(Boolean) || !levelButtons.length || !prevButtons.length || !nextButtons.length) return;

    let records = null;
    let ordinalByRecord = new Map();
    let loadPromise = null;
    let page = 1;
    let selectedLevel = '';
    let dictionaryIndex = null;
    let modalTrigger = null;
    let modalBodyOverflow = '';
    let modalPoll = null;
    let modalToken = 0;

    function ensureDictionaryIndex() {
      const rows = getDictionaryRows(win);
      if (!dictionaryIndex || (!dictionaryIndex.size && rows.length)) dictionaryIndex = buildDictionaryIndex(rows);
      return dictionaryIndex;
    }

    function appendText(parent, tag, className, text) {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      node.textContent = String(text || '');
      parent.appendChild(node);
      return node;
    }

    function findDictionaryMatches(hanzi, pinyin) {
      const rows = getDictionaryRows(win);
      const key = normalizeWord(hanzi);
      const pin = normalizePinyin(pinyin);
      const matches = (Array.isArray(rows) ? rows : []).filter(row =>
        Array.isArray(row) && (normalizeWord(row[0]) === key || normalizeWord(row[1]) === key)
      );
      return matches.slice().sort((a, b) => {
        const aExactPinyin = pin && normalizePinyin(a[2]) === pin ? 1 : 0;
        const bExactPinyin = pin && normalizePinyin(b[2]) === pin ? 1 : 0;
        if (aExactPinyin !== bExactPinyin) return bExactPinyin - aExactPinyin;
        const aExactHanzi = normalizeWord(a[0]) === key ? 1 : 0;
        const bExactHanzi = normalizeWord(b[0]) === key ? 1 : 0;
        return bExactHanzi - aExactHanzi;
      });
    }

    function closeHskDictionaryModal() {
      const modal = doc.getElementById('hsk-dictionary-modal');
      if (modal) modal.hidden = true;
      modalToken++;
      if (modalPoll) { clearInterval(modalPoll); modalPoll = null; }
      if (doc.body) doc.body.style.overflow = modalBodyOverflow;
      if (modalTrigger && typeof modalTrigger.focus === 'function') modalTrigger.focus();
      modalTrigger = null;
    }

    function renderHskDictionaryModal(hanzi, pinyin, token, settled) {
      if (token !== modalToken) return;
      const status = doc.getElementById('hsk-dictionary-modal-status');
      const results = doc.getElementById('hsk-dictionary-modal-results');
      if (!status || !results) return;
      const matches = findDictionaryMatches(hanzi, pinyin);
      const rowCount = getDictionaryRows(win).length;
      const isFullDictionary = rowCount >= 120000;
      results.replaceChildren();
      if (matches.length) {
        const sourceNote = isFullDictionary ? '' : ' (đang dùng bộ từ cơ bản, từ điển đầy đủ chưa tải xong)';
        status.textContent = (matches.length === 1 ? 'Tìm thấy 1 mục phù hợp.' : 'Tìm thấy ' + matches.length + ' mục phù hợp.') + sourceNote;
        matches.slice(0, 20).forEach(row => {
          const card = doc.createElement('article');
          card.className = 'hsk-dictionary-modal-result';
          appendText(card, 'strong', '', String(row[0] || row[1] || hanzi));
          if (row[1] && String(row[1]) !== String(row[0] || '')) {
            appendText(card, 'small', 'hsk-dictionary-modal-traditional', 'Phồn thể: ' + String(row[1]));
          }
          appendText(card, 'small', '', String(row[2] || ''));
          appendText(card, 'p', '', String(row[3] || 'Chưa có nghĩa trong dữ liệu từ điển.'));
          results.appendChild(card);
        });
      } else if (!isFullDictionary && !settled) {
        status.textContent = 'Đang tra từ điển cho ' + hanzi + '… Từ điển đầy đủ chưa tải xong, kết quả có thể chưa đầy đủ.';
      } else if (!isFullDictionary) {
        status.textContent = 'Không tìm thấy mục từ phù hợp trong từ điển (đang dùng bộ từ cơ bản, từ điển đầy đủ chưa tải xong)';
      } else {
        status.textContent = 'Không tìm thấy mục từ phù hợp trong từ điển';
      }
    }

    function openHskDictionaryModal(hanzi, pinyin, trigger) {
      const modal = doc.getElementById('hsk-dictionary-modal');
      const status = doc.getElementById('hsk-dictionary-modal-status');
      const results = doc.getElementById('hsk-dictionary-modal-results');
      if (!modal || !status || !results) return;
      modalTrigger = trigger || null;
      modalBodyOverflow = doc.body ? doc.body.style.overflow : '';
      if (doc.body) doc.body.style.overflow = 'hidden';
      modal.hidden = false;
      status.textContent = 'Đang tra từ điển cho ' + hanzi + '…';
      results.replaceChildren();
      modalToken++;
      const token = modalToken;
      let attempts = 0;
      if (modalPoll) clearInterval(modalPoll);
      renderHskDictionaryModal(hanzi, pinyin, token);
      modalPoll = setInterval(() => {
        attempts++;
        const done = Boolean(findDictionaryMatches(hanzi, pinyin).length) || getDictionaryRows(win).length >= 120000 || attempts >= 15;
        renderHskDictionaryModal(hanzi, pinyin, token, done);
        if (done) {
          clearInterval(modalPoll);
          modalPoll = null;
        }
      }, 200);
      const closeButton = modal.querySelector('.hsk-dictionary-modal-x');
      if (closeButton) closeButton.focus();
    }

    function render() {
      list.replaceChildren();
      if (!selectedLevel) {
        page = 1;
        count.textContent = '0 mục';
        pageLabel.textContent = '—';
        prevButtons.forEach(button => { button.disabled = true; });
        nextButtons.forEach(button => { button.disabled = true; });
        appendText(list, 'p', 'hsk-empty', 'Nhấn một nút HSK phía trên để xem từ vựng.');
        return;
      }
      if (!records) return;
      const index = ensureDictionaryIndex();
      const filtered = filterRecords(records, selectedLevel, searchInput.value, index);
      const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      page = Math.max(1, Math.min(page, pages));
      count.textContent = filtered.length.toLocaleString('vi-VN') + ' mục';
      pageLabel.textContent = 'Trang ' + page + '/' + pages;
      prevButtons.forEach(button => { button.disabled = page <= 1; });
      nextButtons.forEach(button => { button.disabled = page >= pages; });

      for (const record of pageRecords(filtered, page)) {
        const card = doc.createElement('article');
        card.className = 'hsk-word-card';
        const ordinal = ordinalByRecord.get(record) || 0;
        const number = appendText(card, 'span', 'hsk-word-number', ordinal);
        number.setAttribute('aria-label', 'Thứ tự ' + ordinal + ' trong cấp HSK');
        const main = doc.createElement('div');
        main.className = 'hsk-word-main';
        appendText(main, 'div', 'hsk-word-hanzi', record.word);
        appendText(main, 'div', 'hsk-word-pinyin', record.pinyin);
        const gloss = findExactGloss(record, index);
        const meaning = appendText(main, 'div', 'hsk-word-meaning', gloss?.[3] || 'Chưa khớp nghĩa');
        meaning.title = gloss?.[3] || 'Chưa có nghĩa khớp chính xác trong CVDICT.';
        if (!gloss) meaning.setAttribute('aria-label', 'Chưa có nghĩa khớp chính xác trong CVDICT');
        const meta = doc.createElement('div');
        meta.className = 'hsk-word-meta';
        const level = LEVELS.find(item => item.key === primaryLevel(record.levelName));
        appendText(meta, 'span', 'hsk-level-badge', (level ? level.label : record.levelName) + ' · ' + record.levelName);
        if (record.cixing) appendText(meta, 'span', 'hsk-pos', 'Từ loại: ' + formatPartOfSpeech(record.cixing));
        const lookup = doc.createElement('button');
        lookup.type = 'button';
        lookup.className = 'hsk-lookup-button';
        lookup.dataset.hskLookup = String(record.word || '').replace(/[0-9]+$/, '');
        lookup.dataset.hskLookupPinyin = String(record.pinyin || '');
        lookup.textContent = 'Tra trong từ điển';
        card.append(main, meta, lookup);
        list.appendChild(card);
      }
      if (!filtered.length) {
        appendText(list, 'p', 'hsk-empty', 'Không tìm thấy từ trong cấp HSK đã chọn.');
      }
    }

    async function loadData() {
      if (records) return records;
      if (!loadPromise) {
        status.hidden = false;
        status.textContent = 'Đang tải danh sách HSK 3.0…';
        loadPromise = win.fetch(DATA_URL).then(response => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        }).then(data => {
          if (!data || !Array.isArray(data.records) || data.records.length !== 11000) {
            throw new Error('Dữ liệu HSK không đầy đủ');
          }
          records = data.records;
          ordinalByRecord = buildOrdinalMap(records);
          status.textContent = '';
          status.hidden = true;
          render();
          return records;
        }).catch(error => {
          loadPromise = null;
          status.hidden = false;
          status.textContent = 'Không tải được danh sách HSK. Hãy kiểm tra kết nối rồi mở lại mục này.';
          throw error;
        });
      }
      return loadPromise;
    }

    function activateLevel(level) {
      selectedLevel = LEVELS.some(item => item.key === level) ? level : '';
      try {
        if (selectedLevel) win.localStorage.setItem('bvt-study-hsk-level-v1', selectedLevel);
      } catch (_) {}
      levelButtons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.hskLevel === selectedLevel));
      });
      if (selectedLevel && typeof win.dispatchEvent === 'function' && typeof win.CustomEvent === 'function') {
        win.dispatchEvent(new win.CustomEvent('bvt:hsk-level-change', { detail: { level: selectedLevel, source: 'menu1' } }));
      }
      searchInput.disabled = !selectedLevel;
      page = 1;
      if (!selectedLevel) { render(); return; }
      if (records) render();
      else loadData().catch(() => {});
    }
    win.__loadHskRecords = loadData;
    win.__selectHskBrowserLevel = activateLevel;
    if (typeof win.dispatchEvent === 'function' && typeof win.CustomEvent === 'function') {
      win.dispatchEvent(new win.CustomEvent('bvt:hsk-api-ready'));
    }
    levelButtons.forEach(button => button.addEventListener('click', () => activateLevel(button.dataset.hskLevel)));
    searchInput.addEventListener('input', () => { page = 1; render(); });
    prevButtons.forEach(button => button.addEventListener('click', () => { page = Math.max(1, page - 1); render(); }));
    nextButtons.forEach(button => button.addEventListener('click', () => { page += 1; render(); }));
    render();
    list.addEventListener('click', event => {
      const button = event.target.closest('[data-hsk-lookup]');
      if (!button) return;
      openHskDictionaryModal(
        button.dataset.hskLookup || '',
        button.dataset.hskLookupPinyin || '',
        button
      );
    });
    const modal = doc.getElementById('hsk-dictionary-modal');
    if (modal) {
      modal.querySelectorAll('[data-hsk-modal-close]').forEach(button =>
        button.addEventListener('click', closeHskDictionaryModal)
      );
    }
    win.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        const modal = doc.getElementById('hsk-dictionary-modal');
        if (modal && !modal.hidden) closeHskDictionaryModal();
      }
    });

    win.__hskDictionaryLoaded = () => {
      dictionaryIndex = null;
      if (records) render();
    };
    win.__hskDictionaryTest = { primaryLevel, normalizeWord, normalizePinyin, formatPartOfSpeech, buildDictionaryIndex, findExactGloss, filterRecords, levels: LEVELS };
  }

  return { DATA_URL, PAGE_SIZE, LEVELS, primaryLevel, normalizeWord, normalizePinyin, normalizeSearch, formatPartOfSpeech, buildDictionaryIndex, findExactGloss, filterRecords, buildPracticeSet, pageRecords, buildOrdinalMap, init };
});
