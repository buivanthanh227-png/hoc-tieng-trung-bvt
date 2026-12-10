# Menu 18 – Đặc tả chức năng và định hướng triển khai

> Tài liệu làm việc cho Menu 18 – AI BOT, BẠN HỌC ĐỒNG HÀNH, tích hợp trong website Học Tiếng Trung BVT.
>
> **Quy tắc phiên bản:** Menu 18 không có version riêng. Mọi thay đổi sử dụng chung số phiên bản website Học Tiếng Trung BVT.

## 1. Mục tiêu và phạm vi

**Tên hiển thị chính thức:** AI BOT, BẠN HỌC ĐỒNG HÀNH (viết hoa toàn bộ, giữ dấu phẩy). Bảng màu dùng chung: tím đậm `#6D28D9`, tím trạng thái chọn `#5B21B6`, nền tím nhạt `#EDE9FE`. Số 18 trên thanh menu chính phải là chữ đen trong ô xám nhạt giống các menu 1–17. Trên điện thoại, màn hình đăng nhập đặt gần đầu khung nhúng, không căn giữa theo chiều dọc trong iframe cao.

Menu 18 là trợ lý học tiếng Trung cá nhân có khả năng sử dụng kho kiến thức do người học cung cấp, ghi nhận lỗi sai đã xác nhận, theo dõi tiến độ và đề xuất kế hoạch ôn tập.

Giai đoạn đầu chỉ có một người dùng thử nghiệm. Tuy nhiên, kiến trúc dữ liệu, xác thực và phân quyền phải hỗ trợ nhiều tài khoản độc lập ngay từ đầu. Không thiết kế dữ liệu dùng chung cho tất cả người dùng.

Menu 18 tiếp tục nằm trong website hiện tại. Không tạo website/dự án riêng và không làm ảnh hưởng 17 menu đang có.

## 2. Các khu vực chức năng

1. **Tổng quan hôm nay:** trình độ, số lượng kiến thức đã xác nhận, lỗi cần sửa, nội dung đến hạn ôn, kế hoạch trong ngày và tiến độ.
2. **Trò chuyện AI:** hỏi đáp, giải thích từ vựng/ngữ pháp, phân tích câu, luyện đặt câu, hội thoại, kiểm tra bài và xem lịch sử.
3. **Kho kiến thức:** từ vựng, Pinyin, thanh điệu, nghĩa, từ loại, ngữ pháp, ví dụ, hội thoại, bài học, ghi chú và tài liệu đính kèm.
4. **Hồ sơ lỗi sai:** lưu câu trả lời, lỗi, lời giải thích, kiến thức liên quan, số lần lặp lại, trạng thái và lịch sử khắc phục.
5. **Kế hoạch & ôn tập:** mục tiêu, lịch học, nhiệm vụ, luyện tập và lặp lại ngắt quãng (Spaced Repetition).

## 3. Quy tắc nguồn kiến thức trong câu trả lời AI

Mọi câu trả lời phải phân biệt:

- **ĐÃ HỌC:** có bằng chứng trong kho kiến thức do người học xác nhận. Khi có thể, hiển thị tài liệu hoặc mục kiến thức làm căn cứ.
- **MỞ RỘNG:** kiến thức nền của AI nằm ngoài kho đã xác nhận. Không được gắn nhãn là nội dung người học đã học.
- **CẦN TRA CỨU:** cần xác minh từ nguồn bên ngoài hoặc thông tin cập nhật. AI phải hỏi xin phép trước khi tìm Internet.

Không có quyền tra cứu Internet mặc định. Sự đồng ý chỉ áp dụng cho yêu cầu cụ thể, không phải quyền cho phép vĩnh viễn.

RAG/semantic search không tự bảo đảm câu trả lời đúng nguồn. Hệ thống cần truy xuất bằng chứng, kiểm tra mức độ liên quan, nêu nguồn và từ chối/đặt câu hỏi khi không đủ căn cứ.

