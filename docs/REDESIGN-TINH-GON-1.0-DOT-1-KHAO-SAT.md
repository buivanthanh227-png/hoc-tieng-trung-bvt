# GIAO DIỆN TINH GỌN 1.0 — Đợt 1: Khảo sát và lập bản đồ

- Nhánh: `redesign/bvt-simplification` (nhánh thử nghiệm, không phải `main`).
- Điểm xuất phát: `main` = `a820f2bb`, phiên bản ứng dụng **V43.0**.
- Tài liệu này chỉ là kết quả khảo sát và kế hoạch. **Chưa có mã nguồn ứng dụng nào bị sửa, chưa có menu nào bị xóa.**
- Trạng thái: chờ chủ dự án duyệt trước khi sang Đợt 2.

---

## 0. Cam kết an toàn và bằng chứng

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| `main` không bị sửa | Đúng | Mọi commit của đợt này nằm trên `redesign/bvt-simplification` |
| V43.0 không bị đổi | Đúng | Không sửa chuỗi `V43.0` trong `index.html`, `manifest.webmanifest`, `README.md` |
| GitHub Pages không bị ảnh hưởng | Đúng | `.github/workflows/deploy-pages.yml` chỉ chạy `on: push: branches: [main]` → push nhánh thử nghiệm không kích hoạt deploy |
| Dữ liệu học tập còn nguyên | Đúng | Đợt 1 không sửa/xóa bất kỳ tệp `data/**`, `audio/**`, `vendor/**` |
| Không tạo repo/Vercel project mới | Đúng | Chỉ dùng project `bvt-pinyin-audio-bridge` đã liên kết |
| Không deploy Production | Đúng | Chỉ push nhánh → chỉ sinh Preview |

Lưu ý về CI: các workflow hiện có kích hoạt theo `main`, `fix/**` hoặc theo `pull_request`. Nhánh `redesign/bvt-simplification` **không** nằm trong danh sách kích hoạt, nên mỗi đợt phải chạy test cục bộ và ghi lại kết quả thật. Việc thêm nhánh vào workflow (nếu muốn CI tự chạy) sẽ do chủ dự án quyết định ở Đợt 6; tôi không tự sửa workflow.

---

## 1. Bản đồ hiện trạng: 18 menu

`index.html` có **17 tab tĩnh** (`button.tab[data-tab]`) và **14 panel tĩnh**; Menu 18 tự chèn tab + panel lúc chạy bằng `menu18-hsk-course.js`.

Menu 1 chứa 3 menu con:

| Menu con | Nhãn | Trạng thái hiện tại |
|---|---|---|
| 1.1 | TỪ ĐIỂN TIẾNG TRUNG — 120.827 từ (CVDICT 11,85 MB) | `hidden`, giữ làm dự phòng, **không phát hành** |
| 1.2 | TỪ ĐIỂN HSK 1 ĐẾN 9 — 11.000 từ HSK 3.0 | Đang hiển thị, là trung tâm từ vựng |
| 1.3 | NGỮ PHÁP HSK 3.0 — 593 mục | Đang hiển thị |

### 1.1 Bảng bản đồ menu

