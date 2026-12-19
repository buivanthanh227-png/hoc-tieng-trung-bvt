# QA_HSK2_FUNCTIONAL_TEST — Kiểm thử chức năng HSK 2

**Môi trường:** Chromium 156 (Playwright Python), local `http://localhost:12000/` và production `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/`
**Ngày:** 2026-12-19
**Nguyên tắc:** chỉ đánh dấu PASS khi đã thao tác thật và quan sát kết quả; không suy đoán từ mã nguồn.

---

## 1. Tổng hợp

| Trạng thái | Số lượng |
|---|---:|
| PASS | 31 |
| FAIL | 8 |
| BLOCKED | 4 |
| NOT TESTED | 2 |
| **Tổng** | **45** |

---

## 2. Bảng kiểm thử

| ID | Nhóm | Kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|
| F-01 | Điều hướng | Mở Menu 18 | Panel GIÁO TRÌNH HSK 3.0 hiển thị | Hiển thị đúng, 9 nút cấp | PASS | stageA |
| F-02 | Điều hướng | Chọn HSK 2 | Danh sách 15 bài hiện ra | 15 nút, meta “15 bài · 200 từ mới” | PASS | stageA |
| F-03 | Dữ liệu | Đếm bài | 15 bài | 15 | PASS | stageI |
| F-04 | Dữ liệu | Thứ tự/tiêu đề | 1–15 đúng thứ tự | Đúng, không lặp | PASS | stageI |
| F-05 | Hiển thị | Mở lần lượt 15 bài | Mỗi bài 11 phần | 15/15 bài đủ 11 phần | PASS | stageI |
| F-06 | Điều hướng | Nút “Bài tiếp theo” | Sang bài 2 | Sang bài 2 đúng | PASS | stageC |
| F-07 | Điều hướng | Nút “← Danh sách bài” | Về danh sách | Về danh sách | PASS | stageC |
| F-08 | Điều hướng | Nhảy phần “Bài 1-5” | Cuộn tới phần 5, nút active | Đúng | PASS | stageN |
| F-09 | Dữ liệu | Đếm từ mỗi bài | 12–16 | 12–16, tổng 200 | PASS | stageI |
| F-10 | Âm thanh | 🔊 một từ vựng | TTS đọc từ | `speechSynthesis.speak('帮忙')` | PASS | stageC |
| F-11 | Âm thanh | “Nghe toàn bộ 13 từ vựng” | Đọc đủ 13 từ | Đọc đủ danh sách | PASS | stageC |
| F-12 | Âm thanh | 🔊 câu ví dụ ngữ pháp | Đọc câu tiếng Trung | Đọc đúng câu | PASS | stageG |
| F-13 | Âm thanh | 🔊 hội thoại | Đọc câu hội thoại | Đọc đúng câu | PASS | stageC (dialogue) |
| F-14 | Bài nghe | Chọn đáp án đúng | “Chính xác…” | Đúng 15/15 bài | PASS | stageJ |
| F-15 | Bài đọc | Hiển thị bài đọc | Chữ Hán + pinyin + Việt | Đủ 3 phần | PASS | stageA |
| F-16 | Ôn tập | Nhập đúng câu có dấu | Ô chuyển “correct” | 60/60 đúng khi nhập chính xác | PASS | stageJ |
| F-17 | Ôn tập | Nhập sai | Ô chuyển “wrong” | Đúng | PASS | stageC |
| F-18 | Luyện viết | Bấm từ hợp lệ | Mở modal luyện nét | 83/90 mở được | PASS | stageC2, stageK |
| F-19 | Điều hướng | “Mở Menu 7 – Luyện viết Hán tự” | Chuyển sang Menu 7 | Tab `write` active, panel `panel-practice` | PASS | stageN2 |
| F-20 | Điều hướng | Nút quay lại từ Menu 7 | Về panel HSK 2 | Về đúng | PASS | stageN3 |
| F-21 | Quiz | Chọn đáp án đúng/sai | Tô màu + phản hồi | 75/75 đúng, 75/75 sai | PASS | stageJ |
| F-22 | Lỗi dữ liệu | Chặn request HSK 2 | Thông báo lỗi rõ | “Không tải được dữ liệu HSK 2…” | PASS | stageE2 |
| F-23 | Offline | Chặn mạng nhưng có SW | Danh sách vẫn tải từ cache | Tải được 15 bài | PASS | stageE |
| F-24 | Phiên bản | Kiểm tra V43.0 | Hiển thị V43.0 | “HỌC TIẾNG TRUNG · Phiên bản V43.0” | PASS | stageF |
| F-25 | Biên | `openLesson(99)` | Không mở | Giữ bài 15 | PASS | stageE |
| F-26 | Biên | Bài 15 nút tiếp | Disabled | Disabled | PASS | stageE |
| F-27 | Mobile | Mở modal luyện viết 390px | Modal vừa viewport | 366×610, khung 152×152 | PASS | stageL |
| F-28 | Mobile | Quiz 390px | Phản hồi đúng | “Chính xác…” | PASS | stageL |
| F-29 | Ổn định | Theo dõi console 15 bài | Không lỗi | 0 error/warning | PASS | stageI |
| F-30 | Điều hướng | Chuyển cấp HSK 2 → HSK 3 → HSK 2 | Danh sách đổi đúng | Đúng | PASS | stageA/E |
| F-31 | Phát âm | So pinyin dưới câu tiếng Trung | Khớp câu | **45/45 sai** | **FAIL** | hsk2-03, hsk2-LIVE-01 |
| F-32 | Phát âm | Bấm 🔊 / play-all | Đọc từ/câu mục tiêu | **Đọc câu hướng dẫn** | **FAIL** | stageG |
| F-33 | Luyện viết | Bấm `别1`, `等1`, `花1`, `打1`, `点2`, `花2`, `过去1` | Mở modal | **Không phản hồi (7/90)** | **FAIL** | hsk2-12, hsk2-LIVE-02 |
| F-34 | Ôn tập | Đọc nghĩa tiếng Việt | Có nghĩa câu | **Chỉ nhãn chung / câu meta** | **FAIL** | hsk2-08 |
| F-35 | Ôn tập | Nhập đúng nhưng thiếu “。” | Chấp nhận | **Báo sai** | **FAIL** | stageM3 |
| F-36 | Quiz | Q4 “Người B trả lời…” | Hỏi đúng người | **Đáp án là câu cuối của A/C** | **FAIL** | stageJ + data |
| F-37 | Quiz | Q2 giải thích | Đúng vị trí đáp án | **“Câu đầu tiên” sai 10/15** | **FAIL** | hsk2-10 |
| F-38 | Liên kết | Link nguồn/audio ngoài | Có link hoặc 404 rõ | **0 link; URL nguồn 404** | **FAIL** | stageF, curl |
| F-39 | Âm thanh | Chất lượng giọng đọc | Phát âm chuẩn | Không nghe được trong headless | BLOCKED | — |
| F-40 | Luyện viết | Hoạt ảnh thứ tự nét | Hiển thị đúng nét | Chỉ xác minh modal mở, không xem animation | BLOCKED | hsk2-resp-390-writing-modal.png |
| F-41 | Luyện viết | Nhận diện nét vẽ | Chấm đúng/sai | Không vẽ thật trong headless | BLOCKED | — |
| F-42 | Nội dung | Đối chiếu giáo trình gốc | Khớp thứ tự/tiêu đề | URL Bdemy 404 | BLOCKED | curl |
| F-43 | Tìm kiếm | Tìm/lọc từ vựng | Có UI tìm kiếm | Không có chức năng | NOT TESTED | — |
| F-44 | AI | Nút AI trong HSK 2 | Có nút AI | Không có nút AI riêng | NOT TESTED | — |
| F-45 | Điều hướng | Nút “← Bài trước” (main mới) | Về bài trước, disabled ở bài 1 | Bài 1 disabled; từ bài 2 về bài 1 đúng | PASS | reaudit_main.py |