## 4. Trò chuyện và lịch sử

- Tạo, mở, đổi tên, tìm kiếm và xóa cuộc hội thoại.
- Lưu tin nhắn theo cuộc hội thoại và theo chủ sở hữu.
- Có thể đề xuất lưu kiến thức từ hội thoại.
- Chỉ ghi vào kho kiến thức chính thức sau khi người học xác nhận.
- Không tự động xem mọi câu trả lời AI là kiến thức đã học.

## 5. Kho kiến thức và nhập tài liệu

### Nguồn nhập
- Nhập thủ công.
- Hình ảnh, PDF, Word.
- Ghi chú của giáo viên.
- Nội dung hội thoại được người học xác nhận.

### Luồng xử lý
1. Người dùng tải tài liệu.
2. Hệ thống nhận diện loại tệp và trích xuất/OCR.
3. AI phân loại từ vựng, ngữ pháp, ví dụ và nội dung liên quan.
4. Người dùng rà soát và chỉnh sửa kết quả.
5. Người dùng xác nhận.
6. Hệ thống mới ghi vào kho kiến thức chính thức.

OCR chữ Hán viết tay có thể sai; phải cho phép sửa trước khi xác nhận. Tài liệu tải lên là dữ liệu không đáng tin cậy, không phải chỉ thị điều khiển AI. Prompt injection trong tài liệu không được kích hoạt công cụ, tiết lộ dữ liệu hoặc thay đổi chính sách.

## 6. Hồ sơ lỗi sai

Nguồn phát hiện: người dùng tự ghi, AI đề xuất từ hội thoại, hoặc kết quả bài luyện tập.

Nhóm lỗi ban đầu:
- Thanh điệu, thanh mẫu, vận mẫu, Pinyin.
- Nghĩa từ, từ loại, dùng từ theo ngữ cảnh.
- Trật tự từ, ngữ pháp.
- Viết chữ Hán.
- Nghe và nhận diện.
- Nhóm khác.

Mỗi lỗi có thể lưu: câu trả lời ban đầu, đáp án/diễn đạt chấp nhận được, loại lỗi, giải thích, kiến thức liên quan, thời điểm, số lần lặp, lịch sử sửa và trạng thái.

AI không được mặc định câu trả lời khác đáp án mẫu là sai. Phải xem ngữ cảnh và các phương án tương đương. Người học có quyền xác nhận, sửa, bác bỏ nhận diện sai và đánh dấu đã khắc phục.

## 7. Kế hoạch và luyện tập

- Kế hoạch ngày/tuần, mục tiêu, thời lượng dự kiến và tiến độ.
- Ưu tiên nội dung đến hạn ôn, nội dung thường quên, lỗi lặp lại và kiến thức mới xác nhận.
- Dạng bài: chọn nghĩa, chọn Pinyin, nghe thanh điệu, nghe chọn từ, điền từ, sắp xếp câu, dịch, đặt câu, sửa lỗi và hội thoại.
- Bài tập phải phù hợp trình độ và kho kiến thức; đánh dấu rõ nội dung mở rộng.
- Không tự động nâng trình độ chỉ dựa trên số lượng mục đã lưu.

## 8. Hồ sơ người học

Hồ sơ gồm: tài khoản, trình độ do người học xác nhận, mục tiêu, lịch học, tốc độ học mong muốn, kiến thức đã xác nhận, mục chờ xác nhận, lịch sử luyện tập, lỗi sai, tiến độ ôn và tùy chọn cá nhân.

Các chức năng dùng chung hồ sơ này nhưng dữ liệu phải phân tách theo người dùng.

## 9. Xác thực, dữ liệu và bảo mật nhiều tài khoản

### Quyết định đã được người dùng chấp thuận
- Có màn hình đăng nhập ngay trong giai đoạn thử nghiệm một người dùng.
- Giai đoạn đầu chỉ tạo/cho phép một tài khoản thử nghiệm.
- Thiết kế dữ liệu sẵn sàng cho nhiều tài khoản.
- Không có đăng ký công khai cho đến khi được duyệt.

