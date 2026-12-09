# Menu 18 – Kho từ vựng riêng (Supabase)

Trạng thái: đã triển khai trong mã nguồn; migration được áp dụng trước khi deploy website.

## Phạm vi
- Kho từ vựng của Menu 18 là vùng dữ liệu riêng, tách khỏi kho tài liệu cá nhân (thư viện trong trình duyệt) và khỏi dữ liệu OCR.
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

## Ngoài phạm vi thay đổi này
- Luồng “thêm vào kho tài liệu học tập” từ kết quả OCR vẫn ghi vào thư viện cá nhân, đúng thiết kế.
- Menu 1–17 không thay đổi.
