# BACKLOG – CÁC VẤN ĐỀ CÒN TỒN ĐỌNG CỦA HỌC TIẾNG TRUNG BVT V43.0

- Ngày tổng hợp: 2026-12-12
- Main tại thời điểm lập danh sách: `232bcb7614acf6cff9825792d25dd1e175e9c155`
- Mục đích: lưu các việc còn cần xem xét sau các đợt QA V43.0 để tránh quên và tránh sửa lại lỗi đã đóng.
- Quy tắc: đây là backlog, **không phải lệnh yêu cầu sửa toàn bộ**. Chỉ triển khai mục được người dùng chọn; mỗi mục cần xác minh lại trên commit mới nhất trước khi sửa.

## Trạng thái tổng quan

Menu 1.2 và Menu 1.3 đã được kiểm tra về giao diện, thao tác, logic và hồi quy trong phạm vi các báo cáo đã hoàn thành. PR #80 đã được merge vào `main`; các báo cáo ghi nhận 198/198 test đạt và GitHub Pages triển khai thành công.

Các con số dưới đây là số liệu ghi nhận tại đợt QA tương ứng. Trước mỗi lần xử lý phải chạy lại phép đo trên dữ liệu hiện hành, không mặc định số liệu vẫn giữ nguyên.

---

# I. Ưu tiên P1 – Ảnh hưởng trực tiếp đến nội dung học

## 1. Sáu mục HSK 1 chưa được đưa đầy đủ vào bộ luyện

**Trạng thái:** Đã giao Manus xử lý; chờ báo cáo nghiệm thu. Không giao AI khác sửa đồng thời.

Sáu mục cần truy nguyên:

| Từ | Pinyin | Nghĩa cần đối chiếu |
|---|---|---|
| 只 | zhī | Lượng từ; phải phân biệt với 只 zhǐ |
| 没关系 | méi guānxi | Không sao, không có gì |
| 米饭 | mǐfàn | Cơm, cơm trắng |
| 漂亮 | piàoliang | Đẹp, xinh đẹp |
| 生病 | shēngbìng | Bị ốm, mắc bệnh |
| 中文 | zhōngwén | Tiếng Trung |

Số liệu nền từng được báo cáo sau khi dữ liệu đi qua các tầng xử lý:
- Danh sách nguồn HSK 1: 300 từ.
- `buildPracticeSet()`: 294/300.
- `practicePool()`: 283 mục.

**Yêu cầu khi nghiệm thu:** xác định riêng nguyên nhân từng từ ở `mergeRows()`, `buildPracticeSet()`, `simpleGloss()` và `practicePool()`; báo cáo số lượng ở từng tầng; không hardcode số 300 hoặc bỏ qua bộ lọc hợp lệ.

## 2. Còn 25 mục từ vựng chưa ghép được nghĩa CVDICT

**Trạng thái:** Chưa xử lý; giữ cơ chế báo cần rà soát/chưa khớp, không tự gán nghĩa.

Kết quả kiểm toán trên 11.000 từ:

- 9 mục `needs_review`: 只, 下载, 机制, 台风, 凄凉, 吐槽, 温差, 一晃, 一目了然.
- 4 mục `rejected`: 嗯, 标识, 藤蔓, 泄露.
- 12 mục `noCandidate`: 新媒体, 新能源, 不予, 精彩纷呈, 居于, 口哨儿, 来之不易, 两翼, 上半场, 下半场, 压轴, 致力于.

Tổng: 25/11.000 mục, tương đương khoảng 0,23%.

**Yêu cầu khi xử lý:** tìm nguồn từ điển bổ sung đáng tin cậy; xác minh chữ Hán, Pinyin, từ loại và nghĩa theo từng mục. Không chọn nghĩa chỉ để tăng tỷ lệ bao phủ. Lưu ý 只 cũng nằm trong mục 1, tránh xử lý trùng.

## 3. Ngữ pháp ID 382 vẫn ở trạng thái `needs_review`

**Trạng thái:** Để mở có chủ đích; chưa có nguồn đủ căn cứ để sửa.

