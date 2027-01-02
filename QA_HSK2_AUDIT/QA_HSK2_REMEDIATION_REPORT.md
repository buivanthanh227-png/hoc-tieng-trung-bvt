# QA HSK 2 – Báo cáo khắc phục 31 lỗi kiểm toán

## 1. Thông tin chung

| Mục | Giá trị |
|---|---|
| Dự án | HỌC TIẾNG TRUNG BVT – Menu 18 / HSK 2 |
| Nhánh khắc phục | `fix/hsk2-audit-remediation` |
| Nhánh kiểm toán gốc | `qa/hsk2-full-audit` |
| Commit cơ sở (main) | `f1b5bff26e0a4d9f715e261901847347a6454651` |
| Commit triển khai khắc phục | `c1a55afde9555f76b91a52610f66355c283e931f` |
| Ngày thực hiện | 2026-12-19 |
| Phiên bản ứng dụng | **V43.0 – không thay đổi** |
| Phạm vi | 15 bài HSK 2, 200 từ vựng, 45 cấu trúc ngữ pháp, toàn bộ hội thoại/đọc/nghe/ôn tập/quiz/luyện viết |

## 2. Tóm tắt điều hành

- Đã xử lý **31/31 lỗi** trong `QA_HSK2_ISSUES.json`.
- **29 lỗi FIXED** và đã kiểm chứng bằng test tự động + trình duyệt thật (Playwright).
- **2 lỗi PARTIALLY FIXED** vì có ràng buộc dữ liệu/nguồn bên ngoài:
  - `HSK2-022`: nguồn Bdemy trả HTTP 404; đã hiển thị trạng thái nguồn rõ ràng, không thêm liên kết chết và không rehost sách có bản quyền.
  - `HSK2-024`: đã bổ sung `sourceLevel` + `sourceIds` cho cả 45 cấu trúc; 30/45 khớp trực tiếp với ngân hàng 78 mục HSK 2, 15 mục không có bản ghi tương ứng chính xác và được ghi chú rõ.
- **0 lỗi P0/P1 còn mở.**
- **35/35 bộ test QA pass, 298/298 test case pass, 0 fail.**
- Không thay đổi dữ liệu HSK 1, HSK 3–9; không thay đổi phiên bản V43.0; không thay đổi schema Supabase/Edge Functions.

## 3. Thống kê dữ liệu HSK 2 sau khắc phục

| Hạng mục | Số lượng thực tế |
|---|---:|
| Bài học | 15 |
| Từ vựng | 200 (ID 301–500) |
| Cấu trúc ngữ pháp | 45 |
| Hội thoại | 45 (165 lượt lời) |
| Bài đọc | 15 |
| Bài nghe | 15 |
| Câu hỏi quiz | 75 (225 phương án) |
| Mục ôn tập | 60 |
| Mục phát âm | 45 |
| Mục luyện viết | 90 |
| Từ vựng không xuất hiện trong văn bản tiếng Trung | **0** |
| Từ vựng trùng ID | **0** |
| Mục luyện viết còn hậu tố số | **0** |
| Câu tiếng Việt còn dấu câu Trung ở trường đích | **0** |
| Pinyin hội thoại bắt đầu bằng chữ thường | **0** |
| Chuỗi `shuí` / `zhāojí` / `jiāo juǎn` còn sót | **0** |
| Đáp án nghe phân bố A/B/C | **5 / 5 / 5** |

## 4. Bảng trạng thái 31 lỗi

