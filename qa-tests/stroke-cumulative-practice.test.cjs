'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCumulativeStages } = require('../stroke-cumulative-practice.js');

test('builds one cumulative practice stage per source stroke', () => {
  const data = { strokes: ['M 1 1 L 2 2', 'M 3 3 L 4 4', 'M 5 5 L 6 6'] };
  const stages = buildCumulativeStages(data);
  assert.equal(stages.length, 3);
  assert.deepEqual(stages.map(stage => stage.number), [1, 2, 3]);
  assert.deepEqual(stages.map(stage => stage.paths.length), [1, 2, 3]);
  assert.deepEqual(stages[1].paths, data.strokes.slice(0, 2));
  assert.deepEqual(stages[2].paths, data.strokes);
});

test('rejects missing or malformed stroke data', () => {
  assert.throws(() => buildCumulativeStages(null), /không hợp lệ/i);
  assert.throws(() => buildCumulativeStages({ strokes: [] }), /không hợp lệ/i);
  assert.throws(() => buildCumulativeStages({ strokes: ['bad'] }), /không hợp lệ/i);
});
