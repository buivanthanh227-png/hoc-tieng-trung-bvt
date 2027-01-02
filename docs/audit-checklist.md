# Checklist kiểm toán Học Tiếng Trung BVT — baseline V42.10.24

> **Ghi chú lịch sử (2027-01-02):** đây là bản kiểm toán baseline ngày 2026-12-10, giữ nguyên để tra cứu. Menu 18 khi đó là AI Bot; sản phẩm này đã bị thay bằng **GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)** và toàn bộ mã AI Bot đã bị xóa ngày 2027-01-02. Mục 2 và mục 3 dưới đây chỉ còn giá trị lịch sử, không mô tả hành vi hiện tại. Xem `docs/PROJECT_CONTEXT_MENU18.md`.

- Repository: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- Nhánh: `main`
- Commit đầu vào: `04b7c908e0e5f7aa02e4c6bf5215b21b88f5372b`
- Ngày kiểm tra: 2026-12-10
- Phạm vi: đọc mã nguồn, dữ liệu, test tự động và trạng thái GitHub Actions. Không có trình duyệt tương tác/thiết bị thật trong môi trường kiểm tra này.
- Quy ước: `[x]` chỉ đánh dấu khi mục đã được xử lý và có bằng chứng kiểm tra phù hợp. `Chỉ đọc code` không đồng nghĩa đã test runtime.

