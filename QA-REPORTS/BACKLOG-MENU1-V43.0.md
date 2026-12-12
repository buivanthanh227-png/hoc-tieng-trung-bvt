# BACKLOG – CÁC VIỆC CÒN LẠI CỦA HỌC TIẾNG TRUNG BVT V43.0

- Cập nhật: 2026-12-12
- Mốc code sau khi merge PR #81: `59239d44070b49ac2fb1e70a2e998df072e39746` (file backlog được cập nhật bằng commit riêng sau đó).
- PR #80 và PR #81 đã merge; GitHub Pages deploy và regression workflow sau PR #81 đều PASS.
- Quy tắc: backlog chỉ ghi việc còn cần làm. Không triển khai đồng loạt; mỗi mục phải xác minh lại trên main mới nhất trước khi sửa.

## Tóm tắt trạng thái

- Menu 1.2 và Menu 1.3 đã được QA trong phạm vi các báo cáo đã hoàn thành.
- PR #81 khôi phục đúng `只 zhī` vào bộ luyện tập HSK 1; năm từ còn lại trong danh sách sáu từ đã được xác nhận vốn đã có gloss và vẫn nằm trong practice pool.
- Bộ kiểm thử trên branch PR #81: 199/199 PASS. CI sau merge và GitHub Pages deploy: PASS.
- Không có công việc đang chờ merge từ PR #81.

---

# I. Ưu tiên P1 – Nội dung học và ghép nghĩa

## 1. Còn các trường hợp HSK chưa ghép được nghĩa CVDICT

**Trạng thái:** Đã kiểm toán độc lập bởi OpenCode và Manus; chưa hoàn tất xử lý.

### 1.1 Bốn mục có ghi chú cách đọc thay thế — ưu tiên xử lý trước

| Từ | ID | Pinyin HSK | Căn cứ trong CVDICT |
|---|---:|---|---|
| 下载 | 3230 | xiàzài | Ghi chú `[xia4 zai4]` |
| 吐槽 | 9522 | tǔcáo | Ghi chú `[tu3 cao2]` |
| 藤蔓 | 9384 | téngwàn | Ghi chú `[teng2 wan4]` |
| 泄露 | 9928 | xièlòu | Ghi chú `[xie4 lou4]` |

Manus đã chạy matcher thực tế và xác định bốn mục bị bỏ sót vì luồng đọc ghi chú alternate-reading không xử lý đúng Pinyin HSK viết liền hoặc bị chặn bởi bước loại candidate theo Pinyin chính.

**Hướng xử lý:** sửa fallback dùng chung, chỉ chấp nhận khi ghi chú cách đọc thay thế khớp đầy đủ toàn bộ âm tiết và thanh điệu; không bỏ dấu thanh toàn cục, không chọn candidate đầu tiên khi mơ hồ. Không sửa dữ liệu nguồn.

### 1.2 Các trường hợp cần giữ rà soát

| Từ | ID | Vấn đề | Trạng thái đề xuất |
|---|---:|---|---|
| 机制 | 4207 | Nhiều dòng cùng Pinyin, nghĩa khác nhau | Giữ needs_review |
| 台风 | 4857 | Nghĩa phong thái sân khấu / bão | Giữ needs_review |
| 凄凉 | 8540 | Nhiều cách diễn giải gần nghĩa | Giữ needs_review |
| 一晃 | 10214 | `yī huǎng` và `yī huàng` ứng với nghĩa khác nhau | Giữ needs_review |
| 一目了然 | 10225 | Biến điệu 一 hợp lệ; hai dạng chữ 了然/瞭然 hòa điểm | Giữ needs_review |
| 嗯 | 1534 | HSK `ǹg`, CVDICT có `ēn/èn/en`, khác âm đoạn | Giữ needs_review |
| 标识 | 5637 | HSK `biāoshí`, CVDICT `biāo zhì`, không có ghi chú đọc thay thế tương ứng | Giữ needs_review |

### 1.3 Trường hợp có dấu hiệu sai dữ liệu HSK

| Từ | ID | Vấn đề | Hướng xử lý |
|---|---:|---|---|
| 温差 | 9667 | HSK ghi `wēnchà`, từ điển Bộ Giáo dục Đài Loan và CVDICT ghi `wēn chā` | Chỉ hiệu chỉnh tại tầng dữ liệu khi có phê duyệt và ghi nguồn; không nới matcher |

### 1.4 Mười hai mục không có headword tương ứng trong snapshot CVDICT

`新媒体`, `新能源`, `不予`, `精彩纷呈`, `居于`, `口哨儿`, `来之不易`, `两翼`, `上半场`, `下半场`, `压轴`, `致力于`.

**Trạng thái:** chưa có nguồn CVDICT phù hợp. Không tự suy đoán nghĩa. Chỉ xử lý khi tìm được nguồn từ điển đáng tin cậy và có thể dẫn xuất dữ liệu.

**Lưu ý:** `只` đã được xử lý trong PR #81, không đưa lại vào backlog này.

