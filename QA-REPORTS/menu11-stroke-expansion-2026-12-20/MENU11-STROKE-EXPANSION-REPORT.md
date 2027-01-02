# BÁO CÁO MỞ RỘNG ĐỘ BAO PHỦ DỮ LIỆU NÉT VIẾT — MENU 1.1

- **Ngày hoàn tất:** 2026-12-20
- **Repository:** `buivanthanh227-png/hoc-tieng-trung-bvt`
- **Nhánh triển khai:** `feat/menu11-stroke-expansion-20261220`
- **Commit code:** `f92a6a3bf3bff64377843b8342ee53190436dcce`
- **Commit merge:** `95c35688d05a6610cc515e08facd10329e35cd48`
- **Phiên bản:** V43.0
- **Production:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Trạng thái:** đã triển khai qua GitHub Pages và đã kiểm tra production.

## 1. Kết luận điều hành

Menu 1.1 có **14.398 chữ Hán duy nhất** trong CVDICT (hợp của headword giản thể và phồn thể, không đếm theo 122.523 bản ghi).

Sau thay đổi, **9.796 chữ (68,04%)** có dữ liệu nét nội bộ hợp lệ, tăng từ **3.088 chữ (21,45%)**. Đã bổ sung **6.708 chữ**:

- **6.356 chữ** lấy nguyên byte từ `hanzi-writer-data@2.0.1`.
- **352 chữ** tuyển chọn từ AnimCJK commit `5bcfadee2ecdea8f87bea22fef6985017b116191`.

**4.602 chữ (31,96%)** vẫn chưa có dữ liệu nét. Tất cả các chữ này đã được kiểm tra lại trên CDN `hanzi-writer-data@2.0.1` và đều trả HTTP 404; không có nguồn nét có giấy phép rõ ràng để bổ sung. Không có chữ nào còn ở trạng thái "chỉ có CDN" sau khi đã nhập dữ liệu.

## 2. Bảng tổng hợp bắt buộc

### 2.1. Trước thay đổi (audit gốc ngày 20/12/2026)

| Nhóm | Số chữ | Tỷ lệ |
|---|---:|---:|
| Tổng chữ Hán duy nhất | 14.398 | 100,00% |
| Có dữ liệu nội bộ hợp lệ | 3.088 | 21,45% |
| Chỉ có dữ liệu CDN hợp lệ | 6.356 | 44,15% |
| Không có dữ liệu ở cả hai nguồn | 4.954 | 34,41% |
| Dữ liệu JSON không hợp lệ | 0 | 0,00% |
| Lỗi mạng/timeout/chưa xác minh | 0 | 0,00% |

Tỷ lệ bao phủ thực tế trước thay đổi (nội bộ hoặc CDN): **9.444/14.398 = 65,59%**.

### 2.2. Sau thay đổi (production V43.0)

| Nhóm | Số chữ | Tỷ lệ |
|---|---:|---:|
| Tổng chữ Hán duy nhất | 14.398 | 100,00% |
| Có dữ liệu nội bộ hợp lệ | 9.796 | 68,04% |
| Chỉ có dữ liệu CDN hợp lệ | 0 | 0,00% |
| Không có dữ liệu ở cả hai nguồn | 4.602 | 31,96% |
| Dữ liệu JSON không hợp lệ | 0 | 0,00% |
| Lỗi mạng/timeout/chưa xác minh | 0 | 0,00% |

Ghi chú: CDN vẫn là nguồn dự phòng khi file nội bộ lỗi hoặc thiếu, nhưng không còn chữ nào chỉ có CDN. 9.796 chữ nội bộ cũng có thể tải từ CDN; con số "chỉ có CDN" bằng 0 vì tất cả chữ CDN hợp lệ đã được đưa vào repository.

## 3. Thay đổi thực tế

| Nguồn | Số chữ | Thành phần |
|---|---:|---|
| HSK 3.0 baseline giữ nguyên | 3.088 | Byte-identical; checksum nhóm HSK không đổi |
| `hanzi-writer-data@2.0.1` bổ sung | 6.356 | 4.231 chữ thuộc picker giản thể BMP + 2.125 chữ chỉ có phồn thể |
| AnimCJK bổ sung | 352 | 323 chữ thuộc picker + 28 chữ chỉ có phồn thể + 1 chữ astral `𠈌` |
| **Tổng có dữ liệu nội bộ** | **9.796** | 9.444 file từ gói chính + 352 file AnimCJK |

