# QA Menu 1.2 — Kiểm toán ghép nghĩa Pinyin (Đợt 2, P1.1)

Repository: hoc-tieng-trung-bvt · Phiên bản: V43.0 (không thay đổi) · Phạm vi: chỉ thuật toán chọn nghĩa chính trong `findExactGloss()` (`hsk-dictionary.js`).

## 1. Nguyên tắc ghép (theo thứ tự, không đếm trùng)

1. **Exact match (Đợt 1):** khớp chính xác Hán tự + Pinyin sau chuẩn hóa (giữ nguyên dấu thanh, ü→v). Nếu nhiều candidate exact hòa điểm với nghĩa chính khác nhau → `needs_review` (`Cần rà soát nghĩa`).
2. **Slash alternative:** Pinyin HSK dạng `shéi/shuí` được thử từng lựa chọn riêng lẻ để khớp exact; chỉ khi không có exact mới xét tiếp.
3. **Tier-2 căn syllable:** bỏ dấu thanh để căn theo ranh giới syllable của candidate CVDICT, nhưng giữ nguyên phụ âm, nguyên âm, ü và thứ tự âm tiết. Mỗi syllable lệch thanh được phân loại: `bu` (biến điệu 不: HSK bú ↔ CVDICT bù), `yi` (biến điệu 一: HSK yí/yì ↔ CVDICT yī), `neutral` (thanh nhẹ: một bên không dấu), `erhua` (âm tiết `r` cuối), `other` (lệch thanh thường). Chỉ chấp nhận khi mọi lệch đều thuộc {bu, yi, neutral, er`, không có `other`. Nhiều candidate chấp nhận được hòa điểm với nghĩa chính khác nhau → `needs_review`. **Cấm tuyệt đối:** bỏ dấu toàn cục rồi lấy candidate đầu tiên.
4. Không căn được (khác âm đoạn thật) hoặc không có headword trong CVDICT → không tự đoán, hiển thị `Chưa khớp nghĩa`.

Không sửa Pinyin gốc của HSK, không xóa nghĩa phụ, không ghi đè kết quả exact của Đợt 1.

## 2. Thống kê 11.000 bản ghi (trước → sau Đợt 2)

| Nhóm | Trước Đợt 2 | Sau Đợt 2 |
|---|---|---|
| Exact match | 10.723 | 10.723 |
| Slash alternative (shéi/shuí) | 0 | 2 |
| Tier-2 bu (biến điệu 不) | 0 | 51 |
| Tier-2 yi (biến điệu 一) | 0 | 85 |
| Tier-2 neutral (thanh nhẹ) | 0 | 109 |
| Tier-2 mixed bu+neutral | 0 | 1 |
| Tier-2 mixed yi+bu | 0 | 2 |
| Tier-2 mixed yi+neutral | 0 | 1 |
| Needs_review | 4 | 9 |
| Không có headword | 12 | 12 |
| Unmatched khác âm đoạn | 261 | 5 |
| **Tổng** | **11.000** | **11.000** |

Đã khớp an toàn thêm **251** bản ghi (2 slash + 249 tier-2). Cần rà soát thủ công: **26** bản ghi (§3).

## 3. Danh sách chưa tự động ghép được (cần kiểm tra thủ công)

### 3.1 Needs_review — 9 từ

| Hán tự | Pinyin HSK | Từ loại | Lý do |
|---|---|---|---|
| 只 | zhī | lượng từ | Đa âm: zhī (lượng từ, `隻`) vs zhǐ (副, `chỉ`). CVDICT chỉ có candidate zhǐ/zhī mơ hồ; đoán sẽ sai từ loại. Không tự chọn. |
| 下载 | xiàzài | động từ | Lệch thanh thường ở syllable 2 (zài vs zǎi); CVDICT ghi `cũng đọc là [xia4 zai4]` — lệch thanh thật, không thuộc bu/yi/neutral. |
| 机制 | jīzhì | danh từ | 2 candidate cùng đọc `jī zhì`: `cơ chế` vs `xử lý bằng máy` — hòa điểm, nghĩa chính khác nhau. |
| 台风 | táifēng | danh từ | 2 candidate cùng đọc `tái fēng`: `phong thái trên sân khấu` vs `bão` — hòa điểm. |
| 凄凉 | qīliáng | tính từ | 2 candidate cùng đọc `qī liáng`: `ảm đạm; khốn khổ` vs `hiu quạnh (nơi chốn)` — hòa điểm. |
| 吐槽 | tǔcáo | động từ | CVDICT đọc `tù cáo`; HSK `tǔ cáo` — lệch thanh thường cả 2 syllable (`cũng đọc là [tu3 cao2]`). |
| 温差 | wēnchà | danh từ | CVDICT `wēn chā`; HSK `wēn chà` — lệch thanh thường syllable 2. |
| 一晃 | yíhuàng | động từ | Biến điệu 一 (yí↔yī) nhưng candidate CVDICT còn lệch thêm thanh thường ở syllable 2 → `other`, không chấp nhận. |
| 一目了然 | yímù-liǎorán | (thành ngữ) | 2 candidate cùng đọc, nghĩa gần trùng nhưng primary sense khác chữ — hòa điểm an toàn. |

### 3.2 Khác âm đoạn thật — 5 từ (không căn được, giữ `Chưa khớp nghĩa`)

| Hán tự | Pinyin HSK | Pinyin CVDICT gần nhất | Ghi chú |
|---|---|---|---|
| 嗯 | ǹg | ēn / èn / en | Âm tiết khác hẳn; không có bằng chứng quy tắc. |
| 血 | xiě | xuè | Đọc khẩu ngữ xiě được CVDICT nhắc trong gloss xuè (`khẩu ngữ đọc là [xie3]`) nhưng âm đoạn khác (xie vs xue) — không tự ghép. |
| 标识 | biāoshí | biāo zhì | Khác âm đoạn syllable 2 (shí vs zhì); gloss là biến thể của 标志. |
| 藤蔓 | téngwàn | téng màn | Khác âm đoạn (wàn vs màn); gloss ghi `cũng đọc là [teng2 wan4]`. |
| 泄露 | xièlòu | xiè lù | Khác âm đoạn (lòu vs lù); gloss ghi `cũng đọc là [xie4 lou4]`. |

Cả 3 trường hợp 藤蔓/泄露/血 đều là "khác biệt Pinyin thực sự" giữa HSK 3.0 và CVDICT, thuộc phạm vi rà soát thủ công ở đợt sau — đợt này không sửa, không đoán.

### 3.3 Không có headword trong CVDICT — 12 từ

新媒体 (xīnméitǐ), 新能源 (xīnnéngyuán), 不予 (bù yǔ), 精彩纷呈 (jīngcǎi-fēnchéng), 居于 (jūyú), 口哨儿 (kǒushàor), 来之不易 (láizhī-búyì), 两翼 (liǎngyì), 上半场 (shàngbànchǎng), 下半场 (xiàbànchǎng), 压轴 (yāzhòu), 致力于 (zhìlì yú). Không có dữ liệu — giữ nguyên trạng thái chưa khớp.

## 4. Trường hợp biên đã chấp nhận một cách an toàn

- **儿化 (3 từ):** 一点儿、 一会儿、 一块儿 — CVDICT tách syllable `r` riêng (`yī diǎn r`), HSK viết dính `diǎnr`. Quy tắc căn syllable theo ranh giới CVDICT xử lý đúng; candidate 一点儿/一块儿 gloss là biến thể er hoá nhưng vẫn là nghĩa đúng duy nhất. Đếm trong nhóm `yi` ở bảng trên (85 trường hợp biến điệu 一 gồm cả 3 từ儿化 này). Không có nhóm er hóa riêng vì không có trường hợp er hoá độc lập ngoài biến điệu 一.
- **Slash (2 từ):** 谁 shéi/shuí → candidate shéi `ai`; 熟 shú/shóu → candidate shú `chín; quen thuộc...`. Đúng từ loại HSK (代 / 形).

## 5. Bảo toàn dữ liệu gốc

- Không thay đổi bất kỳ tệp dữ liệu nào trong `data/` (HSK 3.0 CTI và CVDICT giữ nguyên byte).
- Pinyin gốc của HSK không sửa; thuật toán chỉ đọc thêm.
- Nghĩa phụ trong CVDICT không bị xóa; nút TRA TRONG TỪ ĐIỂN vẫn xem toàn bộ.
- Exact match của Đợt 1 (10.723) không đổi; 5 từ P0 đợt 1 (车、国、百、大学、和) vẫn đúng nghĩa chính.

## 6. Giới hạn phạm vi đã tuân thủ

Không sửa AI chat widget, cơ chế prompt AI, Menu 1.3, dữ liệu 593 ngữ pháp, giao diện/màu sắc, các menu khác. Không thay đổi V43.0. Không commit/push.
