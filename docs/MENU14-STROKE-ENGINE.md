# Menu 1.4 stroke engine

`menu14-stroke-engine.js` is the reusable browser runtime for Menu 1.4. It uses the vendored Hanzi Writer 3.5.0 renderer and `BVTStrokeData` loader; stroke geometry remains in the canonical per-character JSON files.

Load order in `index.html`:
1. `vendor/hanzi-writer-3.5.0.min.js`
2. `stroke-data-loader.js`
3. `menu14-stroke-engine.js`

Example:

```js
const engine = BVTMenu14StrokeEngine({});
const chars = await engine.getCharacters('学习'); // ['学', '习']
const sample = await engine.createWriter(document.querySelector('#stroke-stage'), chars[0]);
sample.play();
await sample.replay();
const quiz = await engine.createQuiz(document.querySelector('#quiz-stage'), chars[1]);
quiz.quiz({ onComplete: result => console.log(result) });
```

API:
- `loadIndex()`: lazily loads and caches the 11,000-word / 3,088-character index.
- `getWord(wordOrId)`: exact word or HSK record ID lookup.
- `getCharacters(wordOrId)`: extracts Hanzi in original order, including repeated characters.
- `getCharacterInfo(char)`: returns stroke count and data-file metadata.
- `loadCharacterData(char)`: loads and validates local-first stroke data.
- `createWriter(target, char, options)`: creates a sample writer; handle exposes `play/replay/pause/destroy`.
- `createQuiz(target, char, writerOptions, quizOptions)`: creates and starts an interactive stroke-order quiz.

No new stroke files are generated and no stroke geometry is duplicated. Index and character data are lazy-loaded and cached. The engine itself is a small shared runtime.
