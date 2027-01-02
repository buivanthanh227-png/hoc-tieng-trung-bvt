# MENU11-IND-001 — Sửa race condition khi chuyển chữ nhanh trong Menu 1.1

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Mã lỗi | MENU11-IND-001 |
| Mức độ | P2 |
| Repository | `buivanthanh227-png/hoc-tieng-trung-bvt` |
| Branch | `main` |
| HEAD khi thực hiện | `bed676145cc90be256803c617262cedfeaad4493` (docs commit, shallow clone) |
| Commit code được tham chiếu | `95c35688d05a6610cc515e08facd10329e35cd48` |
| Phiên bản giữ nguyên | **V43.0** |
| Ngày thực hiện | 2026-12-20 |
| Kết luận | **PASS** cho phạm vi MENU11-IND-001 (xem mục 11 về giới hạn) |

### Trạng thái Git trước khi sửa

- `git branch --show-current` → `main`
- `git rev-parse HEAD` → `bed676145cc90be256803c617262cedfeaad4493`
- `git status --porcelain` → trống (working tree sạch)
- `git rev-parse --is-shallow-repository` → `true`
- `git cat-file -t 95c35688d05a6610cc515e08facd10329e35cd48` → không tìm thấy object vì clone shallow. Nội dung code tại HEAD tương ứng với commit code được tham chiếu; không có thay đổi chưa commit trước khi bắt đầu.

### Ghi chú về thư mục bằng chứng kiểm toán

Thư mục `QA-REPORTS/menu11-independent-audit-2026-12-20/` **không tồn tại** trong bản checkout này. Các thư mục bằng chứng hiện có là:

- `QA-REPORTS/menu11-stroke-audit-2026-12-20/`
- `QA-REPORTS/menu11-stroke-expansion-2026-12-20/`
- `QA-REPORTS/stroke-data-audit-2026-12-20/`

Không thư mục nào trong số này bị sửa, xóa, di chuyển hay đưa vào staging. Số nét kỳ vọng của Test 6 được đối chiếu với `QA-REPORTS/menu11-stroke-expansion-2026-12-20/MENU11-STROKE-EXPANSION-REPORT.md` (tệp CSV đối chiếu `menu11-stroke-final-all.csv` đã được dọn khỏi repository ngày 2027-01-02) và với chính các file dữ liệu nét nội bộ (không thay đổi). Lưu ý: CSV của `menu11-stroke-audit-2026-12-20` được lập **trước** đợt mở rộng, nên một số chữ như 喫, 鹟, 鶲, 牂, 𠈌 được ghi "absent" ở đó nhưng hiện đã có dữ liệu nội bộ sau đợt mở rộng.

## 2. Phạm vi

Chỉ sửa luồng chọn chữ và callback bất đồng bộ của modal luyện viết Menu 1.1 trong `index.html`:

- `loadStrokeCharacter(ch)`
- callback `onLoadCharDataSuccess` / `onLoadCharDataError` của HanziWriter model writer
- callback của quiz writer (nút "Bắt đầu luyện")
- trạng thái `#stroke-count`, `#stroke-feedback`, nút luyện viết, nút chạy lại
- writer đang hoạt động và size watcher

Không sửa: loader `stroke-data-loader.js`, dữ liệu JSON, 352 file AnimCJK, 6.356 file package, 3.088 file HSK baseline, 4.602 chữ thiếu, Service Worker, cache dữ liệu, README, các menu khác.

## 3. Nguyên nhân gốc

Mỗi lần chọn chữ, `loadStrokeCharacter` tạo một `HanziWriter` mới với `charDataLoader` bất đồng bộ. Callback `onLoadCharDataSuccess` / `onLoadCharDataError` được đóng gói trong options của writer đó nhưng **không mang định danh phiên chọn**. Khi người dùng chuyển sang chữ mới:

1. `strokeModelWriter` được gán sang writer mới.
2. DOM `#stroke-model` được xóa và dựng lại cho chữ mới.
3. Nhưng request của chữ cũ vẫn đang bay.
4. Khi request cũ hoàn tất, callback cũ vẫn chạy và ghi trực tiếp `#stroke-count` (và có thể cả `#stroke-feedback`, trạng thái nút) bằng dữ liệu của chữ cũ.

Đúng như báo cáo: canvas và picker đã là 縣, nhưng `#stroke-count` bị callback của 丁 ghi đè thành `Tổng số nét: 2`.

