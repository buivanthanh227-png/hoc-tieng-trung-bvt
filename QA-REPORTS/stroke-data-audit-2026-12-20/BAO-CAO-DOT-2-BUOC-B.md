# ĐỢT 2 — BƯỚC B: TỰ LƯU TRỮ DỮ LIỆU NÉT VIẾT

**Trạng thái:** Đã triển khai trong working tree, đã kiểm thử cục bộ — **chưa commit, chưa push, chưa deploy**
**Ngày:** 2026-12-20
**Commit cơ sở:** `6ac353a992dafe5ae7cd76aa5f99df92fa4f2185` (`main`)
**Bản phát hành:** V43.0 (giữ nguyên, không đổi số phiên bản)
**Căn cứ:** `BAO-CAO-KIEM-TOAN-MAU-NET-VIET.md` (Đợt 1) và `KE-HOACH-DOT-2-BUOC-A.md` (Bước A)

---

## 1. Kết quả

| Hạng mục | Kết quả |
|---|---|
| Dữ liệu nét HSK 3.0 | 3.088/3.088 chữ, lưu nội bộ tại `data/stroke-data/v2.0.1/` |
| Thư viện HanziWriter | 3.5.0, lưu nội bộ tại `vendor/hanzi-writer-3.5.0.min.js` |
| Loader | `stroke-data-loader.js`: cache bộ nhớ, gộp request, timeout 8 giây, dự phòng CDN có ghim phiên bản |
| Điểm gọi đã nối loader | 5/5 (`loadStrokeCharacter`, quiz hộp thoại, Menu 7 mẫu nét, Menu 7 quiz, Menu 12 bộ thủ) |
| Service Worker | Precaches thư viện + loader; cache-first cho `/data/stroke-data/`; dữ liệu vẫn lazy |
| Đóng gói Pages | Copy `vendor/`, loader, `data/stroke-data/`, giấy phép; kiểm tra 3.088 tệp và `sha256sum -c` |
| Kiểm thử Node | **483/483 pass** (`node --test qa-tests/*.test.cjs`) |
| Kiểm tra dữ liệu | `python3 tools/vendor_stroke_data.py --check` → PASS 3.088 tệp, 8.678.960 byte |
| Phiên bản | V43.0 không đổi |

---

## 2. Phạm vi thay đổi

### 2.1. Dữ liệu mới

```
data/stroke-data/v2.0.1/
  4E00.json … 9F9F.json   # 3.088 tệp, tên = mã Unicode hex in hoa
  SHA256SUMS              # 3.088 dòng
  manifest.json           # phiên bản, nguồn, integrity, số tệp, tổng byte, checksum gộp
  ATTRIBUTION.txt
  ARPHICPL.TXT
```

- Nguồn: `hanzi-writer-data@2.0.1` trên npm registry.
- Integrity tarball: `sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==`.
- SHA-256 của `SHA256SUMS`: `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72`.
- Tệp dữ liệu sao chép nguyên byte; không chỉnh sửa nét.
- Giấy phép dữ liệu: Arphic Public License; nguồn gốc Make Me a Hanzi.

### 2.2. Thư viện và loader

- `vendor/hanzi-writer-3.5.0.min.js` (36.462 byte, SHA-256 `70a64d0cce455897e7fe41ef3007d0a58ea542ae8d2ce7a27ca49d1f6b1f770c`, trùng bản CDN đã kiểm toán).
- `vendor/hanzi-writer-3.5.0.LICENSE.txt` (MIT).
- `stroke-data-loader.js`:
  - Thứ tự: cache bộ nhớ → dữ liệu nội bộ → CDN ghim `hanzi-writer-data@2.0.1` → lỗi có kiểu.
  - `fileFor(char)` = `./data/stroke-data/v2.0.1/{CODEPOINT}.json`, mã in hoa, tối thiểu 4 chữ số.
  - Kiểm tra cấu trúc `strokes`/`medians`/`radStrokes` trước khi trả dữ liệu.
  - Gộp request đang bay theo từng chữ; không cache lỗi.
  - Timeout 8 giây cho mỗi nguồn.
  - Mã lỗi: `network_error`, `cdn_unreachable`, `not_found`, `invalid_json`, `invalid_strokes`, `load_failed`.

### 2.3. Tích hợp ứng dụng

- `index.html`: thay script CDN HanziWriter bằng `./vendor/hanzi-writer-3.5.0.min.js?v=hw-3-5-0-20261220a`; thêm `./stroke-data-loader.js?v=stroke-local-v2-0-1-20261220a`.
- Thêm `strokeDataLoader(char, onLoad, onError)` và `strokeDataErrorMessage(reason)`.
- Truyền `charDataLoader: strokeDataLoader` cho cả 5 lời gọi `HanziWriter.create`.
- Thông báo lỗi vẫn giữ liên kết dự phòng Bishun.net.

### 2.4. Service Worker

- `CACHE_NAME`: `hoc-trung-app-shell-v43-0-stroke-local-20261220a`.
- `STROKE_DATA_VERSION = '2.0.1'`; `STROKE_DATA_PATH = '/data/stroke-data/'`.
- Precache `vendor/hanzi-writer-3.5.0.min.js` và `stroke-data-loader.js`.
- Nhánh riêng cho `/data/stroke-data/`: cache-first, chỉ cache response 200 JSON, `cache: 'reload'` bỏ qua cache.
- Dữ liệu nét không precache toàn bộ.

### 2.5. Đóng gói và giấy phép

