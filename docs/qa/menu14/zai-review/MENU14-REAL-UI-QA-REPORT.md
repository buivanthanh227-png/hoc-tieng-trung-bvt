# BÁO CÁO KIỂM THỬ GIAO DIỆN THỰC TẾ – MENU 1.4 LUYỆN VIẾT THEO THỨ TỰ NÉT

- Website: Học Tiếng Trung BVT (GitHub Pages, release V43.0)
- Ngày kiểm thử: 2027-01-01 (giờ địa phương UTC+7)
- Loại kiểm thử: kiểm thử giao diện và chức năng thực tế trên trình duyệt tự động (Playwright), có chụp ảnh và lưu kết quả thô.

---

## A. TỔNG QUAN

### A.1. Phiên bản được kiểm thử

| Hạng mục | Giá trị |
|---|---|
| Repository | `https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt` |
| Branch | `chore/menu14-hsk-stroke-data-prep` |
| Commit kiểm thử ban đầu | `f50068a3f6f41973ff776186cbcbb611a2bb9916` (head của remote branch tại thời điểm kiểm thử) |
| Commit sau khi sửa lỗi | Commit mới nằm ngay sau `f50068a` trên **cùng branch**; báo cáo này nằm trong commit đó. Danh sách file ở mục D.10. |
| `main` (không thay đổi) | `f60ffd0095d5658bb5279f75c710ff1866750203` – trước và sau khi kiểm thử |
| Website chính | `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/` – vẫn là `V43.0`, không bị thay đổi |

**Kết quả ngắn gọn:** commit `f50068a` **không sử dụng được** do một lỗi P0 (Menu 1.4 không khởi tạo trong trình duyệt). Các lỗi đã được sửa trong phạm vi Menu 1.4 và toàn bộ kiểm thử đã chạy lại trên mã đã sửa. Chi tiết ở mục D và F.

### A.2. Môi trường

| Hạng mục | Giá trị |
|---|---|
| Hệ điều hành | Linux x86_64 (Debian 13) trong sandbox, không có quyền root, không có GPU |
| Node.js | v24.24.0 |
| Playwright | 1.66.1 |
| Trình duyệt 1 – Chromium | HeadlessChrome 161.0.8219.4 (Blink) – engine kiểm thử chính |
| Trình duyệt 2 – Firefox | Mozilla Firefox 162.0 (Gecko) – kiểm tra chéo |
| Trình duyệt 3 – WebKit | **KHÔNG CHẠY ĐƯỢC**: Playwright WebKit 2413 không tạo được trang trong sandbox (không tạo được EGL display; không có quyền cài gói hệ thống). **Safari / iOS WebKit: NOT TESTED.** |
| Nguồn trang | Static server `python3 -m http.server` tại `http://127.0.0.1:8765/` phục vụ trực tiếp thư mục repo. Server này **không nén gzip**, nên số liệu mạng chậm ở mục C.6 thảm hơn GitHub Pages (GitHub Pages có gzip – đã kiểm tra bằng `curl` với `Accept-Encoding: gzip`). |
| Thiết bị thật | **Không có.** Toàn bộ kết quả là mô phỏng trình duyệt, không phải iPhone/iPad vật lý. |

### A.3. Kích thước viewport

| Thiết bị | Rộng × cao | Chế độ Playwright |
|---|---|---|
| iPhone | 390 × 844 | `isMobile: true`, `hasTouch: true`, DPR 2 |
| Tablet | 768 × 1024 | `isMobile: true`, `hasTouch: true`, DPR 2 |
| Desktop | 1366 × 768 | `hasTouch: true`, DPR 1 |

### A.4. Công cụ đã sử dụng

| Công cụ | Mục đích |
|---|---|
| Playwright (Chromium, Firefox) | Mở trang, thao tác, đo layout, chụp ảnh, ghi console lỗi / ngoại lệ JS / request thất bại / HTTP ≥ 400 |
| CDP `Input.dispatchTouchEvent` (Chromium) | Mô phỏng ngón tay: `touchStart` → `touchMove` → `touchEnd`, một điểm chạm, theo đúng tọa độ trung tuyến nét gốc |
| CDP `Network.emulateNetworkConditions` | Mô phỏng mạng chậm |
| `page.route()` | Mô phỏng mất mạng, HTTP 404, JSON sai định dạng |
| `performance.getEntriesByType('resource')` | Đo thời gian và dung lượng tải |
| Python | Đọc số nét trực tiếp từ file nét `data/stroke-data/v2.0.1/*.json` mà dự án đang dùng (nguồn đối chiếu, không tự đặt số nét) |
| Test của dự án | `tests/menu14-stroke-engine.test.cjs`, `tests/menu14-stroke-browser-global.test.cjs` (bổ sung), `qa-tests/sw.test.cjs`, `qa-tests/stroke-data-*.test.cjs`, `tools/build_menu14_hsk_stroke_index.py --check` |

### A.5. Giới hạn của kiểm thử (bắt buộc ghi rõ)

