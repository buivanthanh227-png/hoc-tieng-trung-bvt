# HỌC TIẾNG TRUNG BVT-V43.0

Ứng dụng web/PWA học tiếng Trung bằng tiếng Việt, phát triển theo hướng tra cứu và thực hành trực tiếp. Dự án gồm từ điển Trung–Việt, dữ liệu từ vựng và ngữ pháp HSK 3.0, giáo trình HSK 1–9 theo cấu trúc học tập của BVT, công cụ luyện Pinyin, chữ Hán, dịch thuật và nhận diện nội dung từ ảnh/giọng nói.

> Đây là công cụ hỗ trợ tự học và luyện tập. Ứng dụng không phải giáo trình hoặc hệ thống thi/chứng nhận HSK chính thức; bản dịch và giải thích cần được đối chiếu theo ngữ cảnh.

## Thông tin dự án

- **Tên ứng dụng:** HỌC TIẾNG TRUNG BVT-V43.0
- **Phiên bản phát hành hiện tại:** **V43.0**
- **Website:** <https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/>
- **Mã nguồn:** <https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt>
- **Nhánh triển khai:** `main`
- **Nền tảng:** HTML, CSS và JavaScript; GitHub Pages; Service Worker/PWA
- **Ngôn ngữ giao diện:** Tiếng Việt
- **Yêu cầu:** Trình duyệt hiện đại; Python 3 để chạy máy chủ HTTP cục bộ; Node.js 22 trở lên để chạy bộ kiểm thử.

---

## 1. Các khu vực chức năng

Ứng dụng có 18 menu học tập. Menu 18 là trình duyệt giáo trình HSK 3.0, được nạp vào giao diện chính bằng `menu18-hsk-course.js`.

| Menu | Chức năng |
|---|---|
| **1. Từ điển tiếng Trung** | **1.1** Tra từ điển Trung–Việt; **1.2** duyệt từ vựng HSK 3.0; **1.3** tra cứu ngữ pháp HSK 3.0. Các mục từ/điểm ngữ pháp có thể mở AI chat để hỏi cách dùng theo ngữ cảnh. |
| **2. Nhận diện chữ Hán bằng hình ảnh** | Nhận diện chữ Trung từ ảnh, tách nội dung để tra cứu và luyện tập. |
| **3. Dịch nhanh Việt ⇄ Trung** | Hỗ trợ dịch hai chiều, đối chiếu chữ Hán và Pinyin. |
| **4. Dịch nhanh bằng giọng nói** | Nhận diện lời nói để hỗ trợ dịch Việt/Trung. |
| **5. Luyện viết Việt → Trung** | Luyện chuyển câu tiếng Việt thành câu tiếng Trung. |
| **6. Luyện viết Trung → Việt** | Luyện đọc hiểu và diễn đạt nghĩa tiếng Việt từ câu tiếng Trung. |
| **7. Luyện viết Hán tự** | Luyện thứ tự nét và thao tác viết chữ Hán trên màn hình. |
| **8. Luyện đọc chữ Hán** | Hỗ trợ đọc và nghe phát âm chữ/câu tiếng Trung. |
| **9. Ghép câu luyện phản xạ** | Sắp xếp thành phần câu để rèn phản xạ tạo câu. |
| **10. Luyện tập từ vựng** | Ôn tập và thực hành từ tiếng Trung. |
| **11. Luyện số tiếng Trung** | Học và luyện cách đọc số; có trang độc lập tại `/luyen-so/`. |
| **12. Danh sách 214 bộ thủ** | Tra cứu bộ thủ, Pinyin, nghĩa và hình gợi nhớ. |
| **13. Tài liệu cá nhân** | Lưu trữ và quản lý tài liệu học tập cục bộ trên trình duyệt. |
| **14. Dịch hình ảnh đa ngôn ngữ** | Nhận diện và hỗ trợ dịch văn bản từ ảnh. |
| **15. Dịch giọng nói đa ngôn ngữ** | Nhận diện lời nói và hỗ trợ dịch đa ngôn ngữ. |
| **16. Luyện nghe Pinyin** | Nghe thanh mẫu, vận mẫu, âm tiết và thanh điệu. |
| **17. Thử thách nhớ mặt chữ Hán** | Luyện nhận diện và ghi nhớ chữ Hán. |
| **18. GIÁO TRÌNH HSK 3.0 (1 ĐẾN 9)** | Chọn cấp học HSK 1–6 hoặc nhóm học HSK 7–9; mở bài học, nghe ví dụ và luyện tập theo từng phần. |

