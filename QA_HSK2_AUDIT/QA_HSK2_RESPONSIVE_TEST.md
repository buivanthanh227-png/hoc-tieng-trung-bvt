# QA_HSK2_RESPONSIVE_TEST — Kiểm tra tương thích thiết bị HSK 2

**Công cụ:** Chromium 156 + Playwright, emulation viewport; `is_mobile=true` cho 390px, `has_touch=true` cho 390/768.
**Ngày:** 2026-12-19
**Phạm vi:** Menu 18 → HSK 2 → danh sách bài, bài 1 (đầy đủ 11 phần), phần luyện viết, phần quiz.

---

## 1. Tổng hợp

| Kích thước | Tràn ngang | Phần tử tràn viewport | Bố cục | Kết luận |
|---|---|---|---|---|
| 1920×1080 | Không | 0 | Ổn | ĐẠT |
| 1366×768 | Không | 0 | Ổn | ĐẠT |
| 768×1024 | Không | 0 | 1 cột, đọc tốt | ĐẠT |
| 390×844 | Không | 0 | 1 cột, có điểm cần cải thiện | ĐẠT một phần |

- `document.documentElement.scrollWidth === clientWidth` ở cả 4 kích thước.
- Không có phần tử nào trong `#panel-hsk-course` hoặc `#course-lesson` vượt `right > viewport + 2` hoặc `left < -2`.

---

## 2. Đo đạc thực tế

### 2.1 Kích thước chữ (computed style)

| Thành phần | 1920 | 1366 | 768 | 390 |
|---|---:|---:|---:|---:|
| Chữ Hán từ vựng | 22px | 22px | 22px | 22px |
| Pinyin từ vựng | 11px | 11px | 11px | 11px |
| Chữ Hán bài đọc | 20px | 20px | 20px | 20px |
| Body `.course-card p` | 12px | 12px | 12px | 12px |
| Tiêu đề bài `.course-head h2` | 18px | 18px | 18px | 18px |

**Nhận xét:** pinyin 11px và body 12px là nhỏ trên mobile; chữ Hán 22px và bài đọc 20px đạt.

### 2.2 Kích thước mục tiêu cảm ứng

| Thành phần | 1920 | 1366 | 768 | 390 |
|---|---:|---:|---:|---:|
| Nút 🔊 / ✍️ trong danh sách từ | 32×30 | 32×30 | 32×30 | 30×30 |
| Nút điều hướng phần “Bài 1-x” | — | — | — | 57×36–39 |
| Nút cấp HSK | — | — | — | 168×60 |
| Modal luyện viết | — | — | — | 366×610 |
| Khung viết `#stroke-model` | — | — | — | 152×152 |

**Nhận xét:** nút 30–32px thấp hơn khuyến nghị 44×44px (WCAG 2.5.5) và chỉ trên ngưỡng tối thiểu 24×24px (WCAG 2.5.8). Trên màn hình cảm ứng, bấm 🔊/✍️ dễ trượt.

### 2.3 Bố cục từ vựng

| Kích thước | Cột từ | Ghi chú |
|---|---:|---|
| >700px | 85px | “不好意思” (4 chữ, 22px) cần ~88px → xuống 2 dòng |
| ≤700px | 75px | “不好意思” xuống 2 dòng rõ hơn |

Chỉ có **1 từ 4 chữ** trong toàn bộ HSK 2 (`不好意思`), nhưng hàng này cao gấp đôi các hàng khác.

---

## 3. Kiểm tra theo kích thước

### 3.1 1920×1080
- Danh sách 15 bài: ổn, 4 nút cấp/hàng.
- Bài 1: 11 phần hiển thị đầy đủ; không tràn.
- Ảnh: `hsk2-01-level2-list-1920.png`, `hsk2-02-lesson1-part2-vocab-1920.png`, `hsk2-resp-1920-lesson1-top.png`.

### 3.2 1366×768
- Danh sách 15 bài: ổn.
- Bài 1: 1 cột rộng, đọc tốt.
- Quiz: các lựa chọn xuống dòng hợp lý.
- Ảnh: `hsk2-resp-1366-list.png`, `hsk2-resp-1366-lesson1-top.png`, `hsk2-resp-1366-part10-quiz.png`.

### 3.3 768×1024 (tablet)
- Danh sách 15 bài: 1 cột, nút cấp 2 cột.
- Bài 1: 1 cột; phần ngữ pháp/hội thoại đọc tốt.
- “不好意思” vẫn xuống 2 dòng.
- Launcher AI che một phần hàng từ (khoảng hàng 旅游/让).
- Ảnh: `hsk2-resp-768-list.png`, `hsk2-resp-768-lesson1-top.png`.

### 3.4 390×844 (mobile)
- Danh sách 15 bài: 1 cột, không tràn.
- Nút cấp HSK 2 cột, 168×60, dễ bấm.
- Bài 1: 11 phần, cuộn dọc dài; chữ Hán đọc tốt.
- Từ vựng: cột 75px; “不好意思” xuống 2 dòng.
- Pinyin 11px khó đọc.
- Nút 🔊/✍️ 30×30px.
- Launcher AI “Trợ lý AI đa năng” che nội dung góc phải dưới.
- Modal luyện viết: 366×610, khung viết 152×152, vừa viewport; launcher AI vẫn hiện trên backdrop.
- Quiz: lựa chọn xếp dọc, bấm được.
- Ảnh: `hsk2-resp-390-list.png`, `hsk2-resp-390-lesson1-top.png`, `hsk2-resp-390-part9-writing.png`, `hsk2-resp-390-part10-quiz.png`, `hsk2-resp-390-writing-modal.png`.

---

## 4. Lỗi giao diện xác nhận

| ID | Mô tả | Mức | Ảnh |
|---|---|---|---|
| HSK2-015 | Nút 30–32px; pinyin 11px; body 12px | P2 | `hsk2-resp-390-part9-writing.png` |
| HSK2-021 | “不好意思” xuống 2 dòng | P3 | `hsk2-02-lesson1-part2-vocab-1920.png`, `hsk2-resp-390-lesson1-top.png` |
| HSK2-028 | Launcher AI che nội dung | P3 | `hsk2-resp-390-lesson1-top.png`, `hsk2-resp-390-writing-modal.png` |

---

> Ghi chú main mới: `HSK1_QA_STYLE` thêm tap target 44px nhưng chỉ áp cho `#panel-hsk-course[data-level="1"]`; HSK 2 không được hưởng style này, nên vẫn đo được 30×30px.

---

## 5. Hạn chế

- Chỉ emulation Chromium; **không có thiết bị iOS/Android thật**.
- Không kiểm tra được:
  - Tai thỏ/notch, safe-area thực tế.
  - Bàn phím ảo che input khi nhập ôn tập.
  - Cử chỉ chạm/vuốt thực tế.
  - Hiệu năng cuộn trên thiết bị yếu.
- Ảnh chụp trong môi trường headless có thể hiển thị emoji 🔊/✍️ thành ô vuông do thiếu font emoji; đây là hạn chế của môi trường chụp, không phải lỗi website.

---

## 6. Kết luận

HSK 2 **không bị tràn ngang** và **không vỡ bố cục** ở 4 kích thước. Các vấn đề còn lại là kích thước mục tiêu cảm ứng, cỡ chữ pinyin, một từ 4 chữ xuống dòng và launcher AI che nội dung — đều là P2/P3, không chặn việc học.