1. **Không có thiết bị thật.** Kết quả với "ngón tay" là điểm chạm mô phỏng (một điểm chạm, không có lòng bàn tay, độ ẩm, áp lực, độ trễ cảm ứng thực). Kết quả này không thay thế thử trên iPhone vật lý.
2. **Safari/iOS WebKit chưa được kiểm thử** (không chạy được WebKit trong môi trường này).
3. **Không có GPU.** Số liệu khung hình của hoạt ảnh (16,7 ms) phản ánh renderer phần mềm headless, không phản ánh máy thật.
4. **Server local không nén gzip và không có HTTP cache của GitHub Pages**; số liệu mạng chậm mang tính tương đối.
5. Nhận diện giọng nói, đăng nhập, thanh toán… không liên quan và không được kiểm thử.

---

## B. KẾT QUẢ THEO KÍCH THƯỚC (giao diện)

Bảng dưới đây là kết quả **trên mã đã sửa**. Cột cuối ghi trạng thái của commit `f50068a` để đối chiếu.

| # | Hạng mục kiểm tra | iPhone 390 | Tablet 768 | Desktop 1366 | Trước khi sửa (`f50068a`) |
|---|---|---|---|---|---|
| 1 | Menu 1 hiển thị đủ 4 mục 1.1, 1.2, 1.3, 1.4 | **PASS** – thẻ 167×92–95 px | **PASS** – thẻ 211×82–91 px (lưới 2×2) | **PASS** – thẻ 243×82 px | PASS, nhưng ở 768 px thẻ bị ép 4 cột 101 px, tiêu đề xếp 14–15 dòng (BUG-06) |
| 2 | Menu 1.4 mở đúng nội dung | **PASS** – công cụ báo "Sẵn sàng…" | **PASS** | **PASS** | **FAIL** – công cụ kẹt ở "Đang khởi tạo công cụ…" (BUG-01) |
| 3 | Không tràn ngang | **PASS** – scrollWidth = clientWidth = 390 | **PASS** – 768 = 768 | **PASS** – 1366 = 1366 | PASS |
| 4 | Không có chữ/nút/nội dung bị che khuất | **PASS** – đã rà ảnh toàn trang | **PASS** | **PASS** | FAIL trên desktop: chữ mẫu neo ở góc trên-trái, ô 459 px nhưng chữ chỉ ~236 px (BUG-04) |
| 5 | Nút đủ lớn để thao tác bằng ngón tay (≥ 44 px) | **PASS** – nút 44 px, ô nhập 44 px, dòng kết quả 66–67 px | **PASS** | **PASS** | FAIL – nút điều khiển 38 px, ô tìm kiếm/bộ lọc 42 px (BUG-09) |
| 6 | Ô tìm kiếm và bộ lọc HSK hoạt động | **PASS** – "学" → 24 kết quả đều chứa 学; lọc HSK 1 chỉ trả từ HSK 1; từ 棒 (`四级（五级）`) tìm thấy ở cả HSK 4 và HSK 5 | **PASS** | **PASS** | **FAIL** – không tra cứu được vì công cụ không khởi tạo; ngoài ra ~100 từ có cấp độ kết hợp không khớp bất kỳ cấp độ nào (BUG-03) |
| 7 | Danh sách kết quả không làm vỡ bố cục | **PASS** – 24 dòng, vùng cuộn 220 px, không tràn ngang | **PASS** – vùng cuộn 260 px | **PASS** | (không đo được trước khi sửa) |
| 8 | Khu vực chữ mẫu và luyện viết cân đối | **PASS** – 1 cột, ô 292 px, chữ lấp đầy ô | **PASS** – 1 cột, ô 378 px | **PASS** – 2 cột, ô 457 px, chữ căn giữa | FAIL – desktop chữ lệch góc; tablet ô chỉ 175 px (BUG-04) |
| 9 | Nút Xem toàn bộ / Nét trước / Nét tiếp theo hoạt động | **PASS** – chi tiết mục C.5 | **PASS** | **PASS** | **FAIL** – nút luôn ở trạng thái vô hiệu (BUG-01) |
| 10 | Không có lỗi JavaScript trong Console | **PASS** – 0 ngoại lệ, 0 lỗi console | **PASS** | **PASS** | **FAIL** – `TypeError: window.BVTMenu14StrokeEngine is not a function` ở cả 3 kích thước (BUG-01) |
| 11 | Không có lỗi tải JSON / thư viện / tài nguyên | **PASS** – 0 HTTP ≥ 400, 0 request thất bại trong luồng bình thường | **PASS** | **PASS** | PASS (các file tải đủ, nhưng không được sử dụng do BUG-01) |

Ghi chú bổ sung:

- Ảnh toàn bộ giao diện Menu 1.4 tại 3 kích thước: `docs/qa/menu14/iphone-390.png`, `tablet-768.png`, `desktop-1366.png` (và bản chụp riêng công cụ `*-menu14-tool.png`).
- Khi service worker đang hoạt động, một request trùng của chính mục (`hsk-stroke-index.v1.json`) bị hủy khi ngữ cảnh kiểm thử đóng lại (`net::ERR_ABORTED`). Trang vẫn tải đủ chỉ mục ("Sẵn sàng"); đây là hiện tượng của quá trình kiểm thử, không phải lỗi ứng dụng.

---

## C. KẾT QUẢ LUYỆN VIẾT

### C.1. Số nét đối chiếu với dữ liệu nét của dự án

