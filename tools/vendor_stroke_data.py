#!/usr/bin/env python3
"""Vendor the Hanzi Writer stroke data used by the HSK 3.0 vocabulary browser.

The source package is pinned to hanzi-writer-data@2.0.1. Files are copied
byte-for-byte, named by Unicode code point, and covered by SHA256SUMS.
Run with --check to verify an existing checkout without network access.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import math
import re
import sys
import tarfile
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HSK_DATA = ROOT / "data/hsk-3.0-cti-2026-12-05.json"
OUT_DIR = ROOT / "data/stroke-data/v2.0.1"
DATA_VERSION = "2.0.1"
PACKAGE_URL = f"https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-{DATA_VERSION}.tgz"
PACKAGE_INTEGRITY = "sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg=="
EXPECTED_RECORDS = 11000
EXPECTED_CHARS = 3088
HANZI_RE = re.compile(r"[\u3400-\u9fff]")
META_FILES = {"SHA256SUMS", "manifest.json", "ATTRIBUTION.txt", "ARPHICPL.TXT"}


def codepoint(char: str) -> str:
    return f"{ord(char):04X}"


def load_hsk_chars() -> set[str]:
    payload = json.loads(HSK_DATA.read_text(encoding="utf-8"))
    records = payload.get("records")
    if not isinstance(records, list) or len(records) != EXPECTED_RECORDS:
        raise SystemExit(f"HSK snapshot must contain {EXPECTED_RECORDS} records")
    chars: set[str] = set()
    for record in records:
        chars.update(HANZI_RE.findall(str(record.get("word", ""))))
    if len(chars) != EXPECTED_CHARS:
        raise SystemExit(f"expected {EXPECTED_CHARS} unique Hanzi, found {len(chars)}")
    return chars


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def validate_char_data(data: object, label: str) -> None:
    if not isinstance(data, dict):
        raise SystemExit(f"{label}: payload is not an object")
    strokes = data.get("strokes")
    medians = data.get("medians")
    if not isinstance(strokes, list) or not strokes:
        raise SystemExit(f"{label}: strokes missing or empty")
    if not isinstance(medians, list) or len(medians) != len(strokes):
        raise SystemExit(f"{label}: medians do not match strokes")
    for index, stroke in enumerate(strokes):
        if not isinstance(stroke, str) or not stroke.startswith("M"):
            raise SystemExit(f"{label}: stroke {index} is not an SVG path starting with M")
    for index, median in enumerate(medians):
        if not isinstance(median, list) or len(median) < 2:
            raise SystemExit(f"{label}: median {index} has fewer than two points")
        for point in median:
            if not (isinstance(point, list) and len(point) == 2):
                raise SystemExit(f"{label}: median {index} has a malformed point")
            for value in point:
                if not isinstance(value, (int, float)) or not math.isfinite(value):
                    raise SystemExit(f"{label}: median {index} has a non-finite coordinate")
    radicals = data.get("radStrokes")
    if radicals is not None:
        if not isinstance(radicals, list) or any(
            not isinstance(value, int) or value < 0 or value >= len(strokes) for value in radicals
        ):
            raise SystemExit(f"{label}: radStrokes out of range")


def read_tarball(tarball: Path | None) -> bytes:
    if tarball is not None:
        data = tarball.read_bytes()
    else:
        with urllib.request.urlopen(PACKAGE_URL, timeout=120) as response:
            data = response.read()
    digest = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if digest != PACKAGE_INTEGRITY:
        raise SystemExit("source tarball integrity mismatch")
    return data


def attribution_text() -> str:
    return f"""Hanzi stroke data for Học Tiếng Trung BVT