Checksum nhóm HSK vẫn là `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72`. Không có file HSK gốc nào bị thay đổi nội dung.

## 4. Độ bao phủ theo nhóm chữ

| Nhóm | Tổng | Có nội bộ | Còn thiếu | Tỷ lệ nội bộ |
|---|---:|---:|---:|---:|
| Picker giản thể BMP (audit gốc) | 10.960 | 7.642 | 3.318 | 69,73% |
| Chữ astral ngoài BMP (UI mới đã nhận) | 22 | 1 | 21 | 4,55% |
| **Tổng picker giản thể sau sửa UI** | **10.982** | **7.643** | **3.339** | **69,60%** |
| Chữ chỉ có ở cột phồn thể | 3.416 | 2.153 | 1.263 | 63,03% |
| HSK 3.0 | 3.088 | 3.088 | 0 | 100,00% |
| **Toàn bộ CVDICT** | **14.398** | **9.796** | **4.602** | **68,04%** |

Ba nhóm picker BMP, astral và chỉ phồn thể không giao nhau: `10.960 + 22 + 3.416 = 14.398`.

## 5. Phân biệt giản thể, phồn thể và codepoint

Mỗi chữ được xử lý theo codepoint Unicode, không gộp giản thể với phồn thể:

| Chữ | Codepoint | Vai trò | Số nét | Nguồn |
|---|---|---|---:|---|
| 县 | U+53BF | Giản thể | 7 | `hanzi-writer-data@2.0.1` |
| 縣 | U+7E23 | Phồn thể | 16 | `hanzi-writer-data@2.0.1` |
| 吃 | U+5403 | Giản thể | 6 | `hanzi-writer-data@2.0.1` |
| 喫 | U+55AB | Dị thể/pha | 12 | `hanzi-writer-data@2.0.1` |
| 鹟 | U+9E5F | Giản thể | 15 | AnimCJK |
| 鶲 | U+9DB2 | Phồn thể | 21 | AnimCJK |
| 𠈌 | U+2020C | Astral (Extension B) | 8 | AnimCJK; file `2020C.json` |
| 牂 | U+7242 | Giản thể | 10 | AnimCJK |

Tên file là mã codepoint in hoa, tối thiểu 4 chữ số; chữ astral dùng 5 chữ số. Loader không dùng tên chữ, không dùng pinyin và không thay thế chữ này bằng dữ liệu chữ khác.

## 6. Phương pháp kiểm tra

1. **Trích xuất đúng logic Menu 1.1:** đọc `data/cvdict-vi-2024-tones-122523.json`, áp dụng `mergeRows()` (bỏ bản ghi thiếu trường, chuẩn hóa `row[1]`, thêm 113 seed row). Seed không thêm chữ Hán mới.
2. **Lập danh sách codepoint:** lấy hợp các ký tự Han trong `row[0]` và `row[1]`, khử trùng theo codepoint. Dùng regex `[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]`; không đếm bản ghi từ điển thay cho chữ duy nhất.
3. **Kiểm tra nội bộ:** với từng chữ, kiểm tra `data/stroke-data/v2.0.1/<CODEPOINT>.json`; áp dụng `validate()` của `stroke-data-loader.js` (strokes không rỗng, medians cùng độ dài, stroke bắt đầu bằng `M`, median point là cặp số hữu hạn, `radStrokes` hợp lệ).
4. **Kiểm tra CDN:** với từng chữ không có nội bộ, gọi trực tiếp `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/<URL-encoded-char>.json`; ghi HTTP status, JSON parse, strokes, medians và cấu trúc. Đã kiểm tra **toàn bộ 11.310 chữ** không có nội bộ, không chỉ lấy mẫu.
5. **Đối chiếu chéo gói chính:** tải package npm `hanzi-writer-data@2.0.1`, xác nhận 9.574 file JSON một ký tự đều hợp lệ; so khớp 9.574 hash SHA-256 với danh sách SRI của jsDelivr (0 sai lệch); 3.088 file nội bộ byte-identical với package CDN.
6. **Tuyển chọn AnimCJK:** chỉ dùng chữ đã có trong CVDICT/HSK nhưng vắng mặt trong `hanzi-writer-data`; kiểm tra đúng codepoint, `strokes`/`medians` hợp lệ, số nét khớp `kTotalStrokes` của Unihan và khớp bộ tham chiếu độc lập hzbishun khi chữ đó có trong bộ này. Không dùng dữ liệu Nhật, không sao chép nét của chữ khác.
7. **Kiểm tra production:** xác nhận `build-info.json` trỏ đúng commit merge, `manifest.json` có 9.796 chữ, các file đại diện trả 200, file thiếu trả 404, và thao tác trực tiếp trong Menu 1.1 hiển thị đúng số nét hoặc thông báo thiếu dữ liệu.

