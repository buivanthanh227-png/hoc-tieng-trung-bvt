# QA_HSK2_DATA_AUDIT — Kiểm toán dữ liệu HSK 2

**Nguồn chính:** `data/hsk2-course-lessons.json`
**Phiên bản dữ liệu:** `HSK2-15-lesson-content-v1`, `level = 2`, `totalVocabulary = 200`
**Nguồn từ vựng:** `data/hsk-3.0-cti-2026-12-05.json` (IDs 301–500)
**Ngày kiểm tra:** 2026-12-19
**Base cuối:** `f1b5bff26e0a4d9f715e261901847347a6454651`
**Ghi chú:** `data/hsk2-course-lessons.json` không thay đổi giữa `5a86b22`, `f35a261` và `f1b5bff`; mọi số liệu dưới đây đúng trên base cuối.
**Nguyên tắc:** chỉ đọc và ghi nhận; không sửa dữ liệu.

---

## 1. Thống kê bản ghi

| Trường | Số lượng | Ghi chú |
|---|---:|---|
| `lessons` | 15 | `n = 1..15`, không thiếu, không lặp |
| `words` | 200 | 200 ID duy nhất; 198 headword duy nhất |
| `grammar` | 45 | 3/bài; 43 tiêu đề duy nhất |
| `dialogues` | 45 | 3/bài; 165 lượt lời |
| `pronunciation` | 45 | 3/bài |
| `listening` | 15 | 1/bài |
| `reading` | 15 | 1/bài |
| `recall` | 60 | 4/bài |
| `quiz` | 75 | 5/bài |
| `writing` | 90 | 6/bài |

### 1.1 Phân bố từ vựng theo bài
| Bài | Số từ | Bài | Số từ | Bài | Số từ |
|---|---:|---|---:|---|---:|
| 1 | 13 | 6 | 12 | 11 | 13 |
| 2 | 16 | 7 | 15 | 12 | 12 |
| 3 | 13 | 8 | 15 | 13 | 12 |
| 4 | 13 | 9 | 13 | 14 | 12 |
| 5 | 16 | 10 | 13 | 15 | 12 |

Tổng = 200.

### 1.2 Ánh xạ với kho HSK 3.0
- 200/200 từ khớp đúng ID 301–500.
- Không có ID trùng, không có ID ngoài khoảng.
- Không có chữ phồn thể.
- 2 headword lặp (khác ID): `过` (347, 351), `花` (357, 358). Đây là các mục từ khác nghĩa trong danh sách HSK chính thức, **không phải lỗi trùng ID**, nhưng gloss bị gộp (xem §4).

---

## 2. Trùng lặp và thiếu

### 2.1 ID / headword
- **ID trùng:** 0.
- **Headword trùng:** 2 cặp (`过`, `花`) — hợp lệ về ID, không hợp lệ về gloss.
- **Trùng với HSK 1:** 1 headword `点` (HSK1 ID 33, HSK2 ID 336) — trùng hợp lệ do tích lũy.

### 2.2 Tiêu đề ngữ pháp trùng
| Tiêu đề | Bài |
|---|---|
| `……以后 + hành động` | 3, 13 |
| `在 + địa điểm + động từ` | 5, 14 |

4 mục / 2 cặp. Nội dung ví dụ khác nhau nhưng tiêu đề không phân biệt.

### 2.3 Câu trùng trong cùng bài
- Bài 7: `你最喜欢什么运动？` xuất hiện 2 lần (D1 và D2).
- Bài 7: D1 và D2 có độ tương đồng **0,83** (SequenceMatcher trên chuỗi chữ Hán nối).

### 2.4 Bài đọc trùng
- 0 bài đọc trùng hoàn toàn giữa 15 bài.

### 2.5 Trường rỗng
Các trường rỗng là **có chủ đích** (không cần pinyin cho tiếng Việt):
- `quiz[][][]` optionsPinyin: 180
- `dialogues[].lines[][5]` (pinyin VI): 165
- `pronunciation[][6]`, `[7]`: 90
- `grammar[].notePinyin`: 45
- `listening.optionsPinyin[]`: 45
- `quiz[][5]`: 30
- `goalsPinyin[]`: 30
- `listening.questionPinyin`, `whyPinyin`: 30

**Không phát hiện trường bắt buộc bị rỗng** (word ID/Hán/pinyin/nghĩa; grammar title/zh/py/vi; dialogue speaker/zh/py/vi; quiz question/options/answer/explanation).

---

## 3. Lỗi chữ Hán

