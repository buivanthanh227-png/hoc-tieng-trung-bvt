# HSK 7–9 – Báo cáo QA đợt biên soạn 01 (Bài 1–5)

Ngày: 2026-12-18 · Nhánh: `openhands/hsk7-9-course-review` · Ứng dụng: V43.0 (không đổi)

## 1. Phạm vi đợt này

| Hạng mục | Trạng thái |
|---|---|
| Bản đồ ngữ pháp 45 bài (134 cấu trúc) | Hoàn thành |
| Bài học biên soạn | 5/45 (Bài 1–5) |
| Từ vựng phân bổ cho 5 bài | 624 từ (125 × 4 + 124) |
| Tích hợp runtime Menu 18 | **Chưa làm** (đúng yêu cầu đợt này) |
| `data/hsk7-9-course-lessons.json` | **Chưa tạo** (đúng yêu cầu đợt này) |

## 2. File tạo mới trong đợt

| File | Nội dung |
|---|---|
| `content/hsk7-9/grammar-allocation.json` | 45 mục, mỗi mục `lessonNumber`, `grammarIds`, `rationale`, `applicationContext`; tổng 134 ID, không trùng, không thiếu |
| `content/hsk7-9/vocabulary-core.json` | Danh sách từ lõi do BVT chọn tay cho 5 bài (69/74/125/125/124) |
| `content/hsk7-9/vocabulary-allocation.json` | Kết quả phân bổ 624 từ cho 5 bài, kèm `rationale` |
| `content/hsk7-9/lessons/lesson-01.json` … `lesson-05.json` | 5 bài, mỗi bài đủ 14 phần |
| `content/hsk7-9/pinyin-review.json` | Quy tắc Pinyin đã áp dụng, 6 mục kiểm tra tay, 3 mục còn chờ |
| `scripts/select_hsk7_9_vocabulary.py` | Công cụ gợi ý/phân bổ từ vựng (chỉ gợi ý; từ lõi do người chọn) |
| `scripts/validate_hsk7_9_lessons.py` | Validator độc lập cho bài học |

## 3. File sửa

| File | Thay đổi |
|---|---|
| `scripts/build_hsk7_9_course.py` | Đọc `grammarIds` từ bài và đối chiếu `grammar-allocation.json` (bỏ chia tuần tự theo ID); đọc `vocabularyIds` khai báo trong bài; thêm chế độ `--partial`; thêm quy tắc Pinyin cho 地/得/东西 ngoài biến điệu 不/一 |

Không sửa: `menu18-hsk-course.js`, `index.html`, `sw.js`, `.github/workflows/deploy-pages.yml`, dữ liệu CTI, HSK 1–6, 17 menu còn lại.

## 4. Bản đồ ngữ pháp

- Tổng 134 cấu trúc, mỗi cấu trúc xuất hiện đúng một lần.
- Phân bổ 2–4 cấu trúc/bài; Bài 1–5 nhận 4 cấu trúc/bài (20 cấu trúc).
- Căn cứ phân bổ: chức năng diễn ngôn của cấu trúc (định nghĩa, diễn đạt lại, phản biện, nhượng bộ, kết luận, miêu tả cảm xúc, đánh giá thông tin) khớp với mục tiêu giao tiếp của từng bài.

| Bài | grammarIds |
|---|---|
| 1 | 559, 507, 508, 463 |
| 2 | 502, 505, 515, 521 |
| 3 | 536, 533, 472, 474 |
| 4 | 490, 525, 530, 547 |
| 5 | 500, 501, 526, 544 |

## 5. Từ vựng

| Bài | Số từ | Từ lõi chọn tay | Phần bổ trợ | Ghi chú |
|---|---|---|---|---|
| 1 | 125 | 69 | 56 | Diễn đạt, nghĩa, tu từ, thành ngữ nói–viết |
| 2 | 125 | 74 | 51 | Lập luận, phản biện, suy luận, nhượng bộ |
| 3 | 125 | 125 | 0 | Giáo dục, học tập, đào tạo, thói quen học |
| 4 | 125 | 125 | 0 | Cảm xúc, quan hệ, áp lực, bao dung |
| 5 | 124 | 124 | 0 | Truyền thông, tin tức, kiểm chứng, dư luận |

