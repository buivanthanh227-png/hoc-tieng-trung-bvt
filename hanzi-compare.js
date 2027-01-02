/* SO SÁNH HÁN TỰ – compares up to eight Hanzi side by side inside Menu 1.2.
   Radical and stroke-count data come from data/hanzi-structure-unihan.json (Unicode
   Unihan kRSUnicode, cross-checked against the local stroke files). Character
   decomposition is not available in any dataset we ship, so the component row says
   "Chưa có dữ liệu" instead of inventing an answer. */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  const doc = root && root.document ? root.document : null;
  const DATA_URL = './data/hanzi-structure-unihan.json';
  const MAX_ZOOM = 150;
  const MIN_ZOOM = 44;
  const HANZI_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/u;
  const STROKE_MATCH_TOLERANCE = 0.07;
  const STROKE_LENGTH_TOLERANCE = 0.15;

  const state = { structures: null, structureError: '', zoom: 74, strokeCache: new Map(), highlight: new Map(), pending: 0 };

  function stores() {
    return root.BVTStores || null;
  }

  function toast(message) {
    if (typeof root.toast === 'function') {
      try { root.toast(message); return; } catch (_) {}
    }
    const status = doc.getElementById('hanzi-compare-status');
    if (status) {
      status.hidden = false;
      status.textContent = message;
    }
  }

  function text(node, value) {
    node.textContent = value == null ? '' : String(value);
    return node;
  }

  function el(tag, className, value) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = String(value);
    return node;
  }

  async function loadStructures() {
    if (state.structures || state.pending) return state.structures;
    state.pending = 1;
    try {
      const response = await fetch(DATA_URL, { cache: 'force-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const payload = await response.json();
      const map = new Map();
      for (const row of payload.characters || []) {
        if (row && row.char) map.set(row.char, row);
      }
      state.structures = map;
      state.structureError = '';
    } catch (error) {
      state.structureError = 'Không tải được dữ liệu cấu tạo chữ (' + String(error && error.message || error) + ').';
    } finally {
      state.pending = 0;
    }
    return state.structures;
  }

  function structureFor(char) {
    return state.structures ? state.structures.get(char) || null : null;
  }

  function radicalLabel(structure) {
    if (!structure || !structure.radical || !structure.radical.char) return 'Chưa có dữ liệu';
    return structure.radical.char + ' (bộ ' + structure.radical.no + ')';
  }

  function additionalLabel(structure) {
    if (!structure || structure.additionalStrokes == null) return 'Chưa có dữ liệu';
    const value = structure.additionalStrokes;
    if (value === 0) return '0 nét (chữ chính là bộ thủ)';
    return value + ' nét';
  }

  function charactersOf(word) {
    return Array.from(String(word || '')).filter(ch => /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/u.test(ch));
  }
  function characterLine(ch) {
    const structure = structureFor(ch);
    const parts = [ch, 'bộ thủ ' + radicalLabel(structure), strokeLabel(structure, ch)];
    return parts.join(' · ');
  }
  function strokeLabel(structure, word) {
    if (structure && structure.strokeCount) return structure.strokeCount + ' nét';
    return 'Chưa có dữ liệu';
  }

  function loadStrokes(char) {
    if (state.strokeCache.has(char)) return Promise.resolve(state.strokeCache.get(char));
    const loader = root.BVTStrokeData;
    if (!loader || typeof loader.load !== 'function') return Promise.resolve(null);
    return Promise.resolve(loader.load(char))
      .then(data => {
        const clean = data && Array.isArray(data.strokes) && Array.isArray(data.medians) && data.strokes.length === data.medians.length ? data : null;
        state.strokeCache.set(char, clean);
        return clean;
      })
      .catch(() => {
        state.strokeCache.set(char, null);
        return null;
      });
  }

  function resample(points, count) {
    if (!Array.isArray(points) || points.length < 2) return [];
    const lengths = [0];
    for (let i = 1; i < points.length; i += 1) {
      lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    const total = lengths[lengths.length - 1];
    const out = [];
    if (!(total > 0)) return out;
    let cursor = 1;
    for (let i = 0; i < count; i += 1) {
      const target = total * i / (count - 1);
      while (cursor < lengths.length - 1 && lengths[cursor] < target) cursor += 1;
      const before = lengths[cursor - 1];
      const after = lengths[cursor];
      const ratio = after === before ? 0 : (target - before) / (after - before);
      out.push([
        points[cursor - 1][0] + (points[cursor][0] - points[cursor - 1][0]) * ratio,
        points[cursor - 1][1] + (points[cursor][1] - points[cursor - 1][1]) * ratio
      ]);
    }
    return out;
  }

  function medianDistance(a, b) {
    const left = resample(a, 12);
    const right = resample(b, 12);
    if (left.length !== right.length || !left.length) return Infinity;
    let sum = 0;
    for (let i = 0; i < left.length; i += 1) sum += Math.hypot(left[i][0] - right[i][0], left[i][1] - right[i][1]);
    return sum / left.length / 1024;
  }

  function medianLength(points) {
    if (!Array.isArray(points) || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
      total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    }
    return total;
  }

  // Two strokes count as different when their path shape moves or when their length changes,
  // because 未 and 末 have identical stroke shapes and differ only in stroke length.
  function strokesDiffer(a, b) {
    if (medianDistance(a, b) > STROKE_MATCH_TOLERANCE) return true;
    const lengthA = medianLength(a);
    const lengthB = medianLength(b);
    const longest = Math.max(lengthA, lengthB);
    if (!longest) return false;
    return Math.abs(lengthA - lengthB) / longest > STROKE_LENGTH_TOLERANCE;
  }

  function strokeDiffFor(baseMedians, otherMedians) {
    if (!Array.isArray(baseMedians) || !Array.isArray(otherMedians)) return null;
    const shared = Math.min(baseMedians.length, otherMedians.length);
    const different = [];
    let same = 0;
    for (let i = 0; i < shared; i += 1) {
      if (strokesDiffer(baseMedians[i], otherMedians[i])) different.push(i + 1);
      else same += 1;
    }
    return {
      same,
      different,
      extraBase: baseMedians.length - shared,
      extraOther: otherMedians.length - shared,
      counts: [baseMedians.length, otherMedians.length]
    };
  }

  function strokeDiff(baseChar, otherChar) {
    const base = state.strokeCache.get(baseChar);
    const other = state.strokeCache.get(otherChar);
    if (!base || !other) return null;
    return strokeDiffFor(base.medians, other.medians);
  }

  function strokeSvg(char, highlight) {
    const data = state.strokeCache.get(char);
    if (!data) return null;
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.setAttribute('class', 'hanzi-compare-strokes');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Sơ đồ nét chữ ' + char);
    const group = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('transform', 'translate(0 900) scale(1 -1)');
    data.strokes.forEach((pathData, index) => {
      const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathData);
      const isDifferent = highlight && highlight.has(index + 1);
      path.setAttribute('class', 'hanzi-compare-stroke' + (isDifferent ? ' is-different' : ''));
      group.appendChild(path);
    });
    svg.appendChild(group);
    return svg;
  }

  function groupValues(list, getter) {
    const values = list.map(item => getter(item));
    const unique = [...new Set(values.map(value => String(value)))];
    return { values, same: unique.length === 1, unique };
  }

  function summaryLines(list) {
    const lines = { same: [], different: [] };
    if (list.length < 2) return lines;
    const attributes = [
      { name: 'Bộ thủ', get: item => radicalLabel(structureFor(item.word)) },
      { name: 'Tổng số nét', get: item => strokeLabel(structureFor(item.word), item.word) },
      { name: 'Số nét ngoài bộ thủ', get: item => additionalLabel(structureFor(item.word)) }
    ];
    for (const attribute of attributes) {
      const grouped = groupValues(list, attribute.get);
      if (grouped.unique.length === 1 && grouped.unique[0] !== 'Chưa có dữ liệu') {
        lines.same.push(attribute.name + ': ' + grouped.unique[0]);
      } else if (grouped.unique.length > 1) {
        const parts = list.map((item, index) => item.word + ' ' + grouped.values[index]);
        lines.different.push(attribute.name + ' — ' + parts.join(' · '));
      }
    }
    const pinyin = groupValues(list, item => item.pinyin || 'Chưa có dữ liệu');
    if (pinyin.unique.length > 1) lines.different.push('Pinyin — ' + list.map(item => item.word + ' ' + (item.pinyin || 'Chưa có dữ liệu')).join(' · '));
    return lines;
  }

  function render() {
    const container = doc.getElementById('hanzi-compare-body');
    if (!container) return;
    const api = stores();
    const list = api ? api.compare.list() : [];
    container.replaceChildren();
    const status = doc.getElementById('hanzi-compare-status');
    if (status) {
      status.hidden = true;
      status.textContent = '';
    }
    const countBadge = doc.getElementById('hanzi-compare-count');
    if (countBadge) countBadge.textContent = list.length + '/' + (api ? api.compare.max : 8);
    if (state.structureError && list.length) {
      const warning = el('p', 'hanzi-compare-warning', state.structureError);
      container.appendChild(warning);
    }
    if (!list.length) {
      container.appendChild(el('p', 'hanzi-compare-empty', 'Chưa có chữ nào. Hãy bấm “Thêm vào so sánh” trên thẻ từ ở Menu 1.2 (tối đa 8 chữ).'));
      return;
    }

    const grid = el('div', 'hanzi-compare-grid');
    grid.style.setProperty('--hanzi-compare-zoom', state.zoom + 'px');
    list.forEach((item, index) => {
      const card = el('article', 'hanzi-compare-card');
      card.dataset.char = item.word;
      card.appendChild(el('div', 'hanzi-compare-glyph', item.word));
      const facts = el('dl', 'hanzi-compare-facts');
      const chars = charactersOf(item.word);
      const single = chars.length === 1;
      const rows = [
        ['Pinyin', item.pinyin || 'Chưa có dữ liệu'],
        ['Nghĩa tiếng Việt', item.vi || 'Chưa có dữ liệu'],
        ['Cấp HSK', item.level || 'Chưa có dữ liệu']
      ];
      if (single) {
        rows.push(
          ['Bộ thủ', radicalLabel(structureFor(item.word))],
          ['Số nét ngoài bộ thủ', additionalLabel(structureFor(item.word))],
          ['Tổng số nét', strokeLabel(structureFor(item.word), item.word)],
          ['Thành phần cấu tạo', 'Chưa có dữ liệu'],
          ['Mã Unicode', (structureFor(item.word) || {}).codepoint || 'Chưa có dữ liệu']
        );
      } else {
        rows.push(['Từng chữ', chars.length ? chars.map(characterLine).join(' | ') : 'Chưa có dữ liệu']);
      }
      rows.forEach(([label, value]) => {
        facts.appendChild(el('dt', null, label));
        facts.appendChild(el('dd', null, value));
      });
      card.appendChild(facts);
      const diagram = strokeSvg(item.word, state.highlight.get(item.word));
      if (diagram) {
        const frame = el('div', 'hanzi-compare-diagram');
        frame.appendChild(diagram);
        card.appendChild(frame);
      }
      const remove = el('button', 'hanzi-compare-remove', '✕ Xóa');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Xóa chữ ' + item.word + ' khỏi danh sách so sánh');
      remove.addEventListener('click', () => {
        if (api) api.compare.remove(item.word);
        state.highlight.clear();
        render();
        toast('Đã xóa ' + item.word + ' khỏi danh sách so sánh.');
      });
      card.appendChild(remove);
      if (index === 0) card.classList.add('is-reference');
      grid.appendChild(card);
    });
    container.appendChild(grid);

    const lines = summaryLines(list);
    const analysis = el('div', 'hanzi-compare-analysis');
    const sameBlock = el('section', 'hanzi-compare-block');
    sameBlock.appendChild(el('h4', null, 'Điểm giống nhau'));
    if (lines.same.length) {
      const ul = el('ul');
      lines.same.forEach(line => ul.appendChild(el('li', null, line)));
      sameBlock.appendChild(ul);
    } else {
      sameBlock.appendChild(el('p', 'hanzi-compare-muted', 'Không có thuộc tính nào trùng nhau trong dữ liệu hiện có.'));
    }
    const diffBlock = el('section', 'hanzi-compare-block');
    diffBlock.appendChild(el('h4', null, 'Điểm khác nhau'));
    if (lines.different.length) {
      const ul = el('ul');
      lines.different.forEach(line => ul.appendChild(el('li', null, line)));
      diffBlock.appendChild(ul);
    } else {
      diffBlock.appendChild(el('p', 'hanzi-compare-muted', 'Chưa phát hiện khác biệt trong dữ liệu hiện có.'));
    }
    const strokeNotes = el('ul');
    const base = list[0].word;
    let strokeNoteCount = 0;
    for (const item of list.slice(1)) {
      const diff = strokeDiff(base, item.word);
      if (!diff) continue;
      strokeNoteCount += 1;
      let note = base + ' → ' + item.word + ': ' + diff.same + '/' + Math.min(diff.counts[0], diff.counts[1]) + ' nét vẽ giống nhau';
      if (diff.different.length) note += ', khác ở nét ' + diff.different.join(', ');
      if (diff.extraBase || diff.extraOther) note += ' (số nét ' + diff.counts[0] + ' và ' + diff.counts[1] + ')';
      strokeNotes.appendChild(el('li', null, note));
    }
    if (strokeNoteCount) {
      diffBlock.appendChild(el('p', 'hanzi-compare-muted', 'So khớp hình học nét vẽ (tự động từ dữ liệu nét, không phải nhận xét của AI):'));
      diffBlock.appendChild(strokeNotes);
    } else if (list.some(item => charactersOf(item.word).length !== 1)) {
      diffBlock.appendChild(el('p', 'hanzi-compare-muted', 'So khớp nét vẽ chỉ áp dụng cho chữ đơn. Từ nhiều chữ được tách thành từng chữ ở cột “Từng chữ”.'));
    }
    analysis.append(sameBlock, diffBlock);
    const note = el('p', 'hanzi-compare-note', 'Bộ thủ và số nét lấy từ dữ liệu Unihan và bộ dữ liệu nét vẽ của ứng dụng. Thành phần cấu tạo chưa có trong kho dữ liệu nên được ghi “Chưa có dữ liệu”; phần giải thích thêm của AI (nếu dùng) là gợi ý chưa kiểm chứng.');
    analysis.appendChild(note);
    container.appendChild(analysis);
  }

  function refreshStrokeDiagrams() {
    const api = stores();
    const list = api ? api.compare.list() : [];
    state.highlight = new Map();
    if (list.length > 1) {
      const base = list[0].word;
      for (const item of list.slice(1)) {
        const diff = strokeDiff(base, item.word);
        if (diff && diff.different.length) state.highlight.set(item.word, new Set(diff.different));
      }
      const baseDiff = new Set();
      for (const item of list.slice(1)) {
        const diff = strokeDiff(base, item.word);
        if (diff) diff.different.forEach(index => baseDiff.add(index));
      }
      if (baseDiff.size) state.highlight.set(base, baseDiff);
    }
    render();
  }

  function highlightSetup() {
    state.highlight = state.highlight || new Map();
  }

  async function add(entry) {
    const api = stores();
    if (!api) {
      toast('Chức năng so sánh chưa sẵn sàng. Hãy tải lại trang.');
      return { status: 'unavailable' };
    }
    const result = api.compare.add(entry);
    if (result.status === 'added') {
      toast('Đã thêm ' + (entry.word || '') + ' vào so sánh (' + result.list.length + '/' + api.compare.max + ').');
    } else if (result.status === 'duplicate') {
      toast((entry.word || 'Chữ này') + ' đã có trong danh sách so sánh.');
    } else if (result.status === 'full') {
      toast('Danh sách so sánh đã đủ ' + api.compare.max + ' chữ. Hãy xóa bớt trước khi thêm.');
    }
    await open({ silent: true });
    return result;
  }

  function setZoom(delta) {
    state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, state.zoom + delta));
    const grid = doc.querySelector('.hanzi-compare-grid');
    if (grid) grid.style.setProperty('--hanzi-compare-zoom', state.zoom + 'px');
    const label = doc.getElementById('hanzi-compare-zoom-label');
    if (label) label.textContent = state.zoom + 'px';
  }

  function clear() {
    const api = stores();
    if (!api) return;
    if (!root.confirm('Xóa toàn bộ danh sách so sánh?')) return;
    api.compare.clear();
    state.highlight = new Map();
    render();
    toast('Đã xóa toàn bộ danh sách so sánh.');
  }

  async function open(options) {
    const section = doc.getElementById('hanzi-compare-card');
    if (section) section.hidden = false;
    highlightSetup();
    await loadStructures();
    const list = stores() ? stores().compare.list() : [];
    if (list.length) {
      const strokes = await Promise.all(list.flatMap(item => [...item.word].filter(char => HANZI_RE.test(char)).map(loadStrokes)));
      void strokes;
      refreshStrokeDiagrams();
    } else {
      render();
    }
    if (!options || !options.silent) {
      const body = doc.getElementById('hanzi-compare-body');
      if (body && typeof body.scrollIntoView === 'function') {
        try { body.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
      }
    }
  }

  function close() {
    const section = doc.getElementById('hanzi-compare-card');
    if (section) section.hidden = true;
  }

  function bind() {
    const clearBtn = doc.getElementById('hanzi-compare-clear');
    if (clearBtn) clearBtn.addEventListener('click', clear);
    const zoomIn = doc.getElementById('hanzi-compare-zoom-in');
    if (zoomIn) zoomIn.addEventListener('click', () => setZoom(12));
    const zoomOut = doc.getElementById('hanzi-compare-zoom-out');
    if (zoomOut) zoomOut.addEventListener('click', () => setZoom(-12));
    const closeBtn = doc.getElementById('hanzi-compare-close');
    if (closeBtn) closeBtn.addEventListener('click', close);
    const addMore = doc.getElementById('hanzi-compare-add-more');
    if (addMore) {
      addMore.addEventListener('click', () => {
        const input = doc.getElementById('hsk-search');
        if (input) {
          input.focus();
          if (typeof input.scrollIntoView === 'function') {
            try { input.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
          }
        }
        toast('Hãy tìm từ ở ô tìm kiếm rồi bấm “Thêm vào so sánh”.');
      });
    }
    const askAi = doc.getElementById('hanzi-compare-ask-ai');
    if (askAi) {
      askAi.addEventListener('click', () => {
        const list = stores() ? stores().compare.list() : [];
        if (!list.length) {
          toast('Hãy thêm chữ vào danh sách trước khi hỏi AI.');
          return;
        }
        const prompt = [
          'Hãy giúp tôi phân biệt các chữ Hán sau: ' + list.map(item => item.word).join(', ') + '.',
          '',
          ...list.map(item => '- ' + item.word + ' | pinyin: ' + (item.pinyin || 'chưa rõ') + ' | nghĩa: ' + (item.vi || 'chưa rõ')),
          '',
          'Hãy chỉ ra khác biệt về hình dạng, số nét, bộ thủ và cách nhớ nhanh. Nói rõ đâu là nhận định của bạn chứ không phải dữ liệu tra cứu.'
        ].join('\n');
        const chat = root.BVTAiChat;
        if (chat && typeof chat.ask === 'function') chat.ask(prompt);
        else if (chat && typeof chat.open === 'function') chat.open(prompt);
        else toast('AI chat chưa sẵn sàng. Hãy tải lại trang rồi thử lại.');
      });
    }
    if (root.document) {
      root.document.addEventListener('bvt:store-change', event => {
        const kind = event && event.detail && event.detail.kind;
        if (!kind || kind === 'compare') render();
      });
    }
    render();
  }

  const api = {
    open, close, add, render, bind, loadStructures, structureFor, summaryLines, strokeDiff, setZoom, clear, state,
    strokeDiffFor, strokesDiffer, medianDistance, medianLength, resample,
    STROKE_MATCH_TOLERANCE, STROKE_LENGTH_TOLERANCE
  };
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root && root.document) {
    root.BVTHanziCompare = api;
    if (doc && doc.readyState !== 'loading') bind();
    else if (doc) doc.addEventListener('DOMContentLoaded', bind);
  }
})();