| ID | Mức | Trạng thái | Nội dung đã xử lý |
|---|---|---|---|
| HSK2-001 | P1 | FIXED | Đặt `pronunciation[i][5] = pronunciation[i][3]` cho cả 45 mục; pinyin hiển thị khớp đúng câu tiếng Trung. |
| HSK2-002 | P1 | FIXED | Nút nghe HSK 2 dùng `data-speak = x[0]` (từ mục tiêu) thay vì câu hướng dẫn; nút “nghe toàn bộ” ghép các từ mục tiêu. |
| HSK2-003 | P1 | FIXED | Bỏ hậu tố số khỏi toàn bộ `writing[]`; 0 mục còn chữ số; nút `别`, `等`, `花`, `打`, `点`, `过` mở đúng công cụ luyện viết. |
| HSK2-004 | P1 | FIXED | 3 mục ôn tập đầu có nghĩa tiếng Việt; mục 4 dùng câu cuối thật của hội thoại chính, không còn câu meta. |
| HSK2-005 | P1 | FIXED | Sửa `zhāojí`, `jiāo juàn`, `měi zhōu dōu huì`, `měi tiān xiàwǔ` trong hội thoại/reading/listening. |
| HSK2-006 | P1 | FIXED | Tách nghĩa theo từ loại: 过 (351) = “từng; đã từng”; 过 (347) = “đi qua; vượt qua; trải qua”; 花 (357) = “tiêu (tiền)”; 花 (358) = “hoa”. |
| HSK2-007 | P2 | FIXED | Q4 đổi thành “Câu cuối trong hội thoại chính là gì?”, đáp án đúng là câu cuối thực tế. |
| HSK2-008 | P2 | FIXED | Giải thích Q2 dùng đúng phương án đúng, không còn câu “Câu đầu tiên…”. |
| HSK2-009 | P2 | FIXED | Gán lại vai nhất quán ở Bài 1 (D2), Bài 5 (D2/D3), Bài 13 (D2/D3), Bài 14 (D2); test kiểm tra luân phiên 2 người nói. |
| HSK2-010 | P2 | FIXED | Bổ sung đoạn nghe riêng cho từng bài; 200/200 từ xuất hiện trong văn bản tiếng Trung, 0 từ bị bỏ rơi. |
| HSK2-011 | P2 | FIXED | Viết lại hội thoại mở rộng Bài 7; độ tương đồng với hội thoại chính giảm dưới 0,5. |
| HSK2-012 | P2 | FIXED | Chuẩn hóa 135 trường tiếng Việt (hội thoại mở rộng + nhãn ôn tập mục 4) sang dấu `. ? !`; giữ dấu Trung chỉ trong trích dẫn tiếng Trung. |
| HSK2-013 | P2 | FIXED | Sửa bản dịch Bài 1 thành “Chị gái của cô Vương…”, đúng quan hệ 姐姐. |
| HSK2-014 | P2 | FIXED | Thêm `normRecall` bỏ qua khoảng trắng/dấu câu; gõ đúng câu thiếu `。` vẫn được tính đúng. |
| HSK2-015 | P2 | FIXED | Mobile: nút 44×44px, pinyin 13px, body 13px; đã đo trực tiếp trên 390px. |
| HSK2-016 | P2 | FIXED | HSK 2 áp dụng cùng quy tắc dữ liệu với HSK 1: `x[5]` khớp pinyin câu (45/45), `writing[]` sạch hậu tố số; không sửa dữ liệu HSK 1. |
| HSK2-017 | P3 | FIXED | Đổi tiêu đề trùng thành “……以后 + hành động (mở rộng)” và “在 + địa điểm + động từ (mở rộng)”; 45 tiêu đề duy nhất. |
| HSK2-018 | P3 | FIXED | Đặt `goalsPinyin = ['', '', '']`; không còn chuỗi từ khóa rời dưới mục tiêu tiếng Việt. |
| HSK2-019 | P3 | FIXED | Chuẩn hóa pinyin hội thoại mở rộng: viết hoa đầu câu, ghép tên riêng (Běijīng, Xī'ān, Zhōngguó…), 0 câu bắt đầu chữ thường. |
| HSK2-020 | P3 | FIXED | Thay `shéi/shuí` bằng `shéi`; không còn `shuí` trong dữ liệu HSK 2. |
| HSK2-021 | P3 | FIXED | Nới cột từ vựng HSK 2 lên 100px; “不好意思” hiển thị 100×32px, một dòng trên mobile 390px. |
| HSK2-022 | P3 | PARTIAL | Thêm `sourceStatus` và ghi chú hiển thị “Nguồn tham chiếu Bdemy hiện không khả dụng (HTTP 404)…”. Không thêm liên kết chết/không rehost sách có bản quyền. |
| HSK2-023 | P3 | FIXED | 15 đoạn nghe mới, khác hội thoại chính, không trùng nhau; đáp án đúng phân bố 5/5/5. |
| HSK2-024 | P3 | PARTIAL | Thêm `sourceLevel: 2` + `sourceIds` cho 45/45 cấu trúc; 30 mục khớp trực tiếp ngân hàng 78 mục, 15 mục không có bản ghi tương ứng chính xác và có `sourceNote` ghi rõ. |
| HSK2-025 | P3 | FIXED | Thay placeholder “xem nghĩa trong phần từ vựng” bằng hướng dẫn đọc từ trọng tâm cụ thể. |
| HSK2-026 | P3 | FIXED | `writingPinyin` của 过 Bài 4 = `guo`, khớp trợ từ trong từ vựng; không còn `Guò`/hậu tố số. |
| HSK2-027 | P3 | FIXED | Sửa bản dịch ví dụ ngữ pháp Bài 4 thành câu hỏi “Màu xanh có đẹp hơn màu đen không?”. |
| HSK2-028 | P3 | FIXED | Trên mobile ≤700px, khi mở bài HSK 2 host nhận lớp `hsk2-lesson-open` và ẩn launcher AI; khi về danh sách hoặc đổi tab, launcher hiện lại. Desktop vẫn giữ launcher. Đã kiểm tra `display:none`/`block`. |
| HSK2-029 | P3 | FIXED | Bài 9: D2 gọi cà phê khớp D1; Bài 14: D2 nói “có thể ở nhà một mình”, khớp D1. |
| HSK2-030 | P3 | FIXED | Thêm ô “Tìm bài HSK 2” lọc 15 bài theo số/từ khóa; đã kiểm tra “西安” → Bài 3, “7” → Bài 7, xóa từ khóa → 15 bài. |
| HSK2-031 | P3 | FIXED | Hiển thị “Đang tải danh sách bài HSK 2…” trước khi dữ liệu về; có test assertion và trạng thái `role="status"`. |

## 5. Chi tiết kỹ thuật theo nhóm

### 5.1. Dữ liệu từ vựng và pinyin

- `pronunciation[i][5]` được đồng bộ với `pronunciation[i][3]` cho 45/45 mục.
- Sửa các lỗi thanh điệu/ranh giới từ đã xác nhận:
  - `bié zhāojí` → `bié zháojí`
  - `jiāo juǎn` → `jiāo juàn`
  - `měi zhōu dūhuì` → `měi zhōu dōu huì`
  - `měi tiānxià wǔ` → `měi tiān xiàwǔ`
- Chuẩn hóa tên riêng trong pinyin: `Běijīng`, `Běidà`, `Xī'ān`, `Tiān'ānmén`, `Zhōngguó`, `Zhōngwén`.
- Tách gloss theo từ loại cho các cặp đồng hình 过/花.
- 200/200 từ vựng xuất hiện trong ít nhất một văn bản tiếng Trung của bài.

### 5.2. Hội thoại, đọc, nghe

- 45 hội thoại vẫn giữ 3 hội thoại/bài; các hội thoại mở rộng có 4 lượt lời luân phiên 2 người nói.
- Bài 1, 5, 13, 14 được gán lại vai theo một kịch bản nhất quán.
- Bài 7 được viết lại hội thoại mở rộng để không trùng hội thoại chính.
- 15 đoạn nghe mới là văn bản riêng, không sao chép hội thoại chính; đáp án đúng phân bố đều 5/5/5.
- Bản dịch tiếng Việt của hội thoại mở rộng và nhãn ôn tập dùng dấu câu tiếng Việt.

### 5.3. Ôn tập, quiz, luyện viết

- Ôn tập: 3 mục đầu có nghĩa tiếng Việt; mục 4 là câu cuối thật của hội thoại chính.
- Quiz Q2: giải thích dùng đúng phương án đúng.
- Quiz Q4: hỏi đúng “câu cuối trong hội thoại chính”.
- Luyện viết: 90/90 mục sạch hậu tố số; `writingPinyin` khớp pinyin của từ tương ứng.
- Kiểm tra ôn tập không phân biệt khoảng trắng/dấu câu.

### 5.4. Giao diện và trải nghiệm

- Mobile HSK 2: nút 44×44px, pinyin 13px, body 13px, không tràn ngang.
- Cột từ vựng 100px; “不好意思” không xuống dòng trên 390px.
- Thêm ô tìm kiếm/lọc bài HSK 2.
- Thêm trạng thái “Đang tải…” cho danh sách bài.
- Thêm ghi chú trạng thái nguồn Bdemy 404.
- Launcher AI được ẩn khi đang mở bài HSK 2 trên mobile, hiện lại khi về danh sách/đổi tab.

### 5.5. Liên kết ngân hàng ngữ pháp

- Mỗi cấu trúc có `sourceLevel: 2` và `sourceIds: number[]`.
- 30/45 cấu trúc khớp trực tiếp với bản ghi HSK 2 trong `data/menu1-grammar-593-vi.json`.
- 15 cấu trúc không có bản ghi tương ứng chính xác; `sourceNote` ghi rõ “Chưa có mục tương ứng trực tiếp trong 78 cấu trúc HSK 2 của Menu 1.3.”
- Không tự bổ sung cấu trúc mới vào ngân hàng.

## 6. Kiểm thử và bằng chứng

### 6.1. Test tự động

- Chạy toàn bộ `qa-tests/*.test.cjs`:
  - **35 bộ test**
  - **298 test case pass**
  - **0 fail**
- Các bộ liên quan trực tiếp:
  - `hsk2-course.test.cjs`: 17/17 pass
  - `menu18-course.test.cjs`: 25/25 pass
  - `sw.test.cjs`: 10/10 pass
  - `hsk3-6-course.test.cjs`: 9/9 pass
  - `menu18-hsk79-course.test.cjs`: 13/13 pass
  - `hsk-dictionary.test.cjs`: 19/19 pass
  - `ai-chat-launcher-position.test.cjs`: 5/5 pass
  - `hsk1-6-remediation.test.cjs`: 13/13 pass
  - `release-packaging.test.cjs`: 4/4 pass
- Test hồi quy mới trong `hsk2-course.test.cjs` kiểm tra:
  - pinyin phát âm khớp câu;
  - nhãn ôn tập tiếng Việt và không còn câu meta;
  - luyện viết không có hậu tố số;
  - 200/200 từ xuất hiện trong văn bản;
  - bài nghe khác hội thoại chính và không trùng nhau;
  - gloss 过/花 đúng từ loại;
  - `sourceLevel`/`sourceIds` của ngữ pháp;
  - trạng thái nguồn 404;
  - các hook UI mới (search, loading, HSK2 style).

### 6.2. Kiểm tra trình duyệt thật (Playwright)

| Hạng mục | Kết quả |
|---|---|
| Tiêu đề ứng dụng | `HỌC TIẾNG TRUNG BVT-V43.0` |
| Mở đủ 15 bài HSK 2 | 15/15 |
| Pinyin phát âm Bài 1 | `qǐng xiān dú bāngmáng…` khớp câu “请先读‘帮忙’…” |
| Audio Bài 1 | `data-speak = 帮忙` |
| Nhãn ôn tập Bài 1 | 3 nghĩa tiếng Việt + câu cuối hội thoại thật |
| Gõ ôn tập thiếu `。` | Được tính đúng (`correct`) |
| Quiz Q4 | “Câu cuối trong hội thoại chính là gì?” |
| Luyện viết Bài 2 | `啊, 别, 车站, 打车, 但, 公交车`; mở modal `别` thành công |
| Mobile 390px | Nút 44×44px; pinyin 13px; body 13px; tràn ngang 0 |
| “不好意思” mobile | 100×32px, một dòng |
| Launcher AI khi mở bài | `display: none`, host class `hsk2-lesson-open` |
| Launcher AI khi về danh sách | `display: block`, host class rỗng |
| Tìm kiếm “西安” | Còn 1 kết quả: Bài 3 |
| Tìm kiếm “7” | Còn 1 kết quả: Bài 7 |
| Xóa từ khóa | 15/15 bài hiện lại |
| HSK 1 spot check | Audio vẫn đọc câu ví dụ `你好！`; nhãn ôn tập HSK 1 không đổi |
| Lỗi console | 0 |

Thư mục `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_SCREENSHOTS/` đã được dọn khỏi repository ngày 2027-01-02. Danh sách ảnh bằng chứng:

- `01-hsk2-lesson-list-source-note-search.png`
- `02-hsk2-search-filter-xian.png`
- `03-hsk2-l1-pronunciation-pinyin-audio.png`
- `04-hsk2-l1-recall-vietnamese.png`
- `05-hsk2-l2-writing-clean-ids.png`
- `06-hsk2-l2-writing-modal-open.png`
- `07-hsk1-pronunciation-unchanged.png`
- `08-hsk2-mobile-390-word-list-44px.png`
- `09-hsk2-mobile-390-ai-launcher-hidden.png`

### 6.3. Kiểm tra dữ liệu

- JSON hợp lệ, đúng schema 15 bài.
- 200 từ, ID 301–500, không trùng ID.
- 45 ngữ pháp, 45 tiêu đề duy nhất.
- 0 từ không xuất hiện trong văn bản.
- 0 mục luyện viết còn chữ số.
- 0 dấu câu Trung trong 135 trường tiếng Việt đích.
- 0 pinyin hội thoại bắt đầu chữ thường.
- 0 chuỗi `shuí`, `zhāojí`, `jiāo juǎn`, `měi zhōu dūhuì`, `měi tiānxià wǔ`.
- Đáp án nghe: 5/5/5.

## 7. Tồn đọng và giới hạn

1. **HSK2-022 – nguồn Bdemy 404**
   - Đã ghi trạng thái nguồn trong dữ liệu và giao diện.
   - Không thêm liên kết ngoài vì URL đang 404; không rehost hoặc tái bản sách có bản quyền.
   - Cần quyết định sản phẩm nếu muốn thay bằng nguồn tham chiếu khác còn hoạt động.

2. **HSK2-024 – liên kết ngân hàng ngữ pháp**
   - 30/45 cấu trúc có ID trực tiếp.
   - 15 cấu trúc không có bản ghi tương ứng chính xác trong 78 mục HSK 2; đã ghi `sourceNote` thay vì gán ID sai.
   - Cần chuyên gia/người phụ trách Menu 1.3 xác nhận nếu muốn bổ sung 15 bản ghi tương ứng.

3. **Kiểm tra âm thanh thực tế**
   - Đã xác minh `data-speak` trỏ đúng từ mục tiêu và nút audio hoạt động ở mức DOM.
   - Chưa thể xác minh chất lượng âm thanh phát ra trên loa thiết bị thật trong môi trường headless; cần QA trên thiết bị thật nếu yêu cầu tuyệt đối.

4. **Nhận diện nét chữ**
   - Đã xác minh modal luyện viết mở đúng cho `别`.
   - Chưa đánh giá độ chính xác nhận diện nét vẽ tay trên thiết bị cảm ứng thật; cần QA thủ công.

## 8. Tệp thay đổi

| Tệp | Loại thay đổi |
|---|---|
| `data/hsk2-course-lessons.json` | Sửa dữ liệu HSK 2: pinyin, nghĩa, hội thoại, nghe, ôn tập, quiz, luyện viết, ngữ pháp, trạng thái nguồn. |
| `menu18-hsk-course.js` | Audio HSK 2, chuẩn hóa ôn tập, CSS mobile, search, loading, source note, đồng bộ launcher AI. |
| `bvt-ai-chat-widget.js` | Thêm CSS `:host(.hsk2-lesson-open)` để ẩn launcher khi mở bài HSK 2. |
| `sw.js` | Bump cache nội bộ và URL HSK 2 để tránh dữ liệu cũ. |
| `index.html` | Bump query version của `menu18-hsk-course.js` và widget. |
| `qa-tests/hsk2-course.test.cjs` | Test hồi quy mới cho 31 lỗi. |
| `qa-tests/menu18-course.test.cjs`, `sw.test.cjs`, `hsk1-6-remediation.test.cjs`, `hsk3-6-course.test.cjs`, `menu18-hsk79-course.test.cjs`, `hsk-dictionary.test.cjs`, `ai-chat-launcher-position.test.cjs` | Cập nhật kỳ vọng version/cache sau khi bump. |
| `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_REPORT.md` | Báo cáo này. |
| `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_STATUS.json` | Trạng thái 31 lỗi dạng máy đọc. |
| `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_TEST_LOG.md` | Nhật ký lệnh kiểm thử. |
| `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_SCREENSHOTS/` | Đã được dọn khỏi repository ngày 2027-01-02 (9 ảnh bằng chứng). |

## 9. Xác nhận phạm vi

- **Không sửa** `data/hsk1-course-lessons.json`.
- **Không sửa** `data/hsk3-course-lessons.json`, `hsk4`, `hsk5`, `hsk6`, `hsk7-9`.
- **Không sửa** `data/hsk-3.0-cti-2026-12-05.json`.
- **Không sửa** `data/menu1-grammar-593-vi.json`.
- **Không thay đổi** phiên bản V43.0.
- **Không thay đổi** schema Supabase, Edge Functions, RLS, Storage hay dữ liệu production.
- **Không thêm** dịch vụ trả phí hoặc mô hình AI production.
- Chỉ bump cache/query nội bộ của Service Worker và asset HSK 2 để người dùng nhận dữ liệu mới.

## 10. Cách tái lập

```bash
# 1. Kiểm tra cú pháp
node --check menu18-hsk-course.js
node --check bvt-ai-chat-widget.js
node --check sw.js

# 2. Chạy toàn bộ test QA
for f in qa-tests/*.test.cjs; do node "$f" || exit 1; done

# 3. Chạy server tĩnh và kiểm tra thủ công
python3 -m http.server 12000
# Mở http://localhost:12000/?qa=remediation
```

## 11. Kết luận

Đợt khắc phục đã xử lý toàn bộ 31 lỗi kiểm toán HSK 2. Các lỗi P1 về pinyin, audio, luyện viết, ôn tập và nghĩa từ đã được sửa và kiểm chứng. Giao diện mobile, tìm kiếm, trạng thái tải, nguồn và launcher AI đã được cải thiện. Hai mục còn phần tồn đọng (HSK2-022, HSK2-024) đã được ghi rõ lý do và không ảnh hưởng đến tính đúng đắn của dữ liệu học tập.

**Không có thay đổi nào ngoài phạm vi HSK 2 và tài liệu QA.**
