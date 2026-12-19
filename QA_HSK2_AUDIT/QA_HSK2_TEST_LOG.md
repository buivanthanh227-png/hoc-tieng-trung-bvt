# QA_HSK2_TEST_LOG — Nhật ký kiểm thử HSK 2

**Ngày:** 2026-12-19
**Người thực hiện:** QA agent (OpenHands), theo yêu cầu kiểm toán độc lập
**Môi trường:** Linux container; Node v24.22.3; Python 3.13; Chromium 156.0.8078.129; Playwright (Python) cài trong môi trường kiểm thử; `fonts-noto-cjk` cài để render chữ Hán.
**Website local:** `http://localhost:12000/` (serve từ repository, đúng commit `main`)
**Website production:** `https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/`

---

## 1. Trình tự kiểm thử

| Thời điểm | Hạng mục | Phương pháp | Kết quả chính | Công cụ |
|---|---|---|---|---|
| 06:20–06:24 | Khảo sát cấu trúc | Đọc `README.md`, `docs/PROJECT_CONTEXT_MENU18.md`, `AGENTS.md`; kiểm tra `data/hsk2-course-lessons.json` | 15 bài, 200 từ, 11 phần/bài | shell, Python |
| 06:24–06:26 | Ánh xạ dữ liệu | So 200 từ với kho `hsk-3.0-cti-2026-12-05.json` | 200/200 khớp ID 301–500; 0 ID trùng | Python |
| 06:26 | Font chữ Hán | Cài `fonts-noto-cjk`, `fc-cache -f` | Chromium headless render được chữ Hán | shell |
| 06:27–06:29 | Chụp ảnh 1920 | Playwright: mở Menu 18 → HSK 2 → Bài 1; chụp từng phần; Bài 2 phần 9 | 12 ảnh; phát hiện pinyin sai + `别1` | Playwright |
| 06:29–06:30 | Responsive | Playwright viewport 1920/1366/768/390; đo `scrollWidth`, bounding box, font-size | Không tràn ngang; nút 30–32px; pinyin 11px | Playwright |
| 06:30 | Trạng thái lỗi/tải | Chặn request, chặn Service Worker, trì hoãn 3 giây | Lỗi có thông báo; loading rỗng ở 300ms | Playwright |
| 06:31–06:33 | Kiểm tra production | Playwright trên GitHub Pages; `curl` JSON | Xác nhận lỗi pinyin + `别1` trên production | Playwright, curl |
| 06:34 | Mở 15 bài | `openLesson(1..15)`, đếm phần/từ/quiz/writing | 15/15 đủ 11 phần; 0 lỗi console | Playwright |
| 06:34–06:35 | Click toàn bộ quiz/nghe/ôn tập | 75 quiz × đúng/sai; 15 listening; 60 recall | 75/75, 15/15, 60/60 click đúng | Playwright |
| 06:35 | Kiểm tra writing | `entryForWord` cho 90 mục | 83 mở được, 7 unresolved | Playwright |
| 06:36–06:39 | Kiểm tra ngữ nghĩa | Script đối chiếu quiz Q4/Q2, độ phủ từ, dấu câu, pinyin | Phát hiện Q4 sai 15/15, Q2 sai 10/15, 43 từ chưa dùng, 135 dấu CJK | Python |
| 06:39–06:40 | Điều hướng Menu 7 | Bấm “Mở Menu 7”, kiểm tra tab/panel, nút quay lại | Hoạt động | Playwright |
| 06:40 | Ôn tập — dấu câu | Nhập đúng có/không có “。” | Không dấu → wrong | Playwright |
| 06:41–06:43 | Tổng hợp | Tạo JSON/CSV/MD; kiểm tra `git status` | 31 lỗi; không sửa mã nguồn/dữ liệu | Python, git |
| 06:44 | Push nhánh QA | `git push -u origin qa/hsk2-full-audit` | Nhánh được tạo trên GitHub | git |
| 06:46 | Main mới | Fetch `main`: `5a86b22` → `f35a261` → `f1b5bff` | HSK 2 data/renderer không đổi; chỉ HSK 1 remediation + test expectations | git |
| 06:47 | Re-audit trên main mới | `reaudit_main.py`: pinyin, recall, Q4/Q2, writing, prev/next, mobile | Toàn bộ phát hiện giữ nguyên; nút “← Bài trước” hoạt động | Playwright |
| 06:48 | Test suite HSK 2 | `node qa-tests/hsk2-course.test.cjs` trên `f1b5bff` | **16/16 PASS**, exit 0 | Node test |
| 06:50 | Rebase + bàn giao | Rebase QA branch lên `f1b5bff`, cập nhật báo cáo | HEAD QA mới; không đổi mã nguồn/dữ liệu | git |
| 06:52 | Production cuối | Playwright trên GitHub Pages, chặn SW để lấy file mới | V43.0; pinyin/recall/Q4/`别1` vẫn lỗi; có “← Bài trước” | Playwright |

