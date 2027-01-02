# KIỂM TOÁN ĐỘ BAO PHỦ DỮ LIỆU NÉT VIẾT — MENU 1.1

- **Ngày kiểm toán:** 2026-12-20T08:57:47+00:00
- **Repository:** `buivanthanh227-png/hoc-tieng-trung-bvt`
- **Branch:** `main` — commit `136101d`
- **Phiên bản:** V43.0
- **Production:** https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- **Chế độ:** READ-ONLY — không sửa code, dữ liệu, loader, Service Worker; không commit/push/deploy.

## 1. Kết luận điều hành

CVDICT của Menu 1.1 chứa **14.398 chữ Hán duy nhất** (hợp của headword giản thể và phồn thể, không đếm theo bản ghi). Trong đó:

- **3.088 chữ (21,45%)** có dữ liệu nét nội bộ hợp lệ.
- **6.356 chữ (44,15%)** không có nội bộ nhưng CDN `hanzi-writer-data@2.0.1` trả HTTP 200 và JSON hợp lệ.
- **4.954 chữ (34,41%)** không có dữ liệu ở cả hai nguồn (CDN trả 404).
- **0 chữ** có JSON không hợp lệ trong phạm vi từ điển.
- **0 chữ** gặp lỗi mạng/timeout sau khi kiểm tra lại.

Tỷ lệ bao phủ thực tế (nội bộ hoặc CDN): **9.444/14.398 = 65,59%**.

> Lưu ý phạm vi UI: Menu 1.1 chỉ đưa **chữ giản thể trong BMP** (`row[0]`, regex `/[\u3400-\u9fff]/`) vào bộ chọn nét. Vì vậy con số 65,59% là độ bao phủ dữ liệu của toàn bộ headword; độ bao phủ của riêng bộ chọn nét Menu 1.1 là **66,78%** (xem mục 4).

## 2. Bảng tổng hợp bắt buộc

| Nhóm | Số chữ | Tỷ lệ |
|---|---:|---:|
| Tổng chữ Hán duy nhất | 14.398 | 100,00% |
| Có dữ liệu nội bộ hợp lệ | 3.088 | 21,45% |
| Chỉ có dữ liệu CDN hợp lệ | 6.356 | 44,15% |
| Không có dữ liệu ở cả hai nguồn | 4.954 | 34,41% |
| Dữ liệu JSON không hợp lệ | 0 | 0,00% |
| Lỗi mạng/timeout/chưa xác minh | 0 | 0,00% |

Ghi chú: 3.088 chữ có dữ liệu nội bộ cũng đồng thời có dữ liệu CDN hợp lệ; vì vậy không có nhóm "chỉ có nội bộ". Tổng CDN hợp lệ là 9.444 chữ (3.088 nội bộ + 6.356 chỉ CDN).

## 3. Phương pháp kiểm tra

1. **Trích xuất đúng logic Menu 1.1:** đọc `data/cvdict-vi-2024-tones-122523.json`, áp dụng `mergeRows()` (bỏ bản ghi thiếu trường, chuẩn hóa `row[1]`, thêm 113 seed row). Seed không thêm chữ Hán mới nào.
2. **Lập danh sách codepoint:** lấy hợp các ký tự Script=Han trong `row[0]` (giản thể) và `row[1]` (phồn thể), khử trùng theo codepoint. Không dùng số bản ghi từ điển thay cho số chữ.
3. **Kiểm tra nội bộ:** với từng chữ, kiểm tra `data/stroke-data/v2.0.1/<CODEPOINT>.json`; áp dụng đúng `validate()` của `stroke-data-loader.js` (strokes không rỗng, medians cùng độ dài, stroke bắt đầu bằng `M`, median point là cặp số hữu hạn, `radStrokes` hợp lệ).
4. **Kiểm tra CDN:** với từng chữ không có nội bộ, gọi trực tiếp `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/<URL-encoded-char>.json`; ghi HTTP status, JSON parse, strokes, medians và cấu trúc. Đã kiểm tra **toàn bộ 11.310 chữ** không có nội bộ, không chỉ lấy mẫu.
5. **Đối chiếu chéo:** tải package npm `hanzi-writer-data@2.0.1`, xác nhận 9.574 file JSON một ký tự đều hợp lệ; so khớp 9.574 hash SHA-256 với danh sách SRI của jsDelivr (0 sai lệch); 3.088 file nội bộ byte-identical với package CDN.
   - Thư mục nội bộ có 3.092 mục: 3.088 file JSON nét hợp lệ và 4 file phụ trợ không phải dữ liệu nét (`manifest.json`, `SHA256SUMS`, `ATTRIBUTION.txt`, `ARPHICPL.TXT`). Loader chỉ yêu cầu file theo codepoint nên 4 file phụ trợ không ảnh hưởng kết quả.

6. **Kiểm tra production:** xác nhận production đang chạy V43.0, dictionary production có SHA-256 trùng repository; thử trực tiếp Menu 1.1 với 我 (nội bộ), 斯 (chỉ CDN), 腘 (không có dữ liệu), 县/縣 (giới hạn phồn thể).

## 4. Độ bao phủ theo bộ chọn nét thực tế của Menu 1.1

`openStrokeModal(row)` lấy `[...String(row[0])]` và lọc `/[\u3400-\u9fff]/`; `row[1]` (phồn thể) chỉ được hiển thị trong thẻ từ, không được đưa vào bộ chọn nét.

| Nhóm | Số chữ | Tỷ lệ trên 10.960 chữ eligible |
|---|---:|---:|
| Tổng chữ giản thể trong BMP (eligible) | 10.960 | 100,00% |
| Có dữ liệu nội bộ hợp lệ | 3.088 | 28,18% |
| Chỉ có dữ liệu CDN hợp lệ | 4.231 | 38,60% |
| Không có dữ liệu ở cả hai nguồn | 3.641 | 33,22% |
| Dữ liệu JSON không hợp lệ | 0 | 0,00% |
| Lỗi mạng/timeout/chưa xác minh | 0 | 0,00% |

**Độ bao phủ của bộ chọn nét Menu 1.1: 7.319/10.960 = 66,78%.**

## 5. Phân tách giản thể / phồn thể

| Tập headword | Tổng | Nội bộ | Chỉ CDN | Không có cả hai |
|---|---:|---:|---:|---:|
| Có trong giản thể (row[0]) | 10.982 | 3.088 | 4.231 | 3.663 |
| Có trong phồn thể (row[1]) | 11.869 | 2.048 | 5.120 | 4.701 |
| Có ở cả hai | 8.453 | 2.048 | 2.995 | 3.410 |
| Chỉ giản thể | 2.529 | 1.040 | 1.236 | 253 |
| Chỉ phồn thể | 3.416 | 0 | 2.125 | 1.291 |

Phát hiện quan trọng: **3.416 chữ chỉ có dạng phồn thể** không bao giờ được đưa vào bộ chọn nét của Menu 1.1. Trong số này, **2.125 chữ đã có dữ liệu CDN hợp lệ** nhưng UI hiện tại không sử dụng; **1.291 chữ không có dữ liệu ở cả hai nguồn**.

## 6. Phân bố theo khối Unicode

| Khối | Tổng | Không có cả hai |
|---|---:|---:|
| CJK Unified Ideographs (U+4E00-U+9FFF) | 14.139 | 4.710 |
| CJK Extension A (U+3400-U+4DBF) | 237 | 222 |
| CJK Extension B-F / Compatibility Supplement (U+20000-U+2FA1F) | 22 | 22 |

