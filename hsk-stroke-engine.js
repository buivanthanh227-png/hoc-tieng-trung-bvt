/* BVT HSK stroke engine — reuses the canonical Hanzi Writer data and renderer. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.BVTHSKStrokeEngine = factory;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createBVTHSKStrokeEngine(root, config) {
  'use strict';
  root = root || (typeof globalThis !== 'undefined' ? globalThis : {});
  const options = Object.assign({
    indexUrl: './data/menu14/hsk-stroke-index.v1.json',
    strokeData: root && root.BVTStrokeData,
    hanziWriter: root && root.HanziWriter,
    fetch: root && root.fetch ? root.fetch.bind(root) : null
  }, config || {});
  const HANZI_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/gu;
  let indexPromise = null, index = null;
  let wordById = new Map(), wordByText = new Map(), characterByText = new Map();

  function extractHanzi(value) { return String(value == null ? '' : value).match(HANZI_RE) || []; }
  function assertCharacter(char) {
    const chars = extractHanzi(char);
    if (chars.length !== 1 || chars[0] !== char) throw new TypeError('Expected exactly one Hanzi character.');
    return char;
  }
  function validateIndex(payload) {
    if (!payload || payload.schemaVersion !== 1 || !Array.isArray(payload.words) || !Array.isArray(payload.characters)) {
      throw new Error('HSK stroke index has an unsupported format.');
    }
    if (payload.coverage && (payload.coverage.missingHanzi !== 0 || payload.coverage.invalidHanzi !== 0)) {
      throw new Error('HSK stroke index reports missing or invalid Hanzi.');
    }
    const chars = new Map();
    payload.characters.forEach(row => {
      if (!row || !row.char || !row.dataFile || !Number.isInteger(row.strokeCount) || row.strokeCount < 1) {
        throw new Error('HSK stroke index contains an invalid character entry.');
      }
      if (chars.has(row.char)) throw new Error('Duplicate Hanzi in HSK stroke index: ' + row.char);
      chars.set(row.char, row);
    });
    const ids = new Map(), words = new Map();
    payload.words.forEach(row => {
      if (!row || row.id == null || typeof row.word !== 'string' || !extractHanzi(row.word).length) {
        throw new Error('HSK stroke index contains an invalid word entry.');
      }
      ids.set(String(row.id), row);
      if (!words.has(row.word)) words.set(row.word, row);
    });
    index = payload; characterByText = chars; wordById = ids; wordByText = words;
    return payload;
  }
  async function loadIndex(force) {
    if (force) { indexPromise = null; index = null; wordById = new Map(); wordByText = new Map(); characterByText = new Map(); }
    if (index) return index;
    if (indexPromise) return indexPromise;
    if (typeof options.fetch !== 'function') throw new Error('Fetch is unavailable; cannot load HSK stroke index.');
    indexPromise = options.fetch(options.indexUrl, { cache: 'no-cache' }).then(response => {
      if (!response || !response.ok) throw new Error('Cannot load HSK stroke index (' + (response && response.status || 'network') + ').');
      return response.json();
    }).then(validateIndex).catch(error => { indexPromise = null; throw error; });
    return indexPromise;
  }
  async function getWord(wordOrId) {
    await loadIndex();
    const key = String(wordOrId == null ? '' : wordOrId);
    return wordByText.get(key) || wordById.get(key) || null;
  }
  async function getCharacters(wordOrId) {
    const row = await getWord(wordOrId);
    const chars = extractHanzi(row ? row.word : wordOrId);
    if (!chars.length) throw new Error('No Hanzi characters found in the supplied word.');
    return chars;
  }
  async function getCharacterInfo(char) {
    assertCharacter(char); await loadIndex(); return characterByText.get(char) || null;
  }
  async function loadCharacterData(char) {
    assertCharacter(char);
    if (!options.strokeData || typeof options.strokeData.load !== 'function') {
      throw new Error('BVTStrokeData is not available. Load stroke-data-loader.js first.');
    }
    let data;
    try {
      data = await options.strokeData.load(char);
    } catch (error) {
      const described = typeof options.strokeData.describeError === 'function' ? options.strokeData.describeError(error) : error;
      throw new Error(described && described.message ? described.message : 'Không tải được dữ liệu nét cho chữ này.');
    }
    const invalid = typeof options.strokeData.validate === 'function' ? options.strokeData.validate(data) : null;
    if (invalid) throw new Error('Invalid stroke data for ' + char + ': ' + invalid);
    return data;
  }
  // Hanzi Writer appends its canvas/svg without clearing the host, so a loading
  // placeholder would stay visible next to the animated character.
  function clearHost(target) {
    if (target && typeof target.replaceChildren === 'function') target.replaceChildren();
    else if (target && typeof target.innerHTML === 'string') target.innerHTML = '';
    return target;
  }
  async function createWriter(target, char, writerOptions) {
    assertCharacter(char);
    if (!options.hanziWriter || typeof options.hanziWriter.create !== 'function') {
      throw new Error('Hanzi Writer 3.5.0 is not available. Load the vendored library first.');
    }
    const data = await loadCharacterData(char);
    const userOptions = Object.assign({}, writerOptions || {});
    const userSuccess = userOptions.onLoadCharDataSuccess, userError = userOptions.onLoadCharDataError;
    const writerConfig = Object.assign({
      width: 220, height: 220, padding: 8, showOutline: true,
      strokeColor: '#b91c1c', outlineColor: '#cbd5e1',
      strokeAnimationSpeed: 1.1, delayBetweenStrokes: 300
    }, userOptions, {
      charDataLoader: function (requested, onLoad, onError) {
        if (requested === char) onLoad(data);
        else options.strokeData.load(requested).then(onLoad, onError);
      },
      onLoadCharDataSuccess: function (loaded) { if (typeof userSuccess === 'function') userSuccess(loaded); },
      onLoadCharDataError: function (error) { if (typeof userError === 'function') userError(error); }
    });
    const writer = options.hanziWriter.create(clearHost(target), char, writerConfig);
    let disposed = false;
    const handle = {
      char, data, writer,
      fit: function () {
        if (disposed || !target || typeof target.getBoundingClientRect !== 'function' || typeof writer.updateDimensions !== 'function') return null;
        const rect = target.getBoundingClientRect();
        const size = Math.floor(Math.min(rect.width || 0, rect.height || 0));
        if (!Number.isFinite(size) || size < 1) return null;
        writer.updateDimensions({ width: size, height: size, padding: 8 });
        return size;
      },
      play: function () {
        if (disposed) return;
        if (typeof writer.loopCharacterAnimation === 'function') writer.loopCharacterAnimation();
        else if (typeof writer.animateCharacter === 'function') writer.animateCharacter();
      },
      replay: async function () {
        if (disposed) return;
        if (typeof writer.setCharacter === 'function') await writer.setCharacter(char);
        if (typeof writer.animateCharacter === 'function') writer.animateCharacter();
        else if (typeof writer.loopCharacterAnimation === 'function') writer.loopCharacterAnimation();
      },
      pause: function () { if (typeof writer.pauseAnimation === 'function') writer.pauseAnimation(); },
      quiz: function (quizOptions) {
        if (disposed) throw new Error('Cannot start a quiz on a disposed writer.');
        if (typeof writer.quiz !== 'function') throw new Error('This Hanzi Writer build does not support stroke quizzes.');
        writer.quiz(Object.assign({ showHintAfterMisses: 2 }, quizOptions || {})); return handle;
      },
      cancelQuiz: function () { if (typeof writer.cancelQuiz === 'function') writer.cancelQuiz(); },
      destroy: function () {
        if (disposed) return; disposed = true;
        try { if (typeof writer.cancelQuiz === 'function') writer.cancelQuiz(); } catch (_) {}
        try { if (typeof writer.pauseAnimation === 'function') writer.pauseAnimation(); } catch (_) {}
        if (target && typeof target.innerHTML === 'string') target.innerHTML = '';
      }
    };
    return handle;
  }
  async function createQuiz(target, char, writerOptions, quizOptions) {
    const handle = await createWriter(target, char, Object.assign({
      showCharacter: false, showOutline: false, showHintAfterMisses: 2,
      strokeColor: '#15803d', drawingColor: '#202938', drawingWidth: 5
    }, writerOptions || {}));
    handle.quiz(quizOptions); return handle;
  }
  return Object.freeze({
    loadIndex, getWord, getCharacters, getCharacterInfo, loadCharacterData,
    createWriter, createQuiz, extractHanzi,
    get coverage() { return index && index.coverage ? Object.assign({}, index.coverage) : null; }
  });
});
