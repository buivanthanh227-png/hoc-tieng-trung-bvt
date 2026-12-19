# QA HSK 3 — Báo cáo kiểm toán và khắc phục

- Ngày: 2026-12-19
- Nhánh: `fix/hsk3-audit-remediation`
- Commit gốc: `c5eb9fec1658b57cea256317496370e2c6cc4212`
- Phạm vi: Menu 18 / giáo trình HSK 3, 15 bài học.
- Phiên bản ứng dụng: giữ nguyên V43.0.

## 1. Kết quả đối chiếu dữ liệu

| Hạng mục | Kết quả |
|---|---:|
| Bài học | 15/15 |
| Từ vựng | 500 mục, 500 ID duy nhất |
| Từ vựng khớp từ điển HSK 3 | 500/500 (ID, chữ Hán chuẩn hóa hậu tố, Pinyin và cấp độ) |
| Ngữ pháp | 96 mục, 96 ID duy nhất |
| Ngữ pháp khớp ngân hàng Menu 1.3 | 96/96 ID tồn tại và đều thuộc cấp 3 |
| Hội thoại | 45 đoạn, không phát hiện đoạn trùng nguyên văn |
| Bài đọc / bài nghe | 15 / 15; không phát hiện văn bản trùng nguyên văn |
| Quiz | 90 câu; đáp án đúng A/B/C phân bố 30/30/30 |

Nguồn đối chiếu:
- `data/hsk-3.0-cti-2026-12-05.json` — từ điển HSK 3.0.
- `data/menu1-grammar-593-vi.json` — ngân hàng 593 cấu trúc ngữ pháp.
- `data/hsk3-course-lessons.json` — dữ liệu khóa học HSK 3.

## 2. Lỗi phát hiện và đã sửa

| Bài / phần | Bằng chứng trước sửa | Khắc phục |
|---|---|---|
| Bài 1 — Hội thoại 3 | Câu hỏi hỏi thời điểm kết hôn, câu trả lời lại nói họ là đồng nghiệp vào mùa xuân năm ngoái. | Sửa thành hỏi thời điểm bắt đầu hẹn hò; câu trả lời và bản dịch khớp nhau. |
| Bài 2 — Hội thoại / đọc | `头发很长` bị ghi Pinyin thành `hěnzhǎng`; trong ngữ cảnh “tóc dài”, `长` đọc `cháng`. | Sửa Pinyin thành `hěn cháng`; chuẩn hóa khoảng cách âm tiết. |
| Bài 2 — Đọc | Cụm “nói không nhiều nhưng rất có hứng thú, thích vẽ và nhảy” diễn đạt thiếu tự nhiên; Pinyin `叫小美` bị dính từ. | Viết lại thành “nói không nhiều, nhưng rất thích vẽ và nhảy”; tách Pinyin `jiào Xiǎoměi`. |
| Bài 3 — Đọc | Pinyin của `起得很早` ghi liền `wǒqǐ dé hěnzǎo`, gây khó đọc và khó đối chiếu từng từ. | Chuẩn hóa thành `wǒ qǐ de hěn zǎo` và rà lại khoảng cách trong đoạn. |
| Bài 4 — Hội thoại 2 | Pinyin của cả lượt thoại chỉ là mảnh cuối `zài chángchang zhège xīguā`, bắt đầu bằng chữ thường, không khớp toàn câu tiếng Trung. | Bổ sung Pinyin đầy đủ cho toàn bộ câu. |
| Bài 5 — Đọc | Văn bản có `长裙` (dài, đọc `cháng`) trong khi mục từ HSK 3 ID 968 là `长` đọc `zhǎng` với nghĩa lớn lên/trưởng thành; bản dịch tiền tệ dùng “đồng” cho `块`. | Đổi sang `更合适的裙子` để tránh dạy lẫn âm/ nghĩa của mục từ; Pinyin và bản dịch đồng bộ, đổi tiền thành “tệ”. |
| Bài 7 — Đọc / nghe | Bài nghe `夏天却很长` ghi `hěnzhǎng` thay vì `hěn cháng`. | Sửa Pinyin bài nghe; thêm ví dụ tự nhiên `小树慢慢长高` (zhǎng) trong bài đọc để minh họa mục từ HSK 3 ID 968. |
| Bài 9 — Đọc | `受到了一次小伤` là kết hợp từ không tự nhiên trong câu này. | Sửa thành `受了一点儿小伤`, cập nhật Pinyin và bản dịch. |
| Bài 11 — Ngữ pháp ID 202 | `开会需要很长时间` bị ghi `zhǎngshíjiān`; nghĩa “thời gian dài” phải đọc `cháng`. | Sửa Pinyin thành `hěn cháng shíjiān`. |
| Bài 12 — Hội thoại / nghe / ngữ pháp | Một số cụm Pinyin dính từ như `Biézháojí`, `hěnzháojí`, khó phân tách từ. | Chuẩn hóa khoảng cách nhưng giữ đúng thanh điệu `zháojí`. |
| Bài 13 — Hội thoại 2 | `我的兴趣很广` diễn đạt không tự nhiên trong ngữ cảnh liệt kê sở thích. | Sửa thành `我的爱好很多`; đồng bộ Pinyin và bản dịch. |
| Bài 14 — Đọc | `很长的历史` bị ghi `hěnzhǎng`; nghĩa “lịch sử lâu dài” dùng `cháng`. | Sửa Pinyin thành `hěn cháng`. |
| Bài 15 — Hội thoại 1 | `不一定，只要下雨` làm quan hệ điều kiện không rõ trong ngữ cảnh quyết định kế hoạch ngày mai. | Sửa thành `不一定，如果下雨` và cập nhật Pinyin/bản dịch. |