---

## 2. Bằng chứng kỹ thuật

### 2.1 Pinyin phát âm sai (HSK2-001)
DOM Bài 1, phần 3:
```
x[2] = 请先读“帮忙”，再把它放进自己的句子里。
x[3] = qǐng xiān dú bāngmáng ， zài bǎ tā fàng jìn zì jǐ de jù zi lǐ 。
x[5] = Tā qǐng wǒmen chī le Běijīng kǎoyā.
```
Renderer: `py(x[5] || x[3])` → hiển thị x[5].

### 2.2 Audio phát âm (HSK2-002)
`data-speak` của 3 mục Bài 1:
```
请先读“帮忙”，再把它放进自己的句子里。
注意“不好意思”的声调和词义，不要只记住字形。
学会“次”以后，试着用它表达一个完整的意思。
```
`data-course-play-text`:
```
请先读“帮忙”，再把它放进自己的句子里。。注意“不好意思”的声调和词义，不要只记住字形。。学会“次”以后，试着用它表达一个完整的意思。
```
Stub `speechSynthesis.speak` ghi nhận đúng các chuỗi trên.

### 2.3 Luyện viết (HSK2-003)
```
TOTAL writing entries: 90
UNRESOLVED: 7
  别1, 等1, 花1, 打1, 点2, 花2, 过去1
entryForWord('别1') === false
entryForWord('打车') === true → modal mở
```

### 2.4 Ôn tập (HSK2-004, HSK2-014)
Nhãn hiển thị:
```
Câu trọng tâm của bài
Câu luyện tập thứ hai
Câu luyện tập thứ ba
Tôi muốn dùng từ vựng của bài để nói về chủ đề này。
```
Kết quả nhập:
```
idx0-exact   = correct
idx0-nopunct = wrong
idx0-spaces  = correct
```
→ Chấm phân biệt dấu câu.

### 2.5 Quiz Q4 (HSK2-007)
Bài 1, D1:
```
小安 (A): 王老师，我们已经到北京了。
王老师 (B): 太好了！谁来接你们？
小安 (A): 您姐姐来接我们，还请我们吃了北京烤鸭。
```
Q4: “Người B trả lời thế nào trong hội thoại chính?”
Đáp án đúng: câu của 小安 (A) — không phải B.

### 2.6 Quiz Q2 (HSK2-008)
Bài 1:
```
answerIndex = 1
options = [她已经到北京了。, 她请我们吃了北京烤鸭。, 我有时不太懂她的意思。]
explanation = “Câu đầu tiên minh họa cấu trúc 了…”
```
→ “Câu đầu tiên” sai; đáp án ở vị trí 2.

### 2.7 Độ phủ từ vựng (HSK2-010)
Script đối chiếu 200 từ với title + grammar + dialogues + listening + reading + recall + pronunciation:
```
TOTAL unused 43 / 200
```
Danh sách đầy đủ trong `QA_HSK2_DATA_AUDIT.md §9`.