Cụm nguồn được ghi nhận là `这院是出得还是出不得`. CSV upstream cũng chứa cách viết này, nhưng chưa xác định được đây là lỗi nguồn hay lỗi nhập liệu.

**Yêu cầu:** chỉ đóng khi tìm được nguồn độc lập đáng tin cậy xác nhận câu đúng. Không tự sửa thành `出院` hoặc viết lại câu theo phỏng đoán. Nếu không có nguồn mới, giữ `needs_review`.

---

# II. Ưu tiên P2 – Chất lượng dữ liệu và trải nghiệm học

## 4. Chín mục bị loại khỏi `practicePool()` do xử lý nghĩa

Các mục nghĩa rỗng sau `simpleGloss()`:
- 吧 ba
- 第 dì
- 个 gè
- 很 hěn
- 了 le
- 吗 ma

Các mục dạng 儿化:
- 好玩儿
- 面条儿
- 一点儿

**Trạng thái:** Chưa sửa; trước đây được giữ nguyên ngoài phạm vi patch.

**Yêu cầu:** kiểm tra nguyên nhân cắt nghĩa, dấu ngoặc, cách diễn đạt và quy tắc nhận diện 儿化. Chỉ sửa khi quy tắc lọc đang loại nhầm mục hợp lệ; không bỏ các điều kiện luyện tập chỉ để tăng số lượng. Đo riêng `buildPracticeSet()` và `practicePool()`.

## 5. Một số gloss CVDICT hiển thị nguyên văn chú thích nguồn

**Trạng thái:** Cải thiện trải nghiệm, chưa phải lỗi chức năng đã xác nhận.

Báo cáo trước ghi nhận khoảng 49 dòng gloss có dạng chú thích tham chiếu/biến thể, ví dụ:
- “viết tắt của…”
- “biến thể của…”
- “cũng đọc là…”
- ghi chú biến thể 儿化.

**Yêu cầu:** rà soát lại số lượng trên dữ liệu hiện hành; phân biệt nghĩa chính với chú thích phụ; giữ lại thông tin phát âm/biến thể có giá trị. Không xóa chú thích nguồn khi chưa hiểu ý nghĩa.

## 6. Có 496 bản ghi CTI thiếu trường từ loại `cixing`

**Trạng thái:** Thiếu trường từ dữ liệu nguồn CTI; chưa chứng minh tất cả đều gây lỗi hiển thị.

**Yêu cầu:** đối chiếu với CVDICT hoặc nguồn từ điển đáng tin cậy để bổ sung từ loại ở lớp mapping nếu phù hợp. Không sửa đè dữ liệu CTI gốc và không tự suy diễn từ loại.

## 7. AI chỉ đưa tối đa 5 ví dụ đầu tiên vào prompt ngữ pháp

**Trạng thái:** Giới hạn thiết kế hiện tại, không phải lỗi cắt chuỗi.

Ví dụ ID 474 có nhiều ví dụ; prompt hiện chỉ đưa tối đa 5 ví dụ đầu.

**Hướng cải thiện:** cân nhắc cho người học chọn ví dụ cụ thể để hỏi AI hoặc truyền ví dụ đang mở/đang chọn, thay vì tăng số ví dụ mặc định cho mọi prompt. Giữ giới hạn prompt 4.000 ký tự và kiểm soát đầu vào.

## 8. Chưa kiểm chứng Gemini continuation bằng tình huống bị cắt thật

**Trạng thái:** Logic đã có test mock; đã có kiểm tra AI thực tế ở mức trả lời thông thường, nhưng chưa chứng minh tình huống Gemini thật trả `MAX_TOKENS` rồi tiếp tục thành công.

**Yêu cầu khi cần kiểm tra:** thực hiện một số ít tình huống câu trả lời dài có kiểm soát trên production, quan sát `finishReason`, số lượt gọi, việc ghép nội dung và cảnh báo nếu vẫn chưa hoàn chỉnh. Không gửi hàng loạt request hoặc tạo chi phí/quota không cần thiết.

