# Menu 1.4 – HSK stroke data

Generated index: `hsk-stroke-index.v1.json`.

The index contains all 11,000 HSK 3.0 word records and maps each word to its unique Hanzi codepoints. The 3,088 unique HSK characters reuse the canonical per-character stroke JSON files under `../stroke-data/v2.0.1/`; stroke geometry is not duplicated into word records.

Regenerate locally:

```bash
python tools/build_menu14_hsk_stroke_index.py
```

Verify deterministic output:

```bash
python tools/build_menu14_hsk_stroke_index.py --check
python tools/vendor_stroke_data.py --check
```
