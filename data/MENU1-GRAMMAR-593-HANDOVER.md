# MENU 1 – VIỆT HÓA 593 CẤU TRÚC NGỮ PHÁP HSK 3.0

Nguồn chuẩn: nhánh `data/hsk-grammar-3.0-593`, file `data/hsk-grammar-3.0-cti-2026-12-10.json`.

## File làm việc
- `data/menu1-grammar-593-vi.json`: dữ liệu 593 mục, giữ nguyên cấu trúc và ví dụ tiếng Trung nguồn.
- `data/menu1-grammar-593-progress.json`: tiến độ theo ID và số ví dụ.
- `tools/validate_menu1_grammar_593.py`: validator.

## Quy tắc
Không đổi ID/chữ Hán/thứ tự ví dụ. Chỉ completed khi có Pinyin và nghĩa cấu trúc cùng Pinyin/nghĩa của mọi ví dụ. Không bịa; mục không chắc chuyển needs_review. Không sửa giao diện, Menu 18, runtime hoặc deploy.

## Tiến độ
- Tổng: 593 cấu trúc / 2059 ví dụ.
- Completed: 50 cấu trúc / 167 ví dụ.
- IDs hoàn thành: 1–50.
- Batch gần nhất: IDs 31–50.
- Pending: 543 cấu trúc / 1892 ví dụ.
- ID tiếp theo: 51.

## Ghi chú
ID 26 có hậu tố số 1/2/3 sau 呢 trong dữ liệu nguồn để phân biệt cách dùng; giữ nguyên nguyên văn và không đọc số đó trong Pinyin. IDs 28–34 là các chuỗi ví dụ nhiều cụm từ trong cùng một trường, đã dịch theo từng cụm và giữ nguyên định dạng nguồn.
