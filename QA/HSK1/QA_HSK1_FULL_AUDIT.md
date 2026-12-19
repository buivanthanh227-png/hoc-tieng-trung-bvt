# QA_HSK1_FULL_AUDIT — Kiểm toán chất lượng HSK 1

> Báo cáo kiểm toán độc lập, **không chỉnh sửa mã nguồn hay dữ liệu**.
> Bàn giao cho ChatGPT để quyết định các thay đổi tiếp theo.

---

## A. Tổng quan

| Hạng mục | Giá trị |
|---|---|
| Website | https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/ |
| Repository | https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt |
| Phiên bản hiển thị | **V43.0** (`<title>HỌC TIẾNG TRUNG BVT-V43.0</title>`) |
| Commit được kiểm tra | `dc53cd2` — *feat(menu18): phân biệt màu HSK 7–9 C1/C2/C3* (nhánh `main`) |
| Ngày kiểm tra | 2026-12-19 |
| Phạm vi | **Chỉ HSK 1** (Menu 18 – Giáo trình HSK 3.0, cấp 1; và tab từ điển HSK 1 của Menu 1.2) |
| Ngoài phạm vi | HSK 2, 3, 4, 5, 6, 7–9 (không kiểm tra nội dung) |
| Hình thức | Kiểm toán QA – **không sửa** HTML/CSS/JS/JSON, không commit/push/merge |

### A.1. Xác nhận môi trường kiểm thử = môi trường phát hành

Đã tải trực tiếp từ GitHub Pages và so sánh byte-by-byte với repo:

| Tệp | Kết quả |
|---|---|
| `index.html` | **Giống hệt** (1.088.224 byte, HTTP 200) |
| `data/hsk1-course-lessons.json` | **Giống hệt** (163.027 byte, SHA-256 `041a106f41f21af9…`) |

→ Kết quả kiểm tra trên bản local (serve tĩnh từ repo) có giá trị cho website đang phát hành.

### A.2. Phạm vi dữ liệu HSK 1 (đếm thực tế, không suy đoán từ tên tệp)

Nguồn chính: `data/hsk1-course-lessons.json`
- `version`: `HSK1-15-lesson-content-v2-academic-qa-20261218`
- Cấu trúc: `{version, lessons[15]}`; mỗi bài có 20 trường.

| Thành phần | Số lượng thực tế |
|---|---|
| Bài học | **15** (bài 1–15, `n` tuần tự 1…15) |
| Từ vựng | **300** (12 từ bài 1; 21 từ bài 2–9; 20 từ bài 10–15) |
| ID từ vựng duy nhất | **300 / 300** (không trùng ID, không trùng Hán tự) |
| Hội thoại | **45** văn bản (3/bài) = **103** dòng thoại |
| Điểm ngữ pháp | **47** |
| Mục phát âm | **45** (3/bài) |
| Câu hỏi quiz | **75** (5/bài) |
| Câu recall (viết lại Hán tự) | **62** |
| Chữ luyện viết | **62** lượt (58 chữ duy nhất) |
| Bài nghe | **15** |
| Bài đọc | **15** |
| Tổng bản ghi dữ liệu có nội dung | **300 từ + 103 dòng thoại + 47 ngữ pháp + 45 phát âm + 75 quiz + 62 recall + 62 chữ viết + 15 nghe + 15 đọc** |

Đối chiếu chuẩn HSK 3.0:
- `data/hsk-3.0-cti-2026-12-05.json` có **300 bản ghi cấp 1** (gồm 285 bản ghi `一级` thuần + 15 bản ghi đa cấp như `一级（四级）`).
- **Tập 300 ID của khóa học = tập 300 ID cấp 1 của CTI (khớp 100%)**. Không thiếu, không thừa.
- Tab từ điển HSK 1 (Menu 1.2) hiển thị **300 mục**, 30 trang × 10 mục, **300 dòng duy nhất** (đã duyệt hết 30 trang).

### A.3. Cách website tải HSK 1

| Thành phần | Tệp / cơ chế |
|---|---|
| Menu 18 | `menu18-hsk-course.js` (tạo tab “18 GIÁO TRÌNH HSK 3.0”, panel `#panel-hsk-course`) |
| Dữ liệu khóa học | `fetch('./data/hsk1-course-lessons.json?v=hsk1-course-20261218-remediation-a')` |
| Kiểm tra toàn vẹn | Hàm `loadLessonData()` yêu cầu đúng 15 bài, 300 từ, 300 ID duy nhất, đủ trường |
| Từ điển HSK 1 | `data/hsk-3.0-cti-2026-12-05.json` + `data/cvdict-vi-2024-tones-122523.json` |
| Phát âm | Web Speech API (`speechSynthesis`, `lang='zh-CN'`), hàm `bvtSpeakQueue` |
| Luyện viết | Hanzi Writer 3.5 (CDN jsDelivr) + Hanzi Writer Data; modal `#stroke-modal` |
| CSS | Inline trong `index.html` + style do `menu18-hsk-course.js` chèn (`LEVEL_THEME_STYLE`) |

### A.4. Phương pháp

1. Kiểm tra tĩnh toàn bộ JSON bằng script (đếm, trùng lặp, đối chiếu CTI, CVDICT, ngắt âm tiết Pinyin).
2. Kiểm tra động bằng Chromium headless (Playwright) trên server tĩnh local.
3. Kiểm tra 4 kích thước màn hình bắt buộc: 1920×1080, 1366×768, 768×1024, 390×844.
4. Duyệt **cả 15 bài**, mở **cả 62 chữ luyện viết**, bấm thử toàn bộ loại nút.
5. Ghi nhận console/pageerror trong suốt phiên.
6. Chụp ảnh minh chứng tại `QA/HSK1/screenshots/`.

> **Lưu ý môi trường (quan trọng):** máy kiểm thử ban đầu **không có font CJK/emoji**, nên Hán tự hiển thị thành ô vuông. Đây là lỗi môi trường, **không phải lỗi website**. Đã cài `fonts-noto-cjk` + `fonts-noto-color-emoji` và chụp lại toàn bộ ảnh. Khuyến nghị D-053 chỉ là phòng ngừa (font stack không khai báo CJK fallback).

---

## B. Báo cáo ngoại quan

### B.1. Màu sắc

Chủ đề HSK 1 dùng **tím** (`--course-main:#6b21a8`, `--course-dark:#581c87`, `--course-light:#faf5ff`, `--course-border:#e9d5ff`, `--course-ink:#581c87`). Toàn bộ 15 bài dùng cùng một theme theo cấp 1 → **thống nhất trong HSK 1**.

| Thành phần | Màu quan sát | Đánh giá |
|---|---|---|
| Nền tổng thể | `#f5f6f8` (xám rất nhạt) | Trung tính, ổn |
| Thẻ bài học | trắng + viền `#e2e8f0`, header gradient tím | Hài hòa |
| Hán tự | `#6b21a8` trên `#faf5ff` — **8.13:1** | Tốt |
| Pinyin | `#6b21a8` trên `#faf5ff`, 11px — **8.13:1** | Tốt |
| Nghĩa tiếng Việt | `#182230` — **14.93:1** | Rất tốt |
| Metadata “ID kho HSK BVT” | `#94a3b8`, 9px — **2.39:1** | **Không đạt**, quá nhỏ (D-021) |
| Nút chức năng | tím `#6b21a8`, chữ trắng — **8.72:1** | Tốt |
| Hover / pressed | `filter:brightness(.82)` + `translateY(-1px)` | Có phản hồi rõ |
| Trạng thái đúng/sai quiz | viền + nền theo theme (đúng) / đỏ `#dc2626` (sai) | Phân biệt được |
| Cảnh báo | `#b42318` trên nền sáng | Đạt |

