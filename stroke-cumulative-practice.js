(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BVTStrokeCumulativePractice = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function buildCumulativeStages(data) {
    if (!data || !Array.isArray(data.strokes) || data.strokes.length === 0 ||
        data.strokes.some(path => typeof path !== 'string' || path.charAt(0) !== 'M')) {
      throw new TypeError('Dữ liệu thứ tự nét không hợp lệ.');
    }
    return data.strokes.map((_, index) => ({
      number: index + 1,
      paths: data.strokes.slice(0, index + 1)
    }));
  }

  function createSvg(paths) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');
    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('transform', 'translate(0 900) scale(1 -1)');
    paths.forEach(d => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', '#172033');
      group.appendChild(path);
    });
    svg.appendChild(group);
    return svg;
  }

  function drawGridGuide(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.moveTo(canvas.width, 0);
    ctx.lineTo(0, canvas.height);
    ctx.stroke();
    ctx.restore();
  }

  function attachDrawing(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let drawing = false;
    let previous = null;
    const point = event => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.width / Math.max(1, rect.width),
        y: (event.clientY - rect.top) * canvas.height / Math.max(1, rect.height)
      };
    };
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault();
      drawing = true;
      previous = point(event);
      canvas.dataset.hasInk = 'true';
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      ctx.beginPath();
      ctx.arc(previous.x, previous.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#172033';
      ctx.fill();
    });
    canvas.addEventListener('pointermove', event => {
      if (!drawing) return;
      event.preventDefault();
      const current = point(event);
      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(current.x, current.y);
      ctx.strokeStyle = '#172033';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      previous = current;
    });
    const stop = () => { drawing = false; previous = null; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);
  }

  function init() {
    const toggle = document.getElementById('stroke-cumulative-toggle');
    const section = document.getElementById('stroke-cumulative-section');
    const title = document.getElementById('stroke-cumulative-title');
    const rows = document.getElementById('stroke-cumulative-rows');
    const status = document.getElementById('stroke-cumulative-status');
    const clear = document.getElementById('stroke-cumulative-clear');
    const check = document.getElementById('stroke-cumulative-check');
    if (!toggle || !section || !rows) return;
    if (toggle.dataset.bound === '1') return toggle.__bvtCumulativePractice || null;
    toggle.dataset.bound = '1';

    let activeCharacter = '';
    let activeCanvases = [];
    const reset = () => {
      activeCharacter = '';
      activeCanvases = [];
      section.hidden = false;
      toggle.hidden = false;
      toggle.querySelector('span:first-child').textContent = '✍ Đang tải ô ly…';
      toggle.setAttribute('aria-expanded', 'true');
      toggle.querySelector('.stroke-cumulative-chevron').textContent = '⌃';
      if (title) title.textContent = 'Đang tải dữ liệu ô ly theo thứ tự nét…';
      rows.replaceChildren();
      if (status) status.textContent = '';
    };

    toggle.addEventListener('click', () => {
      const opening = section.hidden;
      section.hidden = !opening;
      toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
      toggle.querySelector('.stroke-cumulative-chevron').textContent = opening ? '⌃' : '⌄';
      if (opening) section.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    clear?.addEventListener('click', () => {
      activeCanvases.forEach(canvas => {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.dataset.hasInk = 'false';
      });
      if (status) status.textContent = 'Đã xóa nét ở tất cả ô luyện viết.';
    });

    check?.addEventListener('click', () => {
      const completed = activeCanvases.filter(canvas => canvas.dataset.hasInk === 'true').length;
      if (status) {
        status.textContent = completed === activeCanvases.length
          ? 'Bạn đã viết vào đủ ' + activeCanvases.length + ' ô. Hãy đối chiếu với hàng mẫu phía trên.'
          : 'Bạn đã viết ' + completed + '/' + activeCanvases.length + ' ô. Hãy luyện tiếp các ô còn trống.';
      }
    });

    function showError(message) {
      toggle.hidden = false;
      section.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.querySelector('.stroke-cumulative-chevron').textContent = '⌃';
      toggle.querySelector('span:first-child').textContent = '✍ Ô ly chưa tải được';
      title.textContent = message || 'Không tải được dữ liệu nét cho chữ này.';
      rows.replaceChildren();
    }

    function render(character, data) {
      let stages;
      try { stages = buildCumulativeStages(data); }
      catch (error) {
        showError(error.message);
        return;
      }
      activeCharacter = character;
      toggle.hidden = false;
      section.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.querySelector('.stroke-cumulative-chevron').textContent = '⌃';
      toggle.querySelector('span:first-child').textContent = '✍ Thu gọn ô ly';
      title.textContent = character + ' · ' + stages.length + ' nét · mỗi ô thêm một nét';
      rows.replaceChildren();
      activeCanvases = [];

      const sampleRow = document.createElement('div');
      sampleRow.className = 'stroke-cumulative-row stroke-cumulative-samples';
      const practiceRow = document.createElement('div');
      practiceRow.className = 'stroke-cumulative-row stroke-cumulative-practice';
      stages.forEach(stage => {
        const sample = document.createElement('div');
        sample.className = 'stroke-cumulative-column';
        const number = document.createElement('span');
        number.className = 'stroke-cumulative-number';
        number.textContent = String(stage.number);
        const sampleCell = document.createElement('div');
        sampleCell.className = 'stroke-cumulative-cell stroke-cumulative-sample-cell';
        sampleCell.appendChild(createSvg(stage.paths));
        sample.append(number, sampleCell);
        sampleRow.appendChild(sample);

        const practice = document.createElement('div');
        practice.className = 'stroke-cumulative-cell stroke-cumulative-practice-cell';
        const canvas = document.createElement('canvas');
        canvas.className = 'stroke-cumulative-canvas';
        canvas.width = 256;
        canvas.height = 256;
        canvas.dataset.hasInk = 'false';
        canvas.setAttribute('aria-label', 'Ô luyện viết ' + stage.number + ' của chữ ' + character + ', gồm ' + stage.number + ' nét đầu');
        drawGridGuide(canvas);
        attachDrawing(canvas);
        practice.appendChild(canvas);
        practiceRow.appendChild(practice);
        activeCanvases.push(canvas);
      });
      rows.append(sampleRow, practiceRow);
      if (status) status.textContent = 'Hàng trên tích lũy nét theo thứ tự. Viết lại từng giai đoạn vào ô trống ngay bên dưới.';
      if (clear) clear.disabled = false;
      if (check) check.disabled = false;
    }

    const instance = { render, reset, showError, getCharacter: () => activeCharacter };
    toggle.__bvtCumulativePractice = instance;
    return instance;
  }

  return { buildCumulativeStages, init };
});