## 1. Logic 18 menu

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| M01 | Menu 1 – Từ điển/HSK | `index.html`, `hsk-dictionary.js`, `data/*.json` | Menu 1.1 (CVDICT) đã ẩn từ 2027-01-03; mọi menu đọc 11.000 mục HSK 3.0 và trình duyệt HSK 3.0 tải lười; dữ liệu HSK khai báo 11.000 mục. Chưa thao tác tra cứu trên browser. | P2 | Chạy tra Hán tự/Pinyin/nghĩa, lọc thanh điệu/số chữ, offline và trạng thái lỗi. | Chỉ đọc code |
| M02 | Menu 2 – Nhận diện chữ Hán bằng ảnh | `index.html`, OCR runtime/worker | Có luồng chọn ảnh, OCR và xử lý kết quả; chưa kiểm tra camera/ảnh thật, lỗi mạng hoặc quyền truy cập. | P2 | Test ảnh rõ/mờ, ảnh không có chữ, mất mạng, quyền camera và lưu kết quả. | Chỉ đọc code |
| M03 | Menu 3 – Dịch nhanh Việt ⇄ Trung | `index.html`, `menu3-pinyin-fix-v42.10.24.js` | Có runtime riêng được nạp qua Service Worker; CI mapping validation gần nhất thành công. Chưa test nhập liệu trên browser. | P2 | Test câu Việt, Hán tự, Pinyin, nhiều kết quả, sao chép và phát âm. | Chỉ đọc code |
| M04 | Menu 4 – Dịch bằng giọng nói | `index.html`, ASR runtime | Có vùng chức năng dịch bằng giọng nói; chưa xác minh microphone và nhận diện trên từng trình duyệt. | P2 | Test quyền mic, im lặng, tiếng ồn, tiếng Việt/Trung và mất mạng. | Chỉ đọc code |
| M05 | Menu 5 – Luyện viết Việt → Trung | `index.html`, `panel-practice` | Dùng panel luyện tập chung; có bộ chọn nguồn từ vựng và chế độ luyện. Chưa chạy một lượt chấm điểm. | P2 | Test dữ liệu hợp lệ/không hợp lệ, chấm điểm, reset và lưu tiến độ. | Chỉ đọc code |
| M06 | Menu 6 – Luyện viết Trung → Việt | `index.html`, `panel-practice` | Dùng panel luyện tập chung, chuyển chế độ theo menu; chưa xác minh logic chấm điểm thực tế. | P2 | Test câu Hán, nghĩa, câu trả lời sai/đúng và thống kê. | Chỉ đọc code |
| M07 | Menu 7 – Luyện viết Hán tự | `index.html`, Hanzi Writer | Có thư viện Hanzi Writer CDN và các điều khiển luyện nét; chưa kiểm tra tải thư viện hoặc vẽ bằng ngón tay. | P1 | Test replay, xóa nét, chữ mờ, chữ thiếu dữ liệu nét, touch và lưu điểm. | Chỉ đọc code |
| M08 | Menu 8 – Luyện đọc chữ Hán | `index.html`, `panel-practice`, các phần tử `read-*` | Có chức năng tìm từ/câu, hiển thị Hán tự/Pinyin/nghĩa, nút phát âm và vùng ASR. Không có panel HTML độc lập tên `panel-read`; menu 8 là một chế độ của panel luyện tập chung, không phải chức năng bị thiếu. | P2 | Test tìm từ, phát âm, nhận diện giọng nói và chuyển qua lại menu 5–8. | Chỉ đọc code |
| M09 | Menu 9 – Ghép câu phản xạ | `index.html`, bộ ghép câu và `make-sentences` | Có bộ mẫu ngữ pháp/kết hợp từ có kiểm soát; có trạng thái tải, tạo câu và kết quả rỗng. Chưa chạy kiểm tra ngữ nghĩa thực tế. | P2 | Test từ hợp lệ/không hợp lệ, cấp HSK, câu sai ngữ pháp và reset. | Chỉ đọc code |
| M10 | Menu 10 – Luyện tập từ vựng | `index.html`, `vocab-training-*` | Có nguồn từ vựng, chế độ luyện, trạng thái và lưu phiên; chưa thao tác thực tế. | P2 | Test bộ từ, thời gian, đáp án, dừng lượt và khôi phục tiến độ. | Chỉ đọc code |
| M11 | Menu 11 – Luyện số | `index.html`, `number-practice-frame`, `loadEmbeddedNumberPractice()` | Iframe khởi tạo bằng `about:blank` rồi được nạp HTML nhúng qua `srcdoc` khi mở menu. Đây là placeholder lazy-load có test hồi quy, không phải liên kết ngoài bị hỏng. | P2 | Test mở lần đầu, chuyển menu qua lại, offline và các dạng số. | Chỉ đọc code |
| M12 | Menu 12 – 214 bộ thủ | `index.html`, Hanzi Writer, `radical-bishun-link` | Có danh sách 214 bộ thủ, khu vực thứ tự nét và liên kết Bishun.net làm fallback. Chưa chạy animation. | P2 | Test bộ thủ thường/hiếm, fallback, replay và điều hướng. | Chỉ đọc code |
| M13 | Menu 13 – Tài liệu cá nhân | `index.html`, library runtime | Có khu vực quản lý tài liệu; chưa kiểm tra IndexedDB, import/export hoặc bảo toàn dữ liệu trên browser. | P1 | Test thêm/sửa/xóa/tải lại, dữ liệu lớn, lỗi quota và migration. Không xóa dữ liệu hiện có. | Chỉ đọc code |
| M14 | Menu 14 – Dịch hình ảnh đa ngôn ngữ | `index.html`, multilingual image runtime | Có menu riêng và luồng dịch hình ảnh đa ngôn ngữ; khác với OCR chữ Hán ở Menu 2. Chưa test camera/OCR thật. | P2 | Giữ riêng; test nhiều ngôn ngữ, ảnh không hợp lệ và lỗi dịch vụ. | Chỉ đọc code |
| M15 | Menu 15 – Dịch giọng nói đa ngôn ngữ | `index.html`, multilingual voice runtime | Có menu riêng, phạm vi đa ngôn ngữ; khác với dịch giọng nói Việt/Trung ở Menu 4. Chưa test microphone. | P2 | Giữ riêng; test nhận diện nhiều ngôn ngữ, quyền mic và lỗi mạng. | Chỉ đọc code |
| M16 | Menu 16 – Luyện nghe Pinyin | `index.html`, bảng `CELLS`, `fileName()`, `playSyllable()` | Bảng có 393 âm tiết duy nhất; 1.572 đường dẫn âm tiết × 4 thanh đều có file tương ứng trong repo. Tổng 1.707 MP3 gồm cả tài nguyên bổ sung. Chưa phát/nghe trên thiết bị. | P1 | Test âm thanh thực tế, 16.1–16.3, đáp án quiz, fallback mạng và thiết bị không có audio. | Chỉ đọc code |
| M17 | Menu 17 – Thử thách nhớ mặt chữ | `index.html`, `hm-*` | Có nguồn từ Menu 2/9/10/từ điển, cài đặt thử thách và bộ từ. Chưa chạy lượt chơi. | P2 | Test nguồn rỗng, số từ/thời gian ngoài giới hạn, chấm điểm và reset. | Chỉ đọc code |
| M18 | Menu 18 – AI Bot | HTML nhúng Base64 trong `index.html`, `sendMenu18ChatMessage()`, `bvt-ai-chat-worker.js` | Đã chuyển khóa busy lên trước await đầu tiên, thêm timeout 50 giây và thông báo tiếng Việt. | P1 | Đã có regression tests; còn cần browser test Worker, bàn phím và cuộn trên thiết bị thật. | Đã sửa (CI) |