- Không phát hiện chữ sai, chữ phồn thể, ký tự lạ, khoảng trắng bất thường trong 200 từ.
- Không phát hiện dấu câu lỗi, ngoặc không cân bằng, hai dấu câu liên tiếp trong 360 câu tiếng Trung.
- Không phát hiện câu bị cắt hoặc hai câu ghép nhầm.

**Kết luận:** phần chữ Hán đạt.

---

## 4. Lỗi nghĩa tiếng Việt

### 4.1 Gộp nghĩa từ đồng hình (P1 — HSK2-006)
| ID | Bài | Từ | Từ loại (kho) | Gloss hiện tại | Vấn đề |
|---:|---:|---|---|---|---|
| 351 | 4 | 过 | 助 | `đi qua; từng` | “đi qua” là nghĩa động từ, không phải trợ từ |
| 347 | 8 | 过 | 动 | `đi qua; từng` | “từng” là nghĩa trợ từ, không phải động từ |
| 357 | 8 | 花 | 动 | `tiêu (tiền); hoa` | “hoa” là danh từ |
| 358 | 8 | 花 | 名 | `tiêu (tiền); hoa` | “tiêu tiền” là động từ |

Đề xuất: gloss theo từ loại/ngữ cảnh; đối chiếu cột `cixing` trong kho HSK 3.0.

### 4.2 Lỗi dịch quan hệ (P2 — HSK2-013)
Bài 1, bài đọc:
- Gốc: `王老师的姐姐来车站接我们。`
- Hiện tại: “Cô của cô Vương đến nhà ga đón chúng tôi. Cô ấy giúp…”
- Đúng: “Chị gái của cô Vương đến nhà ga đón chúng tôi. Chị ấy giúp…”

### 4.3 Câu hỏi dịch thành câu kể (P3 — HSK2-027)
Bài 4, ngữ pháp 3:
- Gốc: `绿色比黑色更漂亮吗？`
- Hiện tại: “màu xanh còn đẹp hơn màu đen”
- Đúng: “Màu xanh có đẹp hơn màu đen không?”

### 4.4 Dấu câu tiếng Trung trong bản dịch Việt (P2 — HSK2-012)
- 120 dấu trong bản dịch hội thoại mở rộng (8 dấu/bài × 15).
- 15 dấu trong nhãn `recall[3][0]`.
- Tổng **135**: `。` 94, `？` 40, `！` 1.
- Ví dụ: “Các bạn đến Bắc Kinh rồi thì định đi đâu trước？”.

### 4.5 Gloss cần chuyên gia xác minh (không kết luận sai)
Các gloss sau là paraphrase chấp nhận được nhưng khác CVDICT; cần thống nhất tiêu chí:
- 过来 `lại đây` (CVDICT: đến)
- 网上 `trên mạng` (CVDICT: trực tuyến)
- 完 `xong; hết`
- 饭馆 `quán ăn` (CVDICT: nhà hàng)
- 男孩儿/女孩儿/小孩儿 `bé trai/bé gái/trẻ nhỏ` (CVDICT: biến thể erhua)
- 本子 `vở; sổ`
- 开学 `khai giảng`
- 那样 `như vậy`

Không coi là lỗi; chỉ ghi nhận để thống nhất.

---

## 5. Lỗi pinyin

### 5.1 Pinyin từ vựng
- 200/200 khớp kho HSK 3.0.
- So với pypinyin có 24 khác biệt; tất cả là **thanh nhẹ, erhua, sandhi hoặc cách đọc đúng ngữ cảnh**, không phải lỗi:
  - Thanh nhẹ: 不好意思 `bù hǎoyìsi`, 还是 `háishi`, 奶奶 `nǎinai`, 爷爷 `yéye`, 舒服 `shūfu`, 妻子 `qīzi`, 右边 `yòubian`, 丈夫 `zhàngfu`, 左边 `zuǒbian`, 路上 `lùshang`, 事情 `shìqing`, 小时候 `xiǎoshíhou`, 告诉 `gàosu`, 眼睛 `yǎnjing`, 网上 `wǎngshang`.
  - Ngữ cảnh: 长 `cháng`, 地 `de`, 得 `de`, 教 `jiāo`, 过 `guo`.
  - Erhua: 男孩儿 `nánháir`, 女孩儿 `nǚháir`, 小孩儿 `xiǎoháir`, 一会儿 `yíhuìr`.
  - Sandhi: 不错 `búcuò`.

**Kết luận:** pinyin từ vựng đạt.