22 chữ ngoài BMP (Extension B-F) không được regex `/[\u3400-\u9fff]/` đưa vào bộ chọn nét; cả 22 chữ đều không có dữ liệu nội bộ và CDN trả 404.

## 7. Kiểm tra trực tiếp trên production

| Từ | Chữ | Codepoint | Kỳ vọng | Quan sát | Kết quả |
|---|---|---|---|---|---|
| 我 | 我 | U+6211 | local | Modal hiển thị hoạt ảnh, Tổng số nét: 7 | PASS |
| 斯 | 斯 | U+65AF | cdn_only | Modal hiển thị hoạt ảnh, Tổng số nét: 12 | PASS |
| 腘 | 腘 | U+8158 | neither | “Chưa có dữ liệu nét cho chữ này.” + liên kết Bishun.net | PASS |
| 县 / 縣 | 县 | U+53BF | local; 縣 U+7E23 not offered | Bộ chọn nét chỉ có 县, không có 縣; Tổng số nét: 7 | PASS (xác nhận giới hạn UI) |

Ngoài ra:
- `GET /data/cvdict-vi-2024-tones-122523.json` trên production có SHA-256 trùng repository (`609abad4…d006`).
- `GET /data/stroke-data/v2.0.1/6211.json` và `53BF.json` trả HTTP 200, hash file 6211 trùng repository.
- `GET /data/stroke-data/v2.0.1/8158.json` và `9E5F.json` trả HTTP 404; CDN tương ứng cũng 404.

## 8. Danh sách chữ còn thiếu nét

Đầy đủ **4.954 chữ** không có dữ liệu ở cả hai nguồn nằm trong `menu11-stroke-audit-missing.csv` (kèm codepoint, trạng thái nội bộ/CDN, số nét nếu có, lý do); tệp CSV này đã được dọn khỏi repository ngày 2027-01-02, số liệu tổng hợp giữ nguyên trong `menu11-stroke-audit-summary.json`. Dưới đây là danh sách ưu tiên: chữ **thuộc bộ chọn nét Menu 1.1** và không có dữ liệu.

- Tổng chữ thiếu nét và eligible: **3.641**.
- Tổng chữ thiếu nét nhưng không được Menu 1.1 đưa vào bộ chọn nét (phồn thể/ngoài BMP): **1.313**.

### 8.1. Top 100 chữ thiếu nét có tần suất headword cao nhất

| # | Chữ | Codepoint | Tần suất headword | Giản thể | Phồn thể | Eligible Menu 1.1 |
|---:|---|---|---:|---|---|---|
| 1 | 鹟 | U+9E5F | 58 | yes | no | yes |
| 2 | 鹀 | U+9E40 | 33 | yes | no | yes |
| 3 | 鵙 | U+9D59 | 13 | yes | yes | yes |
| 4 | 䳭 | U+4CED | 12 | yes | yes | yes |
| 5 | 䴓 | U+4D13 | 12 | yes | no | yes |
| 6 | 鳽 | U+9CFD | 10 | yes | yes | yes |
| 7 | 鵟 | U+9D5F | 10 | yes | yes | yes |
| 8 | 䴘 | U+4D18 | 9 | yes | no | yes |
| 9 | 䴙 | U+4D19 | 9 | yes | no | yes |
| 10 | 腘 | U+8158 | 8 | yes | no | yes |
| 11 | 獴 | U+7374 | 7 | yes | yes | yes |
| 12 | 㹴 | U+3E74 | 6 | yes | yes | yes |
| 13 | 肏 | U+808F | 6 | yes | yes | yes |
| 14 | 瀍 | U+700D | 5 | yes | yes | yes |
| 15 | 獃 | U+7343 | 5 | yes | yes | yes |
| 16 | 蜑 | U+8711 | 5 | yes | yes | yes |
| 17 | 鲏 | U+9C8F | 5 | yes | no | yes |
| 18 | 吽 | U+543D | 4 | yes | yes | yes |
| 19 | 崁 | U+5D01 | 4 | yes | yes | yes |
| 20 | 揾 | U+63FE | 4 | yes | no | yes |
| 21 | 瞤 | U+77A4 | 4 | yes | yes | yes |
| 22 | 硚 | U+785A | 4 | yes | no | yes |
| 23 | 萹 | U+8439 | 4 | yes | yes | yes |
| 24 | 鹲 | U+9E72 | 4 | yes | no | yes |
| 25 | 㞎 | U+378E | 3 | yes | yes | yes |
| 26 | 㧑 | U+39D1 | 3 | yes | no | yes |
| 27 | 䜣 | U+4723 | 3 | yes | no | yes |
| 28 | 䴕 | U+4D15 | 3 | yes | no | yes |
| 29 | 伭 | U+4F2D | 3 | yes | yes | yes |
| 30 | 偁 | U+5041 | 3 | yes | yes | yes |
| 31 | 偲 | U+5072 | 3 | yes | yes | yes |
| 32 | 叆 | U+53C6 | 3 | yes | no | yes |
| 33 | 囒 | U+56D2 | 3 | yes | yes | yes |
| 34 | 坋 | U+574B | 3 | yes | yes | yes |
| 35 | 娒 | U+5A12 | 3 | yes | yes | yes |
| 36 | 帹 | U+5E39 | 3 | yes | yes | yes |
| 37 | 搲 | U+6432 | 3 | yes | yes | yes |
| 38 | 槑 | U+69D1 | 3 | yes | yes | yes |
| 39 | 殜 | U+6B9C | 3 | yes | yes | yes |
| 40 | 汙 | U+6C59 | 3 | yes | yes | yes |
| 41 | 沚 | U+6C9A | 3 | yes | yes | yes |
| 42 | 溇 | U+6E87 | 3 | yes | no | yes |
| 43 | 潵 | U+6F75 | 3 | yes | yes | yes |
| 44 | 犇 | U+7287 | 3 | yes | yes | yes |
| 45 | 狓 | U+72D3 | 3 | yes | yes | yes |
| 46 | 珓 | U+73D3 | 3 | yes | yes | yes |
| 47 | 瑽 | U+747D | 3 | yes | yes | yes |
| 48 | 瘆 | U+7606 | 3 | yes | no | yes |
| 49 | 睺 | U+777A | 3 | yes | yes | yes |
| 50 | 碁 | U+7881 | 3 | yes | yes | yes |
| 51 | 祐 | U+7950 | 3 | yes | yes | yes |
| 52 | 菑 | U+83D1 | 3 | yes | yes | yes |
| 53 | 萣 | U+8423 | 3 | yes | yes | yes |
| 54 | 蝃 | U+8743 | 3 | yes | yes | yes |
| 55 | 蝲 | U+8772 | 3 | yes | yes | yes |
| 56 | 觧 | U+89E7 | 3 | yes | yes | yes |
| 57 | 邅 | U+9085 | 3 | yes | yes | yes |
| 58 | 邷 | U+90B7 | 3 | yes | yes | yes |
| 59 | 靬 | U+976C | 3 | yes | yes | yes |
| 60 | 靿 | U+977F | 3 | yes | yes | yes |
| 61 | 鞝 | U+979D | 3 | yes | yes | yes |
| 62 | 餔 | U+9914 | 3 | yes | yes | yes |
| 63 | 饳 | U+9973 | 3 | yes | no | yes |
| 64 | 馉 | U+9989 | 3 | yes | no | yes |
| 65 | 騃 | U+9A03 | 3 | yes | yes | yes |
| 66 | 鳈 | U+9CC8 | 3 | yes | no | yes |
| 67 | 鶗 | U+9D97 | 3 | yes | yes | yes |
| 68 | 黐 | U+9ED0 | 3 | yes | yes | yes |
| 69 | 㐖 | U+3416 | 2 | yes | yes | yes |
| 70 | 㑊 | U+344A | 2 | yes | yes | yes |
| 71 | 㑩 | U+3469 | 2 | yes | no | yes |
| 72 | 㕥 | U+3565 | 2 | yes | yes | yes |
| 73 | 㚻 | U+36BB | 2 | yes | yes | yes |
| 74 | 㤽 | U+393D | 2 | yes | no | yes |
| 75 | 㲈 | U+3C88 | 2 | yes | yes | yes |
| 76 | 㵐 | U+3D50 | 2 | yes | yes | yes |
| 77 | 㶉 | U+3D89 | 2 | yes | no | yes |
| 78 | 㹢 | U+3E62 | 2 | yes | yes | yes |
| 79 | 㺢 | U+3EA2 | 2 | yes | yes | yes |
| 80 | 䁖 | U+4056 | 2 | yes | no | yes |
| 81 | 䌽 | U+433D | 2 | yes | no | yes |
| 82 | 䎃 | U+4383 | 2 | yes | yes | yes |
| 83 | 䓖 | U+44D6 | 2 | yes | no | yes |
| 84 | 䓬 | U+44EC | 2 | yes | yes | yes |
| 85 | 䗖 | U+45D6 | 2 | yes | no | yes |
| 86 | 䗥 | U+45E5 | 2 | yes | yes | yes |
| 87 | 䲠 | U+4CA0 | 2 | yes | no | yes |
| 88 | 丼 | U+4E3C | 2 | yes | yes | yes |
| 89 | 乀 | U+4E40 | 2 | yes | yes | yes |
| 90 | 亝 | U+4E9D | 2 | yes | yes | yes |
| 91 | 亽 | U+4EBD | 2 | yes | yes | yes |
| 92 | 伝 | U+4F1D | 2 | yes | yes | yes |
| 93 | 佪 | U+4F6A | 2 | yes | yes | yes |
| 94 | 兲 | U+5172 | 2 | yes | yes | yes |
| 95 | 刱 | U+5231 | 2 | yes | yes | yes |
| 96 | 卛 | U+535B | 2 | yes | yes | yes |
| 97 | 卝 | U+535D | 2 | yes | yes | yes |
| 98 | 卪 | U+536A | 2 | yes | yes | yes |
| 99 | 厾 | U+53BE | 2 | yes | yes | yes |
| 100 | 叇 | U+53C7 | 2 | yes | no | yes |