## 2. Menu 18 – AI Bot (đã gỡ bỏ 2027-01-02, chỉ còn giá trị lịch sử)

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| AI01 | Chống gửi trùng | HTML nhúng, `sendMenu18ChatMessage()` | Khóa `chatBusy` được bật đồng bộ sau validate, trước lần await đầu tiên; finally luôn mở khóa. | P1 | Regression test xác nhận thứ tự khóa; cần test click nhanh trên browser. | Đã sửa (CI) |
| AI02 | Timeout | HTML nhúng, `fetch(CHAT_WORKER_ENDPOINT)` | Thêm AbortController và timeout 50 giây; AbortError được đổi thành thông báo tiếng Việt, timer được dọn trong finally. | P1 | Regression test xác nhận signal/timeout; chưa thử Worker treo thực tế. | Đã sửa (CI) |
| AI03 | Font ô nhập iPhone | CSS Menu 18, `#chat .chat-compose textarea` | Đã đổi từ 14px lên 16px ở breakpoint nhỏ. | P1 | Có regression test CSS; cần xác nhận Safari iOS thật. | Đã sửa (CI) |
| AI04 | Endpoint | `CHAT_WORKER_ENDPOINT`, `bvt-ai-chat-widget.js` | Cùng trỏ `https://bvt-ai-tutor.buivanthanh227.workers.dev`. | P2 | Giữ endpoint; kiểm tra POST thật khi có môi trường browser/Worker. | Chỉ đọc code |
| AI05 | HTTP errors | Worker `fetch()`, widget `postToWorker()` | Worker chuyển lỗi Gemini thành thông báo tiếng Việt; widget parse JSON và chỉ hiển thị `error.message`, không in nguyên body JSON. Chưa thử 400/429/500 thực tế. | P2 | Kiểm thử mock 400/429/500, CORS, timeout và body không phải JSON. | Chỉ đọc code |
| AI06 | Lịch sử | Supabase `menu18_conversations`, `menu18_messages` | Menu 18 lưu trên Supabase theo user; widget nổi riêng lưu localStorage. Có tạo/mở/đổi tên/xóa hội thoại. Chưa xác minh bằng tài khoản thật. | P2 | Test reload, đổi thiết bị, RLS, xóa một/toàn bộ và lỗi lưu. | Chỉ đọc code |
| AI07 | Cuộn tin nhắn | `renderChatMessages()` | Có đặt `chatbox.scrollTop=chatbox.scrollHeight` sau render. Chưa kiểm tra khi bàn phím iOS mở. | P2 | Kiểm tra iPhone Safari; bảo đảm input không bị bàn phím che. | Chỉ đọc code |
| AI08 | Nội dung trả lời | Worker system instruction và `MAX_OUTPUT_TOKENS` | Có chỉ dẫn đầu ra tiếng Trung kèm Hán tự/Pinyin/nghĩa; giới hạn đầu ra 900 tokens. Không thấy xử lý riêng `finishReason=MAX_TOKENS`, nên câu trả lời dài có nguy cơ bị cắt. | P2 | Kiểm tra câu trả lời dài; cân nhắc thông báo/tiếp tục có kiểm soát nếu bị cắt. | Chỉ đọc code |
| AI09 | Secret | Worker `env.GEMINI_API_KEY`, `wrangler.toml` | Không tìm thấy API key thật trong frontend/repo qua rà soát chuỗi phổ biến. Worker chỉ đọc secret từ env; test có chuỗi giả lập TEST-ONLY. | P0 | Không thay đổi secret; tiếp tục giữ key ở Cloudflare Secret. | Đã rà soát code |

