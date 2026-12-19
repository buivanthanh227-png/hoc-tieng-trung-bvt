# Kiểm toán ngôn ngữ, biên soạn và chất lượng giáo trình Menu 18 — HSK 1–9

- Ngày: 2026-12-19
- Nhánh: `audit/menu18-hsk1-9-language-editorial`
- Pull Request: [#139](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/139)
- Gốc: `origin/main` @ `39eb474` (Merge HSK 6-9 audit integration, V43.0)
- Commit dữ liệu và kiểm thử (đợt đầu): `b47bc6e6fb74b7f9992ac56f63ed62aee3863085`
- Commit báo cáo (đợt đầu): `f69f964bd376cc0de06a28979084fd99d745938c`
- Head cuối của PR: `98c1d417d088978f5ba2a08a12cd23968687ea33`
- Merge commit trên `main`: `8c1fa0dbceb88cd7ce9409f06bf59cc616892159`
- Phạm vi: Menu 18 — **GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)**, HSK 1–6 và HSK 7–9 (C1/C2/C3)
- Phiên bản ứng dụng: giữ nguyên **V43.0**. Menu 18 không có phiên bản riêng.
- Ngoài phạm vi: không thiết kế lại giao diện, không đổi schema Supabase, không đổi dữ liệu CTI gốc. Đợt cuối merge PR #139 và triển khai GitHub Pages theo yêu cầu bàn giao.

> **Cập nhật sau review PR #139:** các mục P1/P2/P3 được nêu trong `FINAL-REVIEW-PR139.md` đã được xử lý hoặc phân loại lại. Bổ sung **181 trường Pinyin (223 token chứa `一`)** ở HSK 2/4/5/7–9 và **24 ví dụ trong 4 bản ghi** ngân hàng ngữ pháp; sửa cache Menu 1.3 sang revision `20261219-editorial-b`; thêm kiểm thử hồi quy. Bộ QA hiện có **392 pass / 0 fail**, Python Pinyin **12/12 PASS**, validator HSK 7–9 **PASS**. Chi tiết ở mục 13.

## 1. Tổng quan HSK 1–9

| Cấp/nhóm | Bài | Vị trí từ vựng | Cấu trúc ngữ pháp | Đoạn hội thoại | Lượt lời | Quiz | Bài nghe |
|---|---:|---:|---:|---:|---:|---:|---:|
| HSK 1 | 15 | 300 | 47 | 45 | 103 | 75 | 15 |
| HSK 2 | 15 | 200 | 45 | 45 | 165 | 75 | 15 |
| HSK 3 | 15 | 500 | 96 | 45 | 194 | 90 | 15 |
| HSK 4 | 15 | 1.000 | 105 | 45 | 180 | 75 | 15 |
| HSK 5 | 15 | 1.600 | 70 | 45 | 135 | 75 | 15 |
| HSK 6 | 15 | 1.800 | 75 | 45 | 135 | 75 | 15 |
| C1 (bài 1–15) | 15 | 1.868 | 50 | 45 | 316 | 75 | 15 |
| C2 (bài 16–30) | 15 | 1.867 | 45 | 45 | 337 | 75 | 15 |
| C3 (bài 31–45) | 15 | 1.865 | 39 | 45 | 315 | 75 | 15 |
| **Tổng** | **135** | **11.000** | **572** | **405** | **1.880** | **690** | **135** |

Ghi chú: 572 là số cấu trúc ngữ pháp gắn trong 135 bài; ngân hàng ngữ pháp dùng chung Menu 1.3 có 593 bản ghi. Tổng 1.880 lượt lời đã được đối chiếu lại và sửa trong README (trước ghi 1.878; C2 thực tế 337, không phải 335).

## 2. Số lượng bài đã kiểm toán

- Đã kiểm tra cấu trúc và tính toàn vẹn dữ liệu của **toàn bộ 135 bài**.
- Đã đọc thủ công có chủ đích:
  - 30 câu hỏi nghe của HSK 1 và HSK 3 (toàn bộ).
  - 45 prompt quiz HSK 4 (Q3–Q5 của 15 bài).
  - 30 prompt/giải thích quiz đầu tiên của HSK 5 và HSK 6.
  - 3 bài C2 mẫu (bài 16, 22, 30): bài đọc, bản dịch, quiz, bài nghe.
  - 27 bản ghi ngữ pháp dùng chung có sửa đổi trong đợt đầu; sau review, 24 ví dụ thuộc 4 bản ghi (462, 467, 470, 476) được chuẩn hóa thêm Pinyin `一`.
  - 67 gloss HSK 7–9 có sửa đổi.
  - Toàn bộ 884 mục từ chuyên đề bổ sung của HSK 7–9.
