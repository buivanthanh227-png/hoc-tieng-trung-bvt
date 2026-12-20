# BÁO CÁO KIỂM TOÁN DỮ LIỆU MẪU NÉT VIẾT — MENU 1.2 TỪ VỰNG HSK 3.0

**Đợt:** 1 — Kiểm toán dữ liệu (chỉ đọc, không sửa)
**Ngày kiểm toán:** 2026-12-20
**Commit repository được kiểm:** `6ac353a992dafe5ae7cd76aa5f99df92fa4f2185` (nhánh `main`)
**Bản phát hành:** V43.0 (không thay đổi)
**Phạm vi:** Menu 1.2 — Từ vựng HSK 3.0; cơ chế hiển thị mẫu nét bên trái trong hộp thoại luyện viết.

> Kết luận ngắn: **không có chữ Hán nào trong từ điển HSK 3.0 (11.000 bản ghi) thiếu dữ liệu nét.** Cả 3.088 chữ Hán duy nhất đều có dữ liệu hợp lệ, hiển thị được và khớp số nét với bảng chuẩn PRC độc lập. Rủi ro thực tế không nằm ở dữ liệu mà ở việc ứng dụng phụ thuộc 100% vào CDN bên ngoài khi chạy.

---

## 1. Bảng tổng hợp phân loại

| Phân loại | Số chữ | Ghi chú |
|---|---:|---|
| Có dữ liệu nét hợp lệ | **3.088** | Cấu trúc JSON hợp lệ, hiển thị được, số nét khớp bảng chuẩn PRC |
| Không có dữ liệu nét | **0** | Không có tệp 404 trong `hanzi-writer-data@2.0.1` |
| Có dữ liệu nhưng lỗi / không thể hiển thị | **0** | Không có lỗi cấu trúc, không có lỗi render |
| Có dữ liệu nhưng chưa xác minh được tính đầy đủ | **0** | Đã đối chiếu số nét độc lập; xem giới hạn ở mục 7.4 về thứ tự nét |
| Không phải chữ Hán cần luyện viết | **2** (`1`, `2`) | Hậu tố số phân biệt từ đồng âm của CTI, xuất hiện trong 82 bản ghi |

- Tổng số bản ghi từ vựng: **11.000**
- Tổng số ký tự duy nhất: **3.090**
- Trong đó chữ Hán: **3.088**
- Danh sách chữ thiếu mẫu nét: **rỗng (0)**

---

## 2. Cấu trúc repository và cơ chế hiện tại

### 2.1. Tệp dữ liệu từ điển HSK 3.0

| Thành phần | Giá trị |
|---|---|
| Tệp | `data/hsk-3.0-cti-2026-12-05.json` |
| Số bản ghi | 11.000 (`total: 11000`, `records.length === 11000`) |
| Nguồn | Snapshot CTI ngày 2026-12-05 (`https://www.chinesetest.cn/syllabus`) |
| Trường dùng để lấy chữ Hán | `record.word` |
| Phân bố cấp | 300 / 200 / 500 / 1.000 / 1.600 / 1.800 / 5.600 |
| Nạp bởi | `hsk-dictionary.js` → `DATA_URL` (dòng 11) |
| Kiểm tra toàn vẹn khi nạp | `data.records.length !== 11000` → báo lỗi, không hiển thị dữ liệu thiếu |

`record.word` là chữ giản thể. Một số bản ghi có hậu tố số `1` hoặc `2` để phân biệt từ đồng âm (ví dụ `本1`, `花2`), tổng cộng **82 bản ghi**. Đây là dữ liệu gốc của CTI, không phải lỗi.

### 2.2. Cơ chế hiển thị mẫu nét bên trái

Thẻ từ vựng trong Menu 1.2 (`#hsk-vocabulary-list`) **không** chứa mẫu nét trực tiếp; thẻ chỉ có số thứ tự, chữ Hán, Pinyin, nghĩa, từ loại và hai nút `TRA TRONG TỪ ĐIỂN` / `Hỏi AI về cách dùng`.

Mẫu nét bên trái nằm trong hộp thoại luyện viết `#stroke-modal`:

- Luồng: Menu 1.2 → `TRA TRONG TỪ ĐIỂN` → mục từ ở Menu 1.1 → nút `✍️ Luyện viết` (`[data-write]`) → `openStrokeModal(row)`.
- Bố cục 2 cột (`.stroke-content-grid`, mỗi cột `1fr`):
  - **Trái:** `Chữ mẫu · thứ tự nét` — vùng `#stroke-model` (`.stroke-stage`), do `HanziWriter` vẽ và chạy hoạt ảnh.
  - **Phải:** `Bạn luyện viết` — vùng `#stroke-quiz`, dùng `HanziWriter.quiz()`.
