# Kiểm thử và hồ sơ QA

Trang này là chỉ mục kết quả QA và cách chạy regression tests. Các báo cáo trong thư mục có ngày/phạm vi riêng; không tự động suy ra kết quả của một bản ghi lịch sử là trạng thái release hiện tại.

## Menu 1.1 — mở rộng dữ liệu nét viết — 20/12/2026

- Độ phủ nội bộ tăng từ **3.088/14.398 (21,45%)** lên **9.796/14.398 (68,04%)**; bổ sung 6.356 chữ từ `hanzi-writer-data@2.0.1` và 352 chữ từ AnimCJK.
- UI dùng cả cột giản thể và phồn thể, nhận chữ astral, và hiển thị trạng thái thiếu dữ liệu rõ ràng.
- `python3 tools/vendor_stroke_data.py --check` và `sha256sum -c` đạt cho 9.796 file; `node --test qa-tests/*.test.cjs` đạt **495/495**.
- Merge commit [`95c3568`](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/commit/95c35688d05a6610cc515e08facd10329e35cd48); workflow deploy `50606764207` thành công; production xác nhận V43.0 và manifest 9.796 chữ.
- [Báo cáo mở rộng](menu11-stroke-expansion-2026-12-20/MENU11-STROKE-EXPANSION-REPORT.md) · [Audit gốc](menu11-stroke-audit-2026-12-20/MENU11-STROKE-AUDIT-REPORT.md)
- Còn **4.602 chữ** chưa có nguồn nét có giấy phép; danh sách đầy đủ trong `menu11-stroke-final-missing.md`. Các tệp CSV kiểm toán của đợt này đã được dọn khỏi repository ngày 2027-01-02; số liệu tổng hợp vẫn còn trong các báo cáo và `menu11-stroke-final-coverage.json`.

## HSK 3.0 — tích hợp và giao diện duyệt gọn — 05/12/2026

- Bộ kiểm thử Node.js 22.23.4: `node --test qa-tests/*.test.cjs` — **144 đạt, 0 lỗi**; có regression cho 10 từ/trang, bố cục Hán tự–Pinyin–nghĩa cùng hàng, nút tra cứu bên dưới và ba màu chữ riêng.
- Giao diện production: card HSK thu gọn, đáp ứng trên màn hình nhỏ; nghĩa dài giới hạn hai dòng, nhãn nghĩa chưa khớp được rút gọn và vẫn có giải thích trợ năng.
- Kiểm tra tĩnh tại working copy: `node --check` cho module và test, JSON dataset hợp lệ, `python3 -m py_compile tools/*.py` và `git diff --check` đều đạt.
- Snapshot CTI có 11.000 mục; các nhóm cấp chính lần lượt là 300, 200, 500, 1.000, 1.600, 1.800 và 5.600. Đối chiếu CVDICT cho 10.727 nghĩa khớp chính xác (97,52%); 273 mục chưa có nghĩa đủ chắc chắn nên không tự gán nghĩa.
- Commit giao diện [`95b3ada`](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/commit/95b3ada24c735fee4ad4ca229fbee4c76a406ec5): [workflow regression](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47530352321) và [workflow GitHub Pages](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/47530352363) hoàn tất thành công.
- Production `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/`: HTTP 200 cho trang, module HSK và dataset; xác nhận CSS mới, `PAGE_SIZE = 10` và dataset có đúng 11.000 mục.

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
