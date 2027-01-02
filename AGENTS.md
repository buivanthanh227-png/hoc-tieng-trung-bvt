# Instructions for AI coding agents

Before inspecting or changing application code, read:

1. `README.md`
2. `docs/PROJECT_CONTEXT_MENU18.md`
3. Any feature-specific design, security, QA, and deployment documents linked from that project brief.

## Mandatory working rules

- Treat the project brief as the durable source of product intent and constraints. If repository code contradicts the brief, inspect and explain the discrepancy before changing behavior.
- The repository's production branch is `main`; the live app is GitHub Pages at https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/.
- This is an existing static HTML/CSS/JavaScript application. The main entry point is `index.html`. Do not create a separate website, standalone Menu 18 app, or parallel replacement page.
- Preserve the 17 original learning menus and Menu 18 (HSK 3.0 course). Make the smallest targeted change possible and do not refactor unrelated features.
- Menu 18 is part of the main app. Its current scope, intended workflows, security rules, and unresolved work are documented in `docs/PROJECT_CONTEXT_MENU18.md`.
- Never fabricate sample user records, learning statistics, documents, OCR results, progress, or mistake history. Show zero/empty states when there is no real data; distinguish unavailable/error states from a true zero.
- Do not expose passwords, service-role keys, private tokens, signed URLs, or other secrets in frontend code, logs, commits, or responses.
- If any feature stores learner documents, they must remain owner-scoped. Do not weaken JWT verification, RLS, Storage privacy, or server-side authorization to make a feature work.
- The user requires a strictly zero-cost solution. Do not enable paid plans, billing, paid APIs, subscriptions, or automatic charges. Verify free-tier limits before proposing a service. If the free quota is exhausted, stop and report; do not silently switch to paid services.
- Do not connect production AI models or start paid services without explicit authorization.
- Do not change Supabase schema, Edge Functions, authentication settings, storage policies, or production data unless the user explicitly authorizes that scope.
- Do not alter release/version identifiers casually. The current app release is **V43.0**; verify `build-info.json`, `sw.js`, `manifest.webmanifest` and `index.html` before changing version strings. Menu 18 does not receive an independent release version.
- Keep documentation accurate. Mark assumptions, unverified behavior, and incomplete work explicitly.
- Add or update regression tests for every meaningful change. Do not disable, weaken, or delete tests merely to obtain a green workflow.
- After changes, run the relevant local tests and inspect all related GitHub Actions. Verify the exact deployed production commit and requested behavior before reporting completion.
- Never claim a change is complete merely because a commit was pushed or a build started. If an action is red, investigate and fix it; if real-device or authenticated end-to-end verification was not possible, say so clearly.

## Before starting a task

1. Read the project brief and relevant implementation files.
2. State the intended scope, affected files/services, risks, and acceptance tests.
3. Identify whether the request changes UI only, application logic, data model, security, or external services.
4. Avoid unrelated cleanup and avoid assumptions about production state.
5. Implement the smallest safe change, test it, deploy only when authorized, and report evidence.


## Current Menu 18 display identity

- Exact public-facing name: **GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)**.
- Menu 18 is a course/lesson browser, replacing the older AI BOT/private knowledge-base concept. This decision dated 2026-12-17 supersedes the old sections in `docs/PROJECT_CONTEXT_MENU18.md`.
- Keep app release **V43.0**; Menu 18 has no independent version.
- Use deep teal `#0F766E` / `#115E59` / pale `#ECFDF5`; do not recolor the other 17 menus.
- Preserve all existing menus. Menu 18 has data-backed HSK 1–6 courses with 15 lessons per level, plus HSK 7–9 with 45 lessons from `data/hsk7-9-course-lessons.json` (5.600 word slots, 134 grammar IDs). Do not describe HSK 2–9 as unprepared.
- Lesson title `AI小语，你好！` – `Xin chào, AI Tiểu Ngữ!`; map vocabulary to exact IDs in `data/hsk-3.0-cti-2026-12-05.json` and never change that dataset for this feature.
- Use Bdemy reader `https://bdemy.co/library/new-hsk-course-1-textbook/read` as external reference/audio. Do not rehost or reproduce the complete copyrighted book. Vietnamese explanations and dialogues must be original.
- Distinguish audio from the future animation placeholder. Reuse the Menu 7 writing tool.
- Menu 18 has **no login, learner profile, private document hub, personal OCR storage or Supabase conversation history**. Those belonged to the removed AI Bot product. Do not reintroduce them.
- Menu 18 reuses the shared AI chat (`bvt-ai-chat-widget.js` + `bvt-ai-chat-worker.js`) through its ask-AI buttons. The floating widget keeps its history in `localStorage`; the Worker has no authenticated/personal-data branch.
- Keep `window.__BVTMenu18Speak` and `window.__BVTMenu18OpenWriting`; the course runtime and shared Menu 7 writing tool depend on them.
- Never delete `menu18-hsk-course.js`, the HSK 1–9 course JSON files, `qa-tests/menu18-*`, `.github/workflows/qa-hsk-menu18.yml`, or any HSK vocabulary/grammar dataset just because a filename or comment says `menu18`.

