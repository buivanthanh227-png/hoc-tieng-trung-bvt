# HSK 1 QA remediation decisions

Audit source: `QA/HSK1/QA_HSK1_FULL_AUDIT.md` and `data-issues.json` on `qa/hsk1-audit-handoff`.
Audited source commit: `dc53cd2`. Remediation base: `main` at `5a86b22`.
Application release label remains **V43.0**.

## Applied

- **D-001–D-014:** corrected the confirmed gloss/Pinyin issues, including 新, 热, 太, 回, 里, 哪, 钱, 块, 件, 菜, 好玩儿, 面条儿, 息 and 谁.
- **D-015:** rewrote Lesson 4 around one consistent four-person family: parents, an older brother and 18-year-old Li Wen. Removed the conflicting children/daughter/two-person/three-child examples.
- **D-016:** made Lesson 7 the workday of Xiao An; Li Wen remains the student introduced in Lessons 2, 4 and 11. This removes the student/employee identity collision.
- **D-017:** replaced 场 with 机、飞、见、坐 in Lesson 15 writing practice.
- **D-018–D-023:** added topbar-aware scroll offsets, dynamic sticky navigation offsets, 44px touch targets, readable metadata, keyboard focus management for the stroke modal, and consistent neutral-tone Pinyin.
- **D-024–D-045:** corrected the remaining meanings, lesson translations, punctuation, Pinyin separators/spacing, apostrophe and writing-character scope. All writing characters now occur in the vocabulary of their own lesson; writing Pinyin is lowercase.
- **D-046:** retained the repeated 可以…吗 question as deliberate spaced review and labelled it as review of Lesson 11.
- **D-047:** retained repeated writing characters as spaced review and added an explanatory note.
- **D-050:** reduced the mobile AI launcher width from 200px to 150px; the existing minimize control remains available.
- **D-052–D-055:** changed the mobile stroke grid to one column, added CJK fallback fonts, made new speech requests cancel pending speech immediately, and added a previous-lesson button.
- **D-058:** clarified why 您好 is more polite than 你好 and removed the redundant Pinyin explanation.

## Not changed, with reason

- **D-048:** the audit numbering skips this ID. No record was fabricated or renumbered; the report still contains 57 findings.
- **D-049:** C3/HSK2 palette duplication is a separate HSK 7–9 theme issue, not an HSK 1 correction. It should be handled in a dedicated palette change with its own visual regression check.
- **D-051:** the actual sticky/sidebar clipping is addressed through measured topbar offsets. A compact-on-scroll redesign of the shared global header is not included because it affects every menu and needs a separate visual review.
- **D-056:** completion tracking was phrased as optional. No persistent progress/local-storage behavior was added without a product decision about what counts as complete and how progress should be stored/reset.
- **D-057:** a separate manual “clear strokes” action was optional. The existing stroke-practice flow can be restarted; no new HanziWriter control was added without confirming its behavior across supported devices.

## Scope and validation guardrails

- Preserve 15 HSK 1 lessons and 300 unique vocabulary records.
- Keep HSK 1 course data separate from the protected CTI/source snapshots.
- Do not change the app release label V43.0.
- Automated browser checks cannot establish real iOS Safari/Android behavior, device TTS audio quality, or manual standard stroke-order correctness. Those remain explicitly unverified until tested on physical devices.
