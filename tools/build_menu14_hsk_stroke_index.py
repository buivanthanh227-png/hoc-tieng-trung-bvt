#!/usr/bin/env python3
"""Build/verify the deterministic HSK 3.0 stroke index for BVT Menu 1.4."""
from __future__ import annotations
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HSK = ROOT / "data/hsk-3.0-cti-2026-12-05.json"
INVENTORY = ROOT / "QA-REPORTS/stroke-data-audit-2026-12-20/stroke-char-inventory.json"
MANIFEST = ROOT / "data/stroke-data/v2.0.1/manifest.json"
SUMS = ROOT / "data/stroke-data/v2.0.1/SHA256SUMS"
STROKE_DIR = ROOT / "data/stroke-data/v2.0.1"
OUTPUT = ROOT / "data/menu14/hsk-stroke-index.v1.json"
HANZI_RE = re.compile(r"[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\U00020000-\U0002FA1F]")

def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))

def build() -> dict:
    hsk = load_json(HSK)
    inventory = load_json(INVENTORY)
    manifest = load_json(MANIFEST)
    checksum_names = {line.split()[-1] for line in SUMS.read_text(encoding="utf-8").splitlines() if line.strip()}
    if len(hsk.get("records", [])) != 11000:
        raise SystemExit("HSK snapshot must contain exactly 11,000 records")
    if len(inventory) != 3088:
        raise SystemExit(f"stroke inventory must contain 3,088 chars, got {len(inventory)}")
    if manifest.get("dataVersion") != "2.0.1":
        raise SystemExit("unexpected stroke data version")
    if manifest.get("hskCharacterCount") != 3088:
        raise SystemExit("stroke manifest HSK character count mismatch")

    inventory_by_char = {row["char"]: row for row in inventory}
    if len(inventory_by_char) != len(inventory):
        raise SystemExit("duplicate character in stroke inventory")
    words, used_chars = [], set()
    for row in hsk["records"]:
        found = list(dict.fromkeys(HANZI_RE.findall(str(row.get("word", "")))))
        if not found:
            raise SystemExit(f"HSK record {row.get('id')} has no Hanzi")
        used_chars.update(found)
        words.append({
            "id": str(row["id"]),
            "word": str(row["word"]),
            "level": str(row.get("levelName", "")),
            "charCodepoints": [f"{ord(char):04X}" for char in found],
        })
    if len(used_chars) != 3088:
        raise SystemExit(f"expected 3,088 unique HSK Hanzi, got {len(used_chars)}")
    missing_inventory = used_chars - set(inventory_by_char)
    if missing_inventory:
        raise SystemExit(f"inventory missing HSK chars: {sorted(missing_inventory)[:10]}")

    characters = []
    for char in sorted(used_chars, key=ord):
        row = inventory_by_char[char]
        if row.get("status") != "valid" or row.get("renderTest") != "rendered":
            raise SystemExit(f"invalid stroke inventory entry: {char}")
        cp = f"{ord(char):04X}"
        if f"{cp}.json" not in checksum_names or not (STROKE_DIR / f"{cp}.json").is_file():
            raise SystemExit(f"local stroke file/checksum missing for {char} ({cp})")
        characters.append({
            "char": char,
            "codepoint": f"U+{cp}",
            "strokeCount": row["strokeCount"],
            "levels": row.get("levels", []),
            "dataFile": f"../stroke-data/v2.0.1/{cp}.json",
        })

    return {
        "schemaVersion": 1,
        "generatedFor": "BVT Menu 1.4 – HSK 3.0 stroke practice",
        "sources": {
            "hsk": "data/hsk-3.0-cti-2026-12-05.json",
            "strokeData": "data/stroke-data/v2.0.1/",
            "strokeDataVersion": manifest["dataVersion"],
            "strokeInventory": "QA-REPORTS/stroke-data-audit-2026-12-20/stroke-char-inventory.json",
        },
        "coverage": {
            "hskWordRecords": len(words),
            "uniqueHanzi": len(characters),
            "uniqueHanziWithLocalStrokeData": len(characters),
            "missingHanzi": 0,
            "invalidHanzi": 0,
            "localStrokeFilesInRepository": sum(1 for p in STROKE_DIR.glob("*.json") if re.fullmatch(r"[0-9A-F]{4,6}\.json", p.name)),
            "totalStrokeFilesInRepository": manifest["characterCount"],
            "hskStrokeChecksum": manifest["hskChecksumsSha256"],
        },
        "characters": characters,
        "words": words,
    }

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="compare generated output with committed index")
    args = parser.parse_args()
    payload = json.dumps(build(), ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != payload:
            raise SystemExit("Menu 1.4 HSK stroke index is stale; run the script without --check")
        print("PASS: 11,000 HSK records; 3,088 unique Hanzi; all 3,088 local stroke files present and valid in inventory.")
    else:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_text(payload, encoding="utf-8")
        print(f"Generated {OUTPUT.relative_to(ROOT)}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
