# Dữ liệu nét viết Hán tự

Tài liệu này mô tả dữ liệu nét viết dùng cho Menu 1.2 (Từ vựng HSK 3.0), Menu 7 (Luyện viết Hán tự) và hoạt ảnh bộ thủ ở Menu 12.

## Phạm vi

- Dữ liệu nội bộ phủ **3.088 chữ Hán** xuất hiện trong `data/hsk-3.0-cti-2026-12-05.json` (11.000 bản ghi HSK 3.0).
- Chữ Hán ngoài tập này (tra từ điển Menu 1.1, bộ thủ Menu 12) được tải từ CDN dự phòng.
- Không thay đổi nội dung nét: các tệp là bản sao nguyên byte từ gói npm đã ghim.

## Nguồn và phiên bản

| Thành phần | Giá trị |
|---|---|
| Gói dữ liệu | `hanzi-writer-data@2.0.1` |
| URL nguồn | `https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz` |
| Integrity | `sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==` |
| Số tệp | 3.088 |
| Tổng dung lượng | 8.678.960 byte |
| Checksum gộp | `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72` (SHA-256 của `SHA256SUMS`) |
| Thư viện | `hanzi-writer@3.5.0` (MIT), lưu tại `vendor/` |
| Giấy phép dữ liệu | Arphic Public License (`ARPHICPL.TXT`) |
| Nguồn gốc dữ liệu | Make Me a Hanzi |

## Cấu trúc thư mục

```
data/stroke-data/v2.0.1/
  4E00.json          # tên tệp = mã Unicode hex in hoa
  ...
  SHA256SUMS         # định dạng sha256sum
  manifest.json      # phiên bản, nguồn, integrity, số tệp, tổng byte
  ATTRIBUTION.txt
  ARPHICPL.TXT
vendor/
  hanzi-writer-3.5.0.min.js
  hanzi-writer-3.5.0.LICENSE.txt
stroke-data-loader.js
```

Ánh xạ: `char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')` → `{mã}.json`.

## Thứ tự tải

1. Cache bộ nhớ trong phiên (mỗi chữ một lần; gộp request đang bay).
2. `./data/stroke-data/v2.0.1/{mã}.json`.
3. CDN dự phòng `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/{chữ}.json`.
4. Nếu cả hai thất bại: gọi `onLoadCharDataError` với mã lỗi có kiểu.

Mỗi lần thử có timeout 8 giây. Lỗi không được cache để lần mở sau có thể thử lại.

## Trạng thái lỗi

| Mã | Ý nghĩa |
|---|---|
| `network_error` | Cả nội bộ và CDN đều lỗi mạng/timeout |
| `cdn_unreachable` | Nội bộ không có/lỗi, CDN không truy cập được |
| `not_found` | Cả hai trả 404 |
| `invalid_json` | Nội dung tải về không phải JSON hợp lệ |
| `invalid_strokes` | JSON đúng nhưng cấu trúc `strokes`/`medians` sai |
| `load_failed` | Lỗi khác (ví dụ HTTP 5xx) |

Thông báo lỗi vẫn kèm liên kết Bishun.net dự phòng.

## Service Worker

- `sw.js` precache `stroke-data-loader.js` và thư viện HanziWriter.
- Dữ liệu nét **không** precache toàn bộ; được cache theo nhu cầu khi chữ được mở lần đầu.
- Request dưới `/data/stroke-data/` dùng **cache-first**; `cache: 'reload'` bỏ qua cache.
- Chỉ cache response `200` có `content-type` JSON.
- `CACHE_NAME` phải được bump cùng lúc với phiên bản dữ liệu.

## Cập nhật dữ liệu

1. Chạy `python3 tools/vendor_stroke_data.py` (tải và xác minh tarball), hoặc `--tarball <path>` khi đã có tarball.
2. Đổi thư mục phiên bản (`v2.0.1` → phiên bản mới), cập nhật `stroke-data-loader.js` (`VERSION`, `LOCAL_BASE`, `CDN_BASE`) và `sw.js` (`STROKE_DATA_VERSION`, `CACHE_NAME`, URL precache).
3. Cập nhật token `sw.js?v=` trong `index.html`.
4. Chạy `python3 tools/vendor_stroke_data.py --check` và `node --test qa-tests/*.test.cjs`.

Công cụ từ chối ghi đè thư mục đã có nếu không truyền `--force`, và từ chối nếu tarball sai integrity hoặc thiếu chữ.

## Kiểm tra

```bash
python3 tools/vendor_stroke_data.py --check
node --test qa-tests/stroke-data-integrity.test.cjs qa-tests/stroke-data-loader.test.cjs
(cd data/stroke-data/v2.0.1 && sha256sum -c --quiet SHA256SUMS)
```

Bước đóng gói GitHub Pages cũng chạy `sha256sum -c` và kiểm tra đúng 3.088 tệp trước khi upload artifact.

## Giới hạn đã biết

- 3.088 chữ HSK dùng dữ liệu nội bộ; 7.872 chữ Hán khác trong CVDICT (Menu 1.1) vẫn cần CDN.
- Trong 7.872 chữ đó, 3.641 chữ không có dữ liệu nét trong gói `hanzi-writer-data`; đây là giới hạn của nguồn, không phải lỗi ứng dụng.
- `pinyin-pro` vẫn tải từ CDN; nếu CDN bị chặn, phần phiên âm có thể lỗi nhưng luyện viết vẫn hoạt động với dữ liệu nội bộ.
- Không kiểm tra SHA-256 từng tệp lúc chạy để tránh trễ; tính toàn vẹn được xác minh trong CI và bước deploy.