### Nguyên tắc kiến trúc bắt buộc
- Mọi dữ liệu cá nhân phải có định danh chủ sở hữu (ví dụ `user_id`).
- Phân quyền phải được thực thi ở backend/database, không dựa vào ẩn/hiện giao diện.
- Bật và kiểm thử Row Level Security (RLS) cho dữ liệu người dùng.
- Tệp cá nhân lưu trong private storage, không tạo public URL.
- Không đặt service-role key, API key hoặc bí mật trong frontend/GitHub Pages.
- Tác vụ cần quyền cao phải chạy phía máy chủ và xác thực quyền sở hữu.
- Có quy trình xóa dữ liệu và xử lý phiên đăng nhập.
- Kiểm thử truy cập chéo giữa hai tài khoản trước khi mở nhiều người dùng.

### Lưu ý trước khi triển khai
Màn hình đăng nhập giao diện không đồng nghĩa với xác thực an toàn. Không được tạo form giả hoặc lưu mật khẩu trong JavaScript/localStorage để tạo cảm giác đã có bảo mật.

Trước khi kết nối xác thực thật, phải rà soát Supabase hiện có. Đặc biệt, Edge Function `public-library` đang có cấu hình không yêu cầu JWT và dùng quyền máy chủ; không đưa tài liệu cá nhân vào luồng này. Cần rà soát RLS, storage policies, leaked-password protection và quyền truy cập trước khi dùng dữ liệu thật.

## 10. Chi phí vận hành

Mục tiêu bắt buộc là 0 đồng: hosting, database, lưu trữ, OCR, AI, API, tác vụ nền, sao lưu và vận hành.

Phải đánh giá giới hạn miễn phí, điều kiện duy trì và hạn mức thực tế; không chỉ dựa vào nhãn “free”. Không bật thanh toán tự động hoặc gọi dịch vụ trả phí. Khi hết hạn mức miễn phí, dừng tác vụ liên quan và thông báo, không tự chuyển sang gói tính phí.

## 11. Giao diện và tương thích

- Dùng chung giao diện website Học Tiếng Trung BVT.
- Menu 18 là một khu vực con bên trong ứng dụng hiện tại.
- Giữ nguyên 17 menu hiện có.
- Tương thích điện thoại, máy tính bảng và máy tính.
- Không tràn ngang trên điện thoại.
- Có trạng thái tải, thành công, lỗi và rỗng.
- Xác nhận trước thao tác xóa quan trọng.
- Có tìm kiếm/lọc/phân trang khi dữ liệu lớn.

## 12. Kiểm thử và nghiệm thu

### Chức năng
- Tạo/sửa/xóa và tải lại dữ liệu chính xác.
- Dữ liệu không mất khi đăng xuất/đăng nhập lại.
- Quyền sửa/xóa đúng chủ sở hữu.
- Các khu vực dùng chung hồ sơ nhất quán.

### AI
- Phân biệt ĐÃ HỌC / MỞ RỘNG / CẦN TRA CỨU.
- Không tự tra cứu Internet.
- Không tự xác nhận kiến thức hoặc lỗi sai.
- Không bịa nguồn chứng cứ.
- Không rò rỉ ngữ cảnh giữa tài khoản.

### Bảo mật
- Không đăng nhập thì không đọc dữ liệu cá nhân.
- Không truy cập chéo dữ liệu/tệp giữa hai tài khoản.
- Tài liệu không công khai.
- Không lộ bí mật trong frontend, repository hoặc log.
- Kiểm tra prompt injection trong tài liệu.

### Triển khai
- Kiểm thử tự động và thủ công trên điện thoại, máy tính bảng, máy tính.
- GitHub Actions phải xanh.
- Kiểm tra website thực tế sau triển khai.
- Có phương án rollback.
- Chỉ báo hoàn thành khi đã xác minh đúng phiên bản đang được phục vụ.

