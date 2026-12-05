# Kiểm thử và hồ sơ QA

Trang này là chỉ mục kết quả QA và cách chạy regression tests. Các báo cáo trong thư mục có ngày/phạm vi riêng; không tự động suy ra kết quả của một bản ghi lịch sử là trạng thái release hiện tại.

## Tích hợp HSK 3.0 — 05/12/2026

- Bộ kiểm thử Node.js 22.23.4: `node --test qa-tests/*.test.cjs` — **143 đạt, 0 lỗi**.
- Tĩnh: cú pháp `hsk-dictionary.js` và test mới, JSON dataset hợp lệ, `python3 -m py_compile tools/*.py`, ba kiểm tra Menu 1/UI trong Pages workflow và `git diff --check` đều đạt.
- Snapshot CTI có 11.000 mục; các nhóm cấp chính lần lượt là 300, 200, 500, 1.000, 1.600, 1.800 và 5.600. Đối chiếu CVDICT cho 10.727 nghĩa khớp chính xác (97,52%); 273 mục chưa có nghĩa đủ chắc chắn nên không tự gán nghĩa.
- [Workflow regression](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47529152951) và [workflow Pages](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47529152956) hoàn tất thành công cho commit [`c033bdf`](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/commit/c033bdff6119172c50ec3eb934b16a910e7cc0db).
- Sau deploy, HTTP kiểm tra trang chính, `hsk-dictionary.js` và dataset đều đạt; dữ liệu production trả về đúng 11.000 mục snapshot `2026-12-05`.

## Baseline production trước tích hợp HSK: 05/12/2026

- Nhãn phiên bản ứng dụng trong manifest: **V42.10.24**. Commit ứng dụng được production xác nhận tại baseline này là [`9052ca8`](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/commit/9052ca893f1b43b75511256334f76fc6f77579d3); commit `747ebb3` sau đó chỉ cập nhật hồ sơ QA, không đổi mã ứng dụng. Nhãn phiên bản không tự tăng theo từng commit.
- Bộ kiểm thử Node.js 22.23.4 chạy tại working copy: `node --test qa-tests/*.test.cjs` — **134 đạt, 0 lỗi**.
- [Workflow GitHub Pages](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47521393451) hoàn tất thành công và log xác nhận production đang phục vụ đúng commit `9052ca8`.
- [Workflow regression](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47521393441) trên cùng commit hoàn tất thành công.
- Kiểm tra cục bộ bổ sung: `python3 -m py_compile tools/*.py` đạt; kiểm tra HTML sơ bộ ghi nhận 496 ID và không có ID trùng.
- Các kết quả này xác nhận build/regression và một số kiểm tra tĩnh; không phải chứng nhận mọi luồng trên mọi thiết bị.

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