| # | Menu (`data-tab`) | Panel | Mã chính | Dữ liệu / dịch vụ | Phụ thuộc vào | Bị phụ thuộc bởi | Quyết định tinh gọn |
|---|---|---|---|---|---|---|---|
| 1 | `dict` — Từ điển & ngữ pháp | `panel-dict` → `menu1-panel-dict/hsk/grammar` | `hsk-dictionary.js`, `hsk-grammar-browser.js` | `data/hsk-3.0-cti-2026-12-05.json`, `data/hsk-3.0-vi-gloss-20270101.json`, `data/menu1-grammar-593-vi.json`, `data/hsk-grammar-3.0-cti-2026-12-10.json`, `data/hsk-grammar-part-0.json` | `window.dictionary` (11.000 dòng HSK) | Menu 5–10 (`studyForEachDictionaryIndex`, `addToCombine`), Menu 17 (`ctx.dictionary`) | **Giữ**, 1.2 thành trung tâm |
| 2 | `ocr` — Nhận diện chữ Hán bằng ảnh | `panel-ocr` | `ocr-worker.js`, Cloudflare `/ocr` | ảnh người học tải lên | — | Menu 10 (nạp từ đã quét), Menu 17 (`#hm-add-ocr`), Menu 9 (tải tệp) | **Giữ** |
| 3 | `translate3` — Dịch nhanh Việt ⇄ Trung | `panel-translate3` | `menu3-pinyin-fix-v42.10.24.js` | tra cứu mẫu offline + dịch câu qua mạng | `window.dictionary` | Menu 17 (`#hm-add-translation`) | **Giữ** |
| 4 | `voice-translate` — Dịch bằng giọng nói | `panel-voice-translate` | `asr-voice-worker.js`, Cloudflare `/translate` | Whisper đa ngữ | — | — | **Giữ** |
| 5 | `vi-zh` — Luyện viết Việt → Trung | `panel-practice` (chế độ `vi-zh`) | `switchTab`, `PRACTICE_NAV_MODES`, `scoreAnswer` | `cn-study-stats` | `window.dictionary` | Menu 9 (phản xạ), Menu 10 | **Ẩn tab**, giữ chế độ trong khu luyện tập của 1.2 |
| 6 | `zh-vi` — Luyện viết Trung → Việt | `panel-practice` (chế độ `zh-vi`) | như trên | như trên | như trên | như trên | **Ẩn tab**, giữ chế độ |
| 7 | `write` — Luyện viết Hán tự | `panel-practice` (chế độ `write`) | `hsk-writing-modal.js`, `hsk-stroke-engine.js`, `stroke-data-loader.js` | `data/stroke-data/v2.0.1/**`, `data/menu14/hsk-stroke-index.v1.json` | `window.dictionary` | 1.2 (nút Viết Cơ Bản / Viết Nâng Cao), Menu 12 | **Ẩn tab**, giữ nguyên (đã có trong 1.2) |
| 8 | `read` — Luyện đọc chữ Hán | `panel-practice` (chế độ `read`) | `asr-worker.js` (Whisper), `decodePracticeReadBlob`, `handleReadSubmit` | micro người học | `window.dictionary` | — | **Ẩn tab**, chuyển thành nút “Luyện đọc” trên thẻ từ 1.2 |
| 9 | `combine` — Ghép câu luyện phản xạ | `panel-combine` | `addCombineRow`, `selectedCombine`, `make-sentences`, `generatedSentences`, `reflex-mic-button` | `localStorage.cn-combine-selected-v2` | `window.dictionary` | Menu 10 (nạp từ), Menu 17 (`#hm-add-combine`), chế độ luyện tập (`practiceReturnTab==='combine'`) | **Ẩn tab**, chuyển vào khu luyện tập của 1.2 (giữ nguyên panel + logic) |
| 10 | `vocab-training` — Luyện tập từ vựng | `panel-vocab-training` | `vocabTrainingBank/Deck/Mode`, mic `#vocab-training-mic` | chọn nguồn HSK hoặc danh sách tự nạp | Menu 2, Menu 9 | Menu 17 (`#hm-add-bank`) | **Ẩn tab**, giữ engine, đưa vào khu luyện tập |
| 11 | `number` — Luyện số tiếng Trung | `panel-number` | `loadEmbeddedNumberPractice()` (iframe `srcdoc` từ `luyen-so/index.html`) | `luyen-so/**` | — | — | **Giữ** |
| 12 | `radicals` — Danh sách bộ thủ | `panel-radicals` | `RADICAL_CACHE_KEY`, modal thứ tự nét bộ thủ | `data/menu14/**` | `window.dictionary` | — | **Giữ** |
| 13 | `library` — Tài liệu lưu trữ của riêng bạn | `panel-library` | `openDB()` (IndexedDB `DB_NAME`/`DB_VERSION`), xuất/nhập bản sao lưu | dữ liệu cục bộ của người học | Menu 9 (tải tệp vào kho) | — | **Ẩn tab nhưng phải giữ chỗ truy cập** (xem §7.3) |
| 14 | `multilingual-image` — Dịch hình ảnh đa ngôn ngữ | `panel-multilingual-image` | Cloudflare `/ocr` + dịch | ảnh | — | — | **Giữ** |
| 15 | `multilingual-voice` — Dịch giọng nói đa ngôn ngữ | `panel-multilingual-voice` | `asr-voice-worker.js` | micro | — | — | **Giữ** |
| 16 | `pinyin-audio` — Luyện nghe phiên âm | `panel-pinyin-audio` | bảng phiên âm + 4 thanh điệu | `audio/pinyin/**` (1.708 âm tiết, CC BY-SA) | — | — | **Giữ** |
| 17 | `hanzi-memory` — Thử thách nhớ mặt chữ | `panel-hanzi-memory` | `#hm-add-ocr`, `#hm-add-translation`, `#hm-add-bank`, `#hm-add-combine` | bộ từ chọn từ 4 nguồn | Menu 2, 3, 10, 9 | — | **Giữ** (cần xử lý nhãn “MENU 10”, “MENU 9” khi ẩn hai menu này) |
| 18 | `hsk-course` — Giáo trình HSK 3.0 (1 đến 9) | `panel-hsk-course` (chèn lúc chạy) | `menu18-hsk-course.js` | `data/hsk1..6-course-lessons.json`, `data/hsk7-9-course-lessons.json` | `window.dictionary` | — | **Giữ nguyên** (xem §8) |

### 1.2 Điểm dễ vỡ khi tinh gọn (đã kiểm tra trong mã)

