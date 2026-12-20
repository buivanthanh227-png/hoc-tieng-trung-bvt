# Dữ liệu nét viết Hán tự

Tài liệu này mô tả dữ liệu nét viết dùng cho Menu 1.1 (Từ điển), Menu 1.2 (Từ vựng HSK 3.0), Menu 7 (Luyện viết Hán tự) và hoạt ảnh bộ thủ ở Menu 12.

## Phạm vi và độ phủ

- Tập đối chiếu: **14.398 chữ Hán duy nhất** xuất hiện trong `data/cvdict-vi-2024-tones-122523.json` (122.523 bản ghi) và `data/hsk-3.0-cti-2026-12-05.json` (11.000 bản ghi; 3.088 chữ duy nhất).
- Dữ liệu nội bộ: **9.796 chữ** (68,04% tập đối chiếu).
  - 9.444 chữ lấy nguyên byte từ `hanzi-writer-data@2.0.1`.
  - 352 chữ bổ sung từ AnimCJK, được tuyển chọn và kiểm tra số nét.
- Trong Menu 1.1, picker chữ Hán giản thể có **7.642 / 10.960 chữ = 69,73%** độ phủ nội bộ.
- Chữ phồn thể chỉ có ở cột phồn thể: **2.153 / 3.416 = 63,03%** độ phủ nội bộ.
- Còn **4.602 chữ** chưa có nguồn dữ liệu nét có giấy phép rõ ràng: 3.318 chữ giản thể thuộc picker, 1.263 chữ phồn thể chỉ có ở cột phồn thể và 21 chữ ngoài BMP. Danh sách đầy đủ nằm trong báo cáo kiểm toán.
- 22 chữ ngoài BMP (astral) đã được kiểm tra riêng; 1 chữ `𠈌` (U+2020C) có dữ liệu nội bộ từ AnimCJK, 21 chữ còn lại chưa có.
- Không thay đổi 3.088 tệp HSK gốc: checksum nhóm HSK vẫn là `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72`.

## Nguồn và phiên bản

