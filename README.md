# Học Tiếng Trung BVT

Ứng dụng web/PWA tự học tiếng Trung dành cho người Việt, tập hợp công cụ tra cứu, dịch, luyện nghe/nói và thực hành chữ Hán. Giao diện tối ưu cho điện thoại, máy tính bảng và máy tính; không yêu cầu tài khoản. Đây là công cụ hỗ trợ tự học, không thay thế giáo trình, giáo viên hoặc chương trình HSK chính thức.

- **Ứng dụng:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Mã nguồn:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- **Nền tảng:** GitHub Pages, GitHub Actions và PWA Service Worker
- **Giao diện:** Tiếng Việt; hỗ trợ màn hình di động và máy tính
- Phiên bản phát hành hiện tại: **V42.10.24**.

## Tính năng

Ứng dụng chính có 17 menu công cụ; người học có thể chọn theo nhu cầu thay vì phải đi theo một lộ trình cố định:

1. **Từ điển tiếng Trung:** tra chữ Hán, Pinyin hoặc nghĩa Việt; mở công cụ phân tích bộ thủ/thành phần chữ ngay từ kết quả từ điển.
2. **Nhận diện chữ Hán bằng hình ảnh:** trích chữ Trung từ ảnh bằng OCR.
3. **Dịch nhanh Việt ⇄ Trung:** tra chữ/Pinyin, xem các kết quả và cách đọc; mở chi tiết để đối chiếu chữ Hán, Pinyin và nghĩa.
4. **Dịch nhanh bằng giọng nói:** nhập lời nói tiếng Việt hoặc tiếng Trung để hỗ trợ dịch.
5. **Luyện viết Việt → Trung:** thực hành chuyển câu/ý tiếng Việt sang tiếng Trung.
6. **Luyện viết Trung → Việt:** luyện hiểu và chuyển câu tiếng Trung sang tiếng Việt.
7. **Luyện viết Hán tự:** thực hành viết chữ Hán theo hướng dẫn trên màn hình.
8. **Luyện đọc chữ Hán:** hỗ trợ đọc và nghe phát âm chữ/câu tiếng Trung.
9. **Ghép câu luyện phản xạ:** sắp xếp thành phần để luyện tạo câu.
10. **Luyện tập từ vựng:** ôn và thực hành từ tiếng Trung.
11. **Luyện số tiếng Trung:** học và thực hành cách đọc số.
12. **Danh sách 214 bộ thủ:** xem hình minh họa, phiên âm, nghĩa và chuyển bộ thủ liền trước/liền sau.
13. **Tài liệu lưu trữ của riêng bạn:** khu vực quản lý tài liệu cá nhân trong ứng dụng.
14. **Dịch hình ảnh đa ngôn ngữ:** hỗ trợ nhận diện/dịch nội dung từ ảnh.
15. **Dịch giọng nói đa ngôn ngữ:** hỗ trợ quy trình nhận diện lời nói và dịch.
16. **Luyện nghe Pinyin:** nghe thanh mẫu, vận mẫu, âm tiết và thanh điệu.
17. **Thử thách nhớ mặt chữ Hán:** luyện ghi nhớ và nhận diện chữ.

### Điểm nhấn: phân tích bộ thủ và Menu 3

Ở **Menu 1**, người học có thể tra từ điển rồi mở phân tích để xem các bộ thủ/thành phần chữ liên quan; việc nhận diện có ánh xạ các dạng/biến thể bộ thủ về mục chuẩn. Đây là công cụ hỗ trợ học cấu tạo chữ, không thay thế từ điển chuyên khảo về tự nguyên. Menu 12 là nơi học riêng 214 bộ thủ, kèm hình minh họa và điều hướng tuần tự.

**Menu 3** hỗ trợ tra cứu Việt–Trung/Trung–Việt, đối chiếu Pinyin và thanh điệu, xem kết quả theo trang và mở thẻ chi tiết để phân biệt chữ Hán, Pinyin, nghĩa tiếng Việt; các thao tác sao chép và phát âm giúp người học xem/nghe lại từng trường.

