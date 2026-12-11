#!/usr/bin/env python3
"""Regression checks for the three-column banner and non-duplicated dictionary count."""
from pathlib import Path
import sys
if len(sys.argv)!=2: raise SystemExit('Usage: test_brand_header.py <site/index.html>')
h=Path(sys.argv[1]).read_text(encoding='utf-8')
required=[
 'id="bvt-responsive-brand-banner"',
 'BVT_FLAGS_AND_SPLIT_SLOGANS_V3',
 '.topbar .brand{display:grid!important',
 '.topbar .brand-copy>h1{grid-column:2!important;grid-row:1!important',
 '.topbar .brand-slogan>span:first-child{grid-column:1!important;grid-row:2!important',
 '.topbar .brand-slogan>span:last-child{grid-column:3!important;grid-row:2!important',
 'color:#fff!important',
 'HỌC THÊM MỘT NGÔN NGỮ',
 'SỐNG THÊM MỘT CUỘC ĐỜI',
 '@media(max-width:600px)',
]
for x in required:
 if x not in h: raise SystemExit('Brand header marker missing: '+x)
if h.count('class="brand-flag"')!=2: raise SystemExit('Expected exactly two original flags.')
if h.count('class="brand-slogan"')!=1: raise SystemExit('Expected one original slogan container.')
if 'id="count-pill"' in h or 'Tổng số từ vựng:' in h:
 raise SystemExit('Duplicate dictionary total remains in the Menu 1 heading.')
if 'id="dict-status"' not in h or 'window.__menu1DictionaryLoaded=function(count,sourceName)' not in h or 'window.__menu1DictionaryLoadedCount' not in h:
 raise SystemExit('The lower dictionary status no longer reports the loaded vocabulary count.')
if '\\\\n@media' in h or '\\\\n</head>' in h: raise SystemExit('Literal escaped newline corrupted the responsive CSS.')
if 'bvt-brand-banner' in h or 'bvt-brand-flag' in h: raise SystemExit('Duplicate/legacy banner overlay remains.')
print('Centered white title, flags on both sides, left/right slogans below, responsive sizing and a non-duplicated dictionary count: PASS')
