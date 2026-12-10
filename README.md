# Học Tiếng Trung BVT

Ứng dụng web/PWA tiếng Việt hỗ trợ tự học tiếng Trung qua từ điển, luyện Pinyin, thực hành chữ Hán, dịch và một số công cụ nhận diện giọng nói/hình ảnh. Giao diện dùng được trên điện thoại, máy tính bảng và máy tính; các tính năng cốt lõi không yêu cầu tài khoản. Đây là công cụ tự học, không thay thế giáo viên, giáo trình hoặc chương trình HSK chính thức.

- **Ứng dụng:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Mã nguồn:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- **Nền tảng:** HTML/CSS/JavaScript tĩnh, GitHub Pages, GitHub Actions và PWA Service Worker
- **Ngôn ngữ giao diện:** Tiếng Việt
- Phiên bản phát hành hiện tại: **V42.10.24**.

> V42.10.24 là phiên bản phát hành của toàn ứng dụng. Một số thành phần có mã phiên bản riêng để giữ URL/cache tương thích; hồ sơ QA cũ cũng giữ nguyên phiên bản đã được kiểm thử. Không đổi hàng loạt các mã này thành phiên bản ứng dụng hiện tại.

## Tính năng

- **Tra cứu ngữ pháp HSK 3.0:** 593 mục theo đề cương CTI, tra cứu công khai ngay trong Menu 1; Menu 18 có thể lưu phạm vi ngữ pháp theo cấp HSK cho từng tài khoản. Xem [chi tiết dữ liệu và cách sử dụng](docs/HSK-GRAMMAR-3.0-DATA.md).

Ứng dụng chính có 17 menu; có thể chọn công cụ theo nhu cầu, không bắt buộc học theo một lộ trình tuyến tính.

1. **Từ điển tiếng Trung:** tra chữ Hán, Pinyin hoặc nghĩa tiếng Việt; mở phân tích bộ thủ/thành phần chữ từ kết quả.
2. **Nhận diện chữ Hán bằng hình ảnh:** trích xuất chữ Trung từ ảnh bằng OCR.
3. **Dịch nhanh Việt ⇄ Trung:** tra cứu, xem các kết quả, Pinyin/thanh điệu và chi tiết chữ Hán – Pinyin – nghĩa.
4. **Dịch nhanh bằng giọng nói:** nhận diện lời nói để hỗ trợ dịch Việt/Trung.
5. **Luyện viết Việt → Trung:** thực hành diễn đạt câu tiếng Việt bằng tiếng Trung.
6. **Luyện viết Trung → Việt:** luyện đọc hiểu và chuyển nghĩa câu tiếng Trung.
7. **Luyện viết Hán tự:** thực hành viết chữ theo hướng dẫn trên màn hình.
8. **Luyện đọc chữ Hán:** hỗ trợ đọc và nghe phát âm chữ/câu tiếng Trung.
9. **Ghép câu luyện phản xạ:** sắp xếp thành phần để luyện tạo câu.
10. **Luyện tập từ vựng:** ôn và thực hành từ tiếng Trung.
11. **Luyện số tiếng Trung:** học và luyện cách đọc số.
12. **Danh sách 214 bộ thủ:** xem chữ bộ thủ, Pinyin, nghĩa tiếng Việt, hình gợi nhớ và điều hướng lần lượt qua bộ thủ.
13. **Tài liệu lưu trữ của riêng bạn:** khu vực quản lý tài liệu cá nhân trong ứng dụng.
14. **Dịch hình ảnh đa ngôn ngữ:** nhận diện và hỗ trợ dịch nội dung từ ảnh.
15. **Dịch giọng nói đa ngôn ngữ:** hỗ trợ nhận diện lời nói và dịch.
16. **Luyện nghe Pinyin:** nghe thanh mẫu, vận mẫu, âm tiết và thanh điệu.
17. **Thử thách nhớ mặt chữ Hán:** luyện ghi nhớ và nhận diện chữ.

### Bộ thủ và tra cứu

Menu 1 giúp xem các bộ thủ/thành phần liên quan đến chữ Hán; ánh xạ có xử lý dạng biến thể khi có dữ liệu phù hợp. Menu 12 cung cấp danh sách đủ 214 bộ thủ. Ở V42.10.24, bố cục minh họa làm chữ bộ thủ nổi bật, tách Pinyin/nghĩa thành dòng riêng và đặt motif màu gợi nghĩa phía dưới. Các motif SVG hiện có được tái bố cục; đây **không phải** bộ 214 tranh được vẽ lại từng hình từ đầu. Phân tích bộ thủ là công cụ gợi ý học cấu tạo chữ, không thay thế từ điển chuyên khảo về tự nguyên.

