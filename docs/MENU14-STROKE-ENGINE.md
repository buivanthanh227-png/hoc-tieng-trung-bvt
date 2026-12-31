# Menu 1.4 stroke engine

`menu14-stroke-engine.js` is the reusable browser runtime for Menu 1.4. It uses the vendored Hanzi Writer 3.5.0 renderer and `BVTStrokeData` loader; stroke geometry remains in the canonical per-character JSON files.

Load order in `index.html`:
1. `vendor/hanzi-writer-3.5.0.min.js`
2. `stroke-data-loader.js`
3. `menu14-stroke-engine.js`

Example:

```js
const engine = BVTMenu14StrokeEngine();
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


## Menu 1.4 user interface

The UI runtime is `menu14-stroke-ui.js` and is loaded after the stroke engine from `index.html`. The new 1.4 tab lives inside Menu 1 alongside 1.1–1.3.

User flow:
1. Search the local 11,000-record HSK index by Hanzi substring and optionally filter by HSK level.
2. Select a word to reveal its characters in their original order. Repeated characters remain selectable.
3. Select a character to load its local stroke JSON on demand.
4. Use “Xem toàn bộ” or the previous/next controls to inspect the stroke sequence one stroke at a time.
5. Start the touch-friendly Hanzi Writer quiz and write on the canvas with a finger or stylus.

The index currently stores Hanzi and HSK level, not Pinyin or Vietnamese definitions; the 1.4 search therefore searches Hanzi text, not Pinyin/meaning. Non-index Hanzi can also be entered directly. Stroke data and the 11,000-word index are not duplicated in the UI bundle.
