'use strict';
const assert = require('node:assert/strict');
const factory = require('../hsk-stroke-engine.js');
(async () => {
  let fetchCount = 0, createCount = 0, loadedData = null, quizOptions = null, played = 0, replayed = 0;
  const createdHostMarkup = [];
  const data = { strokes: ['M 0 0 L 1 1'], medians: [[[0, 0], [1, 1]]] };
  const index = {
    schemaVersion: 1,
    coverage: { hskWordRecords: 2, uniqueHanzi: 3, missingHanzi: 0, invalidHanzi: 0 },
    characters: ['学', '习', '人'].map((char, i) => ({ char, strokeCount: i + 1, dataFile: './' + i })),
    words: [{ id: '1', word: '学习' }, { id: '2', word: '人人' }]
  };
  const engine = factory({}, {
    fetch: async () => { fetchCount++; return { ok: true, json: async () => index }; },
    strokeData: { load: async char => { loadedData = char; return data; }, validate: () => null },
    hanziWriter: { create: (target, char, opts) => {
      createCount++; createdHostMarkup.push(target.innerHTML);
      assert.equal(typeof opts.charDataLoader, 'function');
      opts.charDataLoader(char, value => assert.equal(value, data));
      return {
        loopCharacterAnimation: () => { played++; }, setCharacter: async () => {},
        animateCharacter: () => { replayed++; }, quiz: opts => { quizOptions = opts; },
        pauseAnimation: () => {}, cancelQuiz: () => {}
      };
    } }
  });
  assert.deepEqual(await engine.getCharacters('学习'), ['学', '习']);
  assert.deepEqual(await engine.getCharacters('2'), ['人', '人'], 'repeated Hanzi must be preserved');
  assert.equal((await engine.getWord('学习')).id, '1');
  assert.equal((await engine.getCharacterInfo('学')).strokeCount, 1);
  assert.equal(fetchCount, 1, 'index should be cached');
  const target = { innerHTML: '' };
  const handle = await engine.createWriter(target, '学');
  assert.equal(loadedData, '学'); assert.equal(createCount, 1);
  handle.play(); await handle.replay();
  assert.equal(played, 1); assert.equal(replayed, 1);
  const quiz = await engine.createQuiz(target, '习', {}, { onComplete: () => {} });
  assert.equal(createCount, 2); assert.equal(typeof quizOptions.onComplete, 'function');
  quiz.destroy(); assert.equal(target.innerHTML, '');
  const hostWithPlaceholder = { innerHTML: '<span class="hsk-writing-fallback">学</span>' };
  await engine.createWriter(hostWithPlaceholder, '学');
  assert.equal(createdHostMarkup.at(-1), '', 'the writer host must be cleared so no static Hanzi stays behind the animation');
  assert.deepEqual(engine.extractHanzi('学习 A1'), ['学', '习']);
  console.log('PASS: index caching, word/id lookup, repeated Hanzi, data loading, animation, replay, quiz, cleanup.');
})().catch(error => { console.error(error); process.exitCode = 1; });
