# QA_HSK2_FULL_AUDIT — Kiểm toán toàn diện HSK 2

**Dự án:** HỌC TIẾNG TRUNG BVT — phiên bản **V43.0**
**Menu:** 18 — GIÁO TRÌNH HSK 3.0
**Phạm vi:** toàn bộ HSK 2 (15 bài, 200 từ vựng)
**Ngày kiểm tra:** 2026-12-19
**Commit cơ sở:** `f1b5bff26e0a4d9f715e261901847347a6454651` (`origin/main` tại thời điểm bàn giao)
**Ghi chú main:** trong quá trình kiểm tra, `main` tiến từ `5a86b22` → `f35a261` (HSK 1 remediation + palette C3) → `f1b5bff` (chỉ căn lại kỳ vọng test). `data/hsk2-course-lessons.json` và phần renderer HSK 2 không thay đổi giữa các mốc này; toàn bộ phát hiện đã được kiểm tra lại trên `f35a261` và giữ nguyên trên `f1b5bff`.
**Website công khai:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
**Nhánh báo cáo:** `qa/hsk2-full-audit` (chỉ chứa tài liệu QA; không sửa mã nguồn/dữ liệu)

---

## 1. Kết luận điều hành

HSK 2 **hiển thị và vận hành được toàn bộ 15 bài**, không có lỗi console, không tràn ngang ở 4 kích thước, và các tương tác chính (mở bài, chuyển bài, chọn đáp án, nghe TTS, mở bảng luyện viết cho từ hợp lệ) hoạt động.

Tuy nhiên, kiểm toán xác nhận **31 lỗi/nhóm lỗi**, trong đó **6 lỗi P1** ảnh hưởng trực tiếp đến chất lượng học:

1. **Toàn bộ 45 mục PHÁT ÂM hiển thị pinyin không khớp câu tiếng Trung** (lấy pinyin của câu khác).
2. **Nút nghe PHÁT ÂM đọc câu hướng dẫn**, không đọc từ/câu mục tiêu.
3. **7/90 mục LUYỆN VIẾT có hậu tố số** (`别1`, `等1`, `花1`, `打1`, `点2`, `花2`, `过去1`); bấm không mở bảng luyện nét.
4. **Phần ÔN TẬP không hiển thị nghĩa tiếng Việt** của câu cần viết, chỉ có nhãn chung; mục 4 là câu meta.
5. **05 lỗi pinyin thanh điệu/ranh giới từ** trong câu học thuật (zhāojí, juǎn, dūhuì, tiānxià).
6. **Nghĩa của từ đồng hình 过/花 bị gộp chung**, gắn sai từ loại (4 bản ghi).

Ngoài ra có **10 lỗi P2** (quiz Q4 hỏi sai người nói 15/15; giải thích Q2 sai 10/15; vai hội thoại bị đảo ở Bài 1/5/13; 43/200 từ không xuất hiện trong bài; dấu câu tiếng Trung trong bản dịch; v.v.) và **15 lỗi P3** (trùng tiêu đề ngữ pháp, pinyin mục tiêu bài, xuống dòng từ 4 chữ, URL nguồn 404, v.v.).

**Không có lỗi P0** theo định nghĩa của đề bài: không có chức năng chính nào bị vô hiệu hoàn toàn trên diện rộng, và dữ liệu không bị sai toàn bộ theo cách khiến bài học không thể mở.

> Điểm quan trọng: các lỗi P1 số 1–4 **có thể tái hiện trên website production V43.0**, không chỉ trên bản local. Ảnh `hsk2-LIVE-01`, `hsk2-LIVE-02` là bằng chứng từ production. Đã kiểm tra lại production sau lần deploy main `f1b5bff` (06:52): pinyin phát âm, nhãn ôn tập, Q4 và `别1` vẫn lỗi; nút “← Bài trước” đã có.

---

## 2. Phạm vi và phương pháp