- Toàn bộ 624 ID thuộc nhóm CTI `七-九级`, không trùng giữa các bài, khớp quota 125/125/125/125/124.
- Phần bổ trợ (Bài 1–2) chỉ lấy từ cùng trường nghĩa của bài, đã lọc từ cụ thể/kỹ thuật và danh sách loại trừ; mọi từ vẫn nằm trong 5.600 từ CTI.
- Nghĩa tiếng Việt lấy nguyên từ checkpoint (3.371 mục BVT + 2.219 mục CVDICT khớp chính xác chữ và Pinyin), không biên soạn lại.

## 6. Nội dung từng bài

| Bài | Chủ đề | Hội thoại | Nghe | Đọc | Viết mẫu | Dịch | Nói |
|---|---|---|---|---|---|---|---|
| 1 | Ngôn ngữ, tư duy, giao tiếp liên văn hóa | Phỏng vấn · hội thảo · họp trực tuyến | 149 chữ | 396 chữ | ~300 chữ | 2 chiều | 3 phút |
| 2 | Lập luận, phản biện, logic | Tranh biện · biên tập · lớp học | 141 chữ | 335 chữ | ~290 chữ | 2 chiều | 2,5 phút |
| 3 | Giáo dục suốt đời, đổi mới phương pháp | Phỏng vấn · phụ huynh–giáo viên · đồng nghiệp | 140 chữ | 412 chữ | ~300 chữ | 2 chiều | 3 phút |
| 4 | Tâm lý, hành vi, quan hệ | Tư vấn · bạn bè · gia đình | 131 chữ | 361 chữ | ~300 chữ | 2 chiều | 2,5 phút |
| 5 | Truyền thông, đọc tin | Tòa soạn · nhóm gia đình · podcast | 147 chữ | 368 chữ | ~300 chữ | 2 chiều | 3 phút |

- Ba hội thoại của mỗi bài có bối cảnh, vai nói và mục đích khác nhau; không dùng chung khung.
- Bài đọc và bài nghe là hai văn bản khác nhau (validator kiểm tra trùng nguyên văn).
- Mỗi bài dịch có 4 ghi chú lựa chọn từ ngữ cho mỗi chiều.
- Bài viết và bài nói đều có dàn ý/yêu cầu, bài mẫu tiếng Trung, bản dịch và tiêu chí tự đánh giá.

## 7. Pinyin

- Sinh bằng pypinyin, sau đó sửa bằng quy tắc: biến điệu 不/一; 地 (trợ từ) → `de`, 地 (trong từ) → `dì`; 得 (bổ ngữ) → `de`, 得 (trong từ) → `dé`; 东西 → `dōng xi` (trừ 东西方).
- Đã kiểm tra tay 6 câu nhiều âm (处, 长, 教, 为, 强, 传, 闷).
- **Chưa được chuyên gia bản ngữ xác minh toàn bộ.** Các mục còn chờ ghi trong `content/hsk7-9/pinyin-review.json`:
  - Cách đọc 教 (jiāo/jiào) trong câu "还要教方法" — pypinyin chọn `jiào`.
  - Tên riêng trong hội thoại chưa có phiên âm chuẩn hóa.
  - Ngắt nhịp thành ngữ ít gặp cần giáo viên xác nhận.

## 8. Kết quả kiểm thử

```
python3 scripts/validate_hsk7_9_lessons.py
  files: 5  checks: 2380
  lesson 01: words=125 grammar=4 dialogues=3 reading=396 chars listening=149 chars
  lesson 02: words=125 grammar=4 dialogues=3 reading=335 chars listening=141 chars
  lesson 03: words=125 grammar=4 dialogues=3 reading=412 chars listening=140 chars
  lesson 04: words=125 grammar=4 dialogues=3 reading=361 chars listening=131 chars
  lesson 05: words=124 grammar=4 dialogues=3 reading=368 chars listening=147 chars
  unique vocabulary: 624  unique grammar: 20
  RESULT: PASS

python3 scripts/build_hsk7_9_course.py --partial
  partial mode: validated 5 lessons, no output written

node --test qa-tests/*.test.cjs
  tests 263 · pass 263 · fail 0
```

