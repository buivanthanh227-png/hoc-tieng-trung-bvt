# KẾ HOẠCH QA VÀ SỬA CHỮA – MENU 1.2 & 1.3 (GIỮ NGUYÊN V43.0)

- **Dự án:** HỌC TIẾNG TRUNG BVT
- **Website:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Repository:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- **Phiên bản mục tiêu:** V43.0 (không đổi tên, không tăng phiên bản trong các đợt sửa này)
- **Phạm vi:** Menu 1.2 – Từ vựng HSK 3.0; Menu 1.3 – Ngữ pháp HSK 3.0
- **Mục đích:** Hợp nhất ba báo cáo QA thành một backlog có thứ tự ưu tiên và chia thành các đợt nhỏ để Cline sửa, kiểm thử và bàn giao có kiểm soát.
- **Trạng thái:** Kế hoạch; chưa phải xác nhận rằng mọi phát hiện đã được tái hiện trên bản main mới nhất.

---

## 1. Nguồn báo cáo và mức độ tin cậy

### 1.1. Grok – kiểm tra UI/UX trực tiếp
Grok báo cáo đã thao tác website ở desktop, tablet và mobile. Những phát hiện đáng lưu ý:
- Menu 1.2: lỗi khởi tạo/tải từ điển hiển thị thông báo `Cannot set properties of null`; nút Tra từ điển và Hỏi AI có chữ nhỏ khoảng 10px; một số nghĩa hiển thị “Chưa khớp nghĩa”.
- Menu 1.3: đánh số ví dụ có thể lặp dạng `1. 1.`; nội dung thẻ dài trên mobile; chưa có bộ lọc HSK nhanh tương tự Menu 1.2.
- Không thấy tràn ngang hoặc vỡ layout trong các viewport Grok đã thử.
- Grok đề nghị giữ hệ màu phân biệt chữ Hán / Pinyin / nghĩa Việt hiện có; không đổi bảng màu toàn cục.

### 1.2. DeepSeek – đánh giá thiết kế dựa trên HTML tĩnh
DeepSeek xác nhận không thể tương tác SPA/JavaScript động, do đó **không xác nhận lỗi chức năng thực tế** ở Menu 1.2 và 1.3. Các nội dung của DeepSeek chỉ dùng làm khuyến nghị:
- vùng chạm nút khoảng 44×44px;
- tìm kiếm/lọc HSK rõ ràng;
- trình bày ví dụ theo cặp Hán – Pinyin – Việt;
- tăng khả năng đọc, focus bàn phím và responsive.
Không coi các đề xuất thay bảng màu tím/cam/kem của DeepSeek là lỗi bắt buộc. Giữ hệ màu hiện tại cho đến khi có bằng chứng rằng nó gây vấn đề.

### 1.3. Claude – phân tích mã nguồn và dữ liệu
Claude báo cáo đã chạy hàm JavaScript trên dữ liệu, phân tích JSON và chạy test; không thao tác trình duyệt thật. Snapshot Claude ghi commit `8a2c596` ngày 11/12/2026, trong khi báo cáo phát hành V43.0 trước đó ghi commit `8b9c97acd9b4576f913de9384815589151b6fe9e`. Vì vậy, trước khi sửa **phải đối chiếu từng phát hiện với origin/main hiện tại và build-info live**; không mặc định mã ở snapshot Claude trùng với main hiện hành.

Claude báo cáo:
- Hàm `findExactGloss()` có thể chọn nhầm nghĩa đầu tiên theo chữ + Pinyin, ví dụ 车 → “họ [Che1]”, 国 → “họ [Guo2]”, 百 → “họ [Bai3]”, 大学 → nghĩa Tứ thư; điều này cũng ảnh hưởng prompt AI và tìm theo nghĩa.
- 273/11.000 mục không khớp nghĩa với cách ghép hiện tại. Trong số này, báo cáo nêu 254 có ứng viên khi nới chuẩn hóa thanh điệu, 12 không có từ trong CVDICT, 2 trường hợp dạng shéi/shuí; các nhóm được nêu chưa giải thích hết 273 mục, nên phải tự phân loại phần còn lại, không suy đoán.
- Cơ chế AI: Claude không tìm thấy API công khai `window.BVTAiChat.open(prompt)` trong snapshot đã kiểm tra; nhánh fallback chỉ điền ô nhập và có nguy cơ ghi đè bản nháp. Cần xác minh lại widget thực tế hiện tại.
- ID 475 và 476 trong dữ liệu ngữ pháp có ví dụ có vẻ bị tách/cắt nhưng trạng thái vẫn là `completed`.
- Ghi chú trong Menu 1.3 có thể nói chưa có bản dịch/giải thích dù phần lớn bản ghi đã có tiếng Việt.
- Tệp nguồn/handover có thể chứa `PLACEHOLDER_WILL_REPLACE`; cần xác minh nguồn thật và quy trình tạo dữ liệu.
- Các điểm P2: số thứ tự ví dụ lặp; danh sách chọn cấu trúc chỉ hiển thị 80 mục; render nút làm mất focus; một số dạng Pinyin cần rà soát; prompt AI có thể gửi quá nhiều ví dụ (mục 476 có 69 ví dụ).

