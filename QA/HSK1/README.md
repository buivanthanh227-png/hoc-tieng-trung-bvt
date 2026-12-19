# QA/HSK1 — Bộ hồ sơ kiểm toán HSK 1

Kiểm toán độc lập HSK 1 cho website **HỌC TIẾNG TRUNG BVT V43.0**.
**Không sửa mã nguồn, không sửa dữ liệu, không commit/push.**

## Đọc gì trước?

1. **`QA_HSK1_FULL_AUDIT.md`** — báo cáo đầy đủ (mục A–L), dành cho ChatGPT.
2. **`data-issues.csv`** — danh sách 57 lỗi, mở bằng Excel (UTF-8 BOM).
3. **`data-issues.json`** — cùng dữ liệu, dùng cho xử lý tự động.
4. **`screenshots/`** — ảnh minh chứng.

## Tóm tắt nhanh

| Hạng mục | Kết quả |
|---|---|
| Phiên bản / commit | V43.0 / `dc53cd2` (main) |
| Phạm vi | HSK 1: 15 bài, 300 từ, 103 dòng thoại, 47 ngữ pháp, 75 quiz, 62 recall, 62 chữ viết |
| Đối chiếu HSK 3.0 | 300/300 ID khớp bộ CTI cấp 1 |
| Lỗi P0 | 0 |
| Lỗi P1 | 1 (gloss 新 sai hoàn toàn) |
| Lỗi P2 | 22 |
| Lỗi P3 | 34 |
| Console error | 0 |
| Tràn ngang 4 viewport | Không |
| Luyện viết | 62/62 chữ tải được dữ liệu nét |
| Phát âm | Luồng TTS đúng; **chưa xác minh âm thanh** (môi trường không có voice) |

## Danh mục tệp

| Tệp | Nội dung |
|---|---|
| `QA_HSK1_FULL_AUDIT.md` | Báo cáo kiểm toán đầy đủ |
| `data-issues.csv` | 57 lỗi: ID, mức độ, vị trí, hiện tại, vấn đề, mong đợi, bằng chứng, đề xuất |
| `data-issues.json` | 57 lỗi + 9 hạng mục PASS |
| `all-lessons-render-check.json` | Kiểm tra render 15/15 bài (11 phần, số từ, quiz, recall, writing) |
| `writing-chars-test.json` | Kiểm tra 62/62 chữ luyện viết + dữ liệu nét |
| `functional-test-log.txt` | Log bấm nút, quiz, nghe hiểu, recall, điều hướng, chuyển bài |
| `mobile-test-log.txt` | Log mobile: menu, tap target, contrast, từ điển |
| `screenshots/` | Ảnh minh chứng (xem dưới) |

## Ảnh minh chứng chính

| Tệp | Minh chứng |
|---|---|
| `screenshots/desktop-1920-lesson1.png` | Desktop 1920×1080 |
| `screenshots/laptop-1366-lesson1.png` | Laptop 1366×768 |
| `screenshots/tablet-768-lesson1.png` | Tablet 768×1024 |
| `screenshots/mobile-390-lesson1.png` | Mobile 390×844 |
| `screenshots/section-words-1366.png` | Thẻ từ vựng (Hán tự, pinyin, nghĩa, metadata) |
| `screenshots/section-words-mobile.png` | Thẻ từ vựng trên mobile |
| `screenshots/section-quiz-1366.png` | Quiz cuối bài |
| `screenshots/section-header-1366.png` | Header bài học |
| `screenshots/section-header-mobile.png` | Header bài học trên mobile |
| `screenshots/writing-modal-desktop.png` | Modal luyện viết + thứ tự nét |
| `screenshots/writing-modal-mobile.png` | Modal luyện viết trên mobile |
| `screenshots/partnav-laptop.png` | **Lỗi D-018**: tiêu đề phần bị topbar che |
| `screenshots/sticky-desktop.png` | **Lỗi D-019**: menu bị topbar che khi cuộn |
| `screenshots/lesson-list-1366.png` | Danh sách 15 bài + 9 nút cấp độ (D-049) |
| `screenshots/mobile-390-lessonlist.png` | Danh sách bài trên mobile |
| `screenshots/desktop-dict-hsk1.png` | Tab từ điển HSK 1 (300 mục) |
| `screenshots/mobile-390-dict-hsk1.png` | Từ điển HSK 1 trên mobile |

## Lưu ý về môi trường kiểm thử

- Máy kiểm thử ban đầu **không có font CJK/emoji** → Hán tự hiển thị thành ô vuông.
  Đây là **hạn chế môi trường**, không phải lỗi website. Đã cài `fonts-noto-cjk` và
  `fonts-noto-color-emoji` rồi chụp lại toàn bộ ảnh.
- **Không có TTS voice** trong Chromium headless (`getVoices() = []`) → không thể
  xác minh âm thanh/thanh điệu thực tế. Chỉ xác minh được văn bản và ngôn ngữ đưa vào TTS.
- Đã xác nhận `index.html` và `data/hsk1-course-lessons.json` trên GitHub Pages
  **giống hệt byte-by-byte** với repo tại commit `dc53cd2`.

## Phạm vi

Chỉ HSK 1. Không kiểm tra nội dung HSK 2–9.
Không có tệp mã nguồn nào bị sửa. Không có commit/push/merge.

## Ghi chú bàn giao (nhánh QA)

- Nhánh bàn giao: `qa/hsk1-audit-handoff`
- Base của nhánh: `origin/main` tại thời điểm bàn giao — commit `5a86b22`
  (*Move HSK 7–9 pedagogical note to the global footer (#118)*).
- Commit được kiểm toán trong báo cáo: `dc53cd2` (V43.0). Đây là commit đang
  phát hành trên GitHub Pages tại thời điểm audit; `index.html` và
  `data/hsk1-course-lessons.json` đã được đối chiếu byte-by-byte với Pages.
- Nhánh này **chỉ thêm** thư mục `QA/HSK1/`. Không có tệp HTML/CSS/JS/JSON
  học tập nào bị sửa, đổi tên hay xóa.
- `MANIFEST.txt` liệt kê đường dẫn, dung lượng và SHA-256 của toàn bộ tệp
  hồ sơ (trừ chính `MANIFEST.txt`).
- Tổng hồ sơ: **33 tệp** (trong đó **25 ảnh**), **5.971.081 byte**
  (chưa tính `MANIFEST.txt`).
- Không có tệp nào bị thiếu tại thời điểm bàn giao.

