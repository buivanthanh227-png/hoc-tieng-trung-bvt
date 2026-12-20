# MENU11-IND-001 — FINAL CLOSURE

## 1. Thông tin đóng lỗi

| Trường | Giá trị |
|---|---|
| Mã lỗi | MENU11-IND-001 |
| Mức độ | P2 |
| Trạng thái | **CLOSED — VERIFIED IN PRODUCTION** |
| Repository | `buivanthanh227-png/hoc-tieng-trung-bvt` |
| Branch | `main` |
| Phiên bản | **V43.0** (không đổi) |
| Ngày đóng | 2026-12-20 |
| Production | https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/ |

## 2. Nguyên nhân gốc

Mỗi lần chọn chữ trong Menu 1.1, `loadStrokeCharacter(ch)` tạo một `HanziWriter` mới với `charDataLoader` bất đồng bộ. Callback `onLoadCharDataSuccess` / `onLoadCharDataError` được đóng gói trong options của writer nhưng **không mang định danh phiên chọn**. Khi người dùng chuyển chữ nhanh:

1. `strokeModelWriter` được gán sang writer mới, DOM `#stroke-model` được dựng lại cho chữ mới.
2. Request dữ liệu của chữ cũ vẫn đang bay.
3. Khi request cũ hoàn tất, callback cũ vẫn chạy và ghi trực tiếp `#stroke-count` (và có thể cả `#stroke-feedback`, trạng thái nút) bằng dữ liệu của chữ cũ.

Kết quả tái hiện trước sửa: canvas và picker là 縣 nhưng `#stroke-count` hiển thị `Tổng số nét: 2` (số nét của 丁). `HanziWriter` 3.5.0 không có API `destroy()`, nên việc pause animation và xóa `innerHTML` không ngăn được callback cũ.

## 3. Cách sửa

Áp dụng selection token kết hợp kiểm tra writer hiện hành trong `index.html`:

- Thêm `let strokeSelectionToken = 0;`.
- Mỗi `loadStrokeCharacter(ch)` chạy `const token=++strokeSelectionToken;`.
- Callback model writer (`onLoadCharDataSuccess`, `onLoadCharDataError`) và nhánh `catch` đồng bộ kiểm tra:
  `token !== strokeSelectionToken || strokeModelWriter !== writer` → bỏ qua.
- Quiz writer nhận `const token=strokeSelectionToken, quizChar=activeStrokeChar;`; cả 4 callback (`onLoadCharDataError`, `onCorrectStroke`, `onMistake`, `onComplete`) kiểm tra:
  `token !== strokeSelectionToken || strokeQuizWriter !== quizWriter` → bỏ qua.
- `strokeModelWriter=writer` / `strokeQuizWriter=quizWriter` chỉ gán cho writer hiện hành; writer cũ được pause, cancel quiz, gỡ canvas và callback trở thành vô hiệu.

Không thay đổi số nét, hình học nét, thứ tự nét, logic giản thể/phồn thể, logic chữ astral, CDN fallback, chữ không có dữ liệu, hay logic luyện viết.

## 4. Phát hành

| Trường | Giá trị |
|---|---|
| Commit sửa lỗi | `21d122c05b8db2bf18ceab7422c0e28891bbfc51` |
| Commit message | `fix(menu11): prevent stale writer callbacks on rapid selection` |
| Commit time (UTC) | 2026-12-20T14:55:06Z |
| Push | `git push origin main` → `bed6761..21d122c main -> main` |
| Push time (UTC) | 2026-12-20 ~14:57 (workflow triggered 14:58:21Z) |
| Số file trong commit | 8 file, +1315 / −4 |
| Force push | Không |

Các file trong commit sửa lỗi:

1. `index.html`
2. `qa-tests/menu11-stroke-race.test.cjs`
3. `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/MENU11-RACE-FIX-REPORT.md`
4. `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py`
5. `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-regression-results.json`
6. `QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-test-results.csv`
7. `QA-REPORTS/menu11-race-fix-final-review-2026-12-20/MENU11-RACE-FINAL-CODE-REVIEW.md`
8. `QA-REPORTS/menu11-race-fix-final-review-2026-12-20/menu11-race-final-review-results.json`

## 5. Deployment

| Trường | Giá trị |
|---|---|
| Cơ chế | GitHub Actions + GitHub Pages (`build_type: workflow`) |
| Workflow | `Build and deploy Học Tiếng Trung` (`deploy-pages.yml`) |
| Run number | 1052 |
| Run ID | `50640645435` |
| Run URL | https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/50640645435 |
| Kết quả | `completed` / `success` |
| Run created | 2026-12-20T14:58:21Z |
| Run updated | 2026-12-20T14:59:37Z |
| Deployment ID | `8706422045` |
| Environment | `github-pages` |
| Deployment updated | 2026-12-20T14:59:38Z |