1. `index.html:4092` — dòng từ điển 1.1 có `addToCombine()` rồi `switchTab('combine')`. Nếu ẩn Menu 9 mà bỏ `switchTab` nhánh này sẽ lỗi.
2. `index.html:4851` — `practice-back` quay về `combine`. Chuyển Menu 9 vào 1.2 thì nút “Quay lại” phải trỏ về đúng khu vực mới.
3. `index.html:3909` — `$('practice-back').hidden = !(PRACTICE_NAV_MODES.has(tab) && practiceReturnTab==='combine')`.
4. `index.html:10255-10290` — cầu nối 1.2 → 1.1 (`__menu1PrepareHskLookup`, `hsk-lookup-back`). Hiện **không còn caller** vì `lookupInTab11` đã bị xóa ở đợt trước; đây là mã chết, sẽ dọn ở Đợt 5 sau khi xác nhận lại.
5. Menu 17 dùng nhãn cứng “(MENU 10)” và “(MENU 9)”; ẩn hai menu này thì nhãn sai sự thật → phải đổi nhãn.
6. Menu 1.2 và Menu 9 cùng ghi `window.dictionary` — không được tạo bản sao dữ liệu thứ hai khi chuyển vị trí.

---

## 2. Bản đồ dữ liệu (bảo toàn 100%)

| Tệp | Kích thước | Dùng ở | Quy tắc |
|---|---|---|---|
| `data/hsk-3.0-cti-2026-12-05.json` | 1,15 MB | 1.2, 11, 12, 16, 17, Menu 18 | Không sửa nội dung, không đổi schema |
| `data/hsk-3.0-vi-gloss-20270101.json` | 2,13 MB | 1.2 (nghĩa tiếng Việt) | Không sửa |
| `data/menu1-grammar-593-vi.json`, `data/hsk-grammar-3.0-cti-2026-12-10.json`, `data/hsk-grammar-part-0.json` | nhỏ | 1.3 | Không sửa |
| `data/hsk1..6-course-lessons.json` | 0,16–0,64 MB | Menu 18 | **Không xóa** dù Menu 18 có thay đổi vai trò |
| `data/hsk7-9-course-lessons.json` | 2,64 MB | Menu 18 | **Không xóa** |
| `data/stroke-data/v2.0.1/**`, `data/menu14/**` | — | 7, 12, viết | Không sửa |
| `data/cvdict-vi-2024-tones-122523.json` | 11,85 MB | 1.1 (đang ẩn) | Giữ làm dự phòng, **không phát hành** |
| `audio/pinyin/**` (1.708 tệp, CC BY-SA, nguồn `hugolpz/audio-cmn`) | 13 MB | 16, có thể dùng cho “Phát âm” | Giữ nguyên `ATTRIBUTION.txt` |
| `vendor/hanzi-writer-3.5.0.min.js` | — | viết | Giữ |
| `luyen-so/**` | — | Menu 11 | Giữ |

Khóa lưu trữ hiện có trên máy người học (phải giữ tương thích ngược):

| Khóa | Ý nghĩa | Ghi chú |
|---|---|---|
| `cn-combine-selected-v2` | Danh sách từ đang ghép câu (Menu 9) | Khu luyện tập mới **phải đọc lại khóa này**, không được đổi tên |
| `cn-study-stats` | Thống kê luyện tập | Giữ |
| `bvt-study-hsk-level-v1`, `bvt-study-source-mode-v1-*`, `bvt-practice-word-length-v1` | Tùy chọn luyện tập | Giữ |
| `bvt-practice-random-order-v3-*`, `bvt-practice-random-progress-v3-*` | Thứ tự ngẫu nhiên | Giữ |
| `bvt-character-radicals-*` | Cache bộ thủ | Giữ |
| `bvt-menu18-last-position-v1` | Vị trí bài học Menu 18 | Giữ |

---

## 3. Bảng đối chiếu: 7 chức năng trên thẻ từ 1.2

Hiện `hsk-dictionary.js` (dòng ~595-698) dựng thẻ gồm: chữ Hán, pinyin, nghĩa, badge cấp HSK + từ loại, và **4 nút**: Phát Âm, Viết Cơ Bản, Viết Nâng Cao, HỎI AI.

| # | Nút mới | Tái dùng gì (đã có trong repo) | Việc phải làm | Rủi ro |
|---|---|---|---|---|
| 1 | **Phát âm** | `speechSynthesis` hiện tại; **bổ sung** phát theo âm tiết bằng `audio/pinyin/*.mp3` (CC BY-SA) làm nguồn “chuẩn”, TTS làm dự phòng | Thêm bộ phát âm tiết + hàng đợi phát; giữ nút cũ làm fallback | Chất lượng TTS tùy thiết bị; cần xử lý thanh điệu/âm tiết không có tệp |
| 2 | **Luyện đọc** | `decodePracticeReadBlob` + `asr-worker.js` (Whisper trong Web Worker) + `handleReadSubmit` | Đóng gói thành hộp thoại riêng cho 1 từ; **đổi nhãn trung thực** (xem §6) | Whisper tải từ CDN (~vài chục MB lần đầu); máy yếu chậm; cần mạng |
| 3 | **Viết cơ bản** | `window.__bvtOpenBasicWriting({word,pinyin,meaning})` | Giữ nguyên, chỉ đổi vị trí/nhãn | Không |
| 4 | **Viết nâng cao** | `window.BVTHSKWriting.open({word,level})` | Giữ nguyên; quy tắc nút chuyển chữ chỉ hiện với từ đúng 2 chữ Hán | Không |
| 5 | **Hỏi AI về cách dùng** | `window.BVTAiChat.ask(prompt)` với prompt chứa Hán/Pinyin/nghĩa/HSK (đã có) | Giữ nguyên hành vi gửi ngay; kiểm tra không xóa nội dung người học đang gõ | Nếu `ask()` xóa ô nhập hiện tại → phải sửa trong widget, cần test |
| 6 | **Thêm vào luyện tập** | `addCombineRow(row)` / `addToCombine(index)` (Menu 9), `selectedCombine` | Thêm nút trên thẻ, dùng đúng dạng dòng `[hán, phồn thể, pinyin, nghĩa, cấp]` | Trùng từ (đã có `toast` báo trùng) |
| 7 | **Thêm vào để nhớ** | **Chưa có** — phải làm mới | Thiết kế store riêng (§5) | Không gian LocalStorage (11.000 từ vẫn nhỏ), cần chống trùng |

