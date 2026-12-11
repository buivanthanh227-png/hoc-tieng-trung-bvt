# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

## Mục tiêu
Hoàn thiện 593 cấu trúc và toàn bộ 2,059 câu ví dụ; giữ nguyên ID 1–593 và từng câu tiếng Trung gốc.

## Nguồn chuẩn
- Nhánh: `data/hsk-grammar-3.0-593`
- File: `data/hsk-grammar-3.0-cti-2026-12-10.json`

## File làm việc
- `data/menu1-grammar-593-vi.json`: dữ liệu đầy đủ 593 mục; các mục chưa xử lý có trạng thái pending và trường dịch/Pinyin để trống.
- `data/menu1-grammar-593-progress.json`: tiến độ chính xác.
- `data/MENU1-GRAMMAR-593-HANDOVER.md`: hướng dẫn bàn giao.
- `tools/validate_menu1_grammar_593.py`: validator hiện có.

## Quy tắc
1. Không thay đổi ID, chữ Hán, cấu trúc hay thứ tự câu ví dụ nguồn.
2. Mỗi mục chỉ được completed khi có Pinyin và giải thích tiếng Việt cho cấu trúc, đồng thời mọi câu ví dụ đều có Pinyin và bản dịch tự nhiên.
3. Không bịa câu ví dụ; không dịch máy móc; dùng needs_review khi chưa chắc.
4. Làm batch nhỏ, cập nhật JSON + progress + handover trong cùng đợt commit.
5. Không sửa giao diện, Menu 18, các menu khác hoặc deploy trong công việc dữ liệu này.

## Trạng thái đã xác minh
- Tổng cấu trúc: 593.
- Tổng ví dụ gốc: 2059.
- Đã biên soạn: IDs 1–5 (5 cấu trúc, 17 ví dụ).
- Còn pending: IDs 6–593 (588 cấu trúc, 2042 ví dụ).
- ID tiếp theo: 6.

## Cấu trúc mỗi record
`id, level, levelLabel, category, subcategory, detail, grammar, grammarPinyin, grammarVi, examples[{zh,pinyin,vi}], reviewStatus, reviewNotes`.