## 9. Chưa có đặc tả chống double-click Hỏi AI

**Trạng thái:** Widget hiện xếp hàng tuần tự các lệnh `BVTAiChat.ask()`; hai lần click cùng nút có thể tạo hai yêu cầu giống nhau. Chưa có tiêu chí sản phẩm xác định đây là lỗi.

**Yêu cầu:** quyết định hành vi mong muốn. Nếu một click chỉ được tạo một yêu cầu, bổ sung khóa nút/debounce/idempotency phù hợp và test riêng. Không làm mất khả năng gửi hai câu hỏi khác nhau liên tiếp.

## 10. Nguồn tái tạo dữ liệu ngữ pháp phụ thuộc CSV upstream

**Trạng thái:** Ứng dụng đang dùng dữ liệu tiếng Việt đã build trong repository; file `data/hsk-grammar-3.0-cti-2026-12-10.json` được ghi nhận là placeholder 24 byte. Build script lấy dữ liệu từ CSV upstream.

**Yêu cầu:** ghi lại URL nguồn, commit/tag upstream, checksum, ngày tải và phiên bản script. Đảm bảo dữ liệu đã build trong repository vẫn đủ để website hoạt động. Không tạo dữ liệu giả thay placeholder.

---

# III. Ưu tiên P3 – Độ bao phủ kiểm thử và hồ sơ QA

## 11. Menu 17 chưa có bộ test vận hành riêng

**Trạng thái:** Chưa có test tự động riêng cho một lượt chơi; chưa phải lỗi chức năng đã xác nhận.

**Yêu cầu nếu triển khai:** tạo một smoke test cho luồng vào menu, bắt đầu lượt chơi, thao tác chính, hoàn tất và xử lý trạng thái kết thúc.

## 12. Chưa kiểm tra đầy đủ thiết bị và trình duyệt

**Trạng thái:** Grok đã kiểm tra desktop lớn và mobile trong môi trường hỗ trợ; chưa xác nhận đủ các viewport/trình duyệt.

Các phạm vi còn thiếu:
- Desktop 1366×768.
- Tablet 768×1024.
- Safari/iOS.
- Firefox.
- Mạng chậm/gián đoạn.

**Yêu cầu:** chỉ kiểm tra khi có thiết bị/môi trường phù hợp; không suy diễn lỗi từ kích thước ảnh chụp chưa xác nhận đúng CSS viewport.

## 13. Chưa có reviewer ngôn ngữ độc lập thứ hai cho toàn bộ 592 cấu trúc completed

**Trạng thái:** 592 cấu trúc có trạng thái completed theo quy trình hiện tại; không đồng nghĩa đã có chuyên gia độc lập kiểm duyệt lại từng cấu trúc.

**Yêu cầu:** nếu làm đợt kiểm duyệt ngôn ngữ, ưu tiên mẫu phân tầng theo HSK, loại cấu trúc và độ phức tạp; ghi rõ mẫu hay toàn bộ. Giữ ID 382 riêng ở needs_review.

## 14. Chưa có reviewer ngôn ngữ độc lập thứ hai cho mẫu 400 từ CVDICT

**Trạng thái:** Báo cáo ghi nhận 400/400 mẫu được đánh giá correct; chưa có reviewer thứ hai độc lập xác nhận.

**Yêu cầu:** chỉ cần kiểm tra chéo độc lập khi có người đủ năng lực tiếng Trung/Việt; không tuyên bố độ chính xác toàn bộ 11.000 từ từ kết quả 400 mẫu.

## 15. Sai lệch thống kê 747 và 814 trong hồ sơ kiểm toán

**Trạng thái:** Cần làm rõ tài liệu, không phải lỗi chức năng.

OpenCode xác định:
- 562 `exactScored`
- 252 `toneVariantAccepted`
- Hai nhóm có 814 ID duy nhất, overlap = 0.

Báo cáo Cline trước đó nêu “747 trường hợp đã rà soát hợp nhất”, nhưng chưa có danh sách ID/chứng cứ cho phép tái lập. Không tự khẳng định 747 bằng 814 hoặc ngược lại nếu khác định nghĩa tập rà soát.