### 8.2. Danh sách đầy đủ chữ thiếu nét — nhóm eligible Menu 1.1

Các chữ dưới đây thuộc `row[0]` giản thể trong BMP, tức là người dùng có thể bấm "Luyện viết" và sẽ thấy thông báo chưa có dữ liệu nét.

鹟 鹀 鵙 䳭 䴓 鳽 鵟 䴘 䴙 腘 獴 㹴 肏 瀍 獃 蜑 鲏 吽 崁 揾 瞤 硚 萹 鹲 㞎 㧑 䜣 䴕 伭 偁 偲 叆 囒 坋 娒 帹 搲 槑 殜 汙 沚 溇 潵 犇 狓 珓 瑽 瘆 睺 碁

祐 菑 萣 蝃 蝲 觧 邅 邷 靬 靿 鞝 餔 饳 馉 騃 鳈 鶗 黐 㐖 㑊 㑩 㕥 㚻 㤽 㲈 㵐 㶉 㹢 㺢 䁖 䌽 䎃 䓖 䓬 䗖 䗥 䲠 丼 乀 亝 亽 伝 佪 兲 刱 卛 卝 卪 厾 叇

吅 吥 咷 哰 嗞 噏 嚵 圐 圫 圱 坆 垝 埫 塭 壈 媁 嫏 宊 峚 嵎 嵖 嶌 帡 幪 庅 忬 悁 惏 抏 捯 掤 揘 揦 搳 斝 斢 旛 昽 杧 杻 梜 楽 榠 槵 樏 毐 汫 泃 泇 泝

洭 渟 湳 灠 灢 燚 牤 牻 狝 獕 獙 獞 玦 珅 珣 琤 瑢 甮 痎 皀 皌 睄 睒 砢 磡 礌 礐 礜 秜 篖 簕 粿 糺 絍 絪 纚 罍 羱 耏 耲 膔 膙 舺 芲 茓 菾 萮 萰 葇 葎

葖 蒱 蓇 蔂 藊 藠 虉 虸 蚄 蜐 蜙 蜽 蝀 蝄 蝏 蝐 蝑 蝛 蝳 覐 觃 觽 詝 謏 讐 豞 跩 迆 迍 迺 遝 遹 郞 醂 釳 鉨 钑 镋 雰 靪 韂 餲 髝 髞 魟 魣 鮄 鮟 鱇 鱾

鲀 鴃 鵖 鶒 鷟 鸑 黇 龢 㐄 㐅 㐜 㐡 㐤 㐫 㐰 㐷 㐺 㑇 㒳 㕯 㕻 㖊 㖞 㗂 㘎 㘵 㙍 㙦 㛀 㛂 㛃 㝄 㝇 㝉 㞗 㞙 㞞 㟃 㟥 㠇 㢲 㢴 㣟 㤅 㤘 㥁 㥏 㦂 㧐 㧟

㧯 㧰 㨃 㨫 㩐 㪃 㪋 㫰 㫺 㮎 㮚 㮸 㯳 㱩 㱮 㱾 㲱 㲾 㳂 㳇 㳘 㳮 㴋 㵪 㵮 㶶 㶸 㷖 㷭 㸌 㹠 㺍 㺵 㻅 㻬 㻽 㽮 㿝 㿠 䂖 䂲 䂶 䃉 䃎 䅟 䅵 䇲 䉤 䌷 䌸

䌹 䍁 䍹 䏝 䒗 䓕 䔢 䖟 䖸 䗈 䗪 䗶 䙓 䛟 䜩 䝓 䝙 䞓 䟆 䟖 䠞 䢺 䤈 䥯 䦆 䦉 䦕 䩄 䩦 䫏 䬠 䬪 䯄 䯝 䲔 䲟 䳗 䴔 䴗 䵹 䶑 䶮 丅 丆 丒 丗 丠 両 丣 丮

丳 乆 乊 乕 乗 乢 乣 乤 乥 乧 乨 乪 乫 乭 乴 乵 乷 乸 乺 乼 亀 亃 亄 亇 亊 亐 亖 亜 亪 亸 仈 仏 仒 仚 仮 伀 伇 伈 伋 伜 伣 伩 伱 伹 伻 佌 佡 佢 佫 佱

佷 佸 佹 佺 侀 侁 侂 侅 侇 侐 侘 侚 侜 価 侢 侴 侹 侽 俍 俓 俤 俴 俵 俶 俷 倂 倃 倅 倓 倢 値 倵 倶 倷 倹 倽 偓 偝 偟 偡 偢 偨 偩 偫 偭 偯 偰 偱 偸 傎

傒 傓 傔 傜 傞 傤 傮 僃 僄 僇 働 僎 僔 僜 僝 僣 僤 僩 僯 僰 僴 僾 僿 儃 儊 儌 儍 儓 儜 儞 儤 儦 儩 儭 儱 儳 儹 儽 児 兘 兙 兛 兝 兞 兡 兣 兪 冃 冇 冔