Menu 3 hỗ trợ tra cứu hai chiều, đối chiếu Pinyin/thanh điệu, xem kết quả theo trang và mở thẻ chi tiết. Nội dung chữ Hán, Pinyin và nghĩa tiếng Việt được phân biệt rõ; thao tác sao chép/phát âm giúp xem hoặc nghe lại từng trường.

### Trợ lý AI

Khung chat nổi Trợ lý AI vẫn lưu lịch sử cục bộ trên trình duyệt. Riêng Menu 18 → Trò Chuyện Với AI Bot dùng Supabase Auth để xác minh tài khoản và lưu lịch sử riêng theo người dùng; AI được gọi qua Cloudflare Worker, không đưa Gemini API key xuống trình duyệt. Khi chưa có tài liệu học tập được xác nhận, câu trả lời mở rộng không được gắn nhãn ĐÃ HỌC. Độ chính xác và khả năng sử dụng phụ thuộc dịch vụ bên ngoài; hãy kiểm tra lại nội dung quan trọng và không gửi dữ liệu nhạy cảm. Xem [hướng dẫn triển khai và quyền riêng tư của AI Tutor](docs/AI-CHATBOT-DEPLOYMENT.md).

## Sử dụng

Mở [ứng dụng trực tuyến](https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/) và chọn menu cần dùng. Trên iPhone/iPad, mở bằng Safari rồi chọn **Chia sẻ → Thêm vào Màn hình chính**. Trên Android, mở bằng Chrome rồi chọn **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**. Cấp quyền microphone/camera khi một tính năng cần dùng đến.

Một trang luyện số độc lập được xuất bản tại [`/luyen-so/`](https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/luyen-so/). Một số chức năng cần kết nối Internet, quyền microphone/camera, dịch vụ OCR/ASR bên ngoài hoặc giọng đọc do thiết bị/trình duyệt cung cấp.

## Chạy cục bộ

Cần Python 3 để phục vụ ứng dụng qua HTTP. Service Worker/PWA không hoạt động khi mở trực tiếp bằng `file://`.

```bash
git clone https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt.git
cd hoc-tieng-trung-bvt
python3 -m http.server 8000
```

Mở <http://localhost:8000/>. Bộ test Node.js dùng module tích hợp sẵn, không cần `npm install`.

## Kiểm thử

Cần Node.js 22 trở lên:

```bash
node --test qa-tests/*.test.cjs
```

Kiểm tra cú pháp các công cụ Python:

```bash
python3 -m py_compile tools/*.py
```

GitHub Actions chạy regression tests và các kiểm tra đóng gói/triển khai liên quan. Test tự động không thay thế kiểm thử trên Safari iOS/Chrome Android, quyền microphone/camera thật, trình đọc màn hình, chất lượng câu trả lời AI hoặc kiểm tra HTTP security headers. Xem [trạng thái và hướng dẫn QA](QA-REPORTS/README.md); checklist có phiên bản V42.10.23 là hồ sơ lịch sử, không phải chứng nhận kiểm thử thiết bị cho V42.10.24.

