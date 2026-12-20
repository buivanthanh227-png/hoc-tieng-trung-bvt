# MENU11-IND-001 — Final Code Review: Menu 1.1 Race Condition Fix

## 1. Thông tin review

| Trường | Giá trị |
|---|---|
| Mã lỗi | MENU11-IND-001 |
| Mức độ | P2 |
| Phiên bản ứng dụng | V43.0 (giữ nguyên) |
| Branch | `main` |
| HEAD | `bed676145cc90be256803c617262cedfeaad4493` |
| Commit code tham chiếu | `95c35688d05a6610cc515e08facd10329e35cd48` |
| Kiểu review | Read-only, không sửa code, không stage, không commit |
| Ngày review | 2026-12-20 |
| Kết luận review | **A. READY_FOR_COMMIT** |

## 2. Kiểm tra Git (read-only)

- `git branch --show-current` → `main`
- `git rev-parse HEAD` → `bed676145cc90be256803c617262cedfeaad4493`
- `git rev-parse --is-shallow-repository` → `true`
- `git status --porcelain --untracked-files=all`:
  - ` M index.html` (đã sửa)
  - `?? QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/MENU11-RACE-FIX-REPORT.md`
  - `?? QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py`
  - `?? QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-regression-results.json`
  - `?? QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-test-results.csv`
  - `?? qa-tests/menu11-stroke-race.test.cjs`
- `git diff --stat`: chỉ `index.html`, 1 file, +5/−4.
- Các thư mục bằng chứng kiểm toán cũ (`menu11-independent-audit-2026-12-20/`, `menu11-stroke-audit-2026-12-20/`, `menu11-stroke-expansion-2026-12-20/`, `stroke-data-audit-2026-12-20/`) **không có thay đổi** (git status không liệt kê chúng).
- Không file nào nằm ngoài phạm vi race condition và báo cáo kiểm thử.

## 3. Kiểm tra code (index.html)

### 3.1 Biến định danh phiên chọn
Dòng 3451: `let strokeSelectionToken = 0;` — được khai báo bên cạnh `activeStrokeChar`, `strokeModelWriter`, `strokeQuizWriter`. ✓

### 3.2 Mỗi lần chọn chữ tăng token
`loadStrokeCharacter(ch)` bắt đầu bằng `const token=++strokeSelectionToken;`. Mỗi lần gọi (mỗi lần người dùng chọn chữ mới) tạo một `token` duy nhất, đơn tăng nhất trên toàn trang. ✓

### 3.3 Callback model writer (2 callback) — kiểm tra token + writer
Trong `onLoadCharDataSuccess` và `onLoadCharDataError`:
```
if(token!==strokeSelectionToken||strokeModelWriter!==writer)return;
```
- `token` = token của lần chọn tạo ra callback này.
- `writer` = biến cục bộ nhận giá trị trả về của `HanziWriter.create(...)` cho lần chọn đó.
- `strokeModelWriter` = biến toàn cục, được gán `=writer` ngay sau `create`.
- Nếu người dùng chuyển sang chữ mới giữa lúc request đang bay → `strokeSelectionToken` đã đổi → `token!==strokeSelectionToken` → callback cũ trả về, không chạm DOM.
- Nếu `strokeModelWriter` đã bị gán sang writer mới (khác `writer`) → `strokeModelWriter!==writer` → callback cũ trả về. ✓

### 3.4 Gán writer mới nhất quán
`strokeModelWriter=writer;` được thực hiện ngay sau `HanziWriter.create(...)`, trước `watchStrokeWriterSize` và `loopCharacterAnimation/animateCharacter`. Các callback đóng gói `writer` (biến cục bộ), không đọc `strokeModelWriter` trực tiếp khi viết DOM, nên không bị ảnh hưởng bởi việc reassignment sau này. ✓

### 3.5 Catch đồng bộ của load
```
catch(err){if(token!==strokeSelectionToken)return; ...}
```
Nếu `HanziWriter.create` ném lỗi đồng bộ nhưng phiên chọn đã bị thay đổi, không ghi DOM. ✓

### 3.6 Quiz writer (4 callback) — kiểm tra token + quizWriter
Sự kiện `stroke-start-quiz`:
```
const token=strokeSelectionToken,quizChar=activeStrokeChar;let quizWriter=null;
...
quizWriter=HanziWriter.create('stroke-quiz',quizChar,{...});
strokeQuizWriter=quizWriter;
```
Tất cả 4 callback (`onLoadCharDataError`, `onCorrectStroke`, `onMistake`, `onComplete`) đều bắt đầu bằng:
```
if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;
```
`onComplete` dùng `quizChar` (đã chụp ở thời điểm bấm) thay vì đọc `activeStrokeChar` có thể đã đổi. ✓
Catch đồng bộ của quiz cũng kiểm tra `if(token!==strokeSelectionToken)return;`. ✓