Số nét được lấy từ ba nguồn và phải khớp nhau: (1) file nét `data/stroke-data/v2.0.1/<codepoint>.json` mà dự án đang dùng, (2) chỉ mục `data/menu14/hsk-stroke-index.v1.json`, (3) chữ hiển thị trên giao diện.

| Chữ | File nét | Chỉ mục | Giao diện | Kết quả |
|---|---|---|---|---|
| 人 (U+4EBA) | 2 | 2 | 2 | Khớp |
| 口 (U+53E3) | 3 | 3 | 3 | Khớp |
| 大 (U+5927) | 3 | 3 | 3 | Khớp |
| 学 (U+5B66) | 8 | 8 | 8 | Khớp |
| 好 (U+597D) | 6 | 6 | 6 | Khớp |
| 你 (U+4F60) | 7 | 7 | 7 | Khớp |

### C.2. Chức năng theo từng chữ (Chromium, cả 3 viewport – kết quả giống nhau)

| Chữ | Số nét | Tải dữ liệu nét | Hoạt ảnh "Xem toàn bộ" | Nét trước / tiếp theo | Viết đúng (phản hồi) | Viết sai (phản hồi) | Gợi ý sau 2 lần sai | Hoàn thành | Luyện lại |
|---|---|---|---|---|---|---|---|---|---|
| 人 | 2 | PASS | PASS – 2/2 nét hiển thị | PASS – Nét 1/2 → 2/2, khóa đúng hai đầu | "Chính xác nét 1. Còn 1 nét." | "Chưa đúng nét 1. Thử lại theo hướng dẫn." | PASS | PASS | PASS |
| 口 | 3 | PASS | PASS – 3/3 | PASS – 1/3 → 3/3 | "Chính xác nét 1. Còn 2 nét." | Như trên | PASS | PASS | PASS |
| 大 | 3 | PASS | PASS – 3/3 | PASS | "Chính xác nét 1. Còn 2 nét." | Như trên | PASS | PASS | PASS |
| 学 | 8 | PASS | PASS – 8/8 | PASS – 1/8 → 8/8 | "Chính xác nét 1. Còn 7 nét." | Như trên | PASS | PASS | PASS |
| 好 | 6 | PASS | PASS – 6/6 | PASS – 1/6 → 6/6 | "Chính xác nét 1. Còn 5 nét." | Như trên | PASS | PASS | PASS |
| 你 | 7 | PASS | PASS – 7/7 | PASS – 1/7 → 7/7 | "Chính xác nét 1. Còn 6 nét." | Như trên | PASS | PASS | PASS |

- Hoàn thành: trạng thái "Hoàn thành chữ 学! Số lần viết sai: 2." (2 lần sai là do kịch bản cố ý viết sai để kiểm tra phản hồi).
- Luyện lại: sau khi hoàn thành, nút đổi thành "↻ Luyện lại"; bấm nút này đưa vùng viết về trắng, trạng thái "Bắt đầu viết nét đầu tiên…", nút đổi thành "↻ Bắt đầu lại"; viết đủ số nét lần hai vẫn hoàn thành.
- Gợi ý: sau 2 lần viết sai, nét mẫu của nét kế tiếp hiện mờ màu tím trong vùng luyện viết (ảnh `func-hint-after-two-misses-iphone-390.png`).
- Hoạt ảnh: đo trong 0,6–6,2 giây (362 khung hình với 学): p95 = 16,7 ms, tối đa 16,8 ms, 0 khung > 50 ms (renderer phần mềm headless – xem giới hạn A.5).
- Cache dữ liệu nét: cùng một chữ tải lần thứ hai **không** gửi request mới (1 request cho 学 trong suốt phiên).
- Firefox 162 (kiểm tra chéo, 3 viewport): 人 tải 2 nét, viết nét 1 bằng sự kiện chạm tổng hợp → "Chính xác nét 1. Còn 1 nét."; 0 lỗi console/JS/HTTP.

### C.3. Độ chính xác khi viết bằng ngón tay (hạng mục ưu tiên cao nhất)

Phương pháp: sau khi bắt đầu luyện viết, máy tính vị trí màn hình của từng điểm trên **trung tuyến nét gốc** (tọa độ 0–1024 của Hanzi Writer) rồi gửi chuỗi chạm đúng vào đó. Nếu tọa độ cảm ứng chính xác, nét phải được chấp nhận.