Bố cục: desktop một hàng 7 nút nếu đủ chỗ, mobile tự xuống 2–3 hàng; **không** dùng menu ba chấm, **không** cuộn ngang. Ngưỡng đề xuất: ≥1024 px một hàng; 701–1023 px 4+3; ≤700 px 2 cột × 4 hàng (nút cuối chiếm 2 ô hoặc dồn trái). Mỗi nút giữ vùng chạm ≥44×44 px.

---

## 4. Khu luyện tập trong 1.2 (chuyển từ Menu 9)

Menu 9 hiện có: chọn nguồn (HSK 1–9 / từ điển), tìm và thêm từ, `selectedCombine` (lưu `cn-combine-selected-v2`), nút **“✨ Tạo câu có nghĩa”** (`make-sentences`), và 3 chế độ phản xạ + xáo trộn + AI đọc câu hỏi + micro.

| Hoạt động phải giữ | Hàm hiện có | Ghi chú chuyển vị trí |
|---|---|---|
| Tạo câu có nghĩa | `make-sentences`, `generatedSentences` | Giữ nguyên thuật toán; đổi chỗ đặt nút trong khu luyện tập |
| Phản xạ viết theo câu | `data-reflex-mode="write"` → chế độ `write` | Giữ; nút “Quay lại” trỏ về khu luyện tập của 1.2 |
| Phản xạ đọc theo câu | `#read-generated-sentences` | Giữ |
| Phản xạ hỏi – đáp | `#read-generated-dialogue`, `#reflex-play-question`, `#reflex-mic-button` | Giữ; dùng chung một luồng ASR với nút “Luyện đọc” |

Khu luyện tập mới cần: danh sách từ đang luyện (xem, bỏ từng từ, xóa tất cả), số lượng, nút bắt đầu, và 4 hoạt động trên. **Trên thẻ từ chỉ có một nút “Thêm vào luyện tập”.**

Hai chế độ gõ `vi-zh` / `zh-vi` (Menu 5, 6) và `vocab-training` (Menu 10) được giữ làm hoạt động phụ trong khu luyện tập để không mất chức năng; nếu chủ dự án muốn bỏ hẳn thì phải xử lý Menu 17 (`#hm-add-bank`).

---

## 5. “Thêm vào để nhớ” — thiết kế mới

- Khóa: `bvt-saved-words-v1` (LocalStorage, JSON có `version`).
- Bản ghi: `{ id, word, pinyin, vi, levelName, cixing, savedAt, note? }`, `id = word + '|' + pinyin` → chống trùng.
- Giới hạn mềm: 5.000 từ (vượt thì báo, không tự xóa).
- Giao diện: khu “Từ đã lưu” trong 1.2 (tab riêng cạnh khu luyện tập), có ô tìm kiếm (Hán/Pinyin/nghĩa), nút bỏ lưu từng từ, “Xóa tất cả” **kèm hộp thoại xác nhận**, xuất/nhập JSON.
- Khác biệt bắt buộc: **không** trộn với lịch sử tra cứu. Nếu sau này cần lịch sử tra cứu, dùng khóa riêng `bvt-lookup-history-v1`.
- Kiểm thử: lưu → tải lại trang → còn; lưu trùng → không nhân đôi; xóa từng từ; xóa tất cả có xác nhận; xuất rồi nhập lại khôi phục đúng.

---

## 6. Luyện đọc và đánh giá phát âm — hiện trạng công nghệ

| Thành phần | Hiện có | Ý nghĩa |
|---|---|---|
| Nhận diện lời nói | Whisper qua `@huggingface/transformers` trong `asr-worker.js` (chạy trong trình duyệt) + `asr-cloudflare-worker.js` (Cloudflare Workers AI) | Chuyển giọng nói → chữ Hán |
| Chấm điểm hiện tại | `scoreAnswer(user, expected)` so **chuỗi chữ nhận diện** với chữ đích | Đo “máy nghe ra đúng từ”, **không** đo thanh điệu/phát âm |
| Chấm thanh điệu / âm tiết | **Không có** | Không được hiển thị điểm phát âm như thật |
| Nguồn âm chuẩn | `audio/pinyin/**` (1.708 âm tiết, CC BY-SA) + TTS hệ thống | Để nghe mẫu |

