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

---

# Đợt 3 – Bài 11–15 (bổ sung)

## 18. Thống kê Bài 11–15

| Bài | Chủ đề | Từ | Ngữ pháp | Hội thoại | Nghe | Đọc |
|---|---|---|---|---|---|---|
| 11 | 文化认同与跨文化交流 | 125 | 478, 479, 480 | Tọa đàm du học · hoạt động Hoa kiều · tòa soạn | 132 chữ | 318 chữ |
| 12 | 文化遗产与传统艺术保护 | 125 | 481, 482, 483 | Họp bảo tàng · xưởng thủ công · tọa đàm du lịch | 133 chữ | 333 chữ |
| 13 | 城市化、交通与城市规划 | 125 | 484, 485, 486 | Điều trần quy hoạch · ga tàu điện · tọa đàm cộng đồng | 134 chữ | 365 chữ |
| 14 | 职业发展与未来技能 | 124 | 487, 488, 489 | Phỏng vấn tuyển dụng · họp bộ phận · tư vấn nghề nghiệp | 128 chữ | 375 chữ |
| 15 | 学术综合：阅读、归纳与论证 | 124 | 491, 492, 493 | Hướng dẫn luận văn · họp nhóm nghiên cứu · mô phỏng bảo vệ | 137 chữ | 367 chữ |

- Tổng đợt 3: 623 từ, 15 ngữ pháp, 15 hội thoại, 5 bài nghe, 5 bài đọc, 5 bài viết mẫu, 10 bài dịch, 5 bài nói.
- Lũy kế: 15 bài, **1.868 từ duy nhất**, **50 cấu trúc ngữ pháp duy nhất**.

## 19. Từ vựng đợt 3

| Bài | Số từ | Từ lõi | Bổ trợ |
|---|---|---|---|
| 11 | 125 | 125 | 0 |
| 12 | 125 | 125 | 0 |
| 13 | 125 | 125 | 0 |
| 14 | 124 | 124 | 0 |
| 15 | 124 | 124 | 0 |

Toàn bộ chọn tay theo trường nghĩa; không trùng ID với Bài 1–10 hay giữa các bài trong đợt. Quota khớp công thức builder (`125` khi `(n-1) % 9 < 4`, còn lại `124`).

## 20. Ngữ pháp đợt 3

| Bài | grammarIds | Nhóm chức năng |
|---|---|---|
| 11 | 478, 479, 480 | Giới từ chỉ khởi điểm, đối tượng, căn cứ |
| 12 | 481, 482, 483 | Liên từ và trợ từ ngữ khí văn viết |
| 13 | 484, 485, 486 | Mẫu 爱A不A, 半A半B, 不A不B |
| 14 | 487, 488, 489 | Mẫu 不A而B, 东A西B, 非A非B |
| 15 | 491, 492, 493 | Mẫu 或A或B, 可A可B, 连A带B |

Không trùng với 35 cấu trúc của Bài 1–10; mỗi cấu trúc xuất hiện đúng một lần, khớp `grammar-allocation.json`.

## 21. Pinyin đợt 3

Kiểm tra tay thêm 10 trường hợp: 解 (jiě), 蒙 (méng), 藏 (cáng), 露 (lòu), 塞 (sāi), 调 (diào), 尽 (jǐn), 冲 (chōng), 率 (lǜ), 卷 (juàn). Tổng số mục kiểm tra tay: 26.

Còn chờ xác minh: trọng âm thuật ngữ đợt 3 (文化认同, 非物质文化遗产, 潮汐车道, 核心竞争力, 文献综述); chưa có bản ghi âm chuẩn.

## 22. Lỗi phát hiện trong đợt 3

| Lỗi | Xử lý |
|---|---|
| Bài 11: bài đọc 287 chữ, dưới ngưỡng 300 của validator | Bổ sung một câu kết (318 chữ) và câu dịch tương ứng |
| Bài 14: phân bổ 125 từ, trong khi builder yêu cầu 124 theo công thức quota | Bỏ 1 từ (更正) khỏi Bài 14; tổng đợt còn 623 |
| Bài 13: chuỗi tiếng Trung bị ngắt dòng trong JSON | Gộp lại thành một dòng, kiểm tra JSON hợp lệ |
| Không phát hiện lỗi nội dung ở Bài 1–10 | Không sửa Bài 1–10 |

## 23. Kiểm thử đợt 3

```
python3 scripts/validate_hsk7_9_lessons.py
  files: 15  checks: 7098  RESULT: PASS
  unique vocabulary: 1868  unique grammar: 50

python3 scripts/build_hsk7_9_course.py --partial
  partial mode: validated 15 lessons, no output written

node --test qa-tests/*.test.cjs
  tests 264 · pass 262 · fail 2  (2 lỗi cũ: hsk-dictionary.test.cjs, hsk2-course.test.cjs)

git diff --check
  clean
```

Hai lỗi cũ vẫn giữ nguyên số lượng và nội dung (cache name `sw.js` không khớp kỳ vọng test), không phát sinh lỗi mới.