- Đã quét tự động toàn bộ Pinyin, ID từ vựng, ID ngữ pháp, đáp án, trùng lặp và artifact từ điển trên 9 cấp.

## 3. Số lỗi theo từng cấp

Đơn vị đếm là **bản ghi/trường đã sửa**, không phải số ký tự. Một bản ghi có nhiều lỗi được xếp theo mức cao nhất.

| Cấp/nhóm | Mục đã sửa | Chi tiết chính |
|---|---:|---|
| HSK 1 | 2 | Cân bằng đáp án nghe (15 câu); giải thích cấu trúc bài 3 |
| HSK 2 | 1 | `比较长` → `bǐ jiào cháng` |
| HSK 3 | 1 | Cân bằng đáp án nghe (15 câu) |
| HSK 4 | 50 | 45 prompt quiz sang tiếng Việt; 5 lỗi Pinyin (`调整` ×2, `地` ×2, `商量` ×1) |
| HSK 5 | 22 | 5 gloss; 2 bài luyện viết; 15 prompt/giải thích quiz đầu |
| HSK 6 | 15 | 15 prompt/giải thích quiz đầu |
| HSK 7–9 | 70 | 67 gloss; 1 lỗi `地`; 2 nhóm đáp án (75 quiz C2 + 15 nghe C2) |
| Ngân hàng ngữ pháp dùng chung | 27 | Pinyin, chữ Hán, bản dịch ví dụ |
| README | 1 | Số lượt lời C2/tổng |
| **Tổng** | **189** | |

Ghi chú đếm: **27** là số bản ghi ngân hàng ngữ pháp thay đổi so với `main` trong đợt đầu (55 ví dụ). Đợt khắc phục sau review chuẩn hóa thêm **24 ví dụ trong 4 bản ghi** (462, 467, 470, 476); đây là tập con của 27 bản ghi, không phải 27 bản ghi mới.

## 4. Số lỗi theo P0/P1/P2/P3

| Mức | Số mục | Nội dung |
|---|---:|---|
| **P0** | **0** | Không có sai đáp án làm hiểu ngược, mất dữ liệu, hỏng bài học hoặc lỗi bảo mật. |
| **P1** | **38** | 4 nhóm lộ quy luật đáp án; 1 lỗi Pinyin HSK 2; 5 lỗi Pinyin HSK 4; 2 gloss sai nghĩa HSK 5; 3 gloss sai nghĩa/địa danh HSK 7–9; 1 lỗi `地` HSK 7–9; 21 bản ghi ngữ pháp sai Pinyin/chữ Hán/bản dịch; 1 giải thích HSK 1. |
| **P2** | **146** | 45 prompt HSK 4; 3 gloss metadata HSK 5; 2 bài luyện viết HSK 5; 30 prompt/giải thích HSK 5–6; 60 gloss metadata/diễn đạt HSK 7–9; 6 bản ghi ngữ pháp thiếu thành phần. |
| **P3** | **5** | 4 gloss chỉnh câu chữ HSK 7–9; 1 số liệu README. |
| **Tổng** | **189** | |

## 5. Danh sách lỗi đã sửa

### 5.1. Cân bằng đáp án (P1)

| Nhóm | Trước | Sau | Cách sửa |
|---|---:|---:|---|
| HSK 1 — nghe | 6/8/1 | 5/5/5 | Hoán vị phương án, giữ nguyên nội dung đáp án đúng |
| HSK 3 — nghe | 3/11/1 | 5/5/5 | Hoán vị phương án, giữ nguyên nội dung đáp án đúng |
| C2 — quiz | 67/1/7 | 25/25/25 | Hoán vị 75 câu, giữ nguyên nội dung đáp án đúng |
| C2 — nghe | 15/0/0 | 5/5/5 | Hoán vị 15 câu, giữ nguyên nội dung đáp án đúng |

Đã kiểm tra lại 30 câu nghe HSK 1/3: đáp án đúng vẫn khớp nội dung bài nghe và phần giải thích. Không có giải thích nào tham chiếu “A/B/C” hoặc “phương án 1/2/3” nên việc hoán vị không làm sai lời giải.