### 2.1 Phạm vi
- Toàn bộ 15 bài HSK 2 trong `data/hsk2-course-lessons.json` (`version = HSK2-15-lesson-content-v1`, `level = 2`, `totalVocabulary = 200`).
- Toàn bộ 200 bản ghi từ vựng, 45 cấu trúc ngữ pháp, 45 hội thoại (165 lượt lời), 45 mục phát âm, 15 bài nghe, 15 bài đọc, 60 mục ôn tập, 75 câu quiz, 90 mục luyện viết.
- Giao diện và chức năng tại Menu 18 trên website local và website production.
- Đối chiếu với HSK 1 (chỉ đọc, không sửa).

### 2.2 Phương pháp
- Đọc trực tiếp dữ liệu nguồn; không kết luận chỉ vì JSON hợp lệ.
- Render website thật bằng **Chromium 156 + Playwright (Python)**; thao tác click/input thật; đọc DOM, `getBoundingClientRect`, `getComputedStyle`, `speechSynthesis`.
- Chụp ảnh màn hình 1920 / 1366 / 768 / 390 px; chụp riêng từng phần bài học.
- Đối chiếu pinyin với `pypinyin` và `data/cvdict-vi-2024-tones-122523.json`; kiểm tra thủ công các trường hợp đa âm/từ đồng hình.
- Kiểm tra production bằng Playwright trên URL GitHub Pages.
- Kiểm tra lỗi mạng bằng cách chặn request và chặn Service Worker.

### 2.3 Giới hạn
- Không có thiết bị iOS/Android thật; kiểm tra responsive bằng emulation của Chromium.
- Không nghe được âm thanh thật trong môi trường headless; chỉ xác minh **nội dung chuỗi được đưa vào TTS** và việc TTS được gọi. Chất lượng phát âm/giọng đọc không thể đánh giá.
- Không có dữ liệu giáo trình gốc để đối chiếu tiêu đề/thứ tự bài: URL Bdemy trong `source` trả **HTTP 404**.
- Không kiểm tra được nhận diện nét chữ bằng tay/vẽ thật; chỉ xác minh bảng luyện viết mở và Hanzi Writer được gọi.

---

## 3. Cấu trúc HSK 2 thực tế

### 3.1 Thống kê

| Hạng mục | Số lượng | Ghi chú |
|---|---:|---|
| Bài học | 15 | `n = 1..15`, đúng thứ tự |
| Bản ghi từ vựng | 200 | ID 301–500, 200 ID duy nhất |
| Headword duy nhất | 198 | 2 headword lặp: 过 (ID 347, 351), 花 (ID 357, 358) |
| Cấu trúc ngữ pháp | 45 | 3/bài; 43 tiêu đề duy nhất (2 cặp trùng) |
| Hội thoại | 45 | 3/bài; 165 lượt lời |
| Mục phát âm | 45 | 3/bài |
| Bài nghe | 15 | 1/bài |
| Bài đọc | 15 | 1/bài |
| Mục ôn tập | 60 | 4/bài |
| Câu quiz | 75 | 5/bài |
| Mục luyện viết | 90 | 6/bài |
| Câu tiếng Trung (không tính lựa chọn quiz) | 360 | title + grammar + dialogue + listening + reading + recall + pronunciation |
| Chuỗi tiếng Trung (tính cả lựa chọn quiz) | 405 | |

### 3.2 Cấu trúc 11 phần của mỗi bài (đã xác minh trên DOM)
1. MỤC TIÊU BÀI HỌC
2. TỪ VỰNG TRỌNG TÂM HSK2
3. PHÁT ÂM VÀ THANH ĐIỆU
4. ĐIỂM NGỮ PHÁP VÀ CẤU TRÚC
5. BÀI KHÓA – 3 VĂN BẢN HỘI THOẠI
6. NGHE HIỂU – NGHE VÀ CHỌN
7. LUYỆN ĐỌC NHANH – ĐỌC ĐOẠN VĂN
8. ÔN TẬP – VIẾT LẠI BẰNG HÁN TỰ
9. LUYỆN VIẾT HÁN TỰ
10. KIỂM TRA CUỐI BÀI
11. NGHE – AUDIO BÀI HỌC