- Mỗi chữ trong từ có một nút chọn riêng (`.stroke-char-button`); chữ đầu tiên được chọn mặc định.

### 2.3. Nguồn dữ liệu nét viết

| Thành phần | Giá trị |
|---|---|
| Thư viện | `hanzi-writer@3.5` |
| Cách nạp | `<script src="https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js">` (index.html, dòng 3420) |
| Bộ dữ liệu | `hanzi-writer-data@2.0`, jsDelivr phân giải thành **2.0.1** (header `x-jsd-version: 2.0.1`) |
| URL dữ liệu | `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/{chữ}.json` |
| Cấu hình loader | Không tùy biến `charDataLoader`; dùng mặc định của HanziWriter 3.5 |
| Dữ liệu cục bộ trong repo | **Không có** (không có thư mục/tệp nét nào trong repository) |
| Service Worker | Không cache tài nguyên khác origin: `if (url.origin !== self.location.origin) return;` trong `sw.js` |

Đã xác minh tệp CDN trùng khớp byte-for-byte với gói npm `hanzi-writer-data@2.0.1` cho các chữ mẫu `你`, `矗`, `麟`, `囊`, `蘸` (SHA-256).

### 2.4. Quy tắc ánh xạ chữ Hán → dữ liệu mẫu nét

1. Lấy `row[0]` (chữ giản thể) của mục từ điển.
2. Tách thành từng ký tự: `[...String(row[0])].filter(ch => /[\u3400-\u9fff]/.test(ch))`.
3. Mỗi ký tự được nạp độc lập theo tên tệp `{ký tự}.json`.
4. Ký tự số `1`, `2` bị loại khỏi bộ chọn nét (không khớp regex).
5. Không có ánh xạ sang dạng phồn thể/giản thể khác, không có bảng thay thế, không có chuẩn hóa Unicode bổ sung.

Kiểm tra bổ sung: với 10.884/10.896 từ HSK khớp được mục từ CVDICT, chữ đầu mục của CVDICT **không phát sinh thêm chữ Hán nào** ngoài tập 3.088 chữ của HSK. Vì vậy tập chữ cần kiểm toán là đầy đủ cho luồng Menu 1.2.

### 2.5. Cơ chế dự phòng khi không tìm thấy dữ liệu

| Tình huống | Hành vi hiện tại |
|---|---|
| Không tải được thư viện HanziWriter | Hiện ký tự dạng chữ xám, thông báo `Không tải được thư viện nét…`, liên kết `Bishun.net`, vô hiệu hóa nút luyện |
| Tải dữ liệu chữ thất bại (`onLoadCharDataError`, gồm HTTP 404 và lỗi JSON) | `Chưa có dữ liệu nét cho chữ này.` + liên kết `Bishun.net`, vô hiệu hóa nút luyện |
| Ngoại lệ khi khởi tạo writer | Hiện ký tự dạng chữ xám + liên kết `Bishun.net` |
| Luyện viết thất bại | `Không có dữ liệu luyện viết cho chữ này. Hãy thử Bishun.net.` |

Điểm quan trọng: **cùng một thông báo "Chưa có dữ liệu nét cho chữ này" được dùng cho cả trường hợp chữ thật sự không có dữ liệu lẫn trường hợp mạng/CDN bị chặn.** Người dùng có thể thấy thông báo này dù dữ liệu tồn tại.

---

## 3. Phương pháp kiểm toán

1. Trích toàn bộ `record.word` từ `data/hsk-3.0-cti-2026-12-05.json`; tách ký tự; phân loại chữ Hán theo dải Unicode URO, Ext-A, Compatibility, Ext-B+.
2. Tải gói npm chính xác mà CDN phục vụ: `hanzi-writer-data@2.0.1`; xác minh SHA-256 trùng với phản hồi CDN.
3. Kiểm tra từng chữ:
   - tệp tồn tại;
   - JSON đọc được, có `strokes`/`medians`, số lượng bằng nhau và khác 0;
   - mỗi nét là một SVG path hợp lệ, bắt đầu bằng `M`, đúng một subpath, cú pháp lệnh/đối số đúng;
   - mỗi median có ≥ 2 điểm, tọa độ hữu hạn trong khoảng hợp lý (HanziWriter tự co giãn theo bounding box nên tọa độ âm là bình thường);
   - `radStrokes` (nếu có) nằm trong phạm vi số nét;
   - không có nét trùng lặp hoàn toàn, không có median suy biến.
