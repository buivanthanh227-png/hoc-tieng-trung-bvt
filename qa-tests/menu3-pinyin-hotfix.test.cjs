'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const patchPath = path.join(__dirname, '..', 'menu3-pinyin-fix-v42.10.24.js');
const patch = fs.readFileSync(patchPath, 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const deployPatcherPath = path.join(__dirname, '..', 'tools', 'patch_v421024_menu3_runtime.py');
const deployPatcher = fs.readFileSync(deployPatcherPath, 'utf8');

test('Menu 3 runtime is loaded directly by the application HTML', () => {
  assert.match(html, /id="bvt-v421024-menu3-runtime"/);
  assert.match(html, /menu3-pinyin-fix-v42\.10\.24\.js\?v=42\.10\.24/);
  assert.match(html, /menu3-pinyin-fix-v42\.10\.24\.js\?v=42\.10\.24-a11y-20261204/);
  assert.match(deployPatcher, /menu3-pinyin-fix-v42\.10\.24\.js\?v=42\.10\.24-a11y-20261204/);
  assert.doesNotMatch(deployPatcher, /menu3-pinyin-fix-v42\.10\.23\.js/);
  assert.doesNotMatch(deployPatcher, /speechfix-1/);
});

test('the deploy patcher replaces retired runtime tags with one current runtime', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bvt-menu3-runtime-'));
  try {
    const staleHtml = html.replace('</body>', '<script id="bvt-v421023-menu3-runtime" src="./menu3-pinyin-fix-v42.10.23.js?v=42.10.23-racefix-20261127" defer></script>\n</body>');
    const target = path.join(tempDir, 'index.html');
    fs.writeFileSync(target, staleHtml);
    execFileSync('python3', [deployPatcherPath, target]);
    const patched = fs.readFileSync(target, 'utf8');
    const runtimeTags = [...patched.matchAll(/<script id="bvt-v\d+-menu3-runtime"[^>]*src="([^"]+)"/g)];
    assert.equal(runtimeTags.length, 1);
    assert.equal(runtimeTags[0][1], './menu3-pinyin-fix-v42.10.24.js?v=42.10.24-a11y-20261204');
    assert.doesNotMatch(patched, /menu3-pinyin-fix-v42\.10\.23\.js/);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('Menu 3 uses Menu 18 tone-position selector and restores the complete detail modal', () => {
  assert.doesNotMatch(patch, /window\.pinyinToChineseCandidates\s*=/);
  assert.doesNotMatch(patch, /window\.composePinyinSentence3x\s*=/);
  assert.doesNotMatch(patch, /function\s+(?:composeSentence|composeAll|segmentToken|buildInputOptions)\s*\(/);
  assert.match(html, /function pinyin18CanSegment\(value,syllables\)/);
  assert.match(patch, /function pathsForInputToken\(rawToken,available\)/);
  assert.match(patch, /const rows=menu3ComposeAnalyses\(query\)/);
  assert.match(patch, /question:zh==='吗'&&key==='ma'/);
  assert.match(patch, /window\.menu3AnalyzeSentence=menu3AnalyzeSentence/);
  assert.match(patch, /const semantic=typeof window\.menu3AnalyzeSentence/);
  assert.doesNotMatch(patch, /window\.pinyin18SelectToneDiverse\(valid,query,30\)/);
  assert.match(patch, /Do not run Menu 18's one-position tone selector here/);
  assert.match(patch, /bucket\.length>512/);
  assert.match(patch, /results\.length>=300/);
  assert.match(patch, /window\.openHomework3xCandidateModal=function/);
  for (const field of ['hanzi','pinyin','meaning']) assert.ok(patch.includes('data-copy="'+field+'"'));
  assert.match(patch, /data-menu3-speak="zh"/);
  assert.match(patch, /data-menu3-speak="vi"/);
});

test('global press feedback is registered for pointer and keyboard interaction', () => {
  const listeners = {};
  const styleNodes = [];
  const document = {
    documentElement: { dataset: {} },
    head: { appendChild(node) { styleNodes.push(node); } },
    createElement(tag) { return { tag, id: '', textContent: '' }; },
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    getElementById() { return null; }
  };
  const context = vm.createContext({
    document,
    window: { setTimeout(callback) { callback(); } },
    console
  });
  context.window = context.window;
  vm.runInContext(patch, context, { timeout: 10000 });

  assert.equal(styleNodes.length, 1);
  assert.match(styleNodes[0].textContent, /\.bvt-press-active/);
  for (const eventName of ['pointerdown', 'pointerup', 'pointercancel', 'keydown', 'keyup']) {
    assert.ok(listeners[eventName]?.length, eventName + ' listener must be installed');
  }

  const classes = new Set();
  const element = {
    disabled: false,
    classList: {
      add(value) { classes.add(value); },
      remove(value) { classes.delete(value); }
    },
    getAttribute() { return null; },
    closest() { return this; }
  };
  listeners.pointerdown[0]({ target: element, pointerId: 1 });
  assert.ok(classes.has('bvt-press-active'), 'pointerdown immediately depresses the control');
  listeners.pointerup[0]({ target: element, pointerId: 1 });
  assert.ok(!classes.has('bvt-press-active'), 'pointerup releases the control');
});
