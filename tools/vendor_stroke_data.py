#!/usr/bin/env python3
"""Vendor stroke data for the HSK vocabulary, Menu 1.1 and the writing tools.

Primary source: hanzi-writer-data@2.0.1 (Arphic Public License), copied
byte-for-byte for every HSK/CVDICT character it contains.

Secondary source: a pinned AnimCJK snapshot (Arphic Public License), converted
only for characters curated in tools/animcjk_additions.json.  The curation
requires a valid strokes/medians payload, an exact codepoint, a Unihan
kTotalStrokes match, and (when available) an independent hzbishun stroke-count
match.  No character is substituted with another character's data.

Run with --check to verify the checkout without network access.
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
CVDICT_DATA = ROOT / "data/cvdict-vi-2024-tones-122523.json"
OUT_DIR = ROOT / "data/stroke-data/v2.0.1"
SELECTION_FILE = ROOT / "tools/animcjk_additions.json"

DATA_VERSION = "2.0.1"
PACKAGE_URL = f"https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-{DATA_VERSION}.tgz"
PACKAGE_INTEGRITY = "sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg=="

ANIMCJK_REPO = "https://github.com/parsimonhi/animCJK"
ANIMCJK_COMMIT = "5bcfadee2ecdea8f87bea22fef6985017b116191"
ANIMCJK_FILES = {
    "animcjk-hans": "graphicsZhHans.txt",
    "animcjk-hant": "graphicsZhHant.txt",
}
ANIMCJK_URLS = {
    source: f"https://raw.githubusercontent.com/parsimonhi/animCJK/{ANIMCJK_COMMIT}/{name}"
    for source, name in ANIMCJK_FILES.items()
}

EXPECTED_HSK_RECORDS = 11000
EXPECTED_HSK_CHARS = 3088
EXPECTED_CVDICT_RECORDS = 122523
EXPECTED_CVDICT_CHARS = 14398

HANZI_RE = re.compile(r"[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\U00020000-\U0002FA1F]")
META_FILES = {
    "SHA256SUMS",
    "manifest.json",
    "ATTRIBUTION.txt",
    "ARPHICPL.TXT",
    "ANIMCJK-ADDITIONS.json",
}


def codepoint(char: str) -> str:
    return f"{ord(char):04X}"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def load_hsk_chars() -> set[str]:
    payload = json.loads(HSK_DATA.read_text(encoding="utf-8"))
    records = payload.get("records")
    if not isinstance(records, list) or len(records) != EXPECTED_HSK_RECORDS:
        raise SystemExit(f"HSK snapshot must contain {EXPECTED_HSK_RECORDS} records")
    chars: set[str] = set()
    for record in records:
        chars.update(HANZI_RE.findall(str(record.get("word", ""))))
    if len(chars) != EXPECTED_HSK_CHARS:
        raise SystemExit(f"expected {EXPECTED_HSK_CHARS} unique HSK Hanzi, found {len(chars)}")
    return chars


def load_cvdict_chars() -> set[str]:
    payload = json.loads(CVDICT_DATA.read_text(encoding="utf-8"))
    if not isinstance(payload, list) or len(payload) != EXPECTED_CVDICT_RECORDS:
        raise SystemExit(f"CVDICT snapshot must contain {EXPECTED_CVDICT_RECORDS} records")
    chars: set[str] = set()
    for row in payload:
        if not isinstance(row, list) or len(row) < 4:
            continue
        for value in (row[0], row[1]):
            chars.update(HANZI_RE.findall(str(value or "")))
    if len(chars) != EXPECTED_CVDICT_CHARS:
        raise SystemExit(f"expected {EXPECTED_CVDICT_CHARS} unique CVDICT Hanzi, found {len(chars)}")
    return chars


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


def read_bytes(source: Path | None, url: str, label: str) -> bytes:
    if source is not None:
        return source.read_bytes()
    with urllib.request.urlopen(url, timeout=120) as response:
        return response.read()


def read_tarball(tarball: Path | None) -> bytes:
    data = read_bytes(tarball, PACKAGE_URL, "hanzi-writer-data")
    digest = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if digest != PACKAGE_INTEGRITY:
        raise SystemExit("source tarball integrity mismatch")
    return data


def read_package(tarball: Path | None) -> tuple[dict[str, bytes], bytes]:
    payload = read_tarball(tarball)
    archive = tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz")
    package: dict[str, bytes] = {}
    for member in archive.getmembers():
        if not member.name.startswith("package/") or not member.name.endswith(".json"):
            continue
        name = member.name[len("package/") : -len(".json")]
        if len(name) != 1:
            continue
        data = archive.extractfile(member).read()
        validate_char_data(json.loads(data.decode("utf-8")), f"package/{name}.json")
        package[name] = data
    license_bytes = archive.extractfile("package/ARPHICPL.TXT").read()
    if not package:
        raise SystemExit("source package contains no single-character JSON files")
    return package, license_bytes


def load_selection() -> dict:
    payload = json.loads(SELECTION_FILE.read_text(encoding="utf-8"))
    entries = payload.get("characters")
    if not isinstance(entries, list) or not entries:
        raise SystemExit("AnimCJK selection is empty")
    seen: set[str] = set()
    for entry in entries:
        char = entry.get("char")
        if not isinstance(char, str) or len(char) != 1 or not HANZI_RE.fullmatch(char):
            raise SystemExit(f"invalid AnimCJK selection character: {char!r}")
        if char in seen:
            raise SystemExit(f"duplicate AnimCJK selection character: {char}")
        seen.add(char)
        if entry.get("source") not in ANIMCJK_FILES:
            raise SystemExit(f"invalid AnimCJK source for {char}: {entry.get('source')!r}")
        if not isinstance(entry.get("strokes"), int) or entry["strokes"] < 1:
            raise SystemExit(f"invalid stroke count for {char}")
    if payload.get("characterCount") != len(entries):
        raise SystemExit("AnimCJK selection characterCount mismatch")
    return payload


def load_animcjk(path: Path | None, source: str, expected_sha: str, wanted: set[str]) -> dict[str, dict]:
    data = read_bytes(path, ANIMCJK_URLS[source], source)
    if sha256_bytes(data) != expected_sha:
        raise SystemExit(f"{source}: pinned source hash mismatch")
    records: dict[str, dict] = {}
    for line in data.decode("utf-8").splitlines():
        if not line.strip():
            continue
        payload = json.loads(line)
        char = payload.get("character")
        if not isinstance(char, str) or len(char) != 1 or char not in wanted:
            continue
        record = {"strokes": payload.get("strokes"), "medians": payload.get("medians")}
        if "radStrokes" in payload:
            record["radStrokes"] = payload["radStrokes"]
        validate_char_data(record, f"{source}:{char}")
        records[char] = record
    return records


def checksum_text(files: dict[str, bytes]) -> bytes:
    lines = [
        f"{sha256_bytes(files[char])}  {codepoint(char)}.json"
        for char in sorted(files, key=ord)
    ]
    return ("\n".join(lines) + "\n").encode("utf-8")


def canonical_checksum_hash(files: dict[str, bytes], chars: set[str]) -> str:
    lines = [
        f"{sha256_bytes(files[char])}  {codepoint(char)}.json"
        for char in sorted(chars, key=ord)
        if char in files
    ]
    return sha256_bytes(("\n".join(lines) + "\n").encode("utf-8"))


def attribution_text(manifest: dict) -> str:
    animcjk = manifest["animcjk"]
    return f"""Hanzi stroke data for Học Tiếng Trung BVT
