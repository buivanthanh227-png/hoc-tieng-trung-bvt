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
7. Ghi lại URL Worker dạng `https://bvt-ai-tutor.buivanthanh227.workers.dev`.

Không gửi GEMINI_API_KEY vào GitHub, file JS, HTML hoặc tin nhắn công khai. Nên đặt giới hạn chi tiêu/cảnh báo trong Google AI Studio/Cloud Billing. “Không giới hạn lượt hỏi/ngày” không có nghĩa là không có giới hạn của Gemini, Cloudflare hoặc ngân sách.

## Kết nối widget với Worker

Khi widget đã được tích hợp vào BVT, cấu hình endpoint bằng:

```js
window.BVT_AI_CHAT_CONFIG = {
  endpoint: "https://bvt-ai-tutor.buivanthanh227.workers.dev",
  title: "Trợ lý AI Học Tiếng Trung!"
};
```

Thay URL ví dụ bằng URL Worker thực tế. Widget gửi POST JSON gồm `message`, tối đa 6 tin nhắn lịch sử gần nhất (được rút gọn theo giới hạn ký tự) và ngữ cảnh menu đang mở. Nếu Gemini từ chối ngữ cảnh hội thoại bằng lỗi 400, Worker tự thử lại một lần chỉ với câu hỏi mới nhất. Không gửi dữ liệu cá nhân, thông tin tài khoản hay nội dung từ các ô nhập khác.

## Triển khai Worker tự động qua GitHub Actions

Workflow `.github/workflows/deploy-cloudflare-worker.yml` sẽ tự chạy khi có commit lên `main` làm thay đổi `bvt-ai-chat-worker.js`, `wrangler.toml` hoặc chính workflow; cũng có thể chạy thủ công bằng **Actions → Deploy Cloudflare Worker → Run workflow**.

### Cấu hình một lần

1. Trong Cloudflare Dashboard, mở **My Profile → API Tokens → Create Token**. Tạo token tùy chỉnh chỉ cấp quyền **Account → Workers Scripts → Edit** và giới hạn đúng tài khoản Cloudflare chứa Worker BVT. Không dùng Global API Key.
2. Trong GitHub repo, mở **Settings → Secrets and variables → Actions**.
3. Tạo hai **Repository secrets**:
   - `CLOUDFLARE_API_TOKEN`: token vừa tạo.
   - `CLOUDFLARE_ACCOUNT_ID`: Account ID của tài khoản Cloudflare chứa Worker.
4. Tạo một **Repository variable**:
   - `CLOUDFLARE_RATE_LIMIT_NAMESPACE_ID`: namespace ID hiện đang gắn với binding `CHAT_RATE_LIMITER` của Worker `bvt-ai-tutor`. Lấy đúng giá trị trong Cloudflare Dashboard → Worker → Settings → Bindings. Không tự đoán hoặc thay bằng ID khác.
5. Giữ nguyên Cloudflare Secret `GEMINI_API_KEY` và binding `CHAT_RATE_LIMITER` đang hoạt động. Workflow chỉ triển khai mã/config Worker, không đưa Gemini key vào GitHub.
6. Sau khi lưu đủ 3 giá trị, vào **Actions → Deploy Cloudflare Worker → Run workflow** để chạy lần đầu. Kiểm tra kết quả màu xanh trước khi coi là đã triển khai thành công.

Workflow kiểm tra namespace ID đã được cung cấp, thay giá trị mẫu trong cấu hình bằng namespace ID bạn lưu trong GitHub variable, rồi chạy Wrangler deploy. Nếu thiếu biến hoặc secret, job sẽ dừng thay vì triển khai cấu hình thiếu rate limiter.

### Quyền và bảo mật

- Không dán API Token, Account ID hoặc Gemini API Key vào cuộc trò chuyện.
- API Token chỉ cần quyền sửa Worker trong đúng Cloudflare Account; không cấp quyền quản trị DNS hoặc tài khoản.
- Nếu token bị lộ, thu hồi ngay trong Cloudflare và tạo token mới.
- GitHub Actions chỉ hiển thị trạng thái triển khai; không in token ra log.

### Cập nhật chatbot sau khi chỉnh sửa

GitHub Pages và Cloudflare Worker là hai phần triển khai riêng. Khi thay đổi `bvt-ai-chat-widget.js`, GitHub Actions Pages triển khai giao diện. Khi thay đổi `bvt-ai-chat-worker.js` hoặc `wrangler.toml`, workflow Cloudflare ở trên sẽ triển khai Worker sau khi các Secrets/Variables đã được cấu hình.

## Chẩn đoán lỗi Gemini FAILED_PRECONDITION

