# HỌC TIẾNG TRUNG BVT-V43.0

Ứng dụng web/PWA tiếng Việt hỗ trợ tự học tiếng Trung qua từ điển, từ vựng HSK 3.0, ngữ pháp HSK 3.0, luyện Pinyin, thực hành chữ Hán, dịch và một số công cụ nhận diện giọng nói/hình ảnh. Giao diện dùng được trên điện thoại, máy tính bảng và máy tính; các tính năng cốt lõi không yêu cầu đăng nhập tài khoản.

> **Lưu ý:** Đây là công cụ cá nhân hỗ trợ học tập, tra cứu và luyện tập; không phải giáo trình chính thức, không thay thế giáo viên hoặc hệ thống đào tạo/chứng nhận HSK chính thức.

- **Tên ứng dụng chính thức:** **HỌC TIẾNG TRUNG BVT-V43.0**
- **Phiên bản phát hành hiện tại:** **V43.0**
- **Website:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Mã nguồn:** https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- **Nền tảng:** HTML/CSS/JavaScript tĩnh, GitHub Pages, GitHub Actions và PWA Service Worker
- **Ngôn ngữ giao diện:** Tiếng Việt

---

## 1. Các tính năng chính

Ứng dụng gồm **18 menu** độc lập, người học có thể chọn công cụ theo nhu cầu mà không bắt buộc đi theo một lộ trình tuyến tính:

1. **Từ điển tiếng Trung (Menu 1):**
   - **1.1 Tra cứu từ điển:** Tra chữ Hán, Pinyin hoặc nghĩa tiếng Việt từ bộ dữ liệu CVDICT; hỗ trợ phát âm, xem nét viết và phân tích bộ thủ/thành phần chữ. Mỗi thẻ từ có nút **`Hỏi AI về cách dùng`** bên cạnh **`Liên kết từ vựng`**, tự mở và gửi câu hỏi kèm ngữ cảnh từ đang chọn đến AI chat đa năng.
   - **1.2 Từ vựng HSK 3.0:** Duyệt và lọc từ vựng theo cấp độ HSK, xem Pinyin và nghĩa tiếng Việt; mỗi từ đều có nút **`TRA TRONG TỪ ĐIỂN`** và nút **`Hỏi AI về cách dùng`** để mở nhanh AI chat đa năng kèm ngữ cảnh của từ đang chọn.
   - **1.3 Ngữ pháp HSK 3.0:** Tra cứu 593 cấu trúc ngữ pháp theo đề cương CTI, lọc theo cấp độ/nhóm, xem ví dụ kèm Pinyin và bản dịch tiếng Việt, đồng thời có nút **`Hỏi AI về cách dùng`**.
