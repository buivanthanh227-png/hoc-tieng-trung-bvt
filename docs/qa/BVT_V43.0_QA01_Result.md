# Báo cáo sửa lỗi QA-01 — Menu 1.2 Từ vựng HSK 3.0

**Dự án:** Học tiếng Trung BVT V43.0  
**Ngày:** 14/12/2026

**Trạng thái:** Đã sửa và push lên nhánh `fix/qa-01-hsk-gloss`; PR #85 đang chờ merge. Chưa merge vào `main` và chưa triển khai GitHub Pages.

## Kết quả

Mục HSK 1 `后` (`hòu`) hiện chọn nghĩa CVDICT “phía sau; đằng sau; sau này; sau; sau đó; hậu-”, thay vì chọn nhầm nghĩa “hoàng hậu; nữ hoàng; (cổ đại) quân vương; người cai trị”. Quy tắc mới chỉ áp dụng cho bản ghi `后` + `hòu` ở HSK 1.

## Nguyên nhân gốc

Bản ghi `后` khớp hai dòng CVDICT cùng chữ Hán giản thể và cùng Pinyin. Hai dòng có dạng chữ phồn thể khác nhau: `后` cho nghĩa hoàng hậu và `後` cho nghĩa phía sau/sau đó. Điểm của hai ứng viên bằng nhau nên `findExactGloss()` dùng `primarySense()` để phân biệt nghĩa trước khi chọn.

`primarySense()` gọi `normalizeSearch()` trước khi tách nghĩa. Bước NFKC trong `normalizeSearch()` đã chuẩn hóa dấu chấm phẩy toàn chiều rộng (`；`) thành dấu ASCII (`;`), nên bản thân dấu chấm phẩy không phải nguyên nhân. Nguyên nhân là cả hai gloss CVDICT đều bắt đầu bằng dấu phân cách `·`; biểu thức `split(/[;·]/)[0]` vì vậy trả về chuỗi rỗng cho cả hai ứng viên. Bộ kiểm tra hòa điểm xem hai nghĩa là cùng nghĩa và trả về ứng viên đầu tiên theo thứ tự dữ liệu — dòng “hoàng hậu”.

## Thay đổi được thực hiện

| Tệp | Thay đổi |
|---|---|
| `hsk-dictionary.js` | Thêm cấu hình ưu tiên nghĩa theo từ, Pinyin và cấp HSK; thêm `sensePreferenceScore()` và cộng điểm ưu tiên trong `glossScore()`. Chỉ có luật `后` / `hòu` / `一级`, ưu tiên các cụm “phía sau”, “đằng sau”, “sau này”, “sau đó”, “sau”. |
| `qa-tests/hsk-dictionary.test.cjs` | Bổ sung `后` vào hồi quy nghĩa chính; kiểm tra tìm kiếm bằng `后`, `hòu`, `sau`; kiểm tra thẻ hiển thị nghĩa đúng, nút tra từ điển chuyển chữ `后`, và AI nhận đúng chữ, Pinyin, nghĩa. |

Không sửa dữ liệu JSON, `primarySense()` chung, HTML, CSS, widget AI dùng chung, Service Worker, Menu 1.3, dữ liệu ngữ pháp, README hay chuỗi phiên bản.

## Kết quả hồi quy

| Từ | Pinyin | Kết quả |
|---|---|---|
| 后 | hòu | Đạt — nghĩa chính có “phía sau” và “sau đó”; không còn chọn nghĩa “hoàng hậu”. |
| 车 | chē | Đạt — “xe; phương tiện giao thông”. |
| 国 | guó | Đạt — “quốc gia; dân tộc; nhà nước”. |
| 百 | bǎi | Đạt — “một trăm”. |
| 大学 | dàxué | Đạt — “trường đại học”. |

Các test Menu 1.2 xác nhận bộ lọc HSK 1 tìm được `后` qua chữ Hán, Pinyin và nghĩa tiếng Việt. Thẻ hiển thị đúng nghĩa. Nút tra từ điển đưa `后` vào ô tìm chữ Hán và xóa bộ lọc Pinyin/nghĩa cũ. Nút AI gửi đúng `后`, `hòu` và nghĩa đã chọn.

