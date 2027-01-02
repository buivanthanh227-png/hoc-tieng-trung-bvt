# HỌC TIẾNG TRUNG BVT-V43.0

**Học thêm một ngôn ngữ — Sống thêm một cuộc đời.**

HỌC TIẾNG TRUNG BVT là ứng dụng web/PWA hỗ trợ người Việt tự học tiếng Trung thông qua tra cứu từ điển, học từ vựng và ngữ pháp HSK 3.0, luyện nghe – đọc – viết, dịch thuật và thực hành chữ Hán.

Dự án được xây dựng từ góc nhìn của một người đang học tiếng Trung: tập trung vào những công cụ có thể sử dụng trực tiếp trong quá trình học, tra cứu và luyện tập hằng ngày.

> BVT là công cụ hỗ trợ tự học, không phải giáo trình chính thức, đơn vị tổ chức thi hoặc hệ thống cấp chứng chỉ HSK. Nội dung giải thích, bản dịch và kết quả nhận diện cần được xem xét theo ngữ cảnh.

## Truy cập

- **Website:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **GitHub:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- **Nhánh chính:** `main`
- **Phiên bản phát hành hiện tại:** **V43.0**

## Tổng quan chức năng

Ứng dụng hiện có 18 mục chức năng chính. Các chức năng từ vựng và ngữ pháp HSK được tập trung trong Menu 1; các công cụ luyện tập và xử lý nội dung được bố trí thành những menu riêng.

| Menu | Chức năng | Nội dung chính |
|---|---|---|
| **1** | **Từ điển và ngữ pháp HSK 3.0** | Gồm hai khu vực đang hiển thị: 1.2 Từ vựng HSK 3.0; 1.3 Ngữ pháp HSK 3.0 (1.1 Từ điển tiếng Trung đã ẩn, giữ mã và dữ liệu làm dự phòng). Có thể chuyển mục từ hoặc cấu trúc đang xem sang AI chat để hỏi cách dùng. |
| **2** | Nhận diện chữ Hán bằng hình ảnh | Nhận diện nội dung tiếng Trung từ hình ảnh để hỗ trợ tra cứu và học tập. |
| **3** | Dịch nhanh Việt ⇄ Trung | Dịch văn bản hai chiều; giao diện có khu vực dịch đoạn văn bản và nội dung từ tệp. |
| **4** | Dịch nhanh bằng giọng nói | Nhận diện lời nói và hỗ trợ dịch Việt – Trung. |
| **5** | Luyện viết Việt → Trung | Thực hành chuyển câu tiếng Việt sang tiếng Trung. |
| **6** | Luyện viết Trung → Việt | Thực hành đọc hiểu và diễn đạt câu tiếng Trung bằng tiếng Việt. |
| **7** | Luyện viết Hán tự | Quan sát thứ tự nét và luyện viết chữ Hán trên màn hình. |
| **8** | Luyện đọc chữ Hán | Hỗ trợ đọc chữ/câu tiếng Trung và nghe phát âm. |
| **9** | Ghép câu luyện phản xạ | Sắp xếp thành phần câu để luyện cấu trúc và phản xạ tạo câu. |
| **10** | Luyện tập từ vựng | Tạo danh sách từ để thực hành; có thể lấy từ các nguồn từ vựng trong ứng dụng. |
| **11** | Luyện số tiếng Trung | Học và thực hành cách đọc số tiếng Trung; có trang riêng tại `/luyen-so/`. |
| **12** | Danh sách 214 bộ thủ | Tra cứu bộ thủ, Pinyin, nghĩa và thông tin chữ Hán liên quan. |
| **13** | Tài liệu lưu trữ cá nhân | Lưu và quản lý tài liệu học tập trên trình duyệt đang sử dụng. |
| **14** | Dịch hình ảnh đa ngôn ngữ | Nhận diện và hỗ trợ dịch nội dung từ hình ảnh. |
| **15** | Dịch giọng nói đa ngôn ngữ | Nhận diện giọng nói và hỗ trợ dịch nhiều ngôn ngữ. |
| **16** | Luyện nghe phiên âm tiếng Trung | Bảng phiên âm, luyện nghe ngẫu nhiên và bài luyện nghe nâng cao. |
| **17** | Thử thách nhớ mặt chữ Hán | Trò chơi ghi nhớ và nhận diện chữ Hán theo nguồn từ vựng được chọn. |
| **18** | Giáo trình HSK 3.0 (1 đến 9) | Trình duyệt bài học HSK 1–6 và ba chặng C1, C2, C3 cho nội dung HSK 7–9. |