4. Đối chiếu số nét với bảng độc lập `cnchar@3.2.6` (chuẩn PRC). Lưu ý: `Unihan kTotalStrokes` trong bản Unicode hiện hành chỉ trả một giá trị, và với các chữ có khác biệt chuẩn (之 = 4, 以 = 5, 这 = 8, 骨 = 10, 鬼 = 10) giá trị này khớp cách đếm Đài Loan chứ không khớp chuẩn PRC; vì vậy **không** dùng Unihan làm chuẩn đối chiếu PRC.
5. Kiểm tra hiển thị thật: chạy HanziWriter 3.5 trong jsdom 31.3.0, tạo writer cho từng chữ, xác nhận có `<svg>` và số path > 0. HanziWriter tạo 6 phần tử path cho mỗi nét (viền, nét, clip…), nên tiêu chí đạt là `paths > 0` và `paths % strokes === 0`; cả 3.088 chữ đều đạt.
6. Kiểm tra CDN: 55 chữ mẫu (30 ngẫu nhiên có seed + 20 chữ nhiều nét nhất + 5 chữ thường gặp) trả HTTP 200.
7. Kiểm tra giao diện thật (một mẫu): chạy ứng dụng cục bộ, mở Menu 1.2 → HSK 7–9 → từ `哀求` → `TRA TRONG TỪ ĐIỂN` → `✍️ Luyện viết`. Mẫu nét bên trái hiển thị đúng chữ `哀` với **9 nét** (khớp bảng chuẩn), panel luyện viết bên phải hoạt động. Ảnh: `evidence-stroke-modal-live.png`.

---

## 4. Kết quả theo cấp HSK

| Cấp | Bản ghi | Chữ Hán duy nhất trong cấp | Bản ghi có hậu tố số |
|---|---:|---:|---:|
| HSK 1 | 300 | 248 | 6 |
| HSK 2 | 200 | 200 | 9 |
| HSK 3 | 500 | 480 | 5 |
| HSK 4 | 1.000 | 803 | 10 |
| HSK 5 | 1.600 | 1.130 | 19 |
| HSK 6 | 1.800 | 1.342 | 12 |
| HSK 7–9 | 5.600 | 2.745 | 21 |

Tổng theo cấp lớn hơn 3.088 vì **1.685 chữ xuất hiện ở nhiều cấp**. Không cấp nào có chữ thiếu dữ liệu nét.

---

## 5. Danh sách chữ thiếu mẫu nét

**Không có.** Danh sách rỗng, lưu tại:

- `missing-stroke-chars.json`
- `missing-stroke-chars.csv` (chỉ có dòng tiêu đề)

---

## 6. Từ vựng chứa chữ thiếu

**Không có**, vì không có chữ thiếu.

---

## 7. Phát hiện, rủi ro và giới hạn

### 7.1. Phụ thuộc CDN là rủi ro chính (không phải dữ liệu)

Toàn bộ dữ liệu nét được tải lúc chạy từ `cdn.jsdelivr.net`. Repository không có bản sao cục bộ và Service Worker không cache tài nguyên khác origin. Nếu CDN bị chặn hoặc không ổn định trên mạng của người học, tải chậm, hoặc người học dùng offline:

- HanziWriter có thể không nạp được → **tất cả** chữ hiện fallback chữ xám + `Bishun.net`;
- hoặc từng chữ báo `Chưa có dữ liệu nét cho chữ này` dù dữ liệu tồn tại.

Đây là một nguyên nhân có khả năng cao của cảm giác "thiếu mẫu nét" nếu quan sát trên thiết bị thật.

### 7.2. Kích thước nếu muốn tự lưu trữ (phục vụ Đợt 2)

Tập 3.088 chữ của HSK chiếm **8,28 MB** JSON thô (trung bình 2,8 KB/chữ; ước tính ~3,2 MB sau gzip). Về nguyên tắc có thể tự lưu trữ trong GitHub Pages với repository công khai và trong hạn mức miễn phí, nhưng việc này cần thay đổi code/asset nên **chưa thực hiện** trong Đợt 1.

### 7.3. `radStrokes` thiếu ở 262 chữ

262/3.088 chữ không có trường `radStrokes`. Trường này phục vụ tính năng tô sáng nét bộ thủ của HanziWriter; ứng dụng hiện không gọi tính năng đó, nên **không ảnh hưởng** mẫu nét, hoạt ảnh hay bài chấm điểm. Thông tin chi tiết có trong `stroke-char-inventory.csv` (cột `radStrokesPresent`).

