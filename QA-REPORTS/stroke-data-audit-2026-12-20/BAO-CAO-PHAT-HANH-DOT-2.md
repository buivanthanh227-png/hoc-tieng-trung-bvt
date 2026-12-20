# BÁO CÁO PHÁT HÀNH ĐỢT 2 — NỘI BỘ HÓA DỮ LIỆU NÉT VIẾT HSK 3.0

**Ngày phát hành:** 2026-12-20
**Repository:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
**Website production:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
**Bản phát hành:** V43.0 (giữ nguyên)

---

## 1. Nhánh nguồn

- Nhánh: `fix/stroke-data-local-20261220`
- Commit nguồn ban đầu: `731f02471b4f88c2aa49d1a9601aeffe602e4d5e`
- Commit nguồn sau rebase: `bea2ebdb2f320befcf0af4f62e992481aca50c00`

`main` đã phát sinh commit mới `b5f988f` (PR #148 — đồng bộ kích thước canvas HanziWriter sau reflow). Nhánh được rebase lên `b5f988f`; xung đột trong `index.html` được giải quyết bằng cách giữ cả thay đổi resize của `main` và `charDataLoader` của Đợt 2. Không force push, không ghi đè thay đổi của `main`.

## 2. Pull Request

- Số PR phát hành: **#149**
- URL: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/149
- Trạng thái: **MERGED**
- Thời điểm merge: `2026-12-20T08:11:46Z`
- Phương thức: **Squash and merge**
- PR báo cáo phát hành: **#150** — https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/150

## 3. Commit trên main

- Commit squash/merge: `9bf17a04ac4af3dd90e72a925ce99cfbac5aec47`
- Tiêu đề: `Vendor HSK stroke data and HanziWriter to remove CDN dependency (#149)`
- `origin/main` sau merge: `9bf17a04ac4af3dd90e72a925ce99cfbac5aec47`

## 4. GitHub Actions

### 4.1. Kiểm tra trên Pull Request

Tất cả 6 check bắt buộc/liên quan đều thành công:

| Check | Kết quả |
|---|---|
| Repository regression tests / service-worker-tests (pull_request) | PASS — 486/486 test |
| Repository regression tests / service-worker-tests (push branch) | PASS |
| Menu 18 HSK 1-9 QA / hsk-course-tests | PASS |
| Menu 3 independent mapping validation | PASS |
| Vercel preview | PASS |
| Vercel Preview Comments | PASS |

Log regression xác nhận:

```text
# tests 486
# pass 486
# fail 0
```

Trong đó có các test mới:

- `every HSK 3.0 Hanzi has exactly one vendored stroke file`
- `all 3.088 vendored files match SHA256SUMS and have valid stroke data`
- `local HanziWriter and stroke loader are precached while stroke data stays lazy`
- `local stroke data is cached on first use and remains available offline`
- `cached stroke data is served cache-first without another network request`
- `cache reload bypasses cached stroke data and refreshes the entry`
- `service worker stroke data version matches the vendored manifest`

### 4.2. Kiểm tra trên main sau merge

Tất cả workflow chạy trên commit `9bf17a0` đều thành công:

| Workflow | Run ID | Kết quả |
|---|---:|---|
| Build and deploy Học Tiếng Trung | 50600393195 | PASS |
| Repository regression tests | 50600393226 | PASS |
| Menu 18 HSK 1-9 QA | 50600393215 | PASS |
| Menu 3 independent mapping validation | 50600393265 | PASS |

Workflow deploy đã chạy thành công các bước:

- Build annotated HSK grammar data
- Menu 18 HSK course regression
- Stroke data regression
- Package site (bao gồm kiểm tra 3.088 tệp và `sha256sum -c`)
- Upload Pages artifact
- Deploy Pages

## 5. Deployment production

- Deployment phát hành chính: **8701307088**
- Environment: `github-pages`
- Commit được deploy: `9bf17a04ac4af3dd90e72a925ce99cfbac5aec47`
- Trạng thái: `success`
- URL: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Workflow run: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/50600393195
- Deployment báo cáo: **8701368111**, commit `ca64a532c369fdc9e0244d004b946813faffd117`, trạng thái `success`

## 6. Phiên bản production

`build-info.json` trả về:

```json
{"git_sha":"9bf17a04ac4af3dd90e72a925ce99cfbac5aec47","version":"V43.0"}
```

- Commit production khớp commit `main`: **đúng**
- Phiên bản: **V43.0** — không đổi
- Không có phiên bản mới ngoài yêu cầu

## 7. Kiểm tra tài nguyên production

Các tài nguyên trả HTTP `200`:

| Tài nguyên | Kết quả |
|---|---|
| `stroke-data-loader.js` | 200 |
| `vendor/hanzi-writer-3.5.0.min.js` | 200 |
| `data/stroke-data/v2.0.1/4F60.json` | 200 |
| `data/stroke-data/v2.0.1/54C0.json` | 200 |
| `data/stroke-data/v2.0.1/SHA256SUMS` | 200 |
| `sw.js` | 200 |
| `index.html` | 200 |

`index.html` production tham chiếu đúng:

```html
<script src="./vendor/hanzi-writer-3.5.0.min.js?v=hw-3-5-0-20261220a"></script>
<script src="./stroke-data-loader.js?v=stroke-local-v2-0-1-20261220a"></script>
```

`sw.js` production có:

```js
const CACHE_NAME = 'hoc-trung-app-shell-v43-0-stroke-local-20261220a';
const STROKE_DATA_VERSION = '2.0.1';
```

Không có lỗi base path GitHub Pages.

## 8. Kiểm tra Menu 1.2

Đã chạy Chromium headless trên website production, chặn toàn bộ request `cdn.jsdelivr.net/npm/hanzi-writer-data`:

| Chữ | Số nét hiển thị | Nguồn dữ liệu |
|---|---:|---|
| 你 | 7 | `data/stroke-data/v2.0.1/4F60.json` |
| 好 | 6 | `data/stroke-data/v2.0.1/597D.json` |
| 哀 | 9 | `data/stroke-data/v2.0.1/54C0.json` |
| 求 | 7 | `data/stroke-data/v2.0.1/6C42.json` |

Kết quả:

- Mẫu nét xuất hiện cho cả 4 chữ.
- Số nét khớp dữ liệu nguồn.
- Không có request dữ liệu nét đến CDN.
- Không có lỗi JavaScript trên trang.
- SHA-256 của 4 tệp tải từ production khớp tệp nội bộ.

## 9. Kiểm tra Menu 7 và Menu 12

- Menu 7 — chọn nguồn HSK 1, chế độ viết, tra `你好`: hiển thị `Chữ 你 · 7 nét`; mẫu nét hoạt động.
- Menu 12 — mở bộ thủ đầu tiên: canvas hoạt ảnh nét được tạo thành công.
- Không có lỗi JavaScript.

## 10. Kiểm tra offline và CDN fallback

### Offline

Đã tải trang và mở mẫu nét trước, sau đó bật chế độ offline thật của Chromium và reload:

- `你好`: PASS — vẫn hiển thị 7 nét từ cache.
- `哀求`: PASS — vẫn hiển thị 9 nét từ cache.
- App shell và dữ liệu nét đã cache vẫn hoạt động sau reload offline.

### CDN fallback

- Trên production, khi chặn CDN dữ liệu nét, cả 4 chữ HSK vẫn hiển thị bình thường từ dữ liệu nội bộ.
- Trong kiểm thử cục bộ trước đó, khi xóa một tệp nội bộ (`61A7.json` của chữ `憧`), loader tự động dùng CDN ghim `hanzi-writer-data@2.0.1` và hiển thị đúng 15 nét.
- Khi CDN không truy cập được nhưng dữ liệu nội bộ có, mẫu nét vẫn hiển thị bình thường.

## 11. Dữ liệu và checksum

| Hạng mục | Giá trị |
|---|---|
| Số tệp nét | **3.088** |
| Tổng dung lượng | **8.678.960 byte** |
| Đường dẫn | `data/stroke-data/v2.0.1/{MÃ_UNICODE}.json` |
| SHA-256 của `SHA256SUMS` | `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72` |
| Nguồn dữ liệu | `hanzi-writer-data@2.0.1` |
| Integrity tarball | `sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==` |
| Thư viện | `hanzi-writer@3.5.0` (MIT) |
| Giấy phép dữ liệu | Arphic Public License |

Kiểm tra cục bộ:

```text
python3 tools/vendor_stroke_data.py --check
PASS: 3088 files, 8678960 bytes, checksums and manifest verified

node --test qa-tests/*.test.cjs
tests 486
pass 486
fail 0

node --check stroke-data-loader.js
OK

git diff --check
OK
```

## 12. Vấn đề còn tồn tại

- Chưa kiểm tra trên thiết bị thật iOS/Android; chỉ kiểm tra Chromium headless trên production.
- 3.088 chữ HSK dùng dữ liệu nội bộ; 7.872 chữ Hán khác trong CVDICT (Menu 1.1) vẫn dùng CDN nếu mở mẫu nét. Trong đó 3.641 chữ không có dữ liệu nét trong gói nguồn.
- `pinyin-pro` vẫn tải từ CDN; nếu CDN bị chặn, phần phiên âm có thể lỗi nhưng luyện viết HSK vẫn hoạt động.
- Không kiểm tra SHA-256 từng tệp lúc chạy; tính toàn vẹn được xác minh trong CI và bước deploy.
- Báo cáo này được commit qua PR #150; deploy từ `main` sau PR báo cáo đã thành công (deployment 8701368111).

## 13. Xác nhận phạm vi V43.0

Đã xác nhận không thay đổi:

- Phiên bản **V43.0**.
- Dữ liệu 11.000 từ HSK 3.0 (`data/hsk-3.0-cti-2026-12-05.json`).
- 593 cấu trúc ngữ pháp (`data/hsk-grammar-3.0-cti-2026-12-10.json`).
- Thuật toán luyện viết, thứ tự nét, tọa độ nét.
- Giao diện Menu 1.2 và 17 menu còn lại.
- Menu 18 không được khôi phục hoặc thay đổi ngoài phạm vi.
- Không mở rộng thêm 9.575 chữ ngoài phạm vi HSK 3.0.

## 14. Kết luận

Đợt 2 đã hoàn tất ở mức phát hành:

- PR #149 đã merge vào `main`.
- `main` chứa đầy đủ 3.088 tệp nét, HanziWriter nội bộ, loader, checksum và giấy phép.
- CI bắt buộc PASS.
- GitHub Pages deploy thành công từ `main`.
- Website production tải và hiển thị mẫu nét từ dữ liệu nội bộ.
- Menu 1.2, Menu 7, Menu 12 hoạt động.
- Offline sau khi cache hoạt động.
- CDN fallback hoạt động.
- V43.0 được giữ nguyên.