Điểm quan trọng: `HanziWriter` 3.5.0 không có API `destroy()`. Việc chỉ gọi `pauseAnimation()` và xóa `innerHTML` không ngăn được callback tải dữ liệu đã đăng ký trong options cũ.

## 4. Cách sửa

Áp dụng đúng cơ chế định danh phiên chọn đã có trong code (`strokeRadicalInfoToken` của `updateStrokeRadicalInfo`), mở rộng cho luồng nét:

1. Thêm biến toàn cục `strokeSelectionToken`.
2. Mỗi lần `loadStrokeCharacter(ch)` chạy, tăng token: `const token=++strokeSelectionToken`.
3. Mỗi callback kiểm tra **cả hai** điều kiện trước khi chạm DOM:
   - `token !== strokeSelectionToken` → bỏ qua (đã có phiên chọn mới).
   - `strokeModelWriter !== writer` → bỏ qua (writer không còn là writer đang hoạt động, ví dụ modal đã đóng).
4. Gán `strokeModelWriter = writer` **sau** khi tạo writer, và dùng đúng biến `writer` cho `watchStrokeWriterSize` và animation.
5. Quiz writer cũng nhận token và `quizChar` tại thời điểm bấm; cả 4 callback (`onLoadCharDataError`, `onCorrectStroke`, `onMistake`, `onComplete`) đều kiểm tra `token !== strokeSelectionToken || strokeQuizWriter !== quizWriter`.
6. Nhánh `catch` đồng bộ của `loadStrokeCharacter` cũng kiểm tra token trước khi ghi DOM.

Kết quả: callback thành công hoặc lỗi của request cũ không thể ghi đè trạng thái của chữ mới. Writer cũ bị pause, quiz cũ bị cancel, canvas cũ bị gỡ khỏi DOM; callback của chúng trở thành vô hiệu.

## 5. File đã thay đổi

| File | Loại | Ghi chú |
|---|---|---|
| `index.html` | Sửa | Thêm `strokeSelectionToken`; guard callback model writer và quiz writer |
| `qa-tests/menu11-stroke-race.test.cjs` | Thêm mới | Test hồi quy cấp mã nguồn (3 test) |
| `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py` | Thêm mới | Harness Playwright/Chromium tái hiện bằng request interception |
| `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/MENU11-RACE-FIX-REPORT.md` | Thêm mới | Báo cáo này |
| `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-regression-results.json` | Thêm mới | Kết quả trước/sau dạng JSON |
| `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-test-results.csv` | Thêm mới | Kết quả trước/sau dạng CSV |

`git status --porcelain` sau khi sửa chỉ có `M index.html` và các file mới nêu trên. Không có file dữ liệu nào bị thay đổi.

## 6. Diff quan trọng

```diff
 let activeStrokeChar = '';
+let strokeSelectionToken = 0;
 let strokeModelWriter = null;
```

```diff
-function loadStrokeCharacter(ch){activeStrokeChar=ch;...
+function loadStrokeCharacter(ch){const token=++strokeSelectionToken;activeStrokeChar=ch;...
```

```diff
-try{strokeModelWriter=HanziWriter.create('stroke-model',ch,{...
-  onLoadCharDataSuccess:data=>{$('stroke-count').textContent='Tổng số nét: '+...;},
-  onLoadCharDataError:err=>{$('stroke-count').textContent=...;...}});
-  watchStrokeWriterSize('stroke-model',strokeModelWriter);
-  strokeModelWriter.loopCharacterAnimation?.()||strokeModelWriter.animateCharacter();}
+try{let writer=null;
+  writer=HanziWriter.create('stroke-model',ch,{...
+  onLoadCharDataSuccess:data=>{if(token!==strokeSelectionToken||strokeModelWriter!==writer)return;
+    $('stroke-count').textContent='Tổng số nét: '+...;},
+  onLoadCharDataError:err=>{if(token!==strokeSelectionToken||strokeModelWriter!==writer)return;
+    $('stroke-count').textContent=...;...}});
+  strokeModelWriter=writer;
+  watchStrokeWriterSize('stroke-model',writer);
+  writer.loopCharacterAnimation?.()||writer.animateCharacter();}
```

Quiz writer:

```diff
-$('stroke-start-quiz').addEventListener('click',()=>{...strokeQuizWriter=HanziWriter.create('stroke-quiz',activeStrokeChar,{...
-  onLoadCharDataError:err=>{...},
-  onCorrectStroke:..., onMistake:..., onComplete:data=>{...activeStrokeChar...}});
+$('stroke-start-quiz').addEventListener('click',()=>{...
+  const token=strokeSelectionToken,quizChar=activeStrokeChar;let quizWriter=null;
+  quizWriter=HanziWriter.create('stroke-quiz',quizChar,{...
+  onLoadCharDataError:err=>{if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;...},
+  onCorrectStroke:data=>{if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;...},
+  onMistake:data=>{if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;...},
+  onComplete:data=>{if(token!==strokeSelectionToken||strokeQuizWriter!==quizWriter)return;...quizChar...}});
+  strokeQuizWriter=quizWriter;
```

## 7. Phương pháp kiểm thử

- Server tĩnh cục bộ: `python3 -m http.server`.
- Chromium 156.0.8078.129, Playwright Python 1.66.1, chế độ headless.
- Service Worker bị chặn (`service_workers='block'`) để request interception luôn xác định.
- `page.route('**/*.json')` chặn request dữ liệu nét, thêm độ trễ theo codepoint và trả 404 theo kịch bản.
- Mỗi kịch bản chạy trong context/page mới để cache dữ liệu nét không ảnh hưởng lẫn nhau.
- Ghi lại mọi thay đổi của `#stroke-count` bằng `MutationObserver` kèm timestamp; đặt mốc `performance.now()` ngay trước lần chọn cuối và kiểm tra không có mutation chứa số nét cũ sau mốc đó.
- Ghi lại `pageerror`, `console.error` (bỏ qua thông báo 404 do kịch bản cố ý tạo) và `unhandledrejection`.
- Bản "trước sửa" được phục vụ từ `git show HEAD:index.html` trong thư mục tạm, các file khác symlink tới repo. Không dùng `git reset`, `git checkout` hay thao tác phá hủy nào.

Lệnh chạy:

```bash
python3 QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py \
  --base http://127.0.0.1:8765/index.html --out /tmp/menu11-after.json
```

## 8. Kết quả 6 kịch bản

Tổng: **73 check**. Trước sửa: **2/6 kịch bản PASS, 4 FAIL, 8 check FAIL**. Sau sửa: **6/6 kịch bản PASS, 0 check FAIL**.

| # | Kịch bản | Trước sửa | Sau sửa |
|---|---|---|---|
| 1 | 丁 (4E01) trễ 1600 ms, mở 丁青县, chọn ngay 縣 | **FAIL** — `#stroke-count` cuối cùng = `Tổng số nét: 2`; mutation sau khi chọn 縣 lần lượt là 16 rồi 2 | **PASS** — `#stroke-count` = `Tổng số nét: 16`; chỉ có mutation 16 |
| 2 | Chuỗi 丁 → 青 → 县 → 縣 → 丁, độ trễ khác nhau (1400/1000/600/200 ms) | **FAIL** — writer cuối là 丁 nhưng `#stroke-count` cuối = 8 (của 青) | **PASS** — writer 丁, `#stroke-count` = 2 |
| 3 | Request 丁 cũ trả 404 sau khi chọn 縣 | **FAIL** — `#stroke-count` cuối = 2 (callback cũ), dù 縣 đã hiển thị 16 trước đó | **PASS** — 縣, `Tổng số nét: 16`, nút luyện viết và chạy lại vẫn mở |
| 4 | Nhiều lần chuyển nhanh, quay lại chữ đã tải | PASS (với timing đã ghi, request cũ đã xong trước mốc chọn cuối) | **PASS** — 縣, 16 nét, 1 canvas, watcher trỏ đúng writer hiện hành |
| 5 | Chọn 丒 (4E12) sau khi chuyển nhanh; 4E12 trả 404 | **FAIL** — thông báo thiếu dữ liệu bị callback cũ ghi đè thành `Tổng số nét: 16` | **PASS** — `Chưa có dữ liệu nét cho chữ này.`, nút luyện viết và chạy lại bị khóa, feedback trỏ Bishun.net |
| 6 | Số nét bình thường của 10 chữ | PASS | **PASS** — xem bảng dưới |

Test 6 — số nét quan sát được (khớp dữ liệu nét hiện hành):