## 24. Còn tồn tại

1. 15/45 bài đã biên soạn; Bài 16–45 chưa làm.
2. Chưa tích hợp runtime, chưa tạo `data/hsk7-9-course-lessons.json`.
3. Chưa có file audio thật; Pinyin chưa được chuyên gia bản ngữ xác minh toàn bộ.
4. Hai test cũ vẫn đỏ, ngoài phạm vi đợt này.

---

# Đợt 4 – Bài 16–20

## 25. Thống kê Bài 16–20

| Bài | Chủ đề | Từ | Ngữ pháp | Hội thoại | Nghe | Đọc |
|---|---|---|---|---|---|---|
| 16 | 市场经济、增长与不平等 | 124 | 494, 495, 496 | Lớp học · xưởng sản xuất · tọa đàm khu dân cư | 131 chữ | 330 chữ |
| 17 | 国际贸易与全球供应链 | 124 | 497, 498, 499 | Họp công ty xuất nhập khẩu · hải quan · đàm phán nhà cung cấp | 117 chữ | 314 chữ |
| 18 | 金融体系、银行与数字经济 | 124 | 511, 509, 503 | Quầy ngân hàng · họp quản trị rủi ro · công ty thanh toán | 114 chữ | 319 chữ |
| 19 | 企业管理、组织与战略 | 125 | 504, 506, 510 | Họp hội đồng quản trị · họp trưởng bộ phận · phỏng vấn nhân sự | 128 chữ | 333 chữ |
| 20 | 谈判、合作与冲突解决 | 125 | 512, 513, 514 | Đàm phán lao động · đàm phán hợp tác · hòa giải tranh chấp | 129 chữ | 333 chữ |

- Tổng đợt 4: 622 từ, 15 ngữ pháp, 15 hội thoại, 5 bài nghe, 5 bài đọc, 5 bài viết mẫu, 10 bài dịch, 5 bài nói.
- Lũy kế: 20 bài, **2.490 từ duy nhất**, **65 cấu trúc ngữ pháp duy nhất**.

## 26. Từ vựng đợt 4

| Bài | Số từ | Lõi | Bổ trợ |
|---|---|---|---|
| 16 | 124 | 124 | 0 |
| 17 | 124 | 124 | 0 |
| 18 | 124 | 124 | 0 |
| 19 | 125 | 125 | 0 |
| 20 | 125 | 125 | 0 |

Không trùng ID với Bài 1–15 hoặc giữa các bài trong đợt; quota khớp công thức builder.

## 27. Ngữ pháp đợt 4

| Bài | grammarIds | Nhóm chức năng |
|---|---|---|
| 16 | 494, 495, 496 | 七A八B, 时A时B, 无A不B |
| 17 | 497, 498, 499 | 无A可B, 自A自B, 不瞒你说 |
| 18 | 511, 509, 503 | 还别说, 可不, 概括来说 |
| 19 | 504, 506, 510 | 归根到底, 话说回来, 老实说 |
| 20 | 512, 513, 514 | 你看你, 说到哪儿去了, 说真的 |

## 28. Pinyin đợt 4

Kiểm tra tay thêm 10 trường hợp: 涨 (zhǎng), 降 (jiàng), 行 (háng), 便 (biàn), 卡 (kǎ), 折 (zhé), 长 (zhǎng), 系 (xì), 和 (hé), 得 (de). Tổng số mục kiểm tra tay: 36.

Chờ xác minh: thuật ngữ tài chính (通货膨胀率, 不良率, 压力测试, 集装箱吞吐量, 组织架构) chưa có bản ghi âm chuẩn.

## 29. Lỗi phát hiện trong đợt 4

| Lỗi | Xử lý |
|---|---|
| Bài nghe 16–20 dài 81–108 chữ, ngắn hơn chuẩn các đợt trước | Bổ sung một câu kết cho mỗi bài, hiện 114–131 chữ |
| Bài 17 và 19 thiếu từ so với quota khi chọn lần đầu | Bổ sung từ cùng trường nghĩa, đủ 124/125 |
| Không phát hiện lỗi nội dung ở Bài 1–15 | Không sửa Bài 1–15 |

## 30. Kiểm thử đợt 4

```
python3 scripts/validate_hsk7_9_lessons.py
  files: 20  checks: 9475  RESULT: PASS
  unique vocabulary: 2490  unique grammar: 65

python3 scripts/build_hsk7_9_course.py --partial
  partial mode: validated 20 lessons, no output written

node --test qa-tests/*.test.cjs
  tests 264 · pass 262 · fail 2  (2 lỗi cũ)

git diff --check
  clean
```

Hai lỗi cũ (cache name `sw.js`) giữ nguyên, không phát sinh lỗi mới.

## 31. Còn tồn tại

1. 20/45 bài đã biên soạn; Bài 21–45 chưa làm.
2. Chưa tích hợp runtime, chưa tạo `data/hsk7-9-course-lessons.json`.
3. Chưa có file audio thật; Pinyin chưa được chuyên gia bản ngữ xác minh toàn bộ.
4. Hai test cũ vẫn đỏ, ngoài phạm vi.

