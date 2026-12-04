# Kiểm thử và hồ sơ QA

Trang này là chỉ mục kết quả QA và cách chạy regression tests. Các báo cáo trong thư mục có ngày/phạm vi riêng; không tự động suy ra kết quả của một bản ghi lịch sử là trạng thái release hiện tại.

## Baseline đã xác minh: V42.10.24

- Release ứng dụng: **V42.10.24**; commit được triển khai: [`b996fbb`](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/commit/b996fbb03112a81c1f380143cd149ef2201f7636).
- Bộ kiểm thử Node.js 22: `node --test qa-tests/*.test.cjs` — **118 đạt, 0 lỗi**.
- [Workflow GitHub Pages](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47343910205) hoàn tất thành công; bước production xác nhận đúng commit.
- Sau deploy, HTML, manifest và Service Worker của site trả HTTP 200; manifest nhận diện V42.10.24, HTML có renderer Menu 214 mới và Service Worker dùng cache namespace V42.10.24.
- Workflow chạy các regression/kiểm tra đóng gói Python liên quan. Kết quả trên là baseline release tại thời điểm kiểm tra, không phải chứng nhận mọi luồng trên mọi thiết bị.

## Chạy kiểm thử

Yêu cầu Node.js 22 trở lên; suite dùng `node:test` và các module tích hợp của Node, không cần cài package bên ngoài.

```bash
node --test qa-tests/*.test.cjs
```

Chạy riêng kiểm thử Service Worker:

```bash
node --test qa-tests/sw.test.cjs
```

Kiểm tra cú pháp toàn bộ script Python còn trong `tools/`:

```bash
python3 -m py_compile tools/*.py
```

## Phạm vi và giới hạn

Regression tests kiểm tra logic Service Worker, metadata/đóng gói, UI và một số đường xử lý Menu 1/Menu 3/chatbot. Workflow Pages có các bước kiểm tra tài nguyên sau khi deploy. Những kiểm tra này không thay thế thử nghiệm thực tế trên Safari iOS/Chrome Android, trình đọc màn hình, quyền microphone/camera, chất lượng dịch vụ AI/dịch bên ngoài hoặc đánh giá HTTP security headers. Chỉ kết luận những kiểm tra được ghi rõ trong từng báo cáo.

## Báo cáo và tài liệu

- [Tổng quan 17 menu và Trợ lý AI (2026-12-01)](2026-12-01-feature-overview.md) — tài liệu giới thiệu tính năng, không phải kiểm toán bảo mật/chất lượng đầy đủ.
- [Audit minh họa bộ thủ (2026-11-29)](2026-11-29-radical-art-audit.md) — hồ sơ quyết định và kiểm thử tại thời điểm đó; không mô tả toàn bộ thay đổi V42.10.24.
- [Checklist smoke V42.10.23 (2026-12-04)](2026-12-04-V42.10.23-release-smoke-checklist.md) — hồ sơ theo phạm vi V42.10.23; không dùng làm bằng chứng kiểm thử thiết bị cho V42.10.24.
- [Bản giới thiệu tính năng cho Zalo](../docs/ZALO-POST-GIOI-THIEU-TINH-NANG-2026-12-01.md) — nội dung truyền thông, không phải báo cáo kiểm thử.
- [Hồ sơ QA lưu trữ](archive/README.md) — các báo cáo, dữ liệu và khuyến nghị của những phiên bản cũ; giữ nguyên nhãn phiên bản và phạm vi lịch sử.