### 7.4. Giới hạn xác minh thứ tự nét

Đợt 1 xác minh: sự tồn tại, cấu trúc, khả năng hiển thị và **số nét**. Thứ tự nét (sequence) chưa được đối chiếu với một nguồn thứ tự độc lập; việc này cần kiểm tra trực quan hoặc một nguồn dữ liệu thứ tự nét riêng. Vì vậy không nên tuyên bố "thứ tự nét đã được xác minh 100%".

### 7.5. Quan sát dữ liệu (không sửa)

- 82 bản ghi có hậu tố `1`/`2` trong `word` (ví dụ `本1`). Menu 1.2 hiển thị nguyên chuỗi này; đây là hành vi hiện tại, ngoài phạm vi Đợt 1.
- 58 chuỗi từ trùng nhau giữa các cấp/nghĩa (ví dụ `得` xuất hiện 3 lần). Không ảnh hưởng kiểm toán nét.

---

## 8. Khuyến nghị cho Đợt 2 (chưa thực hiện, chờ phê duyệt)

1. **Không cần bổ sung dữ liệu nét cho HSK 1–9**: danh sách thiếu bằng 0.
2. Nếu mục tiêu thực sự là khắc phục tình trạng "không hiện nét" trên thực tế, ưu tiên:
   - tự lưu trữ tập 3.088 tệp JSON (8,28 MB) hoặc một mirror CDN dự phòng;
   - thêm cơ chế thử CDN thay thế trước khi hiện thông báo thiếu dữ liệu;
   - cache dữ liệu nét trong Service Worker để dùng offline;
   - tách thông báo "không tải được mạng" khỏi "chữ không có dữ liệu".
3. Bổ sung kiểm thử hồi quy: mọi chữ Hán trong snapshot HSK phải có tệp dữ liệu nét tương ứng (kiểm tra tĩnh trên snapshot, không gọi mạng trong CI).
4. Nếu cần xác minh thứ tự nét, thực hiện kiểm tra trực quan có chọn mẫu hoặc đối chiếu nguồn thứ tự nét độc lập.

---

## 9. Tệp đầu ra của Đợt 1

| Tệp | Nội dung |
|---|---|
| `BAO-CAO-KIEM-TOAN-MAU-NET-VIET.md` | Báo cáo này |
| `audit-summary.json` | Tóm tắt máy đọc: số liệu, nguồn, phương pháp, commit |
| `missing-stroke-chars.json` | Danh sách chữ thiếu (rỗng, kèm metadata) |
| `missing-stroke-chars.csv` | Danh sách chữ thiếu dạng CSV (chỉ tiêu đề) |
| `stroke-char-inventory.json` | Toàn bộ 3.088 chữ: trạng thái, số nét, nguồn đối chiếu, kết quả render, cấp HSK, từ vựng chứa chữ |
| `stroke-char-inventory.csv` | Bản CSV của inventory để tra cứu/lọc |
| `evidence-stroke-modal-live.png` | Ảnh chụp hộp thoại luyện viết khi chạy ứng dụng cục bộ: mẫu nét `哀` (9 nét) bên trái, panel luyện viết bên phải |

Các tệp này **chưa được commit hay push**; repository, code, dữ liệu từ điển, giao diện và phiên bản V43.0 không thay đổi.

---

## 10. Bằng chứng xác minh môi trường

- Commit `main` và bản triển khai GitHub Pages: `6ac353a` (2026-12-20T07:08:47Z).
- Workflow trên commit này: `Menu 3 independent mapping validation`, `Menu 18 HSK 1-9 QA`, `Build and deploy Học Tiếng Trung` — tất cả `completed / success`.
- `hsk-dictionary.js` trên production giống hệt bản trong repository (đã diff).
- Trang production nạp `hanzi-writer@3.5` và `sw.js?v=bvt-cache-20261220-stroke-alignment-a`.

## 11. Những gì chưa xác minh

- Chưa kiểm tra trực quan trên thiết bị thật (điện thoại/tablet); giao diện chỉ được kiểm tra trên trình duyệt desktop với **một** từ mẫu (`哀求`) và chưa kiểm tra hành vi khi CDN bị chặn tại ISP cụ thể.
- Chưa đối chiếu thứ tự nét với nguồn độc lập (chỉ đối chiếu số nét).
- Chưa kiểm toán toàn bộ 122.523 mục của CVDICT (ngoài phạm vi Menu 1.2); chỉ kiểm tra phần đầu mục tiếp cận được từ từ vựng HSK và xác nhận không phát sinh thêm chữ.