## 3. Ngữ pháp Menu 18 AI Bot (đã gỡ bỏ 2027-01-02, chỉ còn giá trị lịch sử)

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| GR01 | Danh sách ngữ pháp Menu 18 | HTML nhúng và module Menu 18 | Không tìm thấy catalog/mục lục ngữ pháp riêng trong Menu 18. | P2 | Ghi nhận chưa có; không tự tạo tính năng mới. | Đã rà soát code |
| GR02 | Bộ ghép câu Menu 9 | `index.html`, conservative grammar engine | Có bộ mẫu câu/ghép từ trong Menu 9; không đồng nghĩa có thư viện ngữ pháp Menu 18 theo HSK. | P2 | Không chuyển hoặc gộp sang Menu 18 khi chưa có yêu cầu. | Chỉ đọc code |

## 4. Bố cục, điều hướng và liên kết

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| LAY01 | Tên Menu 3 trong điều hướng | `#main-tabs`, bản điều hướng desktop/mobile, `#panel-translate3` | Cụm từ xuất hiện trong bản điều hướng desktop và mobile của cùng Menu 3 (hai bản theo breakpoint), tiêu đề panel và tiền tố tên Menu 4. Không có bằng chứng hai panel dịch nhanh cùng hiển thị song song. | P2 | Không gộp/xóa; Menu 4 có hậu tố “BẰNG GIỌNG NÓI” nên vẫn phân biệt được. | Đã rà soát code |
| LAY02 | Menu 2 và 14 | `panel-ocr`, `panel-multilingual-image` | Một bên nhận diện chữ Hán, bên kia dịch ảnh đa ngôn ngữ; phạm vi khác nhau. | P2 | Giữ riêng, không gộp. | Đã rà soát code |
| LAY03 | Menu 4 và 15 | `panel-voice-translate`, `panel-multilingual-voice` | Một bên dịch Việt/Trung bằng giọng nói, bên kia đa ngôn ngữ. | P2 | Giữ riêng, không gộp. | Đã rà soát code |
| LAY04 | Link Menu 11 | `number-practice-frame` | `about:blank` là iframe placeholder, nội dung được lazy-load bằng `srcdoc`; test hồi quy xác nhận. | P2 | Không đổi thành URL giả; kiểm tra nạp nội dung trên browser. | Đã rà soát code |
| LAY05 | Noscript | `index.html` | Có đúng một thông báo noscript; nội dung hướng dẫn mở bằng Safari/Chrome HTTPS. | P2 | Kiểm tra hiển thị khi tắt JavaScript. | Chỉ đọc code |
| LAY06 | Tên/thứ tự menu | `#main-tabs`, các `data-tab` | Có 18 nút menu; Menu 5–8 dùng chung panel luyện tập, các menu còn lại có panel/module tương ứng. | P2 | So sánh menu, tiêu đề và chức năng trên UI thật. | Chỉ đọc code |
| LAY07 | Phiên bản | `index.html`, `manifest.webmanifest`, `README.md`, `sw.js` | Tiêu đề/share meta/footer/manifest/README cùng ghi V42.10.24. Icon v41 là định danh tài sản theo README, không phải version. | P2 | Khi phát hành bản mới, đồng bộ title, footer, meta, manifest, README và cache SW; không đổi tên icon. | Đạt theo đọc code |

