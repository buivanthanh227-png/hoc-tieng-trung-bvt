# Project Context — Học Tiếng Trung BVT / Menu 18

> Mục đích: giữ lại ý định sản phẩm, quyết định, ràng buộc, kiến trúc và tiêu chí nghiệm thu để agent hoặc người phát triển tiếp theo không phải dựa vào lịch sử chat riêng.
>
> Cập nhật lần cuối: 2027-01-02. Trạng thái triển khai phải được kiểm tra lại trong repository và môi trường thật; ghi chú lịch sử không phải bằng chứng về hành vi production hiện tại.

## 1. Định danh dự án

- Repository: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- Website production: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Nhánh production: `main`
- Điểm vào chính: `index.html` ở thư mục gốc
- Loại ứng dụng: web app tĩnh HTML/CSS/JavaScript, triển khai bằng GitHub Actions lên GitHub Pages, có PWA/Service Worker.
- Phiên bản phát hành hiện tại: **V43.0**. Menu 18 không có phiên bản riêng.
- Ứng dụng có 18 menu. 17 menu cũ giữ nguyên hành vi; Menu 18 là menu thứ 18 được thêm vào ứng dụng chính, không phải website độc lập.

## 2. Sản phẩm hiện tại của Menu 18

Tên hiển thị chính xác: **GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)**.

Menu 18 là trình duyệt giáo trình/bài học dựa trên dữ liệu, gồm:

- HSK 1–6: mỗi cấp 15 bài.
- HSK 7–9: 45 bài lấy từ một tệp tổng hợp duy nhất `data/hsk7-9-course-lessons.json`, chia thành ba chặng chọn được C1 (bài 1–15), C2 (16–30), C3 (31–45).
- Tổng 135 bài. Mỗi bài có 14 phần: 11 phần dùng chung cộng phần viết học thuật, dịch hai chiều và luyện nói.
- Không có đăng nhập, hồ sơ người học, kho tài liệu riêng, OCR cá nhân, lịch sử hội thoại hay đồng bộ Supabase trong Menu 18.

C1/C2/C3 chỉ là cách chia chặng của BVT. CTI ghi toàn bộ từ vựng và cấu trúc của nhóm này là `七-九级`, nên không được tự nhận đó là ba cấp HSK chính thức độc lập.

## 3. Ràng buộc không thay đổi

### Chi phí
- Yêu cầu zero-cost tuyệt đối cho AI, OCR, lưu trữ, hosting và vận hành.
- Không bật gói trả phí, billing, API trả phí hoặc tự động trừ tiền.
- Kiểm tra hạn mức free tier trước khi chọn dịch vụ. Khi hết quota, dừng và báo cáo; không âm thầm chuyển sang dịch vụ trả phí.
- Không kết nối model AI production hoặc bật dịch vụ trả phí khi chưa có sự đồng ý rõ ràng của chủ repository.

### Dữ liệu và tính trung thực
- Không tạo dữ liệu mẫu giả cho người học, tài liệu, thống kê, tiến độ hay lịch sử lỗi sai.
- Khi không có dữ liệu, hiển thị trạng thái rỗng hoặc `0` thật; phân biệt rõ trạng thái đang tải/lỗi/không khả dụng với giá trị 0 thật.
- Không tuyên bố Menu 18 lưu tiến độ học. Hiện chưa có cơ chế lưu tiến độ đã thiết kế và kiểm thử.

### Bảo vệ mã và dữ liệu dùng chung
- Giữ nguyên 17 menu còn lại, Menu 1.1/1.2/1.3, 11.000 mục từ vựng HSK 3.0 và 593 cấu trúc ngữ pháp.
- AI chat dùng chung (widget nổi `bvt-ai-chat-widget.js` + Cloudflare Worker `bvt-ai-chat-worker.js`) và nút HỎI AI ở Menu 1.2/1.3 phải tiếp tục hoạt động.
- Không thay đổi schema Supabase, Edge Functions, Supabase Auth, Storage policy hoặc dữ liệu production khi chưa được chủ repository cho phép rõ ràng.
- Không đưa mật khẩu, service-role key, token riêng hoặc signed URL vào frontend, log, commit hay tài liệu.

### Bản quyền nội dung
- Dùng Bdemy `https://bdemy.co/library/new-hsk-course-1-textbook/read` làm nguồn tham khảo/âm thanh bên ngoài.
- Không lưu trữ lại hoặc sao chép toàn bộ sách có bản quyền. Giải thích, hội thoại và hoạt động tiếng Việt phải do BVT biên soạn.

## 4. Kiến trúc hiện tại của Menu 18