### Menu 1 — Từ điển, từ vựng và ngữ pháp

- **1.1 Tra từ điển:** Tra chữ Hán, Pinyin hoặc nghĩa tiếng Việt; hỗ trợ phát âm, xem thứ tự nét và phân tích thành phần chữ.
- **1.2 Từ vựng HSK 3.0:** Lọc từ theo cấp độ, xem Pinyin, nghĩa tiếng Việt, từ loại và mở mục từ trong từ điển.
- **1.3 Ngữ pháp HSK 3.0:** Tra cứu 593 cấu trúc, lọc theo cấp độ/nhóm, xem ví dụ và yêu cầu AI giải thích.
- **Hỏi AI về cách dùng:** Các nút hỏi AI truyền mục từ hoặc cấu trúc đang chọn làm ngữ cảnh; người học không cần tự chép lại nội dung đó.

### Menu 18 — Giáo trình HSK 3.0

Menu 18 có **9 nút lựa chọn**: HSK 1–6 và ba nhóm học C1, C2, C3 tương ứng với nội dung HSK 7–9. Mỗi cấp/nhóm có **15 bài học**, tổng cộng **135 bài**.

#### Thống kê bài học và hoạt động

| Cấp/nhóm | Bài học | Bài đọc | Bài nghe | Đoạn hội thoại | Lượt lời trong hội thoại |
|---|---:|---:|---:|---:|---:|
| HSK 1 | 15 | 15 | 15 | 45 | 103 |
| HSK 2 | 15 | 15 | 15 | 45 | 165 |
| HSK 3 | 15 | 15 | 15 | 45 | 194 |
| HSK 4 | 15 | 15 | 15 | 45 | 180 |
| HSK 5 | 15 | 15 | 15 | 45 | 135 |
| HSK 6 | 15 | 15 | 15 | 45 | 135 |
| C1 (bài 1–15) | 15 | 15 | 15 | 45 | 316 |
| C2 (bài 16–30) | 15 | 15 | 15 | 45 | 337 |
| C3 (bài 31–45) | 15 | 15 | 15 | 45 | 315 |
| **Tổng** | **135** | **135** | **135** | **405** | **1.880** |

**Cách hiểu các số liệu:** mỗi bài học có 1 object bài đọc (`reading`), 1 object bài nghe (`listening`) và 3 object đoạn hội thoại (`dialogues`). Vì vậy, mỗi cấp có 15 bài đọc, 15 bài nghe và 45 đoạn hội thoại. “Lượt lời” là tổng số phần tử trong `dialogue.lines`, không phải số bài học hay số đoạn hội thoại. Cả 135 bài đều có đủ các trường cấu trúc chính: `words`, `grammar`, `dialogues`, `listening` và `reading`.

#### Thống kê từ vựng

Các số dưới đây lần lượt là **số bản ghi từ vựng / số ID duy nhất / số chữ Hán duy nhất** trong từng cấp/nhóm. “Chữ Hán duy nhất” đếm theo chuỗi chữ Hán, không thay thế số lượng bản ghi hoặc ID.

| Cấp/nhóm | Bản ghi từ vựng | ID duy nhất | Chữ Hán duy nhất |
|---|---:|---:|---:|
| HSK 1 | 300 | 300 | 300 |
| HSK 2 | 200 | 200 | 198 |
| HSK 3 | 500 | 500 | 499 |
| HSK 4 | 1.000 | 1.000 | 997 |
| HSK 5 | 1.600 | 1.600 | 1.595 |
| HSK 6 | 1.800 | 1.800 | 1.797 |
| C1 | 1.868 | 1.868 | 1.865 |
| C2 | 1.867 | 1.867 | 1.866 |
| C3 | 1.865 | 1.865 | 1.862 |
| **Tổng vị trí từ vựng** | **11.000** | **11.000 ID trong từng nhóm cộng lại** | — |

Giá trị từ vựng mà các nút Menu 18 hiển thị là 300, 200, 500, 1.000, 1.600, 1.800, 1.868, 1.867 và 1.865 tương ứng. HSK 2 hiển thị “200 từ mới”.

#### Ngữ pháp: phân biệt nội dung bài học và kho chuẩn

Có hai tập dữ liệu khác nhau, không nên cộng hoặc so sánh chúng như cùng một loại thống kê:

