#!/usr/bin/env python3
"""Fill ../final/ from ../raw/: figures, people, sheets and relics through yard/tools/art/codex_image.py matte (the
existing tool, unchanged), cards and panels copied as they are. A picture already in final/ is left alone."""
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
TOOL = HERE.parents[3] / "yard" / "tools" / "art" / "codex_image.py"
MATTE = ("char.", "person.", "sheet.", "relic.", "bust.")

for raw in sorted((HERE / "raw").glob("*.png")):
    out = HERE / "final" / raw.name
    if out.exists():
        continue
    if raw.name.startswith(MATTE):
        r = subprocess.run([sys.executable, str(TOOL), "matte", str(raw), str(out)], capture_output=True, text=True)
        print(r.stdout.strip()[:160] or r.stderr.strip()[:300])
    else:
        shutil.copy2(raw, out)
        print(f"copied {raw.name}")
