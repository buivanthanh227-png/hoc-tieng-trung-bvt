# Z.ai – Bằng chứng kiểm thử thực tế Menu 1.4

Thư mục này chứa báo cáo và toàn bộ bằng chứng của lượt kiểm thử giao diện/chức năng Menu 1.4 do Z.ai thực hiện.
Nội dung chỉ là tài liệu và bằng chứng; không có thay đổi mã nguồn trong commit bàn giao này.

## Phiên bản

| Hạng mục | Giá trị |
|---|---|
| Commit được kiểm thử | `f50068a3f6f41973ff776186cbcbb611a2bb9916` (branch `chore/menu14-hsk-stroke-data-prep`) |
| Commit sau khi sửa lỗi | `968786877f113c52854344c6d777bca2249247db` (cùng branch, local) |
| Kết luận | `f50068a`: **NEEDS FIX** (lỗi P0). Sau khi sửa: **READY FOR MERGE** (đề xuất; chưa kiểm thử Safari/iPhone vật lý) |

## Tệp trong thư mục

| Tệp | Nội dung |
|---|---|
| `MENU14-REAL-UI-QA-REPORT.md` | Báo cáo cuối cùng (bản sao y nguyên của `docs/MENU14-REAL-UI-QA-REPORT.md` ở commit `9687868`; các đường dẫn ảnh trong báo cáo trỏ tới `docs/qa/menu14/`, cùng các file được sao chép vào đây) |
| `menu14-qa-evidence.zip` | Toàn bộ gói bằng chứng (báo cáo + ảnh + kết quả thô) |
| `results.json` | Kết quả tổng hợp máy đọc được (tính từ các file kết quả thô) |
| `SHA256SUMS.txt` | Mã băm SHA-256 của từng file |
| `desktop-1366.png` | Ảnh toàn trang Menu 1.4 |
| `iphone-390.png` | Ảnh toàn trang Menu 1.4 |
| `tablet-768.png` | Ảnh toàn trang Menu 1.4 |
| `screenshots/` | 20 ảnh: công cụ luyện viết, thẻ Menu 1, ảnh trước/sau khi sửa lỗi, ảnh chức năng |
| `results/` | 16 file kết quả thô (JSON) của từng bộ kiểm thử |

## Ảnh trong `screenshots/`

- `bug01-p0-before-desktop-1366-stuck-initializing.png`
- `bug01-p0-before-iphone-390-stuck-initializing.png`
- `bug01-p0-before-tablet-768-stuck-initializing.png`
- `bug02-p2-before-tablet-768-menu-cards-4-columns-cramped.png`
- `bug03-p2-after-desktop-1366-character-fills-stage.png`
- `bug03-p2-before-desktop-1366-character-pinned-top-left.png`
- `bug04-p2-after-rotate-390-to-768-character-fits.png`
- `bug04-p2-after-rotate-390-to-844x390-landscape.png`
- `bug04-p2-before-rotate-390-to-768-character-clipped.png`
- `bug05-p3-before-iphone-390-level-labels-chinese-numerals.png`
- `desktop-1366-menu1-cards.png`
- `desktop-1366-menu14-tool.png`
- `func-hint-after-two-misses-iphone-390.png`
- `func-index-unreachable-error-state.png`
- `func-stroke-data-unreachable-error-state.png`
- `func-xue-completed-by-touch-iphone-390.png`
- `iphone-390-menu1-cards.png`
- `iphone-390-menu14-tool.png`
- `tablet-768-menu1-cards.png`
- `tablet-768-menu14-tool.png`

## Kết quả thô trong `results/`

- `firefox-after.json`
- `func-after.json`
- `func-before.json`
- `func-final-iphone.json`
- `p0-after.json`
- `p0-before.json`
- `perf-after.json`
- `perf-before.json`
- `search-after.json`
- `search-before.json`
- `smoke-after-desktop.json`
- `smoke-after-iphone.json`
- `smoke-after-tablet.json`
- `touch-after.json`
- `touch-before.json`
- `touch-final.json`

## Ghi chú

- Toàn bộ kết quả là **mô phỏng trình duyệt** (Chromium headless, Firefox headless), không có thiết bị thật; Safari/iOS WebKit **không** kiểm thử được.
- Số liệu mạng được đo trên server local không nén gzip; GitHub Pages có gzip (chỉ mục 2,17 MB nén còn khoảng 0,19 MB).
- Bằng chứng ở commit gốc `9687868` (`docs/qa/menu14/*.png`, `docs/qa/menu14/results/`) được giữ nguyên; thư mục này là bản bàn giao đầy đủ, bổ sung `results.json`, `README.md`, `SHA256SUMS.txt` và gói ZIP.
