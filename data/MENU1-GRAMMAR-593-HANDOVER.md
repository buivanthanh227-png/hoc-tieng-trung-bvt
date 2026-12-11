# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

Nguồn chuẩn: nhánh `data/hsk-grammar-3.0-593`, file `data/hsk-grammar-3.0-cti-2026-12-10.json`.

## Trạng thái đồng bộ 2026-12-12

- Ngày cập nhật: 2026-12-12.
- Tổng cấu trúc: 593.
- Tổng câu ví dụ: 2057.
- Cấu trúc completed: 589.
- Cấu trúc needs_review: 4.
- Cấu trúc pending: 0.
- Cấu trúc in_progress: 0.
- Câu ví dụ completed: 1925.
- Câu ví dụ chưa completed (thuộc 4 ID needs_review): 132.
- Nguồn số liệu: `tools/validate_menu1_grammar_593.py` đếm trực tiếp trường `reviewStatus` trong `menu1-grammar-593-vi.json`; khớp với metadata của file dữ liệu và `menu1-grammar-593-progress.json` (`completedIds`/`needsReviewIds`).

## File chính thức

- [Dữ liệu 593 cấu trúc](./menu1-grammar-593-vi.json)
- [Tiến độ](./menu1-grammar-593-progress.json)
- [Validator](../tools/validate_menu1_grammar_593.py)
- [Báo cáo audit grammarPinyin](../../Downloads/HSK-593-BATCHES/audit-grammarPinyin-1-300.md)
- [Báo cáo QA cuối](../../Downloads/HSK-593-BATCHES/FINAL-QA-REPORT.md)

## QA lần 2 (lịch sử)

- Đã kiểm tra 18 ID cần rà soát; chuyển ID 380 sang completed vì ví dụ đầu đã có thể hiểu hợp lý trong ngữ cảnh: con lớn thì bố mẹ không còn là quyết định tuyệt đối như trước.
- Đã kiểm tra 300 trường grammarPinyin; 96 trường trước đó đã được sửa và không còn chứa chữ Hán giải thích hoặc văn tiếng Việt trong trường Pinyin.
- Giữ nguyên chữ Hán nguồn của các ID cần quyết định.
- Lưu ý: danh sách 17 ID needs_review ở bản cũ của tài liệu này đã lạc hậu. Theo rà soát dữ liệu hiện tại (trường `reviewStatus` + `reviewNotes` trong `menu1-grammar-593-vi.json`, đối chiếu `menu1-grammar-593-progress.json`), chỉ còn 4 ID ở trạng thái `needs_review` như dưới đây; các ID 462, 464, 465, 467, 471, 473, 475, 476, 479, 480, 590, 592, 593 hiện đã ở trạng thái completed trong dữ liệu.

## ID cần rà soát (hiện tại)

- ID 382: Cụm “这院/出得/出不得” trong câu nguồn chưa đủ ngữ cảnh để xác nhận chắc liệu “这院” là nguồn văn gốc hay lỗi nhập liệu; cách hiểu “xuất viện hay không” vẫn là giả định chưa chứng minh. Giữ nguyên zh và chưa chốt mục này.
- ID 470: Dữ liệu có mảnh câu tách ở ví dụ 6–7; cần xem đoạn liền mạch để xác nhận bản dịch hoàn chỉnh.
- ID 472: Dữ liệu có mảnh câu tách ở ví dụ 6–7; giữ nguyên ranh giới và cần đối chiếu ngữ cảnh liền mạch trước khi completed.
- ID 474: Còn nhiều ví dụ là mảnh câu tách, gồm các cặp 3–4, 13–14, 20–21; cần đối chiếu ngữ cảnh liền mạch trước khi completed.

## Rà soát grammarPinyin

- Số trường grammarPinyin đã sửa trong lần tổng hợp: 96.
- Số trường sửa thêm sau QA lần 2: 0.
- Chi tiết cũ/mới có trong báo cáo audit.
- ID 26 và ID 129 được giữ nguyên lưu ý đặc biệt.

## Tiếp tục

Chỉ xử lý các ID needs_review sau khi có căn cứ chắc chắn. Không tự sửa chữ Hán nguồn và không chuyển trạng thái chỉ để đạt số lượng.