## 2. Chín mục bị loại khỏi `practicePool()` do xử lý nghĩa

Các mục nghĩa rỗng sau `simpleGloss()`:
- 吧 (`ba`)
- 第 (`dì`)
- 个 (`gè`)
- 很 (`hěn`)
- 了 (`le`)
- 吗 (`ma`)

Các mục dạng 儿化:
- 好玩儿
- 面条儿
- 一点儿

**Trạng thái:** chưa xử lý.

**Yêu cầu:** chạy lại trên main hiện tại; xác định mục nào thực sự bị loại và ở tầng nào. Chỉ sửa nếu bộ lọc loại nhầm mục hợp lệ; không bỏ điều kiện luyện tập để tăng số lượng. Đo riêng `buildPracticeSet()` và `practicePool()`.

---

# II. Ưu tiên P2 – Chất lượng dữ liệu và trải nghiệm

## 3. Gloss CVDICT hiển thị chú thích nguồn thay vì chỉ nghĩa chính

Báo cáo cũ ghi nhận khoảng 49 dòng có ghi chú như:
- “viết tắt của…”
- “biến thể của…”
- “cũng đọc là…”
- ghi chú biến thể 儿化.

**Trạng thái:** chưa rà soát lại trên main hiện tại; không phải lỗi chức năng đã xác nhận.

**Yêu cầu:** phân loại nghĩa chính và chú thích phụ; giữ thông tin phát âm/biến thể có giá trị. Không xóa chú thích nguồn nếu chưa hiểu tác dụng.

## 4. Có 496 bản ghi CTI thiếu trường từ loại `cixing`

**Trạng thái:** thiếu trường từ dữ liệu CTI; chưa chứng minh tất cả gây lỗi hiển thị.

**Yêu cầu:** xem xét mapping từ loại bằng CVDICT hoặc nguồn đáng tin cậy; không sửa đè dữ liệu CTI gốc và không tự suy diễn.

## 5. AI chỉ đưa tối đa 5 ví dụ đầu tiên vào prompt ngữ pháp

**Trạng thái:** giới hạn thiết kế, không phải lỗi cắt chuỗi.

**Hướng cải thiện:** cân nhắc truyền ví dụ đang mở/đang chọn cho AI thay vì tăng số ví dụ mặc định. Giữ giới hạn prompt 4.000 ký tự.

## 6. Chưa kiểm chứng Gemini continuation bằng tình huống bị cắt thật

**Trạng thái:** logic đã có mock test; AI thực tế đã được thử ở tình huống trả lời thông thường. Chưa chứng minh Gemini production trả `MAX_TOKENS` rồi continuation thành công.

**Yêu cầu khi cần:** chỉ chạy vài tình huống dài có kiểm soát; quan sát finishReason, số lượt gọi, nội dung ghép và cảnh báo chưa hoàn chỉnh. Không gửi hàng loạt request.

## 7. Chưa có đặc tả chống double-click Hỏi AI

**Trạng thái:** hai lần click cùng nút có thể tạo hai yêu cầu; chưa có đặc tả sản phẩm xác định đây là lỗi.

**Yêu cầu:** quyết định hành vi. Nếu một click chỉ được tạo một request, bổ sung debounce/khóa nút/idempotency thích hợp và test; không chặn hai câu hỏi khác nhau gửi liên tiếp.

## 8. Nguồn tái tạo dữ liệu ngữ pháp phụ thuộc CSV upstream

**Trạng thái:** ứng dụng sử dụng dữ liệu tiếng Việt đã build trong repository; file `data/hsk-grammar-3.0-cti-2026-12-10.json` từng được ghi nhận là placeholder 24 byte. Build script lấy dữ liệu từ CSV upstream.

**Yêu cầu:** ghi URL nguồn, commit/tag upstream, checksum, ngày tải và phiên bản script. Đảm bảo dữ liệu đã build trong repository đủ để website hoạt động. Không tạo dữ liệu giả thay placeholder.

---

# III. Ưu tiên P3 – Độ bao phủ QA và kiểm duyệt

## 9. Menu 17 chưa có smoke test vận hành riêng

**Trạng thái:** chưa có test tự động riêng cho một lượt chơi; chưa phải lỗi chức năng đã xác nhận.

**Yêu cầu nếu triển khai:** smoke test từ vào menu, bắt đầu lượt, thao tác chính, hoàn tất và trạng thái kết thúc.

## 10. Chưa kiểm tra đầy đủ thiết bị và trình duyệt

Các phạm vi còn cần xác nhận:
- Desktop 1366×768.
- Tablet 768×1024.
- Mobile 360×800 và 390×844.
- Safari/iOS.
- Firefox.
- Mạng chậm/gián đoạn.

**Trạng thái:** Grok đã kiểm tra desktop lớn và mobile trong môi trường hỗ trợ; chưa xác nhận đủ danh sách trên. Phải ghi rõ viewport CSS và browser thực tế; không suy diễn lỗi từ ảnh chụp không đúng kích thước.

## 11. Chưa có reviewer ngôn ngữ độc lập thứ hai cho 592 cấu trúc completed