1. **Ngữ pháp trong bài học** là số phần tử thực tế trong các mảng `lesson.grammar` của giáo trình. Toàn bộ 135 bài có tổng cộng 572 bản ghi ngữ pháp được nhúng.
2. **Kho chuẩn HSK 3.0** là 593 bản ghi trong `data/menu1-grammar-593-vi.json`. Các nút HSK 1–6 của Menu 18 hiển thị số cấu trúc thuộc kho chuẩn này, không phải số phần tử `lesson.grammar`.

| Cấp/nhóm | Bản ghi ngữ pháp trong bài học | ID / tham chiếu trong dữ liệu bài học | Tiêu đề duy nhất | Số dùng trên nút Menu 18 |
|---|---:|---|---:|---|
| HSK 1 | 47 | 46 bản ghi có `id`; 32 ID duy nhất | 43 | 70 cấu trúc trong kho chuẩn |
| HSK 2 | 45 | Không có `id`; 30 bản ghi có `sourceIds`, gồm 36 lượt tham chiếu và 28 ID nguồn duy nhất | 45 | 78 cấu trúc trong kho chuẩn |
| HSK 3 | 96 | 96 ID duy nhất | 96 | 96 cấu trúc trong kho chuẩn |
| HSK 4 | 105 | Không có trường `id` | 95 | 95 cấu trúc trong kho chuẩn |
| HSK 5 | 70 | 70 ID duy nhất | 70 | 70 cấu trúc trong kho chuẩn |
| HSK 6 | 75 | 75 ID duy nhất | 75 | 50 cấu trúc trong kho chuẩn |
| C1 | 50 | 50 ID duy nhất | 50 | 50 cấu trúc trong nhóm học |
| C2 | 45 | 45 ID duy nhất | 45 | 45 cấu trúc trong nhóm học |
| C3 | 39 | 39 ID duy nhất | 39 | 39 cấu trúc trong nhóm học |

Kho chuẩn 593 cấu trúc được phân bố: HSK 1 — 70; HSK 2 — 78; HSK 3 — 96; HSK 4 — 95; HSK 5 — 70; HSK 6 — 50; HSK 7–9 — 134. Kho chuẩn chỉ ghi HSK 7–9 thành một nhóm chung, không phân bổ chính thức 134 cấu trúc thành C1, C2 và C3. Các số C1/C2/C3 trên nút Menu 18 là số cấu trúc được nhúng trong từng nhóm bài học.

**Lưu ý về cấp độ:** Đề cương CTI trình bày HSK 7–9 như một nhóm năng lực chung. C1, C2 và C3 là cách BVT chia nội dung thành ba chặng học tập, không phải ba cấp độ HSK chính thức độc lập.

Mỗi bài HSK 7–9 có 14 phần: mục tiêu, từ vựng, phát âm, ngữ pháp, ba hội thoại, nghe hiểu, đọc nhanh, ôn tập nhập Hán tự, luyện viết, kiểm tra, audio bài học, bài viết học thuật, dịch hai chiều và luyện nói. Từ bổ sung ngoài danh sách CTI được ghi nguồn trong dữ liệu biên soạn; không được gắn nhãn là từ chính thức của CTI.

**Nguồn và mốc kiểm toán:** Các thống kê trong phần này được đếm trực tiếp từ các JSON giáo trình và kho ngữ pháp tại commit `9d991a4db9b3761f9c8e84a27ea2af1f2e1d0161` (19/12/2026). Số HSK 5 phản ánh dữ liệu sau đợt hiệu đính HSK 5 trên `main`. README không phải nguồn tạo số liệu; các tệp JSON mới là nguồn dữ liệu gốc.


## Ghi chú kiểm toán chất lượng dữ liệu HSK 1–9

Mục này ghi nhận các điểm không đồng nhất và trường hợp cần rà soát được phát hiện khi kiểm toán trực tiếp dữ liệu JSON. **Đây là ghi chú kiểm toán, không phải chỉ thị tự động sửa dữ liệu.** Các tệp JSON gốc được giữ nguyên; không xóa, đổi ID, gộp bản ghi, bổ sung trường hoặc viết lại nội dung chỉ dựa trên thống kê. Mọi xử lý sau này phải có đối chiếu ngữ cảnh, xác định nguyên nhân, phương án được duyệt và kiểm thử hồi quy riêng.

### 1. Schema bài học

