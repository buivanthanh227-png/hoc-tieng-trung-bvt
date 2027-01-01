'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'menu14-stroke-engine.js'), 'utf8');

test('browser global exports a callable factory, fits the visible canvas, and describes loader errors', async () => {
  const data = { strokes: ['M 0 0 L 1 1'], medians: [[[0, 0], [1, 1]]] };
  const index = {
    schemaVersion: 1,
    coverage: { missingHanzi: 0, invalidHanzi: 0 },
    characters: [{ char: '人', strokeCount: 1, dataFile: './4EBA.json' }],
    words: [{ id: '1', word: '人', level: '一级' }]
  };
  let dimensions = null;
  const sandbox = {
    fetch: async () => ({ ok: true, json: async () => index }),
    BVTStrokeData: {
      load: async () => data,
      validate: () => null,
      describeError: error => ({ message: error && error.code === 'offline' ? 'Mất kết nối: hãy thử lại.' : 'Lỗi dữ liệu nét.' })
    },
    HanziWriter: {
      create: () => ({
        updateDimensions: value => { dimensions = value; },
        loopCharacterAnimation() {},
        animateCharacter() {},
        setCharacter: async () => {},
        pauseAnimation() {},
        cancelQuiz() {},
        quiz() {},
        animateStroke() {}
      })
    }
  };
  vm.runInNewContext(SOURCE, sandbox, { filename: 'menu14-stroke-engine.js' });
  assert.equal(typeof sandbox.BVTMenu14StrokeEngine, 'function', 'browser global must expose the factory, not an already-created object');
  const engine = sandbox.BVTMenu14StrokeEngine();
  assert.equal((await engine.getCharacterInfo('人')).strokeCount, 1);
  const target = { innerHTML: '', getBoundingClientRect: () => ({ width: 294, height: 294 }) };
  const handle = await engine.createWriter(target, '人');
  assert.equal(handle.fit(), 294);
  assert.equal(dimensions.width, 294);
  assert.equal(dimensions.height, 294);
  assert.equal(dimensions.padding, 8);
  handle.destroy();
  sandbox.BVTStrokeData.load = async () => { throw { code: 'offline' }; };
  await assert.rejects(engine.loadCharacterData('人'), /Mất kết nối: hãy thử lại\./);
});