## 5. Màu sắc và khả năng tiếp cận

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| COL01 | Theme color | `index.html`, `manifest.webmanifest` | Cả hai cùng dùng `#b91c1c`; các menu có màu nhấn riêng theo chức năng. | P2 | Giữ theme toàn ứng dụng; kiểm tra contrast riêng từng trạng thái/menu. | Đạt theo đọc code |
| COL02 | WCAG AA | CSS toàn trang và HTML nhúng Menu 18 | Chưa có phép đo contrast tự động đầy đủ cho tất cả cặp màu/trạng thái. | P1 | Chạy axe/contrast scan trên browser ở cả trạng thái thường/đúng/sai. | Chưa test |
| COL03 | Đúng/sai | CSS trạng thái luyện tập | Có class correct/wrong và một số trạng thái kèm nội dung; chưa xác minh mọi bài đều có biểu tượng/chữ ngoài màu. | P2 | Audit từng bài; thêm nhãn/icon khi cần. | Chưa test |
| COL04 | Dark mode | CSS toàn trang | Không tìm thấy media query `prefers-color-scheme: dark` hoặc theme tối riêng. | P2 | Ghi nhận hiện chưa có dark mode; không tự thêm chế độ mới. | Đã rà soát code |

## 6. Từ vựng và dữ liệu

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| DAT01 | Số lượng HSK | `data/hsk-3.0-cti-2026-12-05.json`, `hsk-dictionary.js` | Tổng 11.000; HSK 1=300, HSK 3=500, HSK 6=1.800; khớp dữ liệu và nhãn UI. | P2 | Giữ; kiểm tra bộ lọc trong browser. | Đạt theo dữ liệu |
| DAT02 | Mẫu HSK | Dataset HSK | Đã lấy 30 mục mỗi cấp HSK 1/3/6 bằng chọn mẫu giả ngẫu nhiên có seed để tái lập. Hán tự và Pinyin nhìn chung hợp lý; âm nhẹ có thể không có dấu thanh, đây là quy ước. | P2 | Kiểm tra ngữ nghĩa từng mẫu với nguồn từ điển/giáo trình khi có nghi vấn. | Đạt sơ bộ theo mẫu |
| DAT03 | Khớp nghĩa HSK–CVDICT | `findExactGloss()`, dataset | Bộ test xác nhận 10.727/11.000 bản ghi khớp chính xác Hán tự+Pinyin; 12 không có headword, 261 không khớp cách đọc chính xác. Không tự gán nghĩa cho cách đọc khác. | P2 | Giữ kiểm tra nghiêm ngặt; bổ sung ánh xạ chỉ khi có nguồn xác minh. | Đạt theo test dữ liệu |
| DAT04 | Mẫu từ điển | `data/cvdict-vi-2024-tones-122523.json` | Đã lấy 30 mục mẫu; cấu trúc giản thể/phồn thể/Pinyin/nghĩa tiếng Việt có mặt, không thấy lỗi định dạng rõ ràng trong mẫu. | P2 | Kiểm tra ngữ nghĩa chuyên sâu khi người học báo từ cụ thể. | Đạt sơ bộ theo mẫu |
| DAT05 | Lọc thanh điệu/số chữ | `index.html`, bộ lọc practice | Có điều khiển lọc; chưa thao tác trên browser để xác minh kết quả sau lọc. | P2 | Test từng lựa chọn và trạng thái danh sách rỗng. | Chưa test |