2. **Nhận diện chữ Hán bằng hình ảnh:** Trích xuất chữ Trung từ ảnh bằng OCR, tách từ gợi ý kèm Pinyin/nghĩa và hỗ trợ luyện viết/nghe phát âm.
3. **Dịch nhanh Việt ⇄ Trung:** Tra cứu hai chiều, đối chiếu Pinyin/thanh điệu và xem chi tiết chữ Hán – Pinyin – nghĩa.
4. **Dịch nhanh bằng giọng nói:** Nhận diện lời nói để hỗ trợ dịch Việt/Trung.
5. **Luyện viết Việt → Trung:** Thực hành diễn đạt câu tiếng Việt sang tiếng Trung.
6. **Luyện viết Trung → Việt:** Luyện đọc hiểu và chuyển nghĩa câu tiếng Trung.
7. **Luyện viết Hán tự:** Thực hành viết chữ theo hướng dẫn nét trên màn hình.
8. **Luyện đọc chữ Hán:** Hỗ trợ đọc và nghe phát âm chữ/câu tiếng Trung.
9. **Ghép câu luyện phản xạ:** Sắp xếp thành phần để luyện tạo câu.
10. **Luyện tập từ vựng:** Ôn và thực hành từ tiếng Trung.
11. **Luyện số tiếng Trung:** Học và luyện cách đọc số (kèm trang độc lập tại `/luyen-so/`).
12. **Danh sách 214 bộ thủ:** Xem chữ bộ thủ, Pinyin, nghĩa tiếng Việt, hình gợi nhớ và điều hướng lần lượt qua 214 bộ thủ.
13. **Tài liệu lưu trữ của riêng bạn:** Khu vực quản lý tài liệu cá nhân lưu cục bộ trên trình duyệt (IndexedDB).
14. **Dịch hình ảnh đa ngôn ngữ:** Nhận diện và hỗ trợ dịch nội dung từ ảnh.
15. **Dịch giọng nói đa ngôn ngữ:** Hỗ trợ nhận diện lời nói và dịch.
16. **Luyện nghe Pinyin:** Nghe thanh mẫu, vận mẫu, âm tiết và thanh điệu từ corpus âm thanh Pinyin.
17. **Thử thách nhớ mặt chữ Hán:** Luyện ghi nhớ và nhận diện chữ Hán.
18. **GIÁO TRÌNH HSK 3.0:** Chọn HSK 1–6 hoặc HSK 7–9. HSK 1–6 có đủ 15 bài mỗi cấp; HSK 7–9 có 45 bài. HSK 1 và HSK 2 bám thứ tự New HSK Course 1 và 2. Mỗi bài dùng chung cấu trúc 11 phần: mục tiêu, từ vựng, phát âm, ngữ pháp, ba hội thoại, nghe hiểu, đọc nhanh, ôn tập nhập Hán tự, luyện viết qua Menu 7, kiểm tra cuối bài và khu vực hoạt hình. HSK 1 có 300 từ; HSK 2 có 200 từ mới (ID 301–500), được đối chiếu với dữ liệu HSK 3.0 BVT. HSK 7–9 dùng 5.600 vị trí từ vựng (CTI và từ chuyên đề bổ sung có ghi nguồn), 134 cấu trúc ngữ pháp và 14 phần mỗi bài: thêm bài viết học thuật, dịch hai chiều và luyện nói so với 11 phần của HSK 1–6. Màu trong giáo trình đồng bộ với nút cấp độ ở Menu 1.2: HSK 1 màu tím; HSK 2 màu xanh ngọc. Mỗi bài bỏ khu vực video/hoạt hình; liên kết audio ngoài đặt ở phần cuối bài.

---

## 2. Hệ thống dữ liệu HSK

- **Từ điển CVDICT (`data/cvdict-vi-2024-tones-122523.json`):** 122.523 mục từ điển tiếng Trung – Pinyin – nghĩa tiếng Việt, được tải riêng và lưu cache trên thiết bị qua Service Worker/IndexedDB.
- **Từ vựng HSK 3.0 (`data/hsk-3.0-cti-2026-12-05.json`, `hsk-dictionary.js`):** Snapshot đề cương HSK 3.0 của CTI gồm 11.000 mục, phân loại theo cấp độ HSK và đối chiếu nghĩa chính xác với CVDICT. Xem chi tiết tại [docs/HSK-3.0-DATA.md](docs/HSK-3.0-DATA.md).
- **Giáo trình HSK 7–9 (`data/hsk7-9-course-lessons.json`, `content/hsk7-9/`, `menu18-hsk-course.js`):** 45 bài, 5.600 vị trí từ vựng, 134 cấu trúc ngữ pháp; dữ liệu sinh từ `content/hsk7-9/lessons/lesson-01..45.json` bằng `scripts/build_hsk7_9_course.py` và kiểm tra bằng `scripts/validate_hsk7_9_lessons.py`. Aggregate được cache lười (runtime cache) để mở bài khi offline sau lần tải đầu.
- **Giáo trình HSK 3.0 (`data/hsk1-course-lessons.json`, `data/hsk2-course-lessons.json`, `menu18-hsk-course.js`):** HSK 1 gồm 15 bài/300 từ; HSK 2 gồm 15 bài/200 từ mới, 45 điểm ngôn ngữ được triển khai theo bài, giao diện xanh ngọc đồng bộ với màu HSK 2 ở Menu 1.2, audio phát âm và luyện viết qua Menu 7. Dữ liệu HSK 2 được precache để mở bài khi offline.
- **Ngữ pháp HSK 3.0 (`data/hsk-grammar-3.0-cti-2026-12-10.json`, `data/menu1-grammar-593-vi.json`, `hsk-grammar-browser.js`):** Bộ dữ liệu 593 cấu trúc ngữ pháp HSK 3.0 kèm giải thích tiếng Việt, Pinyin và câu ví dụ. Xem chi tiết tại [docs/HSK-GRAMMAR-3.0-DATA.md](docs/HSK-GRAMMAR-3.0-DATA.md).

