# Nghiệm thu cuối — Sửa Pinyin hình vị cố định Menu 1.3

- Ngày kiểm toán: 2026-12-19
- Repository: `buivanthanh227-png/hoc-tieng-trung-bvt`
- Production: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Kết luận: **COMPLETE — PRODUCTION VERIFIED**

Báo cáo này là báo cáo kế tiếp của đợt nghiệm thu thất bại trước đó:
[FINAL-PRODUCTION-ACCEPTANCE-PR139.md](FINAL-PRODUCTION-ACCEPTANCE-PR139.md). Báo cáo cũ được giữ nguyên, không viết lại; báo cáo này ghi nhận việc khắc phục các lỗi P1 đã nêu.

---

## 1. Kết luận cuối cùng

**COMPLETE — PRODUCTION VERIFIED.**

Các lỗi Pinyin đã xác định trong Menu 1.3 đã được sửa, regression test quét toàn bộ 593 grammar records đã được bổ sung, PR đã merge, GitHub Pages đã deploy thành công và production đã được kiểm tra trực tiếp ở bốn viewport.

---

## 2. Branch, commit và Pull Request

| Hạng mục | Giá trị |
|---|---|
| Branch remediation | `fix/menu13-pinyin-fixed-morphemes` |
| Commit remediation | `bf0c9e25092358402568d76fd1a8b386b1307acf` |
| Commit message | `fix(menu13): correct fixed-morpheme pinyin` |
| Pull Request | [#141](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/141) |
| PR title | `Fix Menu 1.3 fixed-morpheme Pinyin errors` |
| Base trước merge | `520f11f3d84cd7c65c4069db2d1fb9b83b890ac5` |
| PR head | `bf0c9e25092358402568d76fd1a8b386b1307acf` |
| Trạng thái PR | `MERGED` |
| Merge commit | `ab0d705ff2d01fe0bf4a40abe744f561d7cee385` |
| Thời điểm merge | `2026-12-19T13:51:24Z` |
| `main` sau merge | `ab0d705ff2d01fe0bf4a40abe744f561d7cee385` |

PR checks trước merge: **7 successful / 0 failing / 0 pending** — Vercel, Vercel Preview Comments, `hsk-course-tests`, `menu3-semantic-regression`, `service-worker-tests` (push + pull request), `validate-menu3-independent-mapping`.

---

## 3. GitHub Pages deployment

| Hạng mục | Giá trị |
|---|---|
| Deployment ID | `8688132834` |
| Environment | `github-pages` |
| Commit | `ab0d705ff2d01fe0bf4a40abe744f561d7cee385` |
| Trạng thái | `success` |
| Thời điểm success | `2026-12-19T13:52:00Z` |
| Environment URL | https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/ |
| Workflow run | `50495313457` — `Build and deploy Học Tiếng Trung` — success |

Deployment cũ `8687621376` (`520f11f`) đã chuyển sang `inactive` sau deployment mới.

---

## 4. Production build-info và phiên bản

`build-info.json` production:

```json
{"git_sha":"ab0d705ff2d01fe0bf4a40abe744f561d7cee385","version":"V43.0"}
```

- Production title: `HỌC TIẾNG TRUNG BVT-V43.0`.
- **V43.0 không đổi.**
- Production tải đúng:
  - `hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-b`
  - `hsk-grammar-browser.js?v=hsk-grammar-593-20261219-editorial-c`
  - `data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-b`
  - `sw.js?v=bvt-cache-20261219-colors-e`
- Service Worker controller: `sw.js?v=bvt-cache-20261219-colors-e`.
- Cache namespace duy nhất: `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219c`.
- Cache có đúng CSS, JS và dữ liệu grammar mới; không còn namespace cũ.

---

## 5. Pinyin trước/sau theo từng ID

| ID | Vị trí | Trước | Sau |
|---:|---|---|---|
| 474 | example 18 — `第一线` | `dì yí xiàn` | `dì yī xiàn` |
| 474 | example 43 — `统一` | `tǒngyì` | `tǒngyī` |
| 190 | `grammarPinyin` — `一般来说` | `yì bān lái shuō` | `yī bān lái shuō` |
| 190 | example 0 — `一般来说` | `Yìbān lái shuō...` | `Yībān lái shuō...` |
| 190 | example 1 — `一般来说` | `Yìbān lái shuō...` | `Yībān lái shuō...` |
| 262 | example 1 — `一般的城市` | `yìbān` | `yībān` |
| 262 | example 4 — `过年一般要...` | `yìbān` | `yībān` |
| 280 | example 0 — `南方人一般...` | `yìbān` | `yībān` |
| 421 | example 3 — `内容一般` | `yìbān` | `yībān` |
| 474 | example 26 — `一般是按照...` | `yìbān` | `yībān` |

Các trường hợp vốn đã đúng được giữ nguyên:

- ID 462 example 6: `一般见识` — `yī bān jiànshi`.
- ID 476 example 18: `如人间仙境一般` — `yībān`.
- ID 476 example 39: `欣赏风景一般...` — `yībān`.
- ID 474 example 49: `一一列举` — `yī yī lièjǔ`.

Quyết định biên tập chính thức: **`一般 = yībān`**. Giữ nguyên quy ước viết liền/âm tiết hiện có của từng record; đầu câu dùng `Yībān`, giữa câu dùng `yībān`. Không thay đổi câu tiếng Trung, nghĩa tiếng Việt hay nội dung ngữ pháp.

---

## 6. Kết quả quét toàn bộ 593 grammar records

Đã quét toàn bộ `data/menu1-grammar-593-vi.json`:

| Hình vị | Số lần trong examples | Vị trí khác | Kết quả |
|---|---:|---|---|
| `第一` | 12 | — | Tất cả `dì yī`; `第一线` đã sửa |
| `统一` | 1 | — | `tǒngyī`; đã sửa |
| `一般` | 10 | ID 190 `grammar` + `grammarPinyin` | 7 examples sai đã sửa; 3 examples vốn đúng giữ nguyên; `grammarPinyin` đã sửa |
| `同一` | 0 | — | Không có trường hợp trong grammar bank |
| `唯一` | 0 | — | Không có trường hợp trong grammar bank |
| `单一` | 0 | — | Không có trường hợp trong grammar bank |
| `一一` | 1 | — | `yī yī`; vốn đúng, giữ nguyên |

Không còn chuỗi sai `dì yí xiàn`, `tǒngyì`, `Yìbān`, `yìbān` trong các trường Pinyin của grammar bank. Không dùng replace-all mù quáng; mỗi trường hợp được đối chiếu với câu tiếng Trung và vị trí tương ứng.

---

## 7. Regression test mới

File mới: `qa-tests/menu1-grammar-fixed-morpheme-pinyin.test.cjs`.

Test:

1. Đọc trực tiếp `data/menu1-grammar-593-vi.json`.
2. Khẳng định 593 ID duy nhất, đủ 1..593, 2.054 examples.
3. Quét toàn bộ records/examples cho `第一`, `统一`, `一般`, `同一`, `唯一`, `单一`, `一一`.
4. Kiểm tra ID 474 `第一线` = `dì yī xiàn`, `统一` = `tǒngyī`.
5. Kiểm tra mọi `一般` trong ID 190, 262, 280, 421, 474 dùng `yībān`/`yī bān`, không dùng `yìbān`/`yí bān`.
6. Báo lỗi kèm grammar ID, example index, câu tiếng Trung, Pinyin thực tế và Pinyin kỳ vọng.
7. Không hardcode kết quả PASS.

Đã chạy test trên dữ liệu trước sửa: **fail 2 test** (`ID 190 grammarPinyin`, và test tổng hợp), chứng minh test thực sự bắt lỗi. Log `regression-red.log` (đã được dọn khỏi repository ngày 2027-01-02).

Sau sửa: **3/3 test PASS**.

---

## 8. Kiểm thử và validator

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **395 pass / 0 fail / 0 skip** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **12/12 OK** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **PASS**; 2 warning metadata bài 31 (`派别`, `格格不入`) — warning cũ, không phải lỗi mới |
| `node --check hsk-grammar-browser.js` | PASS |
| `node --check sw.js` | PASS |
| `node --check` test mới | PASS |
| `git diff --check` | PASS |
| Local Playwright Menu 1.3 | PASS; `dì yī xiàn`, `tǒngyī`, `yībān`; không có lỗi console |
| PR CI | 7/7 checks success |
| GitHub Pages deployment | success |

Không có test bị skip/cancel ngoài dự kiến. Không sửa hoặc vô hiệu hóa test cũ.

---

## 9. Số lượng grammar IDs/examples trước và sau

| Hạng mục | Trước | Sau |
|---|---:|---:|
| Grammar records | 593 | 593 |
| Unique IDs | 593 | 593 |
| Examples | 2.054 | 2.054 |
| `completedItems` metadata | 592 | 592 |
| `completedExamples` metadata | 2.051 | 2.051 |
| HSK lessons | 135 | 135 |
| Vocabulary slots | 11.000 | 11.000 |
| HSK 7–9 word slots | 5.600 | 5.600 |
| HSK 7–9 grammar IDs | 134 | 134 |

Chỉ 10 trường Pinyin thay đổi; không thay đổi câu tiếng Trung, nghĩa tiếng Việt, HSK level, metadata, thứ tự hiển thị, ID hoặc cấu trúc dữ liệu.

---

## 10. SHA-256 dữ liệu

### 10.1. CTI gốc

| File | Trước | Sau |
|---|---|---|
| `data/hsk-3.0-cti-2026-12-05.json` | `6b47f5c299ed5212057caff341ac307902f993d95f0cc832d31fc7e01074102b` | **Không đổi** — cùng SHA |
| `data/hsk-grammar-3.0-cti-2026-12-10.json` | `29e258fa25caa8284926ff77d2ebfa276cd10dedea1b2580c1dbffde5b13cff5` | **Không đổi** — placeholder 24 byte có chủ đích; deploy rebuild thành 593 bản ghi |

Production CTI generated: 994.569 byte, SHA-256 `2ab97a4b9cb57fcad929f13c02c4d52703f4f92916c970fc9fea2fd1e768fd61`.

### 10.2. Dữ liệu được bảo vệ

| File | SHA-256 | Thay đổi |
|---|---|---|
| `data/menu1-grammar-593-vi.json` | `a41626e1ca4c0edece12a951ac6c558ffc6f8a0c0d0e4493883c1b1366585a1b` | Có — chỉ 10 trường Pinyin |
| `data/hsk1-course-lessons.json` | `4c27f7fb3503d73c4d41c9e454b5b595087cdb0257c227fcfc5faf77bf2546de` | Không |
| `data/hsk2-course-lessons.json` | `8bbbdc905b1685cf6727a6c0260b23583209c73fc17c2ae3c2289d9bcd9672e5` | Không |
| `data/hsk3-course-lessons.json` | `c45409bd9b661ca31a77b6c21b38c3337bc26d7511c3712afb7d2d164a06d2ee` | Không |
| `data/hsk4-course-lessons.json` | `6f52bd027d0f6c4b465b6d4b1ef96ff8216899d992079462b3f7b55b93cd380e` | Không |
| `data/hsk5-course-lessons.json` | `84cb0eb21160d10767be1644c7cbb69d7ff6788c70e9a8dd665cb7f7055fa15c` | Không |
| `data/hsk6-course-lessons.json` | `18f564c1a5db1fd28098bec0972041843adeb79adb66f0f1d6f30b80eeb9c3fe` | Không |
| `data/hsk7-9-course-lessons.json` | `a564713e7496a01141796a7bafe869b3f8a79d44b5a36eab570fbe7d28dc37c6` | Không |

Không có file CTI gốc nào nằm trong diff remediation.

---

## 11. Playwright production — bốn viewport

Thời điểm chạy: `2026-12-19T13:54:37.619Z`. Production thật, Chromium headless.

| Viewport | Build | Trang | Nút cấp | Tràn ngang | ID 474 `第一线` | ID 474 `统一` | `一般` đúng | `一般` sai | Console/page/network |
|---|---|---|---:|---|---|---|---|---|---|
| 390×844 | `ab0d705` / V43.0 | 1/60 | 8 | 0 | Có | Có | Có | Không | 0 / 0 / 0 |
| 768×1024 | `ab0d705` / V43.0 | 1/60 | 8 | 0 | Có | Có | Có | Không | 0 / 0 / 0 |
| 1366×768 | `ab0d705` / V43.0 | 1/60 | 8 | 0 | Có | Có | Có | Không | 0 / 0 / 0 |
| 1920×1080 | `ab0d705` / V43.0 | 1/60 | 8 | 0 | Có | Có | Có | Không | 0 / 0 / 0 |

Kiểm tra thêm:

- IDs 190, 262, 280, 421, 474: mọi `一般` hiển thị `yī bān`/`yībān`; không có `Yìbān`/`yìbān`.
- ID 474 hiển thị `dì yī xiàn`, `tǒngyī`, `yībān`.
- Phân trang: `Trang 1/60` → `Trang 2/60` → `Trang 1/60`.
- Tìm kiếm, xóa tìm kiếm, mở card và quay lại danh sách hoạt động.
- Không có console error, uncaught page error, failed request hoặc HTTP ≥ 400.
- `scrollWidth === innerWidth` ở cả bốn viewport.

### 11.1. Service Worker production

Đã reload production sau khi SW ready:

- Controller: `sw.js?v=bvt-cache-20261219-colors-e`.
- Cache keys: chỉ `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219c`.
- Cache entries có:
  - `hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-b`
  - `hsk-grammar-browser.js?v=hsk-grammar-593-20261219-editorial-c`
  - `data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-b`
- Không còn namespace/revision cũ.

---

## 12. Ảnh chụp và bằng chứng

Thư mục `QA-REPORTS/evidence-pinyin-remediation/` đã được dọn khỏi repository ngày 2027-01-02. Danh sách ảnh đã chụp:

- `mobile-390x844-menu13-tongyi.png`
- `mobile-390x844-menu13-yiban.png`
- `tablet-768x1024-menu13-tongyi.png`
- `tablet-768x1024-menu13-yiban.png`
- `laptop-1366x768-menu13-tongyi.png`
- `laptop-1366x768-menu13-yiban.png`
- `desktop-1920x1080-menu13-tongyi.png`
- `desktop-1920x1080-menu13-yiban.png`
- `production-acceptance.json` — toàn bộ kết quả Playwright 4 viewport
- `production-sw-cache.json` — cache production sau reload
- `node-tests-final.log`, `py-tests-final.log`, `hsk-validator-final.log`
- `regression-red.log` — test mới fail trên dữ liệu trước sửa
- `before-hashes.json`, `after-hashes.json`

---

## 13. Warning còn lại

- `validate_hsk7_9_lessons.py`: 2 warning metadata bài 31 (`派别`, `格格不入` ngoài phạm vi HSK 7). Đây là warning cũ, không liên quan Pinyin Menu 1.3 và không phải lỗi mới.
- `data/hsk-grammar-3.0-cti-2026-12-10.json` trong repo vẫn là placeholder 24 byte có chủ đích; deploy rebuild thành 593 bản ghi. Không sửa CTI gốc.
- GitHub Actions có annotation Node.js 20 deprecated trên các action; không ảnh hưởng kết quả test/deploy.

---

## 14. Vấn đề chưa thể xác minh

- Chưa có người bản ngữ/giáo viên xác minh toàn bộ 593 cấu trúc và 2.054 ví dụ; đợt này chỉ xác minh Pinyin hình vị cố định và chạy test toàn bộ.
- Chưa nghe/đánh giá chất lượng audio thực tế.
- Quyết định `一般 = yībān` là quyết định biên tập của ứng dụng trong nhiệm vụ này; CTI snapshot vẫn ghi `yìbān` và CVDICT ghi `yī bān`. Không sửa CTI gốc.
- Không gửi prompt thật tới mô hình AI production; chỉ kiểm tra UI/wiring.

---

## 15. Ghi chú về PR tài liệu

Báo cáo này và evidence được commit trong PR tài liệu riêng [#142](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/142) (docs-only). PR đó không thay đổi ứng dụng, dữ liệu, schema, workflow hay V43.0. Nếu PR tài liệu được merge sau thời điểm nghiệm thu ứng dụng, `main` có thể có thêm commit tài liệu; application code và dữ liệu vẫn là commit `ab0d705`. Mọi số liệu production trong báo cáo này được đo tại thời điểm nghiệm thu ứng dụng.

Tại thời điểm lập báo cáo, Vercel báo giới hạn tần suất triển khai 24 giờ cho PR tài liệu. Đây là giới hạn dịch vụ ngoài, không phải lỗi ứng dụng, dữ liệu hay Pinyin; PR tài liệu có thể được merge sau khi giới hạn hết hạn mà không ảnh hưởng production.

## 16. Kết luận

Tất cả tiêu chí nghiệm thu đã đạt:

- PR #141 đã merge vào `main`.
- `main` chứa merge commit `ab0d705`.
- GitHub Pages deployment `8688132834` success từ đúng commit.
- `build-info.json` production phản ánh `ab0d705` và V43.0.
- Production tải dữ liệu mới; ID 474 đúng `dì yī xiàn`, `tǒngyī`; các trường hợp `一般` thuộc ID 190, 262, 280, 421, 474 đúng `yībān`.
- Regression test quét đủ 593 records và PASS.
- Toàn bộ test/validator PASS; không còn lỗi P1 đã xác minh.
- Không có hồi quy chức năng Menu 1.3.
- CTI gốc, dữ liệu từ vựng, 135 bài học và V43.0 không bị thay đổi.

**COMPLETE — PRODUCTION VERIFIED.**