## 7. Kiểm tra và bằng chứng

### 7.1. Kiểm tra dữ liệu

- `python3 tools/vendor_stroke_data.py --check` → **PASS**: 9.796 file, 33.094.484 byte, checksum, manifest, attribution hợp lệ.
- `sha256sum -c --quiet SHA256SUMS` trong `data/stroke-data/v2.0.1/` → **PASS** toàn bộ 9.796 file.
- `node --test qa-tests/*.test.cjs` → **495 passed, 0 failed**.
- Test riêng: `stroke-data-integrity`, `stroke-data-loader`, `menu11-stroke-picker`, `sw` đều pass.
- CI của PR #152: **5/5 check thành công** (Menu 18 HSK 1-9 QA, Repository regression tests, Menu 3 mapping, Vercel, Vercel Preview Comments).
- Workflow deploy `50606764207` → **success**.

### 7.2. Kiểm tra production

- `build-info.json` trả `git_sha = 95c35688d05a6610cc515e08facd10329e35cd48`, `version = V43.0`.
- `sw.js` trả `CACHE_NAME = hoc-trung-app-shell-v43-0-stroke-local-20261220b`.
- `manifest.json` trả `characterCount = 9796`, `packageCharacterCount = 9444`, `animcjkCharacterCount = 352`.
- Các file sau trả HTTP 200 và đúng số nét: `4E01` (2), `53BF` (7), `7E23` (16), `7242` (10), `2020C` (8), `5403` (6), `55AB` (12).
- `4E12.json` (`丒`) trả HTTP 404; UI hiển thị “Chưa có dữ liệu nét cho chữ này.” và liên kết Bishun.net, nút bắt đầu luyện bị vô hiệu hóa.
- UI production với `丁青县` hiển thị 4 nút: `丁` (Giản/Phồn), `青` (Giản/Phồn), `县` (Giản thể), `縣` (Phồn thể). Chọn `縣` hiển thị **Tổng số nét: 16**.

Chi tiết máy đọc được nằm trong `menu11-stroke-production-verification.json`.

## 8. Danh sách chữ còn thiếu nét

Đầy đủ **4.602 chữ** nằm trong:

- `menu11-stroke-final-missing.csv` — đầy đủ trường: ký tự, codepoint, tên Unicode, giản thể/phồn thể, picker, tần suất, trạng thái nội bộ/CDN, HTTP status, lý do (đã được dọn khỏi repository ngày 2027-01-02).
- `menu11-stroke-final-missing.md` — bảng Markdown đầy đủ 4.602 dòng để đọc trực tiếp.

Phân bố:

| Nhóm thiếu | Số chữ |
|---|---:|
| Picker giản thể BMP | 3.318 |
| Chỉ có phồn thể | 1.263 |
| Astral ngoài BMP | 21 |
| **Tổng** | **4.602** |

Tất cả 4.602 chữ đều có `cdn_status = not_found_404`; không có lỗi mạng, timeout hoặc JSON không hợp lệ trong nhóm này.

### 8.1. 30 chữ thiếu nét có tần suất headword cao nhất

| Chữ | Codepoint | Tần suất | Giản thể | Phồn thể | Picker 1.1 |
|---|---|---:|---|---|---|
| 鶥 | U+9DA5 | 145 | no | yes | no |
| 鴝 | U+9D1D | 43 | no | yes | no |
| 鵐 | U+9D50 | 33 | no | yes | no |
| 鷚 | U+9DDA | 24 | no | yes | no |
| 鵙 | U+9D59 | 13 | yes | yes | yes |
| 䳭 | U+4CED | 12 | yes | yes | yes |
| 䴓 | U+4D13 | 12 | yes | no | yes |
| 潁 | U+6F41 | 12 | no | yes | no |
| 靄 | U+9744 | 12 | no | yes | no |
| 鳾 | U+9CFE | 12 | no | yes | no |
| 礫 | U+792B | 10 | no | yes | no |
| 鳽 | U+9CFD | 10 | yes | yes | yes |
| 鵟 | U+9D5F | 10 | yes | yes | yes |
| 鸌 | U+9E0C | 10 | no | yes | no |
| 䴘 | U+4D18 | 9 | yes | no | yes |
| 䴙 | U+4D19 | 9 | yes | no | yes |
| 灤 | U+7064 | 9 | no | yes | no |
| 𫛭 | U+2B6ED | 9 | yes | no | no |
| 腘 | U+8158 | 8 | yes | no | yes |
| 諍 | U+8ACD | 8 | no | yes | no |
| 囁 | U+56C1 | 7 | no | yes | no |
| 鍍 | U+934D | 7 | no | yes | no |
| 鐫 | U+942B | 7 | no | yes | no |
| 闍 | U+95CD | 7 | no | yes | no |
| 鯁 | U+9BC1 | 7 | no | yes | no |
| 鶿 | U+9DBF | 7 | no | yes | no |
| 㹴 | U+3E74 | 6 | yes | yes | yes |
| 簍 | U+7C0D | 6 | no | yes | no |
| 肏 | U+808F | 6 | yes | yes | yes |
| 鈸 | U+9238 | 6 | no | yes | no |

