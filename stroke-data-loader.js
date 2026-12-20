/*
 * Stroke data loader for Học Tiếng Trung BVT.
 * Order: versioned local data -> pinned jsDelivr fallback -> typed error.
 * No stroke data is modified here; the payload is only validated and cached.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BVTStrokeData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = '2.0.1';
  const LOCAL_BASE = './data/stroke-data/v2.0.1/';
  const CDN_BASE = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/';
  const TIMEOUT_MS = 8000;
  const cache = new Map();
  const inflight = new Map();

  function codepoint(char) {
    return char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
  }

  function fileFor(char) {
    return LOCAL_BASE + codepoint(char) + '.json';
  }

  function validate(data) {
    if (!data || typeof data !== 'object') return 'invalid_strokes';
    const strokes = data.strokes;
    const medians = data.medians;
    if (!Array.isArray(strokes) || strokes.length === 0) return 'invalid_strokes';
    if (!Array.isArray(medians) || medians.length !== strokes.length) return 'invalid_strokes';
    for (const stroke of strokes) {
      if (typeof stroke !== 'string' || stroke.charAt(0) !== 'M') return 'invalid_strokes';
    }
    for (const median of medians) {
      if (!Array.isArray(median) || median.length < 2) return 'invalid_strokes';
      for (const point of median) {
        if (!Array.isArray(point) || point.length !== 2) return 'invalid_strokes';
        if (!Number.isFinite(point[0]) || !Number.isFinite(point[1])) return 'invalid_strokes';
      }
    }
    if (data.radStrokes != null) {
      if (!Array.isArray(data.radStrokes)) return 'invalid_strokes';
      for (const index of data.radStrokes) {
        if (!Number.isInteger(index) || index < 0 || index >= strokes.length) return 'invalid_strokes';
      }
    }
    return null;
  }

  async function attempt(url) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
    try {
      const response = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!response.ok) {
        return { ok: false, code: response.status === 404 ? 'not_found' : 'http_error', status: response.status };
      }
      let data;
      try {
        data = await response.json();
      } catch (_) {
        return { ok: false, code: 'invalid_json' };
      }
      const invalid = validate(data);
      if (invalid) return { ok: false, code: invalid };
      return { ok: true, data };
    } catch (error) {
      return { ok: false, code: error && error.name === 'AbortError' ? 'timeout' : 'network_error' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function isNetworkCode(code) {
    return code === 'network_error' || code === 'timeout';
  }

  function classify(local, cdn) {
    if (local.code === 'not_found' && cdn.code === 'not_found') return 'not_found';
    if (local.code === 'invalid_json' || cdn.code === 'invalid_json') return 'invalid_json';
    if (local.code === 'invalid_strokes' || cdn.code === 'invalid_strokes') return 'invalid_strokes';
    if (isNetworkCode(local.code) && isNetworkCode(cdn.code)) return 'network_error';
    if (!isNetworkCode(local.code) && isNetworkCode(cdn.code)) return 'cdn_unreachable';
    if (isNetworkCode(local.code)) return 'network_error';
    return 'load_failed';
  }

  const MESSAGES = {
    network_error: 'Không tải được dữ liệu nét do mất kết nối mạng và chữ này chưa có trong bộ nhớ đệm.',
    cdn_unreachable: 'Không tải được dữ liệu nét dự phòng từ CDN. Chữ này chưa có trong dữ liệu nội bộ.',
    not_found: 'Chưa có dữ liệu nét cho chữ này.',
    invalid_json: 'Dữ liệu nét của chữ này bị lỗi định dạng.',
    invalid_strokes: 'Dữ liệu nét của chữ này không hợp lệ.',
    load_failed: 'Không tải được dữ liệu nét cho chữ này.'
  };

  function describeError(error) {
    const code = error && typeof error.code === 'string' ? error.code : 'load_failed';
    return { code, message: MESSAGES[code] || MESSAGES.load_failed };
  }

  function load(char) {
    if (cache.has(char)) return Promise.resolve(cache.get(char));
    if (inflight.has(char)) return inflight.get(char);
    const pending = (async () => {
      const local = await attempt(fileFor(char));
      if (local.ok) {
        cache.set(char, local.data);
        return local.data;
      }
      const cdn = await attempt(CDN_BASE + encodeURIComponent(char) + '.json');
      if (cdn.ok) {
        cache.set(char, cdn.data);
        return cdn.data;
      }
      throw {
        code: classify(local, cdn),
        char,
        attempts: [
          { source: 'local', code: local.code, status: local.status },
          { source: 'cdn', code: cdn.code, status: cdn.status }
        ]
      };
    })();
    inflight.set(char, pending);
    pending.catch(() => {}).then(() => inflight.delete(char));
    return pending;
  }

  function hanziWriterLoader(char, onLoad, onError) {
    load(char).then(
      data => { if (typeof onLoad === 'function') onLoad(data); },
      error => { if (typeof onError === 'function') onError(error); }
    );
  }

  return {
    VERSION,
    LOCAL_BASE,
    CDN_BASE,
    fileFor,
    validate,
    load,
    hanziWriterLoader,
    describeError
  };
});
