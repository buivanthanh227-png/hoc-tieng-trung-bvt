# Danh mục ngữ pháp HSK 3.0

## Nguồn và phạm vi

Ứng dụng dùng tệp `data/hsk-grammar-3.0-cti-2026-12-10.json`, được cấu trúc từ bảng ngữ pháp của đề cương HSK 3.0 do Chinese Testing International (CTI) công bố. Đề cương được phát hành tháng 11/2025 và có hiệu lực từ tháng 07/2026.

Dữ liệu giữ nguyên tên nhóm, cấu trúc ngữ pháp, nội dung và câu ví dụ gốc bằng tiếng Trung. Tệp hiện **không chứa bản dịch tiếng Việt hoặc phần giải thích sư phạm do CTI cung cấp**; khi AI giải thích, phần giải thích đó là nội dung bổ sung của AI, không phải văn bản nguyên gốc của CTI.

## Số lượng đã xác minh

| Cấp độ | Số mục |
|---|---:|
| HSK 1 | 70 |
| HSK 2 | 78 |
| HSK 3 | 96 |
| HSK 4 | 95 |
| HSK 5 | 70 |
| HSK 6 | 50 |
| HSK 7–9 | 134 |
| **Tổng** | **593** |

CTI trình bày 134 mục nâng cao ở một nhóm HSK 7–9 chung. Ứng dụng giữ đúng nhóm đó, không tự chia 134 mục thành HSK 7, HSK 8 và HSK 9 khi bảng nguồn không cung cấp cách chia riêng.

## Cách sử dụng trong ứng dụng

### Menu 1 — Tra cứu công khai

- Không yêu cầu đăng nhập.
- Dùng chung tệp JSON tĩnh trong repository.
- Lọc theo HSK 1–6 hoặc HSK 7–9; có thể xem toàn bộ.
- Tìm trong cấu trúc, nhóm và câu ví dụ gốc; lọc theo nhóm ngữ pháp; phân trang.
- Không ghi dữ liệu vào hồ sơ cá nhân.

### Menu 18 — Giáo trình HSK 3.0

- Menu 18 dùng ID ngữ pháp đã kiểm chứng trong tệp dữ liệu để mở đúng mục ngữ pháp của bài học.
- Không còn kho ngữ pháp cá nhân, không lưu cấu hình `hskGrammarBank` theo tài khoản. Phần này thuộc Menu 18 AI Bot cũ và đã bị xóa ngày 2027-01-02.
- Nút “Hỏi AI về mục này” trên trang ngữ pháp gửi nguyên cấu trúc cùng câu ví dụ của mục đang xem vào AI chat dùng chung để người học yêu cầu giải thích.

## Tệp và kiểm thử

- Nguồn dữ liệu: `data/hsk-grammar-3.0-cti-2026-12-10.json`
- Menu 1 runtime: `hsk-grammar-browser.js`
- Menu 1 style: `hsk-grammar-browser.css`
- Kiểm thử dữ liệu và luồng tra cứu: `qa-tests/hsk-grammar-browser.test.cjs`
- Kiểm thử cache/offline của Service Worker: `qa-tests/sw.test.cjs`

## Nguồn tham khảo

- CTI syllabus: https://www.chinesetest.cn/syllabus
- Đề cương HSK 3.0 (PDF): https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf
- Bản CSV đối chiếu bảng ngữ pháp: https://raw.githubusercontent.com/ofou/hsk/main/语法.csv