| Kiểm tra | iPhone 390 | Tablet 768 | Desktop 1366 |
|---|---|---|---|
| Chạm xuống nhận đúng điểm bắt đầu | PASS | PASS | PASS |
| Kéo tạo nét liên tục | PASS – 16 điểm chạm/nét, nét hiển thị liền mạch | PASS | PASS |
| Nhấc ngón tay kết thúc nét chính xác | PASS – `touchEnd` kết thúc nét, nét được đối chiếu đúng | PASS | PASS |
| Tọa độ nét có lệch so với ngón tay không | **PASS – sai số 0 px** (đo tại 5 điểm: 15% / 50% / 85% chiều ngang × dọc) | PASS – 0 px | PASS – 0 px |
| Viết gần cạnh trái/phải/trên/dưới có bị cắt không | PASS – chạm cách mép 3 px vẫn được ghi nhận (tọa độ engine −19…1043), không mất điểm | PASS | PASS |
| Nét bị đứt khi di chuyển nhanh | PASS – chỉ 2 điểm chạm (đầu → cuối) vẫn được chấp nhận cho nét 1 của 人 và 口 | PASS | PASS |
| Trang bị cuộn ngoài ý muốn khi viết | PASS – `scrollY` không đổi khi kéo trên vùng viết (`touch-action: none`) | PASS | PASS |
| Nhầm thao tác vuốt trang thành viết | PASS – vuốt trên nền trang cuộn trang bình thường, **không** tính thành nét sai | PASS | PASS |
| Nhiều nét liên tiếp | PASS – 人 2, 口 3, 大 3, 学 8, 好 6, 你 7; 100% nét đúng ngay lần đầu, 0 lần viết lại | PASS – 100% | PASS – 100% |
| Xoay màn hình / thay đổi kích thước | PASS – 390×844 → 844×390 và → 768×1024: vùng viết đồng bộ lại (tỉ lệ 1,00), nét kế tiếp được chấp nhận, không cắt cụt (BUG-05 đã sửa) | PASS | PASS |

Ghi chú kỹ thuật: Hanzi Writer 3.5 tính điểm chạm bằng `clientX − rect.left` chia cho tỉ lệ **đã cấu hình**. Vì SVG do thư viện tạo không có `viewBox`, nội dung không bị co giãn theo CSS, nên phép chiếu chạm → nét luôn chính xác. Lỗi quan sát được ban đầu (chữ lệch góc, cắt cụt khi đổi kích thước) là lỗi **hiển thị**, không phải lỗi tọa độ chạm; đã sửa bằng `handle.fit()` (mục D).

Vùng không nhận chạm: bốn góc của ô viết được bo tròn 10 px (`border-radius`), điểm chạm rơi đúng vào góc bo không tới được SVG. Không có nội dung chữ nào nằm ở vùng này (chữ cách mép 8 px), không ảnh hưởng đến người dùng.

### C.4. Tìm kiếm và bộ lọc HSK

| Kiểm tra | Kết quả |
|---|---|
| Tìm theo chữ Hán ("学") | 24 kết quả (giới hạn hiển thị), tất cả chứa 学, nhãn "HSK 1", "HSK 2", "HSK 3", "HSK 4" |
| Lọc HSK 1 + "学" | Chỉ trả từ có nhãn "HSK 1" |
| Từ có cấp độ kết hợp: 棒 (`四级（五级）`) | Nhãn "HSK 4 · 5"; **tìm thấy khi lọc HSK 4 và khi lọc HSK 5** (trước khi sửa: không thấy ở cả hai) |
| Không có kết quả ("zzz") | "Không tìm thấy từ trong cấp độ đang chọn", 0 nút |
| Nhập trực tiếp chữ ngoài chỉ mục (𠀀) | Có nút "Luyện chữ nhập trực tiếp" |
| Từ có chữ lặp (爸爸) | Bộ chọn chữ hiển thị 2 nút 爸, chọn được từng chữ |
| Từ nhiều chữ (学习) | Bộ chọn 学 / 习, bấm 习 tải đúng "习 · N nét" |
| Danh sách kết quả | Tối đa 24 dòng, vùng cuộn riêng (220–260 px), không tràn ngang ở mọi kích thước |

### C.5. Các nút điều khiển

| Nút | Kết quả |
|---|---|
| ▶ Xem toàn bộ | Phát đủ N nét, chữ mẫu hiện đủ nét, trạng thái "Đang phát toàn bộ N nét theo thứ tự." |
| Nét tiếp theo → | Nét 1/8 → 2/8 … → 8/8; vô hiệu khi ở nét cuối |
| ← Nét trước | Lùi đúng từng nét; vô hiệu khi ở nét 1 |
| ✍ Bắt đầu luyện | Tạo vùng viết, trạng thái "Bắt đầu viết nét đầu tiên bằng ngón tay hoặc bút cảm ứng." |
| ↻ Luyện lại | Đưa vùng viết về trạng thái ban đầu; viết lại đủ nét vẫn hoàn thành |

### C.6. Hiệu năng và chế độ lỗi

Số liệu mạng local (không gzip). Trên GitHub Pages có gzip: chỉ mục 2,17 MB nén còn **~0,19 MB** khi truyền.

