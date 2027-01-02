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
  // Vietnamese glosses baked per HSK record by tools/build_hsk_gloss.cjs. Menu 1.2 reads
  // this file instead of the 122k-row CVDICT dataset so the vocabulary browser stands alone.
  const GLOSS_URL = './data/hsk-3.0-vi-gloss-20270101.json?v=hsk-gloss-20270101a';
  // White robot mark for the ask-AI action. The head, the two round eyes and the smile
  // live in one evenodd path, so the eyes and mouth punch through to the button gradient.
  const ASK_AI_ICON = '<svg class="hsk-ask-ai-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<path fill="currentColor" fill-rule="evenodd" d="'
    + 'M7.8 6.2h8.4a4.2 4.2 0 0 1 4.2 4.2v3.8a4.2 4.2 0 0 1-4.2 4.2H7.8a4.2 4.2 0 0 1-4.2-4.2v-3.8a4.2 4.2 0 0 1 4.2-4.2Z'
    + 'M9 8.9a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z'
    + 'M15 8.9a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z'
    + 'M8.9 13.9h6.2a3.1 3.1 0 0 1-6.2 0Z"/>'
    + '<g fill="currentColor">'
    + '<path d="M2.4 9.8a1.2 1.2 0 0 1 1.2 1.2v2a1.2 1.2 0 0 1-2.4 0v-2a1.2 1.2 0 0 1 1.2-1.2Z"/>'
    + '<path d="M21.6 9.8a1.2 1.2 0 0 1 1.2 1.2v2a1.2 1.2 0 0 1-2.4 0v-2a1.2 1.2 0 0 1 1.2-1.2Z"/>'
    + '</g>'
    + '<path d="M12 6.2V3.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    + '<circle cx="12" cy="2.6" r="1.6" fill="currentColor"/>'
    + '</svg>';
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

  // HSK records can disambiguate common senses when CVDICT has homographs with
  // identical headwords and readings. Keep these priorities scoped to the record.
  const HSK_GLOSS_PREFERENCES = [
    { word: '后', pinyin: 'hòu', level: '一级', preferredTerms: ['phía sau', 'đằng sau', 'sau này', 'sau đó', 'sau'] }
  ];

  function primaryLevel(levelName) {
    const match = String(levelName || '').match(/^(七-九级|[一二三四五六]级)/);
    return match ? match[1] : '';
  }

  function sensePreferenceScore(row, record) {
    const rule = HSK_GLOSS_PREFERENCES.find(item =>
      normalizeWord(record && record.word) === normalizeWord(item.word) &&
      normalizePinyin(record && record.pinyin) === normalizePinyin(item.pinyin) &&
      primaryLevel(record && record.levelName) === item.level
    );
    if (!rule) return 0;
    const gloss = normalizeSearch(row && row[3]);
    return rule.preferredTerms.some(term => gloss.includes(normalizeSearch(term))) ? 100 : 0;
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

  function glossScore(row, recordWord, record) {
    const gloss = String(row[3] || '').trim();
    const lower = gloss.toLowerCase();
    let score = 0;
    if (/^·?\s*họ\s*\[/.test(lower)) score -= 100;
    if (/^·?\s*biến thể/.test(lower)) score -= 70;
    if (/^viết tắt của/.test(lower)) score -= 60;
    if (/^xem\s/.test(lower)) score -= 80;
    if (/^dùng trong\s/.test(lower)) score -= 60;
    if (gloss.startsWith('·')) score += 20;
    if (/^[A-ZÀ-ỸĀ-ſ]/.test(String(row[2] || '').trim())) score -= 5;
    if (normalizeWord(row[0]) === recordWord) score += 5;
    else if (normalizeWord(row[1]) === recordWord) score += 2;
    score += sensePreferenceScore(row, record);
    // When CVDICT has several rows with the same Hanzi and reading, prefer a
    // gloss whose Vietnamese part-of-speech label agrees with the official HSK
    // record. This resolves cases such as 只 zhī (量) without borrowing the
    // unrelated 只 zhǐ (副) meaning.
    const cixing = String(record && record.cixing || '').split(/[、，,]/).map(part => part.trim());
    for (const code of cixing) {
      const label = POS_LABELS[code];
      if (label && lower.includes(label)) score += 25;
    }
    return score;
  }

  function primarySense(gloss) {
    return normalizeSearch(gloss).split(/[;·]/)[0].replace(/\(.*$/, '').trim();
  }

  function stripToneMarks(value) {
    return normalizePinyin(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function pinyinSyllables(value) {
    return String(value || '').toLowerCase()
      .replace(/u:/g, 'v').replace(/ü/g, 'v')
      .normalize('NFD').replace(/u\u0308/g, 'v')
      .split(/[\s\-·/’']+/).filter(Boolean)
      .map(syl => syl.replace(/[^\p{L}\p{N}\u0300-\u036f]/gu, ''));
  }

  function toneMarkValue(mark) {
    return { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }[mark] || 5;
  }

  function syllableTone(syl) {
    const m = String(syl || '').normalize('NFD').match(/[\u0300-\u036f]/);
    return m ? toneMarkValue(m[0]) : 5;
  }

  // The tone picker only narrows the Pinyin reading of a query, the same way the Menu 1.1
  // picker does: every syllable the query covers must carry the selected tone.
  function pinyinBaseOf(syllable) {
    return stripToneMarks(syllable).replace(/[0-9]+$/, '');
  }

  function isPinyinVowel(letter) {
    return 'aeiouv'.includes(String(letter || '').toLowerCase());
  }

  function tonedLetters(value) {
    const letters = [];
    const source = String(value || '').toLowerCase()
      .replace(/u:/g, 'v').replace(/ü/g, 'v')
      .normalize('NFD').replace(/u\u0308/g, 'v');
    for (const ch of source) {
      if (/[\u0300-\u036f]/.test(ch)) {
        if (letters.length) letters[letters.length - 1].mark = ch;
        continue;
      }
      if (/[\p{L}\p{N}]/u.test(ch)) letters.push({ letter: ch, mark: '' });
    }
    return letters;
  }

  // Vowels that open a syllable inside letters[from..to). "gui" is one syllable, "yiban" two.
  function syllableStarts(letters, from, to) {
    const starts = [];
    let expectStart = true;
    let seenVowel = false;
    for (let i = from; i < to; i += 1) {
      if (isPinyinVowel(letters[i].letter)) {
        if (expectStart) { starts.push(i); expectStart = false; }
        seenVowel = true;
      } else if (seenVowel) {
        expectStart = true;
        seenVowel = false;
      }
    }
    return starts;
  }

  function syllableToneAt(letters, start) {
    let first = letters.length;
    for (let i = start; i < letters.length; i += 1) {
      if (isPinyinVowel(letters[i].letter)) { first = i; break; }
    }
    if (first >= letters.length) return 5;
    let next = letters.length;
    for (let i = first + 1; i < letters.length; i += 1) {
      if (isPinyinVowel(letters[i].letter)) { next = i; break; }
    }
    for (let i = first; i < next; i += 1) {
      if (letters[i].mark) return toneMarkValue(letters[i].mark);
    }
    // "gui", "shuo": the mark sits on the second vowel of the same cluster.
    if (next === first + 1 && letters[next] && letters[next].mark) return toneMarkValue(letters[next].mark);
    return 5;
  }

  function typedTones(query) {
    return pinyinSyllables(query).map(syl => {
      const digit = /([1-5])$/.exec(syl);
      if (digit) return Number(digit[1]);
      if (!/[\u0300-\u036f]/.test(syl.normalize('NFD'))) return null;
      return syllableTone(syl);
    });
  }

  function pinyinToneMatches(recordPinyin, query, tone) {
    if (tone === null || tone === undefined) return true;
    const selected = Number(tone);
    if (typedTones(query).some(value => value !== null && value !== selected)) return false;
    const letters = tonedLetters(recordPinyin);
    const toneless = letters.map(item => item.letter).join('');
    const bases = pinyinSyllables(query).map(pinyinBaseOf).filter(Boolean);
    if (!letters.length || !bases.length) return false;
    let from = 0;
    for (const base of bases) {
      const at = toneless.indexOf(base, from);
      if (at < 0) return false;
      const starts = syllableStarts(letters, at, Math.min(letters.length, at + base.length));
      if (!starts.length) return false;
      if (starts.some(index => syllableToneAt(letters, index) !== selected)) return false;
      from = at + 1;
    }
    return true;
  }

  function pinyinLetterTokens(value) {
    const s = String(value || '').toLowerCase()
      .replace(/u:/g, 'v').replace(/ü/g, 'v')
      .normalize('NFD').replace(/u\u0308/g, 'v')
      .replace(/[\s\-·/’']/g, '')
      .replace(/[^\p{L}\p{N}\u0300-\u036f]/gu, '');
    const tokens = [];
    for (const ch of s) {
      if (/[\u0300-\u036f]/.test(ch)) {
        if (tokens.length && !tokens[tokens.length - 1].toneMark) tokens[tokens.length - 1].toneMark = ch;
      } else {
        tokens.push({ base: ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), toneMark: '' });
      }
    }
    return tokens;
  }

  function numericPinyinParts(value) {
    return String(value || '').toLowerCase()
      .replace(/u:/g, 'v').replace(/ü/g, 'v')
      .normalize('NFD').replace(/u\u0308/g, 'v')
      .replace(/[^a-z0-9\s]/g, ' ')
      .trim().split(/\s+/).filter(Boolean)
      .map(function (part) {
        const match = part.match(/^([a-zv]+)([1-5])$/);
        return match ? { base: match[1], tone: Number(match[2]) } : null;
      });
  }

  function numericPinyinForBases(value, bases) {
    const tokens = pinyinLetterTokens(value);
    const syllables = Array.isArray(bases) ? bases : [];
    if (!tokens.length || !syllables.length || syllables.reduce((sum, base) => sum + base.length, 0) !== tokens.length) return '';
    const numeric = [];
    let position = 0;
    for (const base of syllables) {
      const slice = tokens.slice(position, position + base.length);
      if (slice.map(token => token.base).join('') !== base) return '';
      const toneToken = slice.find(token => token.toneMark);
      const tone = toneToken ? toneMarkValue(toneToken.toneMark) : 5;
      numeric.push(tone === 5 ? base : base + tone);
      position += base.length;
    }
    return numeric.join('');
  }

  function alignPinyin(hskValue, cvValue) {
    const tokens = pinyinLetterTokens(hskValue);
    const cvSyllables = pinyinSyllables(cvValue);
    if (!tokens.length || !cvSyllables.length) return null;
    const bases = cvSyllables.map(stripToneMarks);
    if (bases.reduce((sum, b) => sum + b.length, 0) !== tokens.length) return null;
    const diffs = [];
    let pos = 0;
    for (let i = 0; i < bases.length; i++) {
      const slice = tokens.slice(pos, pos + bases[i].length);
      if (slice.map(t => t.base).join('') !== bases[i]) return null;
      pos += bases[i].length;
      const hskToneToken = slice.find(t => t.toneMark);
      const hskTone = hskToneToken ? toneMarkValue(hskToneToken.toneMark) : 5;
      const cvTone = syllableTone(cvSyllables[i]);
      if (hskTone === cvTone) continue;
      let kind = 'other';
      if (bases[i] === 'r' && i === bases.length - 1) kind = 'erhua';
      else if (bases[i] === 'bu' && ((hskTone === 2 && cvTone === 4) || (hskTone === 4 && cvTone === 2))) kind = 'bu';
      else if (bases[i] === 'yi' && cvTone === 1 && hskTone !== 1) kind = 'yi';
      else if (hskTone === 5 || cvTone === 5) kind = 'neutral';
      diffs.push({ index: i, base: bases[i], hskTone, cvTone, kind });
    }
    return { diffs, kinds: [...new Set(diffs.map(d => d.kind))] };
  }

  function alternateReadingGlossRows(record, candidates) {
    // CVDICT can file a word under one reading while its own gloss notes another
    // reading explicitly ("cũng đọc là [xie3]"). Only treat such a row as a match
    // when the noted reading equals the HSK reading letter-for-letter and tone-for-tone.
    const rows = [];
    (candidates || []).forEach(function (row) {
      const match = String((row && row[3]) || '').match(/cũng đọc là \[([^\]]+)\]|cũng đọc \[([^\]]+)\]|đọc là \[([^\]]+)\]/i);
      if (!match) return;
      const noted = String(match[1] || match[2] || match[3] || '');
      const notedParts = numericPinyinParts(noted);
      if (!notedParts.length || notedParts.some(part => !part)) return;
      const notedNumeric = notedParts.map(part => part.base + part.tone).join('');
      const hskNumeric = numericPinyinForBases(record.pinyin, notedParts.map(part => part.base));
      if (notedNumeric && notedNumeric === hskNumeric) rows.push(row);
    });
    return rows;
  }

  function findExactGloss(record, index) {
    const candidates = index && index.get(normalizeWord(record && record.word));
    if (!candidates || !candidates.length) return null;
    const pinyin = normalizePinyin(record.pinyin);
    if (!pinyin) return null;
    const recordWord = normalizeWord(record.word);
    const exact = candidates.filter(row => normalizePinyin(row[2]) === pinyin);
    if (exact.length) {
      if (exact.length === 1) return exact[0];
      const scoredExact = exact.map((row, order) => ({ row, order, score: glossScore(row, recordWord, record) }));
      scoredExact.sort((a, b) => b.score - a.score || a.order - b.order);
      const bestExactScore = scoredExact[0].score;
      const tiedExact = scoredExact.filter(item => item.score === bestExactScore).map(item => item.row);
      if (tiedExact.length > 1 && new Set(tiedExact.map(row => primarySense(row[3]))).size > 1) {
        if (record && typeof record === 'object') record.glossStatus = 'needs_review';
        return null;
      }
      return tiedExact[0];
    }
    const alternatives = String(record.pinyin || '').split('/').map(x => x.trim()).filter(Boolean);
    const acceptable = [];
    let hasAlignment = false;
    candidates.forEach((row, order) => {
      let best = null;
      for (const alt of (alternatives.length ? alternatives : [record.pinyin])) {
        const aligned = alignPinyin(alt, row[2]);
        if (!aligned) continue;
        hasAlignment = true;
        if (aligned.kinds.includes('other')) continue;
        if (!best || aligned.diffs.length < best.diffs.length) best = { row, order, diffs: aligned.diffs, kinds: aligned.kinds };
      }
      if (best) acceptable.push(best);
    });
    if (!acceptable.length) {
      // Last resort, only when no exact/tier-2 match exists: CVDICT rows whose own
      // gloss explicitly notes the HSK reading as an alternate ("cũng đọc là […]").
      const alternateRows = alternateReadingGlossRows(record, candidates);
      if (alternateRows.length === 1) return alternateRows[0];
      if (alternateRows.length > 1 && new Set(alternateRows.map(row => primarySense(row[3]))).size === 1) return alternateRows[0];
      if (hasAlignment && record && typeof record === 'object') record.glossStatus = 'needs_review';
      return null;
    }
    const scored = acceptable.map(item => ({ ...item, score: glossScore(item.row, recordWord, record) - item.diffs.length * 10 }));
    scored.sort((a, b) => b.score - a.score || a.order - b.order);
    const bestScore = scored[0].score;
    const tied = scored.filter(item => item.score === bestScore).map(item => item.row);
    if (tied.length > 1 && new Set(tied.map(row => primarySense(row[3]))).size > 1) {
      if (record && typeof record === 'object') record.glossStatus = 'needs_review';
      return null;
    }
    return tied[0];
  }

  function buildGlossMap(payload) {
    const map = new Map();
    const rows = payload && Array.isArray(payload.records) ? payload.records : [];
    rows.forEach(entry => {
      if (!entry || entry.id === undefined || entry.id === null) return;
      const vi = String(entry.vi || '');
      map.set(String(entry.id), { vi, status: String(entry.status || (vi ? 'ok' : 'missing')) });
    });
    return map;
  }

  // Baked gloss first; the CVDICT lookup stays only as a transition fallback for an
  // environment where the gloss file could not be fetched.
  function glossFor(record, dictionaryIndex, glossMap) {
    const baked = glossMap && glossMap.get(String((record && record.id) || ''));
    if (baked && baked.vi) return { vi: baked.vi, status: 'ok', source: 'gloss' };
    if (dictionaryIndex) {
      const row = findExactGloss(record, dictionaryIndex);
      if (row && row[3]) return { vi: String(row[3]), status: 'ok', source: 'cvdict' };
    }
    return { vi: '', status: baked ? baked.status : '', source: 'none' };
  }

  function filterRecords(records, level, query, dictionaryIndex, glossMap, tone) {
    const q = normalizeSearch(query);
    const toneActive = tone !== null && tone !== undefined && tone !== '' && !/[\u3400-\u9fff]/.test(String(query || ''));
    return (Array.isArray(records) ? records : []).filter(record => {
      if (level && level !== 'all' && primaryLevel(record.levelName) !== level) return false;
      if (!q) return true;
      if (toneActive) return pinyinToneMatches(record.pinyin, query, tone);
      const fields = [record.word, record.pinyin, record.cixing, record.levelName].map(normalizeSearch);
      return fields.some(value => value.includes(q)) || normalizeSearch(glossFor(record, dictionaryIndex, glossMap).vi).includes(q);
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

    const levelButtons = Array.from(details.querySelectorAll('[data-hsk-level]'));
    const searchInput = doc.getElementById('hsk-search');
    const status = doc.getElementById('hsk-status');
    const count = doc.getElementById('hsk-result-count');
    const list = doc.getElementById('hsk-vocabulary-list');
    const prevButtons = Array.from(details.querySelectorAll('[data-hsk-prev]'));
    const nextButtons = Array.from(details.querySelectorAll('[data-hsk-next]'));
    const pageLabel = doc.getElementById('hsk-page-label');
    const toneButtons = Array.from(details.querySelectorAll('[data-hsk-tone]'));
    // Không đánh dấu đã bound khi DOM chưa đủ: lần gọi init() sau phải có cơ hội gắn lại.
    if (![searchInput, status, count, list, pageLabel].every(Boolean) || !levelButtons.length || !prevButtons.length || !nextButtons.length) return;
    details.dataset.hskBound = 'true';

    let records = null;
    let ordinalByRecord = new Map();
    let loadPromise = null;
    let page = 1;
    let selectedLevel = '';
    let showAllLevels = true;
    let selectedTone = null;
    let dictionaryIndex = null;
    let glossMap = new Map();
    let bakedGlossReady = false;

    // The baked gloss file answers every record, so the 122k-row CVDICT index is only
    // built when that file is unavailable.
    function ensureDictionaryIndex() {
      if (bakedGlossReady) return null;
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

    if (typeof win.addEventListener === 'function' && !win.__hskCardStateBound) {
      win.__hskCardStateBound = true;
      win.addEventListener('bvt:store-change', () => {
        const list = doc.getElementById('hsk-word-list');
        if (!list) return;
        list.querySelectorAll('.hsk-word-card').forEach(card => {
          const compareBtn = card.querySelector('[data-hsk-action="compare"]');
          const savedBtn = card.querySelector('[data-hsk-action="saved"]');
          const api = win.BVTStores;
          if (!api) return;
          const hanzi = String(card.dataset.hanzi || '');
          const pinyin = String(card.dataset.pinyin || '');
          if (compareBtn) {
            const active = api.compare.has(hanzi);
            compareBtn.classList.toggle('is-active', active);
            compareBtn.setAttribute('aria-pressed', String(active));
          }
          if (savedBtn) {
            const active = api.saved.has(hanzi, pinyin);
            savedBtn.classList.toggle('is-active', active);
            savedBtn.setAttribute('aria-pressed', String(active));
          }
        });
      });
    }

    function render() {
      list.replaceChildren();
      if (!selectedLevel && !showAllLevels && !String(searchInput.value || '').trim()) {
        page = 1;
        count.textContent = '0 mục';
        pageLabel.textContent = '—';
        prevButtons.forEach(button => { button.disabled = true; });
        nextButtons.forEach(button => { button.disabled = true; });
        appendText(list, 'p', 'hsk-empty', 'Nhập chữ Hán, Pinyin hoặc nghĩa tiếng Việt để tra cứu trên toàn bộ HSK 1–9; hoặc chọn một cấp để xem riêng.');
        return;
      }
      if (!records) {
        if (status && !status.hidden && /Không tải được danh sách HSK/.test(status.textContent || '')) {
          list.replaceChildren();
          const retry = doc.createElement('button');
          retry.type = 'button';
          retry.className = 'btn secondary tiny hsk-retry-button';
          retry.dataset.hskRetry = 'true';
          retry.textContent = 'Thử tải lại';
          retry.addEventListener('click', () => { loadData().catch(() => {}); });
          const holder = doc.createElement('p');
          holder.className = 'hsk-empty';
          holder.appendChild(retry);
          list.appendChild(holder);
        }
        return;
      }
      const index = ensureDictionaryIndex();
      const filtered = filterRecords(records, selectedLevel, searchInput.value, index, glossMap, selectedTone);
      const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      page = Math.max(1, Math.min(page, pages));
      count.textContent = filtered.length.toLocaleString('vi-VN') + ' mục';
      if (selectedTone !== null && String(searchInput.value || '').trim()) count.title = 'Đã lọc Pinyin theo thanh ' + (selectedTone === 5 ? 'nhẹ' : selectedTone);
      else count.title = '';
      if (selectedTone !== null && !filtered.length) {
        appendText(list, 'p', 'hsk-empty', 'Không có từ nào mang thanh ' + (selectedTone === 5 ? 'nhẹ' : selectedTone) + ' cho phiên âm này. Bỏ chọn thanh để xem lại.');
      }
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
        const gloss = glossFor(record, index, glossMap);
        const needsReview = !gloss.vi && gloss.status === 'needs_review';
        const meaning = appendText(main, 'div', 'hsk-word-meaning', gloss.vi || (needsReview ? 'Cần rà soát nghĩa' : 'Chưa khớp nghĩa'));
        meaning.title = gloss.vi || (needsReview ? 'Có nhiều nghĩa khớp chính xác, cần rà soát trước khi chọn nghĩa chính.' : 'Chưa có nghĩa khớp chính xác trong dữ liệu HSK.');
        if (!gloss.vi) meaning.setAttribute('aria-label', needsReview ? 'Cần rà soát nghĩa' : 'Chưa có nghĩa khớp chính xác trong dữ liệu HSK');
        const meta = doc.createElement('div');
        meta.className = 'hsk-word-meta';
        const level = LEVELS.find(item => item.key === primaryLevel(record.levelName));
        appendText(meta, 'span', 'hsk-level-badge', (level ? level.label : record.levelName) + ' · ' + record.levelName);
        if (record.cixing) appendText(meta, 'span', 'hsk-pos', 'Từ loại: ' + formatPartOfSpeech(record.cixing));
        const actions = doc.createElement('div');
        actions.className = 'hsk-word-actions';
        const hanzi = String(record.word || '').replace(/[0-9]+$/, '');
        card.dataset.hanzi = hanzi;
        card.dataset.pinyin = String(record.pinyin || '');
        const speakBtn = doc.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'hsk-speak-button';
        speakBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">🔊</span><span class="hsk-action-label">Phát Âm</span>';
        speakBtn.setAttribute('aria-label', 'Phát âm ' + hanzi);
        speakBtn.title = 'Nghe phát âm';
        speakBtn.addEventListener('click', () => {
          if (!win.speechSynthesis || typeof win.SpeechSynthesisUtterance !== 'function') {
            if (status) { status.hidden = false; status.textContent = 'Trình duyệt chưa hỗ trợ phát âm.'; }
            return;
          }
          win.speechSynthesis.cancel();
          const utterance = new win.SpeechSynthesisUtterance(hanzi);
          utterance.lang = 'zh-CN';
          utterance.rate = 0.82;
          win.speechSynthesis.speak(utterance);
        });
        const basicWriteBtn = doc.createElement('button');
        basicWriteBtn.type = 'button';
        basicWriteBtn.className = 'hsk-write-button hsk-write-basic';
        basicWriteBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">✍</span><span class="hsk-action-label">Viết Cơ Bản</span>';
        basicWriteBtn.setAttribute('aria-label', 'Viết cơ bản ' + hanzi);
        basicWriteBtn.title = 'Viết cơ bản: viết đủ số nét là xong';
        basicWriteBtn.addEventListener('click', () => {
          if (typeof win.__bvtOpenBasicWriting !== 'function') {
            if (status) { status.hidden = false; status.textContent = 'Chức năng viết cơ bản đang tải. Hãy thử lại.'; }
            return;
          }
          try { win.__bvtOpenBasicWriting({ word: hanzi, pinyin: String(record.pinyin || ''), meaning: String(gloss.vi || '') }); }
          catch (_) { if (status) { status.hidden = false; status.textContent = 'Không mở được cửa sổ viết cơ bản. Hãy thử lại.'; } }
        });
        const writeBtn = doc.createElement('button');
        writeBtn.type = 'button';
        writeBtn.className = 'hsk-write-button hsk-write-advanced';
        writeBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">✍</span><span class="hsk-action-label">Viết Nâng Cao</span>';
        writeBtn.setAttribute('aria-label', 'Viết nâng cao ' + hanzi);
        writeBtn.title = 'Viết nâng cao: lặp lại và cộng dồn từng nét';
        writeBtn.addEventListener('click', async () => {
          const api = win.BVTHSKWriting;
          if (!api || typeof api.open !== 'function') {
            if (status) { status.hidden = false; status.textContent = 'Chức năng luyện viết đang tải. Hãy thử lại.'; }
            return;
          }
          try { api.open({ word: hanzi, level: record.levelName || '' }); }
          catch (_) { if (status) { status.hidden = false; status.textContent = 'Không mở được cửa sổ luyện viết. Hãy thử lại.'; } }
        });
        const askAiBtn = doc.createElement('button');
        askAiBtn.type = 'button';
        askAiBtn.className = 'hsk-ask-ai-button';
        askAiBtn.dataset.hskAskAi = hanzi;
        askAiBtn.innerHTML = ASK_AI_ICON + '<span class="hsk-ask-ai-label">HỎI AI</span>';
        askAiBtn.addEventListener('click', () => {
          const hanzi = String(record.word || '').replace(/[0-9]+$/, '');
          const pinyin = String(record.pinyin || '');
          const meaningVi = String(gloss.vi || (needsReview ? 'Cần rà soát nghĩa' : 'Chưa có nghĩa tiếng Việt trong dữ liệu'));
          const hskLevel = String(record.levelName || '');
          const prompt = [
            'Hãy giải thích chi tiết cách sử dụng từ vựng tiếng Trung sau:',
            '',
            '- Chữ Hán: ' + hanzi,
            '- Pinyin: ' + pinyin,
            '- Nghĩa tiếng Việt: ' + meaningVi,
            '- Cấp độ HSK: ' + hskLevel,
            '',
            'Hãy giải thích cách dùng từ trong thực tế, các ngữ cảnh thường gặp, vị trí và chức năng của từ trong câu, những lỗi người học sơ cấp dễ mắc phải.',
            '',
            'Đưa ra một số câu ví dụ tiếng Trung kèm Pinyin và bản dịch tiếng Việt. Nếu từ này có từ gần nghĩa hoặc dễ nhầm lẫn, hãy phân biệt rõ cách sử dụng.',
            '',
            'Giải thích bằng tiếng Việt dễ hiểu, ưu tiên ví dụ phù hợp với cấp độ HSK của người học.'
          ].join('\n');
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
            if (ask) { ask(); return; }
            waited += 100;
            if (waited >= 3000) {
              if (status) {
                status.hidden = false;
                status.textContent = 'Không mở được AI chat. Hãy tải lại trang rồi thử lại.';
              }
              return;
            }
            setTimeout(poll, 100);
          };
          setTimeout(poll, 100);
        });
        const readBtn = doc.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'hsk-read-button hsk-card-action';
        readBtn.dataset.hskAction = 'read';
        readBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">🎙️</span><span class="hsk-action-label">Luyện Đọc</span>';
        readBtn.setAttribute('aria-label', 'Luyện đọc từ ' + hanzi);
        readBtn.title = 'Thu âm và nhận diện lời đọc (không phải điểm phát âm)';
        readBtn.addEventListener('click', () => {
          if (typeof win.__bvtReadPractice !== 'function') {
            if (status) { status.hidden = false; status.textContent = 'Chức năng luyện đọc đang tải. Hãy thử lại.'; }
            return;
          }
          try {
            win.__bvtReadPractice({ word: hanzi, pinyin: String(record.pinyin || ''), vi: String(gloss.vi || ''), level: String(record.levelName || '') });
          } catch (_) {
            if (status) { status.hidden = false; status.textContent = 'Không mở được cửa sổ luyện đọc. Hãy thử lại.'; }
          }
        });
        const compareBtn = doc.createElement('button');
        compareBtn.type = 'button';
        compareBtn.className = 'hsk-compare-button hsk-card-action';
        compareBtn.dataset.hskAction = 'compare';
        compareBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">🆚</span><span class="hsk-action-label">Thêm Vào So Sánh</span>';
        compareBtn.setAttribute('aria-label', 'Thêm ' + hanzi + ' vào danh sách so sánh Hán tự');
        compareBtn.title = 'Thêm vào danh sách so sánh (tối đa 8 chữ)';
        compareBtn.addEventListener('click', () => {
          const api = win.BVTHanziCompare;
          if (!api || typeof api.add !== 'function') {
            if (status) { status.hidden = false; status.textContent = 'Chức năng so sánh đang tải. Hãy thử lại.'; }
            return;
          }
          api.add({ word: hanzi, pinyin: String(record.pinyin || ''), vi: String(gloss.vi || ''), level: String(record.levelName || ''), cixing: String(record.cixing || '') });
          syncCardState();
        });
        const savedBtn = doc.createElement('button');
        savedBtn.type = 'button';
        savedBtn.className = 'hsk-saved-button hsk-card-action';
        savedBtn.dataset.hskAction = 'saved';
        savedBtn.innerHTML = '<span class="hsk-action-icon" aria-hidden="true">⭐</span><span class="hsk-action-label">Thêm Vào Để Nhớ</span>';
        savedBtn.setAttribute('aria-label', 'Lưu ' + hanzi + ' vào danh sách từ để nhớ');
        savedBtn.title = 'Lưu từ vào danh sách “Từ để nhớ” trên trình duyệt này';
        savedBtn.addEventListener('click', () => {
          const api = win.BVTStores;
          if (!api) {
            if (status) { status.hidden = false; status.textContent = 'Chức năng lưu từ đang tải. Hãy thử lại.'; }
            return;
          }
          const pinyin = String(record.pinyin || '');
          if (api.saved.has(hanzi, pinyin)) {
            api.saved.remove(hanzi, pinyin);
            if (typeof win.toast === 'function') win.toast('Đã bỏ ' + hanzi + ' khỏi danh sách để nhớ.');
          } else {
            const result = api.saved.add({ word: hanzi, pinyin: pinyin, vi: String(gloss.vi || ''), level: String(record.levelName || ''), cixing: String(record.cixing || '') });
            if (result.status === 'added' && typeof win.toast === 'function') win.toast('Đã lưu ' + hanzi + ' vào danh sách để nhớ.');
            else if (result.status === 'full' && typeof win.toast === 'function') win.toast('Danh sách để nhớ đã đầy.');
          }
          syncCardState();
        });
        function syncCardState() {
          const compareApi = win.BVTStores;
          if (compareApi) {
            const inCompare = compareApi.compare.has(hanzi);
            compareBtn.classList.toggle('is-active', inCompare);
            compareBtn.setAttribute('aria-pressed', String(inCompare));
            compareBtn.title = inCompare ? hanzi + ' đã có trong danh sách so sánh' : 'Thêm vào danh sách so sánh (tối đa 8 chữ)';
            const isSaved = compareApi.saved.has(hanzi, String(record.pinyin || ''));
            savedBtn.classList.toggle('is-active', isSaved);
            savedBtn.setAttribute('aria-pressed', String(isSaved));
            savedBtn.title = isSaved ? hanzi + ' đã có trong danh sách để nhớ, bấm để bỏ' : 'Lưu từ vào danh sách “Từ để nhớ” trên trình duyệt này';
          }
          card.dataset.compareState = compareBtn.classList.contains('is-active') ? 'in-list' : 'not-in-list';
          card.dataset.savedState = savedBtn.classList.contains('is-active') ? 'saved' : 'not-saved';
        }
        syncCardState();
        actions.append(speakBtn, readBtn, basicWriteBtn, writeBtn, askAiBtn, compareBtn, savedBtn);
        card.append(main, meta, actions);
        list.appendChild(card);
      }
      if (!filtered.length) {
        appendText(list, 'p', 'hsk-empty', selectedLevel ? 'Không tìm thấy từ trong cấp HSK đã chọn.' : 'Không tìm thấy từ phù hợp trong HSK 1–9.');
      }
    }

    async function loadData() {
      if (records) return records;
      if (!loadPromise) {
        status.hidden = false;
        status.textContent = 'Đang tải danh sách HSK 3.0…';
        const readJson = url => win.fetch(url).then(response => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        });
        loadPromise = Promise.all([readJson(DATA_URL), readJson(GLOSS_URL).catch(() => null)]).then(([data, glossPayload]) => {
          if (!data || !Array.isArray(data.records) || data.records.length !== 11000) {
            throw new Error('Dữ liệu HSK không đầy đủ');
          }
          records = data.records;
          glossMap = buildGlossMap(glossPayload);
          bakedGlossReady = Array.from(glossMap.values()).some(entry => entry.vi);
          ordinalByRecord = buildOrdinalMap(records);
          status.textContent = '';
          status.hidden = true;
          render();
          return records;
        }).catch(error => {
          loadPromise = null;
          status.hidden = false;
          status.textContent = 'Không tải được danh sách HSK. Hãy kiểm tra kết nối rồi thử lại.';
          Promise.resolve().then(() => render());
          throw error;
        });
      }
      return loadPromise;
    }

    function activateLevel(level) {
      selectedLevel = LEVELS.some(item => item.key === level) ? level : '';
      showAllLevels = !selectedLevel;
      try {
        if (selectedLevel) win.localStorage.setItem('bvt-study-hsk-level-v1', selectedLevel);
        else win.localStorage.removeItem('bvt-study-hsk-level-v1');
      } catch (_) {}
      levelButtons.forEach(button => {
        const isAllButton = !button.dataset.hskLevel;
        button.setAttribute('aria-pressed', String(isAllButton ? showAllLevels : button.dataset.hskLevel === selectedLevel));
      });
      if (selectedLevel && typeof win.dispatchEvent === 'function' && typeof win.CustomEvent === 'function') {
        win.dispatchEvent(new win.CustomEvent('bvt:hsk-level-change', { detail: { level: selectedLevel, source: 'menu1' } }));
      }
      searchInput.disabled = false;
      page = 1;
      if (!selectedLevel) {
        if (records) render();
        else loadData().catch(() => {});
        return;
      }
      if (records) render();
      else loadData().catch(() => {});
    }
    win.__loadHskRecords = loadData;
    win.__selectHskBrowserLevel = activateLevel;
    if (typeof win.dispatchEvent === 'function' && typeof win.CustomEvent === 'function') {
      win.dispatchEvent(new win.CustomEvent('bvt:hsk-api-ready'));
    }
    levelButtons.forEach(button => {
      if (!button.dataset.hskLevel) button.setAttribute('aria-pressed', 'true');
      button.addEventListener('click', () => activateLevel(button.dataset.hskLevel));
    });
    searchInput.disabled = false;
    searchInput.addEventListener('input', () => {
      page = 1;
      if (!records) { if (String(searchInput.value || '').trim()) loadData().catch(() => {}); else render(); return; }
      render();
    });
    toneButtons.forEach(button => button.addEventListener('click', () => {
      const next = Number(button.dataset.hskTone);
      selectedTone = selectedTone === next ? null : next;
      toneButtons.forEach(item => item.setAttribute('aria-pressed', Number(item.dataset.hskTone) === selectedTone ? 'true' : 'false'));
      page = 1;
      if (!records) { if (String(searchInput.value || '').trim()) loadData().catch(() => {}); else render(); return; }
      render();
    }));
    prevButtons.forEach(button => button.addEventListener('click', () => { page = Math.max(1, page - 1); render(); }));
    nextButtons.forEach(button => button.addEventListener('click', () => { page += 1; render(); }));
    render();
    // The panel is visible on load, so fetch the list right away; the empty state above is only
    // for a browser opened inside a hidden submenu.
    if (!(details.closest && details.closest('[hidden]'))) loadData().catch(() => {});
    list.addEventListener('click', event => {
      return;
    });
    win.__hskDictionaryLoaded = () => {
      dictionaryIndex = null;
      if (records) render();
    };
    win.__hskDictionaryTest = { primaryLevel, normalizeWord, normalizePinyin, formatPartOfSpeech, buildDictionaryIndex, findExactGloss, filterRecords, levels: LEVELS };
  }

  return { DATA_URL, GLOSS_URL, PAGE_SIZE, LEVELS, primaryLevel, normalizeWord, normalizePinyin, normalizeSearch, formatPartOfSpeech, buildDictionaryIndex, findExactGloss, buildGlossMap, glossFor, filterRecords, buildPracticeSet, pageRecords, buildOrdinalMap, pinyinToneMatches, init };
});
