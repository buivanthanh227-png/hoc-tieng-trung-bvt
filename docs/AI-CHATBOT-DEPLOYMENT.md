# BVT AI Tutor — Trợ lý AI Học Tiếng Trung!

Gói triển khai độc lập cho chatbot nổi của ứng dụng Học Tiếng Trung BVT.

## Thành phần

- \`bvt-ai-chat-widget.js\`: giao diện chatbot chạy trong Shadow DOM, không dùng framework và không truy cập API key.
- \`bvt-ai-chat-worker.js\`: Cloudflare Worker gọi Gemini API.
- Widget lưu lịch sử trên trình duyệt hiện tại; người học có thể xóa hội thoại. Không yêu cầu đăng nhập.

## Mô hình AI

Mặc định dùng \`gemini-3.8-flash\`. Có thể thay bằng model Gemini Flash đang được hỗ trợ bằng biến môi trường \`GEMINI_MODEL\`. Kiểm tra model và hạn mức thực tế trong Google AI Studio trước khi phát hành.

## Triển khai Cloudflare Worker

1. Vào Cloudflare Dashboard → Workers & Pages → Create → Worker.
2. Đặt tên ví dụ \`bvt-ai-tutor\`.
3. Dán nội dung \`bvt-ai-chat-worker.js\` vào Worker editor và Deploy.
4. Mở Settings → Variables and Secrets:
   - Thêm Secret \`GEMINI_API_KEY\` với khóa lấy từ Google AI Studio.
   - Thêm biến \`GEMINI_MODEL\` = \`gemini-3.8-flash\` (có thể bỏ qua để dùng mặc định).
   - Thêm biến \`ALLOWED_ORIGIN\` = \`https://buivanthanh227-png.github.io\`.
5. Trong Worker Settings → Bindings, thêm Rate Limiting binding:
   - Variable name: \`CHAT_RATE_LIMITER\`
   - Namespace ID: tạo một namespace riêng theo hướng dẫn của Cloudflare Dashboard.
   - Limit: 15 requests / 60 seconds.
   Đây là giới hạn tốc độ chống spam, không phải quota ngày. Giới hạn của Cloudflare có tính gần đúng theo từng vị trí mạng.
6. Deploy lại Worker và kiểm tra endpoint bằng một POST có Origin chính xác của GitHub Pages.
7. Ghi lại URL Worker dạng \`https://bvt-ai-tutor.<ten-tai-khoan>.workers.dev\`.

Không gửi GEMINI_API_KEY vào GitHub, file JS, HTML hoặc tin nhắn công khai. Nên đặt giới hạn chi tiêu/cảnh báo trong Google AI Studio/Cloud Billing. “Không giới hạn lượt hỏi/ngày” không có nghĩa là không có giới hạn của Gemini, Cloudflare hoặc ngân sách.

## Kết nối widget với Worker

Khi widget đã được tích hợp vào BVT, cấu hình endpoint bằng:

\`\`\`js
window.BVT_AI_CHAT_CONFIG = {
  endpoint: "https://bvt-ai-tutor.<ten-tai-khoan>.workers.dev",
  title: "Trợ lý AI Học Tiếng Trung!"
};
\`\`\`

Thay URL ví dụ bằng URL Worker thực tế. Widget gửi POST JSON gồm \`message\`, tối đa 8 lượt lịch sử gần nhất và ngữ cảnh menu đang mở. Không gửi dữ liệu cá nhân, thông tin tài khoản hay nội dung từ các ô nhập khác.

## Kiểm thử trước khi phát hành

- Mở chatbot ở trang chính và trang luyện số độc lập.
- Kiểm tra đóng/mở, nút gợi ý, Enter, Shift+Enter, xóa lịch sử.
- Kiểm tra iPhone Safari, Android Chrome, tablet và desktop.
- Kiểm tra lỗi 400/403/429/502/503, mất mạng và timeout.
- Xác nhận API key không xuất hiện trong HTML, JS tải về hoặc DevTools Network.
- Kiểm tra chatbot không chặn thao tác hoặc thay đổi CSS của 17 menu.

## Tích hợp GitHub Pages

Service Worker của nhánh tính năng chèn widget vào trang chính và cache asset riêng. Widget dùng Shadow DOM để cách ly CSS/DOM khỏi ứng dụng hiện tại. Sau khi Worker Gemini đã được triển khai, cập nhật giá trị `endpoint` ở đầu tệp `bvt-ai-chat-widget.js` bằng URL Worker thực tế; không đặt API key ở đây. Sau đó chạy regression tests và deploy GitHub Pages. Không sửa trực tiếp logic của 17 menu.