Tất cả 15 bài đều render đủ 11 phần; số từ mỗi bài 12–16; quiz 5; writing 6; recall 4.

### 3.3 Ánh xạ dữ liệu
- 200/200 từ khớp 1-1 với ID 301–500 trong `data/hsk-3.0-cti-2026-12-05.json`.
- Không có ID trùng; không có từ ngoài kho HSK 3.0.
- Chỉ 1 headword trùng với HSK 1: **点** (HSK1 ID 33; HSK2 ID 336) — trùng hợp lệ do tích lũy chương trình.
- Không phát hiện chữ phồn thể trong 200 từ.

---

## 4. Kết quả kiểm tra theo hạng mục

### A. Cấu trúc và dữ liệu — ĐẠT một phần
- Đúng 15 bài, đúng thứ tự, đủ 11 phần.
- 200 ID duy nhất, ánh xạ đúng kho HSK 3.0.
- **Không đạt:** 43/200 từ không xuất hiện trong văn bản bài (HSK2-010); 2 headword lặp với gloss gộp (HSK2-006); 7 writing có hậu tố số (HSK2-003).
- **Không đạt:** 4 mục phát âm dùng placeholder nghĩa (HSK2-025).

### B. Độ chính xác tiếng Trung — ĐẠT một phần
- Chữ Hán: không phát hiện sai chữ, không có phồn thể.
- Pinyin từ vựng: 200/200 khớp kho HSK 3.0; các khác biệt với pypinyin đều là thanh nhẹ/erhua/sandhi hợp lệ.
- Pinyin câu: **05 lỗi xác nhận** (HSK2-005) và **45 mục phát âm hiển thị sai pinyin** (HSK2-001).
- Nghĩa tiếng Việt: 4 bản ghi đồng hình bị gộp nghĩa (HSK2-006); 1 lỗi dịch quan hệ trong bài đọc (HSK2-013).

### C. Câu ví dụ — ĐẠT một phần
- 360 câu tiếng Trung không bị cắt, không có hai câu ghép nhầm, không có dấu câu lỗi.
- **Không đạt:** phần phát âm dùng câu hướng dẫn thay vì câu ví dụ thật (HSK2-001/002).
- **Không đạt:** 120 bản dịch hội thoại dùng dấu câu tiếng Trung (HSK2-012).
- **Không đạt:** phần ôn tập không hiển thị nghĩa tiếng Việt (HSK2-004).

### D. Ngữ pháp — ĐẠT phần lớn
- 45 cấu trúc, công thức và giải thích nhìn chung chính xác.
- **Không đạt:** 2 cặp tiêu đề trùng (HSK2-017); 1 bản dịch câu hỏi thành câu kể (HSK2-027); không liên kết với 78 cấu trúc HSK 2 của Menu 1.3 (HSK2-024, cần xác minh).

### E. Giao diện — ĐẠT phần lớn
- Bố cục rõ, màu teal đúng quy ước Menu 18; chữ Hán 22px dễ đọc; không tràn ngang.
- **Không đạt:** nút 30–32px, pinyin 11px, body 12px trên mobile (HSK2-015); “不好意思” xuống 2 dòng (HSK2-021); launcher AI che nội dung (HSK2-028).

### F. Chức năng — ĐẠT phần lớn
- Mở bài, chuyển bài, **“← Bài trước”** (bổ sung trên main mới), quay lại, nhảy phần, chọn đáp án, nghe TTS, mở Menu 7 và quay lại đều hoạt động.
- **Không đạt:** 7/90 nút luyện viết không hoạt động (HSK2-003); nội dung nghe phát âm sai (HSK2-002); ôn tập thiếu nghĩa tiếng Việt (HSK2-004) và phân biệt dấu câu (HSK2-014); quiz Q4/Q2 sai ngữ nghĩa (HSK2-007/008).