冞 冧 冮 凃 凅 凊 凓 凔 凞 凟 凥 凮 刌 刓 刜 刞 刡 刬 刲 刴 刵 刾 剅 剒 剕 剚 剟 剣 剤 剰 剸 剺 劖 劘 劙 劮 労 劻 勄 勍 勔 勗 勚 勠 勣 勧 勯 勷 匁 匉

匑 匔 匘 匜 匞 匴 匵 匶 卆 卋 卍 卐 単 卨 卲 卼 卽 厎 厐 厔 厖 厜 厞 厰 厳 厺 厼 叄 収 吔 吜 吪 吰 呇 呉 呏 呝 呠 呡 呧 呬 呯 呰 呴 呺 呿 咁 咇 咈 咍

咗 咡 咮 咹 咺 哃 哋 哢 哤 哫 唂 唃 唈 唊 唞 唡 唲 唶 唹 唻 啀 啅 啍 啎 啯 啱 啲 啺 啽 喌 喓 喣 喤 喥 喦 喩 喭 喰 営 喺 嗀 嗃 嗈 嗕 嗙 嗛 嗰 嗹 嗻 嗿

嘂 嘐 嘒 嘡 嘥 嘦 嘫 噀 噂 噅 噇 噛 噞 噭 噳 噷 嚃 嚉 嚔 嚗 嚚 嚜 嚝 嚞 嚟 嚬 嚭 嚱 囆 囍 囖 囘 団 囥 囦 囧 囨 囬 囮 囯 囲 図 囶 囸 囻 圀 圌 圏 圕 圛

圞 圢 圧 圴 坈 坓 坕 坰 坱 坲 坽 垇 垈 垍 垎 垏 垕 垖 垗 垙 垞 垟 垱 垵 垺 垾 垿 埀 埆 埈 埌 埛 埦 埧 埰 堄 堈 堉 堌 堎 堐 堧 堨 堭 堮 堲 堳 堼 堽 塁

塂 塃 塅 塆 塈 塓 塙 塝 塠 塡 塩 塱 塽 塿 墈 墐 増 墘 墝 墠 墦 墫 墬 墰 墵 墺 壆 壊 壌 壎 壒 壔 壖 壜 壝 壡 壭 壱 売 壸 壿 夀 変 夓 夣 夶 奌 奜 奡 奣

奨 奫 奬 奰 妅 妉 妏 妘 妚 妭 妵 妸 妺 妽 姁 姄 姅 姈 姞 姤 姧 姱 姵 姶 姸 姺 姽 娀 娂 娚 娯 娵 娸 婐 婙 婞 婤 婥 婨 婬 婮 婳 婹 婼 婽 媄 媅 媊 媏 媖

媞 媟 媢 媩 媬 媭 媮 媺 媻 嫄 嫈 嫐 嫑 嫕 嫙 嫬 嫭 嫮 嫽 嬅 嬔 嬢 嬦 嬫 嬬 嬹 嬿 孄 孅 孏 孖 孭 孶 孻 宍 実 宧 宨 宩 宬 寀 寁 寎 寔 寖 寗 寘 寙 寛 寠

寪 対 専 尐 尓 尩 尪 尭 尰 尲 尶 屇 屖 屘 屛 屝 屧 屩 屪 屫 屴 屼 岀 岊 岒 岝 岞 岧 岨 岹 峀 峂 峃 峓 峞 峠 峣 峧 峱 峹 峿 崀 崄 崋 崌 崏 崓 崚 崟 崠

崯 崱 崳 崶 崿 嵂 嵄 嵓 嵙 嵚 嵡 嵺 嵼 嶅 嶋 嶒 嶓 嶖 嶞 嶟 嶫 嶭 嶰 嶲 巃 巇 巉 巌 巓 巘 巚 巜 巟 巣 巻 帄 帗 帟 帣 帨 帯 帰 帲 帺 幈 幋 幏 幠 幦 幨

幩 幭 幮 幯 幰 幵 幷 庁 広 庈 庉 庒 庤 庬 庱 庴 庼 庿 廀 廃 廆 廋 廏 廙 廞 廧 廱 廸 廻 弆 弌 弍 弎 弐 弝 弢 弣 弤 弨 弫 弰 弶 弸 弾 彄 彛 彨 彴 彽 従

徬 徳 徻 忀 忂 忛 応 忲 忺 怗 怚 怞 怭 怲 怸 怹 恇 恉 恌 恏 恔 恘 恛 恞 恟 恵 悀 悆 悊 悐 悑 悕 悜 悢 悩 悪 悮 悰 悷 悾 惄 惇 惈 惌 惎 惒 惔 惸 愃 愊

愐 愑 愒 愓 愔 愭 愮 愯 愼 慁 慅 慆 慇 慉 慜 慥 慬 慭 慱 慿 憀 憃 憍 憙 憪 憭 憯 憸 憺 懅 懆 懐 懠 懥 懫 懰 懱 戁 戄 戝 戣 戦 戭 戱 戸 戺 戻 扊 扐 扗

扠 扡 扤 扱 扻 扽 抆 抈 抌 抔 抜 択 抦 抴 抶 拃 拝 拠 拡 拤 拪 拫 挊 挌 挍 挐 挓 挔 挙 挜 挦 挶 挼 挿 捓 捗 捘 捙 捜 捥 捼 捽 掍 掔 掞 掟 掫 掯 掲 揃

揅 揌 揓 揕 揗 揜 揝 揥 揫 揰 揳 揵 揺 揻 搉 搊 搎 搕 搘 搢 搣 搧 搨 搰 搷 摂 摎 摏 摓 摙 摛 摠 摦 摮 摰 摲 摴 摷 摿 撃 撆 撊 撋 撚 撢 撧 撱 撽 擉 擖

擣 擥 擨 擩 擫 擭 擸 攂 攃 攈 攋 攐 攓 攟 攧 攰 攲 攺 攼 攽 敁 敇 敎 敔 敚 敜 敧 敳 敹 敽 敿 斁 斄 斈 斉 斎 斒 斔 斚 斞 斠 斨 斮 斸 斾 旀 旊 旐 旓 旝

旟 旣 旪 旴 旵 旸 旻 旼 旽 昄 昑 昒 昞 昡 昣 昤 昦 昪 昳 昺 昻 晄 晅 晑 晙 晛 晜 晞 晢 晥 晩 晪 晫 晳 晿 暁 暍 暐 暒 暔 暕 暜 暞 暦 暪 暲 暵 暶 暸 暻

曀 曈 曌 曐 曑 曒 曓 曘 曻 曽 朅 朆 朏 朓 朘 朙 朠 朣 朩 朰 朳 朾 杅 杇 杕 杗 杙 杝 杴 杶 杸 杽 枊 枌 枙 枟 枱 枲 枹 枻 柂 柅 柈 柎 柣 柤 柦 柮 柲 柶

柷 柸 査 栃 栄 栐 栒 栔 栘 栟 栫 栭 栵 栻 桋 桚 桜 桟 桭 桯 桹 梊 梍 梐 梠 梡 梥 梩 梱 梲 梴 梸 梹 棁 棃 棐 棑 棜 棤 棨 棩 棪 棫 棬 棯 棳 棸 椄 椈 椊

椌 椑 椓 検 椝 椫 椮 椳 椵 椸 楀 楅 楋 楍 楎 楘 楟 楢 楩 楪 楬 楯 楰 楻 榃 榊 榎 榖 榡 榤 榥 榦 榰 榼 榾 槖 様 槚 槢 槥 槪 槱 槹 槻 槾 樎 樕 樠 樧 権

