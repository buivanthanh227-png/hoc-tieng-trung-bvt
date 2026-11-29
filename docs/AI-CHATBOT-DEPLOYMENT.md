# BVT AI Tutor — Trợ lý AI Học Tiếng Trung!

Gói triển khai độc lập cho chatbot nổi của ứng dụng Học Tiếng Trung BVT.

## Thành phần

- `bvt-ai-chat-widget.js`: giao diện chatbot chạy trong Shadow DOM, không dùng framework và không truy cập API key.
- `bvt-ai-chat-worker.js`: Cloudflare Worker gọi Gemini API.
- Widget lưu lịch sử trên trình duyệt hiện tại; người học có thể xóa hội thoại. Không yêu cầu đăng nhập.

## Mô hình AI

Mặc định dùng `gemini-3.5-flash-lite`. Có thể thay bằng model Gemini Flash đang được hỗ trợ bằng biến môi trường `GEMINI_MODEL`. Kiểm tra model và hạn mức thực tế trong Google AI Studio trước khi phát hành.

## Triển khai Cloudflare Worker

1. Vào Cloudflare Dashboard → Workers & Pages → Create → Worker.
2. Đặt tên ví dụ `bvt-ai-tutor`.
3. Dán nội dung `bvt-ai-chat-worker.js` vào Worker editor và Deploy.
4. Mở Settings → Variables and Secrets:
   - Thêm Secret `GEMINI_API_KEY` với khóa lấy từ Google AI Studio.
   - Thêm biến `GEMINI_MODEL` = `gemini-3.5-flash-lite` (có thể bỏ qua để dùng mặc định).
   - Thêm biến `ALLOWED_ORIGIN` = `https://buivanthanh227-png.github.io`.
5. Trong Worker Settings → Bindings, thêm Rate Limiting binding:
   - Variable name: `CHAT_RATE_LIMITER`
   - Namespace ID: tạo một namespace riêng theo hướng dẫn của Cloudflare Dashboard.
   - Limit: 20 requests / 60 seconds.
   Đây là giới hạn tốc độ chống spam, không phải quota ngày. Giới hạn của Cloudflare có tính gần đúng theo từng vị trí mạng.
6. Deploy lại Worker và kiểm tra endpoint bằng một POST có Origin chính xác của GitHub Pages.
7. Ghi lại URL Worker dạng `https://bvt-ai-tutor.<ten-tai-khoan>.workers.dev`.

Không gửi GEMINI_API_KEY vào GitHub, file JS, HTML hoặc tin nhắn công khai. Nên đặt giới hạn chi tiêu/cảnh báo trong Google AI Studio/Cloud Billing. “Không giới hạn lượt hỏi/ngày” không có nghĩa là không có giới hạn của Gemini, Cloudflare hoặc ngân sách.

## Kết nối widget với Worker

Khi widget đã được tích hợp vào BVT, cấu hình endpoint bằng:

```js
window.BVT_AI_CHAT_CONFIG = {
  endpoint: "https://bvt-ai-tutor.<ten-tai-khoan>.workers.dev",
  title: "Trợ lý AI Học Tiếng Trung!"
};
```

Thay URL ví dụ bằng URL Worker thực tế. Widget gửi POST JSON gồm `message`, tối đa 6 tin nhắn lịch sử gần nhất (được rút gọn theo giới hạn ký tự) và ngữ cảnh menu đang mở. Nếu Gemini từ chối ngữ cảnh hội thoại bằng lỗi 400, Worker tự thử lại một lần chỉ với câu hỏi mới nhất. Không gửi dữ liệu cá nhân, thông tin tài khoản hay nội dung từ các ô nhập khác.

## Cập nhật chatbot sau khi chỉnh sửa

GitHub Pages và Cloudflare Worker là hai phần triển khai riêng. Khi thay đổi `bvt-ai-chat-widget.js`, GitHub Actions sẽ triển khai giao diện mới lên Pages. Khi thay đổi `bvt-ai-chat-worker.js`, cần cập nhật mã Worker tại Cloudflare Dashboard → Workers & Pages → `bvt-ai-tutor` → Edit code → dán toàn bộ nội dung file mới → Deploy. Không thay đổi hoặc xóa Secret `GEMINI_API_KEY` và binding `CHAT_RATE_LIMITER` hiện có.

## Kiểm thử trước khi phát hành

- Mở chatbot ở trang chính và trang luyện số độc lập.
- Kiểm tra đóng/mở, nút gợi ý, Enter, Shift+Enter, xóa lịch sử.
- Kiểm tra iPhone Safari, Android Chrome, tablet và desktop.
- Kiểm tra lỗi 400/403/429/502/503, mất mạng và timeout.
- Xác nhận API key không xuất hiện trong HTML, JS tải về hoặc DevTools Network.
- Kiểm tra chatbot không chặn thao tác hoặc thay đổi CSS của 17 menu.

## Tích hợp GitHub Pages

Service Worker của nhánh tính năng chèn widget vào trang chính và cache asset riêng. Widget dùng Shadow DOM để cách ly CSS/DOM khỏi ứng dụng hiện tại. Endpoint của Cloudflare Worker đã được cấu hình sẵn trong `bvt-ai-chat-widget.js` là `https://bvt-ai-tutor.buivanthanh227.workers.dev`; API key chỉ nằm trong Cloudflare Secret. Trước khi phát hành, chạy regression tests trên nhánh tính năng, đồng bộ nhánh với `main` mới nhất, rồi mới triển khai GitHub Pages. Không sửa trực tiếp logic của 17 menu.


## Dữ liệu và quyền riêng tư

- Lịch sử hội thoại của widget được lưu trong localStorage của trình duyệt hiện tại; người dùng có thể xóa bằng nút **Xóa hội thoại**. Không có cơ chế đồng bộ giữa các thiết bị ở bản đầu.
- Không gửi mật khẩu, số điện thoại, địa chỉ, thông tin tài chính hoặc dữ liệu nhạy cảm vào chatbot.
- Theo điều khoản Gemini API, dữ liệu gửi qua Free Tier có thể được Google sử dụng để cải thiện sản phẩm; Paid Tier có điều kiện xử lý dữ liệu khác. Nếu triển khai cho người dùng rộng rãi hoặc xử lý nội dung riêng tư, hãy xem chính sách dữ liệu và cân nhắc Paid Tier trước khi bật dịch vụ.
- CORS chỉ kiểm soát trình duyệt; nó không phải xác thực người dùng và không ngăn được gọi API trực tiếp bằng script. Rate limit theo IP giảm spam nhưng có tính gần đúng và có thể gom nhiều người dùng chung mạng di động vào cùng một hạn mức. Có thể bổ sung Turnstile hoặc Durable Objects nếu lưu lượng tăng.
