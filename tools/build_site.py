#!/usr/bin/env python3
"""Package the current static GitHub Pages site without embedding the dictionary."""
from __future__ import annotations
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site"
DATASET = Path("data/cvdict-vi-2024-tones-122523.json")


def main() -> int:
    html_path = ROOT / "index.html"
    data_path = ROOT / DATASET
    if not html_path.is_file() or not data_path.is_file():
        print("Thiếu index.html hoặc dataset từ điển đã tách riêng.", file=sys.stderr)
        return 2

    html = html_path.read_text(encoding="utf-8")
    if "./data/cvdict-vi-2024-tones-122523.json" not in html:
        print("index.html chưa tham chiếu dataset CVDICT versioned.", file=sys.stderr)
        return 1
    if 'id="embedded-cvdict-data"' in html:
        print("TỪ CHỐI BUILD: HTML còn nhúng dataset CVDICT lớn.", file=sys.stderr)
        return 1

    try:
        entries = json.loads(data_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"Không đọc được dataset từ điển: {exc}", file=sys.stderr)
        return 1
    if not isinstance(entries, list) or len(entries) < 120_000:
        count = len(entries) if isinstance(entries, list) else "không phải mảng"
        print(f"TỪ CHỐI BUILD: dataset chỉ có {count} mục; cần ít nhất 120.000.", file=sys.stderr)
        return 1

    required_files = (
        "index.html",
        "manifest.webmanifest",
        "sw.js",
        "menu3-pinyin-fix-v42.10.23.js",
        "bvt-ai-chat-widget.js",
        "icon.svg",
        "icon-v41-192.png",
        "icon-v41-512.png",
        "apple-touch-icon-v41.png",
        "robots.txt",
        "sitemap.xml",
        str(DATASET),
        "assets/bvt-ai-chat-widget-logo-transparent.webp",
        "luyen-so/index.html",
    )
    missing = [name for name in required_files if not (ROOT / name).is_file()]
    if missing:
        print("Thiếu tệp bắt buộc: " + ", ".join(missing), file=sys.stderr)
        return 1

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    for name in required_files:
        source = ROOT / name
        target = OUT / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)

    for worker in ("asr-worker.js", "asr-voice-worker.js", "asr-cloudflare-worker.js", "ocr-worker.js"):
        source = ROOT / worker
        if source.is_file():
            shutil.copy2(source, OUT / worker)
    if (ROOT / "audio/pinyin").is_dir():
        (OUT / "audio").mkdir(exist_ok=True)
        shutil.copytree(ROOT / "audio/pinyin", OUT / "audio/pinyin", dirs_exist_ok=True)
    shutil.copytree(ROOT / "luyen-so", OUT / "luyen-so", dirs_exist_ok=True)
    (OUT / ".nojekyll").write_text("", encoding="utf-8")

    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    version = manifest.get("name", "").rsplit("· ", 1)[-1]
    print(f"Đã đóng gói {len(entries):,} mục CVDICT trong JSON riêng.")
    print(f"Phiên bản ứng dụng: {version}.")
    print(f"HTML shell: {(OUT / 'index.html').stat().st_size:,} byte.")
    print(f"JSON từ điển: {(OUT / DATASET).stat().st_size:,} byte.")
    print(f"Artifact thủ công: {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