### G. Tương thích thiết bị — ĐẠT
- 1920 / 1366 / 768 / 390: **không tràn ngang**, không phần tử tràn viewport, không chồng lấn nghiêm trọng.
- Modal luyện viết trên 390px: 366×610, khung viết 152×152, hoạt động.
- Hạn chế: chỉ emulation Chromium, không có thiết bị thật.

### H. Âm thanh và luyện viết — ĐẠT một phần
- TTS được gọi đúng khi bấm từ vựng; play-all từ vựng đọc đủ danh sách.
- **Không đạt:** phát âm đọc câu hướng dẫn (HSK2-002).
- Luyện viết: 83/90 mở được modal; 7/90 không (HSK2-003).
- Không xác minh được chất lượng giọng đọc và nhận diện nét vẽ thật.

---

## 5. Danh sách lỗi và mức độ

Tổng: **31 mục** — P0: **0**, P1: **6**, P2: **10**, P3: **15**.

| ID | Mức | Nhóm | Tóm tắt | Bài |
|---|---|---|---|---|
| HSK2-001 | P1 | Data/Pinyin | Pinyin phần phát âm không khớp câu (45/45) | 1–15 |
| HSK2-002 | P1 | Function/Audio | Nút nghe phát âm đọc câu hướng dẫn | 1–15 |
| HSK2-003 | P1 | Function/Data | 7/90 mục luyện viết có hậu tố số, bấm không mở | 2,5,6,7,8,15 |
| HSK2-004 | P1 | Content/Function | Ôn tập không hiển thị nghĩa tiếng Việt (60/60) | 1–15 |
| HSK2-005 | P1 | Data/Pinyin | 05 lỗi thanh điệu/ranh giới từ | 7,9,10 |
| HSK2-006 | P1 | Data/Meaning | Gộp nghĩa 过/花, sai từ loại | 4,8 |
| HSK2-007 | P2 | Content/Quiz | Q4 hỏi “Người B” nhưng đáp án là câu cuối của A/C (15/15) | 1–15 |
| HSK2-008 | P2 | Content/Quiz | Giải thích Q2 “Câu đầu tiên” sai 10/15 | 1,3,4,6,7,9,10,12,13,15 |
| HSK2-009 | P2 | Content/Dialogue | Vai người nói bị đảo ở hội thoại mở rộng | 1,5,13,14 |
| HSK2-010 | P2 | Content/Data | 43/200 từ không xuất hiện trong bài | 1–15 |
| HSK2-011 | P2 | Content/Dialogue | D1/D2 Bài 7 gần trùng (0,83) | 7 |
| HSK2-012 | P2 | Data/Formatting | 135 dấu câu tiếng Trung trong bản dịch Việt | 1–15 |
| HSK2-013 | P2 | Translation | “Cô của cô Vương” thay vì “Chị gái của cô Vương” | 1 |
| HSK2-014 | P2 | Function/UX | Ôn tập phân biệt dấu câu khi chấm | 1–15 |
| HSK2-015 | P2 | UI/UX | Nút 30–32px, pinyin 11px, body 12px | 1–15 |
| HSK2-016 | P2 | Consistency | HSK 1 và HSK 2 khác nhau ở x[5]/writing | HSK1 vs HSK2 |
| HSK2-017 | P3 | Content/Grammar | 2 cặp tiêu đề ngữ pháp trùng | 3,13,5,14 |
| HSK2-018 | P3 | Data/Formatting | goalsPinyin là chuỗi từ khóa rời | 1–15 |
| HSK2-019 | P3 | Data/Formatting | Pinyin D2/D3 viết thường/tách rời | 1–15 |
| HSK2-020 | P3 | Data/Formatting | “shéi/shuí” trong cùng câu | 14 |
| HSK2-021 | P3 | UI/Layout | “不好意思” xuống 2 dòng | 1 |
| HSK2-022 | P3 | Documentation/UI | URL nguồn Bdemy 404, không có link nguồn/audio ngoài | 1–15 |
| HSK2-023 | P3 | Content/Design | Bài nghe trùng hội thoại chính; nhiễu cố định | 1–15 |
| HSK2-024 | P3 | Consistency/Coverage | 45 cấu trúc không liên kết 78 cấu trúc Menu 1.3 | 1–15 |
| HSK2-025 | P3 | Data/Content | 4 mục phát âm dùng placeholder nghĩa | 2,5,7,8 |
| HSK2-026 | P3 | Data/Consistency | writingPinyin 过 Bài 4 “Guò” vs “guo” | 4 |
| HSK2-027 | P3 | Translation | Câu hỏi ngữ pháp dịch thành câu kể | 4 |
| HSK2-028 | P3 | UI/Layout | Launcher AI che nội dung trên mobile | 1–15 |
| HSK2-029 | P3 | Content/Dialogue | Mâu thuẫn nhỏ Bài 9/14 | 9,14 |
| HSK2-030 | P3 | Feature gap | Không có tìm kiếm/lọc trong HSK 2 | 1–15 |
| HSK2-031 | P3 | UX/Loading | Không có chỉ báo tải danh sách bài | 1–15 |