| Thành phần | Giá trị |
|---|---|
| Gói chính | `hanzi-writer-data@2.0.1` |
| URL nguồn | `https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz` |
| Integrity | `sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==` |
| Số tệp từ gói chính | 9.444 (trong phạm vi CVDICT/HSK) |
| Nguồn bổ sung | [AnimCJK](https://github.com/parsimonhi/animCJK), commit `5bcfadee2ecdea8f87bea22fef6985017b116191` |
| Tệp AnimCJK | `graphicsZhHans.txt` (SHA-256 `bb8fb4e896b3148fd90d459febb8e86b0973925667e96de0d914b47989853656`), `graphicsZhHant.txt` (SHA-256 `0ef2ff93d3b9724b6bb12d2d8c805bf075e911bd0c11e69b774339808e02c7c8`) |
| Số tệp AnimCJK | 352 (323 chữ giản thể thuộc picker, 28 chữ phồn thể chỉ có ở cột phồn thể, 1 chữ astral) |
| Tổng số tệp nội bộ | 9.796 |
| Tổng dung lượng | 33.094.484 byte |
| Checksum gộp | `7a1d6dac72093e302644a149a5a554ae247de3a2742f0b7a26562ed351f6dd15` (SHA-256 của `SHA256SUMS`) |
| Thư viện | `hanzi-writer@3.5.0` (MIT), lưu tại `vendor/` |
| Giấy phép dữ liệu | Arphic Public License (`ARPHICPL.TXT`) |
| Nguồn gốc dữ liệu | Make Me a Hanzi; AnimCJK; fonts Arphic |

AnimCJK chỉ được dùng cho các chữ đã có trong CVDICT/HSK nhưng vắng mặt trong `hanzi-writer-data`. Mỗi chữ được kiểm tra:

1. Đúng codepoint Unicode, không thay thế giản thể/phồn thể.
2. `strokes` và `medians` hợp lệ, cùng số lượng, tọa độ hữu hạn.
3. Số nét khớp `kTotalStrokes` của Unihan.
4. Số nét khớp bộ tham chiếu độc lập hzbishun khi chữ đó có trong bộ này.
5. Không trùng payload với chữ khác hoặc với gói chính.

Unihan và hzbishun chỉ được dùng để đối chiếu chất lượng, không được nhập vào ứng dụng. Không có dữ liệu nào được tạo bằng cách sao chép nét của chữ khác hoặc suy diễn thứ tự nét từ hình dạng.

## Cấu trúc thư mục

```
data/stroke-data/v2.0.1/
  4E00.json              # tên tệp = mã Unicode hex in hoa
  2020C.json             # chữ ngoài BMP dùng 5 chữ số hex
  ...
  SHA256SUMS             # định dạng sha256sum, 9.796 dòng
  manifest.json          # phiên bản, nguồn, integrity, số tệp, tổng byte, danh sách codepoint
  ATTRIBUTION.txt        # ghi công gói chính, Make Me a Hanzi và AnimCJK
  ARPHICPL.TXT           # giấy phép Arphic
  ANIMCJK-ADDITIONS.json # danh sách 352 chữ bổ sung, nguồn và tiêu chí tuyển chọn
vendor/
  hanzi-writer-3.5.0.min.js
  hanzi-writer-3.5.0.LICENSE.txt
stroke-data-loader.js
tools/vendor_stroke_data.py
tools/animcjk_additions.json
```

Ánh xạ: `char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')` → `{mã}.json`. Hàm này xử lý đúng chữ BMP (4 chữ số) và astral (5 chữ số).

## Thứ tự tải

1. Cache bộ nhớ trong phiên (mỗi chữ một lần; gộp request đang bay).
2. `./data/stroke-data/v2.0.1/{mã}.json`.
3. CDN dự phòng `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/{chữ}.json`.
4. Nếu cả hai thất bại: gọi `onLoadCharDataError` với mã lỗi có kiểu.

Mỗi lần thử có timeout 8 giây. Lỗi không được cache để lần mở sau có thể thử lại.

## Chọn giản thể / phồn thể trong Menu 1.1

- Picker lấy chữ từ `row[0]` (giản thể) và `row[1]` (phồn thể), giữ đúng codepoint.
- Chữ chỉ có ở một cột hiển thị nhãn `Giản thể` hoặc `Phồn thể`.
- Chữ giống nhau ở cả hai cột chỉ hiện một nút, nhãn `Giản/Phồn`.
- Regex nhận chữ Hán gồm BMP, compatibility và Extension B trở lên; không dùng regex BMP cũ làm tiêu chí duy nhất.
- Nút active được xác định bằng `data-char`, không bằng text của nhãn.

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
- `CACHE_NAME` phải được bump cùng lúc với phiên bản dữ liệu. Cache hiện tại: `hoc-trung-app-shell-v43-0-stroke-local-20261220b`.

## Cập nhật dữ liệu

```bash
python3 tools/vendor_stroke_data.py \
  --tarball /path/to/hanzi-writer-data-2.0.1.tgz \
  --animcjk-hans /path/to/graphicsZhHans.txt \
  --animcjk-hant /path/to/graphicsZhHant.txt
```

Không truyền `--tarball` hoặc các tệp AnimCJK thì công cụ tải đúng URL/commit đã ghim và xác minh SHA-512/SHA-256. Công cụ từ chối ghi đè tệp khác nội dung nếu không có `--force`; không xóa 3.088 tệp HSK gốc.

Sau khi cập nhật dữ liệu:

1. Nếu đổi phiên bản dữ liệu, đổi thư mục (`v2.0.1` → phiên bản mới), cập nhật `stroke-data-loader.js` (`VERSION`, `LOCAL_BASE`, `CDN_BASE`) và `sw.js` (`STROKE_DATA_VERSION`, `CACHE_NAME`, URL precache).
2. Cập nhật token `stroke-data-loader.js?v=` và `sw.js?v=` trong `index.html`.
3. Chạy kiểm tra bên dưới.

## Kiểm tra

```bash
python3 tools/vendor_stroke_data.py --check
node --test qa-tests/stroke-data-integrity.test.cjs qa-tests/stroke-data-loader.test.cjs qa-tests/menu11-stroke-picker.test.cjs
(cd data/stroke-data/v2.0.1 && sha256sum -c --quiet SHA256SUMS)
```

Bước đóng gói GitHub Pages đọc `manifest.json` để kiểm tra số tệp, chạy `sha256sum -c` và xác nhận thư viện/loader trước khi upload artifact.

## Giới hạn đã biết

- 4.602 chữ Hán trong CVDICT vẫn chưa có dữ liệu nét nội bộ; 3.318 trong số đó thuộc picker giản thể của Menu 1.1. Đây là giới hạn của các nguồn có giấy phép rõ ràng, không phải lỗi ứng dụng.
- Các nguồn không được nhập vì lý do giấy phép/chất lượng: hzbishun (không có giấy phép phân phối), `hanzi-writer-data-ext` (dữ liệu tái tạo từ chữ khác), KanjiVG/AnimCJK Nhật (thứ tự nét Nhật không thay thế chuẩn Trung), các bộ ảnh stroke-order không có vector/giấy phép.
- `pinyin-pro` vẫn tải từ CDN; nếu CDN bị chặn, phần phiên âm có thể lỗi nhưng luyện viết vẫn hoạt động với dữ liệu nội bộ.
- Không kiểm tra SHA-256 từng tệp lúc chạy để tránh trễ; tính toàn vẹn được xác minh trong CI và bước deploy.
- Không tuyên bố phủ 100%; báo cáo kiểm toán ngày 20/12/2026 là nguồn số liệu cho phần còn thiếu.
