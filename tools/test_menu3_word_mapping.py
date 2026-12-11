#!/usr/bin/env python3
"""Verify Menu 18 is retired and Menu 3 keeps its independent CVDICT sentence mapper."""
from pathlib import Path
import json
import re
import sys

if len(sys.argv) != 2:
    raise SystemExit("Usage: test_menu3_word_mapping.py <site/index.html>")

html = Path(sys.argv[1]).read_text(encoding="utf-8")
site_data = Path(sys.argv[1]).resolve().parent / "data/cvdict-vi-2024-tones-122523.json"
source_data = Path(__file__).resolve().parents[1] / "data/cvdict-vi-2024-tones-122523.json"
dataset = site_data if site_data.exists() else source_data
if not dataset.exists():
    raise SystemExit(f"External CVDICT dataset not found: {dataset}")
dictionary = json.loads(dataset.read_text(encoding="utf-8"))
if len(dictionary) < 120_000:
    raise SystemExit(f"Unexpectedly small CVDICT dataset: {len(dictionary)}")

retired_markers = (
    'data-tab="translate-experimental"',
    'id="panel-translate-experimental"',
    'THỬ NGHIỆM',
    'id="homework18-query"',
)
for marker in retired_markers:
    if marker in html:
        raise SystemExit("Retired experimental Menu 18 label remains: " + marker)

retired_menu18_markers = (
    'data-tab="companion"',
    'id="panel-companion"',
    'id="companion-frame"',
    'id="companion-embedded"',
    'AI BOT, BẠN HỌC ĐỒNG HÀNH',
    'id="homework18-query"',
    'id="homework18-results"',
    'id="homework18-status"',
)
for marker in retired_menu18_markers:
    if marker in html:
        raise SystemExit("Retired Menu 18 component remains: " + marker)

menu3_markers = (
    '<section id="panel-translate3"',
    'id="homework3x-query"',
    'async function lookupHomework3x()',
    'async function renderHomework3xCandidates(candidates)',
    'homework3x-candidate',
    'homework3x-modal-backdrop',
    'data-homework3x-speak="zh"',
    'data-homework3x-speak="vi"',
)
for marker in menu3_markers:
    if marker not in html:
        raise SystemExit("Independent Menu 3 component missing: " + marker)

print("Retired Menu 18 absent; Menu 3 keeps independent CVDICT sentence mapping: PASS")