### 5.2. Pinyin và chữ Hán

- HSK 2, bài 8: `比较长` → `bǐ jiào cháng` (trước đọc nhầm `zhǎng`).
- HSK 4, bài 1: `调整` → `tiáo zhěng` (2 lần, trước `diào zhěng`).
- HSK 4, bài 13: `商量` → `shāng liang` (trước `shāng liáng`).
- HSK 4, bài 3 và 4: `耐心地`, `一心一意地` → `de` (trước `dì`).
- HSK 7–9, bài 7: `忠实地学习` → `zhōng shí de xué xí` (trước `dì`).
- Bổ sung `忠实` vào danh sách phó từ/trạng ngữ của bộ sinh Pinyin HSK 7–9 để lỗi không tái xuất khi build lại.

### 5.3. Từ vựng và gloss

- HSK 5: `插` → “cắm; chèn; xen vào”; `碰` → “chạm; va; gặp” (trước là ghi chú “biến thể cũ”).
- HSK 5: `甲`, `乙`, `生肖` → gloss học tập gọn, bỏ ký hiệu từ điển và chữ Hán thừa.
- HSK 7–9: 67 gloss được chuẩn hóa. Các lỗi sai nghĩa rõ nhất:
  - `平和` (8498): trước chỉ ghi “huyện Bình Hòa ở Chương Châu” → “hòa bình; yên ổn; ôn hòa”.
  - `太平` (9331): trước chỉ ghi “tên địa danh” → “thái bình; yên ổn”.
  - `清新` (8713): trước chỉ ghi “huyện Thanh Tân, Quảng Đông” → “trong lành; tươi mát; mới mẻ”.
- Các gloss còn lại bỏ metadata `LT:...`, ghi chú Đài Loan, “biến thể của...”, “xem thêm...”, nghĩa cổ hoặc quá dài; giữ nghĩa học tập trong ngữ cảnh bài.

### 5.4. Quiz, giải thích và luyện viết

- HSK 4: 45 prompt Q3–Q5 (bài 1–15) chuyển sang tiếng Việt; giữ nguyên phương án và đáp án.
- HSK 5: 15 prompt/giải thích quiz đầu tiên có hướng dẫn tiếng Việt, nêu rõ vì sao đáp án đúng và vì sao hai phương án còn lại sai.
- HSK 6: 15 prompt/giải thích quiz đầu tiên tương tự.
- HSK 5: bài 9 và 15, chữ luyện viết `签1`, `支1` → `签`, `支`.
- HSK 1: bài 3, giải thích cấu trúc `我们 + 都 + 是 + 学生` được viết lại bằng tiếng Việt, nêu vị trí của `都`.

### 5.5. Ngân hàng ngữ pháp dùng chung

Đã sửa 27 bản ghi trong `data/menu1-grammar-593-vi.json` so với `main`, chỉ ở phần ví dụ (55 ví dụ; không đổi ID, không đổi cấu trúc, không đổi dữ liệu CTI gốc). Sau review PR #139, **24 ví dụ trong 4 bản ghi 462, 467, 470, 476** được chuẩn hóa thêm Pinyin `一`; đây là tập con của 27 bản ghi, không phải đợt sửa 27 bản ghi mới.

- Sai chủ thể/đối tượng: 166, 169.
- Thiếu chữ hoặc Pinyin không khớp chữ: 202, 252, 259, 297, 542.
- Đa âm tự/thanh điệu: 441 (`还 huán`), 462 (`糊涂 hútu`), 464 (`这么着 zhe`), 465 (`怎么着 zhe`), 467 (`幢 zhuàng`), 470 (`青睐 qīnglài`), 475 (`这种`, `指摘`), 476 (`反倒`, `逛街`, `题目`), 481 (`改行 háng`), 499 (`虚长 zhǎng`), 503 (`磅礴 páng bó`), 507 (`喀什 Kā shí`), 541 (`得 děi`), 548 (`杂念 zániàn`), 550 (`阵地 zhèndì`), 553 (`垃圾 lājī`, `至极 zhìjí`), 559 (`引发 yǐnfā`), 582 (`乐感 yuè gǎn`).
- Bản dịch sai nghĩa: 475 (câu “绝不会干这种傻事” trước dịch thành “sao lại làm chuyện ngu ngốc thế này”).
- Bổ sung thành phần thiếu: 180 (Pinyin/bản dịch cho cả ba cụm), 295 (`冰激凌 bīngjīlíng`), 476 (`宽阔 kuānkuò`), 467 (`一宗 yì zōng`).