Danh sách đầy đủ không chỉ 30 chữ này; xem hai file ở trên.

## 9. Giới hạn và điều chưa xác minh

- **4.602 chữ vẫn thiếu nét.** Đây là giới hạn nguồn có giấy phép rõ ràng, không phải lỗi ứng dụng. CDN `hanzi-writer-data@2.0.1` trả 404 cho tất cả; không có nguồn thay thế đủ điều kiện về giấy phép/chất lượng.
- **21 chữ astral vẫn thiếu**, gồm các chữ ngoài BMP không có trong AnimCJK hoặc có dữ liệu không đạt kiểm tra.
- **Kiểm tra UI production chỉ dùng mẫu đại diện**, không bấm thử toàn bộ 9.796 chữ. Toàn bộ file được kiểm tra tự động bằng checksum, JSON schema và loader test.
- **Trình duyệt headless thiếu font CJK** nên nhãn HTML hiển thị ô vuông; hoạt ảnh nét trên canvas vẫn hiển thị đúng. Đây là giới hạn môi trường kiểm tra, không phải lỗi production.
- **Không xác minh tải lại offline trong harness headless**; logic Service Worker được kiểm tra bằng unit test và workflow deploy. Không tuyên bố đã kiểm tra offline trên thiết bị thật.
- **AnimCJK 352 chữ** được kiểm tra tự động về codepoint, hình học, số nét Unihan/hzbishun; chưa kiểm tra thủ công từng nét với chuyên gia.
- **Không thay đổi** dữ liệu HSK 11.000 từ, ngữ pháp 593 cấu trúc, 17 menu còn lại, phiên bản V43.0, loader, Service Worker logic hoặc logic HanziWriter.

## 10. Tệp báo cáo

| Tệp | Nội dung |
|---|---|
| `menu11-stroke-final-coverage.json` | Tổng hợp máy đọc được: trước/sau, nguồn, độ phủ, phân bố thiếu |
| `menu11-stroke-final-all.csv` | 14.398 dòng, mỗi chữ một dòng, đầy đủ trạng thái nội bộ/CDN (đã được dọn khỏi repository ngày 2027-01-02) |
| `menu11-stroke-final-missing.csv` | 4.602 chữ còn thiếu, kèm lý do và HTTP status (đã được dọn khỏi repository ngày 2027-01-02) |
| `menu11-stroke-final-missing.md` | Danh sách Markdown đầy đủ 4.602 chữ |
| `menu11-stroke-final-imported.csv` | 6.708 chữ đã bổ sung, kèm nguồn và số nét (đã được dọn khỏi repository ngày 2027-01-02) |
| `menu11-stroke-production-verification.json` | Bằng chứng kiểm tra production |
| `MENU11-STROKE-EXPANSION-REPORT.md` | Báo cáo này |

## 11. Kết luận

Đã hoàn tất mở rộng dữ liệu nét cho Menu 1.1 từ **3.088** lên **9.796 chữ**, tương đương **68,04%** tập 14.398 chữ Hán duy nhất. Đã sửa UI để dùng cả cột giản thể và phồn thể, nhận chữ astral và hiển thị trạng thái thiếu dữ liệu rõ ràng. Đã kiểm tra tự động toàn bộ dữ liệu, chạy test, merge, deploy và xác minh production.

**4.602 chữ còn thiếu không thể bổ sung từ hai nguồn hiện có.** Báo cáo dừng ở đây; không tự triển khai phương án dữ liệu bổ sung ngoài phạm vi đã được giao.