---

## 3. Chức năng AI

Ứng dụng tích hợp **AI chat đa năng** (`bvt-ai-chat-widget.js`) dưới dạng khung chat nổi:

- **AI chat đa năng:** Trả lời các câu hỏi tự do về tiếng Trung, từ vựng, ngữ pháp và cách diễn đạt; hỗ trợ đính kèm ảnh/tệp (tối đa 3 tệp). Lịch sử hội thoại được lưu cục bộ trên trình duyệt (`localStorage`).
- **Hỏi AI về ngữ pháp (Menu 1.3):** Khi bấm nút `Hỏi AI về cách dùng` ở một cấu trúc ngữ pháp, ứng dụng tự động mở AI chat đa năng và điền sẵn câu hỏi kèm cấu trúc, Pinyin, nghĩa và cấp độ HSK.
- **Hỏi AI về cách dùng từ điển (Menu 1.1):** Khi bấm nút `Hỏi AI về cách dùng` trên một thẻ từ điển, ứng dụng tự động mở AI chat đa năng và gửi ngay câu hỏi kèm chữ Hán giản thể/phồn thể, Pinyin, nghĩa và thông tin HSK của đúng mục từ đang chọn.
- **Hỏi AI về cách dùng từ vựng (Menu 1.2):** Khi bấm nút `Hỏi AI về cách dùng` ở một từ vựng HSK, ứng dụng tự động mở AI chat đa năng và điền sẵn yêu cầu giải thích cách dùng, ngữ cảnh thực tế, lỗi thường gặp, câu ví dụ kèm Pinyin/nghĩa và phân biệt từ gần nghĩa (nếu có) dựa trên đúng bản ghi từ vựng đang chọn.

**Cấu hình & bảo mật AI:**
- Yêu cầu AI được gửi qua Cloudflare Worker (`bvt-ai-chat-worker.js`) để giữ API key ở phía máy chủ, tuyệt đối không đưa API key, token hay mật khẩu xuống mã nguồn trình duyệt.
- Không gửi thông tin nhạy cảm hoặc dữ liệu cá nhân quan trọng vào khung chat AI.

---

## 4. Hướng dẫn sử dụng

1. Mở website [https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/](https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/) bằng trình duyệt trên máy tính, máy tính bảng hoặc điện thoại.
2. **Cài đặt PWA (tùy chọn):**
   - Trên iPhone/iPad (Safari): chọn **Chia sẻ → Thêm vào Màn hình chính**.
   - Trên Android (Chrome): chọn **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**.
3. **Tra cứu & học tập:**
   - Chọn **Menu 1** để tra từ điển (1.1), duyệt từ vựng HSK 3.0 (1.2) hoặc tra 593 cấu trúc ngữ pháp HSK 3.0 (1.3).
   - Tại Menu 1.1, bấm **`Hỏi AI về cách dùng`** ngay cạnh **`Liên kết từ vựng`** trên thẻ từ để gửi câu hỏi trực tiếp đến AI chat đa năng.
   - Tại Menu 1.2, bấm **`TRA TRONG TỪ ĐIỂN`** để xem chi tiết từ trong từ điển, hoặc bấm **`Hỏi AI về cách dùng`** để mở AI chat đa năng với ngữ cảnh của từ đó.
   - Tại Menu 1.3, bấm **`Hỏi AI về cách dùng`** để hỏi AI về cấu trúc ngữ pháp đang xem.
   - Chọn các menu 2–17 để nhận diện ảnh OCR, dịch nhanh, luyện viết, luyện đọc, nghe Pinyin hoặc quản lý tài liệu cá nhân.

---

## 5. Hướng dẫn chạy dự án cục bộ & kiểm thử

