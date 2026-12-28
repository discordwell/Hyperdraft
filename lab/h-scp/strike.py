"""strike.py [POINT…]   an x after the number of every point of mine that is mended ("mended in", "lands with theirs" once it has); the named ones too."""
import re, sys
from pathlib import Path
p = Path("~/hands/scp.checked"); out = []
for l in p.read_text().splitlines():
    m = re.match(r"(\w+?\d+)\s*\|\s*(.*)", l)
    out.append(f"{m[1]} x | {m[2]}" if m and (re.search(r"mended in ", m[2]) or m[1] in sys.argv[1:]) else l)
p.write_text("\n".join(out) + "\n")
