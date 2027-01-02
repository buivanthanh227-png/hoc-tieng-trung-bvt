# QA HSK 2 – Nhật ký kiểm thử đợt khắc phục

- Ngày: 2026-12-19
- Nhánh: `fix/hsk2-audit-remediation`
- Commit triển khai: `c1a55afde9555f76b91a52610f66355c283e931f`
- Môi trường: Linux container, Node.js test runner, Chromium headless (Playwright), Python 3.

## 1. Kiểm tra cú pháp

```bash
node --check menu18-hsk-course.js
node --check bvt-ai-chat-widget.js
node --check sw.js
git diff --check
```

Kết quả: tất cả PASS, không có lỗi cú pháp hoặc whitespace.

## 2. Toàn bộ test QA

```bash
for f in qa-tests/*.test.cjs; do node "$f" || exit 1; done
```

Kết quả tổng hợp:

| Bộ test | Exit | Pass | Fail |
|---|---:|---:|---:|
| ai-chat-ask-api | 0 | 10 | 0 |
| ai-chat-launcher-position | 0 | 5 | 0 |
| ai-chat-limits | 0 | 13 | 0 |
| ai-chatbot-behavior | 0 | 18 | 0 |
| ai-chatbot | 0 | 9 | 0 |
| android-chrome-speech | 0 | 6 | 0 |
| banner-slogans | 0 | 2 | 0 |
| claude-report-regression | 0 | 13 | 0 |
| hsk-dictionary | 0 | 19 | 0 |
| hsk-grammar-ai-prompt | 0 | 4 | 0 |
| hsk-grammar-browser | 0 | 8 | 0 |
| hsk1-6-remediation | 0 | 13 | 0 |
| hsk1-practice-six-words | 0 | 1 | 0 |
| hsk2-course | 0 | 17 | 0 |
| hsk3-6-course | 0 | 9 | 0 |
| menu1-menu3-ui-regression | 0 | 11 | 0 |
| menu1-p0-practice-pool | 0 | 4 | 0 |
| menu1-radical-analysis | 0 | 9 | 0 |
| menu16-fullscreen | 0 | 7 | 0 |
| menu18-course | 0 | 25 | 0 |
| menu18-group-theme | 0 | 7 | 0 |
| menu18-hsk79-course | 0 | 13 | 0 |
| menu3-composition-meaning | 0 | 12 | 0 |
| menu3-meaning-and-modal | 0 | 4 | 0 |
| menu3-pinyin-hotfix | 0 | 4 | 0 |
| menu3-runtime-quality | 0 | 10 | 0 |
| menu3-source-matching | 0 | 10 | 0 |
| menu3-speech-isolation | 0 | 5 | 0 |
| menu3-unified-render | 0 | 6 | 0 |
| menu6-sentence-answer | 0 | 2 | 0 |
| mobile-input-accessibility | 0 | 1 | 0 |
| radical-art-audit | 0 | 2 | 0 |
| radical-study-navigation | 0 | 5 | 0 |
| release-packaging | 0 | 4 | 0 |
| sw | 0 | 10 | 0 |
| **Tổng** | **0** | **298** | **0** |

## 3. Kiểm tra dữ liệu HSK 2

Các kiểm tra chạy bằng Python trên `data/hsk2-course-lessons.json`:

- 15 bài, 200 từ ID 301–500.
- 45 cấu trúc ngữ pháp; 45 tiêu đề duy nhất.
- 45 hội thoại / 165 lượt lời.
- 15 bài đọc, 15 bài nghe, 75 quiz, 225 phương án quiz, 60 mục ôn tập, 45 mục phát âm, 90 mục luyện viết.
- 0 từ không xuất hiện trong văn bản tiếng Trung.
- 0 mục luyện viết còn chữ số.
- 0 dấu câu Trung trong 135 trường tiếng Việt đích (hội thoại mở rộng + nhãn ôn tập mục 4).
- 0 pinyin hội thoại bắt đầu chữ thường.
- 0 chuỗi `shuí`, `zhāojí`, `jiāo juǎn`, `měi zhōu dūhuì`, `měi tiānxià wǔ`.
- 0 từ trùng ID.
- Đáp án nghe: A=5, B=5, C=5.
- 45/45 mục phát âm có `x[5] == x[3]`.
- 45/45 cấu trúc ngữ pháp có `sourceLevel=2` và `sourceIds` (30 mục có ID trực tiếp, 15 mục có `sourceNote`).

## 4. Kiểm tra trình duyệt (Playwright)

Server: `python3 -m http.server 12000` tại thư mục dự án.

### Desktop 1366×900

| Hạng mục | Kết quả |
|---|---|
| Tiêu đề | `HỌC TIẾNG TRUNG BVT-V43.0` |
| Mở 15 bài | 15/15 |
| Pinyin phát âm Bài 1 | khớp câu “请先读‘帮忙’…” |
| `data-speak` Bài 1 | `帮忙` |
| Nhãn ôn tập Bài 1 | 3 nghĩa tiếng Việt + câu cuối hội thoại thật |
| Gõ ôn tập thiếu `。` | `correct` |
| Quiz Q4 | “Câu cuối trong hội thoại chính là gì?” |
| Luyện viết Bài 2 | `啊, 别, 车站, 打车, 但, 公交车`; modal `别` mở |
| Tìm kiếm `西安` | 1 kết quả: Bài 3 |
| Tìm kiếm `7` | 1 kết quả: Bài 7 |
| Xóa từ khóa | 15 kết quả |
| HSK 1 audio | `你好！` (không đổi) |
| Launcher AI desktop khi mở bài | `display:block` (giữ nguyên) |
| Lỗi console | 0 |

### Mobile 390×844

| Hạng mục | Kết quả |
|---|---|
| Nút từ vựng | 44×44px |
| Pinyin | 13px |
| Body | 13px |
| Tràn ngang | 0px |
| “不好意思” | 100×32px, một dòng |
| Launcher AI mobile khi mở bài | `display:none`, host class `hsk2-lesson-open` |
| Launcher AI mobile khi về danh sách | `display:block`, host class rỗng |

## 5. Ảnh bằng chứng

Thư mục `QA_HSK2_AUDIT/QA_HSK2_REMEDIATION_SCREENSHOTS/` đã được dọn khỏi repository ngày 2027-01-02. Danh sách ảnh:

1. `01-hsk2-lesson-list-source-note-search.png`
2. `02-hsk2-search-filter-xian.png`
3. `03-hsk2-l1-pronunciation-pinyin-audio.png`
4. `04-hsk2-l1-recall-vietnamese.png`
5. `05-hsk2-l2-writing-clean-ids.png`
6. `06-hsk2-l2-writing-modal-open.png`
7. `07-hsk1-pronunciation-unchanged.png`
8. `08-hsk2-mobile-390-word-list-44px.png`
9. `09-hsk2-mobile-390-ai-launcher-hidden.png`

## 6. Giới hạn chưa xác minh

- Chất lượng âm thanh phát ra loa thật: chưa kiểm tra trong môi trường headless; đã xác minh `data-speak` đúng từ mục tiêu và nút audio hoạt động ở mức DOM.
- Nhận diện nét vẽ tay trên thiết bị cảm ứng thật: chưa kiểm tra; đã xác minh modal luyện viết mở đúng.
- Nguồn Bdemy: HTTP 404 tại thời điểm kiểm tra; không thể xác minh nội dung nguồn ngoài.