Kết luận cho Đợt 3: triển khai **thu âm + nhận diện**, hiển thị “Máy nghe được: …” và so khớp với từ đích, kèm dòng giới hạn: *“Điểm này chỉ cho biết máy nhận diện đúng từ, không chứng minh phát âm hoặc thanh điệu đã chuẩn.”* Không tạo điểm phát âm giả, không gọi là “AI chấm phát âm”.

---

## 7. Kế hoạch ẩn 5, 6, 7, 8, 9, 10, 13

### 7.1 Nguyên tắc chung
Ẩn **tab** bằng thuộc tính `hidden` + `aria-hidden`, giữ nguyên `data-tab`, panel, mã và dữ liệu; thêm lối vào mới trong 1.2. Chỉ xóa mã khi đã chứng minh không còn caller (ghi rõ trong báo cáo Đợt 5).

### 7.2 Bảng phụ thuộc và phương án

| Menu | Phụ thuộc vào nó | Phương án | Điều kiện trước khi ẩn |
|---|---|---|---|
| 5 `vi-zh` | `switchTab('practice')`, Menu 9/10 | Ẩn tab, thêm nút chế độ trong khu luyện tập | `switchTab('vi-zh')` vẫn phải hoạt động khi gọi nội bộ |
| 6 `zh-vi` | như trên | như trên | như trên |
| 7 `write` | 1.2 (2 nút viết), Menu 12 | Ẩn tab; chức năng đã có trong 1.2 | Kiểm tra hộp thoại viết trên 1.2 chạy độc lập |
| 8 `read` | — | Ẩn tab, thêm nút “Luyện đọc” trên thẻ | Luồng ASR dùng lại được ngoài `panel-practice` |
| 9 `combine` | Menu 10, Menu 17, `practice-back`, dòng 1.1 `addToCombine` | Ẩn tab, đưa panel + logic vào khu luyện tập 1.2 | `practiceReturnTab==='combine'` phải trỏ về 1.2; lưu `cn-combine-selected-v2` giữ nguyên |
| 10 `vocab-training` | Menu 17 `#hm-add-bank` | Ẩn tab, giữ engine trong khu luyện tập | Menu 17 vẫn nạp được bộ từ; nhãn “(MENU 10)” phải đổi |
| 13 `library` | Dữ liệu cục bộ của người học (IndexedDB) | Ẩn tab **nhưng** thêm lối vào “Kho tài liệu” trong 1.2 | Người học phải còn đường xuất/nhập bản sao lưu; tuyệt đối không xóa IndexedDB |

### 7.3 Cảnh báo riêng cho Menu 13
Tài liệu của người học nằm trong IndexedDB của chính trình duyệt. Nếu chỉ ẩn tab mà không mở lối vào khác, người học **mất đường truy cập dữ liệu của chính họ**. Vì vậy: ẩn tab nhưng giữ panel, đặt lối vào trong khu “Từ đã lưu / Kho của tôi” ở 1.2, và giữ nguyên chức năng xuất bản sao lưu.

---

## 8. Menu 18 và dữ liệu khóa học

Hiện trạng đã kiểm tra trong mã:

- Tab và panel Menu 18 **được chèn lúc chạy** bởi `menu18-hsk-course.js` (dòng 127-130) vào `#main-tabs .menu-col-right` và `<main>`; không có trong HTML tĩnh nên khảo sát HTML chỉ thấy 17 tab.
- Nội dung là **giáo trình HSK 1–9 có dữ liệu thật**: 6 tệp `hsk1..6-course-lessons.json` (15 bài mỗi cấp) + `hsk7-9-course-lessons.json` (45 bài, 5.600 chỗ từ, 134 mã ngữ pháp).
- Đây **không còn** là “AI BOT / kho tri thức riêng” – khái niệm cũ đã bị thay thế trước đây; yêu cầu “loại bỏ Menu 18” trong tài liệu cũ gắn với khái niệm đã không còn tồn tại.

Khuyến nghị: **giữ nguyên Menu 18** ở Đợt 5 và không xóa bất kỳ tệp khóa học nào. Nếu chủ dự án vẫn muốn bỏ tab này, cần quyết định riêng: hoặc (a) chuyển toàn bộ giáo trình vào 1.3/1.2 dưới dạng “Bài học”, hoặc (b) giữ tab. Tôi không tự quyết định thay.

---

## 9. Thiết kế Giao diện tinh gọn 1.0 (định hướng cho Đợt 2)

- Màu chủ đạo giữ nguyên teal `#0F766E` / `#115E59` / `#ECFDF5`; chỉ dùng 1 màu nhấn phụ cho hành động chính; không đổi màu 17 menu còn lại ở đợt này.
- Thẻ từ: chữ Hán ≥28 px (mobile) / ≥34 px (desktop) `font-weight:800`; pinyin 15–16 px màu `#475569`; nghĩa tiếng Việt 15 px `#0F172A`; badge cấp HSK + từ loại trên một hàng gọn.
- Thứ bậc thị giác: Hán → Pinyin → Nghĩa → meta → 7 nút; nút “Phát âm” là nút chính duy nhất.
- Không dùng menu ba chấm, không cắt chức năng bằng `display:none` trên mobile.
- Breakpoints kiểm tra: 1920, 1366×768, 768, 390×844, và 320 px.
- Không để khoảng trắng vô ích: thẻ từ dùng `gap` 10–12 px, padding 12–14 px, không dùng chiều cao cố định.