Các ID trên nằm trong dữ liệu hiển thị dùng chung với Menu 1.3. Đã chạy toàn bộ kiểm thử hồi quy Menu 1.3/Menu 18; không thay đổi ID, số bản ghi hoặc schema.

### 5.6. Cache và tài liệu

- Bumped query cache của HSK 1–6, HSK 7–9, `menu1-grammar-593-vi.json`, `menu18-hsk-course.js` sang hậu tố `20261219-editorial-a` để người dùng PWA nhận dữ liệu mới.
- Menu 1.3: bump `hsk-grammar-browser.js` và `hsk-grammar-browser.css` sang `20261219-editorial-b`, bump `CACHE_NAME` sang `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b`; cập nhật `index.html`, `sw.js` và toàn bộ test cache. Test mới khẳng định query cũ và cache namespace cũ không được quay lại.
- README: sửa C2 từ 335 → 337 lượt lời và tổng 1.878 → 1.880; thêm một dòng trỏ tới báo cáo này.

## 6. Danh sách lỗi chưa sửa và lý do

| Mục | Mức | Lý do chưa sửa |
|---|---|---|
| `data/hsk-grammar-3.0-cti-2026-12-10.json` là placeholder 24 byte trong repo | P1 (hạ tầng) | Đây là nguồn CTI gốc, được `deploy-pages.yml` tạo lại từ CSV upstream trước khi build. Không sửa tay để tránh ghi đè dữ liệu CTI. Cần chủ repo quyết định có commit bản 593 bản ghi hay không. |
| HSK 8–9 bài 31: `派别`, `格格不入` là keyWords ngoài kho từ của bài | P2 | Chỉ là metadata, không hiển thị; validator báo warning. Sửa sẽ phải đổi keyWords hoặc từ vựng bài, ngoài phạm vi ngôn ngữ. |
| Viết hoa Pinyin sau dấu câu chưa đồng nhất ở một số bài HSK 1–6 | P3 | Sửa hàng loạt dễ tạo lỗi cơ học; cần quy tắc biên tập thống nhất và kiểm tra lại từng câu. |
| `还是` dùng `háishì`, `多少` dùng `duōshǎo`, `值得` dùng `zhíde` | P3 | Đây là cách đọc kỹ lưỡng, không sai nghĩa; một số giáo trình dùng thanh nhẹ. Cần quyết định biên tập/native check trước khi đổi hàng loạt. |
| Tên miền từ chuyên đề HSK 7–9 có `Pháp luật – hợp đồng` và `Pháp lý – hợp đồng` | P3 | Khác nhãn trình bày, không ảnh hưởng nghĩa; có thể thống nhất sau. |
| 181 từ HSK 7 thiếu từ loại trong CTI | P2 | Khoảng trống nguồn; hiện để trống thay vì bịa. |
| Chưa nghe/đánh giá chất lượng âm thanh TTS thực tế | — | Môi trường headless không nghe được; không tuyên bố đạt chuẩn âm thanh. |
| Chưa có người bản ngữ xác minh toàn bộ 135 bài | — | Đây là giới hạn của đợt kiểm toán; các mục đã sửa dựa trên CTI, từ điển và đối chiếu nội bộ, không gắn nhãn “native verified”. |

## 7. Nội dung đã được xác minh chính xác