Các workflow khác chạy trên cùng commit `21d122c` đều thành công:

- `Menu 18 HSK 1-9 QA` — run 267, success
- `Menu 3 independent mapping validation` — run 396, success
- `Repository regression tests` — run 904, success

## 6. Production build

`GET https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/build-info.json`:

```json
{
  "git_sha": "21d122c05b8db2bf18ceab7422c0e28891bbfc51",
  "version": "V43.0"
}
```

- Website trả `HTTP 200`, kích thước `1.090.255` byte.
- `index.html` production có SHA-256 `47d7e5860a96c8a260f44f319ba3a06fb17475e1629f0e9429978d93e84623ad`, **trùng khớp byte-for-byte** với `index.html` local đã commit.
- Production `index.html` chứa `let strokeSelectionToken = 0;`, 2 guard model writer, 4 guard quiz writer, và 4 lần chuỗi `V43.0`.
- `document.title` production: `HỌC TIẾNG TRUNG BVT-V43.0`.

Lưu ý: commit báo cáo đóng lỗi này sẽ kích hoạt thêm một deployment GitHub Pages. Khi đó `build-info.json` sẽ phản ánh SHA của commit báo cáo, nhưng `index.html` vẫn giữ nguyên SHA-256 nêu trên và version vẫn là V43.0.

## 7. Kiểm thử tự động

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **498 PASS / 0 FAIL** (495 cũ + 3 test race mới) |
| `node --check` script inline chứa `loadStrokeCharacter` | PASS |
| `git diff --check` | PASS |
| Test mới `qa-tests/menu11-stroke-race.test.cjs` | 3/3 PASS |
| Trước sửa (harness local) | 2/6 kịch bản PASS, 4 FAIL, 8 check FAIL |
| Sau sửa (harness local) | 6/6 kịch bản PASS, 0 FAIL, 73 check PASS |

## 8. Kiểm tra browser trên production

Chạy harness đã kiểm toán trực tiếp trên URL production, với `page.route('**/*.json')` để tạo độ trễ và lỗi xác định, service worker bị chặn:

```bash
python3 QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py \
  --base https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/index.html \
  --out /tmp/menu11-prod.json
```

Kết quả: **6/6 PASS / 0 FAIL**.

| # | Kịch bản production | Kết quả |
|---|---|---|
| 1 | 丁 (4E01) trễ 1600 ms, mở `丁青县`, chọn ngay 縣 | PASS — chữ 縣, writer 縣, `Tổng số nét: 16`, 1 canvas, không mutation số nét cũ |
| 2 | Chuỗi 丁 → 青 → 县 → 縣 → 丁, độ trễ khác nhau | PASS — trạng thái cuối là 丁, số nét 2 |
| 3 | Request 丁 cũ trả 404 sau khi chọn 縣 | PASS — 縣, 16 nét, nút luyện viết/chạy lại vẫn mở |
| 4 | Chuyển nhanh nhiều lần, quay lại chữ đã cache | PASS — 縣, 16 nét, 1 canvas, watcher trỏ đúng writer |
| 5 | Chọn 丒 (không dữ liệu) sau nhiều lần chuyển | PASS — thông báo `Chưa có dữ liệu nét cho chữ này.`, nút luyện viết/chạy lại bị khóa |
| 6 | Số nét 10 chữ: 丁, 青, 县, 縣, 吃, 喫, 鹟, 鶲, 牂, 𠈌 | PASS — 2, 8, 7, 16, 6, 12, 15, 21, 10, 8; writer khớp từng chữ |

### 8.1 Kiểm tra bổ sung (loại trừ false-pass do độ trễ mạng production)

| Kiểm tra | Kết quả |
|---|---|
| A. Chờ dài 8.000 ms sau khi request 丁 trễ 1.600 ms | active 縣, writer 縣, 16 nét, 0 mutation số nét cũ, 1 canvas, 0 page error, 0 unhandled rejection |
| B. Nút Replay trên chữ 丁 đã tải | số nét 2 → 2, writer 丁, 1 canvas, 0 lỗi |
| C. Bắt đầu quiz 丁 rồi chuyển ngay sang 縣 | quiz canvas = 1 trước khi chuyển; sau chuyển: active 縣, writer 縣, 16 nét, 1 canvas, 0 lỗi; quiz cũ bị hủy an toàn |
| D. Giản thể / phồn thể 吃 / 喫 | 吃 = 6 nét, 喫 = 12 nét, writer khớp, 1 canvas mỗi chữ |