| Chữ | Codepoint | Số nét |
|---|---|---|
| 丁 | U+4E01 | 2 |
| 青 | U+9752 | 8 |
| 县 | U+53BF | 7 |
| 縣 | U+7E23 | 16 |
| 吃 | U+5403 | 6 |
| 喫 | U+55AB | 12 |
| 鹟 | U+9E5F | 15 |
| 鶲 | U+9DB2 | 21 |
| 牂 | U+7242 | 10 |
| 𠈌 | U+2020C | 8 |

Bằng chứng chi tiết (bao gồm mutation log, page error, trạng thái writer/canvas) nằm trong `menu11-race-regression-results.json` và `menu11-race-test-results.csv`.

## 9. Kiểm tra chất lượng

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **498 PASS / 0 FAIL** (495 test cũ + 3 test mới) |
| `node --check stroke-data-loader.js` | OK |
| `node --check menu18-hsk-course.js` | OK |
| `node --check` script inline chứa `loadStrokeCharacter` | OK |
| `git diff --check` | OK (không có whitespace error) |
| JavaScript error / unhandled rejection trong 6 kịch bản browser | Không có (ngoài thông báo 404 cố ý của Test 3 và 5) |
| Menu 1.2 và Menu 1.3 | Không sửa code; toàn bộ test liên quan `menu1-*`, `menu3-*`, `menu1-menu3-ui-regression` PASS |

## 10. Bảo toàn dữ liệu và phạm vi

- Không thay đổi bất kỳ file `data/stroke-data/**`, `data/*.json`, AnimCJK, package, HSK baseline hay danh sách chữ thiếu.
- Không thay đổi `stroke-data-loader.js`, Service Worker, cache.
- Không thay đổi số nét, hình học nét, thứ tự nét, logic giản thể/phồn thể, logic chữ astral, logic CDN fallback, logic chữ không có dữ liệu, logic luyện viết.
- Không thay đổi Menu 1.2, Menu 1.3 hay 17 menu còn lại.
- Không đổi phiên bản V43.0.
- Không commit, không push, không tạo PR, không merge, không deploy production.

## 11. Giới hạn chưa kiểm tra

1. **Thư mục kiểm toán độc lập được nêu trong yêu cầu không có trong checkout.** Không thể đối chiếu trực tiếp `QA-REPORTS/menu11-independent-audit-2026-12-20/`. Số nét kỳ vọng được lấy từ dữ liệu nét hiện hành và báo cáo mở rộng `menu11-stroke-expansion-2026-12-20`.
2. **Chưa kiểm tra trên thiết bị thật** (iOS Safari, Android Chrome) và chưa kiểm tra thao tác chạm/vẽ thực tế. Kiểm thử dùng Chromium headless.
3. **Chưa kiểm tra production** `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/`. Không deploy theo yêu cầu.
4. **Test 4 không tái hiện lỗi trước sửa** với timing đã chọn, vì request cũ hoàn tất trước mốc chọn cuối. Đây là kiểm tra ổn định (không writer trùng, không DOM cũ), không phải kịch bản tái hiện. Các Test 1, 2, 3, 5 mới là bằng chứng tái hiện.
5. **HanziWriter 3.5.0 không có API `destroy()`.** Writer cũ được pause, cancel quiz, gỡ canvas và vô hiệu callback; không có giải phóng bộ nhớ tường minh ở mức thư viện.
6. **Không kiểm tra tương tác đồng thời giữa nút "Bắt đầu luyện" và chuyển chữ bằng tay vẽ thật**; chỉ kiểm tra qua callback/quiz state trong DOM. Guard đã được thêm cho cả 4 callback quiz.
7. **Playwright được cài trong môi trường này**, không nằm trong dependency của repo. Harness nằm trong thư mục báo cáo, không được thêm vào `qa-tests/*.test.cjs` để tránh làm hỏng CI khi thiếu Playwright. Test hồi quy chạy trong CI là test cấp mã nguồn `qa-tests/menu11-stroke-race.test.cjs`.

## 12. Kết luận

- Tái hiện lỗi trước sửa: **Có** (Test 1, 2, 3, 5 FAIL; Test 1 cho đúng `Tổng số nét: 2` trong khi writer là 縣).
- Sau sửa, cùng kịch bản: **6/6 PASS**, 0 check FAIL.
- Toàn bộ test cũ: **PASS** (498/498).
- Không có lỗi JavaScript mới.
- Không có thay đổi dữ liệu ngoài phạm vi.
- `git diff` đã được kiểm tra.

**Trạng thái: PASS** cho MENU11-IND-001, với các giới hạn chưa kiểm tra đã nêu ở mục 11.
