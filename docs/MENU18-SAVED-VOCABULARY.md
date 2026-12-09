# Menu 18 – Kho từ vựng riêng (Supabase)

Trạng thái: đã triển khai trong mã nguồn; migration được áp dụng trước khi deploy website.

## Phạm vi
- Kho từ vựng của Menu 18 là vùng dữ liệu riêng, tách khỏi thư viện cá nhân của Menu 13 và các menu khác.
- OCR trong Menu 18 có thể đọc từ điển dùng chung của Menu 2 theo chiều chỉ-đọc để phân tích Hán tự/Pinyin/nghĩa. Khi người học chọn từ và xác nhận thêm, dữ liệu được ghi trực tiếp vào `menu18_saved_vocabulary`; tuyệt đối không gọi `BVTSavePersonalStudyText` hoặc ghi sang Menu 13.
- Văn bản OCR gốc được lưu riêng trong bản ghi tài liệu riêng tư Menu 18 (ảnh gốc vẫn giữ nguyên); các từ được chọn là các bản ghi từ vựng riêng. Hai thao tác không thay thế lẫn nhau.
- Người học tìm từ bằng ô tra từ điển Menu 1 (Hán tự, Pinyin hoặc nghĩa tiếng Việt), rồi bấm “＋ Thêm” để lưu vào kho Menu 18.
- Mỗi dòng dữ liệu thuộc đúng một tài khoản (`user_id = auth.uid()`), có RLS và không có chính sách UPDATE.

## Cấu trúc dữ liệu
Bảng `public.menu18_saved_vocabulary` (file `supabase/migrations/20261209120000_menu18_saved_vocabulary.sql`):
- `hanzi` (bắt buộc, duy nhất theo từng tài khoản), `traditional`, `pinyin`, `meaning`, `created_at`.
- Quyền: `anon` không có quyền; `authenticated` chỉ có SELECT, INSERT, DELETE, và mỗi thao tác đều bị RLS giới hạn theo `auth.uid()`.

## Thứ tự triển khai
1. Migration đã được áp dụng lên Supabase project đang được website sử dụng.
2. Kiểm tra bảng và chính sách RLS đã tồn tại.
3. Deploy website qua commit trên nhánh `main` và xác minh GitHub Actions.

## Dữ liệu cũ
Các từ đã lưu bằng cách cũ (trong thư viện cá nhân, tiêu đề bắt đầu bằng “Từ vựng OCR ·” hoặc “Từ điển Menu 1 ·”) **không bị xóa và không bị chuyển**. Chúng không còn hiển thị trong Menu 18. Nếu cần, có thể làm một bước nhập thủ công riêng sau này.

Bốn tài liệu ảnh đã có trong kho Menu 18 (mã 005–008) được sửa nhãn nguồn từ `menu 2` sang `menu18`; ảnh và nội dung OCR không bị thay đổi. AI chỉ lấy tài liệu có nhãn `menu18`.

## Ranh giới dữ liệu giữa các menu
- Menu 18 được phép đọc nguồn dùng chung của Menu 1/2 (ví dụ từ điển, bộ phân tích OCR) theo chiều chỉ-đọc khi cần.
- Không được ghi từ vựng, ảnh, OCR, hội thoại, hồ sơ hoặc dữ liệu học tập riêng của Menu 18 sang Menu 1–17.
- Các menu 1–17 không được tự động đọc kho riêng Menu 18. Mọi bản ghi riêng phải gắn với tài khoản đã xác thực và được bảo vệ bởi RLS/kiểm tra quyền sở hữu.
- Menu 1–17 không bị thay đổi chức năng.