## Legacy Menu 18 removal (2027-01-02)

- Removed the unused AI Bot backend source: `supabase/functions/document-hub/`, `supabase/functions/list-documents/`, `supabase/functions/save-ocr/`.
- Removed the Supabase authentication, JWT verification, learner-knowledge retrieval and conversation persistence branch from `bvt-ai-chat-worker.js`; removed `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from `wrangler.toml`.
- Kept `supabase/migrations/20261209120000_menu18_saved_vocabulary.sql` and `supabase/migrations/20261209150206_menu18_personal_data_foundation.sql` as historical migrations. Do not delete or rewrite applied migrations.
- Supabase production tables `menu18_saved_vocabulary`, `menu18_profiles`, `menu18_conversations`, `menu18_messages`, the shared `documents` table, the private `documents` bucket and the three deployed Edge Functions still exist. The current app has no caller. Do not drop tables, delete buckets/objects, remove RLS policies, change Auth or run destructive migrations without explicit owner authorization and a data backup plan.
- `qa-tests/menu18-legacy-cleanup.test.cjs` guards this removal. Update it with the code, do not weaken it.

## Menu 1.2 vocabulary-data independence (2027-01-02)

- Menu 1.2 (`hsk-dictionary.js`) reads two files only:
  - `data/hsk-3.0-cti-2026-12-05.json` — official HSK 3.0 word list, Pinyin, part of speech, level.
  - `data/hsk-3.0-vi-gloss-20270101.json` — one Vietnamese gloss per record id, baked by `tools/build_hsk_gloss.cjs`.
- Never let Menu 1.2 depend on the CVDICT rows (`window.dictionary`) or on Menu 1.1 again; `findExactGloss` survives only as a fallback for a failed gloss fetch.
- Regenerate the gloss file (`node tools/build_hsk_gloss.cjs`) whenever the CVDICT snapshot or the HSK snapshot changes, then run `qa-tests/menu12-standalone-gloss.test.cjs`.
- Decoupled on 2027-01-03: Menu 1.1 is hidden and `window.dictionary` is built from the HSK rows by `buildDictionaryFromHsk()` in `index.html`, so the practice pool, the Pinyin-18 index, the OCR lexicon and related-word lookup all read the 11.000 HSK words. `data/cvdict-vi-2024-tones-122523.json` stays in the repo as a documented backup only: never re-add it to `deploy-pages.yml`, to `sw.js` or to any runtime `fetch`.

## Menu 1.1 hidden, one HSK-based dictionary (2027-01-03)

- `menu1-tab-dict` and `menu1-panel-dict` carry `hidden`; the markup, the CVDICT file and the 1.1 code stay in the repo as a backup. Turn it back on by removing those two attributes.
- `init()` calls `setDictionary(buildSeed(), 'Bộ từ dự phòng')` and then `loadHskDictionary()`, which reads `data/hsk-3.0-cti-2026-12-05.json` + `data/hsk-3.0-vi-gloss-20270101.json` into rows of `[chữ Hán, '', pinyin, nghĩa tiếng Việt, cấp HSK]`. No traditional column is invented; a missing gloss stays empty (20 rows today).
- Rows normalise the snapshot's typographic apostrophes to ASCII (`nǚ’ér` → `nǚ'ér`) and keep the first alternative of a `a/b` reading, because the practice pool's pinyin pattern rejects the raw forms.
- `qa-tests/menu1-hide-1-1.test.cjs` guards the hiding, the removal of the 12 MB download and the HSK row mapping. `qa-tests/menu1-p0-practice-pool.test.cjs`, `qa-tests/release-packaging.test.cjs` and `qa-tests/sw.test.cjs` were rewritten for the new contract — update them with the code, never weaken them.