| Thành phần | Vai trò |
|---|---|
| `menu18-hsk-course.js` | Toàn bộ runtime của Menu 18: tạo tab số 18, tải dữ liệu bài học, render cấp/bài/14 phần, nghe TTS, luyện viết, hỏi AI. |
| `index.html` | Nạp `menu18-hsk-course.js` bằng `<script id="bvt-menu18-hsk-course-runtime">`; định nghĩa hook dùng chung `window.__BVTMenu18Speak` và `window.__BVTMenu18OpenWriting`. |
| `data/hsk1-course-lessons.json` … `data/hsk6-course-lessons.json` | Giáo trình HSK 1–6, mỗi tệp 15 bài. |
| `data/hsk7-9-course-lessons.json` | Giáo trình HSK 7–9, 45 bài, 5.600 vị trí từ vựng và 134 ID ngữ pháp. |
| `data/hsk-3.0-cti-2026-12-05.json` | Danh sách từ vựng HSK 3.0 chính thức. Không sửa cho riêng Menu 18. |
| `data/hsk-grammar-3.0-cti-2026-12-10.json` | 593 cấu trúc ngữ pháp HSK 3.0. Không sửa cho riêng Menu 18. |
| `sw.js` | Precache `menu18-hsk-course.js` và HSK 1–6; HSK 7–9 được cache lười khi dùng lần đầu. |
| `qa-tests/menu18-*.test.cjs` | Kiểm thử hồi quy giáo trình, giao diện, dữ liệu và ngữ pháp. |
| `.github/workflows/qa-hsk-menu18.yml` | Workflow QA HSK 1–9. |
| `.github/workflows/deploy-pages.yml` | Build và deploy GitHub Pages, ghi `build-info.json` với SHA và version. |

### Quy ước giao diện
- Nền tảng màu: deep teal `#0F766E` / `#115E59` / pale `#ECFDF5`.
- Mỗi cấp HSK có bảng màu riêng qua CSS variables `--course-main/-dark/-light/-border/-ink` trên `#panel-hsk-course[data-level]`.
- Ba chặng HSK 7–9: C1 indigo `#3730a3`, C2 burnt orange `#c2410c`, C3 slate `#334155`.
- Không đổi màu 17 menu khác.

### Tương tác dùng chung
- Nút nghe dùng `window.__BVTMenu18Speak`.
- Nút luyện viết dùng `window.__BVTMenu18OpenWriting`, tái sử dụng công cụ viết của Menu 7.
- Nút hỏi AI mở AI chat dùng chung; Menu 18 không có chat riêng, không có bảng hội thoại riêng.

### Quy tắc dữ liệu
- Nhãn nguồn từ vựng phải phân biệt mục CTI (`ID kho HSK BVT`) với mục bổ sung ngoài kho CTI; không trình bày mục bổ sung như bản ghi CTI.
- Liên kết ngữ pháp phải dùng ID đã kiểm chứng trong dữ liệu ngữ pháp; không tạo ID giả.
- Đoạn đọc phải khác bản ghi hội thoại; phương án nhiễu trong câu hỏi phải đúng ngữ pháp và không lộ vị trí đáp án theo mẫu cố định.
- Khi đổi tệp giáo trình hoặc tên tệp, phải cập nhật đồng thời runtime, `sw.js`, workflow và test.

## 5. Quyết định 2027-01-02 — loại bỏ hoàn toàn Menu 18 AI Bot cũ

Menu 18 cũ là **AI BOT, BẠN HỌC ĐỒNG HÀNH**: đăng nhập email/mật khẩu, hồ sơ người học, kho tài liệu riêng, lưu từ vựng theo tài khoản, hội thoại AI lưu Supabase, OCR tài liệu cá nhân. Quyết định 2026-12-17 thay Menu 18 bằng giáo trình HSK; đợt dọn dẹp 2027-01-02 xóa nốt phần mã và tài liệu còn sót.

### Đã xóa khỏi repository
- `supabase/functions/document-hub/index.ts` — upload tài liệu cá nhân lên Storage bucket `documents`, trích xuất văn bản PDF/Word/Excel.
- `supabase/functions/list-documents/index.ts` — liệt kê tài liệu theo chủ sở hữu.
- `supabase/functions/save-ocr/index.ts` — lưu văn bản OCR vào bản ghi tài liệu.
- Nhánh xác thực Supabase trong `bvt-ai-chat-worker.js`: xác minh JWT, đọc `menu18_profiles`, `menu18_saved_vocabulary`, `documents`, tải lịch sử `menu18_conversations`/`menu18_messages`, lưu câu trả lời của trợ lý. Worker giờ chỉ phục vụ chat khách dùng chung, lịch sử do widget giữ trong `localStorage`.
- Biến `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` trong `wrangler.toml` cùng header `Authorization` trong CORS.
- Tài liệu mô tả Menu 18 như sản phẩm AI Bot (phần lớn `docs/PROJECT_CONTEXT_MENU18.md`, mục authenticated chat trong `docs/AI-CHATBOT-DEPLOYMENT.md`, mục kho ngữ pháp cá nhân trong `docs/HSK-GRAMMAR-3.0-DATA.md`).