Dự án là ứng dụng web tĩnh thuần HTML/CSS/JavaScript, **không có `package.json`, không sử dụng `npm install` hay bundler build riêng**.

### Chạy cục bộ

Cần **Python 3** để phục vụ ứng dụng qua HTTP (Service Worker/PWA không hoạt động nếu mở trực tiếp bằng `file://`):

```bash
git clone https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt.git
cd hoc-tieng-trung-bvt
python3 -m http.server 8000
```

Sau đó mở trình duyệt tại: <http://localhost:8000/>

### Kiểm thử

Cần **Node.js 22 trở lên** (sử dụng module `node:test` tích hợp sẵn):

```bash
node --test qa-tests/*.test.cjs
```

Kiểm tra cú pháp các file JavaScript và script Python:

```bash
node --check hsk-dictionary.js hsk-grammar-browser.js sw.js bvt-ai-chat-widget.js
python3 -m py_compile tools/*.py
```

---

## 6. Cấu trúc thư mục

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Điểm vào chính của ứng dụng (giao diện 18 menu và logic trình duyệt). |
| `hsk-dictionary.js` | Bộ duyệt, lọc và hiển thị từ vựng HSK 3.0 tại Menu 1.2 (kèm nút tra từ điển và Hỏi AI). |
| `hsk-grammar-browser.js`, `hsk-grammar-browser.css` | Bộ duyệt và lọc 593 cấu trúc ngữ pháp HSK 3.0 tại Menu 1.3. |
| `menu18-hsk-course.js` | Runtime cho giao diện cấp độ HSK 1–2 và các bài học Menu 18 – GIÁO TRÌNH HSK 3.0. |
| `menu3-pinyin-fix-v42.10.24.js` | Runtime hỗ trợ Menu 3 (dịch nhanh và Pinyin; giữ nguyên mã định danh tệp riêng). |
| `bvt-ai-chat-widget.js` | Widget AI chat đa năng trên trình duyệt. |
| `bvt-ai-chat-worker.js`, `wrangler.toml` | Cloudflare Worker xử lý yêu cầu AI ở phía máy chủ. |
| `data/` | Chứa các bộ dữ liệu JSON (CVDICT, từ vựng HSK 3.0, ngữ pháp HSK 3.0). |
| `audio/pinyin/` | Corpus âm thanh Pinyin (kèm `ATTRIBUTION.txt`). |
| `luyen-so/index.html` | Trang luyện số tiếng Trung độc lập xuất bản tại `/luyen-so/`. |
| `sw.js`, `manifest.webmanifest` | Service Worker và cấu hình PWA. |
| `qa-tests/` | Bộ kiểm thử hồi quy Node.js (`*.test.cjs`). |
| `tools/`, `scripts/` | Các script Python hỗ trợ kiểm tra, đóng gói và xử lý dữ liệu. |
| `.github/workflows/` | Cấu hình GitHub Actions kiểm thử và triển khai GitHub Pages. |

---

## 7. Triển khai

Ứng dụng được triển khai tự động lên **GitHub Pages** từ nhánh `main` thông qua workflow `.github/workflows/deploy-pages.yml`:
- Tạo dữ liệu ngữ pháp HSK có chú thích Pinyin bằng `scripts/build_hsk_grammar.py`.
- Đóng gói các tệp tĩnh (`index.html`, `*.js`, `*.css`, `data/`, `audio/`, `luyen-so/`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `sitemap.xml`, biểu tượng và `assets/`) vào thư mục `site/`.
- Upload artifact và triển khai bằng `actions/upload-pages-artifact` và `actions/deploy-pages`.

---

## 8. Lưu ý và đóng góp

- Không sửa đổi trực tiếp cấu trúc dữ liệu JSON trong `data/` hoặc đổi ID bản ghi nếu không có yêu cầu rõ ràng.
- Không đưa API key, token, mật khẩu hoặc thông tin bí mật vào mã nguồn frontend hay tài liệu.
- Trước khi gửi thay đổi, hãy chạy `node --test qa-tests/*.test.cjs` và `git diff --check` để đảm bảo không phát sinh lỗi hồi quy và không thay đổi định dạng line ending (LF).