- Cấu trúc 135 bài: đủ 15 bài/cấp, 3 đoạn hội thoại/bài, 1 bài đọc, 1 bài nghe, quiz và recall đúng số lượng.
- Tổng 11.000 vị trí từ vựng; 5.600 vị trí HSK 7–9; 134 ID ngữ pháp HSK 7–9; không mất hoặc đổi ID.
- 30 câu nghe HSK 1/3: đáp án đúng khớp bài nghe và lời giải.
- 3 bài C2 mẫu (16, 22, 30): bài đọc, bản dịch, quiz và bài nghe mạch lạc; đáp án đúng khớp nội dung.
- 884 mục từ chuyên đề HSK 7–9: đều có Pinyin, từ loại, nghĩa tiếng Việt, lĩnh vực và mã nguồn; không có chữ Hán hoặc metadata từ điển trong gloss.
- Quét Pinyin theo từng chữ trên toàn bộ dữ liệu khóa học: 0 sai lệch ở các chuỗi có số âm tiết bằng số chữ Hán (sau khi đã sửa các trường hợp đa âm tự nêu trên).
- Ngân hàng ngữ pháp: kiểm tra nhanh 1.868 ví dụ; 369 chuỗi có số âm tiết bằng số chữ Hán đều khớp, không phát hiện mismatch mới. Đợt kiểm toán trước ghi nhận 1.861 chuỗi aligned/14 cờ; các cờ còn lại chủ yếu do dấu lược `……`, tách âm tiết hoặc tên riêng, không phải lỗi nghĩa.
- JSON của tất cả file đã sửa parse thành công; `node --check menu18-hsk-course.js` thành công; `git diff --check` sạch.
- Validator HSK 7–9: `RESULT: PASS` (còn 2 warning metadata ở bài 31).
- Toàn bộ bộ QA: **392 pass / 0 fail**.
- Giao diện: Playwright ở 390×844, 768×1024, 1366×768, 1920×1080 — không tràn ngang; HSK 1 bài 1 có 12 thẻ từ, 30 nút loa, 18 nút luyện viết, 12 nút Hỏi AI, 6 khối câu hỏi, 3 đáp án nghe, 9 khối hội thoại, 17 nút điều hướng phần, nút quay lại; C2 bài 16 có 124 thẻ từ, 5 quiz, 1 bài nghe, 14 phần, nút quay lại; không có lỗi console.

## 8. Nội dung cần người bản ngữ hoặc giáo viên kiểm tra

- Toàn bộ câu tiếng Trung trong 135 bài, đặc biệt các bài HSK 4–9 chưa được đọc thủ công từng câu.
- Các gloss đã rút gọn: cần xác nhận không mất sắc thái trong ngữ cảnh bài.
- Các thuật ngữ chuyên đề HSK 7–9 (khí hậu, hợp đồng, biên dịch, nghiên cứu, lập luận, đàm phán, dự án): cần đối chiếu thêm với TERMONLINE/XDHY7 bản giấy.
- Các câu có `还是`, `多少`, `值得` nếu muốn thống nhất thanh nhẹ.
- Chất lượng âm thanh TTS và ngữ điệu hội thoại thực tế.

## 9. Kết quả kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Parse JSON tất cả file đã sửa | PASS |
| `node --check menu18-hsk-course.js` | PASS |
| `python3 -m unittest scripts/test_build_pinyin.py` | 12/12 PASS |
| `python3 scripts/validate_hsk7_9_lessons.py` | PASS (2 warning metadata) |
| `node --test qa-tests/*.test.cjs` | 392 pass / 0 fail |
| `git diff --check` | PASS |
| Playwright responsive 4 kích thước | PASS; overflow = 0; 0 console/page error |
| Console error khi mở HSK 1 bài 1 | 0 |
| Nghe/đánh giá âm thanh thực tế | Chưa thực hiện |

## 10. Các file đã thay đổi

- Dữ liệu khóa học: `data/hsk1-course-lessons.json`, `data/hsk2-course-lessons.json`, `data/hsk3-course-lessons.json`, `data/hsk4-course-lessons.json`, `data/hsk5-course-lessons.json`, `data/hsk6-course-lessons.json`, `data/hsk7-9-course-lessons.json`.
- Nguồn HSK 7–9: `content/hsk7-9/lessons/lesson-16.json` … `lesson-30.json` (hoán vị đáp án C2).
- Ngân hàng ngữ pháp hiển thị: `data/menu1-grammar-593-vi.json` (27 bản ghi/55 ví dụ so với `main`; 24 ví dụ trong 4 bản ghi 462, 467, 470, 476 được chuẩn hóa sau review).
- Builder/validator: `scripts/build_hsk7_9_course.py` (gloss HSK 8–9, quy tắc `地`, `忠实`).
- Runtime/cache: `menu18-hsk-course.js`, `sw.js`, `index.html`, `hsk-grammar-browser.js`.
- Kiểm thử: `qa-tests/menu18-language-editorial-audit.test.cjs` (mới, 21 test), `qa-tests/hsk-grammar-browser.test.cjs` (thêm test chặn cache cũ) và cập nhật query cache trong các test liên quan.
- Tài liệu: `README.md`, báo cáo này.

## 11. Rủi ro còn tồn tại

