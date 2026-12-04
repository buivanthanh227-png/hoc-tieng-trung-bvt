# Kiểm thử hồi quy và hồ sơ tổng quan

## Trạng thái gần nhất

- **2026-12-04:** `node --test qa-tests/*.test.cjs` — **118 test pass, 0 fail** trên Node.js 22.
- **Build thủ công:** `python3 tools/build_site.py` đóng gói HTML shell 1.024.509 byte và JSON từ điển riêng 12.423.352 byte, gồm 122.523 mục; hai Python regression (`test_menu18_word_mapping.py` và `test_requested_ui_20261123_v2.py`) đều pass trên `site/index.html`.
- `python3 -m py_compile tools/*.py` hoàn tất; có hai `SyntaxWarning` về escape `\s` trong `tools/patch_menu18_ranking.py` chưa được sửa vì nằm ngoài phạm vi nâng cấp này.
- CI/GitHub Actions và production deploy chưa chạy từ các thay đổi chưa commit; kiểm thử Safari iOS, Chrome Android, quyền mic/camera và accessibility trên thiết bị thật vẫn chưa thực hiện.
- Chatbot: kiểm tra giao diện trên Chromium desktop/mobile; logo transparent tải đúng, tiêu đề/avatar theo breakpoint, nút mở/đóng hội thoại hoạt động. Đây là smoke test giao diện, không phải kiểm chứng chất lượng câu trả lời AI.
- [Tổng quan 17 menu và boxchat](2026-12-01-feature-overview.md) là bản giới thiệu chức năng dựa trên giao diện, mã nguồn và test có sẵn; không phải rà soát lỗi bảo mật/chất lượng toàn diện hay xác nhận mọi dịch vụ bên ngoài.
- [Bài giới thiệu tính năng để đăng Zalo](../docs/ZALO-POST-GIOI-THIEU-TINH-NANG-2026-12-01.md) tập trung vào boxchat, phân tích bộ thủ trong Menu 1 và các tiện ích Menu 3.

## Chạy kiểm thử

Yêu cầu Node.js 22; bộ test dùng `node:test` và module lõi của Node, không cần cài package bên ngoài.

```bash
node --test qa-tests/*.test.cjs
```

Lệnh này chạy toàn bộ suite tại `qa-tests/`, giống workflow `.github/workflows/sw-regression.yml`. Để chỉ chạy kiểm thử Service Worker:

```bash
node --test qa-tests/sw.test.cjs
```

Kiểm tra cú pháp các công cụ Python:

```bash
python3 -m py_compile tools/*.py
```

Tại thời điểm dọn tài liệu (2026-11-25), suite đầy đủ hoàn thành **71 test pass, 0 fail** trên Node.js 22. Đây là kết quả lịch sử tại thời điểm đó; số liệu hiện tại được ghi trong mục “Trạng thái gần nhất” ở trên. Các kết quả xác minh regression tests hiện có, không phải kiểm thử đầy đủ trên trình duyệt/thiết bị.

## Phạm vi và giới hạn

Các test kiểm tra logic Service Worker, cấu trúc banner và các hồi quy giao diện/runtime Menu 1/Menu 3 qua HTML/JavaScript. Chúng không thay thế kiểm tra trực tiếp trên Safari iOS, Chrome Android, camera, microphone, giọng đọc, accessibility, Lighthouse hoặc HTTP security headers.

## Hồ sơ lịch sử

Các báo cáo, workbook và ảnh bằng chứng được tạo cho phiên QA ngày 18/11/2026, phiên bản **V42.9.3**, đã chuyển vào [`archive/2026-11-18-V42.9.3/`](archive/2026-11-18-V42.9.3/). Đây là tài liệu lịch sử, không phải mô tả hiện trạng V42.10.24; xem README gốc để biết tính năng và triển khai hiện hành.