| Hạng mục | Kết quả |
|---|---|
| Thời gian tải chỉ mục HSK (local) | 49–73 ms sau DOMContentLoaded (DOMContentLoaded ở ~270–280 ms) |
| Thời gian tải dữ liệu nét lần đầu | ~3 ms (request 2,4 KB); từ lúc chọn chữ đến khi hiển thị ~270–430 ms |
| Cache dữ liệu nét | Có – lần tải sau không gửi request |
| Cache chỉ mục bởi service worker | Lần truy cập thứ hai: 0 byte truyền, sẵn sàng sau 117–258 ms |
| Mạng chậm (mô phỏng, local không gzip) | "Fast 3G" 1,6 Mbps: sẵn sàng sau ~33,6 s; "Slow 3G" 750 kbps: ~73 s. Trên GitHub Pages (gzip ~0,19 MB) thời gian này ngắn hơn nhiều; con số local chỉ mang tính tương đối. |
| HTTP 404/500 | 0 trong luồng bình thường ở cả 3 viewport |
| Lỗi JavaScript | 0 ngoại lệ, 0 lỗi console (sau khi sửa BUG-01) |
| Giật/đứng khi chạy hoạt ảnh | Không quan sát được: p95 16,7 ms, 0 khung > 50 ms (headless phần mềm) |
| Mất dữ liệu nét (chặn local + CDN) | Thông báo "Không tải được dữ liệu nét do mất kết nối mạng và chữ này chưa có trong bộ nhớ đệm."; nút phát/luyện viết bị khóa; mạng trở lại thì chọn chữ khác tải bình thường |
| File nét nội bộ 404 → fallback CDN | Có request tới CDN, chữ tải thành công ("大 · 3 nét") |
| Mất chỉ mục HSK | "Không tải được chỉ mục HSK: Failed to fetch", bộ đếm "Lỗi tải dữ liệu"; vẫn nhập trực tiếp chữ Hán được |
| Chỉ mục sai định dạng | "Không tải được chỉ mục HSK: … unsupported format." |

---

## D. DANH SÁCH LỖI

Mức độ: **P0** – không thể sử dụng; **P1** – chức năng quan trọng bị lỗi; **P2** – lỗi giao diện hoặc trải nghiệm; **P3** – lỗi nhỏ.

### D.1. BUG-01 (P0) – Menu 1.4 không khởi tạo trong trình duyệt – ĐÃ SỬA

- **Mô tả:** Trạng thái kẹt ở "Đang khởi tạo công cụ…", bộ đếm kẹt ở "Đang tải chỉ mục…", gõ vào ô tìm kiếm không có phản ứng, mọi nút vô hiệu.
- **Bước tái hiện:** Mở `index.html` → Menu 1 → bấm thẻ 1.4 → gõ "学" vào ô tìm kiếm. Không có kết quả; Console báo lỗi.
- **Bằng chứng:** `docs/qa/menu14/bug01-p0-before-iphone-390-stuck-initializing.png`, `bug01-p0-before-tablet-768-stuck-initializing.png`, `bug01-p0-before-desktop-1366-stuck-initializing.png`; kết quả thô `results/p0-before.json`.
- **Nguyên nhân:** `menu14-stroke-engine.js` (wrapper UMD) có hai nhánh: CommonJS export **factory**, còn nhánh trình duyệt gán **kết quả** `factory(root)` (một object đã tạo) vào `window.BVTMenu14StrokeEngine`. Nhưng `menu14-stroke-ui.js` (dòng 7) và tài liệu `docs/MENU14-STROKE-ENGINE.md` đều dùng nó như một factory: `window.BVTMenu14StrokeEngine()`. Kết quả: `TypeError: window.BVTMenu14StrokeEngine is not a function` ngay khi trang tải; script UI dừng trước khi gắn bất kỳ trình xử lý sự kiện nào. Test Node hiện có không bắt được vì môi trường Node nhận factory.
- **File bị ảnh hưởng:** `menu14-stroke-engine.js` (nguyên nhân), `menu14-stroke-ui.js` (bên gọi).
- **Phương án sửa:** Nhánh trình duyệt export factory (giống nhánh CommonJS); mặc định `root = globalThis` khi không truyền đối số. Nâng version cache của script engine trong `index.html` và `sw.js` (`menu14-engine-v1-20270101b`). Thêm test hồi quy `tests/menu14-stroke-browser-global.test.cjs` mô phỏng môi trường trình duyệt (không có `module`); test này **fail trên engine gốc** và **pass trên engine đã sửa**.

### D.2. BUG-02 (P1) – Test service worker fail trên branch, workflow deploy sẽ đỏ – ĐÃ SỬA

- **Mô tả:** Trên commit `f50068a`, `node qa-tests/sw.test.cjs` fail 2 test. Workflow `deploy-pages.yml` chạy test này, nên sẽ đỏ nếu hợp nhất nguyên trạng.
- **Bước tái hiện:** `node qa-tests/sw.test.cjs` trên `f50068a` → 2 test fail: "Application assets are versioned and cache update is controlled" và "Service Worker cache namespace and lazy assets include HSK and the AI tutor widget".
- **Bằng chứng:** Kết quả chạy test trước/sau: trước 2 fail, sau 15 pass / 0 fail (đã kiểm chứng bằng `git stash` để chạy trên commit gốc).
- **Nguyên nhân:** Branch đổi `CACHE_NAME` trong `sw.js` thành `hoc-trung-app-shell-v43-0-menu14-ui-20261231b` và chèn chỉ mục Menu 1.4 vào **đầu** mảng `RUNTIME_CACHE_FILES`, nhưng test vẫn ghim tên cũ và yêu cầu file từ điển đứng đầu mảng.
- **File bị ảnh hưởng:** `qa-tests/sw.test.cjs`, `sw.js`.
- **Phương án sửa:** Cập nhật tên cache trong test theo tên branch đã đặt; chuyển mục chỉ mục Menu 1.4 xuống cuối `RUNTIME_CACHE_FILES` để giữ nguyên thứ tự các mục cũ.

### D.3. BUG-03 (P2) – Bộ lọc HSK bỏ sót từ có nhiều cấp độ – ĐÃ SỬA