### 5.2 Lỗi pinyin câu (P1 — HSK2-005)
| Bài | Vị trí | Hiện tại | Đúng | Ghi chú |
|---:|---|---|---|---|
| 10 | Hội thoại chính D1, câu 3 | `bié zhāojí` | `bié zháojí` | 着急 zháojí |
| 10 | Listening | `bié zhāojí` | `bié zháojí` | 着急 zháojí |
| 10 | Reading | `jiāo juǎn` | `jiāo juàn` | 交卷 jiāo juàn |
| 9 | Reading | `měi zhōu dūhuì` | `měi zhōu dōu huì` | 都会 = đều sẽ |
| 7 | Reading | `měi tiānxià wǔ` | `měi tiān xiàwǔ` | 每天下午 |

### 5.3 Pinyin phần phát âm (P1 — HSK2-001)
- 45/45 mục có `x[5]` không khớp `x[2]`.
- Renderer dùng `py(x[5] || x[3])`, nên pinyin đúng `x[3]` bị che.
- Ví dụ Bài 1:
  - `x[2] = 请先读“帮忙”，再把它放进自己的句子里。`
  - `x[3] = qǐng xiān dú bāngmáng ， zài bǎ tā fàng jìn zì jǐ de jù zi lǐ 。`
  - `x[5] = Tā qǐng wǒmen chī le Běijīng kǎoyā.` ← pinyin của câu khác.

### 5.4 Không nhất quán trình bày (P3 — HSK2-019/020)
- D1 viết hoa/ghép từ; D2/D3 viết thường/tách: `běi jīng`, `xī ān`, `tiān ān mén`, `běi dà`.
- `shéi/shuí` cùng câu ở Bài 14.
- `yídào` thay vì `yī dào` (Bài 10).
- `yǒushí hòu` thay vì `yǒushíhou` (Bài 7).

---

## 6. Lỗi câu ví dụ

### 6.1 Câu hướng dẫn thay vì câu ví dụ (P1 — HSK2-001/002)
- 45/45 mục phát âm dùng câu meta: `请先读“X”…`, `注意“X”…`, `学会“X”…`.
- Không có câu ví dụ thật sử dụng từ mục tiêu trong ngữ cảnh.
- Nút 🔊 đọc chính câu meta này.

### 6.2 Ôn tập thiếu nghĩa tiếng Việt (P1 — HSK2-004)
- 60/60 mục `recall` chỉ có nhãn chung hoặc câu meta, không có nghĩa tiếng Việt của câu cần viết.
- Renderer không hiển thị `x[2]` (pinyin), đúng như hướng dẫn “không có Pinyin gợi ý”, nhưng cũng không hiển thị nghĩa Việt.

### 6.3 Quiz Q4 hỏi sai người nói (P2 — HSK2-007)
- 15/15 bài: câu hỏi “Người B trả lời thế nào”, nhưng đáp án đúng là câu cuối do A (hoặc C ở Bài 4) nói.

### 6.4 Quiz Q2 giải thích sai vị trí (P2 — HSK2-008)
- 10/15 bài: đáp án đúng ở index 1 hoặc 2 nhưng giải thích nói “Câu đầu tiên”.

### 6.5 Bài nghe (P3 — HSK2-023)
- `listening.zh` trùng `dialogues[0].zh`.
- Đáp án đúng luôn là câu cuối của D1.
- Phương án nhiễu là câu cố định, không bám nội dung.

---

## 7. Lỗi ngữ pháp

### 7.1 Trùng tiêu đề (P3 — HSK2-017)
- 2 cặp như §2.2.

### 7.2 Không liên kết với Menu 1.3 (P3 — HSK2-024, cần xác minh)
- Menu 1.3 có **78** bản ghi HSK 2 (`data/menu1-grammar-593-vi.json`).
- Khóa HSK 2 có **45** cấu trúc, tất cả `id = None`.
- Chỉ 12/45 khớp lỏng với bank; 33/45 không khớp chuỗi.
- Cần quyết định sản phẩm: bổ sung `id`/`sourceLevel` hay ghi rõ đây là bộ chọn 45 điểm.

### 7.3 Chất lượng nội dung
- Công thức, giải thích và ví dụ nhìn chung chính xác.
- 1 lỗi dịch câu hỏi (HSK2-027).
- 1 tiêu đề dùng “多 + tính từ” nhưng ví dụ `多没意思` là cụm vị ngữ — chấp nhận được, không coi là lỗi.

---

## 8. Luyện viết

### 8.1 Hậu tố số (P1 — HSK2-003)
7/90 mục:

| Bài | Giá trị hiện tại | Giá trị đúng |
|---:|---|---|
| 2 | `别1` / `Bié1` | `别` / `bié` |
| 5 | `等1` / `Děng1` | `等` / `děng` |
| 6 | `花1` / `Huā1` | `花` / `huā` |
| 7 | `打1` / `Dǎ1` | `打` / `dǎ` |
| 8 | `点2` / `Diǎn2` | `点` / `diǎn` |
| 8 | `花2` / `Huā2` | `花` / `huā` |
| 15 | `过去1` / `Guòqù1` | `过去` / `guòqù` |