### Menu 1 — Từ điển, từ vựng và ngữ pháp

**1.1 Từ điển tiếng Trung (đang ẩn)**
- Khu vực này đã ẩn khỏi giao diện từ 2027-01-03. Mã giao diện, công cụ tra cứu và tệp `data/cvdict-vi-2024-tones-122523.json` vẫn nằm trong repo làm dự phòng.
- Website không tải và không phát hành tệp CVDICT nữa; các menu từng dùng dữ liệu này nay đọc chung 11.000 mục HSK 3.0.
- Bật lại: bỏ thuộc tính `hidden` ở `#menu1-tab-dict` và `#menu1-panel-dict`.

**1.2 Từ vựng HSK 3.0**
- Chọn HSK 1, HSK 2, HSK 3, HSK 4, HSK 5, HSK 6 hoặc HSK 7–9.
- Tìm kiếm trong cấp độ đã chọn.
- Xem chữ Hán, Pinyin, nghĩa tiếng Việt và thông tin từ loại.
- Mở từ trong từ điển hoặc chuyển nội dung từ đang chọn sang AI chat để hỏi cách dùng.

**1.3 Ngữ pháp HSK 3.0**
- Tra cứu và lọc 593 bản ghi cấu trúc ngữ pháp.
- Tìm theo ID, chữ Hán, Pinyin hoặc nội dung tiếng Việt.
- Xem nhóm ngữ pháp và các câu ví dụ.
- Chuyển cấu trúc đang xem sang AI chat để yêu cầu giải thích cách sử dụng.


**1.4 LUYỆN VIẾT HÁN TỰ THEO TỪNG NÉT**
- Chọn cấp độ HSK 1–9 để duyệt danh sách từ vựng.
- Danh sách hiển thị 20 từ mỗi trang, bố trí 4 hàng × 5 cột; có nút chuyển trang trước/sau.
- Chọn từ rồi chọn chữ Hán để mở bài luyện viết trên giấy ô ly.
- Mẫu nét sử dụng trực tiếp đường nét gốc của bộ dữ liệu Hanzi Writer, giữ đúng hình dáng và hướng chữ.
- Bài luyện tích lũy: ô thứ nhất viết nét 1; ô thứ hai viết lại nét 1–2; các ô tiếp theo tiếp tục tăng dần đến hết chữ.

### Menu 18 — Giáo trình HSK 3.0

Menu 18 hiện được tích hợp trong ứng dụng chính, không phải một website độc lập.

- Menu 18 chỉ là trình duyệt giáo trình HSK 1–9. Không có đăng nhập, hồ sơ người học, kho tài liệu riêng, OCR tài liệu cá nhân hay lịch sử hội thoại trên Supabase. Sản phẩm AI Bot cũ đã được loại bỏ khỏi mã nguồn ngày 2027-01-02.
- HSK 1–6: mỗi cấp có 15 bài học.
- HSK 7–9: được chia thành ba chặng học tập C1, C2 và C3; mỗi chặng có 15 bài.
- Tổng cộng: **135 bài học**.
- Mỗi bài có các phần nội dung như từ vựng, ngữ pháp, hội thoại, nghe và đọc.
- Tổng dữ liệu giáo trình gồm 135 bài đọc, 135 bài nghe và 405 đoạn hội thoại.