- **Mô tả:** Khoảng 100 từ trong chỉ mục có cấp độ kết hợp (ví dụ `四级（五级）`, `一级（二级）（四级）`). Bộ lọc so sánh bằng chính xác `row.level === value` nên các từ này không xuất hiện ở bất kỳ cấp độ nào.
- **Bước tái hiện:** Mở Menu 1.4 → gõ "棒" → chọn "Cấp độ HSK" = HSK 4 → không có kết quả (HSK 5 cũng không).
- **Bằng chứng:** `results/search-before.json` (`foundUnderHsk4: false`, `foundUnderHsk5: false`) và `results/search-after.json` (cả hai `true`).
- **Nguyên nhân:** `menu14-stroke-ui.js`, hàm `renderResults`: `row.level === level`.
- **File bị ảnh hưởng:** `menu14-stroke-ui.js`.
- **Phương án sửa:** Thêm `levelMatches(row, level)`: từ khớp nếu chuỗi cấp độ **chứa** cấp độ được chọn.

### D.4. BUG-04 (P2) – Chữ mẫu lệch góc trên desktop, ô viết quá nhỏ trên tablet – ĐÃ SỬA

- **Mô tả:** Trên desktop 1366, ô mẫu/luyện viết rộng ~459 px nhưng chữ chỉ chiếm ~236 px và neo ở góc trên-trái, để trống lớn bên phải và dưới. Trên tablet 768, ô viết chỉ 175 px – quá nhỏ để viết bằng ngón tay.
- **Bước tái hiện:** Mở Menu 1.4 ở 1366 px → chọn chữ 人 → quan sát ô "Chữ mẫu".
- **Bằng chứng:** `bug03-p2-before-desktop-1366-character-pinned-top-left.png` (trước), `bug03-p2-after-desktop-1366-character-fills-stage.png` (sau), `desktop-1366-menu14-tool.png`, `tablet-768-menu14-tool.png`.
- **Nguyên nhân:** `loadCharacter` giới hạn kích thước writer ở 280 px, trong khi CSS chung `.stroke-stage > svg { width:100% !important }` kéo ô theo chiều rộng panel. SVG của Hanzi Writer không có `viewBox` nên nội dung không theo ô. Lưới luyện viết 2 cột ở tablet làm panel quá hẹp.
- **File bị ảnh hưởng:** `menu14-stroke-ui.js`, `menu14-stroke-engine.js`, `index.html` (CSS).
- **Phương án sửa:** Thêm `handle.fit()` trong engine: đo kích thước SVG đang hiển thị và gọi `writer.updateDimensions()` để chữ lấp đầy ô; gọi sau khi tạo writer/quiz. Lưới luyện viết dùng 1 cột đến 1024 px.

### D.5. BUG-05 (P2) – Xoay màn hình / đổi kích thước làm chữ bị cắt cụt – ĐÃ SỬA

- **Mô tả:** Sau khi đã tải chữ, xoay từ 390×844 sang 768×1024: ô thu nhỏ còn ~175 px nhưng nét vẫn vẽ theo kích thước 280 lúc tạo → chữ mẫu và vùng luyện viết bị cắt bên phải và dưới.
- **Bước tái hiện:** iPhone 390×844 → Menu 1.4 → chọn 好 → bắt đầu luyện viết → đổi kích thước sang 768×1024.
- **Bằng chứng:** `bug04-p2-before-rotate-390-to-768-character-clipped.png` (trước), `bug04-p2-after-rotate-390-to-768-character-fits.png`, `bug04-p2-after-rotate-390-to-844x390-landscape.png` (sau).
- **Nguyên nhân:** Writer giữ kích thước lúc tạo; không có xử lý khi kích thước thay đổi.
- **File bị ảnh hưởng:** `menu14-stroke-ui.js`.
- **Phương án sửa:** `ResizeObserver` theo dõi hai ô viết và gọi `fit()` lại (dự phòng `window.resize`). Ô viết cũng được giới hạn theo chiều cao viewport (`max(260px, 100vh − 180px)`) để điện thoại xoay ngang vẫn thấy trọn ô.

### D.6. BUG-06 (P2) – Bốn thẻ 1.1–1.4 bị ép vào lưới 4 cột hẹp ở 701–1024 px – ĐÃ SỬA

- **Mô tả:** Ở 768 px, mỗi thẻ chỉ rộng 101 px; tiêu đề "TỪ ĐIỂN TIẾNG TRUNG" bị xếp thành 14–15 dòng, thẻ cao 358 px.
- **Bước tái hiện:** Mở trang ở 768×1024 → Menu 1.
- **Bằng chứng:** `bug02-p2-before-tablet-768-menu-cards-4-columns-cramped.png` (trước), `tablet-768-menu1-cards.png` (sau).
- **Nguyên nhân:** Branch đổi lưới `#panel-dict .menu1-submenu-grid` từ 3 cột thành 4 cột nhưng chỉ chuyển về 2 cột ở ≤ 700 px – đúng điểm mà thanh điều hướng bên hiện ra và làm panel hẹp.
- **File bị ảnh hưởng:** `index.html` (CSS).
- **Phương án sửa:** Dùng lưới 2×2 đến 1024 px.

