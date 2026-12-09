# Instructions for AI coding agents

Before inspecting or changing application code, read:

1. `README.md`
2. `docs/PROJECT_CONTEXT_MENU18.md`
3. Any feature-specific design, security, QA, and deployment documents linked from that project brief.

## Mandatory working rules

- Treat the project brief as the durable source of product intent and constraints. If repository code contradicts the brief, inspect and explain the discrepancy before changing behavior.
- The repository's production branch is `main`; the live app is GitHub Pages at https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/.
- This is an existing static HTML/CSS/JavaScript application. The main entry point is `index.html`. Do not create a separate website, standalone Menu 18 app, or parallel replacement page.
- Preserve the existing 17 learning menus. Make the smallest targeted change possible and do not refactor unrelated features.
- Menu 18 is part of the main app. Its current scope, intended workflows, security rules, and unresolved work are documented in `docs/PROJECT_CONTEXT_MENU18.md`.
- Never fabricate sample user records, learning statistics, documents, OCR results, progress, or mistake history. Show zero/empty states when there is no real data; distinguish unavailable/error states from a true zero.
- Do not expose passwords, service-role keys, private tokens, signed URLs, or other secrets in frontend code, logs, commits, or responses.
- Private learner documents must remain owner-scoped. Do not weaken JWT verification, RLS, Storage privacy, or server-side authorization to make a feature work.
- The user requires a strictly zero-cost solution. Do not enable paid plans, billing, paid APIs, subscriptions, or automatic charges. Verify free-tier limits before proposing a service. If the free quota is exhausted, stop and report; do not silently switch to paid services.
- Do not connect production AI models or start paid services without explicit authorization.
- Do not change Supabase schema, Edge Functions, authentication settings, storage policies, or production data unless the user explicitly authorizes that scope.
- Do not alter release/version identifiers casually. The app release noted in the project brief is V42.10.24; verify the current repository before changing version strings. Menu 18 does not receive an independent release version.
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

- The exact public-facing name is **AI BOT, BẠN HỌC ĐỒNG HÀNH** (uppercase, including the comma). Use this consistently in the outer navigation label, iframe title/fallback, embedded page title/header, and related documentation.
- Do not revert to the former wording “AI Bạn Học Đồng Hành”. Keep internal code identifiers such as `companion`, `companion-frame`, and `BVTMenu18` unchanged unless a technical migration is explicitly needed.
- Menu 18's shared brand palette is deep violet: primary `#6D28D9`, active/darker `#5B21B6`, and pale surface `#EDE9FE`. Keep the outer menu, selected category/navigation, dashboard banner, and related visual surfaces coherent.
- The outer Menu 18 number badge must match the other menu badges: light-gray background, black numeral, not white text on a transparent tile.
- On mobile, the login card must start near the top of the embedded view; do not vertically center it inside a tall iframe or add large blank space above and below it.

- Menu 18 number badge must match the other menu badges exactly: translucent white `#ffffffb8`, dark text `#17212b`, border `#17212b30`. Do not use a solid pale-gray tile.
- The Menu 18 iframe must collapse to the measured visible login header + login form height while signed out; remove forced viewport min-heights from the outer panel and iframe. After authentication, restore the normal full workspace iframe height. The parent may accept resize messages only from its own Menu 18 iframe and same origin.
