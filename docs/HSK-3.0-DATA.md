# Bộ từ vựng HSK 3.0 trong ứng dụng

Dữ liệu được chụp từ trang syllabus của Chinese Testing International (CTI) ngày 05/12/2026, qua API `POST /api/hsk/outline/glossaryPage`. Tệp được dùng trong ứng dụng là `data/hsk-3.0-cti-2026-12-05.json`; snapshot gồm 11.000 bản ghi và giữ nguyên trường CTI trả về như `word`, `pinyin`, `cixing`, `sort` và `levelName`. CTI không cung cấp `cixing` cho một số mục; giao diện để trống phần từ loại này thay vì suy đoán.

Cấp chính được đọc từ phần đầu của `levelName`; các cấp ghi trong ngoặc được giữ làm thông tin liên quan, không chuyển bản ghi sang nhóm chính khác. Vì vậy, các tổng nhóm chính vẫn là 300, 200, 500, 1.000, 1.600, 1.800 và 5.600 mục, tổng cộng 11.000. Đây là cách trình bày dữ liệu syllabus của CTI; không có thao tác tự gán cấp cho từ dựa trên từ điển.

## Đối chiếu nghĩa tiếng Việt

Ứng dụng đối chiếu chữ giản thể/phồn thể và Pinyin đã chuẩn hóa với `data/cvdict-vi-2024-tones-122523.json`. Nghĩa chỉ được hiển thị nếu chữ Hán và Pinyin khớp sau chuẩn hóa. Nếu không có khớp đủ chắc chắn, giao diện vẫn hiển thị từ, Pinyin, từ loại và cấp chính thức, đồng thời ghi rõ chưa có nghĩa khớp chính xác trong CVDICT; không tự đoán nghĩa.

Đối chiếu snapshot hiện tại cho thấy 10.727/11.000 mục (97,52%) có nghĩa khớp chính xác theo chữ và dấu thanh Pinyin. Còn 12 mục chưa có chữ Hán khớp trong CVDICT và 261 mục có chữ khớp nhưng cách đọc không khớp đủ chắc chắn; các trường hợp này không được gán nghĩa tự động.

## Nguồn

- Trang syllabus chính thức CTI: <https://www.chinesetest.cn/syllabus>
- API được dùng để lấy danh sách: `POST https://www.chinesetest.cn/api/hsk/outline/glossaryPage`
- Từ điển đối chiếu hiện có: `data/cvdict-vi-2024-tones-122523.json`
