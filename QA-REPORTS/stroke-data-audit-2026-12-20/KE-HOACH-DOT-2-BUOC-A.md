# ĐỢT 2 — BƯỚC A: PHƯƠNG ÁN KHẮC PHỤC PHỤ THUỘC CDN CHO DỮ LIỆU LUYỆN VIẾT

**Trạng thái:** Chỉ phân tích — **chưa sửa code, chưa thêm dữ liệu, chưa đổi phiên bản**
**Ngày:** 2026-12-20
**Commit phân tích:** `6ac353a992dafe5ae7cd76aa5f99df92fa4f2185` (`main`)
**Bản phát hành:** V43.0 (giữ nguyên)
**Căn cứ:** Báo cáo Đợt 1 (`BAO-CAO-KIEM-TOAN-MAU-NET-VIET.md`) — 3.088/3.088 chữ Hán HSK có dữ liệu nét hợp lệ, 0 chữ thiếu.

---

## 1. Tóm tắt điều hành

| Nội dung | Kết luận |
|---|---|
| Vấn đề | Dữ liệu nét và thư viện HanziWriter đều tải từ jsDelivr lúc chạy; repo không có bản sao |
| Phương án đề xuất | Tự lưu trữ 3.088 tệp JSON (đúng byte) + tự lưu trữ `hanzi-writer@3.5.0` + loader ưu tiên nội bộ, CDN chỉ là dự phòng |
| Vị trí dữ liệu | `data/stroke-data/v2.0.1/{MÃ_UNICODE}.json` (ví dụ `4F60.json`) |
| Dung lượng tăng | **+8,68 MB** dữ liệu nét; **+0,24 MB** checksum; **+36 KB** thư viện; tổng khoảng **+9,0 MB** (git nén ~+3,4 MB) |
| Phạm vi phủ | 100% chữ Hán của Menu 1.2 (3.088/3.088); chữ ngoài HSK trong Menu 1.1/Menu 12 vẫn dùng CDN dự phòng |
| Thay đổi thuật toán nét | **Không** — tệp dữ liệu sao chép nguyên byte; thư viện 3.5.0 trùng byte với CDN |
| Số tệp dự kiến thay đổi | 12 nhóm tệp mới (3.099 tệp, trong đó 3.088 JSON) + 15 tệp sửa (chi tiết mục 8) |
| Điều kiện tiên quyết | Phải tự lưu trữ cả `hanzi-writer.min.js`; nếu chỉ nội bộ hóa dữ liệu mà thư viện vẫn ở CDN thì kịch bản "CDN bị chặn" vẫn hỏng hoàn toàn |
| Kết quả kiểm thử hiện tại | 458/458 test pass (`node --test qa-tests/*.test.cjs`), `git diff --check` sạch |

**Khuyến nghị:** phê duyệt phương án A (mục 4.1) và tự lưu trữ thư viện. Không mở rộng sang toàn bộ 9.575 chữ ở Đợt 2 (xem 4.4).

---

## 2. Kiến trúc hiện tại

### 2.1. Luồng hiển thị mẫu nét

```
Menu 1.2 (Từ vựng HSK)
  └─ nút "TRA TRONG TỪ ĐIỂN"
       └─ Menu 1.1: mục từ
            └─ nút "✍️ Luyện viết"  → openStrokeModal(row)
                 ├─ #stroke-model      : HanziWriter.create(...)  (mẫu nét, SVG)
                 ├─ #stroke-quiz       : HanziWriter.quiz(...)   (luyện viết)
                 └─ #stroke-char-picker: đổi chữ trong từ
```

Các điểm gọi HanziWriter trong `index.html`:

| Dòng | Vị trí | Renderer |
|---:|---|---|
| 3420 | `<script src="https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js">` | — |
| 4181 | `loadStrokeCharacter()` — mẫu nét hộp thoại luyện viết | SVG |
| 4184 | `#stroke-start-quiz` — bài chấm điểm | SVG |
| 5029 | Menu 7 — mẫu nét luyện viết | SVG |
| 5057 | Menu 7 — bài chấm điểm | SVG |
| 8543 | Menu 12 — hoạt ảnh bộ thủ | Canvas |

Cả 5 điểm gọi đều không truyền `charDataLoader`, nên HanziWriter dùng loader mặc định.

### 2.2. Cơ chế tải dữ liệu của HanziWriter 3.5.0 (đã kiểm tra mã nguồn)

Trích từ `dist/hanzi-writer.js` (bản npm 3.5.0, trùng byte với CDN):

```js
const VERSION = '2.0';
const getCharDataUrl = char =>
  `https://cdn.jsdelivr.net/npm/hanzi-writer-data@${VERSION}/${char}.json`;