- `.github/workflows/deploy-pages.yml`: tạo `site/vendor`, copy thư viện + giấy phép MIT + `LICENSES.txt`, copy `data/stroke-data/`; kiểm tra đúng 3.088 tệp và chạy `sha256sum -c --quiet SHA256SUMS`.
- `.github/workflows/sw-regression.yml`: theo dõi thay đổi `stroke-data-loader.js`, `data/stroke-data/**`, `vendor/**`.
- `LICENSES.txt`: ghi nguồn HanziWriter MIT, dữ liệu Arphic, Make Me a Hanzi; nêu rõ `pinyin-pro` vẫn dùng CDN.
- `docs/STROKE-DATA.md`: kiến trúc, thứ tự tải, mã lỗi, quy trình cập nhật, giới hạn.

---

## 3. Kiểm thử đã chạy

### 3.1. Kiểm thử tự động

```text
python3 tools/vendor_stroke_data.py --check
PASS: 3088 files, 8678960 bytes, checksums and manifest verified

node --check stroke-data-loader.js
OK

node --test qa-tests/*.test.cjs
tests 483
pass 483
fail 0

git diff --check
OK
```

Các test mới:

- `qa-tests/stroke-data-integrity.test.cjs`: đủ 3.088 chữ HSK, mỗi chữ đúng một tệp; toàn bộ khớp `SHA256SUMS`; manifest ghim phiên bản/số tệp/checksum; có giấy phép Arphic + MIT; thư viện nội bộ trùng bản CDN; `fileFor` đúng; ưu tiên dữ liệu nội bộ.
- `qa-tests/stroke-data-loader.test.cjs`: dữ liệu nội bộ, fallback CDN, JSON lỗi, cấu trúc lỗi, 404 cả hai nguồn, lỗi mạng, timeout, cache, gộp request, thông báo lỗi tiếng Việt.
- `qa-tests/sw.test.cjs`: precache thư viện/loader; dữ liệu nét lazy; cache-first; offline; `reload` bỏ qua cache; phiên bản SW khớp manifest.

### 3.2. Kiểm thử trình duyệt thật (Chromium headless, Puppeteer)

Chạy trên server tĩnh cục bộ, dùng đúng mã trong working tree:

| Kịch bản | Kết quả |
|---|---|
| Menu 1.2 → tra `哀求` → mở mẫu nét | PASS; `Tổng số nét: 9`; tải `/data/stroke-data/v2.0.1/54C0.json`; không gọi `hanzi-writer-data` |
| Chuyển offline thật (`page.setOfflineMode(true)`) → reload → tra lại `哀求` | PASS; ứng dụng và mẫu nét vẫn hiển thị từ cache |
| Xóa một tệp nội bộ (`61A7.json` của chữ `憧`) → mở `憧憬` | PASS; tự động dùng CDN ghim, hiển thị `15` nét |
| Đặt `CDN_BASE` thành địa chỉ không tồn tại → mở `憧憬` | PASS; vẫn hiển thị `15` nét từ dữ liệu nội bộ, không gọi CDN |
| Menu 7 → chọn nguồn HSK 1 → chế độ viết → tra `你好` | PASS; hiển thị `Chữ 你 · 7 nét` |
| Menu 12 → mở bộ thủ đầu tiên | PASS; canvas hoạt ảnh nét được tạo |

Lưu ý: kịch bản offline dùng chế độ offline thật của Chromium. Khi chỉ tắt server phía sau proxy của môi trường, proxy trả HTTP 502 (không phải lỗi mạng) nên Service Worker network-first trả 502; đây không phải hành vi offline thực tế.

---

## 4. Giới hạn và việc chưa xác minh

- **Chưa commit/push/deploy.** Báo cáo này không xác nhận GitHub Pages production đã chạy mã mới.
- **Chưa kiểm tra trên thiết bị thật** (iOS/Android) và chưa kiểm tra sau khi deploy thật.
- 3.088 chữ HSK dùng dữ liệu nội bộ; **7.872 chữ Hán khác trong CVDICT (Menu 1.1) vẫn dùng CDN** nếu mở mẫu nét. Trong đó 3.641 chữ không có dữ liệu nét trong gói nguồn.
- `pinyin-pro` vẫn tải từ CDN; nếu CDN bị chặn, phần phiên âm có thể lỗi nhưng luyện viết HSK vẫn hoạt động.
- Không kiểm tra SHA-256 từng tệp lúc chạy (chỉ CI/deploy kiểm tra) để tránh độ trễ.
- Việc tăng `CACHE_NAME` và token `sw.js?v=` là bắt buộc để trình duyệt nhận app shell mới; người dùng đang mở app có thể cần reload một lần.

---

## 5. Tệp thay đổi

**Mới:**

- `data/stroke-data/v2.0.1/` (3.088 JSON + checksum + manifest + giấy phép)
- `vendor/hanzi-writer-3.5.0.min.js`
- `vendor/hanzi-writer-3.5.0.LICENSE.txt`
- `stroke-data-loader.js`
- `tools/vendor_stroke_data.py`
- `docs/STROKE-DATA.md`
- `qa-tests/stroke-data-integrity.test.cjs`
- `qa-tests/stroke-data-loader.test.cjs`

**Sửa:**

- `index.html`
- `sw.js`
- `.github/workflows/deploy-pages.yml`
- `.github/workflows/sw-regression.yml`
- `LICENSES.txt`
- `qa-tests/sw.test.cjs`
- Các test có ghim `CACHE_NAME`/token `sw.js?v=` (chỉ đổi giá trị phiên bản cache)

**Không đổi:**

- `data/hsk-3.0-cti-2026-12-05.json`
- Nội dung 17 menu còn lại
- Phiên bản V43.0