C1, C2 và C3 là cách BVT chia nội dung HSK 7–9 thành các chặng học tập; không phải ba cấp độ HSK chính thức độc lập.

- Tài liệu tham khảo cho một số nội dung HSK 1–2: **New HSK Course 1 và New HSK Course 2 trên Bdemy**: https://bdemy.co/library/new-hsk-course-1-textbook/read. Nội dung giải thích, hội thoại và hoạt động học trong ứng dụng được biên soạn cho BVT; không sao chép hoặc phân phối lại toàn bộ sách có bản quyền.

## Dữ liệu học tập

Các số liệu dưới đây mô tả dữ liệu được lưu trong repository tại thời điểm cập nhật tài liệu. Số bản ghi trong tệp dữ liệu không nhất thiết đồng nhất với số mục được giao diện hiển thị sau khi xử lý.


Menu 1.1 (từ điển 122.523 mục) đã ẩn khỏi giao diện từ 2027-01-03. Mã và tệp dữ liệu vẫn nằm trong repo làm dự phòng, nhưng website không tải và không phát hành tệp CVDICT; mọi menu đọc chung 11.000 mục HSK 3.0 (kèm nghĩa tiếng Việt đã kiểm).
| Nhóm dữ liệu | Quy mô | Tệp dữ liệu chính |
|---|---:|---|
| Từ điển Trung–Việt (Menu 1.1, đang ẩn) | 122.523 bản ghi — chỉ giữ trong repo làm dự phòng, **không phát hành** | `data/cvdict-vi-2024-tones-122523.json` |
| Nghĩa tiếng Việt cho 11.000 từ HSK | 11.000 mục | `data/hsk-3.0-vi-gloss-20270101.json` |
| Từ vựng HSK 3.0 | 11.000 mục | `data/hsk-3.0-cti-2026-12-05.json` |
| Ngữ pháp HSK 3.0 | 593 cấu trúc | `data/menu1-grammar-593-vi.json` |
| Giáo trình HSK 1–6 | 90 bài | `data/hsk1-course-lessons.json` đến `data/hsk6-course-lessons.json` |
| Giáo trình HSK 7–9 | 45 bài | `data/hsk7-9-course-lessons.json` |
| Bộ thủ tiếng Trung | 214 bộ thủ | Dữ liệu bộ thủ được sử dụng trong ứng dụng |
| Dữ liệu thứ tự nét | 9.796 tệp chữ Hán | `data/stroke-data/v2.0.1/` |

### Phân bố từ vựng HSK 3.0

| Cấp độ | Số mục |
|---|---:|
| HSK 1 | 300 |
| HSK 2 | 200 |
| HSK 3 | 500 |
| HSK 4 | 1.000 |
| HSK 5 | 1.600 |
| HSK 6 | 1.800 |
| HSK 7–9 | 5.600 |
| **Tổng** | **11.000** |

### Phân bố ngữ pháp HSK 3.0

| Cấp độ | Số cấu trúc |
|---|---:|
| HSK 1 | 70 |
| HSK 2 | 78 |
| HSK 3 | 96 |
| HSK 4 | 95 |
| HSK 5 | 70 |
| HSK 6 | 50 |
| HSK 7–9 | 134 |
| **Tổng** | **593** |

Dữ liệu ngữ pháp tiếng Việt được biên soạn bổ sung để hỗ trợ người học; cần phân biệt phần dữ liệu tham chiếu CTI với phần giải thích và bản dịch do BVT biên soạn. Metadata hiện tại của tệp ngữ pháp ghi nhận 592/593 mục đã hoàn thành biên soạn.

### Phân biệt dữ liệu HSK và dữ liệu giáo trình

- Bộ từ vựng 11.000 mục là dữ liệu HSK 3.0 theo snapshot được lưu trong repository.
- Kho ngữ pháp 593 cấu trúc là dữ liệu tra cứu tại Menu 1.3.
- Các mục từ vựng và ngữ pháp được nhúng trong từng bài học giáo trình là dữ liệu phục vụ nội dung bài học; số bản ghi trong bài học không đồng nghĩa với số mục trong hai kho tra cứu nói trên.
- C1/C2/C3 là cách tổ chức bài học của BVT đối với HSK 7–9.