## 3. Kiểm thử hồi quy bổ sung

Đã bổ sung kiểm thử tự động để:
1. Đối chiếu toàn bộ 500 từ HSK 3 với từ điển: ID, chữ Hán (bỏ hậu tố số chỉ mục đồng âm), Pinyin và cấp độ.
2. Đối chiếu toàn bộ 96 ID ngữ pháp với ngân hàng Menu 1.3 và xác nhận cấp độ 3.
3. Khóa các lỗi hội thoại, Pinyin đa âm, Pinyin thiếu/viết thường và sự đồng bộ giữa chữ Hán – Pinyin – bản dịch đã sửa.
4. Giữ nguyên 15 bài, 500 từ, 96 ngữ pháp và phân bố đáp án quiz 30/30/30.

Đã đổi URL cache của riêng dữ liệu HSK 3 và tên cache app-shell/Service Worker để trình duyệt không tiếp tục dùng JSON cũ.

## 4. Phạm vi chưa thể xác nhận

- Đây là kiểm toán dữ liệu, mã nguồn và kiểm thử hồi quy trong repository. Chưa thực hiện thao tác thủ công trên thiết bị iOS/Android thật.
- Chưa xác nhận TTS trên từng thiết bị; Pinyin hiển thị và đầu vào cho bộ đọc đã được rà soát bằng dữ liệu.
- OpenHands không được gọi trực tiếp trong phiên này do không có kết nối/công cụ OpenHands khả dụng. Báo cáo được lập từ việc đọc repository, đối chiếu hai nguồn dữ liệu chuẩn và các phép kiểm tra tự động.
- Kết quả GitHub Actions của PR sẽ là căn cứ cho trạng thái kiểm thử tổng hợp cuối cùng; không coi việc tạo commit/PR là bằng chứng test đã pass.

## 5. Giữ nguyên

- Không thay đổi phiên bản V43.0.
- Không sửa dữ liệu từ điển HSK gốc hoặc ngân hàng 593 ngữ pháp.
- Không thay đổi HSK 1, 2, 4–9, các menu khác, Supabase, authentication hoặc dịch vụ bên ngoài.