---

## 10. Phiên bản và cache

- Tên hiển thị: **Giao diện tinh gọn 1.0** (badge nhỏ cạnh tên ứng dụng + `README` của nhánh + tài liệu).
- **Không đổi** chuỗi `V43.0` (vẫn là phiên bản ứng dụng; giao diện là lớp trình bày thử nghiệm).
- `sw.js`: đặt `CACHE_NAME` riêng cho nhánh, ví dụ `hoc-trung-app-shell-v43-0-tinh-gon-1-0-<ngày>`, để thiết bị đã cài đặt bản `main` không trộn cache với bản thử nghiệm; bump `?v=` của các tệp sửa.
- `build-info.json` do `deploy-pages.yml` sinh ra khi deploy Pages từ `main`; bản Vercel Preview **không** có tệp này. Cách xác minh Preview đúng commit: đọc chuỗi `CACHE_NAME` trong `sw.js` và badge “Giao diện tinh gọn 1.0” trên trang, đối chiếu với SHA của commit trên nhánh, và xác nhận tệp mới của đợt được phục vụ.

---

## 11. Kế hoạch file thay đổi theo từng đợt

| Đợt | Nội dung | Tệp dự kiến | Test thêm |
|---|---|---|---|
| 1 (này) | Khảo sát, bản đồ, kế hoạch | `docs/REDESIGN-TINH-GON-1.0-DOT-1-KHAO-SAT.md` | Không (chỉ tài liệu) |
| 2 | Thẻ từ 7 nút, bố cục responsive | `hsk-dictionary.js`, `index.html` (CSS `#panel-dict .hsk-word-actions`), `sw.js`, `qa-tests/menu1-2-word-card-actions.test.cjs` | 7 nút hiện đủ, không cuộn ngang, ≥44 px |
| 3 | Phát âm theo âm tiết, Luyện đọc (ASR), Viết cơ bản/nâng cao, Hỏi AI | `hsk-dictionary.js`, `index.html`, tệp mới `vocab-pronunciation.js` (nếu tách), `sw.js` | phát âm có nguồn tệp + fallback; luyện đọc ghi nhãn giới hạn; AI nhận đúng ngữ cảnh từ |
| 4 | Từ đã lưu + khu luyện tập (Menu 9 chuyển vào) | `index.html`, tệp mới `vocab-store.js`, `menu1-2-practice-*.js` (nếu tách), `sw.js` | lưu bền vững, chống trùng, xuất/nhập; 4 hoạt động chạy; `cn-combine-selected-v2` tương thích |
| 5 | Ẩn tab 5,6,7,8,9,10,13; sửa liên kết, nhãn Menu 17 | `index.html`, `menu18-hsk-course.js` (không đổi), `README.md`, `AGENTS.md` | không còn liên kết gãy; lối vào mới hoạt động; menu 13 vẫn xuất được bản sao lưu |
| 6 | Đồng bộ tên phiên bản, cache, tài liệu, kiểm thử toàn diện | `sw.js`, `README.md`, `docs/**`, `qa-tests/**` | toàn bộ test + kiểm thử tay 5 kích thước |

---

## 12. Kế hoạch kiểm thử

Chạy cục bộ (nhánh không được CI kích hoạt):

```bash
node --test qa-tests/*.test.cjs        # hiện 548 test
node --test tests/*.test.cjs           # test engine nét vẽ
git diff --check
```

Ngoài ra mỗi đợt phải kiểm tra tay bằng trình duyệt thật: tìm kiếm Hán/Pinyin/nghĩa, phát âm, luyện đọc (có micro), viết cơ bản/nâng cao, hỏi AI, thêm vào luyện tập, tạo câu, 3 chế độ phản xạ, lưu từ + tải lại trang, responsive 1920 / 1366×768 / 768 / 390×844 / 320.

Không xóa hay làm yếu test cũ. Nếu test cũ mâu thuẫn với yêu cầu mới, phải sửa test theo đúng hành vi sản phẩm và ghi rõ lý do trong commit.

---

## 13. Điểm cần chủ dự án quyết định

