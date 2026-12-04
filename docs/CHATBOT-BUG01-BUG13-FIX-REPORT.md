# Báo cáo sửa lỗi lịch sử hội thoại chatbot BVT

Ngày: 29/11/2026

> **Ngữ cảnh hiện tại (2026-12-04):** Trạng thái bên dưới là ảnh chụp tại ngày lập báo cáo. Sau thời điểm đó, mã widget/worker và regression workflow đã có trên `main`; Pages release V42.10.24 cũng xác nhận widget cùng asset giao diện trên Production. Báo cáo này vẫn chỉ ghi kết quả/giới hạn của nhánh và lần kiểm thử lịch sử, không xác nhận trạng thái Cloudflare Worker hoặc chất lượng Gemini hiện tại.

## Trạng thái

- Nhánh sửa: `fix/chatbot-conversation-state-20261129`
- Nhánh nền: `main`, commit gốc `96403dd24edc5dfa896eb76e9b03e284fe5244e2`
- Phạm vi: BUG-01 (lệch cặp hỏi–đáp sau lượt thất bại), BUG-13 (response cũ quay lại sau khi xóa), và phần xử lý ngân sách lịch sử liên quan BUG-10.
- **Tại ngày 29/11/2026:** chưa merge vào `main`; chưa deploy GitHub Pages hoặc Cloudflare Worker; chưa thay đổi Production, Secret, cấu hình Cloudflare hay các menu học tập.

## Thay đổi mã

### `bvt-ai-chat-widget.js`

- Tách lõi quản lý hội thoại khỏi phần DOM/Shadow DOM.
- Chỉ cặp hai mục liền kề `user(state=ok) → model` được đưa vào lịch sử gửi Gemini.
- Trạng thái `pending`, `failed`, mục `error`, trạng thái lạ và lượt mồ côi không được đưa vào ngữ cảnh.
- Câu hỏi thất bại và thông báo lỗi vẫn được lưu để người học xem lại sau khi tải lại trang, nhưng không tham gia payload Gemini.
- Dữ liệu lịch sử cũ không được ghép cặp xuyên qua một phần tử không hợp lệ.
- Khi tải lại, lượt còn `pending` được chuyển thành `failed` với thông báo rằng lượt trước chưa hoàn tất.
- Nút xóa tăng `epoch`, hủy request đang chạy, xóa storage. Response từ epoch cũ không được khôi phục giao diện hoặc storage.
- Hook phục vụ test chỉ hoạt động khi môi trường thử nghiệm bật `__BVT_AI_TEST_MODE__ === true`.

### `bvt-ai-chat-worker.js`

- Ghép lịch sử theo các cặp user/model liền kề; phần tử không hợp lệ ngắt cặp, không cho ghép xuyên qua.
- Nếu gặp nhiều user liên tiếp, giữ user gần nhất có câu trả lời theo sau; loại lượt mồ côi.
- Khi vượt ngân sách, giữ các cặp mới nhất thay vì giữ cặp cũ rồi bỏ cặp mới.
- Kiểm tra cấu trúc role trước khi gửi Gemini; nếu không hợp lệ, fallback về câu hỏi hiện tại.
- Giữ cơ chế retry 400 một lần như trước, đồng thời ghi metadata lần đầu và lần cuối. Log không chứa nội dung câu hỏi, lịch sử hoặc API key.

### Kiểm thử

- Cập nhật `qa-tests/ai-chatbot.test.cjs` để kiểm tra hợp đồng mới thay vì biểu thức cũ đã bị loại bỏ.
- Thêm `qa-tests/ai-chatbot-behavior.test.cjs` với 9 test hành vi: cặp thành công liền kề; dữ liệu cũ có phần tử lỗi; lưu/reload lượt thất bại; chuyển pending thành failed; clear và response đến muộn; Worker không ghép qua dữ liệu lỗi; xử lý user liên tiếp; giữ cặp mới nhất theo ngân sách; retry 400 và log an toàn.
- Thêm `.github/workflows/chatbot-regression.yml`; workflow chỉ kiểm tra cú pháp và test, không có bước deploy.

## Kết quả kiểm thử đã xác minh trên nhánh sửa

Commit được kiểm tra cuối: `e66e8ecd7497defb5ca99614a34f33ba2611632b`.

| Kiểm tra | Kết quả |
|---|---:|
| Suite QA repository qua workflow hiện có | 102/102 PASS |
| Workflow chatbot riêng | 102/102 PASS |
| Kiểm tra cú pháp JS trong workflow chatbot | PASS |
| Test hành vi mới trong tổng suite | 9 test |

Hai workflow thành công:
- Repository regression: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/46280322021
- Chatbot regression: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/actions/runs/46280322036

## Giới hạn còn lại

- Các test mới gọi lõi widget và Worker thật trong Node, nhưng Gemini được mock; không gọi Gemini thật.
- Workflow trên nhánh này chưa chạy Playwright/Chromium. Báo cáo Claude có 23/23 Chromium E2E trên bản làm việc của Claude, nhưng không coi đó là lần chạy E2E độc lập trên commit này.
- Chưa kiểm tra Safari/iPhone, Android, IME thật, Turnstile hoặc Production.
- Retry 400 vẫn có thể làm mất lịch sử ở lần retry nếu Gemini từ chối request ban đầu; bản sửa này chỉ giữ cơ chế hiện hữu và bổ sung chẩn đoán, chưa giải quyết BUG-09.
- BUG-02, BUG-03, BUG-11 và các vấn đề Service Worker nằm ngoài phạm vi.

## Thay đổi file

1. `bvt-ai-chat-widget.js`
2. `bvt-ai-chat-worker.js`
3. `qa-tests/ai-chatbot.test.cjs`
4. `qa-tests/ai-chatbot-behavior.test.cjs`
5. `.github/workflows/chatbot-regression.yml`
6. `docs/CHATBOT-BUG01-BUG13-FIX-REPORT.md` (tài liệu này)

Không có file thuộc 17 menu học tập, `index.html`, `sw.js`, `wrangler.toml` hoặc cấu hình Cloudflare nào được sửa.