const defaultCharDataLoader = (char, onLoad, onError) => {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', getCharDataUrl(char), true);
  xhr.onerror = event => onError(xhr, event);
  xhr.onreadystatechange = () => {
    if (xhr.readyState !== 4) return;
    if (xhr.status === 200) onLoad(JSON.parse(xhr.responseText)); // không bọc try/catch
    else if (xhr.status !== 0 && onError) onError(xhr);
  };
  xhr.send(null);
};
```

Và trong `LoadingManager._debouncedLoad`:

```js
const returnedData = this._options.charDataLoader(char, wrappedResolve, wrappedReject);
if (returnedData) {
  if ('then' in returnedData) returnedData.then(wrappedResolve).catch(wrappedReject);
  else wrappedResolve(returnedData);
}
```

Kết luận tương thích:

| Điểm | Kết quả |
|---|---|
| Tên tùy chọn | `charDataLoader` |
| Chữ ký | `(char, onLoad, onError)` |
| Hỗ trợ Promise | **Có** — loader có thể trả Promise |
| Hỗ trợ dữ liệu đồng bộ | Có — trả object trực tiếp |
| Có cache dữ liệu giữa các writer | **Không** — mỗi `create()` gọi loader lại; cần cache phía ứng dụng |
| Lỗi JSON | Loader mặc định `JSON.parse` không bắt lỗi; loader mới phải tự bắt |
| `onLoadCharDataError` | Được gọi với `reason` do loader truyền vào |
| Phiên bản CDN hiện tại | `hanzi-writer@3.5` → **3.5.0** (`x-jsd-version: 3.5.0`); npm chỉ có 3.5.0 trong nhánh 3.5 |
| Byte CDN vs npm | SHA-256 trùng nhau: `70a64d0cce455897e7fe41ef3007d0a58ea542ae8d2ce7a27ca49d1f6b1f770c` (36.462 byte) |

Ngoài ra còn có API tĩnh `HanziWriter.loadCharacterData(character, options)` nhận cùng `charDataLoader`, nhưng ứng dụng hiện không dùng. Cách tích hợp phù hợp nhất là truyền `charDataLoader` vào từng `HanziWriter.create(...)` (5 điểm gọi), không đổi luồng nghiệp vụ.

Đã kiểm chứng bằng prototype ngoài repository (jsdom 31.3.0 + HanziWriter 3.5.0): loader trả `Promise.resolve(data)` vẽ được SVG với 42 path cho chữ `你`; loader trả `Promise.reject({code:'network_error'})` thì `onLoadCharDataError` nhận đúng object lỗi. Không có tệp nào trong repository bị sửa.

### 2.3. Dữ liệu nét hiện tại

| Thành phần | Giá trị |
|---|---|
| Gói | `hanzi-writer-data@2.0.1` |
| Tarball npm | SHA-512 `sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==` (đã đối chiếu registry) |
| Số tệp JSON trong gói | 9.575 |
| Dung lượng toàn gói JSON | 32.244.879 byte (30,75 MiB) |
| Tập cần dùng cho HSK | 3.088 tệp / 8.678.960 byte |
| Tên tệp gốc | `{chữ}.json` (ký tự Unicode) |
| Cấu trúc | `{strokes: [...], medians: [...], radStrokes?: [...]}` |
| Giấy phép dữ liệu | **Arphic Public License** (`ARPHICPL.TXT`) — bắt buộc giữ nguyên khi phân phối lại |
| Giấy phép thư viện | **MIT** (`LICENSE`, 1.079 byte) |

### 2.4. Service Worker hiện tại (`sw.js`)

| Điểm | Hiện trạng |
|---|---|
| `CACHE_NAME` | `hoc-trung-app-shell-v43-0-stroke-alignment-20261220a` |
| `REQUIRED_APP_FILES` | index, manifest, Menu 3 JS, `hsk-dictionary.js`, Menu 18 JS, 6 tệp khoá HSK 1–6 |
| `OPTIONAL_APP_FILES` | icon, worker ASR/OCR, chat widget, grammar browser, HSK 7–9 |
| `RUNTIME_CACHE_FILES` | CVDICT, HSK 3.0, grammar, grammar VI |
| Fetch cùng origin | network-first; chỉ cache khi URL nằm trong danh sách biết trước |
| Cross-origin | `return` sớm — **không cache jsDelivr** |
| Dữ liệu nét | Không có quy tắc riêng → không được cache → offline thất bại |

### 2.5. Đóng gói triển khai

`deploy-pages.yml` **sao chép danh sách tệp cố định** vào `site/`, không copy toàn bộ repo. Vì vậy thêm thư mục dữ liệu mà không sửa workflow thì production sẽ 404. Đây là thay đổi bắt buộc.

`tools/build_site.py` là công cụ đóng gói thủ công, **không được workflow sử dụng** và hiện đã lệch (không copy dữ liệu HSK/khoá học). Đợt 2 không cần sửa tệp này; nếu muốn giữ tài liệu chính xác thì ghi rõ là công cụ cũ.

---

## 3. Kiểm tra tính toàn vẹn dữ liệu nguồn

Đã thực hiện lại trong Bước A (chỉ đọc):

- Tarball `hanzi-writer-data@2.0.1` tải từ npm; SHA-512 trùng `dist.integrity` của registry.
- 3.088 chữ Hán của HSK ánh xạ 1–1 sang 3.088 tệp; không trùng mã Unicode.
- Tất cả mã nằm trong BMP, dạng 4 chữ số hex (U+4E00–U+9FFF).
- Tổng byte: **8.678.960**.
- Sinh thử `SHA256SUMS` (định dạng `sha256sum` chuẩn): **234.688 byte**, SHA-256 của tệp checksum: `b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72`.
- Mẫu kiểm tra byte-for-byte với CDN: `你`, `矗`, `麟`, `囊`, `蘸` (Đợt 1) và toàn bộ tarball ở Bước A.

**Kết luận:** nguồn dữ liệu đủ điều kiện để tự lưu trữ mà không cần chỉnh sửa nội dung.

---

## 4. Phương án lưu dữ liệu nội bộ

### 4.1. Phương án A — 3.088 tệp rời, tên theo mã Unicode (khuyến nghị)

```
data/stroke-data/v2.0.1/
  4E00.json
  4E01.json
  ...
  SHA256SUMS
  manifest.json
  ATTRIBUTION.txt
  ARPHICPL.TXT