### 3.7 Replay button (đã có sẵn, không sửa nhưng đã có guard)
`$('stroke-replay')...const writer=strokeModelWriter...if(strokeModelWriter===writer)writer.loopCharacterAnimation?.();` — đã so sánh writer hiện hành với writer chụp lúc nhấn, không ảnh hưởng bởi fix này. ✓

### 3.8 Không có callback bất đồng bộ khác ghi đè DOM
Trong vùng đã sửa, chỉ có 2 event listener (replay, start-quiz) và `loadStrokeCharacter`. `updateStrokeRadicalInfo?.(ch)` được gọi trong `loadStrokeCharacter` nhưng nó dùng token riêng (`strokeRadicalInfoToken`) và kiểm tra `activeStrokeChar!==ch||token!==strokeRadicalInfoToken` — liên quan panel bộ thủ, không dùng cho `#stroke-count`/canvas/nút luyện viết. Không tạo xung đột mới. ✓

### 3.9 Không vô hiệu hóa nhầm writer mới
- Callback cũ chỉ `return` khi `token` khác hoặc `writer` khác `strokeModelWriter` hiện hành.
- Khi phiên mới đang hiện hành, `strokeModelWriter===writer` (cùng đối tượng) → callback mới chạy bình thường.
- Callback cũ không bao giờ gán `strokeModelWriter=null` hay `= oldWriter`, nên không vô hiệu hóa writer mới. ✓

### 3.10 Không khóa/mở khóa sai nút
- Các thay đổi `stroke-start-quiz.disabled` / `stroke-replay.disabled` nằm bên trong các callback đã guard, hoặc chạy đồng bộ trong `loadStrokeCharacter` khi chọn chữ (trạng thái đúng cho chữ mới).
- Callback lỗi của request cũ không chạy được (guard token) → không mở khóa nhầm nút cho chữ mới. ✓

## 4. Kiểm tra các tình huống đặc biệt

| Tình huống | Kết quả review |
|---|---|
| Chuyển chữ khi request cũ đang chờ | Token mới chặn callback cũ viết `#stroke-count`/canvas/nút. PASS. |
| Chuyển chữ khi writer cũ đang khởi tạo | `strokeModelWriter=null` lúc bắt đầu `loadStrokeCharacter`, callback cũ thấy `strokeModelWriter!==writer` → bỏ qua. PASS. |
| Chuyển chữ khi quiz đang hoạt động | Quiz cũ có `strokeQuizWriter` riêng, guard `strokeQuizWriter!==quizWriter` chặn callback quiz cũ. PASS. |
| Request cũ trả 404/500 | `onLoadCharDataError` cũ bị chặn bởi token+writer; `#stroke-count` giữ giá trị của chữ mới. PASS (thực tế Test 3). |
| Chọn chữ không có dữ liệu (丒) sau nhiều lần chuyển | Thông báo thiếu dữ liệu hiển thị đúng, nút luyện viết và chạy lại bị khóa, callback cũ không mở khóa nhầm. PASS (thực tế Test 5). |
| Chọn lại chữ đã cache | Token mới vẫn được tạo, callback cache-old nếu có sẽ bị chặn, DOM hiển thị chữ đúng. PASS (thực tế Test 4). |

## 5. Kiểm tra test hồi quy

### 5.1 `qa-tests/menu11-stroke-race.test.cjs` (3 test, chạy trong `node --test`)
1. `Menu 1.1 keeps a selection token for stroke loading` — kiểm tra `let strokeSelectionToken = 0;` và `const token=++strokeSelectionToken;` có trong `loadStrokeCharacter`.
2. `stroke model callbacks ignore a replaced writer or an older selection` — khớp regex guard `token!==strokeSelectionToken||strokeModelWriter!==writer` trên cả 2 callback, kiểm tra `strokeModelWriter=writer;`, catch guard, không còn `strokeModelWriter=HanziWriter.create`, `watchStrokeWriterSize('stroke-model',writer)`.
3. `stroke quiz callbacks ignore a replaced quiz writer or an older selection` — kiểm tra `const token=strokeSelectionToken,quizChar=activeStrokeChar;`, `strokeQuizWriter=quizWriter;`, đúng 4 guard `if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;`, dùng `quizChar`, không còn `strokeQuizWriter=HanziWriter.create`.

Xác nhận: Test thực sự kiểm tra cấu trúc fix (token, writer guard, chụp quizChar), không chỉ kiểm tra token tăng. Kết hợp với harness browser kiểm tra DOM cuối cùng. Test mới không phụ thuộc thứ tự chạy ngẫu nhiên (mỗi test tự chứa, đọc file HTML tĩnh). ✓