Package: hanzi-writer-data {DATA_VERSION}
Source: {PACKAGE_URL}
Integrity: {PACKAGE_INTEGRITY}
Upstream data: Make Me a Hanzi (https://github.com/skishore/makemeahanzi)
License: Arphic Public License (see ARPHICPL.TXT)
Package files: {manifest['packageCharacterCount']} JSON files, copied byte-for-byte from the pinned npm package.
AnimCJK additions: {manifest['animcjkCharacterCount']} JSON files, converted from {animcjk['repo']} at commit {animcjk['commit']}.
AnimCJK license: Arphic Public License; see {animcjk['licenseFile']} and ANIMCJK-ADDITIONS.json.
Selection: only characters present in CVDICT/HSK, absent from hanzi-writer-data, with valid strokes/medians and stroke counts checked against Unihan and hzbishun.
Scope: {manifest['scopeCharacterCount']} unique Han characters in CVDICT + HSK 3.0; {manifest['characterCount']} have local stroke data, {manifest['unsupportedCharacterCount']} remain without a licensed local source.
The library hanzi-writer 3.5.0 is vendored separately under the MIT license.
"""


def generate(tarball: Path | None, force: bool, animcjk_paths: dict[str, Path | None]) -> None:
    hsk_chars = load_hsk_chars()
    cvdict_chars = load_cvdict_chars()
    scope_chars = hsk_chars | cvdict_chars
    package, license_bytes = read_package(tarball)
    selection = load_selection()
    selected_chars = {entry["char"] for entry in selection["characters"]}

    if not selected_chars <= scope_chars:
        raise SystemExit(f"AnimCJK selection has characters outside CVDICT/HSK: {sorted(selected_chars - scope_chars)[:5]}")
    if selected_chars & set(package):
        raise SystemExit(f"AnimCJK selection duplicates package characters: {sorted(selected_chars & set(package))[:5]}")

    sources: dict[str, dict[str, dict]] = {}
    for source in sorted({entry["source"] for entry in selection["characters"]}):
        expected_sha = selection["files"][source.split("-", 1)[1]]["sha256"]
        sources[source] = load_animcjk(animcjk_paths.get(source), source, expected_sha, selected_chars)

    files: dict[str, bytes] = {}
    package_chars = scope_chars & set(package)
    for char in package_chars:
        files[char] = package[char]

    for entry in selection["characters"]:
        char = entry["char"]
        record = sources[entry["source"]].get(char)
        if record is None:
            raise SystemExit(f"{entry['source']} is missing selected character {char}")
        stroke_count = len(record["strokes"])
        if stroke_count != entry["strokes"]:
            raise SystemExit(f"{char}: selected stroke count {entry['strokes']} != source {stroke_count}")
        if entry.get("unihanTotalStrokes") and stroke_count not in entry["unihanTotalStrokes"]:
            raise SystemExit(f"{char}: stroke count {stroke_count} not in Unihan {entry['unihanTotalStrokes']}")
        if entry.get("hzbishunTotalStrokes") and stroke_count != entry["hzbishunTotalStrokes"]:
            raise SystemExit(f"{char}: stroke count {stroke_count} != hzbishun {entry['hzbishunTotalStrokes']}")
        files[char] = json.dumps(record, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

    if len(files) != len(package_chars) + len(selected_chars):
        raise SystemExit("duplicate character between package and AnimCJK sources")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    expected_names = {f"{codepoint(char)}.json" for char in files}
    for path in OUT_DIR.glob("*.json"):
        if path.name not in expected_names and path.name not in META_FILES:
            if not force:
                raise SystemExit(f"unexpected stroke file {path.name}; pass --force to remove it")
            path.unlink()

    for char in sorted(files, key=ord):
        path = OUT_DIR / f"{codepoint(char)}.json"
        data = files[char]
        if path.exists() and path.read_bytes() != data:
            if not force:
                raise SystemExit(f"{path.name} differs from the pinned source; pass --force to replace it")
        path.write_bytes(data)

    (OUT_DIR / "ARPHICPL.TXT").write_bytes(license_bytes)
    (OUT_DIR / "ANIMCJK-ADDITIONS.json").write_text(
        json.dumps(selection, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    checksums = checksum_text(files)
    (OUT_DIR / "SHA256SUMS").write_bytes(checksums)

    total_bytes = sum(len(data) for data in files.values())
    manifest = {
        "dataVersion": DATA_VERSION,
        "source": PACKAGE_URL,
        "sourceIntegrity": PACKAGE_INTEGRITY,
        "license": "Arphic Public License (ARPHICPL.TXT)",
        "characterCount": len(files),
        "packageCharacterCount": len(package_chars),
        "animcjkCharacterCount": len(selected_chars),
        "totalBytes": total_bytes,
        "checksumsFile": "SHA256SUMS",
        "checksumsSha256": sha256_bytes(checksums),
        "hskSnapshot": "data/hsk-3.0-cti-2026-12-05.json",
        "hskCharacterCount": len(hsk_chars),
        "hskChecksumsSha256": canonical_checksum_hash(files, hsk_chars),
        "cvdictSnapshot": "data/cvdict-vi-2024-tones-122523.json",
        "cvdictUniqueCharacterCount": len(cvdict_chars),
        "scopeCharacterCount": len(scope_chars),
        "unsupportedCharacterCount": len(scope_chars) - len(files),
        "supportedCodepoints": [codepoint(char) for char in sorted(files, key=ord)],
        "animcjk": {
            "source": "AnimCJK",
            "repo": ANIMCJK_REPO,
            "commit": ANIMCJK_COMMIT,
            "license": "Arphic Public License",
            "licenseFile": selection["licenseFile"],
            "files": selection["files"],
            "selectionFile": "ANIMCJK-ADDITIONS.json",
            "selectionCriteria": selection["selectionCriteria"],
            "characterCount": len(selected_chars),
        },
        "generatedAt": date.today().isoformat(),
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (OUT_DIR / "ATTRIBUTION.txt").write_text(attribution_text(manifest), encoding="utf-8")
    check()
    print(
        f"generated {len(files)} files ({len(package_chars)} package + {len(selected_chars)} AnimCJK), "
        f"{total_bytes} bytes in {OUT_DIR.relative_to(ROOT)}"
    )


def check() -> None:
    hsk_chars = load_hsk_chars()
    cvdict_chars = load_cvdict_chars()
    scope_chars = hsk_chars | cvdict_chars
    selection = load_selection()
    selected_chars = {entry["char"] for entry in selection["characters"]}
    manifest = json.loads((OUT_DIR / "manifest.json").read_text(encoding="utf-8"))
    expected = {chr(int(cp, 16)) for cp in manifest.get("supportedCodepoints", [])}
    if len(expected) != len(manifest.get("supportedCodepoints", [])):
        raise SystemExit("manifest supportedCodepoints contains duplicates")
    if not expected <= scope_chars:
        raise SystemExit(f"manifest contains characters outside CVDICT/HSK: {sorted(expected - scope_chars)[:5]}")
    if not selected_chars <= expected:
        raise SystemExit(f"AnimCJK selection is missing from supported set: {sorted(selected_chars - expected)[:5]}")

    present = {path.name for path in OUT_DIR.iterdir() if path.is_file()}
    json_files = {name for name in present if name.endswith(".json") and name not in META_FILES}
    expected_names = {f"{codepoint(char)}.json" for char in expected}
    if json_files != expected_names:
        missing = sorted(expected_names - json_files)
        extra = sorted(json_files - expected_names)
        raise SystemExit(f"file set mismatch: missing={missing[:5]} extra={extra[:5]}")
    unknown = present - expected_names - META_FILES
    if unknown:
        raise SystemExit(f"unexpected files: {sorted(unknown)}")

    checksums_bytes = (OUT_DIR / "SHA256SUMS").read_bytes()
    lines = checksums_bytes.decode("utf-8").splitlines()
    if len(lines) != len(expected):
        raise SystemExit(f"SHA256SUMS has {len(lines)} entries, expected {len(expected)}")
    hash_by_name: dict[str, str] = {}
    total_bytes = 0
    for line in lines:
        digest, name = line.split("  ", 1)
        if not re.fullmatch(r"[0-9A-F]{4,6}\.json", name):
            raise SystemExit(f"invalid stroke filename {name}")
        char = chr(int(name[:-5], 16))
        if char not in expected:
            raise SystemExit(f"unexpected checksum entry {name}")
        data = (OUT_DIR / name).read_bytes()
        if sha256_bytes(data) != digest:
            raise SystemExit(f"checksum mismatch for {name}")
        validate_char_data(json.loads(data.decode("utf-8")), name)
        hash_by_name[name] = digest
        total_bytes += len(data)

    if manifest.get("characterCount") != len(expected):
        raise SystemExit("manifest characterCount mismatch")
    if manifest.get("packageCharacterCount", 0) + manifest.get("animcjkCharacterCount", 0) != len(expected):
        raise SystemExit("manifest source counts do not add up")
    if manifest.get("animcjkCharacterCount") != len(selected_chars):
        raise SystemExit("manifest animcjkCharacterCount mismatch")
    if manifest.get("totalBytes") != total_bytes:
        raise SystemExit("manifest totalBytes mismatch")
    if manifest.get("checksumsSha256") != sha256_bytes(checksums_bytes):
        raise SystemExit("manifest checksumsSha256 mismatch")
    if manifest.get("dataVersion") != DATA_VERSION:
        raise SystemExit("manifest dataVersion mismatch")
    if manifest.get("scopeCharacterCount") != len(scope_chars):
        raise SystemExit("manifest scopeCharacterCount mismatch")
    if manifest.get("cvdictUniqueCharacterCount") != len(cvdict_chars):
        raise SystemExit("manifest cvdictUniqueCharacterCount mismatch")
    if manifest.get("hskCharacterCount") != len(hsk_chars):
        raise SystemExit("manifest hskCharacterCount mismatch")
    if manifest.get("unsupportedCharacterCount") != len(scope_chars) - len(expected):
        raise SystemExit("manifest unsupportedCharacterCount mismatch")

    hsk_names = {f"{codepoint(char)}.json" for char in hsk_chars}
    hsk_lines = [
        f"{hash_by_name[name]}  {name}"
        for name in sorted(hsk_names)
        if name in hash_by_name
    ]
    hsk_hash = sha256_bytes(("\n".join(hsk_lines) + "\n").encode("utf-8"))
    if manifest.get("hskChecksumsSha256") != hsk_hash:
        raise SystemExit("HSK baseline checksum mismatch")
    if len(hsk_lines) != len(hsk_chars):
        raise SystemExit("HSK baseline is missing characters")

    stored_selection = json.loads((OUT_DIR / "ANIMCJK-ADDITIONS.json").read_text(encoding="utf-8"))
    if stored_selection != selection:
        raise SystemExit("ANIMCJK-ADDITIONS.json does not match tools/animcjk_additions.json")
    for entry in selection["characters"]:
        name = f"{codepoint(entry['char'])}.json"
        data = json.loads((OUT_DIR / name).read_text(encoding="utf-8"))
        if len(data["strokes"]) != entry["strokes"]:
            raise SystemExit(f"{name}: stroke count does not match selection metadata")

    for name in ("ATTRIBUTION.txt", "ARPHICPL.TXT"):
        path = OUT_DIR / name
        if not path.is_file() or path.stat().st_size == 0:
            raise SystemExit(f"missing license/metadata file {name}")
    attribution = (OUT_DIR / "ATTRIBUTION.txt").read_text(encoding="utf-8")
    for marker in ("hanzi-writer-data 2.0.1", "AnimCJK", "Arphic Public License", "Make Me a Hanzi"):
        if marker not in attribution:
            raise SystemExit(f"ATTRIBUTION.txt is missing {marker!r}")
    arphic = (OUT_DIR / "ARPHICPL.TXT").read_text(encoding="utf-8")
    if "ARPHIC PUBLIC LICENSE" not in arphic:
        raise SystemExit("ARPHICPL.TXT is not the Arphic Public License")
    if manifest.get("animcjk", {}).get("commit") != ANIMCJK_COMMIT:
        raise SystemExit("manifest AnimCJK commit mismatch")

    print(
        f"PASS: {len(expected)} files ({len(hsk_chars)} HSK baseline, {len(selected_chars)} AnimCJK), "
        f"{total_bytes} bytes, checksums, manifest and attribution verified"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the existing checkout only")
    parser.add_argument("--tarball", type=Path, help="use a local hanzi-writer-data tarball")
    parser.add_argument("--animcjk-hans", type=Path, help="use a local AnimCJK graphicsZhHans.txt")
    parser.add_argument("--animcjk-hant", type=Path, help="use a local AnimCJK graphicsZhHant.txt")
    parser.add_argument("--force", action="store_true", help="replace differing or unexpected stroke files")
    args = parser.parse_args()
    if args.check:
        check()
    else:
        generate(
            args.tarball,
            args.force,
            {"animcjk-hans": args.animcjk_hans, "animcjk-hant": args.animcjk_hant},
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