## Cấu trúc chính

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Entry point ứng dụng chính; phần lớn giao diện và logic trình duyệt. |
| `data/cvdict-vi-2024-tones-122523.json` | Dataset từ điển CVDICT (122.523 mục), tải riêng thay vì nhúng vào HTML; Service Worker/IndexedDB lưu dữ liệu đã tải trên thiết bị. |
| `data/hsk-3.0-cti-2026-12-05.json`, `hsk-dictionary.js` | Snapshot syllabus HSK 3.0 của CTI (11.000 mục) và bộ duyệt/lọc theo cấp trong menu từ điển; dữ liệu tải khi mở mục HSK và được Service Worker lưu để dùng offline sau lần tải đầu. |
| `docs/HSK-3.0-DATA.md` | Nguồn snapshot CTI, cách diễn giải cấp chính/nhãn kết hợp và quy tắc đối chiếu nghĩa với CVDICT. |
| `menu3-pinyin-fix-v42.10.24.js` | Runtime đang dùng cho Menu 3; phiên bản `42.10.23` ở đây là mã thành phần/URL, không phải phiên bản ứng dụng. Được nạp trực tiếp và qua Service Worker; không đổi tên nếu chưa cập nhật mọi tham chiếu và kiểm thử. |
| `sw.js`, `manifest.webmanifest` | Service Worker, cài PWA, precache tài nguyên và cache theo từng nhóm dữ liệu. |
| `icon.svg`, `icon-v41-192.png`, `icon-v41-512.png`, `apple-touch-icon-v41.png` | Biểu tượng được tham chiếu bởi HTML/manifest/workflow; `v41` là định danh tên tệp tài sản, không phải release hiện tại. |
| `luyen-so/index.html` | Trang luyện số độc lập được xuất bản tại `/luyen-so/`. |
| `bvt-ai-chat-widget.js`, `bvt-ai-chat-worker.js`, `wrangler.toml` | Widget trình duyệt và Cloudflare Worker của Trợ lý AI. |
| `asr-worker.js`, `asr-voice-worker.js` | Browser Worker hỗ trợ một số luồng nhận diện giọng nói; các worker được đóng gói/cache theo quy trình hiện tại. |
| `asr-cloudflare-worker.js`, `ocr-worker.js` | Mã nguồn các dịch vụ Cloudflare ASR/dịch và OCR, có quy trình/quản lý riêng với GitHub Pages. |
| `asr-cloudflare-worker-fixed.js` | Bản nguồn tương thích cũ không có call site trong ứng dụng hoặc Pages workflow. Giữ lại đến khi chủ repo xác nhận chắc chắn không còn deployment/consumer bên ngoài. |
| `audio/pinyin/` | Corpus âm thanh Pinyin; tên tệp được ghép theo yêu cầu runtime. Giữ nguyên `ATTRIBUTION.txt` cùng corpus. |
| `assets/bvt-ai-chat-widget-logo-transparent.webp` | Logo launcher đang được widget và Pages workflow sử dụng. |
| `qa-tests/`, `tools/` | Regression suite Node.js; công cụ build thủ công và các bước kiểm tra/patch được workflow gọi. |
| `.github/workflows/` | Workflow Pages, regression, kiểm tra Menu 3, cập nhật audio và triển khai Cloudflare Worker của AI Tutor. |
| `QA-REPORTS/`, `docs/` | Báo cáo có ngày/phạm vi cụ thể và hướng dẫn vận hành; hồ sơ lưu trữ không phải trạng thái hiện hành. |
| `LICENSES.txt` | Ghi công và thông tin giấy phép dữ liệu. |

## Build và triển khai

### GitHub Pages