**Yêu cầu:** cập nhật tài liệu bằng định nghĩa rõ ràng và danh sách ID có thể tái lập; nếu không truy được 747 thì ghi số này là chưa được chứng minh.

## 16. Chưa gửi Hỏi AI thực tế cho toàn bộ 593 cấu trúc

**Trạng thái:** Đã kiểm thử prompt thực tế qua click handler cho ID 521 và 474; đã kiểm tra độ dài toàn bộ prompt theo bộ đo hiện có. Không có nhu cầu gửi 593 request AI thật.

**Yêu cầu nếu cần mở rộng:** kiểm tra tự động việc tạo prompt cho toàn bộ 593 bản ghi; chỉ gửi request AI thật cho mẫu đại diện, tránh tốn quota và không cần thiết.

---

# IV. Các lỗi đã sửa – KHÔNG ĐƯỢC LÀM LẠI

Các mục sau đã được sửa và kiểm thử trong các đợt trước. Chỉ mở lại khi có lỗi mới được tái hiện:

1. `dict-source-badge` gây TypeError trong quá trình tải từ điển.
2. `mergeRows()` loại mất nghĩa thật do khóa dedupe làm mất phân biệt thanh điệu/chữ hoa-thường.
3. 80 dòng seed va chạm với CVDICT; đã bỏ seed khi CVDICT có cùng chữ Hán/Pinyin chính xác.
4. Regex `họ\\b` loại nhầm các từ chứa “học”.
5. Thiếu ký tự Pinyin `ǚ` trong pattern.
6. Footer Menu 1.3 hiển thị số mục 80/593.
7. Đánh số kép `1. 1.` trong ví dụ ngữ pháp.
8. Touch target nút Hỏi AI trên mobile được tăng lên 44px.
9. Giới hạn prompt Worker tăng từ 1.600 lên 4.000 ký tự.
10. Giới hạn output tăng từ 900 lên 2.048 tokens.
11. Xử lý `finishReason`, giới hạn một lần continuation và cảnh báo câu trả lời chưa hoàn chỉnh.
12. Widget timeout tăng từ 50.000 lên 90.000 ms.
13. Bổ sung test gọi prompt thật cho ID 521 và 474.
14. Chuẩn hóa CRLF/LF cho test Menu 12.
15. Cập nhật asset version và Service Worker cache cho Menu 1 sau sửa dữ liệu.

## V. Nguyên tắc chọn việc và nghiệm thu

- Không triển khai đồng loạt cả 16 mục.
- Người dùng chọn số thứ tự cần làm; mỗi lần chỉ giao phạm vi cụ thể.
- Một thời điểm chỉ một AI được phép sửa cùng Git clone.
- AI sửa phải kiểm tra commit nền, working tree và branch trước khi thao tác.
- Không tự ý sửa dữ liệu tiếng Trung khi thiếu nguồn đáng tin cậy.
- Không đổi V43.0 hoặc cấu trúc 17 menu nếu không được yêu cầu.
- Mọi thay đổi cần test hồi quy và báo cáo file/ID/bằng chứng.
- Phân biệt rõ lỗi đã xác nhận, rủi ro, cải tiến và mục bị BLOCKED.
- Không tuyên bố “100% chính xác” nếu chỉ kiểm tra mẫu.
- Không tiếp tục kiểm thử toàn ứng dụng khi người dùng chỉ yêu cầu sửa một mục hẹp.

## VI. Trạng thái thao tác Manus

Mục số 1 đã được giao cho Manus xử lý trong branch riêng `fix/hsk1-practice-six-words`. Khi nhận báo cáo, đối chiếu kết quả với backlog này và cập nhật trạng thái; không giao một AI khác sửa trùng nhiệm vụ.

---

**Tài liệu này là danh sách ghi nhớ công việc tồn đọng của V43.0.** Hãy cập nhật trạng thái từng mục khi được người dùng chọn và nghiệm thu; không coi tất cả mục là lỗi bắt buộc phải sửa.