### Trợ lý AI trong khung chat

Khung chat **Trợ Lý AI Đa Năng** là công cụ hỗ trợ bổ sung bên cạnh 17 menu: có thể hỏi đáp, giải thích nội dung học tiếng Trung, hỗ trợ dịch/viết, và gửi ảnh hoặc tài liệu được hỗ trợ để nhờ phân tích. Lịch sử hội thoại được lưu trên trình duyệt; kết quả AI cần được đối chiếu khi độ chính xác quan trọng. Khả năng sử dụng phụ thuộc kết nối dịch vụ và loại tệp được chấp nhận.

Một trang luyện số độc lập cũng được xuất bản tại `/luyen-so/`. Một số chức năng cần microphone, camera, giọng đọc do thiết bị cung cấp hoặc kết nối Internet. ASR cục bộ tải mô hình khi cần; OCR, dịch và một số dịch vụ khác dùng các endpoint bên ngoài. Khả năng phát âm/nhận diện phụ thuộc trình duyệt, thiết bị, quyền truy cập và kết nối.

## Sử dụng và cài đặt

Mở [ứng dụng trực tuyến](https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/) rồi chọn menu theo nhu cầu. Trên iPhone/iPad, mở bằng Safari và chọn **Chia sẻ → Thêm vào Màn hình chính**. Trên Android, mở bằng Chrome và chọn **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**. Hãy cấp quyền camera/microphone cho các chức năng cần chúng.

### Chạy cục bộ

Cần Python 3 để phục vụ tệp qua localhost (Service Worker không chạy qua `file://`):

```bash
git clone https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt.git
cd hoc-tieng-trung-bvt
python3 -m http.server 8000
```

Sau đó mở `http://localhost:8000/`. Không cần cài package Node.js cho bộ regression tests; cần Node.js 22.

## Cấu trúc repository

| Đường dẫn | Chức năng / ghi chú |
|---|---|
| `index.html` | Entry point ứng dụng chính; giao diện, CSS/JavaScript nhúng và bộ từ cơ bản. Dataset đầy đủ được tải nền từ file riêng. |
| `data/cvdict-vi-2024-tones-122523.json` | Dataset CVDICT hơn 122.000 mục; tải sau first paint, runtime-cache qua Service Worker và lưu IndexedDB theo version. |
| `menu3-pinyin-fix-v42.10.23.js` | Runtime bổ trợ Menu 3, nạp trực tiếp và qua Service Worker. |
| `luyen-so/index.html` | Ứng dụng luyện số độc lập, được xuất bản tại `/luyen-so/`. |
| `sw.js` | PWA Service Worker: precache shell nhỏ, cache tài nguyên tùy chọn/dictionary theo request, cache điều hướng và âm thanh Pinyin. |
| `manifest.webmanifest`, `icon.svg`, `*-v41*.png` | Metadata cài PWA và biểu tượng ứng dụng. |
| `sitemap.xml`, `robots.txt` | Sitemap/crawler guidance cho URL project trên GitHub Pages; robots ở URL dự án không thay thế robots.txt tại gốc hostname GitHub Pages. |
| `audio/pinyin/` | Kho MP3 Pinyin; tên tệp được tạo động ở runtime và được dùng làm nguồn local/fallback. Giữ `ATTRIBUTION.txt` cùng corpus. |
| `asr-worker.js`, `asr-voice-worker.js` | Worker xử lý nhận diện giọng nói cục bộ; worker thứ hai hiện được đóng gói/cache nhưng không tìm thấy call site trực tiếp trong entry point, nên được giữ để tương thích. |
| `asr-cloudflare-worker.js`, `ocr-worker.js` | Mã nguồn Cloudflare Worker cho dịch vụ ASR/dịch và OCR. |
| `asr-cloudflare-worker-fixed.js` | Bản nguồn tương thích cũ, không được tham chiếu bởi luồng ứng dụng hoặc workflow Pages hiện tại; giữ nguyên vì chưa xác minh được liệu có được triển khai/quản lý thủ công bên ngoài repo hay không. |
| `.github/workflows/` | Workflow xuất bản GitHub Pages, kiểm thử Service Worker/Menu 3, kiểm tra mapping và bổ sung audio Pinyin. |
| `tools/` | Script chuẩn bị build, patch/check HTML và test Python; một số được gọi bởi CI, không xóa chỉ dựa trên tên hoặc việc không có import runtime. `build_site.py` đóng gói dataset JSON riêng cho đường build thủ công, không phải workflow Pages hiện hành. |
| `qa-tests/` | Bộ regression tests Node.js dùng `node:test`. |
| `QA-REPORTS/README.md` | Hướng dẫn chạy và phạm vi kiểm thử hiện tại. |
| `QA-REPORTS/2026-12-01-feature-overview.md` | Tổng quan chức năng 17 menu và boxchat; không phải kiểm toán lỗi. |
| `docs/ZALO-POST-GIOI-THIEU-TINH-NANG-2026-12-01.md` | Bản nội dung giới thiệu tính năng có icon, sẵn sàng biên tập/đăng Zalo. |
| `QA-REPORTS/archive/` | Hồ sơ QA cũ theo phiên bản; hồ sơ V42.9.3 và bằng chứng ngày 18/11/2026 được lưu trong `2026-11-18-V42.9.3/`. |
| `docs/REPOSITORY-ABOUT.md` | Mô tả ngắn phục vụ trang thông tin repository. |
| `LICENSES.txt` | Ghi công và thông tin giấy phép dữ liệu. |