## AI và các dịch vụ hỗ trợ

Ứng dụng có giao diện AI chat và các thành phần xử lý phía dịch vụ:

| Thành phần | Tệp |
|---|---|
| Giao diện AI chat | `bvt-ai-chat-widget.js` |
| Worker xử lý AI chat | `bvt-ai-chat-worker.js` |
| Nhận diện giọng nói | `asr-worker.js`, `asr-voice-worker.js` và các worker liên quan |
| Nhận diện hình ảnh | `ocr-worker.js` |
| Cấu hình Cloudflare Worker | `wrangler.toml` |

AI chat có thể được mở từ các điểm tích hợp trong ứng dụng, chẳng hạn nút hỏi cách dùng từ vựng hoặc ngữ pháp. Nội dung trả lời của AI là phần hỗ trợ tham khảo; người học nên đối chiếu với ngữ cảnh và tài liệu học tập.

Các dịch vụ bên ngoài có thể có giới hạn truy cập, hạn mức hoặc yêu cầu cấu hình riêng. Không đưa API key, token, mật khẩu hoặc thông tin bí mật vào mã nguồn frontend.

## Công nghệ và cách hoạt động

- **Frontend:** HTML, CSS và JavaScript.
- **Kiến trúc:** ứng dụng web tĩnh, các chức năng được tổ chức theo module.
- **Hosting:** GitHub Pages.
- **PWA:** Web App Manifest và Service Worker để quản lý tài nguyên được cache.
- **Xử lý dịch vụ:** một số chức năng sử dụng Cloudflare Worker hoặc API được cấu hình riêng.
- **Dữ liệu:** JSON lưu trong repository và được tải theo nhu cầu của từng chức năng.

Ứng dụng không sử dụng quy trình bundler riêng và không cần `npm install` để chạy giao diện cơ bản. Việc cache của PWA hỗ trợ một phần tài nguyên; không nên hiểu rằng mọi chức năng và dịch vụ bên ngoài đều hoạt động đầy đủ khi thiết bị ngoại tuyến.

## Chạy dự án trên máy tính

### Yêu cầu

- Trình duyệt hiện đại.
- Python 3 để chạy máy chủ HTTP cục bộ.
- Node.js 22 trở lên nếu muốn chạy bộ kiểm thử.

### Khởi chạy

```bash
git clone https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt.git
cd hoc-tieng-trung-bvt
python3 -m http.server 8000
```

Mở địa chỉ:

```
http://localhost:8000/
```

Nên chạy qua HTTP thay vì mở trực tiếp `index.html` bằng `file://`, vì Service Worker và một số chức năng tải dữ liệu cần môi trường máy chủ.

### Chạy kiểm thử

```bash
node --test qa-tests/*.test.cjs
```

Một số kiểm tra cú pháp có thể chạy riêng:

```bash
node --check hsk-dictionary.js
node --check hsk-grammar-browser.js
node --check menu18-hsk-course.js
node --check bvt-ai-chat-widget.js
node --check sw.js
git diff --check
```

Kiểm tra dữ liệu giáo trình HSK 7–9:

```bash
python3 scripts/validate_hsk7_9_lessons.py
```