### 5.2 `menu11-race-browser-check.py` (harness Playwright/Chromium)
- Chặn `**/*.json` qua `page.route`, inject độ trễ theo codepoint (ví dụ 4E01 = 1600 ms) và trả 404 theo kịch bản.
- Đặt mốc `performance.now()` trước lần chọn cuối, ghi toàn bộ mutation của `#stroke-count` qua `MutationObserver`, khẳng định không có mutation chứa số nét cũ sau mốc.
- Ghi `pageerror`, `console.error` (loại bỏ thông báo 404 do kịch bản cố ý tạo) và `unhandledrejection`.
- Chạy trên server tĩnh cục bộ, service worker bị chặn để request interception xác định.
- Mỗi kịch bản trong context/page mới để cache dữ liệu nét không lẫn nhau. ✓

### 5.3 Kết quả chạy (bằng chứng trong regression JSON)
- Trước sửa: 2/6 kịch bản PASS, 4 FAIL (Test 1, 2, 3, 5). Test 1 cho `#stroke-count` = `Tổng số nét: 2` (của 丁) trong khi writer/picker là 縣 — tái hiện đúng lỗi báo kiểm toán.
- Sau sửa: 6/6 kịch bản PASS, 0 FAIL. Xác nhận qua 3 lần chạy liên tiếp trên cùng sandbox (tất cả 6/6 PASS / 0 FAIL).
- Test 6: 10 chữ (丁, 青, 县, 縣, 吃, 喫, 鹟, 鶲, 牂, 𠈌) số nét khớp dữ liệu (2, 8, 7, 16, 6, 12, 15, 21, 10, 8), writer khớp chữ, 1 canvas. ✓

## 6. Kiểm tra chất lượng (chạy lại trong môi trường hiện tại, read-only)

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | 498 PASS / 0 FAIL (495 cũ + 3 mới) |
| `node --check` script inline chứa `loadStrokeCharacter` | PASS |
| `git diff --check` | PASS (không lỗi khoảng trắng) |
| JavaScript lỗi mới / unhandled rejection trong 6 kịch bản browser | Không có (ngoài thông báo 404 cố ý của Test 3 và 5) |
| Toàn bộ test cũ giữ nguyên PASS | Có (498/498) |

## 7. Kiểm tra phạm vi ảnh hưởng

Không sửa:
- Dữ liệu HSK, ngữ pháp, dữ liệu nét viết (9.796 file), loader `stroke-data-loader.js`.
- Service Worker, cache dữ liệu.
- Menu 1.2, Menu 1.3 và 17 menu còn lại.
- File JSON dữ liệu, file báo cáo kiểm toán cũ.
- Phiên bản V43.0 (giữ nguyên).

`git status --porcelain` chỉ có `M index.html` và 5 file mới (báo cáo + harness + test). Không file dữ liệu nào bị thay đổi. ✓

## 8. Phân loại và kết luận

| Tiêu chí | Phân loại |
|---|---|
| Nguyên nhân gốc đã xác định rõ | PASS |
| Cách sửa đúng yêu cầu A–D (token, writer guard, quản lý writer cũ, bảo toàn chức năng) | PASS |
| Tái hiện lỗi trước sửa | PASS (Test 1, 2, 3, 5 FAIL trước, PASS sau) |
| 6/6 kịch bản PASS sau sửa | PASS |
| Toàn bộ test cũ PASS (498/498) | PASS |
| Không lỗi JS mới, không diff dữ liệu, `git diff --check` PASS | PASS |
| Bằng chứng 3 lần chạy liên tiếp có trong JSON | PASS |
| Không sửa code/nữ liệu/menu khác, không đổi phiên bản | PASS |

**Kết luận: A. READY_FOR_COMMIT**

Không phát hiện vấn đề kỹ thuật cần khắc phục. Working tree đã được bảo vệ (không stage, không commit, không push, không deploy). Chủ dự án có thể quyết định commit dựa trên báo cáo này.

## 9. Lưu ý chưa kiểm tra (giữ nguyên từ báo cáo sửa lỗi)

- Thư mục `QA-REPORTS/menu11-independent-audit-2026-12-20/` không tồn tại trong bản checkout này; số nét kỳ vọng được đối chiếu với dữ liệu nét hiện hành và báo cáo mở rộng `menu11-stroke-expansion-2026-12-20`.
- Chưa kiểm tra trên thiết bị thật (iOS Safari, Android Chrome) và chưa chạy production.
- HanziWriter 3.5.0 không có API `destroy()`; writer cũ được pause/cancel/gỡ canvas và vô hiệu hoá callback, không giải phóng bộ nhớ tường minh ở mức thư viện.
- Harness Playwright là công cụ bên ngoài repo, không thêm vào `qa-tests/*.test.cjs` để tránh làm hỏng CI khi thiếu Playwright.
