# Menu 16 — Remove audio attribution from learner UI

- Date: 2026-12-19
- Repository: `buivanthanh227-png/hoc-tieng-trung-bvt`
- Production: https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/
- Kết luận: **COMPLETE — PRODUCTION VERIFIED**

---

## 1. File đã sửa

| File | Thay đổi |
|---|---|
| `index.html` | Xóa paragraph `.p16-attribution` và CSS chết của paragraph này |
| `qa-tests/menu16-attribution.test.cjs` | Regression test mới |

Không thay đổi `README.md`, `audio/pinyin/ATTRIBUTION.txt`, dữ liệu âm thanh, `AUDIO_BASE`, Service Worker, Menu 1–15, 17 hoặc 18. Không đổi V43.0.

---

## 2. Nội dung UI đã xóa

Đã xóa toàn bộ paragraph cuối Menu 16:

```text
Âm thanh ghi âm: Chen Wang · audio-cmn · CC BY-SA · Mở bảng Pinyin.la để đối chiếu đủ 4 thanh
```

Đã xóa cả hai liên kết:

- `https://github.com/hugolpz/audio-cmn`
- `https://pinyin.la/en-US/pinyin-table/index.html`

Đã xóa các CSS rule chỉ phục vụ `.p16-attribution`. Không còn chuỗi `p16-attribution`, `Chen Wang` hoặc `Pinyin.la` trong `index.html`.

---

## 3. README và ATTRIBUTION vẫn đầy đủ

`README.md` vẫn ghi:

- Nguồn: `https://github.com/hugolpz/audio-cmn`
- Source commit: `f759a0f18f27690742957619e1248ed91e9b3f2c`
- Imported directory: `24k-abr/syllabs`
- Speaker credit: `Chen Wang`
- License: `Creative Commons Attribution-ShareAlike (CC BY-SA)`
- Chi tiết: `audio/pinyin/ATTRIBUTION.txt`

`audio/pinyin/ATTRIBUTION.txt` vẫn giữ đầy đủ source, pinned commit, imported directory, speaker credit và license. Hai file này không nằm trong diff thay đổi.

---

## 4. Audio và Menu 16 vẫn nguyên vẹn

`AUDIO_BASE` vẫn là:

```js
const AUDIO_BASE='https://cdn.jsdelivr.net/gh/hugolpz/audio-cmn@f759a0f18f27690742957619e1248ed91e9b3f2c/64k/syllabs/';
```

Đã xác nhận:

- Bảng Pinyin vẫn render 23 hàng, 393 ô có nút phát.
- 4 nút chọn thanh điệu vẫn hoạt động.
- Chọn thanh 3, ô `ba` hiển thị `bǎ`.
- Audio `cmn-ba3.mp3` trả HTTP **206 Partial Content**.
- Không có console error, page error, failed request hoặc HTTP ≥ 400.
- Không có tràn ngang.

---

## 5. Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| `node --test qa-tests/*.test.cjs` | **399 pass / 0 fail / 0 skip** |
| `python3 -m unittest scripts/test_build_pinyin.py` | **12/12 OK** |
| `python3 scripts/validate_hsk7_9_lessons.py` | **PASS**; 2 warning cũ lesson 31 |
| HTML parser | PASS |
| `git diff --check` | PASS |
| PR #143 CI | 7/7 checks success |

Regression test mới kiểm tra:

- Không còn `p16-attribution`, `Chen Wang`, `Pinyin.la` trong `index.html`.
- `AUDIO_BASE`, chart, tone controls và playback functions vẫn tồn tại.
- README và `ATTRIBUTION.txt` vẫn giữ source, commit, directory, speaker, license và detail path.

---

## 6. Git, PR và deployment

| Hạng mục | Giá trị |
|---|---|
| Branch | `fix/menu16-remove-audio-attribution` |
| Commit | `73eb3efcf452cb241e3fb4c9066ed3a884392001` |
| PR | [#143](https://github.com/buivanthanh227-png/hoc-tieng-trung-bvt/pull/143) — `MERGED` |
| Merge commit | `56a00ecbc7ac27e3d61c819bd7a275a174f15a2d` |
| Main sau merge | `56a00ecbc7ac27e3d61c819bd7a275a174f15a2d` |
| Deployment ID | `8688482529` |
| Deployment commit | `56a00ecbc7ac27e3d61c819bd7a275a174f15a2d` |
| Deployment status | `success` |
| Deployment workflow | `50498051552` |
| Production build SHA | `56a00ecbc7ac27e3d61c819bd7a275a174f15a2d` |
| Production version | `V43.0` |

`build-info.json` production:

```json
{"git_sha":"56a00ecbc7ac27e3d61c819bd7a275a174f15a2d","version":"V43.0"}
```

---

## 7. Production — 3 viewport

Playwright production, Chromium headless, thời điểm `2026-12-19T14:20:51.577Z`.

| Viewport | Attribution | Bảng Pinyin | Nút thanh điệu | Ô phát | Audio | Lỗi | Tràn ngang |
|---|---|---:|---:|---:|---|---|---|
| 390×844 | 0 | 23 hàng | 4 | 393 | `cmn-ba3.mp3` — 206 | 0 | 0 |
| 768×1024 | 0 | 23 hàng | 4 | 393 | `cmn-ba3.mp3` — 206 | 0 | 0 |
| 1366×768 | 0 | 23 hàng | 4 | 393 | `cmn-ba3.mp3` — 206 | 0 | 0 |

Không có `Chen Wang` hoặc `Pinyin.la` trong nội dung panel Menu 16.

---

## 8. Bằng chứng

Thư mục `QA-REPORTS/evidence-menu16-attribution-removal/` đã được dọn khỏi repository ngày 2027-01-02. Danh sách ảnh đã chụp:

- `mobile-390x844-menu16.png`
- `tablet-768x1024-menu16.png`
- `desktop-1366x768-menu16.png`
- `local-1366x768-menu16.png`
- `production-acceptance.json`
- `local-menu16.json`
- `menu16-node.log`, `menu16-py.log`, `menu16-validator.log`

---

## 9. Kết luận

**COMPLETE — PRODUCTION VERIFIED.**

- Dòng ghi chú đã biến mất khỏi Menu 16.
- Audio và các chức năng Menu 16 vẫn hoạt động.
- README và `ATTRIBUTION.txt` vẫn giữ đầy đủ nguồn, tác giả và giấy phép.
- PR #143 đã merge; deployment `8688482529` thành công.
- Production chạy đúng merge SHA `56a00ecbc7ac27e3d61c819bd7a275a174f15a2d`.
- Phiên bản vẫn là **V43.0**.