Chi tiết đầy đủ (hiện tại / mong đợi / tái hiện / hướng sửa / bằng chứng): xem `QA_HSK2_ISSUES.csv` và `QA_HSK2_ISSUES.json`.

---

## 6. 10 lỗi nghiêm trọng nhất

1. **HSK2-001** — Toàn bộ 45 mục phát âm hiển thị pinyin của câu khác. Người học đọc sai ngay từ phần luyện phát âm.
2. **HSK2-004** — Phần ôn tập không hiển thị nghĩa tiếng Việt; người học không biết phải viết câu nào.
3. **HSK2-003** — 7 mục luyện viết bấm không có phản hồi (`别1`, `等1`, `花1`, `打1`, `点2`, `花2`, `过去1`).
4. **HSK2-002** — Nút nghe phát âm đọc câu hướng dẫn thay vì từ/câu mục tiêu.
5. **HSK2-005** — 05 lỗi pinyin thanh điệu/ranh giới từ (zhāojí, juǎn, dūhuì, tiānxià).
6. **HSK2-006** — Nghĩa 过/花 bị gộp, gắn sai từ loại.
7. **HSK2-007** — Quiz Q4 hỏi sai người nói ở cả 15 bài.
8. **HSK2-008** — Giải thích Q2 “Câu đầu tiên” sai ở 10 bài.
9. **HSK2-009** — Vai người nói bị đảo trong hội thoại mở rộng (Bài 1, 5, 13).
10. **HSK2-010** — 43/200 từ vựng không xuất hiện trong bài, phá vỡ liên kết từ vựng–nội dung.

---

## 7. Đề xuất hướng xử lý (không thực hiện trong đợt này)

### Đợt khắc phục ưu tiên 1 (P1)
1. Sửa pipeline sinh `pronunciation`: đặt `x[5] = x[3]` hoặc bỏ `x[5]`; lý tưởng là thay `x[2]` bằng câu ví dụ thật và thêm trường `examplePinyin`.
2. Đổi `data-speak` và play-all sang từ/câu ví dụ; sửa join để không tạo “。。”.
3. Bỏ hậu tố số trong `writing`/`writingPinyin`; thêm test `entryForWord(w) !== null` cho 90/90.
4. Bổ sung trường `vi` cho 60 mục `recall` và render trường đó; thay mục 4 bằng câu thật.
5. Sửa 05 chuỗi pinyin lỗi; thêm kiểm tra pinyin theo từ điển.
6. Tách gloss 过/花 theo từ loại.

### Đợt khắc phục ưu tiên 2 (P2)
7. Sinh Q4 theo đúng người nói của câu cuối; sửa q[3].
8. Sinh giải thích Q2 theo đáp án thực tế, không hardcode “Câu đầu tiên”.
9. Rà soát 45 hội thoại, gán vai nhất quán.
10. Tích hợp 43 từ chưa dùng vào hội thoại/bài đọc hoặc phân bổ lại.
11. Chuẩn hóa dấu câu Việt trong toàn bộ trường `vi`.
12. Sửa lỗi dịch “Cô của cô Vương”.
13. Bỏ dấu câu khi chấm ôn tập.
14. Tăng tap target/font pinyin trên mobile.
15. Áp dụng cùng validator cho HSK 1 và HSK 2 (không sửa HSK 1 trong đợt này).