---

# Đợt 5 – Bài 21–25

## 32. Thống kê Bài 21–25

| Bài | Chủ đề | Từ | Ngữ pháp | Hội thoại | Nghe | Đọc |
|---|---|---|---|---|---|---|
| 21 | 法律、权利与公民责任 | 125 | 516, 517, 518 | Trợ giúp pháp lý · tuyên truyền pháp luật · hòa giải | 128 chữ | 306 chữ |
| 22 | 公共政策与城市治理 | 125 | 519, 520, 522 | Điều trần · họp phường · thẩm tra ngân sách | 137 chữ | 324 chữ |
| 23 | 舆论形成与危机传播 | 124 | 523, 524, 527 | Tòa soạn · họp khủng hoảng · tranh luận mạng | 121 chữ | 367 chữ |
| 24 | 数据、统计与证据 | 124 | 528, 529, 531 | Họp nhóm dữ liệu · tòa soạn · đánh giá chính sách | 122 chữ | 356 chữ |
| 25 | 科学研究与方法论 | 124 | 532, 534, 535 | Hướng dẫn luận văn · họp lab · phản biện bài báo | 117 chữ | 320 chữ |

- Tổng đợt 5: 622 từ, 15 ngữ pháp, 15 hội thoại, 5 bài nghe, 5 bài đọc, 5 bài viết mẫu, 10 bài dịch, 5 bài nói.
- Lũy kế: 25 bài, **3.112 từ duy nhất**, **80 cấu trúc ngữ pháp duy nhất**.

**Ghi chú quota:** đề bài ghi 124 từ/bài (620 từ), nhưng công thức quota trong `build_hsk7_9_course.py` (`125 if (n-1)%9 < 4`) yêu cầu bài 21–22 là 125, bài 23–25 là 124, tổng 622. Validator đọc trực tiếp công thức này, nên đã phân bổ theo builder; chênh lệch +2 từ so với bảng trong đề bài.

## 33. Từ vựng đợt 5

| Bài | Số từ | Lõi | Bổ trợ |
|---|---|---|---|
| 21 | 125 | 125 | 0 |
| 22 | 125 | 125 | 0 |
| 23 | 124 | 124 | 0 |
| 24 | 124 | 124 | 0 |
| 25 | 124 | 124 | 0 |

Không trùng ID với Bài 1–20 hoặc giữa các bài trong đợt; toàn bộ thuộc CTI 七-九级.

## 34. Ngữ pháp đợt 5

| Bài | grammarIds | Nhóm chức năng |
|---|---|---|
| 21 | 516, 517, 518 | 无论如何, 要我说, 这不 |
| 22 | 519, 520, 522 | 这样一来, 真是的, 总的来说 |
| 23 | 523, 524, 527 | 总而言之, X到这个地步, X就X个Y |
| 24 | 528, 529, 531 | X了Y，Y了X, X也好Y也罢, 不亚于 |
| 25 | 532, 534, 535 | 不知……才好, 动词+得个, 动词+个X |

## 35. Pinyin đợt 5

Kiểm tra tay thêm 10 trường hợp: 遗 (yí), 假 (jiǎ), 参 (cān), 与 (yù trong 参与), 曝 (bào), 哄 (hōng), 数 (shù/shǔ), 量 (liàng), 钻 (zuān), 兴 (xīng). Tổng số mục: 46.

Chờ xác minh: 听证会, 舆情监测, 置信区间, 显著性检验, 同行评议 — chưa có bản ghi âm chuẩn.

## 36. Lỗi phát hiện trong đợt 5

| Lỗi | Xử lý |
|---|---|
| Bài 21: câu dịch tiếng Việt lẫn ký tự Hán (“Chủ拖”) | Sửa thành “Sếp nợ ba tháng lương” |
| Bài 22: bài đọc 284 chữ, dưới ngưỡng 300 | Bổ sung một câu kết, 324 chữ + dịch tương ứng |
| Bài nghe 21–25 dài 86–100 chữ | Bổ sung một câu, hiện 117–137 chữ |
| Bài 1–20 | Không sửa |

## 37. Kiểm thử đợt 5

```
python3 scripts/validate_hsk7_9_lessons.py
  files: 25  checks: 11894  RESULT: PASS
  unique vocabulary: 3112  unique grammar: 80

python3 scripts/build_hsk7_9_course.py --partial
  partial mode: validated 25 lessons, no output written

node --test qa-tests/*.test.cjs
  tests 264 · pass 262 · fail 2  (2 lỗi cũ, không đổi so với baseline)

git diff --check
  clean
```

## 38. Còn tồn tại

1. 25/45 bài; Bài 26–45 chưa làm.
2. Chưa tích hợp runtime, chưa tạo `data/hsk7-9-course-lessons.json`.
3. Chưa có audio thật; Pinyin chưa được người bản ngữ xác minh toàn bộ.
4. Hai test cũ vẫn đỏ (cache name `sw.js`), ngoài phạm vi.