- `data/hsk1-course-lessons.json`: bài 1 có trường `level`; 14 bài còn lại (bài 2–15) không có key `level`.
- Các bài vẫn có đủ những trường nội dung cốt lõi được liệt kê trong phần thống kê giáo trình. Việc thiếu `level` được ghi nhận là khác biệt schema, chưa kết luận gây lỗi runtime.
- Chưa tự động bổ sung `level`, vì cần xác minh quy ước schema và cách runtime tiêu thụ trường này trước khi thay đổi.

### 2. Từ vựng: chữ Hán trùng nhưng ID khác nhau

Kiểm toán không phát hiện ID từ vựng bị thiếu hoặc trùng trong các mảng `lesson.words`. Tuy nhiên, một số chữ Hán xuất hiện ở nhiều bản ghi có ID khác nhau:

| Cấp/nhóm | Chữ Hán trùng | Ghi chú |
|---|---|---|
| HSK 2 | `过`, `花` | 2 chữ, mỗi chữ có các ID riêng |
| HSK 3 | `得` | 2 ID trong bài 15 |
| HSK 4 | `重`, `空`, `生` | 3 chữ, các ID riêng |
| HSK 5 | `称`, `处`, `调`, `系`, `批` | 5 chữ, các ID riêng |
| HSK 6 | `卷`, `散`, `吐` | 3 chữ, các ID riêng |
| HSK 7–9 | `粉丝`, `自负`, `制服`, `码`, `麻`, `担`, `挨`, `大意` | 8 cặp trên toàn tệp; có một cặp `大意` nằm chéo giữa C1 và C2 |

Chữ Hán giống nhau không tự động có nghĩa là bản ghi trùng: có thể khác Pinyin, nghĩa, từ loại hoặc ngữ cảnh sử dụng. Cần đối chiếu đủ các trường của từng bản ghi trước khi quyết định giữ, gộp hay sửa.

### 3. Ngữ pháp nhúng trong bài học

- **HSK 1:** 47 bản ghi; 1 bản ghi thiếu key `id`; 14 giá trị ID xuất hiện lặp; 4 tiêu đề xuất hiện lặp. Một bản ghi thiếu ID nằm ở bài 1, index 2, tiêu đề `Lời chào và đáp lời`.
- **HSK 2:** 45/45 bản ghi không có key `id`; 30 bản ghi có `sourceIds`, gồm 36 lượt tham chiếu và 28 ID nguồn duy nhất; 15 bản ghi không có `sourceIds`. Có 45 tiêu đề duy nhất.
- **HSK 4:** 105/105 bản ghi không có key `id`; có 95 tiêu đề duy nhất, tức 10 tiêu đề xuất hiện lặp. Số bản ghi không đồng nghĩa số cấu trúc duy nhất.
- **HSK 6:** 75 bản ghi gồm 50 cấu trúc có `sourceLevel: 6` và 25 cấu trúc ôn tập có `sourceLevel: 5`. Vì vậy, con số 50 trên nút Menu 18 là số cấu trúc thuộc kho chuẩn HSK 6, không phải tổng số bản ghi ngữ pháp được nhúng trong bài học.
- **HSK 3, HSK 5 và C1–C3:** số ID/tiêu đề duy nhất khớp với số bản ghi theo thống kê tại mốc kiểm toán.

Các ID hoặc tiêu đề lặp có thể phản ánh việc tái sử dụng cấu trúc ở nhiều bài, hoặc cách phân đoạn dữ liệu. Không xóa hay gộp chỉ vì phát hiện trùng; trước tiên cần so sánh nội dung giải thích, ví dụ, nguồn tham chiếu và vị trí bài học.

### 4. Kho chuẩn ngữ pháp 593 cấu trúc

Trong `data/menu1-grammar-593-vi.json`, kiểm toán ghi nhận 7 bản ghi có trường `grammar` rỗng hoặc chỉ chứa khoảng trắng. Các bản ghi này vẫn có thể có thông tin ở những trường khác như `detail`, `grammarPinyin`, `grammarVi` và `examples`; do đó không được diễn giải thành 7 cấu trúc mất toàn bộ nội dung.

Metadata của kho ghi `completedItems: 592` trên `totalItems: 593`. Cần xác minh quy tắc xác định trạng thái hoàn thành và ý nghĩa của trường `grammar` trước khi chỉnh sửa nội dung hoặc metadata.

### 5. Nguyên tắc xử lý và bảo toàn dữ liệu

