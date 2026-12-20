'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function sliceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `${startMarker} block must be present`);
  return html.slice(start, end);
}

test('Menu 1.1 keeps a selection token for stroke loading', () => {
  assert.match(html, /let strokeSelectionToken = 0;/);
  const source = sliceBetween('function loadStrokeCharacter', "$('stroke-replay').addEventListener");
  assert.match(source, /const token=\+\+strokeSelectionToken;/);
});

test('stroke model callbacks ignore a replaced writer or an older selection', () => {
  const source = sliceBetween('function loadStrokeCharacter', "$('stroke-replay').addEventListener");
  assert.match(source, /onLoadCharDataSuccess:data=>\{if\(token!==strokeSelectionToken\|\|strokeModelWriter!==writer\)return;/);
  assert.match(source, /onLoadCharDataError:err=>\{if\(token!==strokeSelectionToken\|\|strokeModelWriter!==writer\)return;/);
  assert.match(source, /strokeModelWriter=writer;/);
  assert.match(source, /catch\(err\)\{if\(token!==strokeSelectionToken\)return;/);
  assert.doesNotMatch(source, /strokeModelWriter=HanziWriter\.create/);
  assert.match(source, /watchStrokeWriterSize\('stroke-model',writer\)/);
});

test('stroke quiz callbacks ignore a replaced quiz writer or an older selection', () => {
  const source = sliceBetween("$('stroke-start-quiz').addEventListener", 'function toast');
  assert.match(source, /const token=strokeSelectionToken,quizChar=activeStrokeChar;/);
  assert.match(source, /strokeQuizWriter=quizWriter;/);
  const guards = source.match(/if\(token!==strokeSelectionToken\|\|strokeQuizWriter!==quizWriter\)return;/g) || [];
  assert.equal(guards.length, 4, 'load error plus three quiz callbacks must be guarded');
  assert.match(source, /Hoàn thành chữ '\+quizChar\+'/);
  assert.doesNotMatch(source, /strokeQuizWriter=HanziWriter\.create/);
});