Push lên `main` hoặc chạy thủ công workflow **Build and deploy Học Tiếng Trung** tại [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Workflow kiểm tra/áp dụng các patch tương thích có sẵn, chạy Node/Python regressions, tạo thư mục `site/`, chép các tài nguyên PWA/dữ liệu cần thiết, xuất bản Pages rồi xác minh SHA build cùng một số tài nguyên trên Production. Nếu các patcher làm thay đổi `index.html`, workflow có thể tạo commit bằng `github-actions[bot]` rồi đẩy cập nhật đó lên `main`. Không coi `site/` là nguồn chính; sửa mã nguồn tại các tệp được theo dõi trong repo.

### Cloudflare Workers

Pages và Cloudflare là hai luồng phát hành riêng:

- **AI Tutor:** `wrangler.toml` và [workflow triển khai Cloudflare](.github/workflows/deploy-cloudflare-worker.yml) triển khai `bvt-ai-chat-worker.js`. Hướng dẫn cấu hình secret/variable nằm trong [docs/AI-CHATBOT-DEPLOYMENT.md](docs/AI-CHATBOT-DEPLOYMENT.md). Không lưu token/API key trong repo.
- **ASR/dịch và OCR:** `asr-cloudflare-worker.js` và `ocr-worker.js` có endpoint/binding riêng; workflow Pages không triển khai chúng. Xác minh cách triển khai/bindings trong Cloudflare trước khi thay đổi các mã nguồn này.
- **Browser Workers:** `asr-worker.js` và `asr-voice-worker.js` là mã chạy trong trình duyệt, được phân phối cùng website; không phải Cloudflare Workers.

Không đưa `GEMINI_API_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` hay giá trị secret khác vào HTML, JavaScript công khai, commit hoặc nội dung trao đổi công khai.

## PWA, offline và lưu trữ

Service Worker precache shell cốt lõi, còn dataset lớn được cache khi ứng dụng yêu cầu; IndexedDB giữ bản từ điển đã tải kèm phiên bản dữ liệu. Lần đầu tải toàn bộ từ điển cần Internet. Sau khi tải/cache thành công, dữ liệu có thể dùng lại trên cùng trình duyệt/thiết bị khi offline; thiết bị khác không tự đồng bộ dữ liệu cục bộ. Nếu vẫn thấy giao diện cũ sau khi phát hành, thử tải lại hoặc đóng/mở ứng dụng trước khi xóa dữ liệu website, vì thao tác xóa có thể làm mất dữ liệu lưu trên trình duyệt.

Lịch sử Trợ lý AI lưu trên trình duyệt hiện tại, không tự đồng bộ giữa thiết bị. Một số chức năng gửi nội dung đến dịch vụ bên ngoài; hãy xem chính sách của dịch vụ đó và cân nhắc dữ liệu trước khi sử dụng.

## Phiên bản và quy ước đồng bộ

Phiên bản phát hành của ứng dụng hiện là **V42.10.24**. Các trường nhận diện release đang được kiểm tra đồng bộ giữa `manifest.webmanifest`, tiêu đề/chân trang trong `index.html`, dòng phiên bản trong README và regression/Pages workflow. Service Worker có cache shell riêng cho tài nguyên ứng dụng.

Không ép mọi chuỗi số trong repo về V42.10.24:

- `menu3-pinyin-fix-v42.10.24.js` là runtime Menu 3 đang hoạt động với URL được nhiều thành phần kiểm tra; giữ định danh riêng cho đến khi có thay thế được kiểm thử đồng bộ.
- Tên icon `*-v41*`, tên dataset/cache và ngày tương thích Cloudflare định danh tài sản/dữ liệu hoặc cấu hình thành phần, không phải release ứng dụng.
- Báo cáo/checklist có V42.10.23, V42.10.22 hoặc V42.9.3 ghi lại phiên bản đã kiểm thử; giữ nguyên để bảo toàn lịch sử và phạm vi bằng chứng.

Khi phát hành phiên bản ứng dụng mới, hãy cập nhật nhất quán manifest, nhãn HTML, README, kiểm thử đóng gói, Pages gate và cache shell; giữ nguyên định danh runtime/asset riêng nếu chưa thay đổi chính thành phần đó.

## Dữ liệu, quyền riêng tư và ghi công

Dataset từ điển dựa trên [ph0ngp/CVDICT](https://github.com/ph0ngp/CVDICT), theo giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Giữ ghi công và điều kiện chia sẻ khi phân phối dữ liệu phái sinh. Xem thêm [`LICENSES.txt`](LICENSES.txt) và [`audio/pinyin/ATTRIBUTION.txt`](audio/pinyin/ATTRIBUTION.txt).

Ứng dụng không yêu cầu đăng nhập cho các chức năng cốt lõi. Dữ liệu do một số tính năng lưu trong `localStorage`/IndexedDB chỉ nằm trên trình duyệt/thiết bị đó. Trợ lý AI, dịch, OCR/ASR hoặc chức năng liên quan có thể gửi nội dung đến endpoint/dịch vụ ngoài. Không nhập mật khẩu, khóa API, thông tin tài khoản hoặc dữ liệu riêng tư nhạy cảm.

## Tài liệu liên quan

- [Trạng thái và cách chạy kiểm thử](QA-REPORTS/README.md)
- [Tổng quan các menu và Trợ lý AI](QA-REPORTS/2026-12-01-feature-overview.md)
- [Hướng dẫn triển khai AI Tutor](docs/AI-CHATBOT-DEPLOYMENT.md)
- [Thông tin About/topics của repository](docs/REPOSITORY-ABOUT.md)
- [Bản giới thiệu tính năng cho Zalo](docs/ZALO-POST-GIOI-THIEU-TINH-NANG-2026-12-01.md)
- [Checklist smoke V42.10.23 — hồ sơ lịch sử](QA-REPORTS/2026-12-04-V42.10.23-release-smoke-checklist.md)
- [Kho lưu trữ QA theo phiên bản](QA-REPORTS/archive/README.md)

## Báo lỗi

Khi gửi báo lỗi, hãy nêu thiết bị/hệ điều hành/trình duyệt, menu, bước tái hiện, dữ liệu mẫu, kết quả mong đợi và kết quả thực tế. Ảnh chụp hoặc video ngắn giúp rút ngắn thời gian kiểm tra. Không gửi khóa API, mật khẩu hay thông tin cá nhân.
