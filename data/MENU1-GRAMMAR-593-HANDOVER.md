# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

Nguồn chuẩn: nhánh `data/hsk-grammar-3.0-593`, file `data/hsk-grammar-3.0-cti-2026-12-10.json`.

## Trạng thái sau QA lần 2

- Ngày cập nhật: 2026-12-11.
- Tổng cấu trúc: 593.
- Tổng câu ví dụ: 2059.
- Cấu trúc completed: 576.
- Cấu trúc needs_review: 17.
- Cấu trúc pending: 0.
- Cấu trúc in_progress: 0.
- Câu ví dụ completed: 1723.

## File chính thức

- [Dữ liệu 593 cấu trúc](./menu1-grammar-593-vi.json)
- [Tiến độ](./menu1-grammar-593-progress.json)
- [Validator](../tools/validate_menu1_grammar_593.py)
- [Báo cáo audit grammarPinyin](../../Downloads/HSK-593-BATCHES/audit-grammarPinyin-1-300.md)
- [Báo cáo QA cuối](../../Downloads/HSK-593-BATCHES/FINAL-QA-REPORT.md)

## QA lần 2

- Đã kiểm tra 18 ID cần rà soát; chuyển ID 380 sang completed vì ví dụ đầu đã có thể hiểu hợp lý trong ngữ cảnh: con lớn thì bố mẹ không còn là quyết định tuyệt đối như trước.
- 17 ID còn lại giữ needs_review do vẫn có vấn đề nguyên văn, ký hiệu phân tích hoặc bản dịch/lẫn chữ Hán.
- Đã kiểm tra 300 trường grammarPinyin; 96 trường trước đó đã được sửa và không còn chứa chữ Hán giải thích hoặc văn tiếng Việt trong trường Pinyin.
- Giữ nguyên chữ Hán nguồn của các ID cần quyết định.

## ID cần rà soát

- ID 382: Ví dụ 2 có chữ “这院” và cụm “出得/出不得” chưa rõ nghĩa. Bản dịch và Pinyin đang hiểu theo nghĩa “xuất viện được hay không”, nhưng có thể đây là lỗi nhập liệu trong nguồn (ví dụ “院” viết thay cho một danh từ khác, như “药”). Chữ Hán nguồn được giữ nguyên, không tự sửa; cần đối chiếu lại với bản gốc trước khi chốt.
- ID 462: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 464: Vietnamese câu đầu còn “đợi” không — cần đối chiếu lại (tiếng Việt lẫn “四大名著”)? Ghi chú vì câu có tên riêng và sắc thái văn viết.
- ID 465: Vietnamese câu cuối còn chữ Hán 吭 cần thay; câu 2 có thành ngữ văn nhân骚客 cần kiểm chứng cách dịch.
- ID 467: Example vi of ID467 contains several non-Vietnamese tokens / hanzi remnants — cần rà soát và dịch lại các câu này trước khi bàn giao.
- ID 470: Source example is split into two entries in upstream file; kept verbatim as separate zh entries, needs editorial merge check.
- ID 471: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 472: Source example is split into two entries in upstream file; kept verbatim as separate zh entries, needs editorial merge check.
- ID 473: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 474: Pinyin/vi of fragmented source examples (splits inherited from source) need review before final
- ID 475: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 476: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 479: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 480: Vietnamese examples contain residual source-script characters in some sentences; requires proofreading/cleanup before merge.
- ID 590: Trong câu ví dụ chứa ký hiệu phân tích i/Øi (甘草i, Øi). Giữ nguyên chữ Hán nguồn; trong Pinyin không đọc ký hiệu này. Nghĩa dịch hiểu Øi là chủ thể đã nêu trước đó, cần người kiểm tra cuối xác nhận cách trình bày.
- ID 592: Ví dụ chứa ký hiệu 【】 chỉ vị trí 省略 (承前省略) trong nguồn. Đã giữ nguyên chữ Hán; trong Pinyin không đọc 【】. Cần kiểm tra cuối xác nhận cách trình bày khi không có âm tương ứng.
- ID 593: Ví dụ chứa ký hiệu 【】 chỉ vị trí 省略 (蒙后省略) trong nguồn. Đã giữ nguyên chữ Hán; trong Pinyin không đọc 【】. Cần kiểm tra cuối xác nhận chủ ngữ bổ sung trong bản dịch.

## Rà soát grammarPinyin

- Số trường grammarPinyin đã sửa trong lần tổng hợp: 96.
- Số trường sửa thêm sau QA lần 2: 0.
- Chi tiết cũ/mới có trong báo cáo audit.
- ID 26 và ID 129 được giữ nguyên lưu ý đặc biệt.

## Tiếp tục

Chỉ xử lý các ID needs_review sau khi có căn cứ chắc chắn. Không tự sửa chữ Hán nguồn và không chuyển trạng thái chỉ để đạt số lượng.