樲 樴 樶 樻 橁 橃 橆 橊 橎 橕 橚 橧 橿 檇 檊 檍 檖 檥 檨 檪 檴 櫌 櫜 櫠 櫡 櫹 櫽 欀 欂 欃 欎 欐 欑 欙 欛 欨 欬 欱 欵 欼 歁 歈 歊 歓 歕 歗 歘 歜 歠 歩

歫 歮 歯 歳 歾 殈 殑 殙 殠 殢 殣 殥 毈 毉 毎 毑 毧 毬 毴 毷 毾 氄 氉 気 氝 氠 氥 氼 汅 汈 汋 汍 汏 汭 汳 汷 沄 沍 沕 沘 沢 沨 沬 沰 沴 沷 沺 泂 泈 泑

泒 泚 泜 泩 泭 泲 洊 洏 洑 洟 洢 洴 洸 洺 洿 浄 浕 浡 浤 浥 浬 浭 浰 浲 涄 涊 涐 涒 涘 涙 涢 涬 涴 涶 涷 淂 淊 淏 淓 淜 淟 淢 淰 淸 渇 済 渉 渋 渓 渕

渧 渨 渮 渰 渶 渼 湅 湋 湌 湑 湜 湝 湢 湩 湱 湲 満 溁 溍 溎 溛 溠 溤 溵 溾 滃 滉 滍 滘 滝 滧 滪 滫 滮 漄 漈 漎 漖 漘 漙 漜 漡 漥 漦 漨 漰 漷 漹 潀 潃

潎 潏 潕 潗 潝 潠 潾 澃 澐 澒 澔 澙 澛 澟 澨 澫 澬 澰 澴 澼 澽 濆 濇 濈 濋 濍 濔 濙 濩 濲 濿 瀁 瀌 瀒 瀔 瀞 瀡 瀬 瀱 瀳 瀺 瀼 灈 灉 灒 灖 灥 灪 灮 灴

灺 炁 炌 炗 炘 炟 炣 炰 炲 炴 炾 烉 烋 烓 烔 烗 烳 烶 烺 焃 焄 焆 焈 焔 焜 焞 焟 焠 焮 焴 焼 焿 煁 煃 煇 煋 煍 煏 煐 煓 煕 煚 煝 煟 煠 煰 煴 煻 熀 熁

熇 熉 熛 熤 熥 熯 熴 熸 熿 燀 燂 燇 燊 燋 燏 燖 燗 燡 燨 燰 燽 燿 爊 爓 爔 爚 爟 爤 爥 牁 牂 牄 牏 牜 牣 牳 牷 牼 犆 犉 犗 犛 犠 犨 犩 犫 犵 犺 狆 狘

狦 狫 猈 猘 猟 猣 猭 猺 獀 獉 獏 獚 獜 獝 獢 獣 獳 玁 玂 玆 玈 玊 玍 玒 玔 玕 玘 玙 玞 玠 玤 玥 玭 玱 玶 玹 玼 玿 珃 珇 珋 珌 珒 珔 珖 珚 珛 珝 珡 珦

珪 珰 珳 珵 珶 珷 珹 珺 珻 珽 琀 琁 琇 琈 琎 琖 琝 琠 琫 琭 琯 琱 琲 瑀 瑂 瑃 瑉 瑏 瑑 瑔 瑧 瑨 瑳 瑻 瑿 璅 璆 璈 璊 璘 璝 璟 璠 璥 璪 璬 璮 璱 璲 璸

瓀 瓁 瓖 瓘 瓛 瓧 瓩 瓬 瓰 瓱 瓵 瓸 瓻 瓼 甀 甁 甃 甇 甋 甒 甔 甗 甛 甝 甡 甽 甿 畁 畄 畇 畒 畓 畤 畯 畳 畵 畷 畽 疍 疕 疢 疧 疶 痁 痌 痏 痗 痚 痜 痠

痡 痩 痭 痯 痳 痵 痻 瘈 瘉 瘏 瘖 瘚 瘝 瘨 瘯 瘺 癎 癐 癕 癙 癠 癪 発 癿 皁 皘 皝 皞 皨 皪 皫 皭 皽 盉 盋 盚 盝 盦 盩 盬 盭 盵 盻 眂 眅 眊 眑 眕 眛 眞

眣 眰 眴 眹 睂 睅 睆 睊 睍 睎 睓 睖 睙 睟 睯 瞏 瞕 瞫 瞷 瞹 矉 矔 矟 矠 矨 矰 矱 矷 矼 砃 砄 砅 砆 砈 砕 砠 砫 砮 砯 砳 砵 硁 硍 硏 硑 硵 硻 硾 碃 碈

碏 碔 碝 碞 碫 碬 碯 碻 磈 磎 磖 磛 磜 磤 磥 磪 磭 磵 磹 磻 礀 礗 礚 礝 礧 礮 礲 礵 礽 礿 祂 祃 祄 祅 祊 祍 祏 祔 祦 祫 祲 祻 祼 禂 禇 禋 禔 禖 禘 禜

禝 禠 禢 禤 禥 禨 禫 禴 秈 秏 秚 秠 秬 秷 秾 稊 稌 稑 稛 稲 穂 穄 穈 穊 穋 穏 穜 穞 穟 穣 穧 穮 穯 窂 窊 窋 窌 窎 窔 窞 窴 竁 竃 竑 竜 竡 竾 笀 笉 笎

笐 笓 笭 笯 笰 笲 笵 笻 筃 筈 筎 筤 筥 筭 筰 筳 筸 箂 箊 箎 箑 箘 箙 箛 箮 箯 箾 篃 篘 篛 篜 篟 篠 篢 篧 篨 篭 篯 篰 篲 篴 篶 簁 簃 簆 簗 簜 簝 簠 簥

簨 簬 簰 簻 籅 籊 籒 籓 籚 籝 籣 籥 籧 籫 籭 籯 籵 籸 籹 粀 粁 粄 粋 粔 粚 粛 粨 粩 粬 粰 粻 糆 糒 糔 糭 糱 紃 紑 紞 紟 紩 紽 紾 絁 絃 経 絖 絚 絣 絫

絵 絺 絿 綀 綂 綅 綍 綎 綖 綗 綘 継 続 綝 綥 綪 緁 緅 緆 緌 緍 緎 総 緑 緖 緛 緤 緪 緫 緰 縁 縂 縃 縄 縏 縚 縠 縡 縢 縦 縯 縰 縿 繄 繈 繊 繋 繐 繘 繙

繠 繣 繨 繻 纁 纆 纉 纎 纑 纒 纕 纙 纮 纻 绖 绤 绹 缞 罁 罃 罆 罉 罎 罏 罖 罛 罝 罠 罣 罥 罦 罫 罭 罳 罶 罻 罽 罿 羀 羂 羃 羇 羑 羖 羜 羢 羭 羮 羵 羶

翀 翃 翖 翙 翚 翛 翣 翪 翯 翾 翿 耇 耈 耉 耊 耎 耝 耞 耡 耰 耼 聎 聝 聡 聦 聨 聮 聴 聼 肊 肕 肬 肵 肸 肹 胇 胊 胏 胑 胔 胦 胹 胻 胾 脝 脡 脤 脥 脧 脨

脰 脳 脿 腄 腍 腒 腜 腬 腯 腶 膆 膇 膋 膌 膗 膟 膬 膰 膴 膵 膷 臄 臇 臐 臑 臓 臖 臛 臞 舎 舓 舗 舝 舠 艁 艑 艕 艖 艗 艜 艩 艬 艭 芀 芃 芔 芕 芚 芞 芣

