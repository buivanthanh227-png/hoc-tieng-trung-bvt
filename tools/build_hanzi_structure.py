#!/usr/bin/env python3
"""Build data/hanzi-structure-unihan.json from the Unicode Unihan database.

Only values that exist in Unihan are written: the Kangxi radical number, the
number of strokes beyond the radical, and the Unihan total stroke count. The
radical character is resolved from the 214 radical list already embedded in
index.html, and the stroke count used by the app keeps coming from the local
stroke files (data/stroke-data/v2.0.1). Components (character decomposition)
are NOT in Unihan, so the output carries no component data at all - the UI must
show "Chưa có dữ liệu" instead of guessing.

Usage:
    curl -O https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip
    python3 tools/build_hanzi_structure.py --unihan-zip Unihan.zip
"""
from __future__ import annotations

import argparse
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STROKE_INDEX = ROOT / "data/menu14/hsk-stroke-index.v1.json"
INDEX_HTML = ROOT / "index.html"
OUTPUT = ROOT / "data/hanzi-structure-unihan.json"
UNIHAN_SOURCE = "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip"


def radical_characters() -> dict[int, str]:
    html = INDEX_HTML.read_text(encoding="utf-8")
    match = re.search(r"const RADICALS=(\[.*?\]);", html, re.S)
    if not match:
        raise SystemExit("RADICALS list not found in index.html")
    radicals = json.loads(match.group(1))
    return {int(item["no"]): str(item["char"]) for item in radicals}


def read_unihan(zip_path: Path, wanted: set[str]) -> dict[str, dict[str, str]]:
    result: dict[str, dict[str, str]] = {}
    with zipfile.ZipFile(zip_path) as archive:
        with archive.open("Unihan_IRGSources.txt") as handle:
            for raw in handle:
                line = raw.decode("utf-8")
                if line.startswith("#") or not line.strip():
                    continue
                fields = line.rstrip("\n").split("\t")
                if len(fields) != 3:
                    continue
                codepoint, prop, value = fields
                if prop not in ("kRSUnicode", "kTotalStrokes"):
                    continue
                char = chr(int(codepoint[2:], 16))
                if char not in wanted:
                    continue
                result.setdefault(char, {})[prop] = value
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--unihan-zip", required=True, type=Path)
    args = parser.parse_args()

    index = json.loads(STROKE_INDEX.read_text(encoding="utf-8"))
    radicals = radical_characters()
    characters = index["characters"]
    wanted = {item["char"] for item in characters}
    unihan = read_unihan(args.unihan_zip, wanted)

    rows = []
    missing_radical = []
    stroke_mismatch = []
    for item in sorted(characters, key=lambda entry: entry["char"]):
        char = item["char"]
        source = unihan.get(char, {})
        rs = source.get("kRSUnicode", "").strip()
        total = source.get("kTotalStrokes", "").strip()
        # kRSUnicode looks like "75.1" or "75.1 9.0" (simplified radical forms);
        # the first pair is the primary radical plus additional strokes.
        primary = rs.split()[0] if rs else ""
        radical_no = None
        additional = None
        if "." in primary:
            radical_part, stroke_part = primary.split(".", 1)
            if radical_part.lstrip("-").isdigit():
                radical_no = abs(int(radical_part))
            if stroke_part.isdigit():
                additional = int(stroke_part)
        local_strokes = int(item["strokeCount"])
        if total.isdigit() and int(total) != local_strokes:
            stroke_mismatch.append((char, local_strokes, int(total)))
        radical = None
        if radical_no is not None:
            radical = {"no": radical_no, "char": radicals.get(radical_no, "")}
            if not radical["char"]:
                missing_radical.append(char)
        rows.append(
            {
                "char": char,
                "codepoint": item["codepoint"],
                "radical": radical,
                "additionalStrokes": additional,
                "strokeCount": local_strokes,
                "unihanTotalStrokes": int(total) if total.isdigit() else None,
            }
        )

    payload = {
        "schemaVersion": 1,
        "generatedFor": "BVT Menu 1.2 – So sánh Hán tự",
        "source": {
            "name": "Unicode Unihan Database (kRSUnicode, kTotalStrokes)",
            "url": UNIHAN_SOURCE,
            "license": "Unicode License v3 (https://www.unicode.org/license.txt)",
        },
        "radicalSource": "index.html RADICALS (214 bộ thủ)",
        "strokeSource": "data/stroke-data/v2.0.1 via data/menu14/hsk-stroke-index.v1.json",
        "components": "unavailable",
        "coverage": {
            "characters": len(rows),
            "withRadical": sum(1 for row in rows if row["radical"]),
            "strokeMismatch": len(stroke_mismatch),
            "missingRadicalCharacter": len(missing_radical),
        },
        "characters": rows,
    }
    OUTPUT.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"wrote {OUTPUT.relative_to(ROOT)}: {len(rows)} characters")
    print(f"  with radical: {payload['coverage']['withRadical']}")
    print(f"  stroke mismatches vs Unihan: {len(stroke_mismatch)} {stroke_mismatch[:10]}")
    print(f"  radical characters missing: {len(missing_radical)} {missing_radical[:10]}")


if __name__ == "__main__":
    main()