**Vấn đề màu sắc phát hiện:**
- D-021: metadata 9px tương phản 2.39:1.
- D-049: nút **HSK 7–9 · C3** dùng cùng màu teal `#0f766e` với **HSK 2** → hai cấp khác nhau cùng màu (ảnh `lesson-list-1366.png`). Chỉ ảnh hưởng khả năng phân biệt cấp, không ảnh hưởng nội dung HSK 1.
- Không phát hiện màu quá chói hoặc chữ khó đọc khác trong vùng HSK 1.

### B.2. Bố cục

- Thứ tự phần trong bài: **1 Mục tiêu → 2 Từ vựng → 3 Phát âm → 4 Ngữ pháp → 5 Hội thoại → 6 Nghe → 7 Đọc → 8 Recall → 9 Luyện viết → 10 Quiz → 11 Audio**. Nhất quán cả 15 bài.
- Tiêu đề bài, pinyin, nghĩa Việt, theme hiển thị đúng thứ tự; Hán tự → Pinyin → nghĩa rõ ràng.
- Khoảng cách thẻ 12px, card padding 12–14px; căn lề trái ổn định.
- Cỡ chữ: Hán tự 22px (word card), tiêu đề bài 18–19px, pinyin 10–11px, nghĩa 12px.
- Phân trang: chỉ có ở từ điển (30 trang), khóa học dùng danh sách 15 bài + điều hướng bài.
- Cuộn trang: mượt; nhưng có lỗi che khuất khi điều hướng phần (D-018) và cột menu sticky (D-019).

### B.3. Kiểm tra 4 kích thước

| Thiết bị | Kích thước | Tràn ngang | Nội dung bị che | Nút quá nhỏ | Chồng lấn | Kết luận |
|---|---|---|---|---|---|---|
| Desktop | 1920×1080 | **Không** (`scrollWidth=1920`) | Có: menu trái/phải bị topbar che 47px khi cuộn (D-019) | Không | Không | Đạt một phần |
| Laptop | 1366×768 | **Không** (`1366`) | Có: tiêu đề phần bị che khi nhảy phần (D-018); topbar cao 143px | Không | Không | Đạt một phần |
| Tablet | 768×1024 | **Không** (`768`) | Có: tiêu đề phần bị che khi nhảy phần (D-018) | Có (nút 31×25) | Không | Đạt một phần |
| Mobile | 390×844 | **Không** (`390`) | Widget AI che nội dung (D-050) | **Có: 53 nút <32px** (D-020) | Không | Cần cải thiện |

Ảnh minh chứng:
- `screenshots/desktop-1920-lesson1.png`
- `screenshots/laptop-1366-lesson1.png`
- `screenshots/tablet-768-lesson1.png`
- `screenshots/mobile-390-lesson1.png`
- `screenshots/section-words-1366.png`, `section-words-tablet.png`, `section-words-mobile.png`
- `screenshots/section-quiz-1366.png`, `section-quiz-mobile.png`
- `screenshots/section-header-1366.png`, `section-header-mobile.png`
- `screenshots/partnav-laptop.png`, `partnav-tablet.png`, `partnav-mobile.png`
- `screenshots/sticky-desktop.png`, `sticky-laptop.png`, `sticky-tablet.png`
- `screenshots/writing-modal-desktop.png`, `writing-modal-mobile.png`
- `screenshots/lesson-list-1366.png`, `mobile-390-lessonlist.png`
- `screenshots/desktop-dict-hsk1.png`, `mobile-390-dict-hsk1.png`

### B.4. Nhận xét ngoại quan

- Giao diện HSK 1 **hài hòa, nhất quán**, dùng tốt màu tím chủ đạo; không có màu chói.
- Bố cục rõ ràng, phân cấp tốt; Hán tự nổi bật, pinyin và nghĩa dễ phân biệt.
- Điểm trừ chính: **che khuất do thanh sticky** (D-018, D-019), **nút chạm nhỏ trên mobile** (D-020), **metadata 9px quá nhạt** (D-021), widget AI che nội dung (D-050).
- Không phát hiện tràn ngang, không phát hiện phần tử chồng lấn ngoài các lỗi nêu trên.

---

## C. Báo cáo nội dung trùng lặp

Đã rà soát toàn bộ 15 bài, 300 từ, 45 hội thoại, 103 dòng thoại, 47 ngữ pháp, 15 bài đọc, 15 bài nghe, 75 quiz, 62 recall, 62 chữ viết.

| Hạng mục | Kết quả | Phân loại |
|---|---|---|
| Bài học trùng | **0** | — |
| Từ vựng trùng (ID hoặc Hán tự) | **0** (300 ID, 300 Hán tự duy nhất) | — |
| Câu ví dụ trùng (dòng thoại) | **0** | — |
| Ngữ pháp trùng | **0** | — |
| Bài đọc trùng | **0** | — |
| Bài nghe trùng | **0** | — |
| Recall trùng | **0** | — |
| Quiz trùng | **1 cặp một phần**: L11 câu 5 và L13 câu 5 cùng câu hỏi “可以…吗 thường dùng để làm gì?” nhưng options/đáp án khác nhau | **Trùng một phần – có thể là ôn tập có chủ đích** (D-046) |
| Chữ luyện viết lặp | 见 (L1, L15), 晚 (L5, L7), 机 (L6, L15), 学 (L9, L11) | **Lặp có chủ đích để ôn tập** (D-047) |
| Chữ luyện viết không thuộc từ vựng bài | L3 汉; L7 晚; L8 工/作; L10 钱; L11 读; L14 觉 | **Lệch thiết kế** (D-044) |
| Chữ luyện viết không thuộc HSK 1 | L15 **场** (机场 là HSK 2) | **Lỗi phạm vi dữ liệu** (D-017, P2) |

**Kết luận C:** Không có trùng lặp bài học/từ vựng/câu ví dụ. Các trường hợp lặp còn lại là lặp một phần hoặc lặp ôn tập, **không coi là lỗi nghiêm trọng**, trừ chữ 场 ngoài phạm vi HSK 1.

---

## D. Báo cáo chức năng

### D.1. Kết quả kiểm tra nút bấm

Đã kiểm tra trên Chromium (1366×768, 390×844) và ghi console/pageerror.