## 7. Phát âm và luyện viết

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| AUD01 | Audio Menu 16 | `CELLS`, `fileName()`, `audio/pinyin/` | Đã đối chiếu 393 âm tiết duy nhất × 4 thanh; không thiếu file theo tên trong cây repo. | P1 | Cần HTTP/browser test để loại trừ 404 khi Pages publish và nghe kiểm tra chất lượng. | Đạt theo cây file |
| AUD02 | Chọn giọng zh-CN | speech helper trong `index.html` | Chưa xác minh danh sách voice trên iOS/Android/Windows/macOS. | P1 | Test từng OS thật; báo rõ khi không có voice zh-CN. | Chưa test |
| AUD03 | Quiz 16.2/16.3 | logic quiz Menu 16 | Có logic phát âm và lựa chọn đáp án; chưa xác minh bằng nghe/đối chiếu âm thật. | P1 | Chạy đủ câu hỏi, replay và so sánh đáp án với âm phát. | Chưa test |
| WR01 | Hanzi Writer | CDN script, `stroke-stage`, Bishun links | CDN script được khai báo; link Bishun.net có trong UI bộ thủ. | P1 | Test CDN lỗi, chữ không có dữ liệu nét và fallback. | Chỉ đọc code |
| WR02 | Touch drawing | CSS `touch-action` | Có một số vùng vẽ dùng `touch-action:none`; chưa chứng minh mọi canvas vẽ đều được áp dụng. | P1 | Test ngón tay trên iPhone/Android. | Chưa test |
| WR03 | Nút và điểm luyện viết | Menu 5–7 | Có nút replay và điều khiển liên quan; chưa test thao tác hoặc lưu thống kê. | P1 | Test replay, clear, opacity, score, reload và storage. | Chưa test |

## 8. Responsive và kỹ thuật

| ID | Khu vực | Vị trí (file/hàm) | Hiện tượng / kết quả đọc code | Mức độ | Cách sửa / kiểm tra tiếp | Trạng thái |
|---|---|---|---|---|---|---|
| RSP01 | Ô nhập văn bản trên mobile | `index.html`, style `bvt-mobile-text-input-16px` và CSS Menu 18 | Các input/select/textarea trên màn hình ≤700px được đặt tối thiểu 16px; riêng ô chat Menu 18 cũng đã sửa 14→16px. | P1 | Regression test CSS đã qua; chưa xác nhận bố cục trên iPhone/Android thật. | Đã sửa (CI) |
| RSP02 | Nút icon | `.iconbtn`, `.write-target-action`, các nút compact | Có một số rule đặt nút 28–38px; dưới mục tiêu chạm 44px. | P1 | Điều chỉnh theo nhóm, tránh gây tràn layout; cần browser test. | Chưa sửa |
| RSP03 | Các viewport 360×800, 390×844, 412×915 | CSS responsive toàn trang | Chưa chạy browser viewport. | P1 | Test portrait/landscape và cuộn ngang. | Chưa test |
| RSP04 | Tablet/desktop 768×1024, 1024×1366, 1280×800, 1920×1080 | CSS responsive toàn trang | Chưa chạy browser viewport. | P2 | Test đủ khung và xác nhận không tràn ngang. | Chưa test |
| RSP05 | Menu ☰, safe area, keyboard | `#menu-toggle`, Menu 18 chat | Có safe-area inset ở một số thành phần; chưa test mở/đóng menu và bàn phím iPhone. | P1 | Test Safari iOS portrait/landscape. | Chưa test |
| TECH01 | GitHub Actions | `.github/workflows/deploy-pages.yml` | Lần build/deploy gần nhất tại commit đầu vào thành công; workflow chạy `node --test qa-tests/*.test.cjs`, các Python checks và đóng gói Pages. | P2 | Chạy lại sau mỗi commit sửa. | Đạt tại baseline |
| TECH02 | Service Worker | `sw.js` | Có cache namespace theo phiên bản, `skipWaiting()`, `clients.claim()`; dữ liệu lớn được cache runtime/lazy. | P2 | Kiểm tra browser update và offline sau deploy mới. | Chỉ đọc code + CI |
| TECH03 | Console/404 | Browser DevTools/Network | Không có phiên browser tương tác để thu console hoặc network log. | P1 | Chạy console/network audit trên live sau deploy. | Chưa test |
| TECH04 | Loading/error/offline | Các module tải dữ liệu và Worker | Một số loader có catch và thông báo lỗi; chưa mô phỏng mất mạng trên từng menu. | P1 | Test offline, timeout, HTTP errors và retry. | Chưa test |
| TECH05 | Secret | Frontend, Worker, `wrangler.toml` | Không phát hiện secret thật qua rà soát mẫu key phổ biến; Worker dùng `env.GEMINI_API_KEY`. | P0 | Không sửa/xoay vòng key; duy trì secret server-side. | Đạt theo đọc code |