---

## 2. Quy tắc an toàn bắt buộc

1. Giữ nguyên phiên bản **V43.0** và tên **HỌC TIẾNG TRUNG BVT-V43.0**. Không sửa version, title, manifest version hoặc cache version trong các đợt này, trừ khi người dùng yêu cầu riêng.
2. Không sửa hoặc tái tạo hàng loạt dữ liệu nguồn HSK/CVDICT. Không đổi ID và không làm mất dữ liệu.
3. Bảo toàn các menu ngoài 1.2 và 1.3, đặc biệt AI chat đa năng dùng chung, Menu 3, Pinyin audio và các chức năng đã hoàn thiện.
4. Không gọi AI API thật trong test; dùng mock cho test mạng, nhưng phải có test logic thực của widget/public API và test tích hợp giữa caller với widget.
5. Không dùng “bỏ dấu toàn bộ rồi lấy kết quả đầu tiên” như cách sửa ghép nghĩa. Không chọn nghĩa mơ hồ một cách tự động.
6. Không xóa assertion hoặc hạ tiêu chuẩn test chỉ để làm CI xanh.
7. Mỗi đợt là một thay đổi nhỏ, có test riêng và báo cáo trước khi sang đợt kế tiếp. Không giao Cline làm tất cả các đợt trong một lần chạy.
8. Không commit hoặc push nếu chưa có yêu cầu rõ ràng ở lượt giao việc tương ứng. Không force-push.
9. Chỉ sửa phát hiện được xác nhận trên main hiện tại. Nếu lỗi không còn tồn tại, ghi “không tái hiện” và không thay đổi mã.
10. Mọi thay đổi dữ liệu ngữ pháp phải có bằng chứng đối chiếu và cập nhật progress/metadata đồng bộ.

---

## 3. Backlog theo thứ tự ưu tiên

### P0 – Phải xử lý trước

#### P0.1. Chọn nghĩa thông dụng chính xác cho từ vựng HSK (Menu 1.2)
**Bằng chứng từ Claude:** `findExactGloss()` có thể lấy dòng CVDICT đầu tiên, khiến nghĩa họ tên/biến thể/nghĩa cổ được chọn thay cho nghĩa thông dụng.

Ví dụ cần tái hiện và viết test:
- 车 (chē) → ưu tiên “xe”.
- 国 (guó) → ưu tiên “quốc gia”.
- 百 (bǎi) → ưu tiên “trăm”.
- 大学 (dàxué) → ưu tiên “đại học / trường đại học”.
- 和 (hé) → chọn đúng nghĩa theo từ loại/ngữ cảnh trong dữ liệu HSK, không chọn nhãn “biến thể cũ” nếu có nghĩa thông dụng phù hợp.

