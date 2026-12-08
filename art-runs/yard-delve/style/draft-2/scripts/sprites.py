"""Matte every generated figure and keepsake into ../sprites/ with the existing tool (codex_image.py matte).

  python3 sprites.py      prints one QC line of JSON a picture
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOL = Path(__file__).resolve().parents[5] / "yard/tools/art/codex_image.py"

for src in sorted((ROOT / "raw").glob("*.png")):
    if not src.name.startswith(("char.", "relic.")):
        continue
    dst = ROOT / "sprites" / src.name
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        continue
    r = subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(dst)], capture_output=True, text=True)
    print(src.name, r.stdout.strip() or r.stderr.strip()[-300:])