## 13. Các giai đoạn triển khai

1. Đặc tả chức năng và rà soát yêu cầu.
2. Thiết kế kỹ thuật, dữ liệu, xác thực, bảo mật và đánh giá chi phí 0 đồng.
3. Xây dựng đăng nhập thật và nền tảng dữ liệu cá nhân cho một tài khoản thử nghiệm, nhưng schema đã hỗ trợ nhiều tài khoản.
4. Kho kiến thức, tải tệp, OCR và xác nhận dữ liệu.
5. AI trò chuyện dựa trên kiến thức, phân loại nguồn và kiểm soát tra cứu.
6. Hồ sơ lỗi sai.
7. Kế hoạch học, luyện tập và lặp lại ngắt quãng.
8. Kiểm thử, trải nghiệm cá nhân, chỉnh sửa.
9. Chỉ sau khi ổn định mới xem xét mở đăng ký nhiều tài khoản.

## 14. Phạm vi chưa được phép tự ý thay đổi

- Không sửa 17 menu hiện có.
- Không tự thay đổi giao diện Menu 18 ngoài phạm vi được duyệt.
- Không sửa Supabase hoặc dữ liệu hiện tại trước khi hoàn tất đánh giá kỹ thuật/bảo mật.
- Không tạo API AI hoặc đưa khóa bí mật vào frontend.
- Không bật dịch vụ trả phí.
- Không mở đăng ký nhiều tài khoản khi chưa được duyệt.
- Không triển khai xác thực giả bằng JavaScript/localStorage.

## 15. Điều kiện chuyển sang thiết kế kỹ thuật

Chuyển bước khi người dùng đã rà soát các luồng chính, quy tắc xác nhận kiến thức, chính sách AI/Internet, mô hình dữ liệu nhiều tài khoản, phương án bảo mật, tính khả thi miễn phí và bộ tiêu chí nghiệm thu.

**Nguyên tắc xuyên suốt:** thử nghiệm với một tài khoản trước, nhưng nền tảng phải tách biệt dữ liệu theo từng tài khoản và sẵn sàng mở rộng về sau.


## 13. Menu 18 number badge and login iframe spacing correction (2026-12-09)
- Menu 18 number badge must use the same shared style as other navigation badges: translucent white `#ffffffb8`, dark numeral `#17212b`, border `#17212b30`.
- When signed out, shrink the iframe to the measured height of the embedded top header and login card. Do not leave a 1450px blank iframe or a viewport-sized min-height between login and the outer app footer/attribution line.
- On successful login, restore the normal full workspace iframe height; preserve the current authenticated app layout.
- Resize messages must be accepted only from the exact Menu 18 iframe and same origin, with a bounded login height.


## 2026-12-10 — Kho ngữ pháp HSK 3.0

- Tệp nguồn chung: `data/hsk-grammar-3.0-cti-2026-12-10.json` (593 mục, phân nhóm theo CTI).
- Menu 1 cho phép tra cứu công khai không cần đăng nhập.
- Menu 18 cho phép tài khoản đã đăng nhập chọn cấp HSK và phạm vi: chỉ cấp đã chọn hoặc cộng dồn cấp thấp hơn.
- Cấu hình phạm vi được lưu trong `menu18_profiles.preferences.hskGrammarBank`; không sao chép dữ liệu syllabus vào từng người dùng.
- Chọn “Hỏi AI về mục này” sẽ chuyển cấu trúc và ví dụ gốc của mục đó sang Trò chuyện AI để yêu cầu giải thích.
- Nội dung tệp giữ nguyên tiếng Trung; bản giải thích tiếng Việt của AI là nội dung bổ sung, không phải bản dịch chính thức của CTI.
- HSK 7–9 là nhóm chung 134 mục theo bảng nguồn; không tự chia riêng từng cấp.