芧 芼 芿 苉 苙 苩 苪 苶 苺 苾 茊 茍 茖 茝 茞 茠 茢 茥 茦 茷 茻 茽 荁 荄 荈 荘 荙 荝 荵 莔 莕 莙 莚 莝 莦 莭 菂 菃 菆 菉 菎 菢 菣 菧 菫 菶 菷 菺 菻 菼

萅 萐 萕 萚 萩 萻 葅 葍 葥 葧 葴 葹 葽 蒄 蒢 蒨 蒪 蓌 蓏 蓒 蓧 蓪 蓫 蓱 蓷 蓸 蓺 蔀 蔃 蔇 蔉 蔊 蔋 蔎 蔘 蔙 蔯 蔳 蔵 蔾 蕍 蕐 蕔 蕗 蕝 蕡 蕣 蕮 蕰 蕳

蕶 蕸 薁 薃 薆 薉 薐 薖 薠 薢 薧 薫 薬 薸 薻 薽 薾 薿 藄 藋 藙 藚 藟 藦 藳 藴 藾 蘁 蘗 蘝 蘻 虀 虓 虗 虡 虣 虥 虩 虷 蚃 蚆 蚈 蚉 蚔 蚛 蚡 蚦 蚲 蚳 蚹

蚻 蚽 蚿 蛁 蛅 蛌 蛍 蛓 蛚 蛡 蛣 蛧 蜅 蜛 蜯 蝋 蝍 蝒 蝘 蝝 螀 螒 螘 螙 螚 螠 螣 螥 螾 蟅 蟨 蟳 蟷 蟺 蟿 蠂 蠉 蠋 蠎 蠗 蠙 蠚 蠜 蠧 蠩 蠰 蠷 蠸 蠽 衁

衈 衉 衋 衎 衒 衞 衟 衭 衵 袆 袎 袗 袚 袪 袲 袺 袽 袿 裀 裈 裋 裍 裛 裩 裯 裲 褀 褉 褎 褏 褔 褕 褢 褦 褧 褯 褽 褾 襆 襋 襌 襕 襚 襛 襜 襡 襥 襭 襮 襶

襼 襽 覂 覅 覉 覌 覗 覚 覜 覤 覧 覰 観 觍 觔 觝 觡 觩 觭 觵 觷 觺 觼 觾 觿 訄 訏 訑 訧 訬 訳 訹 詀 詅 詊 詑 詟 詨 詸 詻 誂 誃 誋 誧 読 誯 諆 諌 諕 諟

諴 諵 謆 謋 謍 謑 謡 謪 謷 謼 譅 譈 譊 譒 譞 譡 譢 譩 譱 譲 譶 譹 譾 讆 讇 讏 讘 讟 讱 诇 诐 诪 谉 谞 谽 豅 豋 豍 豏 豑 豗 豜 豝 豣 豨 豭 豮 豵 豷 貆

貜 貤 賌 賝 賥 賨 賮 賸 贉 贕 贠 赗 赟 赩 赪 赯 赱 趐 趒 趡 趫 趮 趷 趹 跁 跅 跍 跐 跕 跙 跦 跧 跮 跱 跲 踆 踈 踋 踒 踖 踜 踠 踡 踤 踦 踧 踼 蹅 蹎 蹐

蹓 蹜 蹝 蹢 蹪 蹮 蹽 蹾 躃 躄 躗 躘 躙 躛 躝 躠 躣 躧 躩 躰 躹 軆 軏 軖 軘 軚 軜 軝 軠 軡 転 軥 軨 軭 軱 軶 軷 軽 軿 輀 輋 輗 輠 輣 輤 輫 輮 輴 輵 輶

輹 輼 轇 轏 轑 轒 轕 轖 轙 轜 轝 轞 辀 辺 辻 込 辿 迋 迏 迣 迻 迿 逌 逓 逴 逹 逺 逿 遅 遟 遫 遰 遻 邆 邉 邎 邧 邲 邽 邿 郃 郈 郔 郕 郙 郚 郠 郪 郰 郲

郳 郷 郹 郿 鄀 鄅 鄇 鄈 鄍 鄎 鄏 鄐 鄑 鄕 鄗 鄘 鄚 鄜 鄠 鄤 鄩 鄫 鄬 鄮 鄵 鄷 鄻 鄾 鄿 酂 酅 酔 酺 醁 醆 醊 醓 醖 醝 醟 醡 醤 醨 醰 醲 醳 醸 醹 醽 醾

釂 釈 釡 釢 釪 釭 釱 釸 鈇 鈌 鈤 鉆 鉊 鉌 鉏 鉝 鉠 鉥 鉱 鉲 鉳 鉼 銕 銞 銤 銧 銭 銰 銵 銶 鋂 鋆 鋊 鋍 鋐 鋑 鋕 鋘 鋡 鋭 鋳 鋹 鋺 錀 錍 錔 錞 錤 錬 錴

錵 錼 鍅 鍉 鍏 鍐 鍭 鍱 鍴 鍹 鎉 鎋 鎍 鎒 鎓 鎝 鎞 鎤 鎭 鎯 鎴 鎸 鎹 鏁 鏚 鏠 鏦 鏸 鏻 鏾 鐄 鐇 鐏 鐗 鐡 鐩 鐱 鐻 鐽 鑀 鑅 鑐 鑯 鑳 鑴 鑶 钃 钖 钘 铇

铏 铔 铚 铦 铻 锜 锠 锧 锳 锽 镃 镠 镮 镵 镻 閇 閗 閛 閟 関 閲 閳 閺 闁 闑 闗 闘 闟 闬 闿 阓 阘 阛 阤 阨 阰 阹 陁 陎 陑 陖 陥 険 陼 陾 隃 隒 隞 隟 隠

隤 隩 隮 雂 雊 雑 雗 雘 雟 雱 霊 霒 霙 霛 霣 霤 霨 霩 霫 霮 霺 靁 靐 靔 靣 靮 靰 靲 靷 靸 靺 鞁 鞃 鞄 鞇 鞉 鞗 鞙 鞚 鞞 鞡 鞥 鞧 鞨 鞬 鞶 鞹 韀 韅 韎

韔 韖 韘 韛 韝 韡 韣 韨 韹 韺 頀 頄 頍 頔 頖 頚 頞 頠 頫 頬 頯 頳 顑 顕 顚 顜 顣 颋 颎 颕 颙 颣 颽 颾 飂 飌 飏 飔 飗 飡 飮 飰 飶 餀 餂 餇 餈 餋 餗 餟

餠 餤 餩 餪 餫 餯 餸 饄 饇 饎 饐 饘 饙 饤 饦 饾 馃 馌 馎 馝 馡 馣 馯 馲 馵 駃 駄 駅 駆 駉 駋 駓 駗 駜 駠 駪 駬 駯 駴 駵 駹 駻 駽 駾 騄 騆 騇 騉 騋 騑

騒 験 騕 騗 騘 騠 騢 騵 騺 驆 驈 驒 驔 驖 驙 驲 骃 骉 骍 骎 骔 骙 骫 骭 骴 骹 髄 髆 髇 髍 髎 髙 髠 髢 髣 髧 髨 髩 髪 髲 髳 髺 髽 髾 鬁 鬅 鬋 鬎 鬐 鬑

鬖 鬗 鬘 鬙 鬠 鬫 鬬 鬴 鬵 鬷 魀 魊 魋 魌 魦 魬 魭 魵 魸 魾 鮀 鮆 鮈 鮠 鮡 鮸 鮻 鮿 鯄 鯆 鯈 鯙 鯠 鯥 鯮 鯸 鰅 鰋 鰕 鰛 鰤 鰦 鰫 鰶 鰽 鱎 鱐 鱮 鱲 鱵