```

- Tên tệp: mã Unicode hex **in hoa, 4 chữ số** (`4F60.json` cho 你).
- Loader: `./data/stroke-data/v2.0.1/{CP}.json`.
- Ưu điểm:
  - Mỗi chữ chỉ tải 1 tệp ~2,8 KB khi cần (lazy), không tải 8,3 MB một lần.
  - Không phụ thuộc tên tệp tiếng Trung (tránh percent-encoding, lỗi case-insensitive).
  - Dễ đối chiếu mã Unicode, dễ kiểm tra thiếu/thừa.
  - Đúng mô hình HanziWriter (mỗi chữ một bản ghi).
- Nhược điểm: 3.088 mục trong một thư mục; chấp nhận được với Git/GitHub Pages.

### 4.2. Phương án B — chia thư mục theo 2 ký tự hex đầu

`data/stroke-data/v2.0.1/4F/4F60.json` (256 thư mục, ~12 tệp/thư mục).

- Cùng số request, giảm số mục/thư mục.
- Tăng độ phức tạp loader/build; lợi ích không đáng kể trên HTTP/2.
- Chỉ chọn nếu muốn giới hạn số mục/thư mục.

### 4.3. Phương án C — một tệp gộp

`data/stroke-data/v2.0.1.json` (~8,3 MB, ~3,2 MB gzip).

- Một request nhưng tải toàn bộ ngay lần đầu, chậm trên di động, tốn dữ liệu.
- Loader phải tải cả gói trước khi vẽ chữ đầu tiên.
- **Không khuyến nghị.**

### 4.4. Phạm vi phủ và phương án mở rộng

| Tập chữ | Số chữ | Dung lượng | Ghi chú |
|---|---:|---:|---|
| HSK 3.0 (Menu 1.2) | 3.088 | 8,68 MB | **Phạm vi Đợt 2** — phủ 100% |
| Toàn bộ gói HanziWriter | 9.575 | 32,24 MB | +23,6 MB so với Đợt 2 |
| Chữ Hán trong CVDICT (Menu 1.1) | 10.960 | — | Chỉ 3.088 chữ (28,2%) nằm trong HSK |
| Chữ CVDICT có dữ liệu trong gói | 7.319 | — | 3.641 chữ hiếm **không có dữ liệu nét ở bất kỳ nguồn nào** trong gói |

Hệ quả cần chấp nhận:

- Menu 1.2: 100% chữ dùng dữ liệu nội bộ.
- Menu 1.1 (tra từ ngoài HSK) và Menu 12 (bộ thủ): chữ không có trong 3.088 sẽ thử CDN; nếu CDN bị chặn thì hiện thông báo lỗi thay vì hoạt ảnh.
- Mở rộng lên 9.575 chữ chỉ tăng độ phủ Menu 1.1 lên 66,8% và tốn thêm ~23,6 MB; **không giải quyết** 3.641 chữ hiếm. Không nên làm trong Đợt 2.

### 4.5. Metadata và checksum

`SHA256SUMS` (chuẩn `sha256sum`, kiểm tra bằng `sha256sum -c`):

```
<sha256>  4E00.json
<sha256>  4E01.json
...
```

`manifest.json` (khoảng 0,6 KB):

```json
{
  "dataVersion": "2.0.1",
  "source": "https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz",
  "sourceIntegrity": "sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==",
  "license": "Arphic Public License (ARPHICPL.TXT)",
  "characterCount": 3088,
  "totalBytes": 8678960,
  "checksumsFile": "SHA256SUMS",
  "checksumsSha256": "b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72",
  "hskSnapshot": "data/hsk-3.0-cti-2026-12-05.json",
  "generatedAt": "2026-12-20"
}
```

Không kiểm tra SHA-256 từng tệp lúc chạy (tốn CPU/trễ); tính toàn vẹn được xác minh:
1. trong CI bằng test tĩnh;
2. trong bước đóng gói Pages bằng `sha256sum -c`;
3. khi cập nhật dữ liệu bằng công cụ `tools/vendor_stroke_data.py`.

### 4.6. Giấy phép và ghi công

Bắt buộc thêm:

- `data/stroke-data/v2.0.1/ARPHICPL.TXT` — **nguyên văn**, không sửa (yêu cầu của Arphic Public License).
- `data/stroke-data/v2.0.1/ATTRIBUTION.txt` — nguồn npm, phiên bản, integrity, nguồn gốc Make Me a Hanzi, giấy phép.
- `vendor/hanzi-writer-3.5.0.LICENSE.txt` — MIT của HanziWriter.
- Cập nhật `LICENSES.txt` ở gốc: thay câu "thư viện tải từ CDN" bằng mô tả thư viện tự lưu trữ + giấy phép.

---

## 5. Thiết kế loader nội bộ

### 5.1. Tệp mới `stroke-data-loader.js`

UMD/IIFE nhỏ (~5 KB), không phụ thuộc thư viện, xuất `window.BVTStrokeData`:

```js
BVTStrokeData = {
  VERSION: '2.0.1',
  LOCAL_BASE: './data/stroke-data/v2.0.1/',
  CDN_BASE: 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/',
  fileFor(char),                  // '你' -> './data/stroke-data/v2.0.1/4F60.json'
  validate(data),                 // kiểm tra cấu trúc, trả null hoặc mã lỗi
  load(char),                     // Promise<data>, thứ tự nội bộ -> CDN
  hanziWriterLoader(char, onLoad, onError),
  describeError(error)            // { code, message } cho UI
}
```

Đặc điểm:

- **Cache bộ nhớ** `Map<char, data>`: mỗi chữ chỉ tải một lần trong phiên. Vì mỗi `HanziWriter.create()` gọi loader riêng, cache này cũng tránh tải lại khi mở cả mẫu nét và bài luyện của cùng một chữ.
- **Gộp request đang bay** (`Map<char, Promise>`) để tránh tải trùng khi người dùng bấm đổi chữ nhanh.
- **Timeout 8 giây** mỗi lần thử bằng `AbortController`; hết hạn xếp vào lỗi mạng.
- **Không cache lỗi** — lần mở sau sẽ thử lại khi mạng trở lại.
- Trả Promise; không bao giờ ném lỗi đồng bộ (an toàn với `_debouncedLoad`).

### 5.2. Thứ tự tải

```
charDataLoader(char)
  │
  ├─ 1. Cache bộ nhớ có dữ liệu? → trả ngay
  │
  ├─ 2. GET ./data/stroke-data/v2.0.1/{CP}.json
  │      ├─ 200 + JSON hợp lệ → lưu cache, trả dữ liệu
  │      ├─ 404               → ghi nhận local_not_found, sang bước 3
  │      ├─ lỗi mạng/timeout  → ghi nhận local_network, sang bước 3
  │      ├─ JSON lỗi          → ghi nhận local_invalid_json, sang bước 3
  │      └─ cấu trúc sai      → ghi nhận local_invalid_strokes, sang bước 3
  │
  ├─ 3. GET https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/{char}.json
  │      ├─ 200 + hợp lệ → trả dữ liệu (không ghi vào dữ liệu nội bộ)
  │      └─ lỗi → ghi nhận cdn_*
  │
  └─ 4. onError({ code, char, attempts })