### Bằng chứng trước khi xóa
- `index.html`, `menu18-hsk-course.js`, `hsk-dictionary.js`, `hsk-grammar-browser.js`, `bvt-ai-chat-widget.js` không còn tham chiếu Supabase, không tạo client Supabase và không gọi `functions/v1`.
- Không có workflow nào triển khai Edge Functions.
- Widget chat không gửi header `Authorization`; không luồng nào gửi `conversationId`.
- Đã có test hồi quy xác nhận iframe/nút Menu 18 cũ `companion` không còn trong `index.html` (`qa-tests/claude-report-regression.test.cjs`, `qa-tests/hsk-grammar-browser.test.cjs`, `tools/test_menu3_word_mapping.py`).

### Giữ lại có chủ đích
- `supabase/migrations/20261209120000_menu18_saved_vocabulary.sql` và `supabase/migrations/20261209150206_menu18_personal_data_foundation.sql`: migration lịch sử, có thể đã được áp dụng trên production. Không xóa migration đã có khả năng chạy.
- Menu 13 (`TÀI LIỆU LƯU TRỮ CỦA RIÊNG BẠN`) dùng IndexedDB cục bộ, độc lập với Edge Functions cũ.
- Toàn bộ giáo trình HSK, dữ liệu HSK, hook `window.__BVTMenu18Speak` / `window.__BVTMenu18OpenWriting`.
- AI chat dùng chung và nút HỎI AI tại Menu 1.2/1.3.

### Tài nguyên Supabase production còn tồn tại
Đợt dọn dẹp này chỉ xóa mã nguồn trong repository. Các tài nguyên sau vẫn nằm trong dự án Supabase `xijhdqsfgatzbgimxjuo` và **không được tự ý xóa**:

| Tài nguyên | Loại | Trạng thái sử dụng |
|---|---|---|
| `public.menu18_saved_vocabulary` | Bảng + RLS | Không còn mã nào đọc/ghi. |
| `public.menu18_profiles` | Bảng + RLS + trigger | Không còn mã nào đọc/ghi. |
| `public.menu18_conversations` | Bảng + RLS | Không còn mã nào đọc/ghi. |
| `public.menu18_messages` | Bảng + RLS | Không còn mã nào đọc/ghi. |
| `public.documents` | Bảng dùng chung với luồng tài liệu cũ | Không còn mã nào đọc/ghi; có thể chứa dữ liệu người dùng. |
| Storage bucket `documents` | Bucket riêng tư | Có thể chứa tệp người dùng. |
| Edge Functions `document-hub`, `list-documents`, `save-ocr` | Function đã triển khai | Không còn caller; source đã xóa khỏi repo. |

Đề xuất xử lý riêng, chỉ thực hiện khi chủ repository cho phép và sau khi sao lưu/đối chiếu dữ liệu: xóa ba Edge Function đã triển khai, thu hồi quyền truy cập bảng, sau đó xóa bảng/bucket nếu xác nhận không còn dữ liệu cần giữ. Không chạy migration phá hủy dữ liệu trong đợt dọn dẹp mã.

## 6. Kiểm thử và nghiệm thu

Chạy tối thiểu:

```bash
node --test qa-tests/*.test.cjs
node --check menu18-hsk-course.js
node --check bvt-ai-chat-worker.js
git diff --check
```

Kiểm tra thực tế trên trình duyệt:

- Menu 18 chỉ hiển thị giáo trình HSK 1–9; chọn được từng cấp/chặng và mở đủ 15 bài mỗi chặng.
- Không còn giao diện đăng nhập, iframe, hồ sơ hay kho tài liệu AI Bot.
- Menu 1.2 tra từ và nút HỎI AI hoạt động.
- Menu 1.3 tra ngữ pháp và nút HỎI AI hoạt động.
- AI chat dùng chung mở, gửi câu hỏi và trả lời được.
- Không có lỗi JavaScript trong console và không có request lỗi do tài nguyên đã xóa.
- Bố cục mobile 390×844 và desktop không tràn ngang; Service Worker tải đủ tài nguyên giáo trình.
- `build-info.json` trên production khớp SHA của commit đã push và giữ `"version":"V43.0"`.

Điều kiện hoàn thành: thay đổi đã nằm trên `main`, toàn bộ test liên quan xanh, các GitHub Actions liên quan xanh, GitHub Pages phục vụ đúng commit, và hành vi thực tế đã được kiểm tra hoặc ghi rõ phần chưa kiểm tra được.

## 7. Cách cập nhật tài liệu này

- Cập nhật cùng commit với thay đổi sản phẩm khi có thể.
- Thêm ghi chú có ngày cho mỗi quyết định mới.
- Ghi rõ giả định, phần chưa kiểm chứng và việc còn tồn đọng.
- Không thay dữ kiện chưa xác minh bằng một khẳng định không có bằng chứng.
