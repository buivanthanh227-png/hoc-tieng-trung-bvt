// Persistent word lists for Menu 1.2: the Hanzi comparison list and the saved-words
// list. Both are plain arrays in localStorage so a reload or a browser restart keeps
// them; nothing else in the app writes these keys.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.BVTStores = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  const COMPARE_KEY = 'bvt-hanzi-compare-v1';
  const SAVED_KEY = 'bvt-saved-words-v1';
  const MAX_COMPARE = 8;
  const MAX_SAVED = 5000;

  function fallbackStorage() {
    const memory = new Map();
    return {
      getItem: key => (memory.has(key) ? memory.get(key) : null),
      setItem: (key, value) => memory.set(key, String(value)),
      removeItem: key => memory.delete(key)
    };
  }

  function pickStorage(override) {
    if (override) return override;
    try {
      if (root && root.localStorage) {
        const probe = '__bvt_store_probe__';
        root.localStorage.setItem(probe, '1');
        root.localStorage.removeItem(probe);
        return root.localStorage;
      }
    } catch (_) {}
    return fallbackStorage();
  }

  function normalizeWord(value) {
    // CTI snapshot headwords carry a homograph suffix ("后1"), so digits are dropped
    // after whitespace is removed or the suffix survives a trailing space.
    return String(value == null ? '' : value).normalize('NFKC').replace(/\s+/g, '').replace(/[0-9]+$/, '');
  }

  function normalizeKey(value) {
    return String(value == null ? '' : value).normalize('NFKC').trim();
  }

  function readList(storage, key) {
    try {
      const parsed = JSON.parse(storage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed.filter(item => item && typeof item === 'object') : [];
    } catch (_) {
      return [];
    }
  }

  function writeList(storage, key, list) {
    try {
      storage.setItem(key, JSON.stringify(list));
      return true;
    } catch (_) {
      return false;
    }
  }

  function record(entry) {
    const word = normalizeWord(entry && (entry.word || entry.hanzi));
    if (!word) return null;
    return {
      word,
      pinyin: normalizeKey(entry.pinyin),
      vi: normalizeKey(entry.vi || entry.meaning),
      level: normalizeKey(entry.level || entry.levelName),
      cixing: normalizeKey(entry.cixing),
      addedAt: Number(entry.addedAt) || Date.now()
    };
  }

  function createStores(options) {
    const storage = pickStorage(options && options.storage);
    const notify = typeof (options && options.onChange) === 'function' ? options.onChange : null;

    function emit(kind, list) {
      if (notify) notify(kind, list);
      if (root && typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        try {
          root.dispatchEvent(new root.CustomEvent('bvt:store-change', { detail: { kind, size: list.length } }));
        } catch (_) {}
      }
    }

    const compare = {
      max: MAX_COMPARE,
      list() {
        return readList(storage, COMPARE_KEY);
      },
      has(word) {
        const key = normalizeWord(word);
        return this.list().some(item => normalizeWord(item.word) === key);
      },
      add(entry) {
        const clean = record(entry);
        if (!clean) return { status: 'invalid', list: this.list() };
        const list = this.list();
        if (list.some(item => normalizeWord(item.word) === clean.word)) return { status: 'duplicate', list };
        if (list.length >= MAX_COMPARE) return { status: 'full', list };
        clean.addedAt = Date.now();
        list.push(clean);
        writeList(storage, COMPARE_KEY, list);
        emit('compare', list);
        return { status: 'added', list };
      },
      remove(word) {
        const key = normalizeWord(word);
        const list = this.list().filter(item => normalizeWord(item.word) !== key);
        writeList(storage, COMPARE_KEY, list);
        emit('compare', list);
        return list;
      },
      clear() {
        writeList(storage, COMPARE_KEY, []);
        emit('compare', []);
        return [];
      }
    };

    const saved = {
      max: MAX_SAVED,
      list() {
        return readList(storage, SAVED_KEY);
      },
      has(word, pinyin) {
        const key = normalizeWord(word);
        const py = normalizeKey(pinyin);
        return this.list().some(item => normalizeWord(item.word) === key && (!py || normalizeKey(item.pinyin) === py));
      },
      add(entry) {
        const clean = record(entry);
        if (!clean) return { status: 'invalid', list: this.list() };
        const list = this.list();
        if (list.some(item => normalizeWord(item.word) === clean.word && normalizeKey(item.pinyin) === clean.pinyin)) {
          return { status: 'duplicate', list };
        }
        if (list.length >= MAX_SAVED) return { status: 'full', list };
        clean.addedAt = Date.now();
        list.push(clean);
        writeList(storage, SAVED_KEY, list);
        emit('saved', list);
        return { status: 'added', list };
      },
      remove(word, pinyin) {
        const key = normalizeWord(word);
        const py = normalizeKey(pinyin);
        const list = this.list().filter(item => !(normalizeWord(item.word) === key && (!py || normalizeKey(item.pinyin) === py)));
        writeList(storage, SAVED_KEY, list);
        emit('saved', list);
        return list;
      },
      clear() {
        writeList(storage, SAVED_KEY, []);
        emit('saved', []);
        return [];
      },
      search(query) {
        const needle = normalizeKey(query).toLowerCase();
        const list = this.list();
        if (!needle) return list;
        return list.filter(item =>
          normalizeKey(item.word).includes(needle) ||
          normalizeKey(item.pinyin).toLowerCase().includes(needle) ||
          normalizeKey(item.vi).toLowerCase().includes(needle)
        );
      },
      exportText() {
        return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), words: this.list() }, null, 2);
      },
      importText(text) {
        let parsed;
        try {
          parsed = JSON.parse(String(text || ''));
        } catch (_) {
          return { status: 'invalid', added: 0, list: this.list() };
        }
        const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed && parsed.words) ? parsed.words : null);
        if (!incoming) return { status: 'invalid', added: 0, list: this.list() };
        const list = this.list();
        let added = 0;
        for (const entry of incoming) {
          const clean = record(entry);
          if (!clean) continue;
          if (list.some(item => normalizeWord(item.word) === clean.word && normalizeKey(item.pinyin) === clean.pinyin)) continue;
          if (list.length >= MAX_SAVED) break;
          list.push(clean);
          added += 1;
        }
        writeList(storage, SAVED_KEY, list);
        emit('saved', list);
        return { status: 'ok', added, list };
      }
    };

    return { COMPARE_KEY, SAVED_KEY, MAX_COMPARE, MAX_SAVED, normalizeWord, compare, saved, storage };
  }

  const api = createStores({});
  api.createStores = createStores;
  return api;
});