Package: hanzi-writer-data {DATA_VERSION}
Source: {PACKAGE_URL}
Integrity: {PACKAGE_INTEGRITY}
Upstream data: Make Me a Hanzi (https://github.com/skishore/makemeahanzi)
License: Arphic Public License (see ARPHICPL.TXT)
Files: {EXPECTED_CHARS} JSON files, copied byte-for-byte from the pinned npm package.
Scope: Hanzi characters used by data/hsk-3.0-cti-2026-12-05.json (HSK 3.0).
The library hanzi-writer 3.5.0 is vendored separately under the MIT license.
"""


def generate(tarball: Path | None, force: bool) -> None:
    chars = load_hsk_chars()
    if OUT_DIR.exists() and any(OUT_DIR.iterdir()) and not force:
        raise SystemExit(f"{OUT_DIR} already exists; pass --force to replace it")
    payload = read_tarball(tarball)
    archive = tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz")
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    hashes: list[str] = []
    total_bytes = 0
    for char in sorted(chars, key=ord):
        name = f"{codepoint(char)}.json"
        try:
            member = archive.getmember(f"package/{char}.json")
        except KeyError:
            raise SystemExit(f"package is missing {char}")
        data = archive.extractfile(member).read()
        validate_char_data(json.loads(data.decode("utf-8")), name)
        (OUT_DIR / name).write_bytes(data)
        hashes.append(f"{sha256_bytes(data)}  {name}")
        total_bytes += len(data)

    license_bytes = archive.extractfile("package/ARPHICPL.TXT").read()
    (OUT_DIR / "ARPHICPL.TXT").write_bytes(license_bytes)

    checksums = ("\n".join(hashes) + "\n").encode("utf-8")
    (OUT_DIR / "SHA256SUMS").write_bytes(checksums)

    manifest = {
        "dataVersion": DATA_VERSION,
        "source": PACKAGE_URL,
        "sourceIntegrity": PACKAGE_INTEGRITY,
        "license": "Arphic Public License (ARPHICPL.TXT)",
        "characterCount": EXPECTED_CHARS,
        "totalBytes": total_bytes,
        "checksumsFile": "SHA256SUMS",
        "checksumsSha256": sha256_bytes(checksums),
        "hskSnapshot": "data/hsk-3.0-cti-2026-12-05.json",
        "generatedAt": date.today().isoformat(),
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (OUT_DIR / "ATTRIBUTION.txt").write_text(attribution_text(), encoding="utf-8")
    check()
    print(f"generated {EXPECTED_CHARS} files, {total_bytes} bytes in {OUT_DIR.relative_to(ROOT)}")


def check() -> None:
    chars = load_hsk_chars()
    expected = {f"{codepoint(char)}.json" for char in chars}
    if not OUT_DIR.is_dir():
        raise SystemExit(f"missing directory {OUT_DIR}")
    present = {path.name for path in OUT_DIR.iterdir() if path.is_file()}
    json_files = {name for name in present if name.endswith(".json") and name != "manifest.json"}
    if json_files != expected:
        missing = sorted(expected - json_files)
        extra = sorted(json_files - expected)
        raise SystemExit(f"file set mismatch: missing={missing[:5]} extra={extra[:5]}")
    unknown = present - expected - META_FILES
    if unknown:
        raise SystemExit(f"unexpected files: {sorted(unknown)}")

    manifest = json.loads((OUT_DIR / "manifest.json").read_text(encoding="utf-8"))
    checksums_bytes = (OUT_DIR / "SHA256SUMS").read_bytes()
    lines = checksums_bytes.decode("utf-8").splitlines()
    if len(lines) != EXPECTED_CHARS:
        raise SystemExit(f"SHA256SUMS has {len(lines)} entries")
    total_bytes = 0
    for line in lines:
        digest, name = line.split("  ", 1)
        if name not in expected:
            raise SystemExit(f"unexpected checksum entry {name}")
        data = (OUT_DIR / name).read_bytes()
        if sha256_bytes(data) != digest:
            raise SystemExit(f"checksum mismatch for {name}")
        validate_char_data(json.loads(data.decode("utf-8")), name)
        total_bytes += len(data)

    if manifest.get("characterCount") != EXPECTED_CHARS:
        raise SystemExit("manifest characterCount mismatch")
    if manifest.get("totalBytes") != total_bytes:
        raise SystemExit("manifest totalBytes mismatch")
    if manifest.get("checksumsSha256") != sha256_bytes(checksums_bytes):
        raise SystemExit("manifest checksumsSha256 mismatch")
    if manifest.get("dataVersion") != DATA_VERSION:
        raise SystemExit("manifest dataVersion mismatch")
    for name in ("ATTRIBUTION.txt", "ARPHICPL.TXT"):
        if not (OUT_DIR / name).is_file() or (OUT_DIR / name).stat().st_size == 0:
            raise SystemExit(f"missing license/metadata file {name}")
    print(f"PASS: {EXPECTED_CHARS} files, {total_bytes} bytes, checksums and manifest verified")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the existing checkout only")
    parser.add_argument("--tarball", type=Path, help="use a local hanzi-writer-data tarball")
    parser.add_argument("--force", action="store_true", help="replace an existing output directory")
    args = parser.parse_args()
    if args.check:
        check()
    else:
        generate(args.tarball, args.force)
    return 0


if __name__ == "__main__":
    sys.exit(main())