1. **Đánh số menu**: giữ nguyên số cũ (1,2,3,4,11,12,14,15,16,17,18 — có khoảng trống) hay đánh số lại liên tục? Đề xuất: ẩn trước, đánh số lại một lần duy nhất ở Đợt 6 kèm bảng đối chiếu.
2. **Menu 10 (`vocab-training`)**: giữ trong khu luyện tập như hoạt động “Luyện gõ từ” (đề xuất) hay bỏ hẳn và bỏ luôn nguồn nạp ở Menu 17?
3. **Menu 13 (`library`)**: đồng ý phương án ẩn tab nhưng mở lối vào “Kho tài liệu” trong 1.2 (đề xuất, an toàn dữ liệu) hay giữ nguyên tab?
4. **Menu 18**: giữ nguyên tab (đề xuất) hay chuyển thành một phần của Menu 1?
5. **Menu 5/6 (`vi-zh`, `zh-vi`)**: có cần giữ dưới dạng hoạt động phụ trong khu luyện tập không?
6. Có muốn thêm nhánh `redesign/bvt-simplification` vào workflow để CI tự chạy không?

---

## 14. Tiêu chí nghiệm thu của Đợt 1

- [x] Khảo sát đủ 18 menu, 14 panel tĩnh, 3 menu con của Menu 1.
- [x] Bảng đối chiếu 7 chức năng thẻ từ với mã tái dùng cụ thể.
- [x] Bảng bảo toàn dữ liệu (11 tệp JSON + audio + IndexedDB + 8 khóa LocalStorage).
- [x] Danh sách phụ thuộc cho từng menu sẽ ẩn, kèm cảnh báo dữ liệu người học (Menu 13).
- [x] Kết luận trung thực về công nghệ chấm phát âm.
- [x] Kế hoạch file thay đổi theo 6 đợt và kế hoạch kiểm thử.
- [x] Không sửa mã ứng dụng, không xóa menu, không chạm `main`.

---

# Đợt 2 — Bản triển khai (2027-01-03)

Phần này ghi lại đúng những gì đã làm trong mã nguồn, kèm bằng chứng kiểm thử. Những mục chưa xong được ghi rõ là chưa xong.

## 15. Menu hiển thị

Ẩn 7 tab (không đánh số lại, không xóa mã): 5 `vi-zh`, 6 `zh-vi`, 7 `write`, 8 `read`, 9 `combine`, 10 `vocab-training`, 13 `library`.
Danh mục còn lại: 1, 2, 3, 4, 11, 12, 14, 15, 16, 17, 18.

- Mỗi tab ẩn dùng thuộc tính `hidden` + `aria-hidden="true"`.
- `.app-shell` ép `display` cho mọi tab nên luật `[hidden]` thường bị đè; đã thêm luật riêng
  `html body .app-shell #main-tabs .tab[hidden]{display:none!important}`.
- Bốn panel chứa chức năng của tab ẩn (`panel-practice`, `panel-combine`, `panel-vocab-training`,
  `panel-library`) đều có nút `← Về Menu 1.2` (`[data-menu12-back]`).

## 16. Menu 1.2 — tìm kiếm và thẻ từ

- Ô tìm kiếm bật sẵn khi chưa chọn cấp; tra trên toàn bộ HSK 1–9 theo chữ Hán, Pinyin (có/không dấu) và nghĩa tiếng Việt.
- Chọn cấp thì giới hạn trong cấp đó. Kết quả in đúng cấp HSK của từng từ (dữ liệu CTI, không suy đoán).
- Thẻ từ có 7 nút theo thứ tự: Phát âm · Luyện đọc · Viết cơ bản · Viết nâng cao · Hỏi AI · Thêm vào so sánh · Thêm vào để nhớ.
- Nút "Hỏi AI" giữ nguyên vị trí cũ (con thứ 5) để không phá vỡ các test và thói quen dùng.

## 17. Hai vùng mới nằm trong Menu 1.2

- **So sánh Hán tự** (`hanzi-compare.js`): tối đa 8 mục, bộ thủ và số nét lấy từ `data/hanzi-structure-unihan.json`
  (Unihan), so khớp hình học nét vẽ có dung sai độ dài 15%. Từ nhiều chữ được tách thành từng chữ;
  phần chưa có dữ liệu ghi rõ "Chưa có dữ liệu", không bịa thành phần cấu tạo.
- **Từ để nhớ** (`vocab-stores.js`): lưu cục bộ (localStorage), tìm theo Hán/Pinyin/nghĩa, xuất và nhập tệp JSON.
- Hai danh sách dùng khóa lưu trữ riêng: `bvt-hanzi-compare-v1`, `bvt-saved-words-v1`.

## 18. Khu luyện tập trong Menu 1.2

9 hoạt động: So sánh Hán tự · Luyện viết · Luyện đọc · Phản xạ hỏi–đáp · Luyện gõ từ ·
Luyện dịch Việt → Trung · Luyện dịch Trung → Việt · Từ để nhớ · Kho tài liệu.
Hoạt động nào cần panel cũ thì mở panel đó; panel đó luôn có đường quay lại 1.2.

## 19. Phiên bản và cache

- Bản phát hành vẫn là **V43.0**; "Giao diện tinh gọn 1.0" chỉ là nhãn giao diện, không phải phiên bản phát hành.
- Cache Service Worker: `hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103c`.
- Tệp mới được khai báo trong `deploy-pages.yml` và trong danh sách precache của `sw.js`.

## 20. Bằng chứng kiểm thử (Đợt 2)

