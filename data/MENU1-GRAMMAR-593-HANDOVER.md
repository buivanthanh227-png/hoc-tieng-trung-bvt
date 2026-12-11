# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

Nguồn chuẩn: nhánh `data/hsk-grammar-3.0-593`, file `data/hsk-grammar-3.0-cti-2026-12-10.json`.

## File
- `data/menu1-grammar-593-vi.json`: dữ liệu 593 mục, giữ nguyên câu Trung gốc.
- `data/menu1-grammar-593-progress.json`: trạng thái theo ID và số ví dụ.
- `tools/validate_menu1_grammar_593.py`: validator cấu trúc.

## Quy tắc
- Không thay ID, nội dung Hán văn nguồn hoặc thứ tự ví dụ.
- Chỉ completed khi grammarPinyin, grammarVi và toàn bộ pinyin/vi của examples đã đủ.
- Dịch tiếng Việt tự nhiên, đúng ngữ cảnh; không suy đoán. Mục chưa chắc đánh needs_review.
- Không sửa UI, Menu 18, runtime hay deploy.

## Trạng thái
- Tổng: 593 cấu trúc / 2059 câu ví dụ.
- Hoàn thành: 10 cấu trúc / 61 câu ví dụ.
- IDs hoàn thành: 1–10.
- Batch mới nhất: IDs 9–10 (24 ví dụ).
- Còn pending: 583 cấu trúc / 1998 ví dụ.
- ID tiếp theo: 11.