## Cấu trúc repository

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang chính, giao diện và các phần xử lý nội tuyến. |
| `hsk-dictionary.js` | Module từ vựng HSK 3.0 tại Menu 1.2. |
| `hsk-grammar-browser.js`, `hsk-grammar-browser.css` | Module tra cứu ngữ pháp HSK 3.0 tại Menu 1.3. |
| `menu18-hsk-course.js` | Module giáo trình HSK 3.0. |
| `bvt-ai-chat-widget.js` | Giao diện AI chat. |
| `bvt-ai-chat-worker.js` | Worker xử lý AI chat. |
| `asr-*.js`, `ocr-worker.js` | Các thành phần nhận diện giọng nói và hình ảnh. |
| `data/` | Từ điển, từ vựng, ngữ pháp, bài học và dữ liệu chữ Hán. |
| `content/` | Tài liệu nguồn và nội dung biên soạn liên quan đến giáo trình. |
| `audio/` | Tài nguyên âm thanh và thông tin ghi công. |
| `luyen-so/` | Trang luyện số tiếng Trung độc lập. |
| `vendor/` | Thư viện bên thứ ba được lưu trong repository. |
| `qa-tests/` | Kiểm thử hồi quy bằng Node.js và các bài kiểm tra liên quan. |
| `scripts/`, `tools/` | Công cụ tạo, kiểm tra và hỗ trợ dữ liệu. |
| `.github/workflows/` | Quy trình kiểm thử và triển khai tự động. |
| `docs/`, `QA/`, `QA-REPORTS/` | Tài liệu dự án và báo cáo chuyên môn. |
| `LICENSES.txt` | Thông tin giấy phép và ghi công tài nguyên bên thứ ba. |

## Triển khai

Website được cấu hình triển khai bằng GitHub Actions lên GitHub Pages từ nhánh `main`.

Workflow chính: `.github/workflows/deploy-pages.yml`.

Quy trình triển khai hiện tại thực hiện các bước chính:
1. Lấy mã nguồn từ nhánh `main`.
2. Thiết lập Node.js và Python.
3. Chuẩn bị dữ liệu Pinyin cho phần ngữ pháp theo quy trình build.
4. Chạy các nhóm kiểm thử được khai báo trong workflow.
5. Đóng gói HTML, CSS, JavaScript, dữ liệu, âm thanh, thư viện và tài nguyên PWA vào thư mục triển khai.
6. Tạo `build-info.json` chứa commit SHA và nhãn phiên bản `V43.0`.
7. Triển khai artifact lên GitHub Pages.

## Nguồn dữ liệu và ghi công

- **HSK 3.0:** Chinese Testing International (CTI), trang đề cương: https://www.chinesetest.cn/syllabus. Snapshot từ vựng và dữ liệu ngữ pháp được lưu trong thư mục `data/`.
- **CVDICT / CC-CEDICT:** dữ liệu từ điển Trung–Việt; tham khảo https://github.com/ph0ngp/CVDICT. Giấy phép dữ liệu được ghi nhận là Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/.
- **Hanzi Writer:** https://github.com/chanind/hanzi-writer.
- **Hanzi Writer Data:** https://github.com/chanind/hanzi-writer-data.
- **Make Me a Hanzi:** https://github.com/skishore/makemeahanzi.
- **AnimCJK:** https://github.com/parsimonhi/animCJK.
- **Âm thanh Pinyin:** https://github.com/hugolpz/audio-cmn, commit nguồn `f759a0f18f27690742957619e1248ed91e9b3f2c`, nhập từ `24k-abr/syllabs`, người đọc Chen Wang. Giấy phép Creative Commons Attribution-ShareAlike (CC BY-SA); xem `audio/pinyin/ATTRIBUTION.txt`.
- **Thư viện bên thứ ba:** xem `LICENSES.txt` và các tệp giấy phép đi kèm trong repository.

Dữ liệu và thư viện bên thứ ba vẫn phải giữ thông tin nguồn, giấy phép và ghi công tương ứng khi được sử dụng hoặc phân phối lại. README này không thay thế các tệp giấy phép gốc.

## Ghi chú phiên bản

- Nhãn phiên bản ứng dụng hiện tại: **V43.0**.
- Thay đổi nội dung README, mã cache hoặc chuỗi truy vấn tài nguyên không tự động tạo ra phiên bản sản phẩm mới.
- Các thống kê trong tài liệu phản ánh những tệp dữ liệu đang có trong repository; khi dữ liệu nguồn thay đổi, số liệu mô tả cần được đối chiếu lại.
