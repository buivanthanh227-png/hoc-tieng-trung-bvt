# Báo cáo QA: rà soát và nâng cấp Menu 214 bộ thủ Kangxi

**Ngày:** 29-11-2026
**Phạm vi:** minh họa SVG, danh sách và modal xem bộ thủ, hoạt ảnh thứ tự nét, và cache offline của ứng dụng.

## Kết quả rà soát minh họa

Đã kiểm tra đủ **214/214** minh họa bằng các lượt đánh giá riêng; **214/214 tác vụ thành công**, không có lỗi. Trong 49 hình được đánh dấu để cân nhắc, đối chiếu lại SVG và nghĩa hiển thị cho thấy **40 hình cần vẽ lại**; 9 hình còn lại vẫn phù hợp và được giữ nguyên. Các bộ khác không bị thay đổi.

Các SVG vẽ lại nằm trong `RADICAL_ART_AUDIT_OVERRIDES`, giữ chung hệ màu/nét vẽ và renderer hiện có. Card trong Menu 214 và modal chi tiết cùng dùng `radicalArtFor()`, nên hiển thị nhất quán.

## Danh sách 40 hình vẽ lại

`#8 亠`, `#14 冖`, `#19 力`, `#21 匕`, `#23 匸`, `#26 卩`, `#28 厶`, `#29 又`, `#30 口`, `#33 士`, `#41 寸`, `#43 尢`, `#49 己`, `#53 广`, `#55 廾`, `#56 弋`, `#60 彳`, `#78 歹`, `#79 殳`, `#83 氏`, `#89 爻`, `#99 甘`, `#101 用`, `#103 疋`, `#123 羊`, `#131 臣`, `#135 舌`, `#136 舛`, `#138 艮`, `#144 行`, `#146 襾`, `#151 豆`, `#153 豸`, `#188 骨`, `#190 髟`, `#196 鳥`, `#202 黍`, `#207 鼓`, `#211 齒`, `#212 龍`.

## Các hình được cân nhắc nhưng giữ nguyên

`#34 夂` (mũi tên và hình người gợi hướng theo sau); `#58 彐` (hình mõm phù hợp nghĩa); `#96 玉` (viên ngọc có mặt cắt dễ nhận diện); `#100 生` (mầm cây gợi sinh trưởng); `#114 禸` (dấu chân thú); `#147 見` (mắt gợi nhìn/thấy); `#163 邑` (cụm nhà gợi thành phố/ấp); `#170 阜` (đường viền gò/đồi); `#180 音` (loa và sóng gợi âm thanh).

## Nâng cấp trải nghiệm xem bộ thủ

- Thêm nút **Bộ trước** / **Bộ tiếp** trong modal. Nút đi theo đúng thứ tự danh sách Khang Hy và tự khóa ở #1/#214, không vòng ngược sang đầu kia.
- Tách riêng **phiên âm** và **nghĩa tiếng Việt**: phiên âm màu tím 27px (24px trên điện thoại); nghĩa màu teal đậm, cỡ 16px và đậm 700, nhỏ hơn phiên âm.
- Hiển thị số thứ tự hiện tại (`#n / 214`) và nhãn truy cập cho điều khiển; bố cục điều chỉnh trên màn hình điện thoại.
- Bump cache namespace của service worker để cài đặt offline nhận được trang chính đã cập nhật.

## Kiểm tra hồi quy

- `node --test qa-tests/radical-art-audit.test.cjs qa-tests/radical-study-navigation.test.cjs`: **4/4 test đạt**.
- `node --test qa-tests/*.test.cjs`: **85/85 test đạt**, không có test thất bại.
- Chromium headless trên viewport **390 × 844** xác nhận thực tế #1 → #2 → #1, giá trị phiên âm/nghĩa được điền đúng, nút lùi khóa tại #1 và nút tiến khóa tại #214.
- `git diff --check`: không phát hiện lỗi khoảng trắng.
