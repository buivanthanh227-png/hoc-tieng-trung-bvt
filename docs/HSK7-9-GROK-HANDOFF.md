# HSK 7–9 Grok workspace handoff

Temporary review branch: `handoff/hsk7-9-grok-review`

Base branch snapshot: `main` at `8eed264f9a726d8131541d5a4b0cc332993fe8e9` (checked 2026-12-18).

Purpose: provide a safe landing branch for the HSK 7–9 work reported by Grok. This branch is for review only. Do not merge it into `main` or deploy production.

## Required files from the Grok workspace

Core implementation:
- `data/hsk7-9-course-lessons.json`
- `menu18-hsk-course.js`
- `sw.js`
- `.github/workflows/deploy-pages.yml`
- `index.html`
- `qa-tests/hsk7-9-course.test.cjs`

Documentation:
- `docs/HSK7-9-CURRICULUM-PLAN.md`
- `docs/HSK7-9-CURRICULUM.md`
- `docs/HSK7-9-CURRICULUM-QA.md`
- Any vocabulary/grammar/lesson mapping documents produced.

Review-only provenance and intermediate data:
- `data/_hsk79_words_extracted.json`
- `data/_hsk79_grammar_extracted.json`
- `data/_hsk79_plan.json`
- Any scripts used to generate or validate the lesson data, plus their logs.

## Upload instructions

1. Start from a full clone of this repository, not the extracted tarball workspace.
2. Fetch and check out `handoff/hsk7-9-grok-review`.
3. Copy the exact files listed above from the Grok workspace into the corresponding paths in the full clone. Do not copy generated files over CTI source datasets or the existing HSK 1–6 lesson files.
4. Run `node --test qa-tests/hsk7-9-course.test.cjs`, `node --check menu18-hsk-course.js`, and `git diff --check`. Record results; do not claim full-suite or browser verification unless actually run.
5. Inspect `git status` and `git diff --stat`; commit the handoff to this branch and push only this branch.
6. Report the commit SHA and the exact file list pushed.

## Safety boundary

- Do not push or merge into `main`.
- Do not deploy GitHub Pages.
- Do not change app release version V43.0.
- Do not change the CTI vocabulary/grammar source snapshots, HSK 1–6 lesson JSON, Supabase, Cloudflare Worker, secrets, or unrelated menus.
- Do not omit intermediate/provenance files from the review bundle; label them review-only if they are not intended for production.
- Do not silently replace uncertain Vietnamese meanings. Maintain an explicit unresolved list.
- Distinguish generated/template-rich lesson text from individually edited, academically reviewed content.