1. Giữ nguyên các tệp JSON nguồn trong thời gian ghi nhận và xác minh vấn đề.
2. Không tự suy ra bản ghi trùng chỉ từ chữ Hán, ID hoặc tiêu đề; phải đối chiếu Pinyin, nghĩa, từ loại, giải thích, ví dụ, nguồn và ngữ cảnh bài học.
3. Không tự thêm ID hoặc trường `level` khi chưa xác định quy ước dữ liệu và tác động đến runtime/validator.
4. Với mỗi đề xuất sửa, lập danh sách bản ghi cụ thể, nêu nguyên nhân, phương án trước/sau và tác động dự kiến; yêu cầu kiểm tra độc lập trước khi áp dụng.
5. Nếu được phê duyệt, sửa theo từng nhóm nhỏ, bảo toàn dữ liệu không liên quan, chạy validator và toàn bộ kiểm thử hồi quy; so sánh số lượng trước/sau và lưu báo cáo.
6. Các con số thống kê trong README mô tả dữ liệu tại mốc kiểm toán được ghi ở phần trên. Khi dữ liệu thay đổi có kiểm soát, phải cập nhật lại thống kê và mốc nguồn tương ứng.


---

## 2. Dữ liệu và cấu trúc nội dung

### Từ điển CVDICT

- Tệp: `data/cvdict-vi-2024-tones-122523.json`
- Quy mô đóng gói: 122.523 mục từ Trung–Việt.
- Dùng để tra cứu và đối chiếu nghĩa tiếng Việt cho từ vựng HSK.
- Nghĩa chỉ được ghép khi chữ Hán và Pinyin đạt điều kiện đối chiếu; không tự suy đoán nghĩa cho mục không khớp chắc chắn.

### Từ vựng HSK 3.0

- Tệp nguồn: `data/hsk-3.0-cti-2026-12-05.json`.
- Snapshot đề cương CTI gồm 11.000 mục: HSK 1 — 300; HSK 2 — 200; HSK 3 — 500; HSK 4 — 1.000; HSK 5 — 1.600; HSK 6 — 1.800; HSK 7–9 — 5.600.
- Runtime tra cứu: `hsk-dictionary.js`.
- Quy tắc thu thập và đối chiếu: [docs/HSK-3.0-DATA.md](docs/HSK-3.0-DATA.md).

### Ngữ pháp HSK 3.0

- Dữ liệu CTI: `data/hsk-grammar-3.0-cti-2026-12-10.json`.
- Bản hiển thị/giải thích tiếng Việt: `data/menu1-grammar-593-vi.json`.
- Runtime: `hsk-grammar-browser.js`; CSS: `hsk-grammar-browser.css`.
- Tổng cộng 593 cấu trúc: HSK 1 — 70; HSK 2 — 78; HSK 3 — 96; HSK 4 — 95; HSK 5 — 70; HSK 6 — 50; HSK 7–9 — 134.
- CTI không cung cấp bản dịch tiếng Việt cho các cấu trúc này trong dữ liệu nguồn; phần giải thích tiếng Việt là nội dung biên soạn bổ sung, không phải nguyên văn của CTI.
- Chi tiết nguồn và quy tắc phân nhóm: [docs/HSK-GRAMMAR-3.0-DATA.md](docs/HSK-GRAMMAR-3.0-DATA.md).
- Nguồn: đề cương HSK 3.0 do CTI công bố (phát hành 11/2025, áp dụng 07/2026). Danh mục, cấu trúc và ví dụ tiếng Trung được giữ nguyên từ bảng ngữ pháp; bản dữ liệu hiện có giải thích tiếng Việt cho từng cấu trúc (trường `grammarVi`) và bản dịch tiếng Việt cho từng câu ví dụ. [Mở đề cương CTI (PDF)](https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf).

### Dữ liệu giáo trình