Validator kiểm tra: JSON hợp lệ; đủ 14 phần; đúng 3 hội thoại; có nghe, đọc, viết mẫu, dịch hai chiều, nói mẫu; câu hỏi có đáp án và giải thích; tiếng Trung không rỗng; Pinyin sinh được cho mọi trường; không trùng đoạn văn; không có placeholder; grammar/vocabulary khớp nguồn CTI và không trùng.

## 9. Lỗi phát hiện và đã sửa

| Lỗi | Cách sửa |
|---|---|
| 地 trợ từ bị đọc `dì` (准确地, 安静地, 实实在在地) | Thêm quy tắc 地/DI_WORDS |
| 得 bổ ngữ bị đọc `dé` (说得流利, 大得要命) | Thêm quy tắc 得/DE_WORDS |
| 东西 (đồ vật) bị đọc `dōngxī` | Thêm quy tắc theo ngữ cảnh 东西/东西方 |
| Script build chia ngữ pháp tuần tự theo ID | Đọc `grammarIds` từ bài, đối chiếu bản đồ phân bổ |
| Từ vựng phân bổ theo domain còn lẫn từ ngoài chủ đề | Chọn tay từ lõi, lọc từ cụ thể, kiểm tra lại từng danh sách |

## 10. Chưa xác minh / còn tồn tại

1. Chỉ có 5/45 bài; 40 bài còn lại chưa biên soạn.
2. Chưa tích hợp runtime: chưa sửa `menu18-hsk-course.js`, `index.html`, `sw.js`, workflow; chưa tạo `data/hsk7-9-course-lessons.json`.
3. Chưa có file audio thật; khi tích hợp sẽ dùng `window.__BVTMenu18Speak` (TTS) như HSK 1–6.
4. Chưa kiểm tra giao diện trên trình duyệt/thiết bị thật (chưa có thay đổi UI trong đợt này).
5. Pinyin chưa được chuyên gia bản ngữ xác minh toàn bộ (xem mục 7).
6. Một số từ bổ trợ ở Bài 1–2 chỉ liên quan gián tiếp đến chủ đề; đã ghi rõ trong `rationale` của `vocabulary-allocation.json`.

---

# Đợt 2 – Bài 6–10 (bổ sung)

## 11. Thống kê Bài 6–10

| Bài | Chủ đề | Từ | Ngữ pháp | Hội thoại | Nghe | Đọc |
|---|---|---|---|---|---|---|
| 6 | 数字技术与社会转型 | 124 | 460, 461, 462 | Diễn đàn · phỏng vấn nông thôn · họp doanh nghiệp | 145 chữ | 312 chữ |
| 7 | 人工智能与技术伦理 | 124 | 464, 465, 466 | Ủy ban đạo đức · kỹ sư–luật sư · lớp học | 155 chữ | 367 chữ |
| 8 | 生态文明与可持续发展 | 124 | 467, 468, 469 | Họp huyện · phỏng vấn nông dân · bàn tròn doanh nghiệp | 134 chữ | 321 chữ |
| 9 | 公共健康与生活质量 | 124 | 470, 471, 473 | Phòng khám · họp cộng đồng · đồng nghiệp | 160 chữ | 347 chữ |
| 10 | 人口变化与家庭结构 | 125 | 475, 476, 477 | Họp gia đình · tọa đàm chính sách · phỏng vấn | 140 chữ | 377 chữ |

- Tổng đợt 2: 621 từ, 15 ngữ pháp, 15 hội thoại, 5 bài nghe, 5 bài đọc, 5 bài viết mẫu, 10 bài dịch, 5 bài nói.
- Không trùng từ với Bài 1–5; tổng toàn giáo trình hiện có 1.245 từ duy nhất và 35 cấu trúc ngữ pháp duy nhất.