### D.7. BUG-07 (P3) – Nhãn cấp độ hiển thị số Trung Quốc – ĐÃ SỬA

- **Mô tả:** Kết quả hiển thị "HSK 一", "HSK 二", "HSK 四（五级）", "HSK 一（二级）（四级）" thay vì "HSK 1", "HSK 2"…; không khớp với các lựa chọn "HSK 1…HSK 7–9" của bộ lọc.
- **Bước tái hiện:** Mở Menu 1.4 → gõ "学" hoặc chọn 好.
- **Bằng chứng:** `bug05-p3-before-iphone-390-level-labels-chinese-numerals.png` (trước), `iphone-390-menu14-tool.png` (sau: "HSK 1").
- **Nguyên nhân:** `menu14-stroke-ui.js` dùng `row.level.replace('级', '')`.
- **File bị ảnh hưởng:** `menu14-stroke-ui.js`.
- **Phương án sửa:** Thêm `levelLabel()`: "一级" → "HSK 1", "七-九级" → "HSK 7–9", "四级（五级）" → "HSK 4 · 5".

### D.8. BUG-08 (P3) – Thông báo khi mất dữ liệu nét chung chung – ĐÃ SỬA

- **Mô tả:** Khi không tải được dữ liệu nét, trạng thái chỉ ghi "Lỗi tải dữ liệu nét." thay cho thông báo hướng dẫn sẵn có của loader.
- **Bước tái hiện:** Chặn request tới `data/stroke-data/` và `cdn.jsdelivr.net` → chọn chữ 大.
- **Bằng chứng:** `func-stroke-data-unreachable-error-state.png`; `results/perf-before.json` vs `results/perf-after.json` (`failures.strokeDataDown.status`).
- **Nguyên nhân:** Loader từ chối bằng object `{code, char, attempts}` (không có `.message`); engine truyền thẳng object này nên giao diện rơi vào nhánh dự phòng.
- **File bị ảnh hưởng:** `menu14-stroke-engine.js`.
- **Phương án sửa:** `loadCharacterData` chuyển lỗi thành `Error` với thông điệp từ `BVTStrokeData.describeError()`.

### D.9. BUG-09 (P3) – Nút và ô nhập nhỏ hơn 44 px; thẻ 1.4 không có viền – ĐÃ SỬA

- **Mô tả:** Bốn nút trong bảng luyện viết cao 38 px; ô tìm kiếm và bộ chọn cấp độ cao 42 px. Thẻ 1.4 không hiện viền màu như ba thẻ còn lại.
- **Bước tái hiện:** Mở Menu 1.4 → đo kích thước nút "Xem toàn bộ", "Nét trước", "Nét tiếp theo", "Bắt đầu luyện".
- **Bằng chứng:** Kết quả đo trong `results/smoke-after-*.json` và trong báo cáo này (trước: 38 px / 42 px; sau: 44 px).
- **Nguyên nhân:** CSS chung `.stroke-panel .btn { min-height: 38px }` và quy tắc toàn cục `min-height: 42px !important` cho ô nhập trong `.panel`; `.menu1-submenu-strokes { border-color }` bị `#panel-dict .menu1-submenu-card { border: 1px solid transparent }` ghi đè.
- **File bị ảnh hưởng:** `index.html` (CSS).
- **Phương án sửa:** Quy tắc phạm vi `#menu14-stroke-tool .btn`, `#menu14-stroke-tool .field`, `#menu14-char-picker .stroke-char-button` tối thiểu 44 px; thêm `#panel-dict .menu1-submenu-strokes { border-color: #b8d5ff }`.

### D.10. OBS-01 (P3 – đề xuất, CHƯA SỬA) – Chỉ mục HSK được tải ngay khi mở trang

- **Mô tả:** Chỉ mục 2,17 MB (gzip ~0,19 MB) được tải và phân tích ngay khi mở trang cho **mọi** người dùng, kể cả khi không mở Menu 1.4. Tài liệu `docs/MENU14-STROKE-ENGINE.md` mô tả là "lazy-loaded". Service worker cũng precache file này, nên lần đầu truy cập có thể tải hai lần (trang + service worker).
- **Số liệu:** Sau DOMContentLoaded 106–108 ms là sẵn sàng trên local; mạng 750 kbps không nén: 73 s.
- **Đề xuất:** Chỉ tải chỉ mục khi người dùng mở Menu 1.4 lần đầu (hoặc `requestIdleCallback` sau khi trang ổn định), và cập nhật tài liệu cho khớp.
- **Lý do chưa sửa:** Đây là đánh đổi thiết kế về hiệu năng, không phải lỗi chức năng; cần chủ dự án quyết định.

### D.11. OBS-02 (ngoài phạm vi, ghi nhận) – Request từ điển Menu 1.1 bị hủy

Trong quá trình kiểm thử, request `data/cvdict-vi-2024-tones-122523.json` của Menu 1.1 kết thúc bằng `net::ERR_ABORTED`. Đây là hành vi có sẵn trên `main`, không liên quan Menu 1.4, không được sửa trong phạm vi này.

### D.12. Tổng hợp các file thay đổi

