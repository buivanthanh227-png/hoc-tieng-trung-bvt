# Menu 1.4 – HSK stroke data preparation

## Kết quả tạo nguồn

- HSK snapshot: `data/hsk-3.0-cti-2026-12-05.json`
- Số bản ghi từ vựng: **11,000**
- Số chữ Hán duy nhất: **3,088**
- Chữ có inventory hợp lệ và render test thành công: **3,088**
- Chữ thiếu dữ liệu nét nội bộ: **0**
- Chữ có inventory lỗi: **0**
- Phiên bản dữ liệu nét: **2.0.1**
- Tổng file nét đang có trong repo: **9,796**
- Checksum baseline HSK: `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72`

## Thiết kế

Dữ liệu nét không bị sao chép vào từng từ. Mỗi từ lưu danh sách codepoint của các chữ cấu thành; mỗi codepoint trỏ đến đúng một JSON nét trong `data/stroke-data/v2.0.1/`. Nhờ đó 11.000 từ dùng chung kho 3.088 chữ.

## Tệp được tạo

- `data/menu14/hsk-stroke-index.v1.json`: chỉ mục 11.000 từ và 3.088 chữ Hán.
- `tools/build_menu14_hsk_stroke_index.py`: script tái tạo và kiểm tra chỉ mục.
- `.github/workflows/menu14-stroke-index.yml`: tự động kiểm tra chỉ mục khi có thay đổi liên quan.

## Phạm vi kiểm tra

Chỉ mục được tạo từ HSK snapshot và inventory đã lưu trong repo. Từng chữ được đối chiếu với inventory (status = valid, renderTest = rendered), danh sách checksum và đường dẫn file nét nội bộ. Script có chế độ `--check` để CI tái tạo dữ liệu và phát hiện sai lệch.

Lưu ý: inventory ghi nhận kiểm tra render của 3.088 chữ đã thành công; workflow mới sẽ chạy lại phép kiểm tra filesystem/index khi được đẩy lên GitHub. Script vendor đầy đủ `tools/vendor_stroke_data.py --check` là một bước kiểm tra riêng cho toàn bộ kho 9.796 file.