| Nút / chức năng | Hoạt động | Đúng chức năng | Phản hồi | Bấm lặp | Lỗi JS | Mobile | Sau khi chuyển bài |
|---|---|---|---|---|---|---|---|
| Mở bài (15 nút) | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Bài tiếp theo | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Bài trước | ❌ **không có nút** (D-055) | — | — | — | — | — | — |
| Danh sách bài (quay lại) | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Điều hướng 11 phần | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ (nhưng che tiêu đề – D-018) |
| Nghe từng từ (🔊) | ✅ gọi TTS | ✅ | ✅ (đổi trạng thái nút) | ⚠️ có thể xếp hàng (D-054) | Không | ✅ | ✅ |
| Nghe toàn bộ từ vựng | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Nghe ví dụ phát âm / ngữ pháp | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Nghe văn bản hội thoại | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Nghe bài nghe / bài đọc | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Đáp án quiz | ✅ | ✅ (đúng/sai + giải thích) | ✅ | ✅ (chỉ đáp án cuối được đánh dấu) | Không | ✅ | ✅ |
| Đáp án nghe hiểu | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Recall (nhập Hán tự) | ✅ | ✅ (trim khoảng trắng, đếm đúng/sai) | ✅ | ✅ | Không | ✅ | ✅ |
| Luyện viết (mở modal) | ✅ 62/62 | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Chạy lại thứ tự nét | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Bắt đầu luyện / Luyện lại | ✅ | ✅ (chấm nét, báo đúng/sai) | ✅ | ✅ | Không | ✅ | ✅ |
| Xóa nét | ❌ **không có nút** (D-057) | — | — | — | — | — | — |
| Đóng modal (✕ / backdrop / Esc) | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Đổi cấp độ HSK 1…9 | ✅ | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Phân trang từ điển HSK 1 | ✅ 30 trang | ✅ | ✅ | ✅ | Không | ✅ | ✅ |
| Hoàn thành bài | ❌ **không có** (D-056) | — | — | — | — | — | — |

**Không có lỗi JavaScript/console** trong toàn bộ phiên kiểm tra (15 bài, 62 chữ viết, quiz, recall, đổi cấp độ, chuyển bài nhanh).

### D.2. Kiểm tra phát âm (TTS)

- Nút phát âm gọi `speechSynthesis` với `lang='zh-CN'`, nội dung đúng Hán tự của từ/câu:
  - `你好` → `{text:'你好', lang:'zh-CN'}`
  - Nghe toàn bộ 12 từ bài 1 → chuỗi `你好。大家。好。学生。们。老师。您。你们。谢谢。不客气。同学。再见`
- **Không thể xác minh âm thanh thực tế** trong môi trường kiểm thử: Chromium headless trả về **0 voice** (`speechSynthesis.getVoices() = []`). Không có loa/voice zh-CN nên không thể kết luận đúng/sai thanh điệu hay chất lượng âm thanh.
- Đã kiểm tra phần “dữ liệu đưa vào TTS”:
  - Đúng Hán tự, đúng thứ tự.
  - **Rủi ro D-014**: chuỗi `shéi/shuí` có dấu `/` được đưa nguyên vào TTS → có thể đọc thành hai âm tiết.
  - **Rủi ro D-041**: pinyin không được đưa vào TTS (chỉ Hán tự), nên dấu `、` trong pinyin không ảnh hưởng TTS; nhưng vẫn sai định dạng hiển thị.
  - **Rủi ro D-054**: bấm nhanh 5 lần tạo 5 utterance, 0 cancel khi `synth.speaking` còn false → nguy cơ phát lặp. Cần xác minh trên thiết bị thật.
- **Kết luận phát âm:** luồng gọi TTS hoạt động; chất lượng âm thanh/thanh điệu **chưa xác minh** (xem mục I).

### D.3. Kiểm tra luyện viết Hán tự