- Placeholder CTI grammar 24 byte trong repo có thể làm hỏng build/static deploy nếu quy trình không chạy `build_hsk_grammar.py`. Đây là rủi ro hạ tầng cao nhất còn lại.
- Việc hoán vị đáp án giữ nguyên nội dung đáp án đúng, nhưng nếu sau này có ai sửa lời giải theo vị trí thay vì theo nội dung, có thể tái tạo lỗi. Test đã khóa phân bố và nội dung.
- Các gloss rút gọn có thể mất nghĩa phụ; cần native review.
- Cache PWA đã được bump query nhưng `CACHE_NAME` giữ nguyên; nếu người dùng có service worker cũ, lần cập nhật đầu có thể vẫn cần reload.
- Chưa có xác minh native toàn bộ; báo cáo không tuyên bố nội dung đã được người bản ngữ phê duyệt.

## 12. Kết luận

Đợt kiểm toán đã rà soát đủ 135 bài HSK 1–9 ở mức cấu trúc, dữ liệu và các điểm ngôn ngữ trọng yếu; sửa các lỗi P1 đã xác minh về đáp án, Pinyin, gloss và ngữ pháp; không làm mất dữ liệu, không đổi ID CTI, không đổi V43.0 và không ảnh hưởng các menu khác ngoài các ID ngữ pháp dùng chung đã nêu. Toàn bộ 392 test QA, validator HSK 7–9, kiểm tra JSON/JavaScript và kiểm tra responsive đều đạt.

Chất lượng giáo trình sau kiểm toán: **tốt hơn rõ rệt ở tính nhất quán đáp án, Pinyin đa âm tự, gloss từ vựng và hướng dẫn tiếng Việt**. Tuy nhiên, đây chưa phải xác minh native toàn bộ; các mục trong backlog và phần “cần người bản ngữ kiểm tra” phải được xử lý trước khi tuyên bố giáo trình đạt chuẩn xuất bản cuối cùng.

## 13. Cập nhật khắc phục sau review PR #139

### 13.1. Phạm vi và trạng thái

- Review gốc: `FINAL-REVIEW-PR139.md`, verdict **REQUEST CHANGES**, head `8221cc881db4af3cf7c16d0bef1cc0c8f761ae59`, base `origin/main` @ `39eb474`.
- Đã xử lý 3 phát hiện P1 (F-01, F-02, F-03), 2 phát hiện P2 (F-04, F-05), F-06/F-07 theo phân loại; bổ sung F-08 (cache namespace) trong đợt cuối. F-06 được xác minh là metadata không hiển thị; F-07 giữ nguyên là giới hạn chưa xác minh native/audio.
- Không đổi V43.0, không đổi ID CTI/ngữ pháp, không xóa bài, không đổi số lượng từ vựng, không sửa dữ liệu CTI gốc, không thay đổi schema hay production.

### 13.2. Quy ước Pinyin cho `一`

Đã chọn quy ước thống nhất cho giáo trình:

1. `一` là số từ/định lượng từ: ghi **biến điệu theo thanh của âm tiết kế tiếp** — `yí` trước thanh 4, `yì` trước thanh 1/2/3.
2. `一` là hình vị cố định đọc `yī`: `第一`, `同一`, `统一`, `唯一`, `单一`, `一般`, `一一`, `逐一`, `不一`, `划一`, `纯一`, `归一`, `合一`, `均一`, `专一`.
3. Không đổi các từ không phải `一` như `医生 yīshēng`, `衣服 yīfu`, `依赖 yīlài`, `医疗 yīliáo`, `依据 yījù`, `一线 yīxiàn`, `统一 tǒngyī`, `单一 dānyī`, `不一致 bù yīzhì`.

Quy ước này được khóa bằng test ở `scripts/test_build_pinyin.py` và `qa-tests/menu18-language-editorial-audit.test.cjs`.

### 13.3. P1 đã sửa