- HSK 1–6: `data/hsk1-course-lessons.json` đến `data/hsk6-course-lessons.json`, mỗi cấp có 15 bài.
- HSK 7–9: dữ liệu tổng hợp `data/hsk7-9-course-lessons.json` có 45 bài; giao diện chia thành C1 (bài 1–15), C2 (bài 16–30) và C3 (bài 31–45).
- Tổng quy mô Menu 18: 135 bài học, 11.000 vị trí từ vựng, 135 bài đọc, 135 bài nghe, 405 đoạn hội thoại và 1.880 lượt lời trong hội thoại.
- Mỗi bài có một object `reading`, một object `listening` và ba object `dialogues`; cả 135 bài đều có đủ các trường nội dung chính.
- Runtime Menu 18: `menu18-hsk-course.js`.
- Công cụ tạo và kiểm tra dữ liệu HSK 7–9: `scripts/build_hsk7_9_course.py`, `scripts/validate_hsk7_9_lessons.py`.
- Dữ liệu HSK 7–9 được kiểm tra theo 45 bài, 5.600 vị trí từ vựng và 134 ID ngữ pháp. Báo cáo hiệu đính ngày 19/12/2026: [content/hsk7-9/QA-REPORT-2026-12-19.md](content/hsk7-9/QA-REPORT-2026-12-19.md).
- Đợt kiểm toán ngôn ngữ và biên soạn HSK 1–9 ngày 19/12/2026: [QA-REPORTS/MENU18-HSK1-9-LANGUAGE-EDITORIAL-AUDIT.md](QA-REPORTS/MENU18-HSK1-9-LANGUAGE-EDITORIAL-AUDIT.md). Đợt này giữ nguyên V43.0 và ID dữ liệu CTI; chỉ sửa Pinyin, bản dịch, giải thích bài tập, gloss từ vựng và thứ tự phương án đáp án đã xác minh.
- Sau review PR #139, đã chuẩn hóa 181 trường Pinyin (223 token chứa `一`) ở HSK 2/4/5/7–9 và 24 ví dụ ngân hàng ngữ pháp, sửa cache Menu 1.3 sang revision `20261219-editorial-b`, thêm kiểm thử hồi quy; PR #139 đã merge tại `8c1fa0d` và GitHub Pages đã triển khai. Xem mục 13 của báo cáo kiểm toán và [QA-REPORTS/FINAL-PR139-FIX-MERGE-AND-PRODUCTION-REPORT.md](QA-REPORTS/FINAL-PR139-FIX-MERGE-AND-PRODUCTION-REPORT.md).

---

## 3. AI và xử lý nội dung

- Giao diện AI chat: `bvt-ai-chat-widget.js`.
- Worker xử lý yêu cầu AI: `bvt-ai-chat-worker.js`.
- Cấu hình triển khai Worker: `wrangler.toml`.
- Khóa API và bí mật dịch vụ phải được lưu ở môi trường máy chủ, không đưa vào JavaScript chạy trên trình duyệt.
- Các tính năng nhận diện ảnh/giọng nói sử dụng worker hoặc API được cấu hình riêng, gồm `ocr-worker.js`, `asr-worker.js`, `asr-voice-worker.js` và các biến thể Cloudflare Worker tương ứng.

Không gửi mật khẩu, token, khóa API hoặc dữ liệu cá nhân nhạy cảm vào nội dung học tập/AI chat. Khi thay đổi cấu hình dịch vụ, cần giữ nguyên giới hạn bảo mật và quyền truy cập hiện có.

---

## 4. Nguồn dữ liệu, tài liệu tham khảo và ghi công

Thông tin nguồn và giấy phép được lưu trong repository thay vì hiển thị thành một khối dài ở chân trang website.

### Từ điển và dữ liệu ngôn ngữ