### 2.8 Dấu câu tiếng Trung (HSK2-012)
```
dialogue VI CJK punct: 120
recall prompt CJK punct: 15
total: 135
Counter({'。': 94, '？': 40, '！': 1})
```

### 2.9 Pinyin câu (HSK2-005)
```
Bài 10 D1: bié zhāojí → phải zháojí
Bài 10 listening: bié zhāojí → phải zháojí
Bài 10 reading: jiāo juǎn → phải jiāo juàn
Bài 9 reading: měi zhōu dūhuì → phải dōu huì
Bài 7 reading: měi tiānxià wǔ → phải měi tiān xiàwǔ
```

### 2.10 Liên kết nguồn (HSK2-022)
```
curl -L https://bdemy.co/library/new-hsk-course-2-textbook      → HTTP 404
curl -L https://bdemy.co/library/new-hsk-course-2-textbook/read → HTTP 404
DOM HSK 2: 0 link chứa 'bdemy'
```

### 2.11 Responsive
```
1920: scrollWidth=1920, clientWidth=1920, overflow=false
1366: scrollWidth=1366, clientWidth=1366, overflow=false
768:  scrollWidth=768,  clientWidth=768,  overflow=false
390:  scrollWidth=390,  clientWidth=390,  overflow=false
```
Nút 🔊/✍️: 32×30 (1920/1366/768), 30×30 (390).
Font: pinyin 11px, body 12px, chữ Hán 22px.

### 2.12 Trạng thái lỗi/tải
- Chặn request + chặn SW: `#course-lessons` hiển thị “Không tải được dữ liệu HSK 2. Hãy kiểm tra kết nối rồi mở lại cấp độ.” (role=alert). **PASS**.
- Trì hoãn 3 giây: ở 300ms `#course-lessons` text = `""` (không có chỉ báo tải). Sau 4 giây: 15 bài. **Ghi nhận P3**.

### 2.13 Production
```
title = HỌC TIẾNG TRUNG BVT-V43.0
lesson_count = 15
part3_text chứa: 请先读“帮忙”，再把它放进自己的句子里。 / Tā qǐng wǒmen chī le Běijīng kǎoyā.
lesson2_writing = ['啊','别1','车站','打车','但','公交车']
entryForWord('别1') = false
```
→ Các lỗi P1 có trên production.

---

### 2.14 Re-audit trên `main` mới (`f35a261` → `f1b5bff`)
```
version = HỌC TIẾNG TRUNG BVT-V43.0
pron_first = 请先读“帮忙”… / Tā qǐng wǒmen chī le Běijīng kǎoyā.
recall_labels = [Câu trọng tâm của bài, Câu luyện tập thứ hai, Câu luyện tập thứ ba, Tôi muốn dùng từ vựng của bài để nói về chủ đề này。]
q4 = "Người B trả lời thế nào…"; đáp án đúng = câu cuối của 小安 (A)
q2 = đáp án đúng ở vị trí 2
writing_l2 = [啊, 别1, 车站, 打车, 但, 公交车]
entryForWord('别1') = false; modal = không mở
nav = [← Danh sách bài, ← Bài trước (disabled ở bài 1), Bài tiếp theo →]
after_next = 还是打车去北大吧; after_prev = 她请我们吃了北京烤鸭
mobile_btn = 30×30; pinyin = 11px; body = 12px; overflow = 0
```
→ Tất cả phát hiện P1/P2/P3 giữ nguyên trên main mới.

### 2.15 Test suite HSK 2 trên base cuối
```
$ node qa-tests/hsk2-course.test.cjs
✔ 16/16 tests pass
exit = 0
```
Trên base trung gian `f35a261`, 2 test đỏ do kỳ vọng palette C3 và tên cache SW cũ. Commit `f1b5bff` chỉ sửa kỳ vọng test, không sửa mã ứng dụng.