| Mã | Nội dung | Cách sửa | Bằng chứng |
|---|---|---|---|
| F-01 | `build_pinyin()` áp biến điệu `一` cho cả hình vị cố định, sinh `dì yì`, `tóng yì`, `tǒng yì`, `yì bān` | Thêm `is_fixed_yi()` và danh sách hình vị cố định; `一` cố định luôn trả `yī` | `scripts/build_hsk7_9_course.py`; test `test_fixed_yi_words_keep_first_tone` |
| F-02 | `地` trạng ngữ bị đọc `dì` | Giữ quy tắc `is_adverbial_de()`; dữ liệu HSK 4 dùng `de`, test khóa `nài xīn de`, `yì xīn yí yì de` | `qa-tests/menu18-language-editorial-audit.test.cjs` |
| F-03 | Test khóa Pinyin sai (`yí yì de`, `yì zhuàng`, `yī zōng`) | Sửa kỳ vọng đúng và thêm test cho `一` số từ/hình vị cố định | 392 Node test pass; 12 Python test pass |

### 13.4. P2 đã sửa

- **HSK 2/4/5:** chuẩn hóa 82 trường Pinyin (92 âm tiết `一`) trong bài đọc, bài nghe, hội thoại, ngữ pháp, phát âm, quiz, recall và tiêu đề. Ví dụ: `一张 → yì zhāng`, `一本 → yì běn`, `一遍 → yí biàn`, `一步一步 → yí bù yí bù`, `一种 → yì zhǒng`, `第一次 → dì yī cì`.
- **HSK 7–9:** rebuild từ nguồn với 75 trường Pinyin (106 token Pinyin thay đổi) được sửa; các dạng `第一`, `同一`, `统一`, `唯一`, `单一`, `一般`, `一一` đều giữ `yī`. Bổ sung kiểm tra ranh giới từ để `合同一经` → `hé tong yì jīng`, `系统一改` → `xì tǒng yì gǎi`, không áp nhầm `yī` của `同一`/`统一`.
- **Ngân hàng ngữ pháp:** sửa 24 ví dụ trong 4 bản ghi (ID 462, 467, 470, 476), gồm `一幢 → yí zhuàng`, `一宗 → yì zōng`, `一顿 → yí dùn`, `一种 → yì zhǒng`, `一丝毫 → yì sīháo`, `一般 → yībān`, `第一 → dì yī`.
- Tổng cộng: **181 trường Pinyin, 223 token Pinyin thay đổi** (tất cả đều chứa `一`); không có thay đổi nào ngoài trường Pinyin (đã kiểm tra token-level diff).

### 13.5. P3 và backlog

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| F-05 — template giải thích HSK 5 | Chấp nhận có kiểm soát | Nội dung đúng, có hướng dẫn tiếng Việt; không thay bằng giải thích dài hơn khi chưa có căn cứ native |
| F-06 — keyWords `派别`, `格格不入` bài 31 | Đã xác minh | Chỉ là metadata, không hiển thị; validator warning được giữ, không sửa dữ liệu bài |
| F-07 — native/audio | Chưa xác minh | Không tuyên bố đã được người bản ngữ duyệt hoặc audio đạt chuẩn |
| Viết hoa Pinyin sau dấu câu | Backlog P3 | Cần quy tắc biên tập thống nhất, không sửa hàng loạt trong đợt này |
| `还是 háishì`, `多少 duōshǎo`, `值得 zhíde` | Backlog P3 | Cách đọc kỹ lưỡng, không sai nghĩa; cần quyết định native |
| Tên miền từ chuyên đề HSK 7–9 | Backlog P3 | Khác nhãn trình bày, không ảnh hưởng nghĩa |

### 13.6. Kiểm thử sau khắc phục

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **392 pass / 0 fail** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **12/12 PASS** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **PASS** (2 warning metadata bài 31) |
| JSON parse toàn bộ file đã sửa | PASS |
| `node --check menu18-hsk-course.js` | PASS |
| `node --check hsk-grammar-browser.js` | PASS |
| `git diff --check` | PASS |
| Token-level diff HSK 1–6 | Chỉ thay đổi âm tiết `一`; không đổi chữ Hán/ID/nghĩa |
| Token-level diff HSK 7–9 | 106 token Pinyin thay đổi; sửa cả `yí/yì → yī` cho từ cố định và `yī → yí/yì` cho `一` số từ ở ranh giới từ |
| Playwright responsive | PASS 4 viewport (390×844, 768×1024, 1366×768, 1920×1080); overflow = 0; 0 console/page error; Menu 18, 1.2, 1.3 và cache mới đã kiểm tra |

### 13.7. File thay đổi trong đợt khắc phục

