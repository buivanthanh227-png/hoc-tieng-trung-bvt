# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

## Mục tiêu
Hoàn thiện 593 cấu trúc và toàn bộ 2059 câu ví dụ; giữ nguyên ID 1–593 và từng câu tiếng Trung gốc.

## Nguồn chuẩn
- Nhánh: `data/hsk-grammar-3.0-593`
- File: `data/hsk-grammar-3.0-cti-2026-12-10.json`

## File làm việc
- `data/menu1-grammar-593-vi.json` – đủ 593 mục và 2.059 ví dụ; mục chưa xử lý giữ trạng thái pending.
- `data/menu1-grammar-593-progress.json` – tiến độ.
- `tools/validate_menu1_grammar_593.py` – validator.

## Quy tắc biên soạn
- Giữ nguyên ID, chữ Hán, cấu trúc và thứ tự câu ví dụ nguồn.
- Chỉ đánh dấu completed khi Pinyin, giải thích tiếng Việt và toàn bộ Pinyin/dịch ví dụ đã hoàn tất.
- Dịch tự nhiên, sát nghĩa; không bịa ví dụ; mục không chắc chắn chuyển needs_review.
- Cập nhật dữ liệu, tiến độ và bàn giao cùng một đợt; không sửa giao diện, Menu 18 hoặc deploy.

## Tiến độ đã xác minh
- Tổng: 593 cấu trúc / 2059 ví dụ.
- Batch 1: IDs 1–5, 5 cấu trúc / 17 ví dụ.
- Batch 2: IDs 6–8, 3 cấu trúc / 20 ví dụ.
- Hoàn thành: 8/593 cấu trúc, 37/2059 ví dụ.
- Còn pending: IDs 9–593.
- ID tiếp theo: 9.
