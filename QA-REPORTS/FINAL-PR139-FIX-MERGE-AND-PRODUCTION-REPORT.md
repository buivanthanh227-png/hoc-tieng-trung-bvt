# Báo cáo bàn giao — Khắc phục review PR #139, merge main và xác minh

- Ngày: 2026-12-19
- Repository: `buivanthanh227-png/hoc-tieng-trung-bvt`
- Nhánh: `audit/menu18-hsk1-9-language-editorial`
- Pull Request: [#139](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/139)
- Base: `origin/main` @ `39eb4747bd51b1ca4e39f14e2c6036c8b49b35d1`
- Review head trước khắc phục: `8221cc881db4af3cf7c16d0bef1cc0c8f761ae59`
- Commit mã nguồn + kiểm thử: `6376973939aab0296c353e2fb693bc2ddbf94987`
- Trạng thái PR: **OPEN**, mergeable, không phải draft
- Phiên bản ứng dụng: **V43.0** (không đổi)
- Production: **không triển khai trong đợt này**

## 1. Kết quả review và phạm vi khắc phục

Review `FINAL-REVIEW-PR139.md` kết luận **REQUEST CHANGES** với 3 lỗi P1, 3 lỗi P2 và 1 lỗi P3. Đợt này xử lý:

| Mã | Mức | Nội dung | Trạng thái |
|---|---|---|---|
| F-01 | P1 | `build_pinyin()` áp biến điệu `一` cho hình vị cố định | Đã sửa |
| F-02 | P1 | `地` trạng ngữ bị đọc `dì` | Đã có quy tắc và test khóa |
| F-03 | P1 | Test khóa Pinyin sai | Đã sửa kỳ vọng và thêm test |
| F-04 | P2 | Pinyin `一` sai ở HSK 2/4/5/6/7–9 và grammar bank | Đã sửa toàn bộ trường Pinyin liên quan |
| F-05 | P2 | Template giải thích HSK 5 còn chung | Chấp nhận có kiểm soát; nội dung đúng, không thay khi chưa có căn cứ native |
| F-06 | P2 | `keyWords` bài 31 có `派别`, `格格不入` ngoài phạm vi | Đã xác minh chỉ là metadata, không hiển thị |
| F-07 | P3 | Chưa xác minh native/audio | Giữ là giới hạn, không tuyên bố đã hoàn tất |

## 2. Thay đổi chính

### 2.1. Quy ước `一`

- `一` là số từ/định lượng từ: `yí` trước thanh 4, `yì` trước thanh 1/2/3.
- `一` trong hình vị cố định: giữ `yī` — `第一`, `同一`, `统一`, `唯一`, `单一`, `一般`, `一一`, `逐一`, `不一`, `划一`, `纯一`, `归一`, `合一`, `均一`, `专一`.
- Không đổi các từ không phải `一`: `医生 yīshēng`, `衣服 yīfu`, `依赖 yīlài`, `医疗 yīliáo`, `依据 yījù`, `一线 yīxiàn`, `统一 tǒngyī`, `单一 dānyī`, `不一致 bù yīzhì`.

### 2.2. Số liệu thay đổi

| File | Trường Pinyin | Âm tiết `一` |
|---|---:|---:|
| `data/hsk2-course-lessons.json` | 32 | 38 |
| `data/hsk4-course-lessons.json` | 35 | 39 |
| `data/hsk5-course-lessons.json` | 15 | 15 |
| `data/hsk7-9-course-lessons.json` | 74 | 104 |
| `data/menu1-grammar-593-vi.json` | 24 | 25 |
| **Tổng** | **180** | **221** |

Token-level diff xác nhận HSK 1–6 chỉ thay đổi âm tiết `一`; HSK 7–9 chỉ thay `yí/yì → yī`; không đổi chữ Hán, ID, nghĩa, số lượng bài hoặc số lượng từ vựng.

### 2.3. Kiểm thử hồi quy mới

- `scripts/test_build_pinyin.py`: thêm `test_numeral_yi_takes_tone_sandhi`, `test_fixed_yi_words_keep_first_tone`, `test_fixed_yi_guard_does_not_break_sandhi_compounds`.
- `qa-tests/menu18-language-editorial-audit.test.cjs`: sửa kỳ vọng sai `yí yì de` → `yì xīn yí yì de`, `yì zhuàng` → `yí zhuàng`, `yī zōng` → `yì zōng`; thêm test HSK 2/4/5, HSK 7–9 và grammar bank.

## 3. Kết quả kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **390 pass / 0 fail** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **11/11 PASS** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **PASS** (2 warning metadata bài 31) |
| JSON parse toàn bộ file đã sửa | PASS |
| `node --check menu18-hsk-course.js` | PASS |
| `node --check hsk-grammar-browser.js` | PASS |
| `git diff --check` | PASS |
| GitHub Actions PR #139 | **6/6 success** |

GitHub Actions run:

- `Menu 18 HSK 1-9 QA` — run `50489669018`, success.
- `Repository regression tests` — run `50489669080`, success.
- `Menu 3 semantic composition regression` — run `50489669046`, success.
- `Menu 3 independent mapping validation` — run `50489669041`, success.
- `Vercel` preview — success.
- `Vercel Preview Comments` — success.

## 4. Merge `main`

- Đã `git fetch origin main`.
- `origin/main` vẫn ở `39eb4747bd51b1ca4e39f14e2c6036c8b49b35d1`, là merge-base của nhánh.
- `git merge --no-edit origin/main` trả **Already up to date**; không tạo merge commit giả và không ghi đè thay đổi mới của main.
- PR #139 đang **MERGEABLE** với base `39eb474`.

## 5. Trạng thái production

- Không merge PR, không deploy production, không thay đổi GitHub Pages.
- Vercel chỉ tạo preview deployment cho PR; không phải production.
- Không tuyên bố production đã nhận thay đổi. Muốn deploy phải merge PR #139 và xác minh commit GitHub Pages riêng.

## 6. Rủi ro và backlog còn lại

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Native review toàn bộ nội dung | Chưa thực hiện | Không tuyên bố đã được người bản ngữ phê duyệt |
| Audio thực tế | Chưa nghe/đánh giá | Không tuyên bố chất lượng âm thanh đạt chuẩn |
| Viết hoa Pinyin sau dấu câu | Backlog P3 | Cần quy tắc biên tập thống nhất |
| `还是 háishì`, `多少 duōshǎo`, `值得 zhíde` | Backlog P3 | Cách đọc kỹ lưỡng; cần quyết định native |
| Tên miền từ chuyên đề HSK 7–9 | Backlog P3 | Khác nhãn trình bày, không ảnh hưởng nghĩa |
| Template giải thích HSK 5 | Chấp nhận có kiểm soát | Nội dung đúng, có hướng dẫn tiếng Việt |

## 7. Kết luận

Các lỗi P1 đã xác minh đã được sửa và khóa bằng test. Lỗi P2 cùng loại đã được xử lý trên toàn bộ trường Pinyin của HSK 1–6 và dữ liệu HSK 7–9, gồm cả ngân hàng ngữ pháp dùng chung. Không có thay đổi dữ liệu CTI gốc, ID, số lượng bài/từ vựng hoặc V43.0. PR #139 đã cập nhật, CI xanh và sẵn sàng cho chủ repository review/merge; production chưa được triển khai.