- `scripts/build_hsk7_9_course.py` — quy tắc `一` cố định, chặn nhầm ranh giới từ, `一幢`.
- `scripts/test_build_pinyin.py` — 4 nhóm test mới, gồm ranh giới từ.
- `qa-tests/menu18-language-editorial-audit.test.cjs` — sửa kỳ vọng sai, thêm test HSK 2/4/5, HSK 7–9, grammar bank và ranh giới từ.
- `data/hsk2-course-lessons.json`, `data/hsk4-course-lessons.json`, `data/hsk5-course-lessons.json` — Pinyin `一`.
- `data/hsk7-9-course-lessons.json` — rebuild Pinyin từ nguồn, gồm 5 trường sửa thêm ở đợt cuối.
- `data/menu1-grammar-593-vi.json` — 24 ví dụ Pinyin trong 4 bản ghi.
- `index.html`, `sw.js`, `hsk-grammar-browser.js`, `hsk-grammar-browser.css` — cache revision Menu 1.3 và cache namespace mới.
- `qa-tests/hsk-grammar-browser.test.cjs`, `qa-tests/hsk-dictionary.test.cjs`, `qa-tests/sw.test.cjs` và các test cache liên quan — khóa revision mới, chặn revision cũ.
- `QA-REPORTS/MENU18-HSK1-9-LANGUAGE-EDITORIAL-AUDIT.md` — mục 13 này.
- `QA-REPORTS/FINAL-PR139-FIX-MERGE-AND-PRODUCTION-REPORT.md` — báo cáo bàn giao cuối.

### 13.8. Merge, CI và triển khai

- Đã fetch `origin/main`; `origin/main` vẫn ở `39eb474`, là merge-base của nhánh. Merge `origin/main` trả **Already up to date**, không tạo merge commit giả.
- PR #139 được merge bằng GitHub async merge API tại head `98c1d41`; merge commit trên `main` là `8c1fa0d`.
- CI trên PR: 4 workflow success (`50491539033`, `50491539034`, `50491539040`, `50491539075`) cùng Vercel preview.
- CI trên `main`: deploy Pages `50491603991` success; QA `50491604046`, repository regression `50491603962`, Menu 3 mapping `50491603961` đều success.
- Production `build-info.json` xác nhận `git_sha=8c1fa0d`, `version=V43.0`; Playwright production 4 viewport pass; cả 9 cấp HSK mở được bài đầu tiên với 15 bài/cấp.

### 13.9. Cache Menu 1.3

- Trước sửa: `hsk-grammar-browser.js` đã dùng `DATA_URL` mới `hsk-grammar-vi-20261219-editorial-a`, nhưng `index.html` và `sw.js` vẫn tải JS/CSS bằng query cũ `hsk-grammar-593-20261211l` / `hsk-grammar-3.0-20261211l`; test cũng khẳng định query cũ.
- Sau sửa: JS dùng `hsk-grammar-593-20261219-editorial-b`, CSS dùng `hsk-grammar-3.0-20261219-editorial-b`; `CACHE_NAME` đổi sang `hoc-trung-app-shell-v43-0-hsk6-9-audit-20261219b`.
- Đã cập nhật `index.html`, `sw.js` (`OPTIONAL_APP_FILES`, `APP_FILES`, precache/runtime), toàn bộ test cache và thêm test âm khẳng định query/cache namespace cũ không quay lại.
- Playwright local xác nhận trình duyệt tải đúng JS/CSS revision mới, gọi đúng `menu1-grammar-593-vi.json?v=hsk-grammar-vi-20261219-editorial-a`, cache chỉ còn namespace `...20261219b`.
- Không thay đổi logic Menu 1.3, ID ngữ pháp, schema hay dữ liệu CTI gốc.

### 13.10. Kết luận cập nhật

Các lỗi P1/P2/P3 đã xác minh đã được sửa và khóa bằng test. Quy ước `一` đã được định nghĩa rõ, áp dụng cho toàn bộ văn bản HSK 1–6 và dữ liệu HSK 7–9, đồng thời sửa các ví dụ ngân hàng ngữ pháp cùng loại. Cache Menu 1.3 đã được bump và kiểm tra trên production. PR #139 đã merge vào `main` tại `8c1fa0d`; GitHub Pages đã triển khai đúng commit và Playwright xác nhận giao diện hoạt động. Không có thay đổi dữ liệu CTI gốc, ID, số lượng bài/từ vựng hoặc V43.0. Giới hạn còn lại là xác minh native/audio và các mục P3 backlog; báo cáo không tuyên bố các mục đó đã hoàn tất.