- **CVDICT Chinese–Vietnamese:** Dữ liệu từ điển được ghi nhận từ các đóng góp CVDICT/CC-CEDICT; repository tham chiếu: <https://github.com/ph0ngp/CVDICT>. Bộ dữ liệu đóng gói sử dụng các mục trong term bank của kho yomilens-dictionaries. Giấy phép dữ liệu: [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).
- **HSK 3.0 — Chinese Testing International (CTI):** Trang đề cương chính thức <https://www.chinesetest.cn/syllabus>. Snapshot từ vựng ngày 05/12/2026 được lấy qua API `POST https://www.chinesetest.cn/api/hsk/outline/glossaryPage`. Dữ liệu ngữ pháp tham chiếu đề cương HSK 3.0 công bố tháng 11/2025, có hiệu lực từ tháng 07/2026.
- **Đối chiếu ngữ pháp:** Bảng CSV tham chiếu <https://raw.githubusercontent.com/ofou/hsk/main/语法.csv>; được dùng để đối chiếu cấu trúc, không thay thế đề cương CTI.
- **Từ bổ sung HSK 7–9:** Nguồn được ghi trong `content/hsk7-9/extra-vocabulary.json`, gồm 《现代汉语词典》第 7 版 (商务印书馆, 2016), 《现代汉语规范词典》第 3 版 (外语教学与研究出版社, 2014) và [术语在线 — TERMONLINE](https://www.termonline.cn). CVDICT được dùng để đối chiếu nghĩa tiếng Việt, không phải nguồn xác nhận cấp độ CTI.
- **Tham khảo giáo trình HSK 1–2:** New HSK Course 1 và New HSK Course 2 trên Bdemy; trang tham khảo <https://bdemy.co/library/new-hsk-course-1-textbook/read>. Nội dung giải thích tiếng Việt, ví dụ, hội thoại và hoạt động luyện tập trong ứng dụng được biên soạn cho BVT. Ứng dụng không rehost hoặc sao chép toàn bộ sách có bản quyền.

### Thư viện, dữ liệu âm thanh và công cụ chữ Hán

- **Hanzi Writer:** <https://github.com/chanind/hanzi-writer>.
- **Hanzi Writer Data:** <https://github.com/chanind/hanzi-writer-data>.
- **Dữ liệu nét nội bộ:** 9.796 chữ Hán trong `data/stroke-data/v2.0.1/`, gồm 9.444 chữ từ `hanzi-writer-data@2.0.1` và 352 chữ bổ sung từ AnimCJK. Độ phủ 68,04% tập 14.398 chữ CVDICT/HSK; picker giản thể Menu 1.1 đạt 7.642/10.960 = 69,73%. Chi tiết và giới hạn: [docs/STROKE-DATA.md](docs/STROKE-DATA.md).
- **Make Me a Hanzi:** <https://github.com/skishore/makemeahanzi>; dữ liệu có liên quan đến Arphic Public License.
- **AnimCJK:** <https://github.com/parsimonhi/animCJK>, commit `5bcfadee2ecdea8f87bea22fef6985017b116191`; 352 chữ bổ sung đã được kiểm tra số nét với Unihan và hzbishun. Giấy phép dữ liệu: Arphic Public License.
- **Chữ hiếm chưa có dữ liệu:** 4.602 chữ CVDICT chưa có nguồn nét có giấy phép rõ ràng (3.318 chữ thuộc picker giản thể); website có liên kết dự phòng tới <https://bishun.net/>.
- **Âm thanh Pinyin:** Bộ dữ liệu <https://github.com/hugolpz/audio-cmn>, khóa nguồn `f759a0f18f27690742957619e1248ed91e9b3f2c`, thư mục nhập `24k-abr/syllabs`; ghi công người đọc Chen Wang. Giấy phép: Creative Commons Attribution-ShareAlike (CC BY-SA). Chi tiết được lưu trong [audio/pinyin/ATTRIBUTION.txt](audio/pinyin/ATTRIBUTION.txt).
- **Thư viện JavaScript bên thứ ba:** Một số thư viện được tải từ CDN; giấy phép phụ thuộc từng dự án và phiên bản. Xem [LICENSES.txt](LICENSES.txt) cùng thông báo trong repository nguồn.

Các thông báo ghi công và giấy phép của dữ liệu/thư viện bên thứ ba phải được giữ khi cập nhật hoặc đóng gói lại tài nguyên.

---

## 5. Chạy dự án cục bộ

Dự án là ứng dụng HTML/CSS/JavaScript tĩnh, không sử dụng bundler build riêng và không cần `npm install`.

### Khởi chạy

Cần Python 3 để chạy qua HTTP; Service Worker/PWA không hoạt động đầy đủ khi mở trực tiếp bằng `file://`.

```bash
git clone https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt.git
cd hoc-tieng-trung-bvt
python3 -m http.server 8000
```

Mở <http://localhost:8000/>.

### Kiểm thử

Cần Node.js 22 trở lên:

```bash
node --test qa-tests/*.test.cjs
```

Kiểm tra cú pháp JavaScript và script Python:

```bash
node --check hsk-dictionary.js
node --check hsk-grammar-browser.js
node --check menu18-hsk-course.js
node --check bvt-ai-chat-widget.js
node --check sw.js
python3 -m py_compile scripts/*.py tools/*.py
git diff --check
```

Kiểm tra riêng dữ liệu khóa học HSK 7–9:

```bash
python3 scripts/validate_hsk7_9_lessons.py
```

Workflow triển khai cài `pypinyin` và chạy `scripts/build_hsk_grammar.py` để bổ sung Pinyin cho dữ liệu ngữ pháp trước khi đóng gói.

---

## 6. Cấu trúc repository

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Trang chính, giao diện và các runtime nội tuyến của ứng dụng. |
| `hsk-dictionary.js` | Tra cứu, lọc và hiển thị từ vựng HSK 3.0 tại Menu 1.2. |
| `hsk-grammar-browser.js`, `hsk-grammar-browser.css` | Trình duyệt 593 cấu trúc ngữ pháp HSK 3.0 tại Menu 1.3. |
| `menu18-hsk-course.js` | Runtime cho Menu 18 — GIÁO TRÌNH HSK 3.0. |
| `data/` | Dữ liệu từ điển, từ vựng HSK, ngữ pháp và các bộ JSON bài học. |
| `content/hsk7-9/` | Dữ liệu nguồn, phân bổ từ/grammar, nguồn từ bổ sung, ghi chú Pinyin và các bài HSK 7–9. |
| `audio/pinyin/` | Corpus âm thanh Pinyin và tệp ghi công nguồn. |
| `luyen-so/` | Trang luyện số tiếng Trung độc lập. |
| `bvt-ai-chat-widget.js`, `bvt-ai-chat-worker.js` | Giao diện AI chat và Worker phía máy chủ. |
| `asr-*.js`, `ocr-worker.js` | Các worker nhận diện giọng nói và hình ảnh. |
| `sw.js`, `manifest.webmanifest` | Service Worker, cache offline và cấu hình PWA. |
| `qa-tests/` | Bộ kiểm thử hồi quy Node.js. |
| `scripts/`, `tools/` | Script tạo, kiểm tra và hỗ trợ xử lý dữ liệu/mã nguồn. |
| `.github/workflows/` | GitHub Actions kiểm thử, đóng gói và triển khai GitHub Pages. |
| `docs/`, `QA/`, `QA-REPORTS/` | Tài liệu dữ liệu, quyết định dự án và báo cáo kiểm thử. |
| `LICENSES.txt` | Ghi chú giấy phép và nguồn tham chiếu của tài nguyên bên thứ ba. |

---

## 7. Đóng gói và triển khai

Website được triển khai tự động lên GitHub Pages từ nhánh `main` qua workflow `.github/workflows/deploy-pages.yml`.

Quy trình chính:

1. Checkout mã nguồn và thiết lập Node.js 22/Python 3.12.
2. Chạy `python3 tools/vendor_stroke_data.py --check` để xác minh 9.796 tệp nét, checksum và giấy phép.
3. Tạo Pinyin chú thích cho dữ liệu ngữ pháp HSK 3.0 và kiểm tra đủ 593 bản ghi.
4. Chạy các kiểm thử hồi quy cho Menu 18, HSK 1–6, Menu 1.1 và dữ liệu khóa học.
5. Đóng gói trang chính, JavaScript/CSS, dữ liệu JSON, âm thanh Pinyin, trang luyện số, biểu tượng và tệp PWA vào thư mục `site/`.
6. Tạo `build-info.json` chứa commit SHA và nhãn phát hành V43.0.
7. Upload artifact và triển khai bằng GitHub Pages.

Phiên bản phát hành của ứng dụng vẫn là **V43.0**; thay đổi cache hoặc chuỗi truy vấn tài nguyên không tạo phiên bản sản phẩm mới.

---

## 8. Quy tắc bảo trì

- Giữ nguyên nhãn phiên bản phát hành **V43.0** trừ khi có yêu cầu phát hành phiên bản mới.
- Không đổi ID, số lượng hoặc nội dung dữ liệu JSON trong `data/` khi chưa có yêu cầu và kiểm tra đối chiếu.
- Với dữ liệu CTI, phân biệt rõ nội dung nguồn chính thức với bản dịch/giải thích và nội dung bổ sung do BVT biên soạn.
- Không chia HSK 7–9 thành ba cấp độ chính thức riêng; C1/C2/C3 chỉ là cách chia sư phạm của giao diện BVT.
- Không xóa thông báo giấy phép hoặc ghi công của CVDICT, dữ liệu âm thanh Pinyin, Hanzi Writer hay tài nguyên bên thứ ba.
- Không đưa API key, token, mật khẩu hoặc bí mật dịch vụ vào mã nguồn frontend, README, log hoặc commit.
- Trước khi gửi thay đổi, chạy `node --test qa-tests/*.test.cjs`, các validator liên quan và `git diff --check`.
- Khi thay đổi HTML/JavaScript được cache, cập nhật chuỗi truy vấn tài nguyên hoặc namespace cache Service Worker để trình duyệt nhận đúng bản mới.