Worker phân biệt nguyên nhân từ thông báo lỗi gốc của Gemini thay vì mặc định coi mọi HTTP 400 là sai định dạng câu hỏi. Với `FAILED_PRECONDITION`, phản hồi chẩn đoán được phân loại thành vị trí mạng không được hỗ trợ, Billing/thanh toán, dự án bị hạn chế, quyền API key hoặc điều kiện chưa xác định. Thông báo chi tiết được giới hạn độ dài và che mẫu API key; log không ghi nội dung câu hỏi/hội thoại hoặc giá trị Secret. Nếu nguyên nhân là vị trí mạng, cần kiểm tra địa chỉ egress của Worker và thông báo vị trí Google nhận diện; không tự động bật Billing hoặc đổi model khi chưa có bằng chứng.

## Kiểm thử trước khi phát hành

- Mở chatbot ở trang chính và trang luyện số độc lập.
- Kiểm tra đóng/mở, nút gợi ý, Enter, Shift+Enter, xóa lịch sử.
- Kiểm tra iPhone Safari, Android Chrome, tablet và desktop.
- Kiểm tra lỗi 400/403/429/502/503, mất mạng và timeout.
- Xác nhận API key không xuất hiện trong HTML, JS tải về hoặc DevTools Network.
- Kiểm tra chatbot không chặn thao tác hoặc thay đổi CSS của 17 menu.

## Tích hợp GitHub Pages

Service Worker của nhánh tính năng chèn widget vào trang chính và cache asset riêng. Widget dùng Shadow DOM để cách ly CSS/DOM khỏi ứng dụng hiện tại. Endpoint mặc định của Worker trong `bvt-ai-chat-widget.js` là `https://bvt-ai-tutor.buivanthanh227.workers.dev`; API key chỉ nằm trong Cloudflare Secret. Trước khi phát hành, chạy regression tests trên nhánh tính năng, đồng bộ nhánh với `main` mới nhất, rồi mới triển khai GitHub Pages. Không sửa trực tiếp logic của 17 menu.


## Dữ liệu và quyền riêng tư

- Lịch sử hội thoại của widget được lưu trong localStorage của trình duyệt hiện tại; người dùng có thể xóa bằng nút **Xóa hội thoại**. Không có cơ chế đồng bộ giữa các thiết bị ở bản đầu.
- Không gửi mật khẩu, số điện thoại, địa chỉ, thông tin tài chính hoặc dữ liệu nhạy cảm vào chatbot.
- Theo điều khoản Gemini API, dữ liệu gửi qua Free Tier có thể được Google sử dụng để cải thiện sản phẩm; Paid Tier có điều kiện xử lý dữ liệu khác. Nếu triển khai cho người dùng rộng rãi hoặc xử lý nội dung riêng tư, hãy xem chính sách dữ liệu và cân nhắc Paid Tier trước khi bật dịch vụ.
- CORS chỉ kiểm soát trình duyệt; nó không phải xác thực người dùng và không ngăn được gọi API trực tiếp bằng script. Rate limit theo IP giảm spam nhưng có tính gần đúng và có thể gom nhiều người dùng chung mạng di động vào cùng một hạn mức. Có thể bổ sung Turnstile hoặc Durable Objects nếu lưu lượng tăng.


## Menu 18 authenticated chat and persistent history

The embedded Menu 18 → Trò Chuyện Với AI Bot now uses the same Gemini Cloudflare Worker with a separate authenticated mode:

- The browser sends the current Supabase access token in the HTTP Authorization header; it never sends a service-role key.
- The Worker verifies that token against Supabase Auth before accepting the Menu 18 conversation ID.
- Conversation ownership and message reads/writes are enforced by Supabase RLS using that same user JWT. The Worker retrieves prior completed turns from that conversation; it does not trust a client-supplied history for authenticated requests.
- User messages are first saved as pending, then marked complete or failed. The Worker saves the assistant reply to menu18_messages. Conversations can be created, opened, searched by title, renamed and deleted from the Menu 18 chat panel.
- The existing floating chatbot remains a separate guest/local-history experience and continues to use the unauthenticated Worker path; it does not read or write Menu 18 private conversations.
- SUPABASE_URL and the Supabase publishable key are public configuration values in wrangler.toml; they are not service-role credentials. GEMINI_API_KEY remains a Cloudflare Secret only.
- Authenticated Menu 18 chat does not automatically fetch RSS or Internet sources. If no learner-confirmed material has been supplied, the AI must not label its background answer as ĐÃ HỌC; it should label supplementary knowledge MỞ RỘNG and ask before any external lookup.

Deployment remains split: GitHub Pages publishes the embedded interface; .github/workflows/deploy-cloudflare-worker.yml publishes the Worker when Cloudflare GitHub Actions secrets and rate-limit namespace variable are configured. A green Pages deployment alone does not prove the Worker has been updated. The floating widget and Menu 18 chat also have separate history behavior.