- Khu vực luyện viết: modal `#stroke-modal` mở từ nút ✍️ của từng từ và từ phần 9.
- Đã mở **62/62 lượt chữ** thuộc 15 bài: **100% tải được dữ liệu nét**, hiển thị “Tổng số nét: N”; không chữ nào rơi vào fallback “Chưa có dữ liệu nét”.
- Có:
  - Chữ mẫu + hoạt ảnh thứ tự nét (Hanzi Writer).
  - Chọn chữ trong từ (char picker).
  - Nút “Chạy lại từ đầu thứ tự nét”.
  - Nút “Bắt đầu luyện” → chế độ quiz chấm từng nét, báo “Đúng nét X; còn Y nét” / “Chưa đúng nét X”.
  - Hoàn thành → báo số lần sai + “Luyện lại”.
  - Thông tin bộ thủ (ví dụ 你 → #9 人 rén người).
- **Không có nút “Xóa nét”** (D-057).
- **Lỗi dữ liệu**: chữ 息 hiển thị pinyin **Xí** (sai thanh) — D-013.
- **Lỗi phạm vi**: chữ 场 không thuộc HSK 1 — D-017.
- Thứ tự nét do Hanzi Writer Data (Make Me a Hanzi) cung cấp; đã hiển thị đúng cho toàn bộ 62 chữ, không phát hiện lỗi tải nét. Việc đối chiếu từng nét với chuẩn viết Hán tự (笔顺) **chưa thực hiện thủ công từng nét** (xem mục I).
- Mobile: modal vừa viewport, không tràn ngang; nhưng 2 cột 167.5px làm ô viết nhỏ (D-052). Có hỗ trợ cảm ứng (Hanzi Writer dùng pointer events).

### D.4. Điều hướng

- 15 bài mở đúng, tiêu đề/pinyin/nghĩa đúng.
- Chuyển bài tiếp theo hoạt động; bài 15 nút bị disable đúng (“Đã hết bài”).
- Quay lại danh sách hoạt động.
- Chuyển cấp độ HSK 2 → quay lại HSK 1 hoạt động, không mất dữ liệu.
- Mở bài nhanh liên tiếp (1→2→3) không render sai (có guard `activeLessonNumber`).
- Nhảy phần hoạt động nhưng **che tiêu đề** (D-018).
- **Không có nút bài trước** (D-055).

### D.5. Lỗi console

- **0 lỗi** trong toàn bộ kiểm tra.
- Không có `pageerror`, không có cảnh báo tài nguyên 404 cho HSK 1.

---

## E. Báo cáo dữ liệu

### E.1. Hán tự

- Đã kiểm tra **toàn bộ 300 từ**, không chỉ mẫu.
- 300 Hán tự duy nhất, không trùng, không có ký tự lạ/Unicode lỗi.
- Dùng giản thể nhất quán trong khóa học (không lẫn phồn thể trong trường `word`).
- **Ngoại lệ**: gloss của 面条儿 chứa phồn thể `麵條` (D-031); 猫 chứa `隻` (D-031). Đây là lỗi hiển thị gloss, không phải lỗi trường Hán tự.
- Không phát hiện nhầm chữ gần giống trong 300 từ.
- Font: trên môi trường thiếu font CJK, Hán tự thành ô vuông; đã xác định là lỗi môi trường, không phải dữ liệu.

**Kết luận Hán tự:** 300/300 đúng chữ, đúng giản thể; 0 lỗi ký tự.

### E.2. Pinyin và thanh điệu

Đối chiếu 300 từ với CVDICT (chuẩn hóa khoảng trắng, cho phép khác biệt thanh nhẹ):

- **Không có lỗi sai âm đầu/vận mẫu** ở 300 từ.
- Các khác biệt còn lại đều là **biến điệu đúng**:
  - 不客气 `bú kèqi`, 不要 `búyào` (bú trước thanh 4) — đúng.
  - 一半 `yíbàn`, 一下 `yíxià`, 一些 `yìxiē`, 一点儿 `yìdiǎnr` — đúng biến điệu của 一.
  - 谁 `shéi/shuí` — hai cách đọc hợp lệ (nhưng xem D-014).
- **Không nhất quán thanh nhẹ** (D-023): 学生 `xuéshēng` vs `xuésheng` trong ví dụ; 那边/这边 `nàbiān/zhèbiān` vs 外边 `wàibian`.
- **Lỗi pinyin luyện viết** (D-013): 息 `Xí` → phải `xī`.
- **Không nhất quán dấu nháy** (D-033): 女儿 `nǚ’ér` vs `nǚ'ér`.
- **Không nhất quán khoảng trắng** (D-042, D-043).
- **Dấu `、` trong pinyin** (D-041).

Đối chiếu Pinyin câu ví dụ:
- Đã tách âm tiết toàn bộ 103 dòng thoại + 47 ngữ pháp + 15 bài đọc + 15 bài nghe + 62 recall + 45 phát âm.
- **0 lỗi lệch số âm tiết** Hán tự ↔ Pinyin, ngoại trừ:
  - “AI” (Latin, không phải Hán tự) — hợp lệ.
  - Erhua `zhèr` (儿 hoá) — hợp lệ.
  - `shéi/shuí` (hai cách đọc) — D-014.
- Không phát hiện sai thanh điệu trong câu ví dụ ngoài các mục nêu trên.

**Kết luận Pinyin:** độ chính xác cao; 1 lỗi thanh điệu xác minh (息), 1 rủi ro TTS (谁), còn lại là nhất quán/định dạng.

### E.3. Nghĩa tiếng Việt

Đã rà soát **toàn bộ 300 gloss**. Phát hiện **1 lỗi P1**, **11 lỗi P2**, **16 từ P3** về nghĩa:

- **P1 – sai hoàn toàn (1 từ)**: 新 (D-001).
- **P2 – sai/không đúng ngữ cảnh (11 từ)**: 热, 太, 回, 里, 哪, 钱, 块, 件, 菜, 好玩儿, 面条儿 (D-002…D-012).
- **P3 – thiếu nghĩa (7 từ)**: 口, 月, 日, 零, 很, 小时, 课 (D-024…D-030).
- **P3 – ký hiệu từ điển thô (5 từ)**: 猫, 超市, 你, 第, 菜 (D-031).
- **P3 – nhãn ngữ pháp thay nghĩa (4 từ)**: 也, 和, 上, 是 (D-032).

Nguyên nhân hệ thống: gloss được lấy **nghĩa đầu tiên** của CVDICT, không chọn theo ngữ cảnh HSK 1. Đây là **lỗi dữ liệu có hệ thống**, không phải lỗi đơn lẻ.

**Kết luận nghĩa:** 288/300 gloss không có lỗi nghiêm trọng; 1 gloss sai hoàn toàn; 11 gloss sai/không đúng ngữ cảnh cần sửa ưu tiên.

### E.4. Ví dụ và câu mẫu

- 103 dòng thoại, 47 câu ngữ pháp, 15 bài đọc, 15 bài nghe, 62 recall: câu tiếng Trung **tự nhiên, đúng ngữ pháp HSK 1**, đúng ba phần Hán tự → Pinyin → nghĩa.
- Không phát hiện câu thiếu thành phần, sai trật tự từ, hay sai ngữ pháp.
- **Lỗi nội dung/logic**:
  - L4 mâu thuẫn mô hình gia đình (D-015, P2).
  - Xuyên bài mâu thuẫn nhân vật/ tuổi/ nghề (D-016, P2).
  - L11 “我是大学生” nhưng “我想读大学” (D-035, P3).
- **Lỗi giải thích**: L1 quiz câu 1 giải thích tối nghĩa/lặp ý (D-058, P3).
- **Lỗi dịch**:
  - L11 reading dịch thiếu ý (D-036, P3).
  - L1 lặp tên người nói trong bản dịch (D-037, P3).
  - L3 dấu `？` full-width (D-038, P3).
  - L10 “Số trái cây này” tối nghĩa (D-039, P3).
  - 42 câu recall tiếng Việt kết thúc bằng `。` (D-040, P3).

### E.5. Phân loại mức độ chắc chắn

| Mức | Số lượng | Ghi chú |
|---|---|---|
| **Đã xác minh** | 56/57 | Đối chiếu CVDICT/CTI, kiểm tra trực tiếp DOM, đo đạc |
| **Có dấu hiệu, cần chuyên gia/thiết bị xác nhận** | 1 (D-054) | Phát lặp TTS phụ thuộc voice/thiết bị |
| **Chưa đủ căn cứ kết luận** | 0 | — |

### E.6. Chi tiết lỗi dữ liệu ưu tiên cao

| ID | Vị trí | Hiện tại | Vấn đề | Mong đợi |
|---|---|---|---|---|
| D-001 | L12 · ID 242 新 | “viết tắt của Tân Cương 新疆[Xin1jiang1]” | Sai hoàn toàn nghĩa của 新 | “mới; vừa mới” |
| D-002 | L12 · ID 169 热 | “hâm nóng” | Sai từ loại/ngữ cảnh thời tiết | “nóng” |
| D-003 | L10 · ID 206 太 | “cao nhất” | Nhầm với 最 | “quá; rất” |
| D-004 | L7 · ID 81 回 | “xoay vòng” | Sai nghĩa chính (回家) | “trở về; quay lại” |
| D-005 | L8 · ID 110 里 | “lót” | Sai nghĩa chính (bên trong) | “trong; bên trong” |
| D-006 | L8 · ID 131 哪 | “như thế nào” | Nhầm với 怎么 | “nào; ở đâu” |
| D-007 | L6 · ID 164 钱 | “tiền xu” | Quá hẹp | “tiền” |
| D-008 | L10 · ID 105 块 | “cục” | Sai ngữ cảnh tiền tệ | “đồng (tiền); cục/miếng” |
| D-009 | L7 · ID 89 件 | “món” | Sai nghĩa lượng từ | “chiếc/cái (áo); việc” |
| D-010 | L13 · ID 16 菜 | “rau (LT:棵[ke1])” | Thiếu “món ăn”, lộ ký hiệu thô | “món ăn; rau” |
| D-011 | L5 · ID 75 好玩儿 | “biến thể er hoá của 好玩[hao3 wan2]” | Không phải nghĩa Việt | “vui, thú vị” |
| D-012 | L13 · ID 127 面条儿 | “biến thể er hoá của 麵條|面条[mian4 tiao2]” | Không phải nghĩa Việt, có phồn thể | “mì sợi; mì” |
| D-013 | L5 · luyện viết 息 | `Xí` | Sai thanh điệu | `xī` |
| D-014 | L2 · 谁 | `shéi/shuí` | Dấu `/` vào TTS | Chọn `shéi` cho câu đọc |
| D-015 | L4 · toàn bài | Nhiều mô hình gia đình mâu thuẫn | Logic nội dung | Thống nhất 1 mô hình |
| D-016 | L2/L4/L7/L11 | Tuổi/nghề mâu thuẫn | Nhân vật không nhất quán | Hồ sơ nhân vật thống nhất |
| D-017 | L15 · 场 | Chữ ngoài HSK 1 | Sai phạm vi | Dùng chữ trong bài |

---

## F. Bảng tổng hợp lỗi

### F.1. Thống kê theo mức độ

| Mức độ | Ý nghĩa | Số lượng |
|---|---|---|
| **P0** | Lỗi nghiêm trọng, làm hỏng chức năng | **0** |
| **P1** | Lỗi quan trọng, cần ưu tiên sửa | **1** |
| **P2** | Lỗi thông thường | **22** |
| **P3** | Đề xuất cải thiện | **34** |
| **Tổng** | | **57** |

Theo nhóm: Dữ liệu **43**, Ngoại quan **9**, Chức năng **5**.

### F.2. P1 + P2 (chi tiết)

| ID | Vị trí | Dữ liệu hiện tại | Vấn đề | Mong đợi | Bằng chứng |
|---|---|---|---|---|---|
| D-001 | L12 · từ vựng · ID 242 新 (xīn) | viết tắt của Tân Cương 新疆[Xin1jiang1] | Nghĩa hoàn toàn sai: lấy nhầm mục từ điển của 新 viết hoa (Xīn = Tân Cương). 新 (xīn) trong HSK 1 nghĩa là 'mới'. Học viên bị dạy sai nghĩa của một từ cốt lõi. | mới; vừa mới | data/hsk1-course-lessons.json → lessons[11].words; CVDICT có mục xīn = 'mới' |
| D-002 | L12 · từ vựng · ID 169 热 (rè) | hâm nóng | Lấy nghĩa động từ 'hâm nóng/làm nóng' (nghĩa đầu của CVDICT). Trong bài 12 (thời tiết) 热 là tính từ 'nóng'; nghĩa hiện tại khiến học viên hiểu sai. | nóng (thời tiết); nóng nực | data/hsk1-course-lessons.json → lessons[11].words; đối chiếu CVDICT |
| D-003 | L10 · từ vựng · ID 206 太 (tài) | cao nhất | 'cao nhất' là nghĩa của 最, không phải 太. 太 = 'quá, rất'. | quá; rất | data/hsk1-course-lessons.json → lessons[9].words; đối chiếu CVDICT |
| D-004 | L7 · từ vựng · ID 81 回 (huí) | xoay vòng | Lấy nghĩa 'xoay vòng' (nghĩa đầu CVDICT). Trong bài 7, 回 dùng trong 回家 = 'trở về'. | trở về; quay lại | data/hsk1-course-lessons.json → lessons[6].words; đối chiếu CVDICT |
| D-005 | L8 · từ vựng · ID 110 里 (lǐ) | lót | 'lót' là nghĩa của 里 (lớp lót). Trong 这里/那里/家里, 里 = 'trong, bên trong'. | trong; bên trong | data/hsk1-course-lessons.json → lessons[7].words; đối chiếu CVDICT |
| D-006 | L8 · từ vựng · ID 131 哪 (nǎ) | như thế nào | 'như thế nào' là nghĩa của 怎么. 哪 = 'nào, ở đâu' (哪个/哪儿/哪些). | nào; ở đâu | data/hsk1-course-lessons.json → lessons[7].words; đối chiếu CVDICT |
| D-007 | L6 · từ vựng · ID 164 钱 (qián) | tiền xu | Quá hẹp: 钱 = 'tiền' nói chung; bài 6 dùng 多少钱, không phải tiền xu. | tiền | data/hsk1-course-lessons.json → lessons[5].words; đối chiếu CVDICT |
| D-008 | L10 · từ vựng · ID 105 块 (kuài) | cục | Trong bài 10 (mua sắm) 块 là lượng từ chỉ đơn vị tiền (3块 = 3 tệ). 'cục' không dùng được trong ngữ cảnh này. | đồng (tiền); cục/miếng | data/hsk1-course-lessons.json → lessons[9].words; đối chiếu CVDICT |
| D-009 | L7 · từ vựng · ID 89 件 (jiàn) | món | 'món' là nghĩa của 菜/món ăn. 件 là lượng từ cho áo/quần, sự việc. | chiếc/cái (áo); việc | data/hsk1-course-lessons.json → lessons[6].words; đối chiếu CVDICT |
| D-010 | L13 · từ vựng · ID 16 菜 (cài) | rau (LT:棵[ke1]) | Thiếu nghĩa chính trong bài 13 (gọi món): 菜 = 'món ăn'. Đồng thời lộ ký hiệu lượng từ thô của từ điển. | món ăn; rau | data/hsk1-course-lessons.json → lessons[12].words; đối chiếu CVDICT |
| D-011 | L5 · từ vựng · ID 75 好玩儿 (hǎowánr) | biến thể er hoá của 好玩[hao3 wan2] | Không phải nghĩa tiếng Việt; là mô tả kỹ thuật của từ điển, có cả pinyin số. Học viên không nhận được nghĩa. | vui, thú vị; hay | data/hsk1-course-lessons.json → lessons[4].words; đối chiếu CVDICT |
| D-012 | L13 · từ vựng · ID 127 面条儿 (miàntiáor) | biến thể er hoá của 麵條\|面条[mian4 tiao2] | Không phải nghĩa tiếng Việt; chứa Hán tự phồn thể 麵條 và pinyin số. | mì sợi; mì | data/hsk1-course-lessons.json → lessons[12].words; đối chiếu CVDICT |
| D-013 | L5 · phần Luyện viết Hán tự · chữ 息 | writingPinyin = 'Xí' | Sai thanh điệu: 息 đọc xī (thanh 1), không phải xí (thanh 2). Hiển thị ngay dưới chữ mẫu nên học viên dễ ghi nhớ sai. | xī | data/hsk1-course-lessons.json → lessons[4].writingPinyin[1]; CVDICT 息 = xī |
| D-014 | L2 · từ 谁 và các câu ví dụ | shéi/shuí (có dấu /) | Hiển thị hai cách đọc bằng dấu '/'. Khi đưa vào TTS, chuỗi 'shéi/shuí' có thể bị đọc thành hai âm tiết hoặc đọc ký tự '/', gây phát âm sai câu. | Chọn một cách đọc chính (shéi) cho câu ví dụ; ghi cách đọc còn lại ở phần ghi chú. | data/hsk1-course-lessons.json: words ID 181, quiz, recall, grammar; 3 câu ví dụ chứa 'shéi/shuí' |
| D-015 | L4 · toàn bài (title, reading, dialogues, grammar) | Title '我有两个孩子'; reading 'nhà 4 người: bố, mẹ, anh trai và tôi, tôi 18 tuổi'; dialogue '你女儿今年几岁?'; grammar '我家有两口人。孩子六岁。' | Trong cùng một bài có nhiều mô hình gia đình mâu thuẫn: (a) có 2 con, (b) nhà 4 người gồm bố mẹ + anh trai + tôi 18 tuổi, (c) có con gái 6 tuổi, (d) nhà 2 người nhưng có trẻ 6 tuổi, (e) 3 con + 4 người. Học viên không xác định được ngữ cảnh. | Thống nhất một mô hình gia đình cho cả bài (ví dụ: nhà 4 người, có anh trai và chị gái; hoặc nhân vật có 2 con). | data/hsk1-course-lessons.json → lessons[3] (title/reading/dialogues/grammar) |
| D-016 | Xuyên bài: L2 '我是新学生', L4 '我有两个孩子' + '我今年十八岁', L7 '我在公司工作', L11 '我是大学生' | Cùng một nhân vật/ngôi kể thứ nhất nhưng nghề nghiệp và độ tuổi mâu thuẫn giữa các bài. | Nhân vật L2 là học sinh mới; L4 là người 18 tuổi có 2 con và con gái 6 tuổi; L7 là nhân viên công ty; L11 là sinh viên đại học. Không thể là cùng một người. | Xây dựng hồ sơ nhân vật thống nhất (hoặc nêu rõ mỗi bài dùng nhân vật khác nhau). | data/hsk1-course-lessons.json lessons[1,3,6,10] |
| D-017 | L15 · Luyện viết · chữ 场 (Chǎng) | Chữ 场 được đưa vào luyện viết nhưng không thuộc 300 từ HSK 1; 机场 là từ HSK 2. | Học viên được yêu cầu luyện viết một chữ chưa học trong cấp HSK 1. | Dùng chữ thuộc từ vựng HSK 1 của bài (ví dụ 机/飞/见) hoặc bổ sung 机场 vào danh sách từ nếu muốn dạy. | data/hsk1-course-lessons.json lessons[14].writing; kiểm tra '场' không có trong 300 từ |
| D-018 | Nhấn nút điều hướng phần (Bài x-1 … x-11) trong bài học | Sau khi nhấn, tiêu đề phần bị che dưới thanh topbar (topbar cao 96px mobile / 115px tablet / 143px laptop). | scrollIntoView đưa phần tử lên sát mép trên (secTop≈0) nhưng topbar sticky che mất phần đầu; người học không thấy tiêu đề phần vừa chọn. | Phần được chọn phải nằm dưới topbar (scroll-margin-top ≥ chiều cao topbar + 12px). | screenshots/partnav-laptop.png, partnav-tablet.png, partnav-mobile.png; đo: secTop=0, topbarBottom=143 (1366×768) |
| D-019 | 1920×1080, cuộn trang xuống | Cột menu trái/phải sticky ở top:96px nhưng topbar cao 143px → mục menu đầu tiên bị che 47px. | Mục '1 TỪ ĐIỂN…' (trái) và '10 LUYỆN TẬP TỪ VỰNG' (phải) bị cắt khi cuộn ở desktop. | Cột menu phải sticky dưới topbar (top ≥ 143px) và không bị che. | screenshots/sticky-desktop.png; đo tabsTop=96, topbarBottom=143, overlap=47px |
| D-020 | 390×844 · các nút trong bài học | 81/102 control nhỏ hơn 44px; 53 control nhỏ hơn 32px. Nút loa 🔊 nghe câu thoại = 31×25px; nút từ 🔊/✍️ = 30×30px. | Vùng chạm nhỏ hơn khuyến nghị 44×44 (Apple HIG) / 48×48 (Material), khó bấm chính xác trên điện thoại. | Tối thiểu 44×44px cho các nút biểu tượng; tăng padding hoặc kích thước. | screenshots/section-words-mobile.png; mobile-test-log.txt (tap target audit) |
| D-021 | Word card · dòng 'ID kho HSK BVT: …' | Chữ 9px màu #94a3b8 trên nền #faf5ff, tỉ lệ tương phản 2.39:1. | Không đạt WCAG AA (4.5:1 cho chữ thường); chữ quá nhỏ và nhạt, gần như không đọc được. | Tăng cỡ chữ (≥11–12px) và độ tương phản ≥4.5:1. | screenshots/section-words-1366.png; mobile-test-log.txt (CONTRAST) |
| D-022 | Modal luyện viết Hán tự (#stroke-modal) | Khi mở modal, focus vẫn ở nút phía sau; nhấn Tab di chuyển qua HSK 1…9, nút bài học phía sau modal. | Modal có aria-modal='true' nhưng không đưa focus vào dialog và không giữ focus (focus trap). Người dùng bàn phím/trình đọc màn hình vẫn thao tác được nội dung bị che. | Focus vào nút đóng hoặc dialog khi mở; Tab chỉ lặp trong modal; Esc đóng và trả focus về nút mở. | a11y test: activeElement='GIÁO TRÌNH HSK 3.0'; 12 lần Tab đều inModal=false |
| D-023 | Từ 学生 (L1), 学生们 (L9), 那边/这边 (L9,L14) so với 外边 (L11) | 学生 = xuéshēng nhưng ví dụ dùng Xuéshengmen / xuésheng; 那边 nàbiān, 这边 zhèbiān nhưng 外边 wàibian. | Không nhất quán thanh nhẹ cho cùng một chữ 生/边 giữa mục từ vựng và câu ví dụ. | Thống nhất quy ước: 学生 xuésheng, 学生们 xuéshengmen, 外边/那边/这边 đều dùng 'bian' thanh nhẹ (hoặc đều dùng thanh 1) và ghi chú quy ước. | data/hsk1-course-lessons.json words ID 248, dialogues L9, words ID 137/213/280 |

### F.3. P3 (tóm tắt)

| ID | Vị trí | Vấn đề | Mong đợi |
|---|---|---|---|
| D-024 | L4 · từ vựng · ID 104 口 (kǒu) | Thiếu nghĩa lượng từ dùng trong 四口人 (bài 4). | miệng; lượng từ đếm người trong gia đình |
| D-025 | L14 · từ vựng · ID 269 月 (yuè) | Thiếu nghĩa 'tháng' – nghĩa chính trong HSK 1 (ngày tháng). | tháng; mặt trăng |
| D-026 | L11 · từ vựng · ID 172 日 (rì) | Thiếu nghĩa 'ngày' – nghĩa chính trong HSK 1. | ngày; mặt trời |
| D-027 | L6 · từ vựng · ID 112 零 (líng) | 'không' dễ nhầm với 不; nên ghi rõ 'số không'. | số không; không |
| D-028 | L2 · từ vựng · ID 79 很 (hěn) | Chỉ có nhãn từ loại, không có nghĩa tiếng Việt. | rất |
| D-029 | L14 · từ vựng · ID 236 小时 (xiǎoshí) | 'giờ' trùng với 点 (giờ điểm); nên ghi 'tiếng (đồng hồ)'. | tiếng (đồng hồ) |
| D-030 | L9 · từ vựng · ID 103 课 (kè) | Trong bài 9 (上课/下课) nghĩa là 'tiết học/bài học'. | bài học; tiết học; môn học |
| D-031 | Gloss chứa ký hiệu từ điển thô | Lộ Hán tự phồn thể, pinyin số và viết tắt từ điển ngay trong nghĩa hiển thị cho học viên. | Nghĩa thuần Việt, ghi chú kỹ thuật tách riêng (nếu cần). |
| D-032 | Gloss chỉ có nhãn ngữ pháp | Nhãn ngữ pháp chiếm chỗ nghĩa; không sai nhưng không thân thiện với người mới học. | Đặt nghĩa chính trước, nhãn ngữ pháp trong ngoặc sau. |
| D-033 | L4 · 女儿 | Khác với dạng nǚ'ér (dấu nháy thẳng) trong câu ví dụ; có thể gây khác biệt khi xử lý chuỗi/TTS. | Dùng thống nhất một ký tự dấu nháy. |
| D-034 | L9 · 那里 | CVDICT ghi nàli (thanh nhẹ); không sai tuyệt đối nhưng khác quy ước thanh nhẹ đang dùng cho 这里/那里. | Thống nhất nàli/nàlǐ theo một quy ước. |
| D-035 | L11 · hội thoại 1 và 3 | Trong cùng bài, nhân vật vừa nói đang là sinh viên đại học vừa nói muốn học đại học. | Sửa câu thứ hai thành '我想读研究生' hoặc '我想毕业以后做老师'. |
| D-036 | L11 · reading.vi | Bản dịch bỏ mệnh đề 'cũng học tiếng Trung' và thêm ý 'biết nói' không có trong câu gốc. | Dịch đủ ý: 'Tôi học tiếng Hán, cũng học tiếng Trung.' |
| D-037 | L1 · dialogues · trường vi | Tên người nói bị lặp: renderer đã hiển thị '王一飞：' riêng, rồi bản dịch lại thêm 'Vương Nhất Phi:'. | Bỏ tiền tố tên trong trường vi (các bài khác đã đúng). |
| D-038 | L3 · dialogue 3 vi | Dùng dấu hỏi full-width '？' trong câu tiếng Việt. | Dùng '?'. |
| D-039 | L10 · grammar vi | Cách diễn đạt tối nghĩa; '这些水果' nên dịch 'Chỗ trái cây này' hoặc 'Những trái cây này'. | Những trái cây này bao nhiêu tiền? |
| D-040 | Recall · 42 câu tiếng Việt | Câu tiếng Việt kết thúc bằng dấu chấm Trung '。' thay vì '.'. | Dùng dấu '.' cho câu tiếng Việt. |
| D-041 | L4 · reading.py | Pinyin chứa dấu liệt kê Trung '、', không phải ký tự Latin; TTS có thể đọc sai hoặc ngắt bất thường. | Dùng dấu phẩy Latin trong pinyin. |
| D-042 | L12 · listening.py | Viết dính 'búxià' trong khi các câu khác viết 'bú xià'; không nhất quán khoảng trắng. | bú xià |
| D-043 | L9 · reading.py | Tách 'xuéshēng men' trong khi nơi khác viết 'Xuéshengmen'. | Thống nhất xuéshengmen. |
| D-044 | Chữ luyện viết không thuộc từ vựng của chính bài | Học viên luyện viết chữ chưa được học trong bài hiện tại (không sai kiến thức, nhưng lệch thiết kế). | Chọn chữ thuộc từ vựng của bài, hoặc ghi rõ 'chữ ôn lại từ bài trước'. |
| D-045 | writingPinyin | Không nhất quán quy ước viết hoa pinyin giữa các bài. | Thống nhất chữ thường cho âm tiết đơn (trừ danh từ riêng). |
| D-046 | Quiz câu 5 của L11 và L13 | Trùng lặp một phần; có thể là ôn tập có chủ đích nhưng nên ghi rõ. | Giữ nếu là ôn tập có chủ đích; nếu không, đổi câu hỏi L13. |
| D-047 | Chữ luyện viết lặp | Lặp lại có thể là ôn tập; không phải lỗi dữ liệu nghiêm trọng. | Ghi rõ mục đích ôn tập hoặc đa dạng hóa chữ. |
| D-049 | Nút cấp độ HSK | Hai cấp độ khác nhau cùng màu, giảm khả năng phân biệt. | Đổi màu C3 khác HSK 2. |
| D-050 | Widget 'Trợ lý AI đa năng' góc phải dưới | Cản tầm nhìn và có thể che nút. | Cho phép thu gọn/ẩn hoặc giảm kích thước trên mobile. |
| D-051 | Topbar sticky | Chiếm nhiều diện tích, làm nội dung bị đẩy xuống và tăng lỗi che khuất khi cuộn. | Giảm chiều cao topbar khi cuộn hoặc ở desktop. |
| D-052 | Modal luyện viết ở 390×844 | Ô luyện viết nhỏ, chữ mẫu và nét khó quan sát trên điện thoại. | Xếp 1 cột ở ≤520px để tăng kích thước ô viết. |
| D-053 | Font stack body | Không khai báo font CJK dự phòng; trên hệ thống thiếu font CJK, Hán tự hiển thị thành ô vuông (đã gặp trong môi trường kiểm thử). | Thêm 'Noto Sans SC','Microsoft YaHei','PingFang SC' vào font stack. |
| D-054 | Nhấn nút 🔊 liên tiếp 5 lần | Có nguy cơ phát lặp nhiều lần nếu người dùng bấm nhanh trước khi utterance đầu bắt đầu (speaking còn false). | Mỗi lần bấm nên thay thế lần đọc trước (cancel ngay khi có yêu cầu mới). |
| D-055 | Điều hướng bài học | Thiếu nút chuyển bài trước; phải quay lại danh sách. | Thêm nút '← Bài trước' (disable ở bài 1). |
| D-056 | Bài học | Không theo dõi được tiến độ học; checklist yêu cầu kiểm tra hạng mục này. | Bổ sung đánh dấu hoàn thành + lưu tiến độ (nếu muốn). |
| D-057 | Modal luyện viết | Thiếu chức năng xóa nét thủ công; người học chỉ có thể viết tiếp hoặc luyện lại. | Thêm nút 'Xóa nét' (nếu cần). |
| D-058 | L1 · quiz câu 1 · giải thích | Giải thích tối nghĩa và lặp ('您好 dùng đại từ kính trọng 您' + dòng pinyin lặp ý). | Viết lại rõ vì sao 您好 lịch sự hơn 你好; bỏ dòng pinyin trùng. |

> Bảng đầy đủ 57 dòng với đầy đủ trường (hiện tại, vấn đề, mong đợi, bằng chứng, đề xuất, độ chắc chắn) nằm trong `data-issues.csv` và `data-issues.json`.

---

## G. Đánh giá tổng thể HSK 1

| Hạng mục | Điểm (thang 10) | Nhận xét |
|---|---|---|
| Giao diện | **8.0** | Hài hòa, nhất quán, rõ ràng; trừ điểm vì che khuất sticky, metadata nhỏ/nhạt |
| Nội dung | **7.0** | Đủ 15 bài/300 từ, cấu trúc tốt; trừ vì mâu thuẫn L4 và xuyên bài |
| Chức năng | **9.0** | Toàn bộ nút chính hoạt động, không lỗi JS; thiếu bài trước/hoàn thành/xóa nét |
| Phát âm | **Chưa chấm** | Luồng TTS đúng; không có voice để xác minh âm thanh |
| Luyện viết | **8.5** | 62/62 chữ tải nét, chấm nét tốt; lỗi pinyin 息, chữ 场 ngoài phạm vi, thiếu xóa nét |
| Độ chính xác Hán tự | **9.8** | 300/300 đúng chữ, giản thể nhất quán |
| Độ chính xác Pinyin | **9.2** | Biến điệu đúng; 1 lỗi thanh điệu, vài lỗi nhất quán |
| Độ chính xác nghĩa tiếng Việt | **6.5** | 1 sai hoàn toàn, 10 sai/không đúng ngữ cảnh, nhiều gloss thô |

**Kết luận tổng thể:** HSK 1 **vận hành ổn định, giao diện tốt, dữ liệu Hán tự/Pinyin chính xác cao**. Vấn đề lớn nhất là **chất lượng gloss tiếng Việt** (lấy nghĩa đầu tiên của từ điển) và **một số mâu thuẫn nội dung**. Không có lỗi P0, không có chức năng nào bị hỏng hoàn toàn.

---

## H. Danh sách công việc đề xuất (theo thứ tự ưu tiên)

> Đây là **đề xuất**, không phải quyết định triển khai. ChatGPT quyết định cuối cùng.

### Ưu tiên 1 — Sửa ngay (P1)
1. **D-001**: sửa gloss 新 → “mới; vừa mới”.
2. Thêm kiểm tra tự động: gloss không chứa `viết tắt của`, `biến thể`, `[pinyin số]`, `LT:`, `|`.

### Ưu tiên 2 — Sửa trong đợt tới (P2)
3. **D-002…D-012**: sửa 11 gloss sai/không đúng ngữ cảnh (热, 太, 回, 里, 哪, 钱, 块, 件, 菜, 好玩儿, 面条儿).
4. **D-013**: sửa pinyin luyện viết 息 → xī.
5. **D-014**: bỏ `shéi/shuí` khỏi chuỗi TTS, chọn một cách đọc.
6. **D-015/D-016**: thống nhất nhân vật và mô hình gia đình (L4 và xuyên bài).
7. **D-017**: bỏ chữ 场 khỏi luyện viết HSK 1.
8. **D-018**: thêm `scroll-margin-top` cho các phần để không bị topbar che.
9. **D-019**: đồng bộ offset sticky của cột menu với chiều cao topbar.
10. **D-020**: tăng vùng chạm nút biểu tượng lên ≥44×44px.
11. **D-021**: tăng cỡ/màu metadata “ID kho HSK BVT”.
12. **D-022**: bổ sung focus management + focus trap cho modal luyện viết.
13. **D-023**: thống nhất quy ước thanh nhẹ 生/边.

### Ưu tiên 3 — Cải thiện (P3)
14. Làm sạch 5 gloss còn ký hiệu từ điển thô (D-031).
15. Bổ sung nghĩa còn thiếu: 口, 月, 日, 零, 很, 小时, 课 (D-024…D-030).
16. Chuẩn hóa dấu câu/apostrophe/khoảng trắng pinyin (D-033, D-034, D-038, D-040, D-041, D-042, D-043).
17. Viết lại giải thích quiz L1 câu 1 (D-058).
18. Sửa logic/dịch L11 (D-035, D-036), L1 (D-037), L10 (D-039).
19. Điều chỉnh chữ luyện viết theo bài (D-044), viết hoa pinyin (D-045).
20. Quyết định giữ/đổi quiz trùng L11/L13 (D-046) và chữ viết lặp (D-047).
21. Cải thiện màu/tương phản (D-049), widget AI (D-050), topbar (D-051), modal mobile (D-052), font CJK fallback (D-053).
22. Xem xét thêm nút Bài trước, Hoàn thành bài, Xóa nét (D-055, D-056, D-057).
23. Xác minh và xử lý phát lặp TTS (D-054) trên thiết bị thật.

---

## I. Các hạng mục CHƯA thể xác minh

| Hạng mục | Lý do | Đã làm được |
|---|---|---|
| **Chất lượng âm thanh TTS thực tế** (đúng thanh điệu, không méo, không ngắt) | Chromium headless có 0 voice (`getVoices()=[]`), không có thiết bị âm thanh | Xác minh text/lang đưa vào TTS; xác minh nút gọi đúng |
| **Phát âm đúng/sai theo từng từ** | Phụ thuộc voice zh-CN của hệ điều hành | Đối chiếu dữ liệu pinyin/Hán tự; không kết luận âm thanh |
| **Thứ tự nét từng chữ so với chuẩn 笔顺** | Cần kiểm tra thủ công từng nét của 58 chữ | Xác minh 62/62 chữ tải được dữ liệu nét và hoạt ảnh chạy |
| **Nhận diện nét của người viết** (chấm đúng/sai) | Cần mô phỏng thao tác vẽ nét thật | Xác minh nút “Bắt đầu luyện” khởi tạo quiz, có callback đúng/sai |
| **Hành vi trên iOS Safari / Android Chrome thật** | Chỉ có Chromium desktop/emulation | Kiểm tra 4 viewport, touch emulation, không tràn ngang |
| **Chế độ offline/PWA** | Không kiểm tra service worker trong phạm vi này | Xác định Hanzi Writer tải từ CDN (cần mạng) |
| **TTS có phát lặp khi bấm nhanh** | Không có voice nên `speaking` luôn false | Ghi nhận dấu hiệu (D-054), cần thiết bị thật |

**Không tuyên bố hoàn thành 100%.** Các mục trên cần kiểm tra bổ sung trên thiết bị thật.

---

## J. Tổng kết các vấn đề cần ChatGPT quyết định

1. **Có sửa ngay D-001 (新) không**, và có áp dụng kiểm tra tự động chặn gloss rác cho toàn bộ 300 từ không?
2. **Phạm vi sửa gloss**: chỉ 11 từ P2, hay rà soát lại toàn bộ 300 gloss theo ngữ cảnh HSK 1?
3. **Xử lý mâu thuẫn nội dung L4/xuyên bài**: chọn một persona và sửa đồng bộ, hay giữ nguyên và ghi chú?
4. **Có bổ sung tính năng** “Bài trước”, “Hoàn thành bài”, “Xóa nét” không? (hiện không có)
5. **Có sửa lỗi sticky/scroll** (D-018, D-019) trong đợt này không?
6. **Có tăng kích thước nút mobile** (D-020) và chỉnh màu metadata (D-021) không?
7. **Có thêm focus trap** cho modal luyện viết (D-022) không?
8. **Có đổi màu HSK 7–9 C3** để không trùng HSK 2 (D-049) không? (ngoài phạm vi nội dung HSK 1 nhưng ảnh hưởng giao diện chung)
9. **Có cần kiểm tra lại TTS trên thiết bị thật** trước khi kết luận về phát âm không?
10. **Có giữ quiz trùng L11/L13** như ôn tập có chủ đích không?

---

## K. Danh mục bằng chứng

| Tệp | Nội dung |
|---|---|
| `QA/HSK1/QA_HSK1_FULL_AUDIT.md` | Báo cáo này |
| `QA/HSK1/data-issues.csv` | 57 lỗi đầy đủ trường (UTF-8 BOM, mở được Excel) |
| `QA/HSK1/data-issues.json` | Cùng dữ liệu + danh sách PASS |
| `QA/HSK1/all-lessons-render-check.json` | Kết quả render 15/15 bài |
| `QA/HSK1/writing-chars-test.json` | Kết quả 62/62 chữ luyện viết |
| `QA/HSK1/functional-test-log.txt` | Log kiểm tra nút/quiz/recall/điều hướng |
| `QA/HSK1/mobile-test-log.txt` | Log mobile: tap target, contrast, menu |
| `QA/HSK1/screenshots/` | ảnh minh chứng (4 viewport, từng phần, modal, lỗi sticky/scroll) |

### K.1. Ảnh minh chứng chính

- `screenshots/desktop-1920-lesson1.png`, `laptop-1366-lesson1.png`, `tablet-768-lesson1.png`, `mobile-390-lesson1.png`
- `screenshots/section-words-1366.png`, `section-words-tablet.png`, `section-words-mobile.png`
- `screenshots/section-quiz-1366.png`, `section-quiz-mobile.png`
- `screenshots/section-header-1366.png`, `section-header-mobile.png`
- `screenshots/writing-modal-desktop.png`, `writing-modal-mobile.png`
- `screenshots/partnav-laptop.png` (lỗi che tiêu đề), `sticky-desktop.png` (lỗi che menu)
- `screenshots/lesson-list-1366.png` (màu cấp độ), `mobile-390-lessonlist.png`
- `screenshots/desktop-dict-hsk1.png`, `mobile-390-dict-hsk1.png`

---

## L. Cam kết phạm vi

- Chỉ kiểm tra HSK 1.
- **Không sửa** HTML, CSS, JavaScript, JSON.
- **Không** thay thế/xóa dữ liệu, không đổi cấu trúc giáo trình.
- **Không** commit, push, merge.
- **Không** thay đổi dữ liệu HSK khác.
- Mọi lỗi đều có vị trí, dữ liệu hiện tại, hành vi mong đợi, mức độ và bằng chứng.
- Đã phân biệt rõ **lỗi thực sự** với **đề xuất cải thiện** và **hạn chế môi trường kiểm thử**.