## Kiểm thử

Chạy toàn bộ regression tests Node.js:

```bash
node --test qa-tests/*.test.cjs
```

Chạy kiểm tra cú pháp toàn bộ script Python trong `tools/`:

```bash
python3 -m py_compile tools/*.py
```

GitHub Actions chạy các kiểm tra tương ứng khi thay đổi mã nguồn, bao gồm đồng bộ phiên bản, dataset/URL/metadata và asset deploy. [Checklist smoke test phát hành V42.10.23](QA-REPORTS/2026-12-04-V42.10.23-release-smoke-checklist.md) ghi các bước cần chạy trên iOS Safari, Android Chrome, mic/camera, offline và accessibility. Các bài test Node là regression/unit tests; không thay thế kiểm thử thiết bị thật, trình đọc màn hình hoặc HTTP security headers.

## Build và triển khai

### Website GitHub Pages

Push lên nhánh `main` hoặc chạy thủ công workflow **Build and deploy Học Tiếng Trung** tại `.github/workflows/deploy-pages.yml`. Workflow áp dụng các bước kiểm tra/patch tương thích, chạy regression tests, chuẩn bị thư mục `site/` (bao gồm JSON từ điển, sitemap và robots), xác minh các tệp bắt buộc và triển khai GitHub Pages. Sau triển khai, workflow kiểm tra `build-info.json`, dataset, sitemap và robots trên production để xác nhận commit/tài nguyên.

Không chỉnh `site/` như nguồn chính: đây là artifact do workflow tạo. Thay đổi ứng dụng cần được thực hiện trên các tệp nguồn ở gốc repo (và cập nhật kiểm thử/cache nếu thích hợp).

### Cloudflare Workers

GitHub Pages workflow **không triển khai Cloudflare Workers**. Repo không có cấu hình Wrangler hoặc workflow Cloudflare; mã nguồn Worker được quản lý/triển khai riêng trong Cloudflare. Nếu chỉnh Worker, hãy cập nhật đúng Worker tương ứng trong Cloudflare Dashboard hoặc cấu hình triển khai hiện có, kiểm tra bindings/secrets, rồi xác nhận endpoint hoạt động; không đưa secret vào Git.