## 12. Từ vựng đợt 2

| Bài | Số từ | Từ lõi | Bổ trợ |
|---|---|---|---|
| 6 | 124 | 124 | 0 |
| 7 | 124 | 124 | 0 |
| 8 | 124 | 124 | 0 |
| 9 | 124 | 124 | 0 |
| 10 | 125 | 125 | 0 |

Toàn bộ từ của đợt 2 được chọn tay theo trường nghĩa của bài (chuyển đổi số; thuật toán và đạo đức; hệ sinh thái và tài nguyên; bệnh tật và y tế cơ sở; dân số và gia đình), không dùng từ bổ trợ theo khớp chuỗi. Nghĩa tiếng Việt giữ nguyên từ checkpoint.

## 13. Ngữ pháp đợt 2

| Bài | grammarIds | Nhóm chức năng |
|---|---|---|
| 6 | 460, 461, 462 | Tiền tố/hậu tố và động từ văn viết |
| 7 | 464, 465, 466 | Đại từ văn viết (彼, 何, 若干) |
| 8 | 467, 468, 469 | Lượng từ cấp cao và 人次 |
| 9 | 470, 471, 473 | Phó từ mức độ, phạm vi, tần suất |
| 10 | 475, 476, 477 | Phó từ phủ định, thái độ và 乃 |

Không trùng với 20 cấu trúc của Bài 1–5; mỗi cấu trúc xuất hiện đúng một lần, khớp `grammar-allocation.json` và nguồn CTI.

## 14. Pinyin đợt 2

Đã kiểm tra tay thêm 10 câu: 数 (shù/shǔ), 转 (zhuǎn/zhuàn), 分 (fēn/fèn), 系 (xì), 干 (gān), 载 (zài), 血 (xiě/xuè), 累 (lèi), 少 (shǎo), 供 (gōng). Chi tiết trong `content/hsk7-9/pinyin-review.json`.

Còn chờ xác minh: trọng âm các thuật ngữ mới (数字鸿沟, 碳达峰, 碳中和, 总和生育率) và tên riêng trong hội thoại; chưa có bản ghi âm chuẩn.

## 15. Kết quả kiểm thử đợt 2

```
python3 scripts/validate_hsk7_9_lessons.py
  files: 10  checks: 4731
  lesson 06: words=124 grammar=3 dialogues=3 reading=312 chars listening=145 chars
  lesson 07: words=124 grammar=3 dialogues=3 reading=367 chars listening=155 chars
  lesson 08: words=124 grammar=3 dialogues=3 reading=321 chars listening=134 chars
  lesson 09: words=124 grammar=3 dialogues=3 reading=347 chars listening=160 chars
  lesson 10: words=125 grammar=3 dialogues=3 reading=377 chars listening=140 chars
  unique vocabulary: 1245  unique grammar: 35
  RESULT: PASS

python3 scripts/build_hsk7_9_course.py --partial
  partial mode: validated 10 lessons, no output written

node --test qa-tests/*.test.cjs
  tests 263 · pass 263 · fail 0

git diff --check
  clean
```

## 16. Lỗi phát hiện trong đợt 2

| Lỗi | Xử lý |
|---|---|
| Validator chỉ khai báo quota cho Bài 1–5 | Bổ sung quota 6–10 |
| Chưa có Pinyin cho các từ đa âm mới | Thêm 10 mục kiểm tra tay vào `pinyin-review.json` |
| Không phát hiện lỗi nội dung ở Bài 1–5 | Không sửa Bài 1–5 |

## 17. Còn tồn tại

1. 35/45 bài đã biên soạn; Bài 11–45 chưa làm.
2. Chưa tích hợp runtime, chưa tạo `data/hsk7-9-course-lessons.json` (đúng phạm vi đợt này).
3. Chưa có file audio thật; Pinyin chưa được chuyên gia bản ngữ xác minh toàn bộ.
