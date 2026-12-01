# Tổng quan chức năng 17 menu và Trợ Lý AI Đa Năng

**Ngày cập nhật:** 01/12/2026  
**Repo:** `buivanthanh227-png/hoc-tieng-trung-bvt`  
**Mục đích:** ghi nhận chức năng người học có thể tìm thấy trên giao diện, để cập nhật README và nội dung giới thiệu. Đây là bản tổng quan đơn giản, **không phải kiểm toán lỗi**, không thay thế việc kiểm tra từng luồng trên thiết bị thật.

## 17 menu theo giao diện

| STT | Menu | Chức năng khái quát |
|---:|---|---|
| 1 | Từ điển tiếng Trung | Tra chữ Hán, Pinyin hoặc nghĩa; mở công cụ phân tích bộ thủ/thành phần chữ từ kết quả từ điển. |
| 2 | Nhận diện chữ Hán bằng hình ảnh | Đưa ảnh vào để nhận diện chữ Trung bằng OCR. |
| 3 | Dịch nhanh Việt ⇄ Trung | Tra cứu/dịch hai chiều, đối chiếu chữ Hán và Pinyin, xem các phương án và chi tiết kết quả. |
| 4 | Dịch nhanh Việt ⇄ Trung bằng giọng nói | Dùng lời nói làm đầu vào cho quy trình dịch Việt–Trung. |
| 5 | Luyện viết Việt → Trung | Thực hành chuyển nội dung/câu tiếng Việt sang tiếng Trung. |
| 6 | Luyện viết Trung → Việt | Thực hành hiểu và chuyển nội dung/câu tiếng Trung sang tiếng Việt. |
| 7 | Luyện viết Hán tự | Thực hành viết chữ Hán theo hướng dẫn hiển thị. |
| 8 | Luyện đọc chữ Hán | Hỗ trợ đọc chữ/câu và nghe phát âm. |
| 9 | Ghép câu luyện phản xạ tiếng Trung | Sắp xếp các phần câu để rèn phản xạ cấu trúc. |
| 10 | Luyện tập từ vựng tiếng Trung | Thực hành và ôn từ vựng. |
| 11 | Luyện số tiếng Trung | Thực hành số và cách đọc số bằng tiếng Trung. |
| 12 | Danh sách bộ thủ tiếng Trung | Học 214 bộ thủ với hình minh họa, phiên âm, nghĩa và điều hướng bộ thủ trước/sau. |
| 13 | Tài liệu lưu trữ của riêng bạn | Khu vực lưu trữ/quản lý tài liệu cá nhân trong ứng dụng. |
| 14 | Dịch hình ảnh đa ngôn ngữ | Nhận diện nội dung trong ảnh và hỗ trợ dịch giữa các ngôn ngữ. |
| 15 | Dịch giọng nói đa ngôn ngữ | Nhận diện lời nói và hỗ trợ dịch đa ngôn ngữ. |
| 16 | Luyện nghe phiên âm tiếng Trung | Nghe và luyện thanh mẫu, vận mẫu, âm tiết Pinyin và thanh điệu. |
| 17 | Thử thách nhớ mặt chữ Hán | Luyện ghi nhớ/nhận diện mặt chữ Hán. |

Tên menu được lấy từ nhãn điều hướng của `index.html`; phần mô tả là tóm tắt chức năng, không diễn giải như cam kết hỗ trợ mọi thiết bị/ngôn ngữ.

## Điểm nhấn dành cho người học

### Menu 1: tra cứu và nhìn cấu tạo chữ

Menu 1 kết hợp từ điển Trung–Việt với thao tác mở phân tích bộ thủ/thành phần chữ từ thẻ kết quả. Bộ phân tích chuẩn hóa các dạng/biến thể bộ thủ để đối chiếu với mục chuẩn, giúp người học có thêm gợi ý khi tìm hiểu cấu tạo chữ. Có thể dùng cùng Menu 12 để xem bộ thủ trong hệ 214 mục, kèm hình, phiên âm, nghĩa và chuyển tuần tự giữa các mục. Phân tích thành phần chữ là gợi ý học tập, không đồng nghĩa với giải thích tự nguyên học thuật.

Các test liên quan có trong `qa-tests/menu1-radical-analysis.test.cjs` và `qa-tests/radical-study-navigation.test.cjs`; test hình minh họa có trong `qa-tests/radical-art-audit.test.cjs`.

### Menu 3: tra/dịch và đối chiếu phương án

Menu 3 phục vụ tra/dịch Việt–Trung và Trung–Việt. Các phần nâng cấp thể hiện trong test gồm đối chiếu/segmentation Pinyin và thanh điệu, hiển thị kết quả theo trang, ưu tiên nghĩa câu đã được xác minh thay vì ghép nghĩa rời, mở modal chi tiết chữ Hán–Pinyin–nghĩa, cùng thao tác sao chép và phát âm từng trường.

Các nhóm test liên quan gồm `qa-tests/menu3-source-matching.test.cjs`, `qa-tests/menu3-unified-render.test.cjs`, `qa-tests/menu3-composition-meaning.test.cjs`, `qa-tests/menu3-speech-isolation.test.cjs` và `qa-tests/menu3-pinyin-hotfix.test.cjs`.

### Boxchat: Trợ Lý AI Đa Năng

Boxchat là lối hỗ trợ hỏi đáp bổ sung cho các menu học tập. Giao diện giới thiệu hỗ trợ giải thích, dịch, học tiếng Trung và phân tích ảnh/tài liệu; người dùng có thể gửi câu hỏi, ảnh hoặc một số loại tệp, xem lại lịch sử, sao chép câu trả lời và trả lời tiếp từ một câu trả lời trước. Trong cập nhật giao diện ngày 01/12/2026, tiêu đề/avatar trong khung chat được tăng kích thước và nút launcher đổi sang logo có nền trong suốt.

Cần kết nối dịch vụ AI để nhận câu trả lời; nội dung AI có thể sai và cần được kiểm tra khi dùng cho mục đích quan trọng. Các test hộp thoại và trạng thái có trong `qa-tests/ai-chatbot*.test.cjs`; giao diện launcher/header có các assertions trong `qa-tests/sw.test.cjs`.

## Kiểm chứng thực hiện trong lần cập nhật tài liệu

- `node --test qa-tests/*.test.cjs`: **113/113 test đạt, 0 lỗi**.
- Smoke test Chromium desktop (1440×900) và mobile (390×844): ảnh launcher tải ở kích thước 1200×448, bản ảnh có alpha; launcher nền trong suốt; tiêu đề lần lượt 25 px/22 px, avatar 54 px/50 px; thao tác mở/đóng khung chat đạt.
- Commit triển khai chatbot gần nhất: `340dd4e148841f4c151fbf4130e0cacdb6016688`; workflow Pages: [GitHub Actions](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/46562822663).

## Giới hạn

Đây là tổng quan tính năng và cập nhật tài liệu theo yêu cầu, không phải kiểm tra lỗi 17 menu. Regression tests bao phủ một số logic được chọn; smoke test giao diện chỉ chạy trên Chromium desktop/mobile. Chưa thực hiện walkthrough từng thao tác trên Safari/iOS, Android, camera, microphone, thiết bị đọc màn hình hay mọi endpoint bên ngoài. Các chức năng phụ thuộc dịch vụ, mạng và quyền thiết bị có thể khác nhau theo môi trường.