```

Lưu ý: dùng **`@2.0.1`** cho CDN dự phòng (không dùng `@2.0`) để dữ liệu dự phòng trùng đúng phiên bản đã kiểm toán.

### 5.3. Kiểm tra cấu trúc dữ liệu (không đổi nội dung)

`validate(data)` chỉ đọc và trả lỗi nếu:

- `strokes` không phải mảng hoặc rỗng;
- `medians` không phải mảng hoặc khác độ dài `strokes`;
- mỗi stroke không phải chuỗi bắt đầu bằng `M`;
- mỗi median phải có ≥ 2 điểm với toạ độ hữu hạn;
- `radStrokes` (nếu có) nằm ngoài phạm vi.

Không chuẩn hóa, không làm tròn, không sắp xếp lại, không sửa toạ độ.

### 5.4. Trạng thái và thông báo

| Mã | Nguyên nhân | Thông báo đề xuất |
|---|---|---|
| `loading` | Promise chưa xong | Giữ nguyên "Đang tải dữ liệu nét…" hiện có |
| `ok_local` | Tệp nội bộ hợp lệ | Không thông báo |
| `ok_cdn` | Nội bộ thiếu/lỗi, CDN thành công | Không thông báo (chỉ `console.info` khi gỡ lỗi) |
| `network_error` | Cả hai lần đều lỗi mạng/timeout | "Không tải được dữ liệu nét do mất kết nối mạng và chữ này chưa có trong bộ nhớ đệm." |
| `cdn_unreachable` | Nội bộ 404, CDN không truy cập được | "Không tải được dữ liệu nét dự phòng từ CDN. Chữ này chưa có trong dữ liệu nội bộ." |
| `not_found` | Cả hai trả 404 | "Chưa có dữ liệu nét cho chữ này." |
| `invalid_json` | Cả hai trả nội dung không phải JSON | "Dữ liệu nét của chữ này bị lỗi định dạng." |
| `invalid_strokes` | JSON đúng nhưng cấu trúc nét sai | "Dữ liệu nét của chữ này không hợp lệ." |

Mọi trạng thái lỗi vẫn giữ liên kết **Bishun.net** dự phòng như hiện tại.

### 5.5. Tích hợp vào 5 điểm gọi

Mỗi `HanziWriter.create(...)` thêm:

```js
charDataLoader: BVTStrokeData.hanziWriterLoader
```

Các `onLoadCharDataError` hiện có được đổi sang dùng `BVTStrokeData.describeError(reason).message`; không thêm/bớt phần tử DOM, không đổi CSS.

---

## 6. Thiết kế Service Worker

### 6.1. Thay đổi

1. **Bump `CACHE_NAME`** → `hoc-trung-app-shell-v43-0-stroke-local-20261220a` (xóa cache cũ khi activate theo logic sẵn có).
2. **Bump token đăng ký** trong `index.html` → `sw.js?v=bvt-cache-20261220-stroke-local-a`.
3. Thêm vào `REQUIRED_APP_FILES`:
   - `./vendor/hanzi-writer-3.5.0.min.js?v=hw-3-5-0-20261220a`
   - `./stroke-data-loader.js?v=stroke-local-v2-0-1-20261220a`
4. Thêm nhánh **cache-first** cho dữ liệu nét, đặt sau nhánh `navigate`, trước nhánh chung:

```js
const isStrokeData = url.pathname.includes('/data/stroke-data/');
if (isStrokeData) {
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const forceNetwork = request.cache === 'reload' || request.cache === 'no-cache';
    if (!forceNetwork) {
      const hit = await cache.match(request);
      if (hit) return hit;
    }
    try {
      const response = await fetch(request);
      const type = response.headers.get('content-type') || '';
      if (response.ok && type.includes('application/json')) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (_) {
      return (await cache.match(request)) || Response.error();
    }
  })());
  return;
}
```

5. **Không precache 3.088 tệp** lúc install: sẽ tải 8,3 MB và làm chậm đáng kể lần cài đầu. Dữ liệu được cache theo nhu cầu (lazy), vẫn đáp ứng "tải lại trang offline sau khi đã xem". Chỉ cache khi `response.ok` và `content-type` là JSON; tệp hỏng được chặn bởi bước kiểm tra checksum khi deploy.
6. Không đổi nhánh xử lý tài nguyên khác; cross-origin vẫn bỏ qua.

### 6.2. Cập nhật dữ liệu về sau

Quy trình 3 bước (ghi trong `docs/STROKE-DATA.md`):

1. Tăng thư mục phiên bản: `v2.0.1` → `v2.0.2`.
2. Cập nhật `manifest.json`, `SHA256SUMS`, hằng số trong loader.
3. Bump `CACHE_NAME` + token `sw.js?v=`.

Vì URL đã chứa phiên bản, cache cũ không thể trả dữ liệu sai; bump cache name dọn sạch dung lượng cũ.

### 6.3. Kiểm soát nhất quán phiên bản

Thêm test khẳng định 3 nơi cùng phiên bản:

- `manifest.json.dataVersion`
- `BVTStrokeData.VERSION` / đường dẫn `LOCAL_BASE`
- `sw.js` `CACHE_NAME` (chứa `stroke-local-<ngày>`)

---

## 7. Kế hoạch kiểm thử

### 7.1. Test tĩnh mới `qa-tests/stroke-data-integrity.test.cjs`

- Đọc `data/hsk-3.0-cti-2026-12-05.json`, tính tập 3.088 chữ Hán.
- Khẳng định tập tệp `data/stroke-data/v2.0.1/*.json` (trừ `manifest.json`) **bằng đúng** tập chữ; không thiếu, không thừa.
- Mỗi tên tệp là 4 chữ số hex in hoa; mã khớp ký tự.
- `sha256sum -c SHA256SUMS` (hoặc băm bằng Node) cho **cả 3.088 tệp**.
- Mỗi JSON parse được và qua `validate()`.
- `manifest.json`: đúng `characterCount`, `totalBytes`, `checksumsSha256`.
- Không có tệp lạ trong thư mục dữ liệu.

### 7.2. Test đơn vị mới `qa-tests/stroke-data-loader.test.cjs`

Nạp `stroke-data-loader.js` trong `vm` với `fetch` giả:

| Kịch bản | Kỳ vọng |
|---|---|
| Nội bộ 200 hợp lệ | Trả dữ liệu; **không** gọi CDN |
| Nội bộ 404, CDN 200 | Trả dữ liệu CDN; chỉ gọi CDN sau khi nội bộ 404 |
| Nội bộ JSON lỗi, CDN 200 | Trả dữ liệu CDN |
| Nội bộ cấu trúc sai, CDN 200 | Trả dữ liệu CDN |
| Cả hai 404 | `not_found` |
| Cả hai lỗi mạng | `network_error` |
| Nội bộ 404, CDN lỗi mạng | `cdn_unreachable` |
| Cả hai JSON lỗi | `invalid_json` |
| Cả hai cấu trúc sai | `invalid_strokes` |
| Gọi lại cùng chữ | Chỉ 1 lần fetch (cache bộ nhớ) |
| Gọi song song cùng chữ | Chỉ 1 lần fetch (gộp request) |

### 7.3. Mở rộng `qa-tests/sw.test.cjs`

- Vendor JS + loader được precache; dữ liệu nét **không** precache lúc install.
- Request nội bộ lần đầu → cache; offline → trả từ cache.
- Request lần hai khi online → **không** gọi mạng (cache-first).
- `request.cache = 'reload'` → bỏ qua cache, lấy mạng.
- Cache name mới; tài nguyên khác không bị ảnh hưởng.

### 7.4. Ma trận kiểm thử thực tế

| Kịch bản | Cách thực hiện | Tiêu chí đạt |
|---|---|---|
| Mạng bình thường | Chạy app cục bộ, mở `哀求`, `憧憬`, từ 3 chữ | Mẫu nét + luyện viết hoạt động; DevTools không có request jsDelivr cho dữ liệu |
| Đủ 3.088 tệp | Test tĩnh | 3.088/3.088, checksum khớp |
| Fallback CDN | Bản sao `/tmp` xóa 1 tệp nội bộ | Chữ đó vẫn hiển thị (từ CDN), không báo lỗi |
| CDN bị chặn | Bản sao `/tmp` trỏ `CDN_BASE` về `http://127.0.0.1:9/` | Mẫu nét vẫn hoạt động 100% từ nội bộ; không có lỗi |
| Mất mạng sau khi đã tải | Dừng server, tải lại trang | Trang tải từ SW; chữ đã xem vẫn hiển thị |
| Offline, chữ chưa xem | Offline, mở chữ mới | Thông báo `network_error` rõ ràng + Bishun, không treo |
| Không ảnh hưởng luyện viết | Menu 1.2, Menu 7, Menu 12, Menu 18 | Số nét đúng; quiz bắt đầu/chấm điểm bình thường |
| Hồi quy toàn bộ | `node --test qa-tests/*.test.cjs` | 458 test cũ + test mới đều pass |
| Vệ sinh diff | `git diff --check` | Không lỗi khoảng trắng |

Ghi chú: không có Playwright trong repo; kiểm thử trình duyệt thực hiện thủ công qua browser tool, còn logic được phủ bằng `vm` + jsdom/thuần Node.

---

## 8. Danh sách tệp dự kiến thay đổi

### 8.1. Tệp mới

| Tệp | Nội dung | Dung lượng |
|---|---|---:|
| `data/stroke-data/v2.0.1/{CP}.json` × 3.088 | Bản sao nguyên byte từ `hanzi-writer-data@2.0.1` | 8.678.960 B |
| `data/stroke-data/v2.0.1/SHA256SUMS` | Checksum chuẩn `sha256sum` | 234.688 B |
| `data/stroke-data/v2.0.1/manifest.json` | Metadata phiên bản/nguồn/checksum | ~0,7 KB |
| `data/stroke-data/v2.0.1/ATTRIBUTION.txt` | Ghi công nguồn + giấy phép | ~0,9 KB |
| `data/stroke-data/v2.0.1/ARPHICPL.TXT` | Giấy phép Arphic nguyên văn | 6.900 B |
| `vendor/hanzi-writer-3.5.0.min.js` | Thư viện tự lưu trữ, trùng byte CDN | 36.462 B |
| `vendor/hanzi-writer-3.5.0.LICENSE.txt` | Giấy phép MIT | 1.079 B |
| `stroke-data-loader.js` | Loader nội bộ → CDN → lỗi | ~5,5 KB |
| `tools/vendor_stroke_data.py` | Tạo/kiểm tra dữ liệu từ tarball đã ghim | ~7 KB |
| `qa-tests/stroke-data-integrity.test.cjs` | Test 3.088 tệp + checksum | ~6 KB |
| `qa-tests/stroke-data-loader.test.cjs` | Test thứ tự tải + lỗi | ~7 KB |
| `docs/STROKE-DATA.md` | Kiến trúc, nguồn, quy trình cập nhật | ~6 KB |

### 8.2. Tệp sửa

| Tệp | Thay đổi |
|---|---|
| `index.html` | Thay script CDN bằng vendor nội bộ; thêm script loader; thêm `charDataLoader` cho 5 điểm gọi; đổi thông báo lỗi theo mã; bump token `sw.js?v=` |
| `sw.js` | Bump `CACHE_NAME`; thêm vendor + loader vào precache; thêm nhánh cache-first cho `/data/stroke-data/` |
| `.github/workflows/deploy-pages.yml` | Copy `data/stroke-data/`, `vendor/`, `stroke-data-loader.js`; kiểm tra 3.088 tệp + `sha256sum -c`; thêm test mới vào bước regression |
| `.github/workflows/sw-regression.yml` | Thêm `data/stroke-data/**`, `vendor/**`, `stroke-data-loader.js` vào `paths` để CI chạy khi dữ liệu đổi |
| `LICENSES.txt` | Bổ sung MIT (HanziWriter) + Arphic (dữ liệu) + ghi công |
| `qa-tests/sw.test.cjs` | Cache name mới; test cache-first, precache vendor/loader, không precache dữ liệu nét |
| `qa-tests/hsk-dictionary.test.cjs` | Cập nhật chuỗi `CACHE_NAME` được ghim |
| `qa-tests/hsk-grammar-browser.test.cjs` | Cập nhật `CACHE_NAME` (2 chỗ) |
| `qa-tests/hsk2-course.test.cjs` | Cập nhật `CACHE_NAME` |
| `qa-tests/hsk3-6-course.test.cjs` | Cập nhật `CACHE_NAME` |
| `qa-tests/hsk5-course-audit.test.cjs` | Cập nhật `CACHE_NAME` |
| `qa-tests/hsk6-course-audit.test.cjs` | Cập nhật `CACHE_NAME` |
| `qa-tests/menu18-course.test.cjs` | Cập nhật `CACHE_NAME` + token `sw.js?v=` |
| `qa-tests/menu18-hsk79-course.test.cjs` | Cập nhật `CACHE_NAME` |
| `qa-tests/menu18-ux-remediation.test.cjs` | Cập nhật `CACHE_NAME` + token `sw.js?v=` |

> 10 tệp test trên chỉ thay **chuỗi phiên bản cache** đang được ghim; không nới lỏng hay xóa assertion nào. CI sẽ báo nếu bỏ sót.

### 8.3. Không thay đổi

- `data/hsk-3.0-cti-2026-12-05.json` (11.000 bản ghi).
- `data/hsk-grammar-3.0-cti-2026-12-10.json` / `data/menu1-grammar-593-vi.json` (593 cấu trúc).
- `hsk-dictionary.js`, `menu18-hsk-course.js`, `menu3-pinyin-fix-v42.10.24.js`.
- Thuật toán/thứ tự nét/toạ độ SVG (dữ liệu sao chép nguyên byte).
- Giao diện ngoài các chuỗi thông báo lỗi.
- Phiên bản V43.0, `manifest.webmanifest`.
- `tools/build_site.py` (công cụ cũ không dùng trong CI).

---

## 9. Dung lượng và giới hạn

| Hạng mục | Trước | Sau | Tăng |
|---|---:|---:|---:|
| Working tree | ~50 MB | ~59 MB | +9,0 MB |
| `.git` | ~24 MB | ~27,5 MB (ước tính) | +3,4 MB (nén) |
| Artifact GitHub Pages | ~34 MB | ~43 MB | +9,0 MB |

- Giới hạn GitHub Pages: 1 GB site, 100 GB băng thông/tháng → còn rất xa.
- 3.088 tệp làm tăng thời gian upload artifact vài giây; không đáng kể.
- Mỗi lần xem một chữ mới: ~2,8 KB (nội bộ). Không tải toàn bộ 8,3 MB.
- Bộ nhớ trình duyệt: tối đa ~8 MB nếu xem toàn bộ 3.088 chữ trong một phiên.

---

## 10. Rủi ro và biện pháp

| Rủi ro | Mức | Biện pháp |
|---|---|---|
| Quên copy dữ liệu trong workflow → production 404 | Cao | Sửa `deploy-pages.yml`; bước kiểm tra 3.088 tệp + checksum chặn deploy |
| Quên bump cache → người dùng giữ app shell cũ | Trung bình | Bump `CACHE_NAME` + token; test ghim chuỗi |
| Dữ liệu bị sửa khi copy | Cao | Copy byte; `SHA256SUMS`; test tĩnh + `sha256sum -c` trong deploy |
| Vi phạm giấy phép Arphic | Cao | Thêm `ARPHICPL.TXT` nguyên văn + attribution; cập nhật `LICENSES.txt` |
| Tăng dung lượng repo | Thấp | Chỉ 3.088 chữ (8,68 MB); không mở rộng 9.575 |
| Chữ ngoài HSK vẫn cần CDN | Trung bình | Giữ CDN dự phòng; thông báo lỗi rõ; ghi rõ giới hạn trong tài liệu |
| `pinyin-pro` vẫn tải CDN | Thấp (ngoài phạm vi) | Ghi nhận; nếu CDN bị chặn, phần phiên âm có thể lỗi nhưng luyện viết vẫn chạy |
| Cache-first trả dữ liệu cũ | Thấp | URL chứa phiên bản; bump thư mục + cache name khi cập nhật |
| SW update race | Thấp | Giữ nguyên cơ chế `skipWaiting`/`claim` hiện có |

**Rollback:** revert commit. `index.html` quay lại dùng CDN, SW cache name cũ được tạo lại; dữ liệu nội bộ còn trong repo nhưng không được tham chiếu (có thể xóa ở commit sau). Không mất dữ liệu người dùng.

---

## 11. Thứ tự thực hiện Bước B (đề xuất)

1. Thêm `vendor/hanzi-writer-3.5.0.min.js` + giấy phép; đổi script tag; xác minh app vẫn chạy.
2. Viết `tools/vendor_stroke_data.py`; tạo 3.088 tệp + checksum + manifest + giấy phép; chạy chế độ `--check`.
3. Viết `stroke-data-loader.js` + 2 bộ test mới; chạy test riêng.
4. Gắn `charDataLoader` vào 5 điểm gọi; đổi thông báo lỗi; kiểm tra thủ công 1 từ.
5. Sửa `sw.js` (cache name, precache, cache-first) + cập nhật `sw.test.cjs` và 9 tệp test ghim cache.
6. Sửa `deploy-pages.yml` + `sw-regression.yml`; cập nhật `LICENSES.txt`, `docs/STROKE-DATA.md`.
7. Chạy `node --test qa-tests/*.test.cjs`, `node --check` các JS đã sửa, `python -m py_compile tools/vendor_stroke_data.py`, `git diff --check`.
8. Kiểm thử trình duyệt: bình thường, fallback CDN, CDN bị chặn, offline sau khi tải, offline chữ chưa xem.
9. Báo cáo kết quả kèm bằng chứng; **chờ phê duyệt trước khi commit/push/deploy**.

---

## 12. Điểm cần phê duyệt

1. **Vị trí/tên dữ liệu:** `data/stroke-data/v2.0.1/{MÃ_UNICODE}.json` + `SHA256SUMS` + `manifest.json` (phương án A).
2. **Tự lưu trữ thư viện:** thêm `vendor/hanzi-writer-3.5.0.min.js` (bắt buộc để kịch bản CDN bị chặn hoạt động).
3. **Bump cache:** `CACHE_NAME` mới + token `sw.js?v=` + cập nhật 10 tệp test ghim chuỗi.
4. **Phạm vi:** chỉ 3.088 chữ HSK (khuyến nghị) hay mở rộng 9.575 chữ (+23,6 MB, phủ 66,8% Menu 1.1).
5. **Giấy phép:** thêm `ARPHICPL.TXT`, `ATTRIBUTION.txt`, MIT license; cập nhật `LICENSES.txt`.
6. **Tệp phụ trợ:** `tools/vendor_stroke_data.py`, `docs/STROKE-DATA.md`, 2 bộ test mới.

Sau khi được phê duyệt, Bước B sẽ thực hiện đúng danh sách trên, không mở rộng phạm vi, không đổi V43.0 và không tự ý push `main`/triển khai production.