---

## 3. Chi tiết các FAIL

### F-31 — Pinyin phát âm sai (HSK2-001)
- Mở Bài 1 → phần 3.
- Câu: `请先读“帮忙”，再把它放进自己的句子里。`
- Pinyin hiển thị: `Tā qǐng wǒmen chī le Běijīng kǎoyā.` (của câu khác).
- Ảnh: `QA_HSK2_SCREENSHOTS/hsk2-03-lesson1-part3-pronunciation-PINYIN-BUG-1920.png`, `hsk2-LIVE-01-part3-pronunciation-pinyin-bug.png`.

### F-32 — Audio phát âm đọc hướng dẫn (HSK2-002)
- `data-speak` = `请先读“帮忙”，再把它放进自己的句子里。`
- `speechSynthesis` ghi nhận đúng chuỗi này.
- Play-all: `请先读…。。注意…。。学会…。` (dấu “。。”).

### F-33 — 7/90 luyện viết không hoạt động (HSK2-003)
- `entryForWord('别1') === null`.
- Bấm `别1` → không modal; bấm `打车` → modal mở.
- Ảnh: `hsk2-12-lesson2-part9-writing-DIGIT-BUG-1920.png`, `hsk2-LIVE-02-lesson2-writing-digit-bug.png`.

### F-34 — Ôn tập thiếu nghĩa tiếng Việt (HSK2-004)
- Hướng dẫn: “Chỉ hiển thị nghĩa tiếng Việt… không có Pinyin gợi ý.”
- Thực tế: “Câu trọng tâm của bài”, “Câu luyện tập thứ hai”, “Câu luyện tập thứ ba”, “Tôi muốn dùng từ vựng của bài để nói về chủ đề này。”.
- Ảnh: `hsk2-08-lesson1-part8-recall-1920.png`.