## Kiểm thử tự động và dữ liệu

- `node --test qa-tests/hsk-dictionary.test.cjs`: **19/19 đạt**.
- `node --test qa-tests/*.test.cjs`: **206/206 đạt**, exit code 0.
- `node --check` cho hai tệp JavaScript: đạt.
- `git diff --check`: đạt.
- Test dữ liệu tiếp tục xác nhận **11.000** từ và phân bổ HSK không đổi: 300 / 200 / 500 / 1.000 / 1.600 / 1.800 / 5.600.
- Test phân trang tiếp tục đạt; kích thước trang vẫn là 10.
- Bộ test hiện tại xác nhận Menu 1.3 và 593 cấu trúc ngữ pháp giữ nguyên.
- GitHub Actions cho commit QA-01: **Repository regression tests — success**.

Kiểm tra chức năng được thực hiện trong môi trường test DOM tự động của repository; website công khai không được triển khai hay thay đổi trong QA-01.

## Diff và trạng thái Git

- Commit nền của PR và `main` tại thời điểm kiểm tra: `a12bbad8e49f89c10bf3758464e0a218213e6469`.
- Commit sửa mã QA-01 ban đầu: `d5d0c6a0b7723c9ce3175c2783124295ca042f1e`.
- PR #85: `fix/qa-01-hsk-gloss` → `main`.
- PR gồm đúng ba tệp: `hsk-dictionary.js`, `qa-tests/hsk-dictionary.test.cjs`, và báo cáo này.
- Không có tệp ngoài phạm vi trong diff.
- Chưa merge vào `main`; chưa triển khai GitHub Pages.
- Phiên bản vẫn là V43.0.

## Phát hiện ngoài phạm vi cần theo dõi riêng

Trong bước xác minh nguyên nhân, thử nghiệm sửa `primarySense()` tổng quát để đọc dấu `；` đã làm **63 bản ghi khác** chuyển từ trạng thái tự chọn nghĩa sang `needs_review`. Việc này vượt phạm vi QA-01 nên thay đổi tổng quát đã được gỡ bỏ; không sửa 63 bản ghi trong nhiệm vụ này. Đây là các ứng viên cần rà soát riêng để xác định nghĩa đúng trước khi thay đổi bộ chọn chung.

Các ID và từ bị ảnh hưởng trong thử nghiệm tổng quát: `81 回`, `110 里`, `380 考`, `403 面1`, `468 药`, `477 游`, `492 周`, `544 才1`, `820 伞`, `864 腿`, `894 向`, `1033 表`, `1039 并`, `1105 粗`, `1135 当`, `1220 干`, `1445 困`, `1794 鲜`, `1796 咸`, `1935 证`, `1975 准`, `2009 暗`, `2083 才2`, `2158 冲`, `2168 丑`, `2495 划`, `2767 面2`, `2859 签1`, `3227 系`, `3233 闲`, `3434 愿`, `3904 吊`, `4085 拐`, `4187 汇`, `4842 松`, `4965 望`, `5206 于`, `5254 扎`, `5314 制`, `5417 安宁`, `5605 编制`, `5768 采`, `5837 铲`, `5912 痴呆`, `6460 帆`, `6660 复合`, `7108 糊`, `7254 激荡`, `8179 蒙` (`mēng`), `8182 蒙` (`méng`), `8347 拟`, `8616 签2`, `9547 托`, `10001 凶`, `10032 须`, `10092 熏`, `10398 余`, `10501 暂`, `10632 震荡`, `10647 征`, `10769 钟`, `10814 注`, `10827 筑`.

Đề xuất mở một lượt QA riêng để rà từng cặp từ/Pinyin/CVDICT này và quyết định ánh xạ nghĩa. Không có thay đổi nào trong danh sách trên được thực hiện trong QA-01.