| Worker | Vai trò | Binding/secret được mã nguồn sử dụng |
|---|---|---|
| `asr-cloudflare-worker.js` | ASR và dịch qua endpoint `bvt-asr…workers.dev` | `AI`, `TURNSTILE_SECRET_KEY`, `ALLOWED_ORIGIN` |
| `ocr-worker.js` | Proxy OCR qua endpoint `bvt-ocr…workers.dev` | `OCR_SPACE_API_KEY` |

`asr-worker.js` và `asr-voice-worker.js` là browser Web Workers, không phải Cloudflare Workers; chúng được phân phối cùng trang và không cần triển khai bằng Cloudflare Worker.

## PWA, cache và dữ liệu

Service Worker precache shell cốt lõi, không precache dataset lớn trong install, và cache dictionary theo request đầu tiên; IndexedDB cũng lưu dataset kèm version để mở nhanh/offline. Lần mở đầu cần mạng để tải dữ liệu đầy đủ; nếu tải lỗi app vẫn có bộ từ cơ bản và nút thử lại. Offline đầy đủ được hỗ trợ sau khi JSON đã được tải/cache trên thiết bị/trình duyệt đó. Sau khi xuất bản, ứng dụng thường tự nhận phiên bản mới khi Service Worker cập nhật. Nếu vẫn thấy nội dung cũ, thử tải lại trang hoặc đóng/mở ứng dụng; chỉ xóa dữ liệu trang web khi cần thiết vì việc đó có thể xóa dữ liệu lưu cục bộ của người dùng. Không cần deploy lại Cloudflare Worker nếu chỉ sửa giao diện/tài liệu hoặc asset Pages.

Ứng dụng không yêu cầu đăng nhập cho các chức năng cốt lõi. Dữ liệu do một tính năng lưu bằng bộ nhớ trình duyệt có thể chỉ tồn tại trên thiết bị/trình duyệt đó. Một số chức năng gửi yêu cầu đến dịch vụ bên ngoài; cân nhắc nội dung đầu vào trước khi sử dụng.

## Dữ liệu và ghi công

Dữ liệu từ điển tích hợp dựa trên [ph0ngp/CVDICT](https://github.com/ph0ngp/CVDICT), theo giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Giữ nguyên ghi công và điều kiện chia sẻ tương ứng khi phân phối dữ liệu phái sinh. Xem thêm `LICENSES.txt` và `audio/pinyin/ATTRIBUTION.txt`.

## Nhật ký cập nhật

- **V42.10.24:** làm mới cách trình bày đủ 214 hình bộ thủ bằng chữ lớn phía trên motif gợi nghĩa, hiển thị riêng Pinyin/nghĩa tiếng Việt, tối ưu lưới điện thoại và làm mới cache offline.
- **V42.10.23:** phiên bản ứng dụng được khai báo trong `manifest.webmanifest` và đồng bộ trong quy trình Pages.
- **2026-12-01 (chatbot):** phóng lớn tiêu đề/avatar trong khung chat và dùng logo launcher nền trong suốt; commit `340dd4e`. Bản giao diện chatbot được xác nhận trên desktop/mobile; workflow Pages thành công.
- **2026-12-01 (tài liệu):** làm rõ danh sách 17 menu, điểm nhấn Menu 1/Menu 3 và khung chat; bổ sung báo cáo tổng quan chức năng và nội dung đăng Zalo. Đây là phần giới thiệu tính năng, không phải xác nhận mọi luồng runtime trên mọi thiết bị.
- **2026-11-25 (repository):** sửa bố cục banner để căn giữa cả tiêu đề, hai câu slogan và hai lá cờ; lưu trữ hồ sơ QA cũ theo phiên bản và cập nhật tài liệu/test hướng dẫn. Các thay đổi tài liệu không làm thay đổi số phiên bản ứng dụng.

## Báo lỗi

Khi báo lỗi, vui lòng ghi thiết bị, hệ điều hành, trình duyệt, menu, các bước tái hiện, nội dung mẫu và kết quả mong đợi/thực tế; nếu có thể, gửi ảnh chụp màn hình hoặc video.