- `node --test qa-tests/*.test.cjs` → **576 test, 576 pass, 0 fail**.
- Bộ mới: `qa-tests/menu12-tinh-gon.test.cjs` (13), `qa-tests/vocab-stores.test.cjs` (15), `qa-tests/hanzi-compare.test.cjs` (7).
- Kiểm tra tay bằng trình duyệt thật (Chromium, server tĩnh cục bộ): danh mục còn đúng 11 tab;
  tìm "未" khi chưa chọn cấp trả 10 mục thuộc nhiều cấp; thẻ từ hiện đủ 7 nút;
  "Thêm vào so sánh" ghi đúng `bvt-hanzi-compare-v1` với từ `未来 / wèilái / 五级`.

## 21. Việc còn lại (chưa xong, ghi rõ)

- [ ] Chưa kiểm tra tay trên iPhone/tablet thật; mới kiểm tra bằng khung nhìn desktop và CSS responsive.
- [ ] Chưa có ảnh chụp đối chiếu trước/sau cho từng màn hình.
- [ ] Menu 18 giữ nguyên như cũ, chưa rà lại toàn bộ nội dung khóa học trong đợt này.
- [ ] Chưa chạy Lighthouse; mục tiêu hiệu năng chưa được đo.

## 22. Chỉnh giao diện theo yêu cầu chủ dự án (2027-01-03, bản b)

- Bỏ huy hiệu số **1.1 / 1.2 / 1.3** trên ba thẻ menu con của Menu 1; chỉ còn tên và dòng mô tả. Đã xóa cả CSS `.menu1-submenu-number` (không còn phần tử nào dùng) và tăng cỡ chữ tên từ 12 lên 13px vì có thêm chỗ.
- Nút thu âm đổi sang bố cục **icon ở trên, chữ ở dưới**, nhãn là "Thu âm": áp dụng cho nút trong cửa sổ Luyện đọc (`#hsk-read-record`) và nút trong khu luyện đọc của panel (`#mic-btn`).
- Trạng thái nhãn do một hàm duy nhất `setMicLabel(btn, state)` quyết định qua bảng `MIC_VIEWS`:
  `idle` → 🎙️ Thu âm · `recording` → ⏹️ Dừng thu · `opening` → 🎙️ Đang mở micro · `busy` → ⏳ Đang xử lý.
  Trước đây mã ghi thẳng `textContent` ở 8 chỗ; nay không còn chỗ nào, nên nhãn không thể bị xóa mất hai lớp icon/chữ.
- Cache Service Worker: `hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103c`.
- Kiểm thử: **579 test, 579 pass, 0 fail**; thêm 3 test hồi quy (không còn huy hiệu số, hai nút thu âm có icon trên chữ dưới, nhãn chỉ đổi qua `setMicLabel`).

## 23. Thanh điệu cho Menu 1.3 và trạng thái mở đầu của Menu 1.2 (2027-01-03, bản c)

- **Menu 1.3 (Ngữ pháp) có thêm 5 nút thanh điệu** ngay dưới ô tìm kiếm, dùng lại đúng lớp `hsk-tone-picker` / `hsk-tone-buttons` của Menu 1.2 nên kích thước, màu (Thanh 1 xanh dương, Thanh 2 xanh lá, Thanh 3 cam, Thanh 4 đỏ, Khinh thanh xám) và thứ tự giống hệt, không có CSS màu mới.
- Cách lọc: mỗi mục ngữ pháp được xét theo **âm tiết đầu** của `grammarPinyin`. Bảng phân bố hiện tại: Thanh 1 = 81, Thanh 2 = 119, Thanh 3 = 122, Thanh 4 = 221, Khinh thanh = 50 (tổng 593). Bấm lại cùng một thanh để bỏ lọc; nút "Xóa lựa chọn" cũng xóa thanh điệu.
- **Lỗi mở web thấy Menu 1.2 trống:** `hsk-dictionary.js` khởi tạo `showAllLevels = false` và chỉ tải 11.000 từ khi người dùng gõ phím, nên lần đầu mở app khung từ vựng rỗng ("0 mục", "Trang 0/0") trong khi Menu 1.3 lại liệt kê sẵn 593 mục — hai menu lệch nhau. Nay Menu 1.2 mở ra là thấy toàn bộ HSK 1–9: `showAllLevels = true`, ô "Tất cả" ở trạng thái đã chọn, và danh sách được tải ngay khi panel hiển thị. Dòng gợi ý cũ chỉ còn dùng cho trường hợp panel nằm trong menu con đang ẩn.
- Cache và phiên bản tệp: `hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103c`, `hsk-dictionary.js?v=hsk-v12-tinh-gon-1-0-20270103c`, `hsk-grammar-browser.js?v=hsk-grammar-593-20270103c`, `hsk-grammar-browser.css?v=hsk-grammar-3.0-20270103c`.
- Kiểm thử: **582 test, 582 pass, 0 fail**; thêm 3 test hồi quy (bộ nút thanh điệu của Menu 1.3 trùng Menu 1.2; lọc thanh điệu ngữ pháp ra đúng 81/119/122/221/50 mục; Menu 1.2 mở ra là có danh sách đầy đủ).