**Hướng sửa:**
- Phân tích toàn bộ candidate khớp chữ Hán + Pinyin thay vì lấy ngay candidate đầu.
- Ưu tiên nghĩa từ vựng thông dụng, đúng từ loại/ngữ cảnh HSK.
- Hạ điểm hoặc loại khỏi lựa chọn nghĩa chính các nhãn rõ ràng như “họ [”, “biến thể”, “LT:” khi có candidate thông dụng khác.
- Không xóa các nghĩa phụ khỏi từ điển; chỉ chọn nghĩa chính phù hợp cho thẻ HSK.
- Nếu vẫn có nhiều candidate mơ hồ, hiển thị trạng thái cần rà soát thay vì đoán.
- Dùng cùng nghĩa chính đã chọn cho thẻ từ, tìm kiếm nghĩa và prompt Hỏi AI.
- Tìm kiếm từ điển đầy đủ vẫn phải cho phép người dùng xem các nghĩa khác.

**Điều kiện PASS:**
- Có test hồi quy cho ít nhất 5 từ nêu trên.
- Không làm sai các từ đa âm/đa nghĩa đã đúng.
- Tìm “xe” có thể tìm được 车 sau khi dữ liệu nghĩa chính được chuẩn hóa.
- Prompt AI nhận đúng nghĩa chính.
- Test dùng dữ liệu fixture/nguồn thực thích hợp, không mock kết quả của chính hàm đang kiểm thử.

### P1 – Lỗi chức năng và dữ liệu quan trọng

#### P1.1. Khớp nghĩa cho 273 từ chưa khớp
**Bằng chứng Claude:** 273/11.000; 254 có thể có candidate khi nới chuẩn hóa; 12 chưa thấy trong CVDICT; 2 dạng shéi/shuí; còn các trường hợp chưa phân loại.

**Hướng sửa:**
- Sau exact match, thử quy tắc chuẩn hóa Pinyin có kiểm soát: thanh nhẹ, biến điệu 不/一, 儿化 và biến thể shéi/shuí.
- Không bỏ dấu thanh rồi lấy candidate đầu tiên nếu có nhiều từ đồng âm.
- Chỉ tự khớp khi chữ Hán và ngữ cảnh không mơ hồ; còn lại đưa vào danh sách review.
- Tạo báo cáo trước/sau: số khớp exact, số khớp theo từng quy tắc, số không có candidate và số mơ hồ.
- Ghi rõ phân loại tất cả 273 bản ghi; không được để số liệu cộng thiếu hoặc không giải thích.

**Điều kiện PASS:** Không giảm độ chính xác của các mục đã khớp đúng; các trường hợp mơ hồ không bị gán nghĩa tùy tiện; có test cho từng quy tắc chuẩn hóa.

#### P1.2. Sửa cơ chế mở và gửi câu hỏi AI dùng chung cho Menu 1.2 và 1.3
**Bằng chứng Claude:** Snapshot kiểm tra không tìm thấy public API `window.BVTAiChat.open(prompt)`; fallback có thể chỉ điền nội dung vào input, chưa gửi và có nguy cơ ghi đè bản nháp.

**Yêu cầu:**
- Đầu tiên đọc toàn bộ `bvt-ai-chat-widget.js`, `hsk-dictionary.js`, `hsk-grammar-browser.js`; xác nhận API hiện tại trên origin/main.
- Nếu đúng là thiếu API, tạo một API công khai phù hợp, ví dụ `window.BVTAiChat.ask(prompt)` hoặc tên thống nhất khác.
- API phải mở widget và gửi prompt vào đúng luồng hội thoại hiện có, không tạo chatbot/API mới.
- Không ghi đè nội dung người dùng đang soạn. Xác định hành vi rõ ràng: giữ bản nháp hoặc bảo toàn bản nháp trước khi gửi prompt từ menu.
- Xử lý widget chưa tải, đang khởi tạo hoặc lỗi; hiển thị thông báo có thể hiểu được.
- Cả Menu 1.2 và 1.3 gọi cùng một API công khai.
- Không gửi request AI thật trong automated tests.

**Điều kiện PASS:** Có unit test cho API thực của widget và integration test caller → widget; kiểm tra prompt đúng từ/đúng cấu trúc, không mất draft, không nhân đôi message/event.

#### P1.3. Tái hiện và sửa lỗi khởi tạo từ điển
**Bằng chứng Grok:** Khi vào Menu 1.2 lần đầu, có thông báo `Cannot set properties of null`; báo cáo chưa nêu chính xác selector/stack.

**Hướng sửa:**
- Tái hiện trên main hiện tại, thu thập stack trace và selector null.
- Kiểm tra thứ tự khởi tạo DOM, event listener và tải dữ liệu.
- Thêm guard đúng chỗ, không chỉ che thông báo lỗi.
- Kiểm thử vào Menu 1.2 lần đầu, tải lại, chuyển qua menu khác rồi quay lại, tải dữ liệu chậm/lỗi và dùng nút thử lại nếu có.

**Điều kiện PASS:** Không còn exception; trạng thái loading/error/retry hợp lý; dữ liệu từ vựng vẫn được tải đầy đủ.

#### P1.4. Rà soát bản ghi ngữ pháp ID 475 và 476
**Bằng chứng Claude:** ID 475 có ví dụ 1/2 nghi là câu bị tách; ID 476 có ví dụ 14 bị cắt, phần tiếp theo nằm ở ví dụ 15; cả hai vẫn `completed`.

**Hướng sửa:**
- Đọc toàn bộ hai record từ dữ liệu hiện hành và đối chiếu cấu trúc câu, Pinyin, bản dịch.
- Chỉ ghép ví dụ khi có bằng chứng chắc chắn chúng là cùng một câu.
- Nếu chưa có căn cứ hoàn chỉnh, chuyển record sang `needs_review`, ghi lý do và giữ nguyên dữ liệu chưa chắc chắn.
- Cập nhật file progress/metadata và số đếm completed/needs_review đồng bộ.
- Không tự ý sửa hàng loạt các record khác.

**Điều kiện PASS:** Không còn câu ví dụ bị cắt mà vẫn được ghi completed; số liệu tiến độ khớp với dữ liệu.

#### P1.5. Sửa ghi chú tiếng Việt và xác minh nguồn dữ liệu ngữ pháp
- Kiểm tra nội dung ghi chú hiện trên Menu 1.3. Nếu nói “chưa có bản dịch/giải thích tiếng Việt” trong khi dữ liệu hiện có đã chứa tiếng Việt, sửa thành mô tả chính xác.
- Tìm tất cả placeholder `PLACEHOLDER_WILL_REPLACE`, xác minh file nguồn, script tải/tạo dữ liệu, repo và commit nguồn thực tế.
- Xác định 7 mục thiếu nhãn nguồn gốc; chỉ điền khi có bằng chứng. Không tự tạo nguồn.
- Nếu dữ liệu được tạo từ nguồn ngoài, cố định nguồn/commit hoặc checksum phù hợp để lần tái tạo sau có thể lặp lại.
- Không tải hoặc thay thế toàn bộ dataset trong đợt này khi chưa được duyệt.

**Điều kiện PASS:** Không còn placeholder bị hiểu nhầm là nguồn thật; ghi chú trên giao diện đúng thực tế; nguồn và các mục chưa rõ được ghi rõ.

### P2 – Cải thiện trải nghiệm và tính nhất quán

#### P2.1. Nút hành động ở Menu 1.2 và 1.3
- Tăng cỡ chữ nút từ mức rất nhỏ theo Grok báo cáo lên khoảng 12–13px hoặc phù hợp với thiết kế thực tế.
- Mobile ưu tiên vùng chạm tối thiểu 44×44px, khoảng cách hai nút từ 8px trở lên.
- Giữ phân biệt Tra từ điển và Hỏi AI.
- Giữ bảng màu hiện tại: Hán đỏ, Pinyin xanh dương, nghĩa Việt xanh lá, accent teal. Không đổi toàn bộ sang palette tím/cam/kem.
- Kiểm tra trạng thái hover/focus/active và tương phản.

#### P2.2. Menu 1.3 – bộ lọc HSK và danh sách 80/593
- Đánh giá bộ lọc cấp HSK nhanh tương tự Menu 1.2.
- Nếu danh sách chọn cấu trúc chỉ render 80 mục đầu, hiển thị rõ “80/593” và hướng dẫn gõ để lọc; hoặc thiết kế tải thêm/phân trang.
- Không để người học hiểu nhầm chỉ có 80 cấu trúc.
- Giữ khả năng tìm kiếm toàn bộ 593 mục.

#### P2.3. Menu 1.3 – định dạng ví dụ và focus
- Kiểm tra lỗi số thứ tự lặp `1. 1.`; chỉ sửa khi tái hiện được, tránh áp dụng CSS làm mất số ở vị trí khác.
- Bảo toàn focus bàn phím khi bộ lọc/nút cấp độ render lại.
- Chuẩn hóa các trường Pinyin cần rà soát như ID 103 (`ne4, ba2`) và ID 66 (`……`) sau khi đối chiếu, không sửa tự động theo một quy tắc chung.
- Thu gọn ví dụ dài: có thể hiển thị một số ví dụ đầu và nút xem thêm.

#### P2.4. Giới hạn ngữ cảnh gửi AI
- Với record có rất nhiều ví dụ (Claude nêu ID 476 có 69 ví dụ), chỉ gửi cấu trúc, giải thích và một số ví dụ đại diện (ví dụ tối đa 3–5).
- Không gửi prompt quá dài; cho phép người học hỏi tiếp để xem thêm ví dụ.
- Không bỏ mất thông tin cốt lõi của cấu trúc.

#### P2.5. Từ vựng – trạng thái luyện tập và bộ lọc
- Kiểm tra HSK 1 chỉ đưa 290/300 mục vào bộ luyện tập; xác định chính xác 10 mục bị loại và lý do.
- Hiển thị danh sách/giải thích các từ bị loại, không chỉ hiển thị số lượng.
- Cân nhắc lựa chọn “Tất cả cấp độ” trong Menu 1.2 và mở khóa tìm kiếm khi phù hợp.
- Không thay đổi quy tắc luyện tập cho đến khi xác định vì sao 10 mục bị loại.

#### P2.6. Responsive và điều hướng trên mobile
- Kiểm tra 360×800, 390×844, 768×1024 và desktop.
- Cân nhắc giảm không gian header/sidebar theo Grok; không tự thay đổi điều hướng chung nếu chưa chứng minh có vấn đề.
- Tránh sticky header/filter làm giảm diện tích đọc hoặc tạo hai vùng cuộn.
- Không tràn ngang, không che nút, không cắt chữ Hán/Pinyin.

---

## 4. Lộ trình thực hiện cho Cline – từng đợt độc lập

**Không chạy tất cả trong một prompt.** Mỗi đợt một lần giao việc, một diff nhỏ, test xong mới sang đợt tiếp theo.

| Đợt | Nội dung | Ưu tiên | Test tối thiểu |
|---|---|---|---|
| 0 | Audit baseline hiện tại; xác nhận SHA main/live, tái hiện lỗi; chưa sửa code | Bắt buộc | git status, build-info, test baseline |
| 1 | Chọn nghĩa chính xác cho 车/国/百/大学/和; dùng nghĩa đó cho thẻ, search và AI prompt | P0 | test fixture thật cho 5 từ; test search/prompt |
| 2 | Khớp nghĩa nới có kiểm soát cho 273 mục | P1 | báo cáo phân loại 273; test thanh nhẹ/不/一/儿化/shéi-shuí/đa âm |
| 3 | API AI chat dùng chung; mở và gửi prompt; bảo toàn draft | P1 | unit test widget + integration 1.2/1.3, không gọi AI thật |
| 4 | Khắc phục lỗi khởi tạo Menu 1.2 | P1 | load lần đầu, reload, chuyển menu, retry/error |
| 5 | Rà ID 475/476, tiến độ, ghi chú và provenance nguồn | P1 | data validation, progress consistency, source trace |
| 6 | Các cải tiến P2: nút, lọc HSK, 80/593, đánh số, focus, Pinyin, prompt length, 10 từ bị loại, responsive | P2 | test liên quan + kiểm tra trình duyệt nếu có |

### Quy tắc kết thúc mỗi đợt
Cline phải báo:
1. Phát hiện nào đã xác nhận trên main hiện tại.
2. Những file đã sửa.
3. Test đã chạy và kết quả.
4. Dữ liệu được bảo toàn ra sao.
5. Điểm nào còn cần người duyệt.
6. Không tự chuyển sang đợt tiếp theo.
7. Không tự commit/push nếu chưa được yêu cầu.

---

## 5. Checklist phát hành cuối

Chỉ coi backlog hoàn tất khi:
- Từ HSK cơ bản hiển thị nghĩa thông dụng đúng; trường hợp mơ hồ được gắn review.
- Tìm kiếm theo nghĩa khớp kết quả hợp lý.
- AI Menu 1.2/1.3 gửi đúng prompt qua cùng widget, không ghi đè draft.
- Menu 1.2 tải ổn định, không có exception khởi tạo.
- ID 475/476 và progress phản ánh đúng tình trạng câu ví dụ.
- Nguồn dữ liệu và ghi chú được mô tả trung thực.
- Các cải tiến P2 được kiểm tra trên desktop/tablet/mobile.
- Bộ test phản ánh hành vi thực, không chỉ mock API caller.
- Bốn bộ dữ liệu trọng yếu không bị sửa ngoài phạm vi được duyệt.
- Ứng dụng vẫn là **HỌC TIẾNG TRUNG BVT-V43.0**.

**Ghi nhớ:** Đây là backlog QA sau phát hành V43.0, không phải yêu cầu tạo V43.1. Mọi sửa chữa đều phải có kiểm thử và được duyệt riêng theo từng đợt.