**Trạng thái:** 592 cấu trúc completed theo quy trình hiện tại; chưa có chuyên gia độc lập kiểm duyệt từng cấu trúc.

**Yêu cầu nếu làm:** chọn mẫu phân tầng theo HSK, loại cấu trúc và độ phức tạp; ghi rõ mẫu hay toàn bộ. Không tuyên bố đã được chuyên gia xác nhận nếu reviewer không phải người độc lập đủ năng lực.

## 12. Chưa có reviewer độc lập thứ hai cho mẫu 400 từ CVDICT

**Trạng thái:** báo cáo trước ghi nhận 400/400 mẫu đúng; chưa có reviewer thứ hai độc lập.

**Yêu cầu:** chỉ kiểm tra chéo khi có người đủ năng lực tiếng Trung/Việt. Không suy rộng độ chính xác toàn bộ 11.000 từ từ mẫu 400.

---

# IV. Các hạng mục đã đóng – không còn là việc tồn đọng

Các việc sau đã có quyết định hoặc bằng chứng hoàn tất; không đưa trở lại backlog nếu không có lỗi mới:

1. **Sáu từ HSK 1:** PR #81 đã merge tại `59239d44070b49ac2fb1e70a2e998df072e39746`; `只 zhī` được khôi phục, `只 zhǐ` không bị gán nhầm nghĩa. Năm từ còn lại được xác nhận vốn đã có trong bộ luyện tập.
2. **Ngữ pháp ID 382:** đã phân tích; chưa có nguồn chính thức đủ căn cứ để sửa. Quyết định là giữ `needs_review`, không sáng tác câu thay thế. Chỉ mở lại khi có tài liệu CTI chính thức hoặc nguồn độc lập có thẩm quyền.
3. **Sai lệch 747/814:** kiểm toán xác nhận hai nhóm `exactScored` (562) và `toneVariantAccepted` (252) có tổng 814 ID duy nhất, overlap bằng 0. Con số “747 trường hợp đã rà soát” không có danh sách/chứng cứ tái lập nên không được tiếp tục sử dụng như số liệu đã xác minh.
4. **Prompt Hỏi AI ngữ pháp:** đã có kiểm thử click handler thực tế với ID 521 và 474; đã kiểm tra giới hạn prompt theo dữ liệu hiện có. Không cần gửi 593 request AI production.

# V. Các lỗi đã sửa – không được làm lại

Chỉ mở lại khi tái hiện được lỗi mới:

1. `dict-source-badge` gây TypeError khi tải từ điển.
2. `mergeRows()` loại mất nghĩa do khóa dedupe làm mất phân biệt thanh điệu/chữ hoa-thường.
3. 80 dòng seed va chạm với CVDICT; đã bỏ seed khi CVDICT có cùng chữ Hán/Pinyin chính xác.
4. Regex `họ\\b` loại nhầm các từ chứa “học”.
5. Thiếu ký tự Pinyin `ǚ` trong pattern.
6. Footer Menu 1.3 hiển thị số mục 80/593.
7. Đánh số kép `1. 1.` trong ví dụ ngữ pháp.
8. Touch target nút Hỏi AI trên mobile được tăng lên 44px.
9. Giới hạn prompt Worker tăng từ 1.600 lên 4.000 ký tự.
10. Giới hạn output tăng từ 900 lên 2.048 tokens.
11. Xử lý `finishReason`, tối đa một lần continuation và cảnh báo câu trả lời chưa hoàn chỉnh.
12. Widget timeout tăng từ 50.000 lên 90.000 ms.
13. Bổ sung test gọi prompt thật cho ID 521 và 474.
14. Chuẩn hóa CRLF/LF cho test Menu 12.
15. Cập nhật asset version và Service Worker cache cho Menu 1 sau sửa dữ liệu.
16. Khôi phục `只 zhī` vào bộ luyện tập và thêm regression test trong PR #81.

---

# VI. Nguyên tắc triển khai và nghiệm thu

- Không triển khai đồng loạt toàn bộ backlog.
- Mỗi đợt chỉ giao một phạm vi cụ thể.
- Một thời điểm chỉ một AI được phép sửa cùng Git clone/branch.
- AI sửa phải kiểm tra main SHA, branch và working tree trước khi bắt đầu.
- Không sửa dữ liệu tiếng Trung khi thiếu nguồn đáng tin cậy.
- Không thay đổi version hoặc cấu trúc 17 menu nếu không được yêu cầu.
- Mọi thay đổi cần test hồi quy, diff và báo cáo file/ID/bằng chứng.
- Phân biệt lỗi đã xác nhận, rủi ro, cải tiến và mục bị BLOCKED.
- Không tuyên bố “100% chính xác” nếu chỉ kiểm tra mẫu.
- Không chạy lại QA toàn ứng dụng khi người dùng chỉ yêu cầu sửa một mục hẹp.

**Tài liệu này chỉ liệt kê công việc còn mở. Mỗi hạng mục phải được xác minh lại trên main mới nhất trước khi triển khai.**