| File | Thay đổi |
|---|---|
| `menu14-stroke-engine.js` | Export factory ở nhánh trình duyệt; `root` mặc định `globalThis`; `handle.fit()`; lỗi loader thành thông điệp |
| `menu14-stroke-ui.js` | Gọi `fit()` sau khi tạo writer/quiz; `ResizeObserver` refit; `levelLabel()`, `levelMatches()` |
| `index.html` | Version cache engine/UI; lưới thẻ con 2×2 đến 1024 px; lưới luyện viết 1 cột đến 1024 px; giới hạn ô viết theo chiều cao viewport; kích thước chạm ≥ 44 px; viền thẻ 1.4 |
| `sw.js` | Version cache engine/UI trong precache; chuyển mục chỉ mục xuống cuối `RUNTIME_CACHE_FILES` |
| `qa-tests/sw.test.cjs` | Đồng bộ tên cache theo branch |
| `tests/menu14-stroke-browser-global.test.cjs` | MỚI – test hồi quy cho BUG-01, `fit()` và thông báo lỗi |
| `.github/workflows/menu14-stroke-index.yml` | Chạy test mới |
| `docs/MENU14-REAL-UI-QA-REPORT.md`, `docs/qa/menu14/**` | Báo cáo và bằng chứng |

Không có file dữ liệu HSK hay dữ liệu nét nào bị thay đổi (`tools/build_menu14_hsk_stroke_index.py --check` PASS).

---

## E. BẰNG CHỨNG

Thư mục `docs/qa/menu14/`:

| Nhóm | File |
|---|---|
| Ảnh toàn trang (3 kích thước) | `iphone-390.png`, `tablet-768.png`, `desktop-1366.png` |
| Ảnh công cụ Menu 1.4 | `iphone-390-menu14-tool.png`, `tablet-768-menu14-tool.png`, `desktop-1366-menu14-tool.png` |
| Ảnh thẻ Menu 1 | `iphone-390-menu1-cards.png`, `tablet-768-menu1-cards.png`, `desktop-1366-menu1-cards.png` |
| Trước khi sửa | `bug01-p0-before-*.png`, `bug02-p2-before-*.png`, `bug03-p2-before-*.png`, `bug04-p2-before-*.png`, `bug05-p3-before-*.png` |
| Sau khi sửa | `bug03-p2-after-*.png`, `bug04-p2-after-*.png` |
| Chức năng | `func-hint-after-two-misses-iphone-390.png`, `func-xue-completed-by-touch-iphone-390.png`, `func-stroke-data-unreachable-error-state.png`, `func-index-unreachable-error-state.png` |
| Kết quả thô (JSON) | `results/p0-*.json`, `results/touch-*.json`, `results/func-*.json`, `results/search-*.json`, `results/perf-*.json`, `results/smoke-after-*.json`, `results/firefox-after.json`, `results/touch-final.json`, `results/func-final-iphone.json` (xác nhận lại sau thay đổi cuối) |

---

## F. KẾT LUẬN

| Trạng thái | Áp dụng cho |
|---|---|
| **NEEDS FIX** | Commit `f50068a` nguyên trạng – có lỗi P0, Menu 1.4 không sử dụng được. |
| **READY FOR MERGE** (đề xuất, kèm điều kiện) | Mã **sau khi sửa** trong commit của báo cáo này. |

Cơ sở cho "READY FOR MERGE" sau khi sửa:

- Toàn bộ 11 hạng mục giao diện PASS ở cả 3 kích thước; 6 chữ kiểm thử đều khớp số nét với dữ liệu của dự án; luyện viết, phản hồi đúng/sai, gợi ý, luyện lại đều PASS.
- Độ chính xác cảm ứng: sai số 0 px; 100% nét đúng khi viết theo trung tuyến nét gốc ở cả 3 kích thước; xoay/thay đổi kích thước không còn cắt cụt.
- Test của dự án: `tests/menu14-stroke-engine.test.cjs` PASS; `tests/menu14-stroke-browser-global.test.cjs` PASS; `qa-tests/sw.test.cjs` 15/15 PASS; `qa-tests/stroke-data-*.test.cjs` 29/29 PASS; kiểm tra cú pháp `node --check` PASS cho `menu14-stroke-engine.js`, `menu14-stroke-ui.js`, `sw.js`; `tools/build_menu14_hsk_stroke_index.py --check` PASS.

Điều kiện còn lại trước/khi hợp nhất:

1. **Chưa kiểm thử trên Safari/iOS WebKit và trên iPhone vật lý.** Cần thử nhanh trên iPhone thật (viết 人 和 学, xoay màn hình) trước hoặc ngay sau khi hợp nhất.
2. Chủ dự án xem xét đề xuất OBS-01 (tải chỉ mục theo kiểu lazy) và chạy các workflow GitHub Actions (`menu14-stroke-index.yml`, `deploy-pages.yml`) vì môi trường kiểm thử này không chạy được GitHub Actions.
3. Quyết định hợp nhất thuộc về chủ dự án. **Không merge, không push vào `main`, không thay đổi GitHub Pages, không phát hành phiên bản mới.**

Xác nhận: branch `main` (local và remote) vẫn ở `f60ffd0095d5658bb5279f75c710ff1866750203`; website chính vẫn là V43.0; mọi thay đổi chỉ nằm trên branch `chore/menu14-hsk-stroke-data-prep`.
