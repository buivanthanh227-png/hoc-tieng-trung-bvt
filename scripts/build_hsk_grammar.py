#!/usr/bin/env python3
"""Build annotated HSK grammar JSON from ofou/hsk grammar CSV + local CVDICT."""
from __future__ import annotations
import csv, io, json, re, sys, urllib.request
from pathlib import Path

try:
    from pypinyin import lazy_pinyin, Style
except ImportError:
    print("ERROR: pypinyin required", file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data" / "hsk-grammar-3.0-cti-2026-12-10.json"
CVDICT_PATH = ROOT / "data" / "cvdict-vi-2024-tones-122523.json"
CSV_URL = "https://raw.githubusercontent.com/ofou/hsk/main/%E8%AF%AD%E6%B3%95.csv"

# Upstream syllabus text corrected against verified usage (see grammar-notes/ID 532).
GRAMMAR_OVERRIDES = {
    532: {"grammar": "不知……才好", "grammarPinyin": "bù zhī……cái hǎo"},
}

LEVEL_MAP = {
    "一级": 1, "二级": 2, "三级": 3, "四级": 4, "五级": 5, "六级": 6,
    "七-九级": "7-9", "七–九级": "7-9", "七到九级": "7-9",
}

def load_cvdict():
    if not CVDICT_PATH.exists():
        return {}
    raw = json.loads(CVDICT_PATH.read_text(encoding="utf-8"))
    out = {}
    if isinstance(raw, list):
        for e in raw:
            if not isinstance(e, (list, tuple)) or len(e) < 4:
                continue
            vi = str(e[3] or "").strip()
            if not vi:
                continue
            for key in (e[0], e[1]):
                if key and isinstance(key, str):
                    out[key] = vi
        return out
    if isinstance(raw, dict):
        entries = raw.get("entries", raw)
        if isinstance(entries, dict):
            for k, v in entries.items():
                if not isinstance(k, str):
                    continue
                if isinstance(v, str):
                    out[k] = v
                elif isinstance(v, dict):
                    out[k] = v.get("vi") or v.get("mean") or v.get("gloss") or ""
    return out

def to_pinyin(text: str) -> str:
    out, buf = [], []
    for ch in text:
        if "\u3400" <= ch <= "\u9fff":
            buf.append(ch)
        else:
            if buf:
                out.append(" ".join(lazy_pinyin("".join(buf), style=Style.TONE)))
                buf = []
            out.append(ch)
    if buf:
        out.append(" ".join(lazy_pinyin("".join(buf), style=Style.TONE)))
    return "".join(out).strip()

def gloss(text: str, dictionary: dict) -> str:
    chars = list(text)
    i, n, parts = 0, len(chars), []
    while i < n:
        ch = chars[i]
        if not ("\u3400" <= ch <= "\u9fff"):
            i += 1
            continue
        matched = None
        for length in range(min(8, n - i), 0, -1):
            piece = "".join(chars[i : i + length])
            if piece in dictionary and dictionary[piece]:
                matched = dictionary[piece]
                i += length
                break
        if matched is None:
            matched = dictionary.get(chars[i], "")
            i += 1
        if matched:
            sense = re.split(r"[;；,/|]", matched)[0].strip()
            if sense:
                parts.append(sense[:40])
    return " · ".join(parts[:14])

def split_examples(raw: str) -> list[str]:
    if not raw:
        return []
    return [ln.strip() for ln in re.split(r"[\r\n]+", raw) if ln.strip()]

def main():
    print("Downloading grammar CSV…", file=sys.stderr)
    with urllib.request.urlopen(CSV_URL, timeout=60) as resp:
        raw = resp.read()
    text = None
    for enc in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        text = raw.decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    dictionary = load_cvdict()
    print(f"CVDICT entries: {len(dictionary)}", file=sys.stderr)
    records = []
    for row in reader:
        rid = (row.get("No.") or row.get("No") or row.get("id") or "").strip()
        level_label = (row.get("级别") or "").strip()
        level = LEVEL_MAP.get(level_label, level_label)
        examples = split_examples(row.get("例句") or "")
        rec = {
            "id": int(rid) if rid.isdigit() else rid,
            "level": level,
            "levelLabel": level_label,
            "category": (row.get("类别") or "").strip(),
            "subcategory": (row.get("类别名称") or "").strip(),
            "detail": (row.get("细目") or "").strip(),
            "grammar": (row.get("语法内容") or "").strip(),
            "grammarPinyin": to_pinyin((row.get("语法内容") or row.get("类别名称") or row.get("类别") or "").strip()),
            "grammarVi": gloss((row.get("语法内容") or "").strip(), dictionary),
            "examples": examples,
            "examplesPinyin": [to_pinyin(x) for x in examples],
            "examplesVi": [gloss(x, dictionary) for x in examples],
        }
        rec.update(GRAMMAR_OVERRIDES.get(rec["id"], {}))
        records.append(rec)
    if len(records) < 500:
        print(f"ERROR: expected ~593 records, got {len(records)}", file=sys.stderr)
        sys.exit(1)
    counts = {}
    for r in records:
        k = str(r["level"])
        counts[k] = counts.get(k, 0) + 1
    payload = {
        "metadata": {
            "title": "HSK 3.0 Grammar Syllabus",
            "language": "zh-CN",
            "syllabusVersion": "2025-11",
            "effectiveDate": "2026-07",
            "total": len(records),
            "countsByLevel": counts,
            "examplesAnnotated": True,
            "annotation": "pinyin=pypinyin; vi=CVDICT longest-match gloss (build-time)",
        },
        "records": records,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {len(records)} records -> {OUT} ({OUT.stat().st_size} bytes)", file=sys.stderr)
    print(json.dumps(counts, ensure_ascii=False))

if __name__ == "__main__":
    main()
