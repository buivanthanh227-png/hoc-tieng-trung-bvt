# Thông tin repository

## Mô tả ngắn

Học Tiếng Trung BVT là ứng dụng web/PWA tiếng Việt hỗ trợ tự học tiếng Trung với từ điển Trung–Việt, Pinyin, phân tích bộ thủ, công cụ dịch, ASR/OCR và các bài thực hành chữ Hán. Ứng dụng chính có 18 menu; trang luyện số riêng được xuất bản tại `/luyen-so/`.

## Website và mã nguồn

- Website: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Repository: https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt
- Phiên bản phát hành hiện tại: **V43.0**

## Nền tảng và triển khai

Menu 18 là giáo trình HSK 3.0 (HSK 1–9), không có đăng nhập hay kho tài liệu cá nhân. Ứng dụng tĩnh được build/triển khai bằng GitHub Actions lên GitHub Pages; `sw.js` cung cấp PWA/offline có giới hạn. Trợ lý AI sử dụng Cloudflare Worker riêng được cấu hình bằng `wrangler.toml` và workflow Cloudflare. Các Worker ASR/dịch và OCR có endpoint/cấu hình riêng; workflow Pages không triển khai chúng. Xem [`AI-CHATBOT-DEPLOYMENT.md`](AI-CHATBOT-DEPLOYMENT.md) và [README gốc](../README.md) để biết quy trình, giới hạn và yêu cầu bảo mật.

## GitHub topics đề xuất

`chinese-learning`, `learn-chinese`, `pinyin`, `chinese-dictionary`, `vietnamese`, `language-learning`, `github-pages`, `pwa`

Đây là công cụ tự học cá nhân, không phải giáo trình, khóa học hoặc chương trình HSK chính thức.