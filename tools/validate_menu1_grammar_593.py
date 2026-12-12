#!/usr/bin/env python3
"""Validate menu1-grammar-593-vi.json against source requirements."""
import json
import sys
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
VI_FILE = ROOT / "data" / "menu1-grammar-593-vi.json"

def main():
    errors = []
    warnings = []
    if not VI_FILE.exists():
        print(f"ERROR: {VI_FILE} not found")
        sys.exit(1)
    data = json.load(open(VI_FILE, encoding="utf-8"))
    records = data.get("records", [])
    ids = [r.get("id") for r in records]
    if len(ids) != 593:
        errors.append(f"Expected 593 records, got {len(ids)}")
    if sorted(ids) != list(range(1, 594)):
        missing = set(range(1, 594)) - set(ids)
        dupes = [i for i, c in Counter(ids).items() if c > 1]
        if missing: errors.append(f"Missing IDs: {sorted(missing)[:20]}...")
        if dupes: errors.append(f"Duplicate IDs: {dupes}")
    total_ex = sum(len(r.get("examples", [])) for r in records)
    if total_ex != 2057 - 3:
        errors.append(f"Expected 2054 examples, got {total_ex}")
    status_counts = Counter(r.get("reviewStatus", "unknown") for r in records)
    print("Status counts:", dict(status_counts))
    completed = [r for r in records if r.get("reviewStatus") == "completed"]
    for r in completed:
        rid = r.get("id")
        if not r.get("grammarPinyin", "").strip():
            errors.append(f"ID {rid}: completed but empty grammarPinyin")
        if not r.get("grammarVi", "").strip():
            errors.append(f"ID {rid}: completed but empty grammarVi")
        for i, ex in enumerate(r.get("examples", [])):
            if not ex.get("pinyin", "").strip():
                errors.append(f"ID {rid} example {i}: empty pinyin")
            if not ex.get("vi", "").strip():
                errors.append(f"ID {rid} example {i}: empty vi")
    print(f"\nTotal records: {len(records)}")
    print(f"Total examples: {total_ex}")
    print(f"Completed: {len(completed)}")
    if errors:
        print("\nERRORS:")
        for e in errors[:50]: print(" -", e)
        sys.exit(1)
    print("\nValidation PASSED (no blocking errors).")
    return 0

if __name__ == "__main__":
    sys.exit(main())