- Character picker rule (2027-01-03): `syncCharacterPicker()` in `hsk-writing-modal.js` shows `#hsk-writing-char-list` only when the word has exactly two Hanzi characters (`activeChars.length!==2` keeps it hidden). One character and three-or-more characters show no picker; the practice square then stays on the first character.
## Menu 1.2 controls (2027-01-02)

- The level row is four columns of tiles: `Tất cả` (`data-hsk-level=""`, `data-hsk-all="true"`, bright amber `#fbbf24` with `#3f2d00` ink) comes first, then HSK 1–9, so eight tiles fill two rows. Pressing it clears the stored level and lists all 11.000 words, so a search can continue across HSK 1–9 without picking each level.
- Card actions, left to right: `Phát Âm` (speech), `Viết Cơ Bản`, `Viết Nâng Cao`, `HỎI AI`. Labels are visible text under the icon; keep `.hsk-action-icon` / `.hsk-action-label`.
- `Viết Cơ Bản` calls `window.__bvtOpenBasicWriting({word, pinyin, meaning})` defined in `index.html`, which reuses the Menu 1.1 stroke dialog (`openStrokeModal`): one pass per stroke, so a 4-stroke character is written 4 times and the exercise ends.
- `Viết Nâng Cao` keeps the cumulative dialog `window.BVTHSKWriting.open({word, level})`: every round repeats the previous strokes and adds one more.
- CSS for these buttons is owned by the block at the end of the `<style id="hsk-writing-modal-css">` tag plus `#panel-dict .hsk-level-button-all`; the older 48x48 icon-only rule must not come back.

## Repository hygiene (2027-01-02)

- Removed QA screenshot folders (`QA-REPORTS/evidence-final-pr139/`, `evidence-pinyin-remediation/`, `evidence-menu16-attribution-removal/`, `archive/2026-11-18-V42.9.3/QA-EVIDENCE/`, `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_SCREENSHOTS/`), the six `menu11-stroke-*-*.csv` audit dumps and nine retired one-off scripts. The reports keep their conclusions and state where the removed evidence used to live.
- Still load-bearing, never delete: `QA-REPORTS/stroke-data-audit-2026-12-20/stroke-char-inventory.json` (read by `tools/build_menu14_hsk_stroke_index.py` and `.github/workflows/hsk-stroke-index.yml`), `menu3-pinyin-fix-v42.10.24.js` with `tools/patch_v421024_menu3_runtime.py` (Menu 3 runtime), and `menu11-stroke-final-missing.md` (the 4.602-character list).
- `qa-tests/menu3-pinyin-hotfix.test.cjs` mentions `menu3-pinyin-fix-v42.10.23.js` only as text inside a simulated stale `<html>`; the file itself is gone on purpose and the test proves the deploy patcher rewrites that tag.

## Giao diện tinh gọn 1.0 (2027-01-03)

- Branch `redesign/bvt-simplification` carries the redesign; `main` is untouched until the owner merges. `.github/workflows/sw-regression.yml` runs the whole `qa-tests/*.test.cjs` suite on `redesign/**` so this branch has CI coverage.
- Seven tabs are hidden with `hidden` + `aria-hidden="true"` and are **not** renumbered: 5 `vi-zh`, 6 `zh-vi`, 7 `write`, 8 `read`, 9 `combine`, 10 `vocab-training`, 13 `library`. Visible: 1, 2, 3, 4, 11, 12, 14, 15, 16, 17, 18.
- `.app-shell #main-tabs .tab` forces `display` with `!important`, so a plain `[hidden]` rule is overridden. Keep `html body .app-shell #main-tabs .tab[hidden]{display:none!important}`; deleting it silently brings the retired menus back.
- `panel-practice`, `panel-combine`, `panel-vocab-training`, `panel-library` each start with `[data-menu12-back]` ("← Về Menu 1.2"). Add the same row when another panel becomes reachable from the practice hub.
- Menu 1.2 owns two new areas: `hanzi-compare.js` (max 8 entries, Unihan radical/stroke facts, 15% stroke-length tolerance, multi-character words split into characters) and `vocab-stores.js` (`bvt-hanzi-compare-v1`, `bvt-saved-words-v1`, export/import JSON). `data/hanzi-structure-unihan.json` is generated by `tools/build_hanzi_structure.py` from Unihan; 3.088 entries, absent facts stay "Chưa có dữ liệu".
- Bumping the shell cache token means editing `sw.js`, the `?v=` tags in `index.html`, **and** the token asserted in twelve `qa-tests/*.test.cjs` files; grep `tinh-gon-1-0-` before running the suite.