## 9. Menu 1.2, Menu 1.3 và các menu khác trên production

| Kiểm tra | Kết quả |
|---|---|
| Menu 1.2 (Từ vựng HSK 3.0) | Panel mở, 7 nút cấp độ, chọn cấp độ trả `300 mục`, danh sách 10 phần tử |
| Menu 1.3 (Ngữ pháp HSK 3.0) | Panel mở, 8 nút cấp độ, không lỗi |
| 10 tab chính (`dict`, `vi-zh`, `zh-vi`, `write`, `radicals`, `library`, `combine`, `pinyin-audio`, `hanzi-memory`, `vocab-training`) | Tất cả panel active đúng, 0 page error, 0 unhandled rejection |
| `window.dictionary` | 122.636 mục, tải thành công |

## 10. Bảo toàn dữ liệu

| Dữ liệu | Local | Production | Kết luận |
|---|---|---|---|
| Từ vựng HSK 3.0 | `total = 11.000`, 11.000 records | `total = 11.000`, nội dung JSON **bằng nhau** | Không đổi |
| Ngữ pháp HSK 3.0 | Placeholder trong repo (CI build) | 593 records, record đầu có `examplesPinyin` | Không đổi |
| Dữ liệu nét viết | 9.796 file, manifest `characterCount = 9.796`, `sha256sum -c SHA256SUMS` OK | manifest `characterCount = 9.796`, **bằng local** | Không đổi |
| Loader `stroke-data-loader.js` | Không nằm trong commit | Không đổi | Không đổi |
| Service Worker / cache | Không nằm trong commit | Không đổi | Không đổi |
| Menu 1.2, 1.3, 17 menu còn lại | Không nằm trong commit | Hoạt động bình thường | Không đổi |
| Phiên bản | V43.0 | V43.0 | Không đổi |

`git show --stat 21d122c` chỉ có 8 file nêu trên; không có file dữ liệu, loader, Service Worker, manifest hay README.

## 11. Đã kiểm tra và chưa kiểm tra

### Đã kiểm tra

- Git state, fast-forward an toàn, push không force.
- Deployment GitHub Pages thành công và đúng SHA.
- Production build SHA và V43.0.
- 6/6 kịch bản race condition trên production với request interception xác định.
- Chờ dài 8 giây để loại trừ false-pass.
- Replay, quiz start + chuyển chữ, giản thể/phồn thể.
- Menu 1.2, Menu 1.3 và 10 tab chính.
- Số lượng và tính toàn vẹn dữ liệu HSK, ngữ pháp, nét viết.

### Chưa kiểm tra được

- Thiết bị thật (iOS Safari, Android Chrome) và thao tác chạm/vẽ thực tế.
- Hoàn thành toàn bộ bài quiz bằng nét vẽ thật trên production (chỉ kiểm tra khởi tạo quiz, chuyển chữ khi quiz đang chạy và trạng thái DOM).
- Các tab cần quyền microphone/camera (voice, OCR, image) chỉ kiểm tra chuyển panel, không kiểm tra chức năng thu âm/nhận ảnh.
- Đường đi có Service Worker đang hoạt động (automation chặn SW để interception xác định); SW và chiến lược cache không bị thay đổi trong commit.
- Thư mục `QA-REPORTS/menu11-independent-audit-2026-12-20/` không tồn tại trong bản checkout; số nét kỳ vọng được đối chiếu với dữ liệu nét hiện hành và báo cáo mở rộng `menu11-stroke-expansion-2026-12-20`.

## 12. Kết luận

- Commit sửa lỗi `21d122c05b8db2bf18ceab7422c0e28891bbfc51` đã có trên `origin/main`.
- GitHub Pages deployment `50640645435` / deployment `8706422045` thành công.
- Production `build-info.json` xác nhận `git_sha = 21d122c...`, `version = V43.0`.
- `index.html` production trùng khớp byte-for-byte với bản đã commit.
- Rapid switching trên production đạt 6/6 kịch bản, 0 FAIL, kể cả trường hợp chờ dài và request cũ 404.
- Không phát hiện lỗi hồi quy thuộc phạm vi.
- Dữ liệu HSK, ngữ pháp, nét viết và các menu ngoài phạm vi không bị thay đổi.

**MENU11-IND-001: CLOSED — VERIFIED IN PRODUCTION.**