### Đợt khắc phục ưu tiên 3 (P3)
16. Đổi tiêu đề ngữ pháp trùng; bỏ goalsPinyin cho câu Việt; chuẩn hóa pinyin D2/D3; chọn một cách đọc shéi/shuí; sửa cột từ 4 chữ; cập nhật URL nguồn; cải thiện bài nghe; bổ sung id ngữ pháp; điền nghĩa placeholder; đồng bộ writingPinyin; dịch đúng câu hỏi; ẩn launcher AI khi modal mở; sửa mâu thuẫn nhỏ; cân nhắc tìm kiếm/lọc; thêm loading state.

---

## 8. Đánh giá tổng thể

| Tiêu chí | Đánh giá |
|---|---|
| Cấu trúc dữ liệu | Tốt (15 bài, 11 phần, ánh xạ ID đúng) |
| Độ chính xác chữ Hán | Tốt (không phát hiện lỗi) |
| Độ chính xác pinyin từ vựng | Tốt |
| Độ chính xác pinyin câu | **Cần sửa** (05 lỗi + 45 mục phát âm) |
| Nghĩa tiếng Việt | Trung bình (4 gloss gộp, 1 lỗi dịch) |
| Câu ví dụ | Trung bình (nội dung ổn, nhưng phần phát âm/ôn tập sai mục đích) |
| Ngữ pháp | Khá tốt (2 cặp trùng tiêu đề, 1 lỗi dịch) |
| Giao diện | Khá tốt (responsive không tràn; tap target nhỏ) |
| Chức năng | Khá tốt (trừ luyện viết 7/90, ôn tập, quiz wording) |
| Âm thanh | **Chưa đạt** ở phần phát âm; TTS từ vựng hoạt động |
| Luyện viết | **Chưa đạt** ở 7/90 mục; 83/90 hoạt động |
| Tính nhất quán HSK 1 ↔ HSK 2 | **Chưa đạt** (khác biệt dữ liệu) |
| Khả năng tương thích thiết bị | Đạt trong phạm vi emulation |

**Kết luận:** HSK 2 đủ điều kiện để tiếp tục sử dụng như bản nháp học tập, nhưng **chưa đạt chất lượng để coi là hoàn chỉnh**. Cần ưu tiên sửa 6 lỗi P1 trước khi công bố là nội dung đã kiểm duyệt.

---

## 9. Xác nhận phạm vi

- **Không sửa mã nguồn** HTML/CSS/JavaScript.
- **Không sửa, xóa hoặc ghi đè** bất kỳ dữ liệu HSK 2 nào.
- **Không sửa** dữ liệu HSK 1, HSK 3 hoặc cấp khác.
- **Không thay đổi** phiên bản V43.0.
- **Không push** lên `main`; **không merge**.
- Nhánh `qa/hsk2-full-audit` chỉ chứa tài liệu QA, log và ảnh chụp.

---

## 10. Đường dẫn báo cáo

- `QA_HSK2_AUDIT/QA_HSK2_FULL_AUDIT.md` (tệp này)
- `QA_HSK2_AUDIT/QA_HSK2_ISSUES.csv`
- `QA_HSK2_AUDIT/QA_HSK2_ISSUES.json`
- `QA_HSK2_AUDIT/QA_HSK2_DATA_AUDIT.md`
- `QA_HSK2_AUDIT/QA_HSK2_FUNCTIONAL_TEST.md`
- `QA_HSK2_AUDIT/QA_HSK2_RESPONSIVE_TEST.md`
- `QA_HSK2_AUDIT/QA_HSK2_TEST_LOG.md`
- `QA_HSK2_AUDIT/QA_HSK2_TEST_OUTPUT_hsk2-course.txt`
- `QA_HSK2_AUDIT/QA_HSK2_SCREENSHOTS/`
