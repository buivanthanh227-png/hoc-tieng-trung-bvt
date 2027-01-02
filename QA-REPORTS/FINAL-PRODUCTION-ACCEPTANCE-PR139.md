# Nghiệm thu production cuối — PR #139 / Menu 18 HSK 1–9

- Ngày kiểm toán: 2026-12-19
- Repository: `buivanthanh227-png/hoc-tieng-trung-bvt`
- Production: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Pull Request: [#139](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/139)
- Trạng thái cuối cùng: **NOT COMPLETE — PRODUCTION FAILURE**
- Lý do: deployment, cache và chức năng đều đạt; nhưng production còn **10 chuỗi Pinyin sai theo chính sách** trong ngân hàng ngữ pháp Menu 1.3, đã xác minh trên dữ liệu production và trên giao diện production. Trong đó **2 lỗi P1 chắc chắn** (`统一`, `第一线`) và **8 chuỗi `一般` là P1/P2** do xung đột nguồn CTI/CVDICT. Theo định nghĩa nghiệm thu, còn P1 thì chưa thể `COMPLETE`.
- Đợt này **không sửa code, không sửa dữ liệu, không commit, không push**. Báo cáo và ảnh chụp chỉ là bằng chứng kiểm toán.

---

## A. GitHub, merge và triển khai

### A.1. PR #139

| Hạng mục | Giá trị |
|---|---|
| Trạng thái | `MERGED` |
| Base trước merge | `39eb4747bd51b1ca4e39f14e2c6036c8b49b35d1` |
| Head cuối | `98c1d417d088978f5ba2a08a12cd23968687ea33` |
| Merge commit | `8c1fa0dbceb88cd7ce9409f06bf59cc616892159` |
| Thời điểm merge | `2026-12-19T13:12:29Z` |
| File thay đổi | 45 |
| Thêm / xóa | +1733 / −836 |

### A.2. PR #140 (chỉ tài liệu)

| Hạng mục | Giá trị |
|---|---|
| Trạng thái | `MERGED` |
| Head | `fc2faa14db5f326a018c30fa3f5efebed0161839` |
| Merge commit / main | `520f11f3d84cd7c65c4069db2d1fb9b83b890ac5` |
| Thời điểm merge | `2026-12-19T13:16:48Z` |
| File thay đổi | 3 |
| Thêm / xóa | +101 / −45 |
| Nội dung | `README.md`, `QA-REPORTS/FINAL-PR139-FIX-MERGE-AND-PRODUCTION-REPORT.md`, `QA-REPORTS/MENU18-HSK1-9-LANGUAGE-EDITORIAL-AUDIT.md` |

### A.3. `main` và phạm vi thay đổi sau merge

- `main` / `origin/main`: `520f11f3d84cd7c65c4069db2d1fb9b83b890ac5`.
- `8c1fa0d..520f11f` chỉ thay đổi 3 file tài liệu nêu trên; **không có diff file ứng dụng**.
- Không có thay đổi `.github/`, hosting config, `CNAME`, manifest hay workflow trong khoảng PR #139.
- Không phát hiện commit nào sau merge đảo ngược các sửa lỗi của PR #139.

### A.4. GitHub Pages deployment

| Deployment | Commit | Trạng thái | Thời điểm |
|---|---|---|---|
| `8687621376` | `520f11f3d84cd7c65c4069db2d1fb9b83b890ac5` | success | cập nhật `2026-12-19T13:17:27Z` |
| `8687569452` | `8c1fa0dbceb88cd7ce9409f06bf59cc616892159` | success | `2026-12-19T13:13:20Z`; sau đó inactive khi deployment mới hơn thay thế |

- Deployment mới nhất: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/deployments/8687621376
- Workflow deploy tài liệu: run `50492011023` — success.
- Workflow deploy code PR #139: run `50491603991` — success.
- Các run `main` liên quan: `50491603962` (Repository regression tests), `50491604046` (Menu 18 HSK 1-9 QA), `50491603961` (Menu 3 independent mapping), `50491603991` (Build and deploy) — đều success.
- PR #139 checks: Vercel, Vercel Preview Comments, hsk-course-tests, menu3-semantic-regression, service-worker-tests, validate-menu3-independent-mapping — đều pass.

### A.5. Phiên bản

- `build-info.json` production: `{"git_sha":"520f11f3d84cd7c65c4069db2d1fb9b83b890ac5","version":"V43.0"}`.
- Tiêu đề trang production: `HỌC TIẾNG TRUNG BVT-V43.0`.
- `V43.0` không đổi. Menu 18 không có phiên bản riêng.

---

## B. Production, dữ liệu và cache

### B.1. HTTP và tài nguyên

| Tài nguyên | HTTP | Kích thước | Ghi chú |
|---|---:|---:|---|
| `/index.html` | 200 | 1.083.990 | `text/html`; `last-modified: 2026-12-19T13:17:20Z` |
| `/build-info.json` | 200 | 73 | SHA `520f11f...`, V43.0 |
| `hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-b` | 200 | 12.408 | revision mới |
| `hsk-grammar-browser.js?v=hsk-grammar-593-20261219-editorial-b` | 200 | 24.932 | revision mới |
| `data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-a` | 200 | 1.067.144 | dữ liệu ngữ pháp mới |
| `sw.js` | 200 | 5.081 | `application/javascript` |

- `index.html` production tham chiếu đúng CSS/JS revision `...-editorial-b` và dữ liệu `...-editorial-a`.
- Không còn tham chiếu `hsk-grammar-593-20261211l`.
- Không có redirect; không có 404/500 trong các tài nguyên đã kiểm tra.

### B.2. Service Worker và cache

- Controller: `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/sw.js?v=bvt-cache-20261219-colors-d`.
- Cache namespace duy nhất: `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b`.
- Không còn namespace cũ `...20261219a`.
- Cache có 26 entry; trong đó có đúng:
  - `hsk-grammar-browser.css?v=hsk-grammar-3.0-20261219-editorial-b`
  - `hsk-grammar-browser.js?v=hsk-grammar-593-20261219-editorial-b`
  - `data/menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-a`
- Playwright ghi nhận các request thực tế dùng đúng revision mới, không dùng revision cũ.

### B.3. Bảo toàn dữ liệu và ID

| Hạng mục | Kết quả |
|---|---|
| `data/hsk-3.0-cti-2026-12-05.json` | 11.000 bản ghi; SHA-256 production `6b47f5c299ed5212057caff341ac307902f993d95f0cc832d31fc7e01074102b`; giống `origin/main` |
| `data/menu1-grammar-593-vi.json` | 593 bản ghi; 2.054 ví dụ; SHA-256 production `9518c92342e7ca3837780e40057684fc6e66da4c3dfab203fce85c222890ea68`; giống `origin/main` |
| ID ngữ pháp Menu 1.3 | 593 ID trước và sau giống nhau |
| HSK 7–9 | 45 bài; 5.600 từ; 134 ID ngữ pháp; ID từ vựng và ID ngữ pháp giống base |
| HSK 1 | 15 bài; 300 từ; 47 ngữ pháp |
| HSK 2 | 15 bài; 200 từ; 45 ngữ pháp |
| HSK 3 | 15 bài; 500 từ; 96 ngữ pháp |
| HSK 4 | 15 bài; 1.000 từ; 105 ngữ pháp |
| HSK 5 | 15 bài; 1.600 từ; 70 ngữ pháp |
| HSK 6 | 15 bài; 1.800 từ; 75 ngữ pháp |
| Tổng | 135 bài; 11.000 từ |

- Không mất bài, không đổi số lượng từ vựng, không đổi ID từ vựng/ngữ pháp, không đổi V43.0.
- `data/hsk-grammar-3.0-cti-2026-12-10.json` trong repo là placeholder 24 byte có chủ đích; workflow deploy rebuild thành 593 bản ghi. Vì vậy kiểm tra JSON thô trên file placeholder sẽ báo lỗi, nhưng đây không phải lỗi production và không phải sửa dữ liệu CTI nguồn.

---

## C. Kiểm toán Pinyin trọng tâm

### C.1. HSK 7–9 — các từ cố định

Đã quét toàn bộ dữ liệu HSK 7–9 production (`data/hsk7-9-course-lessons.json`) và đối chiếu các trường Hán tự/Pinyin tương ứng.

| Từ | Số lần xuất hiện | Kết quả |
|---|---:|---|
| `第一` | 95 | Tất cả đều `dì yī`; đạt |
| `同一` | 24 | 23 lần là từ `同一` → `tóng yī`; 1 lần là ranh giới từ `合同一经` → `hé tong yì jīng` (đúng, không phải lỗi) |
| `统一` | 17 | 16 lần là từ `统一` → `tǒng yī`; 1 lần là ranh giới từ `系统一改` → `xì tǒng yì gǎi` (đúng, không phải lỗi) |
| `唯一` | 5 | Tất cả `wéi yī`; đạt |
| `单一` | 3 | Tất cả `dān yī`; đạt |
| `一般` | 1 | `yī bān`; đạt |
| `一一` | 1 | `yī yī`; đạt |

- `一心一意` trong HSK 7–9 words: `yìxīn-yíyì` — đúng biến điệu (yì trước thanh 1, yí trước thanh 4).
- `丝毫` xuất hiện trong một số ví dụ với `sīháo`; không có chuỗi chính xác `一丝毫` trong dữ liệu HSK 7–9 hay grammar bank. Không có trường hợp `一` đứng trước `丝毫` để kiểm tra.
- Các trường hợp đã nêu trong yêu cầu — `一幢两层高`, `谈一宗生意`, `一顿数落`, `一种张弛有度`, `一蹴而就`, `一步跨进`, `一截木头` — đều đúng trong grammar bank:
  - `一幢` → `yí zhuàng`
  - `一宗` → `yì zōng`
  - `一顿` → `yí dùn`
  - `一种` → `yì zhǒng`
  - `一蹴而就` → `yícù ér jiù`
  - `一步` → `yí bù`
  - `一截` → `yì jié`

### C.2. Grammar bank — các ID 462, 467, 470, 476

| ID | Trường hợp | Pinyin production | Kết luận |
|---:|---|---|---|
| 462 | `一顿数落` | `yí dùn shùluo` | Đúng |
| 462 | `一种张弛有度` | `yì zhǒng` | Đúng |
| 462 | `一蹴而就` | `yícù ér jiù` | Đúng |
| 462 | `一步跨进` | `yí bù kuà jìn` | Đúng |
| 467 | `一幢两层高` | `yí zhuàng` | Đúng |
| 467 | `谈一宗生意` | `yì zōng` | Đúng |
| 467 | `一截木头` | `yì jié` | Đúng |
| 470 | Không có chuỗi `一丝毫`/`一心一意` | — | Không áp dụng; các ví dụ `一` số từ đã spot-check |
| 476 | Không có chuỗi `一丝毫`/`一心一意` | — | Không áp dụng; các ví dụ `一般` trong 476 dùng `yībān`, đúng |

### C.3. Lỗi P1 còn tồn tại trên production — grammar bank

Đây là các chuỗi **đã có từ trước PR #139**, không phải lỗi mới do PR, nhưng vẫn hiển thị trên production. Vì vậy không thể kết luận `COMPLETE`.

Tổng hợp theo cấp (10 chuỗi sai; 2 P1 chắc chắn + 8 chuỗi `一般` P1/P2):

| Cấp | P0 | P1 chắc chắn | Chuỗi `一般` P1/P2 | Ghi chú |
|---|---:|---:|---:|---|
| HSK 1 | 0 | 0 | 0 | — |
| HSK 2 | 0 | 0 | 0 | — |
| HSK 3 | 0 | 0 | 3 | ID 190: 1 `grammarPinyin` + 2 ví dụ |
| HSK 4 | 0 | 0 | 3 | ID 262: 2 ví dụ; ID 280: 1 ví dụ |
| HSK 5 | 0 | 0 | 0 | — |
| HSK 6 | 0 | 0 | 1 | ID 421: 1 ví dụ |
| HSK 7–9 | 0 | 2 | 1 | ID 474: `第一线`, `统一`; thêm 1 `一般` |
| **Tổng** | **0** | **2** | **8** | Không có P0; P2/P3 backlog xem mục F |

| Mã | Cấp | ID | Vị trí | Hiện tại | Đề xuất | Căn cứ | Mức |
|---|---|---|---|---:|---|---|---|
| G-01 | HSK 7–9 | 474 | Ví dụ `地震发生后...第一线` | `dì yí xiàn` | `dì yī xiàn` | CVDICT: `第一线 dì yī xiàn`; `第一` là hình vị cố định | P1 |
| G-02 | HSK 7–9 | 474 | Ví dụ `文物购销统一...` | `tǒngyì` | `tǒngyī` | CVDICT và CTI: `统一 tǒngyī` | P1 |
| G-03 | HSK 3 | 190 | `grammarPinyin` của `一般来说` | `yì bān lái shuō` | `yī bān lái shuō` | Chính sách hình vị cố định của app; CVDICT `一般 yī bān` | P1/P2* |
| G-04 | HSK 3 | 190 | Ví dụ 1 `一般来说...` | `Yìbān` | `Yībān` | Như trên | P1/P2* |
| G-05 | HSK 3 | 190 | Ví dụ 2 `一般来说...` | `Yìbān` | `Yībān` | Như trên | P1/P2* |
| G-06 | HSK 4 | 262 | `一般的城市` | `yìbān` | `yībān` | Như trên | P1/P2* |
| G-07 | HSK 4 | 262 | `过年一般要...` | `yìbān` | `yībān` | Như trên | P1/P2* |
| G-08 | HSK 4 | 280 | `南方人一般喜欢...` | `yìbān` | `yībān` | Như trên | P1/P2* |
| G-09 | HSK 6 | 421 | `内容一般` | `yìbān` | `yībān` | Như trên | P1/P2* |
| G-10 | HSK 7–9 | 474 | `一般是按照...` | `yìbān` | `yībān` | Như trên | P1/P2* |

`*` `一般` có xung đột nguồn: CTI snapshot ghi `yìbān` (biến điệu), CVDICT ghi `yī bān` (âm tiết gốc), và chính sách hình vị cố định của app yêu cầu `yī`. Vì vậy G-03..G-10 cần quyết định biên tập trước khi sửa. Riêng **G-01 `第一线` và G-02 `统一` là sai rõ ràng theo cả CVDICT và CTI**, không phụ thuộc quyết định `一般`.

**Bằng chứng giao diện production:**

- Menu 1.3, bộ lọc `Tất cả`, tìm `一般`: kết quả hiển thị record 190 với `yì bān lái shuō` và hai ví dụ `Yìbān lái shuō...`.
- Menu 1.3, bộ lọc `Tất cả`, tìm `统一`: kết quả hiển thị record 474 với `tǒngyì`, `dì yí xiàn`, và `yìbān`.
- Ảnh: `menu13-yiban-issue-1366.png` (ảnh minh chứng đã được dọn khỏi repository ngày 2027-01-02).
- Dữ liệu thô: `grammar-ui-check.json` (đã được dọn khỏi repository ngày 2027-01-02).

**Ảnh hưởng:** người học thấy Pinyin sai ngay trong phần ngữ pháp/ ví dụ; đây là lỗi Pinyin theo phân loại của yêu cầu, không phải lỗi trình bày P3.

**Khoảng trống kiểm thử:** 392 test hiện có vẫn pass vì test grammar bank chỉ khóa một số record/trường hợp, chưa quét toàn bộ 593 record cho các hình vị cố định `第一`, `统一`, `一般`, `同一`, `唯一`, `单一`, `一一`. Cần bổ sung test quét toàn bộ trước khi sửa.

### C.4. Các nội dung Pinyin đã xác minh đúng

- 27 record grammar bank đã thay đổi trong PR #139 (base → main) — xác minh bằng diff.
- Các trường hợp `一` số từ/hình vị cố định/ranh giới từ trong HSK 7–9 và 4 record 462/467/470/476 đúng.
- 5 trường HSK 7–9 được sửa cuối (`合同一经`, `系统一改`, `一步跨进`, `一蹴而就`, `一截木头`) có Pinyin đúng.
- `Menu 1.3` tải đúng dữ liệu mới; không phải lỗi cache cũ.

---

## D. Kiểm tra chức năng và responsive trên production

Playwright chạy trên Chromium headless, production thật, 4 viewport:

| Viewport | Title / 18 tab | Menu 18 HSK1 | Menu 1.2 | Menu 1.3 | Tràn ngang | Console/page error | Network lỗi |
|---|---|---|---|---|---|---|---|
| 390×844 | Đạt | 12 từ; 6 quiz; 3 nghe; 9 hội thoại | 10 thẻ/trang; tìm `你好` = 1; lookup đạt | 10 mục/trang; 593; HSK1 70; trang 1/60 → 2/60; detail 462 đạt | 0 | 0 | 0 |
| 768×1024 | Đạt | 12 từ; 6 quiz; 3 nghe; 9 hội thoại | 10 thẻ/trang; tìm `你好` = 1; lookup đạt | 10 mục/trang; 593; HSK1 70; trang 1/60 → 2/60; detail 462 đạt | 0 | 0 | 0 |
| 1366×768 | Đạt | 12 từ; 6 quiz; 3 nghe; 9 hội thoại | 10 thẻ/trang; tìm `你好` = 1; lookup đạt | 10 mục/trang; 593; HSK1 70; trang 1/60 → 2/60; detail 462 đạt | 0 | 0 | 0 |
| 1920×1080 | Đạt | 12 từ; 6 quiz; 3 nghe; 9 hội thoại | 10 thẻ/trang; tìm `你好` = 1; lookup đạt | 10 mục/trang; 593; HSK1 70; trang 1/60 → 2/60; detail 462 đạt | 0 | 0 | 0 |

### D.1. Menu 18 — cả 9 cấp (laptop 1366×768)

Mở bài đầu tiên của từng cấp trên production:

| Cấp | Bài đầu tiên | Từ | Quiz | Nghe | Hội thoại |
|---:|---|---:|---:|---:|---:|
| 1 | AI小语，你好！ | 12 | 6 | 3 | 9 |
| 2 | 她请我们吃了北京烤鸭 | 13 | 6 | 3 | 9 |
| 3 | 身边的人 | 24 | 7 | 3 | 12 |
| 4 | 制定学习计划 | 66 | 6 | 3 | 13 |
| 5 | 人工智能与责任 | 106 | 6 | 3 | 11 |
| 6 | 算法偏差与公共问责 | 120 | 6 | 3 | 11 |
| 7 | 语言如何塑造我们的思维 | 125 | 6 | 3 | 10 |
| 8 | 增长的红利，谁分到了 | 124 | 6 | 3 | 9 |
| 9 | 读一篇小说，先读它的沉默 | 125 | 6 | 3 | 9 |
| **Tổng** | 135 bài | — | — | — | — |

Đã thao tác thực tế ở HSK1:

- Mở bài, chuyển bài trước/sau, quay lại danh sách bài và danh sách cấp.
- Bấm đáp án quiz và đáp án nghe: có phản hồi `right`/`wrong`.
- Bấm loa: không có console/page error, không có request lỗi.
- Bấm luyện viết từ: mở modal nét chữ đúng từ `你好`; đóng modal được.
- Bấm "Mở Menu 7": chuyển đúng sang Menu 7, panel luyện viết hiển thị.

### D.2. Menu 1.2

- 7 nút cấp HSK: HSK 1–6 + HSK 7–9.
- HSK1 hiển thị 10 thẻ/trang; thẻ có Hán tự, Pinyin, nghĩa tiếng Việt, nút tra từ điển và nút Hỏi AI.
- Tìm `你好`: còn 1 thẻ đúng.
- Bấm "TRA TRONG TỪ ĐIỂN": chuyển sang tab từ điển, điền `你好`, danh sách kết quả có `你好 nǐ hǎo · xin chào; chào`.
- Nút "Hỏi AI về cách dùng": đã kiểm tra wiring bằng stub trong trang (không gửi câu hỏi, không gọi mô hình production); prompt tạo đúng Hán tự/Pinyin/nghĩa/cấp.
- Launcher AI thật tồn tại trong shadow DOM `#bvt-ai-tutor-host`: host, shadow root, `.launcher` đều có; launcher hiển thị với aria-label `Mở Trợ Lý AI Đa Năng`. Không mở panel, không gửi prompt thật.

### D.3. Menu 1.3

- Tổng 593 mục; 10 mục/trang; 8 nút lọc cấp (Tất cả + HSK 1–6 + HSK 7–9).
- Chọn HSK1: 70 mục, 10 mục/trang.
- Phân trang: `Trang 1/60` → `Trang 2/60`; nút trước quay lại được.
- Tìm cấu trúc `462`: có option ID 462; chọn hiển thị đúng card `巴不得...` với Pinyin `bābude` và 25 ví dụ.
- Nút "Hỏi AI về cách dùng" trong grammar bank tồn tại; không gửi prompt thật.
- Nút reset trở lại 593 mục/trang 1.

### D.4. Ảnh chụp

Thư mục `QA-REPORTS/evidence-final-pr139/` đã được dọn khỏi repository ngày 2027-01-02. Danh sách ảnh đã chụp:

- `mobile-390x844-menu18.png`, `mobile-390x844-menu12.png`, `mobile-390x844-menu13.png`
- `tablet-768x1024-menu18.png`, `tablet-768x1024-menu12.png`, `tablet-768x1024-menu13.png`
- `laptop-1366x768-menu18.png`, `laptop-1366x768-menu12.png`, `laptop-1366x768-menu13.png`
- `desktop-1920x1080-menu18.png`, `desktop-1920x1080-menu12.png`, `desktop-1920x1080-menu13.png`
- `all-levels-1366.png`
- `ai-launcher-1366.png`
- `menu13-yiban-issue-1366.png` — bằng chứng lỗi Pinyin `一般`
- `menu13-tongyi-issue-1366.png` — bằng chứng lỗi `tǒngyì` và `dì yí xiàn`
- Log/JSON: `playwright-acceptance.json`, `grammar-ui-check.json`, `ai-host-check.json`, `node-tests.log`, `py-tests.log`, `hsk-validator.log`

---

## E. Kiểm thử đã chạy

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **392 pass / 0 fail** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **12/12 OK** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **RESULT: PASS**; 2 warning metadata bài 31 (`派别`, `格格不入`) |
| `node --check menu18-hsk-course.js` | PASS |
| `node --check hsk-grammar-browser.js` | PASS |
| `node --check hsk-dictionary.js` | PASS |
| `node --check sw.js` | PASS |
| JSON parse `data/*.json` + `content/hsk7-9/**/*.json` | 65 file PASS; 1 placeholder có chủ đích `data/hsk-grammar-3.0-cti-2026-12-10.json` được workflow rebuild |
| `git diff --check` | PASS |
| Playwright production 4 viewport | PASS; 0 overflow, 0 console/page error, 0 failed request, 0 HTTP ≥400 |
| Mở bài đầu tiên cả 9 cấp HSK | PASS; 15 bài/cấp; tổng 135 bài |
| Menu 1.2 search + lookup | PASS |
| Menu 1.3 593 mục, phân trang, detail 462 | PASS |
| AI launcher shadow DOM | PASS; hiển thị; không gửi prompt thật |

Lưu ý: test tự động pass **không** chứng minh toàn bộ 593 cấu trúc ngữ pháp đúng Pinyin; lỗi G-01..G-10 vẫn tồn tại vì test chưa quét toàn bộ.

---

## F. Backlog và nội dung cần người bản ngữ/giáo viên

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| 27 record grammar đã sửa | Đã xác minh bằng diff base → main | Gồm 55 ví dụ thay đổi; báo cáo trước ghi 24 ví dụ sau review trong 4 record (462/467/470/476). Diff tổng base→main trong 4 record này là 31 ví dụ, gồm cả các đợt trước; không tái tách riêng 24. |
| 181 trường / 223 token Pinyin | Theo báo cáo trước | Đợt này xác minh 27 record + spot-check production; không tái tính độc lập toàn bộ 181/223. |
| `一般` CTI vs CVDICT | Cần quyết định biên tập | CTI `yìbān`; CVDICT `yī bān`; chính sách app yêu cầu `yī`. Không tự sửa CTI. |
| `统一`, `第一线` | P1 cần sửa | Sai rõ ràng; nên sửa grammar bank, không sửa CTI. |
| F-05 template HSK5 | Chấp nhận có kiểm soát | Nội dung đúng; chưa có native review; không thay khi chưa có căn cứ. |
| F-06 `派别`, `格格不入` | Metadata/ngoài CTI | Lesson 31 không còn `keyWords`; `派别` ở words lesson 26, `格格不入` ở words lesson 28; lesson 31 recall/speaking criteria. Validator còn 2 warning; không phải P1. |
| Viết hoa Pinyin sau dấu câu | Backlog P3 | Cần quy tắc biên tập thống nhất. |
| `还是 háishì`, `多少 duōshǎo`, `值得 zhíde` | Backlog P3 | Cách đọc kỹ lưỡng; cần quyết định native. |
| Thuật ngữ chuyên đề HSK 7–9 | Backlog P3 | `content/hsk7-9/extra-vocabulary.json` có nguồn (XDHY7, GFCD3, TERMONLINE, CVDICT, CTI, MOE); không thay CTI; chưa native xác minh toàn bộ. |
| Native review toàn bộ 135 bài | Chưa thực hiện | Không tuyên bố đã được người bản ngữ phê duyệt. |
| Audio thực tế | Chưa nghe/đánh giá | Không tuyên bố chất lượng âm thanh đạt chuẩn. |
| AI production | Chưa gửi prompt thật | Chỉ xác nhận nút/widget/wiring; không gọi mô hình production. |

---

## G. Kết luận

1. **PR #139 đã merge và production đã triển khai đúng:** main `520f11f`, app code từ merge `8c1fa0d`, V43.0; deployment thành công; cache/SW/revision Menu 1.3 đúng; không có dữ liệu CTI gốc bị sửa, không mất bài/ID/từ vựng.
2. **Chức năng và responsive đạt:** Menu 18 HSK 1–9, Menu 1.2, Menu 1.3 hoạt động trên 4 viewport; không tràn ngang; không lỗi console/page/network; quiz, nghe, luyện viết, chuyển bài, quay lại, tra từ điển, phân trang đều đạt.
3. **Không đạt nghiệm thu nội dung:** còn **10 chuỗi Pinyin sai theo chính sách** trong grammar bank production (G-01..G-10), trong đó **2 P1 chắc chắn** là `统一` và `第一线`; 8 chuỗi `一般` là P1/P2 cần quyết định biên tập vì CTI/CVDICT khác nhau. Các lỗi này hiển thị trên Menu 1.3 production và không bị test hiện tại bắt.
4. **Đề xuất bước tiếp theo:** tạo PR sửa riêng cho `data/menu1-grammar-593-vi.json` tại các ID 190, 262, 280, 421, 474; thêm test quét toàn bộ 593 record cho các hình vị cố định; chạy lại toàn bộ test, deploy, rồi nghiệm thu lại. Không sửa CTI gốc, không đổi ID/V43.0.
5. **Không có thay đổi code/dữ liệu trong đợt này; không commit, không push.** Báo cáo và ảnh chụp là bằng chứng kiểm toán.

---

## H. File của đợt kiểm toán

Chỉ tạo file bằng chứng, không sửa file ứng dụng/dữ liệu:

- `QA-REPORTS/FINAL-PRODUCTION-ACCEPTANCE-PR139.md` — báo cáo này.
- Thư mục `QA-REPORTS/evidence-final-pr139/` (16 ảnh chụp, JSON Playwright, JSON kiểm tra UI, log test) đã được dọn khỏi repository ngày 2027-01-02; kết luận QA ở trên không thay đổi.
- Không có file nào trong `data/`, `content/`, `index.html`, `sw.js`, `*.js`, `*.css`, `.github/` bị sửa.
- Trạng thái Git tại thời điểm báo cáo: nhánh `audit/menu18-pr139-final-report` @ `fc2faa14db5f326a018c30fa3f5efebed0161839`; các file trên là untracked; chưa commit/push.