鱽 鲄 鲉 鲊 鲌 鲖 鲘 鲝 鲪 鲹 鲾 鲿 鳁 鳒 鳚 鳛 鳠 鳡 鳤 鳦 鳫 鳯 鳷 鳻 鴄 鴎 鴗 鴜 鴠 鴢 鴥 鴪 鴳 鴽 鵀 鵗 鵩 鵫 鵵 鵺 鵻 鶂 鶏 鶕 鶤 鶦 鶱 鶵 鶸 鷃

鷇 鷏 鷕 鷞 鷩 鷬 鷭 鷾 鸁 鸐 鸒 鸓 鸖 鸜 鸤 鸴 鹐 鹓 鹖 鹝 鹢 鹥 鹯 鹸 麀 麁 麄 麅 麌 麑 麕 麖 麚 麛 麠 麣 麫 麭 麮 麰 麺 黀 黁 黈 黒 黓 黕 黗 黙 黡

黦 黮 黰 黱 鼄 鼅 鼏 鼒 鼖 鼚 鼛 鼟 鼡 鼪 鼫 鼭 齁 齆 齇 齈 齉 齚 齞 齢 齯 齰 齾 龁 龂 龒 龖 龘 龝 龡 龤 鿍 鿏 鿔 鿫 鿬 鿭

### 8.3. Danh sách đầy đủ chữ thiếu nét — nhóm không được Menu 1.1 đưa vào bộ chọn nét

Bao gồm chữ chỉ có dạng phồn thể và 22 chữ ngoài BMP. Menu 1.1 vẫn hiển thị các chữ này trong thẻ từ nhưng không tạo nút luyện viết cho chúng.

鶥 鶲 鴝 鵐 鷚 潁 靄 鳾 鸛 礫 鸌 灤 𫛭 諍 囁 鍍 鐫 闍 鯁 鶿 簍 鈸 驁 崍 獺 磑 縝 鏇 鏤 鮍 儐 姍 搵 櫺 獰 琿 磣 礄 礪 臏 蕁 釤 鏵 鐸 騍 髏 鮁 鷳 鸏 𥻗

俁 儁 剉 坵 嬤 撝 椏 溮 漊 灕 獁 獼 琺 瘍 瘮 碭 磧 礆 紝 縐 肈 萇 萵 薴 蠐 詁 讎 釕 鍘 鏗 鏹 鐙 鐧 鐳 鑹 靉 飿 餶 餷 驍 鰁 鰍 鱝 鴷 亁 僨 剴 噝 嚐 堝

墶 寳 嶃 彠 懤 揹 摜 擧 曨 櫝 欏 氌 瀦 灃 燁 爲 獪 獫 獮 疎 疘 瘻 癤 皸 硨 礡 礱 窰 糝 紱 絝 緙 緱 聹 菴 葒 蓀 蔦 蜆 襏 襝 覎 訐 説 譁 賡 賧 跼 蹠 蹻

邐 鈑 鈒 銱 鋏 鋣 鍃 鍔 鍰 鎵 鏃 鏌 鏑 鏘 鏨 鏰 鐔 閌 闐 靆 靨 餳 駞 騏 驏 魢 魨 魴 鮐 鮒 鯝 鯿 鱟 鷥 黌 齏 𥆧 𪻐 𫫇 㑳 㑺 㒺 㓂 㕁 㕑 㕘 㘚 㘭 㝛 㝠

㝡 㟁 㠀 㠶 㡌 㢘 㢠 㤙 㥦 㥮 㧱 㨗 㨪 㨿 㩗 㩜 㩦 㩳 㪚 㪟 㬉 㯭 㱃 㳒 㴱 㵎 㷸 㼝 㽞 㿜 䈰 䊀 䗬 䘏 䘑 䘚 䛐 䝔 䠶 䥑 䥥 䬃 䭾 䰟 䲁 䲘 䳘 䴸 䶊 亯

亱 亷 佀 俔 俲 俻 倐 倣 倸 偘 偪 偺 傌 傴 僊 僞 儎 儔 儗 儵 兎 兠 冄 冐 冺 凢 凴 刦 刧 刼 剄 剏 剗 剙 剹 劌 劒 効 勅 勌 勑 勩 勱 勲 匃 匄 匟 匲 匳 厀

厙 厠 厴 叅 叡 吚 呌 呪 咊 咲 哶 唕 唘 啑 啗 啢 啣 喎 喒 喫 嗁 嘊 嘑 嘓 嘠 嘵 嘷 噉 噚 嚌 嚦 嚲 嚶 囅 囓 囙 圅 坿 垜 埜 埳 堖 堘 堦 塏 塒 塟 塤 塼 墖

墪 壄 壋 壙 壚 壠 壪 壻 壼 夘 妬 妷 姉 姙 娿 婣 媍 媯 媰 媼 媿 嫋 嫰 嫺 嫿 嬀 嬃 嬙 嬝 嬡 嬭 嬾 孼 宂 宼 寃 寑 寕 尅 尒 尟 尠 屓 岅 峝 峩 峯 崐 崘 崬

嵗 嵾 嶁 嶔 嶠 嶢 嶨 嶮 嶴 巋 巗 巰 帋 帬 幇 幑 幘 幙 幚 庻 庽 廎 廐 廕 廵 廹 廼 彫 彲 徃 徧 怳 恠 恡 悞 悳 惥 惪 惲 惷 愙 愨 愬 愽 慂 慙 慤 慽 憇 憒

憖 憮 懃 懌 懍 懽 戞 戩 戯 戹 戼 扞 抝 拏 拕 挱 挵 捄 掗 掽 揑 揷 搆 搇 搤 搥 搯 搾 摃 撏 撟 撡 撦 擓 擕 擽 攄 攖 攩 攷 敂 敍 敓 敭 敱 敺 斵 旂 旤 旹

旾 昚 昰 晻 暎 暘 曏 曡 朞 朢 朶 枏 枴 柟 柹 柺 栁 栞 栢 栰 桒 桮 桺 梘 棊 棖 椀 椉 椗 椶 椷 椾 楄 楥 楳 榪 槕 槧 槩 槮 槼 樐 樿 橜 橤 檁 檉 檝 檟 檣

櫂 櫈 櫧 櫨 櫬 櫳 欝 歟 歴 歿 殀 殨 殰 殻 毘 毿 氊 氬 氷 汎 汚 淛 渢 湻 溈 溳 溼 滙 滛 潄 潚 潷 潿 澁 澂 澣 澦 澮 濚 濜 濬 濶 濼 瀂 瀅 瀠 瀲 灄 灋 灝

灨 灩 烖 烱 煑 煒 煖 煗 熅 熈 熗 熲 燄 燐 燶 爕 爗 牀 牋 牎 牐 牓 牕 犖 狥 猂 猨 獋 獘 獧 獱 玀 玅 珎 琍 琹 瑇 瑠 瑲 璉 璡 璢 璫 璯 璵 璿 瓈 瓌 瓚 甎

甖 甞 畂 畆 畊 畮 畱 疉 疿 痐 瘂 瘞 癄 癅 癈 癭 皐 皜 皷 盇 盌 眎 眡 睠 瞖 矁 矙 矴 硜 硤 碪 碸 磟 磠 磽 禑 禡 禩 秊 秌 秔 秖 稉 稬 稭 稺 稾 穅 穇 穉

