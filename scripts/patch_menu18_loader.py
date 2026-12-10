#!/usr/bin/env python3
from pathlib import Path
import sys
p = Path(sys.argv[1] if len(sys.argv) > 1 else "site/index.html")
t = p.read_text(encoding="utf-8")
needle = "function loadEmbeddedCompanion(){"
start = t.find(needle)
if start < 0:
    print("loadEmbeddedCompanion not found")
    sys.exit(0)
end = t.find("\nfunction ", start + 1)
if end < 0:
    print("end not found")
    sys.exit(0)
new_fn = (
    "function loadEmbeddedCompanion(){\n"
    " const frame=$('companion-frame');\n"
    " if(!frame||frame.dataset.embeddedLoaded==='true')return;\n"
    " frame.dataset.embeddedLoaded='true';\n"
    " frame.src='./menu18.html?v=20261210m18c';\n"
    "}\n"
)
p.write_text(t[:start] + new_fn + t[end:], encoding="utf-8")
print("patched loadEmbeddedCompanion -> menu18.html")
