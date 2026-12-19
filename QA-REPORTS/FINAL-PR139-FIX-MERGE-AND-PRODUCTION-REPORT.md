# Báo cáo bàn giao — Khắc phục review PR #139, merge main và triển khai production

- Ngày: 2026-12-19
- Repository: `buivanthanh227-png/hoc-tieng-trung-bvt`
- Nhánh làm việc: `audit/menu18-hsk1-9-language-editorial`
- Pull Request: [#139](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/139)
- Base trước merge: `origin/main` @ `39eb4747bd51b1ca4e39f14e2c6036c8b49b35d1`
- Head cuối của PR: `98c1d417d088978f5ba2a08a12cd23968687ea33`
- Merge commit trên `main`: `8c1fa0dbceb88cd7ce9409f06bf59cc616892159`
- Trạng thái PR: **MERGED**
- Phiên bản ứng dụng: **V43.0** (không đổi)
- Production: **đã triển khai** tại https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/

## 1. Kết quả review và phạm vi khắc phục

Review `FINAL-REVIEW-PR139.md` kết luận **REQUEST CHANGES** với 3 lỗi P1, 3 lỗi P2 và 1 lỗi P3. Đợt cuối bổ sung thêm F-08 (cache Menu 1.3) và hoàn tất các mục có thể xác minh:

| Mã | Mức | Nội dung | Trạng thái |
|---|---|---|---|
| F-01 | P1 | `build_pinyin()` áp biến điệu `一` cho hình vị cố định | Đã sửa, có test |
| F-02 | P1 | `地` trạng ngữ bị đọc `dì` | Đã có quy tắc và test khóa |
| F-03 | P1 | Test khóa Pinyin sai | Đã sửa kỳ vọng và thêm test |
| F-04 | P2 | Pinyin `一` sai ở HSK 2/4/5/7–9 và grammar bank | Đã sửa toàn bộ trường Pinyin liên quan |
| F-05 | P2 | Template giải thích HSK 5 còn chung | Chấp nhận có kiểm soát; nội dung đúng, không thay khi chưa có căn cứ native |
| F-06 | P2 | `keyWords` bài 31 có `派别`, `格格不入` ngoài phạm vi | Đã xác minh chỉ là metadata, không hiển thị |
| F-07 | P3 | Chưa xác minh native/audio | Giữ là giới hạn, không tuyên bố đã hoàn tất |
| F-08 | P1 | Menu 1.3 tải JS/CSS bằng query cũ, PWA có thể giữ bản cũ | Đã bump revision và cache namespace, có test chặn hồi quy |

## 2. Thay đổi chính

### 2.1. Quy ước `一`

- `一` là số từ/định lượng từ: `yí` trước thanh 4, `yì` trước thanh 1/2/3.
- `一` trong hình vị cố định: giữ `yī` — `第一`, `同一`, `统一`, `唯一`, `单一`, `一般`, `一一`, `逐一`, `不一`, `划一`, `纯一`, `归一`, `合一`, `均一`, `专一`.
- Không đổi các từ không phải `一`: `医生 yīshēng`, `衣服 yīfu`, `依赖 yīlài`, `医疗 yīliáo`, `依据 yījù`, `一线 yīxiàn`, `统一 tǒngyī`, `单一 dānyī`, `不一致 bù yīzhì`.
- Bổ sung kiểm tra ranh giới từ để không áp nhầm `yī` của `同一`/`统一`/`单一` sang `一` số từ: `合同一经` → `hé tong yì jīng`, `系统一改` → `xì tǒng yì gǎi`, `共同一致` → `gòng tóng yí zhì`, `传统一脉` → `chuán tǒng yí mài`, `菜单一张` → `cài dān yì zhāng`, `简单一点` → `jiǎn dān yì diǎn`.

### 2.2. Số liệu thay đổi

| File | Trường Pinyin | Token Pinyin thay đổi |
|---|---:|---:|
| `data/hsk2-course-lessons.json` | 32 | 38 |
| `data/hsk4-course-lessons.json` | 35 | 39 |
| `data/hsk5-course-lessons.json` | 15 | 15 |
| `data/hsk7-9-course-lessons.json` | 75 | 106 |
| `data/menu1-grammar-593-vi.json` | 24 | 25 |
| **Tổng** | **181** | **223** |

Token-level diff xác nhận HSK 1–6 chỉ thay đổi âm tiết `一`; HSK 7–9 chỉ thay đổi trường Pinyin, không đổi chữ Hán, ID, nghĩa, số lượng bài hoặc số lượng từ vựng. Năm trường HSK 7–9 được sửa thêm ở đợt cuối: `合同一经`, `系统一改`, `一步跨进`, `一蹴而就`, `一截木头`.

### 2.3. Cache Menu 1.3

- `hsk-grammar-browser.js`: `hsk-grammar-593-20261219-editorial-b`.
- `hsk-grammar-browser.css`: `hsk-grammar-3.0-20261219-editorial-b`.
- `CACHE_NAME`: `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b`.
- Dữ liệu ngữ pháp: `data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-a`.
- Đã cập nhật `index.html`, `sw.js`, test cache và thêm test khẳng định query/cache namespace cũ không quay lại.

### 2.4. Kiểm thử hồi quy mới

- `scripts/test_build_pinyin.py`: thêm kiểm tra `一` số từ, hình vị cố định và ranh giới từ.
- `qa-tests/menu18-language-editorial-audit.test.cjs`: sửa kỳ vọng sai, thêm HSK 2/4/5, HSK 7–9, grammar bank và cross-word `一`.
- `qa-tests/hsk-grammar-browser.test.cjs`: khóa revision mới, chặn revision/cache cũ.

## 3. Kết quả kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **392 pass / 0 fail** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **12/12 PASS** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **PASS** (2 warning metadata bài 31) |
| JSON parse `data/*.json` + `content/hsk7-9/**/*.json` | **65 file PASS**; 1 placeholder có chủ đích `data/hsk-grammar-3.0-cti-2026-12-10.json` được workflow deploy rebuild |
| `node --check menu18-hsk-course.js` | PASS |
| `node --check hsk-grammar-browser.js` | PASS |
| `node --check hsk-dictionary.js` | PASS |
| `node --check sw.js` | PASS |
| `git diff --check` | PASS |
| Playwright local 4 viewport | PASS; overflow = 0; 0 console/page error |
| Playwright production 4 viewport | PASS; overflow = 0; 0 console/page error |
| Mở bài đầu tiên ở cả 9 cấp HSK trên production | PASS; 15 bài/cấp; từ vựng, quiz, nghe, hội thoại hiển thị |
| Menu 1.3 production | 10 mục/trang; tải đúng JS/CSS/data revision mới |
| Cache production | Chỉ namespace `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b`; không tải query cũ |

### 3.1. GitHub Actions trên PR #139

- `Menu 18 HSK 1-9 QA` — run `50491539033`, success.
- `Menu 3 semantic composition regression` — run `50491539034`, success.
- `Menu 3 independent mapping validation` — run `50491539040`, success.
- `Repository regression tests` — run `50491539075`, success.
- `Vercel` preview — success.
- `Vercel Preview Comments` — success.

### 3.2. GitHub Actions trên `main` sau merge

- `Build and deploy Học Tiếng Trung` — run `50491603991`, success.
- `Menu 18 HSK 1-9 QA` — run `50491604046`, success.
- `Repository regression tests` — run `50491603962`, success.
- `Menu 3 independent mapping validation` — run `50491603961`, success.

## 4. Merge `main`

- Đã `git fetch origin main`; `origin/main` vẫn ở `39eb4747bd51b1ca4e39f14e2c6036c8b49b35d1` trước merge.
- `git merge --no-edit origin/main` trả **Already up to date**; không tạo merge commit giả.
- PR #139 được merge bằng GitHub async merge API, merge method `merge`, head `98c1d417d088978f5ba2a08a12cd23968687ea33`.
- Merge commit trên `main`: `8c1fa0dbceb88cd7ce9409f06bf59cc616892159`.

## 5. Trạng thái production

- `build-info.json`: `{"git_sha":"8c1fa0dbceb88cd7ce9409f06bf59cc616892159","version":"V43.0"}`.
- `index.html` production tải `hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-b` và `hsk-grammar-browser.js?v=hsk-grammar-593-20261219-editorial-b`.
- `sw.js` production có `CACHE_NAME = 'hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b'`.
- `hsk-grammar-browser.js` production trỏ `DATA_URL = './data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-a'`; dữ liệu trả HTTP 200.
- Playwright production xác nhận cache chỉ còn namespace mới, không tải `hsk-grammar-593-20261211l`.

### 5.1. Hành vi đã kiểm tra trên production

- Menu 18: 9 lựa chọn cấp; 15 bài mỗi cấp; mở bài, bài trước/bài sau, quay lại danh sách bài và danh sách cấp.
- HSK 1 bài 1: 12 thẻ từ, 30 nút loa, 18 nút luyện viết, 12 nút Hỏi AI, 6 khối câu hỏi, 3 đáp án nghe, 9 khối hội thoại, 17 nút điều hướng phần.
- Quiz và bài nghe: bấm đáp án có phản hồi `right`/`wrong`.
- Luyện viết: nút từ mở modal nét chữ; nút "Mở Menu 7" chuyển đúng sang Menu 7.
- Menu 1.2: chọn HSK 1 và hiển thị danh sách từ.
- Menu 1.3: 10 mục/trang, dữ liệu mới, không tràn ngang.
- Responsive 390×844, 768×1024, 1366×768, 1920×1080: không tràn ngang, không lỗi console/page error.
- "Hỏi AI": widget mở ở kiểm tra local; không gửi câu hỏi và không gọi mô hình AI production trong đợt này, nên không tuyên bố đã kiểm chứng câu trả lời AI.

## 6. Rủi ro và backlog còn lại

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Native review toàn bộ nội dung | Chưa thực hiện | Không tuyên bố đã được người bản ngữ phê duyệt |
| Audio thực tế | Chưa nghe/đánh giá | Không tuyên bố chất lượng âm thanh đạt chuẩn |
| Viết hoa Pinyin sau dấu câu | Backlog P3 | Cần quy tắc biên tập thống nhất |
| `还是 háishì`, `多少 duōshǎo`, `值得 zhíde` | Backlog P3 | Cách đọc kỹ lưỡng; cần quyết định native |
| Tên miền từ chuyên đề HSK 7–9 | Backlog P3 | Khác nhãn trình bày, không ảnh hưởng nghĩa |
| Template giải thích HSK 5 | Chấp nhận có kiểm soát | Nội dung đúng, có hướng dẫn tiếng Việt |
| Ask AI production | Chưa gửi thử | Không gọi mô hình AI production; chỉ xác nhận nút/widget tồn tại |

## 7. File thay đổi trong đợt cuối

- `scripts/build_hsk7_9_course.py` — quy tắc `一` cố định, chặn nhầm ranh giới từ.
- `scripts/test_build_pinyin.py` — test `一` số từ/hình vị cố định/ranh giới từ.
- `qa-tests/menu18-language-editorial-audit.test.cjs` — test cross-word `一` và grammar bank.
- `qa-tests/hsk-grammar-browser.test.cjs`, `qa-tests/sw.test.cjs`, `qa-tests/hsk-dictionary.test.cjs`, các test course — khóa revision/cache mới.
- `data/hsk7-9-course-lessons.json` — 5 trường Pinyin sửa thêm.
- `index.html`, `sw.js`, `hsk-grammar-browser.js`, `hsk-grammar-browser.css` — cache revision Menu 1.3.
- `QA-REPORTS/MENU18-HSK1-9-LANGUAGE-EDITORIAL-AUDIT.md` — cập nhật số liệu, F-08 và kiểm thử.
- `README.md` — ghi nhận đợt kiểm toán và cache revision.
- `QA-REPORTS/FINAL-PR139-FIX-MERGE-AND-PRODUCTION-REPORT.md` — báo cáo này.

## 8. Kết luận

Các lỗi P1/P2/P3 đã xác minh trong review PR #139 đã được xử lý hoặc phân loại rõ. Pinyin `一` được khóa bằng test cho cả hình vị cố định và ranh giới từ; cache Menu 1.3 đã được bump và kiểm tra trên production. PR #139 đã merge vào `main` tại `8c1fa0d`, GitHub Pages đã triển khai đúng commit, và Playwright xác nhận Menu 18 HSK 1–9 cùng Menu 1.2/1.3 hoạt động trên 4 kích thước màn hình.

Không có thay đổi dữ liệu CTI gốc, ID, số lượng bài/từ vựng hoặc V43.0. Các giới hạn native/audio và backlog P3 vẫn được ghi nhận; báo cáo không tuyên bố các mục đó đã hoàn tất.