Hệ quả: `entryForWord('别1')` trả `null`; `__BVTMenu18OpenWriting` không mở modal.

### 8.2 Không nhất quán pinyin (P3 — HSK2-026)
- Bài 4: `writingPinyin` của `过` là `Guò`, nhưng `words` cùng bài là `guo` (trợ từ).

### 8.3 Từ luyện viết
- 90/90 base word đều nằm trong `words[]` của bài. Không có từ ngoài bài.

---

## 9. Độ phủ từ vựng

**43/200 từ (21,5%) không xuất hiện** trong title + grammar + dialogues + listening + reading + recall + pronunciation.

| Bài | Số từ không dùng | Danh sách |
|---:|---:|---|
| 1 | 4/13 | 红茶, 就, 旅游, 让 |
| 2 | 6/16 | 但, 过来, 间, 名, 外国, 万 |
| 3 | 2/13 | 手, 送 |
| 4 | 1/13 | 进去 |
| 5 | 6/16 | 酒店, 上来, 下来, 下面, 下去, 走 |
| 6 | 5/12 | 地, 肉, 舒服, 忘, 鱼 |
| 7 | 1/15 | 往 |
| 8 | 2/15 | 花, 丈夫 |
| 9 | 2/13 | 那么, 这样 |
| 10 | 3/13 | 开学, 门, 笑 |
| 11 | 1/13 | 路上 |
| 12 | 2/12 | 事情, 正 |
| 13 | 3/12 | 可能, 那样, 上面 |
| 14 | 3/12 | 女孩儿, 起来, 眼睛 |
| 15 | 2/12 | 高中, 鸟 |

Đây là lỗi P2 (HSK2-010) vì README tuyên bố từ vựng–ngữ pháp–hội thoại–bài đọc liên kết chặt; thực tế 21,5% từ không được dùng. Cần chuyên gia xác minh danh sách từ của giáo trình gốc trước khi phân bổ lại.

---

## 10. Phát âm — placeholder

4/45 mục có `x[1] = "Từ trọng tâm: xem nghĩa trong phần từ vựng. ..."`:
- Bài 2: 别
- Bài 5: 等
- Bài 7: 打
- Bài 8: 花

Đề xuất: điền nghĩa thật từ `words[]`.

---

## 11. So sánh HSK 1 (chỉ đọc, không sửa)

| Hạng mục | HSK 1 | HSK 2 | Kết luận |
|---|---|---|---|
| `pronunciation` x[5] | Thường đúng pinyin câu ví dụ (6/45 khác x[3]) | Sai 45/45 | HSK 2 lỗi sinh dữ liệu |
| `writing` | Không có hậu tố số | 7/90 có hậu tố số | HSK 2 lỗi sinh dữ liệu |
| `recall` | Có trường nghĩa? | Chỉ nhãn chung | Cần kiểm tra HSK 1 riêng |
| Renderer | Cùng `renderOtherLesson` | Cùng | Nhất quán về UI |

**Không sửa dữ liệu HSK 1 trong đợt này.**

---

## 12. Các trường hợp cần chuyên gia xác minh

1. **Thứ tự/tiêu đề 15 bài** so với giáo trình New HSK Course 2 gốc — URL nguồn 404, không đối chiếu được.
2. **43 từ không xuất hiện trong bài** — có thể do phân bổ từ theo danh sách HSK chính thức thay vì theo bài; cần xác minh giáo trình.
3. **45 cấu trúc ngữ pháp** so với 78 cấu trúc HSK 2 trong Menu 1.3 — cần quyết định bộ nào là chuẩn.
4. **Gloss paraphrase** khác CVDICT — cần thống nhất tiêu chí (ngắn gọn cho người học vs. đầy đủ theo từ điển).
5. **Chất lượng giọng đọc TTS** trên thiết bị thật — không thể đánh giá trong môi trường headless.

---

## 13. Kết luận dữ liệu

- **Đạt:** cấu trúc, ánh xạ ID, chữ Hán, pinyin từ vựng, độ đầy đủ trường bắt buộc.
- **Chưa đạt:** pinyin câu (05 lỗi + 45 mục phát âm), nghĩa đồng hình, độ phủ từ vựng, ôn tập, quiz Q4/Q2, luyện viết 7 mục, dấu câu Việt.
- **Cần xác minh:** thứ tự/tiêu đề giáo trình, 43 từ, 45/78 ngữ pháp, gloss paraphrase, TTS thật.
