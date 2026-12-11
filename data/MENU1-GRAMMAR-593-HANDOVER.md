# MENU 1 – 593 CẤU TRÚC NGỮ PHÁP HSK 3.0 (VIỆT HÓA) – HANDOVER

## 1. Mục tiêu
Hoàn thiện 593 cấu trúc ngữ pháp HSK 3.0 với Pinyin + giải thích tiếng Việt + dịch câu ví dụ. Tổng 2.059 câu ví dụ. Giữ nguyên ID gốc 1–593.

## 2. Nguồn dữ liệu
- Nhánh: `data/hsk-grammar-3.0-593`
- File: `data/hsk-grammar-3.0-cti-2026-12-10.json` (593 records, 2059 examples)
- Trên main file này là PLACEHOLDER.

## 3. File đang biên soạn
- `data/menu1-grammar-593-vi.json` (chính)
- `data/menu1-grammar-593-progress.json`
- `data/MENU1-GRAMMAR-593-HANDOVER.md`
- `tools/validate_menu1_grammar_593.py`

## 4. Cấu trúc record
```json
{
  "id": 1,
  "level": 1,
  "levelLabel": "一级",
  "category": "...",
  "subcategory": "...",
  "detail": "...",
  "grammar": "...",
  "grammarPinyin": "...",
  "grammarVi": "...",
  "examples": [{"zh": "...", "pinyin": "...", "vi": "..."}],
  "reviewStatus": "completed|needs_review|in_progress|pending",
  "reviewNotes": []
}
```

## 5. Quy tắc
- Pinyin có dấu, xử lý erhua, biến điệu, đa âm theo ngữ cảnh.
- grammarVi: giải thích chức năng + vị trí + sắc thái bằng tiếng Việt tự nhiên.
- Dịch ví dụ tự nhiên, sát nghĩa, không thêm bớt.

## 6. Batch đã hoàn thành
- Batch 1: IDs 1–15 (80 examples)
- Batch 2: IDs 16–30 (38 examples)
- **Tổng: 30 / 593 cấu trúc, 118 / 2059 câu ví dụ**

## 7. Batch tiếp theo
- Bắt đầu từ **ID 31**
- Batch size: 15
- Ưu tiên hoàn thành hết level 1 (còn đến ID 70).

## 8. ID còn thiếu
- 31–593 (563 mục)

## 9. Lỗi đã biết
- Source trên main là PLACEHOLDER.
- Workspace từng bị reset; dữ liệu 1–30 đã được restore từ bản curated.

## 10. Cách chạy validator
```bash
python3 tools/validate_menu1_grammar_593.py
```

## 11. Cách tiếp tục
1. Load source từ nhánh data.
2. Biên soạn batch 15 mục từ nextBatchStartId.
3. Cập nhật vi.json + progress + handover.
4. Chạy validator.
5. Commit local hoặc dùng github___push_files.
6. Cập nhật latestCommitSha.

## Trạng thái hiện tại (2026-12-11)
- Completed: 30
- Examples done: 118
- Next ID: 31
- GitHub connector đã kết nối (owner: buivanthanh227-png)