### F-35 — Chấm ôn tập phân biệt dấu câu (HSK2-014)
- `她请我们吃了北京烤鸭` → `wrong`.
- `她请我们吃了北京烤鸭。` → `correct`.

### F-36 — Q4 hỏi sai người nói (HSK2-007)
- D1: 小安 (A) → 王老师 (B) → 小安 (A).
- Q4 hỏi “Người B trả lời thế nào”; đáp án đúng là câu của 小安 (A).

### F-37 — Q2 giải thích sai vị trí (HSK2-008)
- Bài 1 Q2 đáp án index 1; giải thích “Câu đầu tiên…”.
- 10/15 bài tương tự.

### F-38 — Link nguồn (HSK2-022)
- `curl` URL nguồn: HTTP 404 (cả `/read`).
- DOM HSK 2: 0 link chứa `bdemy`.

---

## 4. Các BLOCKED và lý do

- **F-39:** Môi trường headless không có loa/giọng đọc thật; chỉ xác minh chuỗi đưa vào TTS. Không thể kết luận chất lượng phát âm.
- **F-40:** Ảnh chụp modal cho thấy khung luyện viết, nhưng không quay video/không xem animation trong trình duyệt thật.
- **F-41:** Không vẽ nét bằng tay; không xác minh thuật toán chấm nét.
- **F-42:** Không có bản giáo trình gốc; URL tham chiếu 404.

---

## 5. Ghi chú

- Các bài kiểm thử click đúng/sai (F-21) được thực hiện cho **toàn bộ 75 câu quiz** và **15 bài nghe**, không lấy mẫu.
- Các bài kiểm thử ôn tập (F-16/F-17) được thực hiện cho **toàn bộ 60 mục**, không lấy mẫu.
- Việc 75/75 quiz “click đúng” **không** có nghĩa nội dung câu hỏi đúng; F-36/F-37 kiểm tra ngữ nghĩa và phát hiện lỗi.
- Main mới thêm `HSK1_QA_STYLE` với tap target 44px nhưng chỉ áp cho `data-level="1"`; HSK 2 vẫn 30–32px (xác nhận HSK2-015).
- `node qa-tests/hsk2-course.test.cjs` trên base `f1b5bff`: **16/16 PASS**, exit 0. Trên base trung gian `f35a261` có 2 test đỏ do kỳ vọng palette/cache cũ; `f1b5bff` chỉ sửa kỳ vọng test, không sửa mã ứng dụng.