穠 穤 穨 穭 穽 窓 窵 窶 窻 竚 竝 竢 竪 筞 筧 筩 筯 筴 箇 箒 箠 簀 簑 簒 簮 籐 籔 籖 籛 籜 籢 籩 籪 粃 粇 粧 粺 糉 糴 糶 紘 紬 紲 紵 紿 絅 絏 絰 絶 綃

綆 綈 綉 綌 綑 綫 綯 綰 綳 綾 緇 緐 緔 緗 緜 緡 緥 緦 緶 緹 縋 縑 縗 縲 縳 縶 繅 繖 繢 繦 繮 繸 纇 纊 纘 缾 罇 罋 罸 羗 羣 翄 翫 翬 翺 翽 耬 耮 肎 肐

肧 胷 脃 脇 脗 腡 膁 膓 膞 臈 臋 臕 臙 臝 臯 舘 舩 艢 艣 艤 艪 艫 艶 茘 荍 荳 菓 菕 萲 萴 葠 葤 葯 蓆 蓡 蓯 蔆 蔕 蔞 蔴 蕆 蕋 蕚 蕿 薀 薘 薙 藎 藶 藷

藼 蘀 蘂 蘐 蘓 蘤 虆 虯 虵 蚘 蛕 蜋 蜖 蜨 蜺 蝡 蝯 蝱 螎 螡 螿 蟁 蟇 蟶 蠁 蠆 蠏 蠒 蠭 衂 衇 衘 衺 袠 袵 裌 裠 裵 褌 褘 褭 襃 襇 襉 襍 襬 襴 覇 覊 覔

覥 覩 覯 覿 觕 觶 訒 証 詎 詖 詗 詘 詧 詵 詶 誄 誖 誥 誶 諏 諐 諑 諗 諙 諝 諞 諼 謌 謖 謩 謭 譆 譌 譔 譟 譸 讁 讃 讅 讋 讙 讜 豓 豶 貎 貙 貛 貟 貰 貺

賉 賕 賛 賫 賵 賷 賻 賾 贇 贋 贐 贑 贜 赬 趂 趲 跥 跴 踁 踫 踰 蹏 蹔 蹕 蹵 躒 躦 躭 躳 躶 軤 軹 軺 輅 輇 輈 輙 輜 輞 輭 輳 轔 轢 辠 辢 辤 辳 逈 逥 逩

遉 遡 遯 遶 鄔 鄶 鄺 酇 酈 酧 醕 醻 醼 釃 釅 釓 釔 釙 釬 釷 釹 鈁 鈃 鈈 鈐 鈥 鈧 鈮 鈰 鈳 鈹 鉈 鉋 鉍 鉑 鉕 鉢 鉦 鉬 鉭 鉶 鉺 鉿 銍 銛 銠 銣 銥 銦 銩

銪 銫 銻 鋙 鋝 鋟 鋨 鋮 鋱 鋻 錁 錆 錇 錈 錏 錛 錟 錡 錩 錸 鍀 鍆 鍇 鍈 鍚 鍠 鍤 鍩 鍫 鍳 鍶 鍺 鍼 鎄 鎇 鎌 鎗 鎘 鎚 鎡 鎪 鎰 鎲 鎶 鎻 鎿 鏐 鏜 鏝 鏞

鏷 鐃 鐒 鐓 鐝 鐠 鐦 鐨 鐶 鐿 鑌 鑕 鑚 鑛 鑤 鑥 鑱 鑵 钁 钂 閆 閈 閙 閧 閽 閿 闇 闋 闒 闓 闚 闠 闤 闥 阬 阯 陗 陻 陿 隂 隖 隣 隷 靝 靭 靱 鞀 鞌 鞵 鞽

鞾 韈 韉 韍 韞 韤 韮 頇 頎 頟 頲 頴 頼 頽 顇 顋 顒 顔 顢 顦 颮 颸 颺 颿 飀 飃 飈 飜 飣 飤 飥 飱 餁 餖 餜 餧 餱 餹 餺 餻 餽 饁 饍 饝 饟 馹 馿 駈 駔 駘

駡 駰 駸 騂 騌 騐 騣 騤 騧 騸 驂 驃 驄 驘 驩 驫 骽 骾 髈 髐 髥 髴 鬀 鬉 鬦 鬪 鬰 魛 魺 鮊 鮋 鮌 鮎 鮓 鮚 鮜 鮞 鮣 鮦 鮶 鮺 鯀 鰉 鰏 鰐 鰒 鰜 鰨 鰩 鰮

鰳 鰵 鰷 鰺 鰼 鱓 鱤 鱨 鱭 鱯 鳬 鳲 鵁 鵞 鵮 鵶 鵷 鶡 鶪 鷁 鷊 鷖 鷰 鷴 鷽 鸇 鸎 鹺 鹻 麐 麞 麤 麪 黲 黶 鼃 鼇 鼈 齔 齕 齗 齠 齣 齩 龎 龑 𠈌 𡒄 𢙐 𨰿

𫖮 𫗦 𫚉 𫚒 𫶕 𬂩 𬍛 𬘡 𬟁 𬟽 𬣞 𬭁 𬶨

## 9. Tệp kết quả

- `menu11-stroke-audit-summary.json` — tổng hợp số liệu, định nghĩa trạng thái, bằng chứng và giới hạn.
- `menu11-stroke-audit-all.csv` — toàn bộ 14.398 chữ, mỗi chữ một dòng (đã được dọn khỏi repository ngày 2027-01-02).
- `menu11-stroke-audit-missing.csv` — 4.954 chữ không có dữ liệu ở cả hai nguồn (đã được dọn khỏi repository ngày 2027-01-02).
- `menu11-stroke-audit-cdn-only.csv` — 6.356 chữ chỉ có dữ liệu CDN (đã được dọn khỏi repository ngày 2027-01-02).
- `MENU11-STROKE-AUDIT-REPORT.md` — báo cáo này.

## 10. Giới hạn và phần chưa xác minh

- Kiểm tra production bằng trình duyệt headless; một số ký tự Hán trong giao diện hiển thị thành ô vuông do font của môi trường kiểm tra, nhưng SVG hoạt ảnh nét và số nét vẫn hiển thị đúng.
- Chưa kiểm tra thủ công từng chữ trong 14.398 chữ trên thiết bị thật; toàn bộ dữ liệu được kiểm tra tự động, còn UI production chỉ kiểm tra 4 trường hợp đại diện.
- Kết quả CDN phản ánh thời điểm kiểm toán 2026-12-20; CDN có thể thay đổi theo thời gian.
- Không kết luận thiếu dữ liệu chỉ từ danh sách file: toàn bộ 11.310 chữ không có nội bộ đã được gọi HTTP trực tiếp; 6.356 trả 200 và 4.954 trả 404.
- Chữ ngoài BMP (22 codepoint) không được regex /[\u3400-\u9fff]/ của Menu 1.1 đưa vào bộ chọn nét, nên không thể luyện viết trong UI hiện tại dù có dữ liệu hay không.
- Menu 1.1 chỉ đưa row[0] (giản thể) vào bộ chọn nét; chữ chỉ có ở row[1] (phồn thể) không được luyện viết trong modal hiện tại.

## 11. Xác nhận phạm vi READ-ONLY

Không sửa `index.html`, `stroke-data-loader.js`, `vendor/hanzi-writer-3.5.0.min.js`, `sw.js`, dữ liệu CVDICT, dữ liệu nét, dữ liệu HSK/ngữ pháp, phiên bản V43.0. Không commit, push, tạo PR, merge hoặc deploy. Các tệp báo cáo chỉ được ghi vào thư mục `QA-REPORTS/menu11-stroke-audit-2026-12-20/` và không được đưa vào git.