### 2.16 GitHub Actions
- `main` @ `f1b5bff`: **Repository regression tests**, **Menu 18 HSK 1-6 QA**, **Build and deploy Học Tiếng Trung** — tất cả `success` (06:45:58Z).
- `main` @ `f35a261`: 3 workflow trên `failure` (do kỳ vọng palette/cache cũ); đã được `f1b5bff` sửa.
- Nhánh `qa/hsk2-full-audit`: **không có workflow run** (push chỉ thêm tài liệu, không khớp điều kiện trigger). Không có run đỏ trên nhánh QA.

---

## 3. Script kiểm thử (tóm tắt)

Các script chạy trong `/tmp/qa/` (không đưa vào repository):
- `stageA.py` — chụp ảnh 1920 và các phần bài 1/2.
- `stageC.py` — audio, listening, recall, quiz, writing, next/back.
- `stageC2.py` — modal luyện viết với selector đúng.
- `stageD.py` — responsive 4 kích thước, đo overflow/font/tap target.
- `stageE.py`, `stageE2.py` — lỗi/tải, biên bài 15/99.
- `stageF.py` — link nguồn, version, entryForWord.
- `stageG.py` — nội dung TTS phần phát âm/ngữ pháp.
- `stageH.py` — đo mobile: word box, tap target, AI widget.
- `stageI.py` — mở 15 bài, đếm phần/từ/quiz.
- `stageJ.py` — 75 quiz × đúng/sai, 15 listening, 60 recall.
- `stageK.py` — 90 writing entryForWord.
- `stageL.py` — modal luyện viết + quiz trên 390px.
- `stageM.py`, `stageM2.py`, `stageM3.py` — chuẩn hóa đáp án ôn tập.
- `stageN.py`, `stageN2.py`, `stageN3.py` — nhảy phần, Menu 7, quay lại.
- `livecheck.py`, `liveshots.py` — xác minh production.
- `gen_issues.py` — sinh `QA_HSK2_ISSUES.json` và `.csv`.

---

## 4. Những gì chưa xác minh được

| Hạng mục | Lý do | Cách xác minh tiếp |
|---|---|---|
| Chất lượng giọng đọc TTS | Headless không có loa/giọng thật | Nghe trên desktop + iOS/Android thật |
| Nhận diện nét vẽ | Không vẽ tay trong headless | Thử trên tablet/điện thoại thật |
| Hoạt ảnh thứ tự nét | Chỉ chụp ảnh tĩnh | Quay video hoặc quan sát trình duyệt thật |
| Đối chiếu giáo trình gốc | URL Bdemy 404 | Cung cấp bản PDF/giáo trình hoặc URL mới |
| Thứ tự/tiêu đề 15 bài | Không có nguồn gốc | Chuyên gia đối chiếu New HSK Course 2 |
| 43 từ không dùng | Cần danh sách từ gốc | Chuyên gia xác minh phân bổ từ |
| 45/78 cấu trúc ngữ pháp | Cần quyết định sản phẩm | Chủ dự án chốt bộ chuẩn |
| Thiết bị thật | Chỉ emulation | Test trên iPhone/Android/tablet |

---

## 5. Xác nhận không thay đổi ứng dụng

- Base cuối: `f1b5bff26e0a4d9f715e261901847347a6454651` (`origin/main`).
- `git diff --name-only origin/main..HEAD` chỉ trả về các tệp trong `QA_HSK2_AUDIT/`.
- Không có thay đổi trong `index.html`, `menu18-hsk-course.js`, `data/hsk2-course-lessons.json`, `sw.js`, `README.md` hoặc bất kỳ tệp ứng dụng nào.
- Không thay đổi phiên bản V43.0.
- Không push lên `main`; không merge.
- Không sửa HSK 1, HSK 3–9 hoặc bất kỳ dữ liệu nào.

> Ghi chú: các ảnh `browser_screenshot_*.png` ở repo root là ảnh chụp tạm từ công cụ browser, **không** thuộc phạm vi bàn giao và sẽ không được commit.