## 9. Ma trận thiết bị – trạng thái kiểm tra

| Khu vực | iPhone Safari | Android Chrome | Windows | macOS | Tablet | Ghi chú |
|---|---|---|---|---|---|---|
| Logic menu 1–18 | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Đã đọc code; CI regression baseline thành công |
| Menu 18 AI | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Đã phát hiện race và thiếu timeout bằng đọc code |
| Từ vựng HSK/dictionary | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Đã kiểm tra dữ liệu và mẫu bằng script |
| Audio/Pinyin | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Đã đối chiếu tên file trong repo, chưa nghe |
| Hanzi Writer | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Chỉ đọc code |
| Responsive/layout | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Chỉ đọc CSS; không có browser tương tác |
| Console/Network | Chưa test | Chưa test | Chưa test | Chưa test | Chưa test | Trang live không truy cập được qua công cụ web trong phiên này |

## 10. Bằng chứng và giới hạn

- Commit baseline được xác minh đúng với `main`: `04b7c908e0e5f7aa02e4c6bf5215b21b88f5372b`.
- GitHub Actions baseline thành công. Sau các sửa đổi, **Repository regression tests** và **Build and deploy Học Tiếng Trung** đều hoàn tất thành công tại commit `f6ec7c360769a2ab8092442e3dd9d9cf2b045b99`; bước xác minh Production của workflow Pages cũng thành công.
- Workflow Pages chạy bộ test Node.js và các kiểm tra Python trong quá trình build; đây là kiểm tra CI, không phải kiểm tra browser thật. Không có kiểm thử thiết bị/browser thật trong phiên này.
- Dataset HSK: 11.000 bản ghi, tổng cấp và số lượng từng cấp khớp; đã lấy mẫu 30 mục/cấp HSK 1, 3, 6.
- Dataset CVDICT: 122.523 hàng; đã lấy 30 mục mẫu.
- Audio: 1.707 MP3 trong repo; tất cả 393 âm tiết trong bảng có đủ đường dẫn 4 thanh theo quy tắc đặt tên.
- Không thể xác minh live, console, network 404, âm thanh thực tế hoặc thao tác trên các viewport/thiết bị vì phiên này không có trình duyệt tương tác được cấp quyền. Không đánh dấu những mục đó là đã test.
- Đã commit code: `f1983607bb0770da8a55658d5c85fcb20b88317f` (Menu 18) và `d4858eb055230d303a89e1192087c24c4112abe5` (font input mobile); commit `f6ec7c360769a2ab8092442e3dd9d9cf2b045b99` sửa matcher regression test để toàn bộ suite xanh.
- Version vẫn là V42.10.24; chưa tăng version vì audit thiết bị, browser, WCAG, audio và live interaction chưa hoàn tất.
- Không thay đổi dữ liệu người học, localStorage, IndexedDB, Supabase schema, Worker Secret hoặc ghi công dữ liệu trong audit này.
