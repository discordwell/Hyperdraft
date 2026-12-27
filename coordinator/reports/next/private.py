"""private.py FILE...   Runs save-all's two patterns (keys; machines, addresses, private places) over files, line by line. Prints every hit; exit 1 if there is one."""
import re
import sys
from pathlib import Path

source = (Path.home() / "coordinator/bin/save-all").read_text()
space = {"re": re}
start, end = source.index("SECRET = re.compile("), source.index("MAIL_OK")
exec(source[start:end], space)
EXTRA = re.compile(r"\bdiscordwell\.com|\bHermetian\b|\b[Bb]oat\b|~/tools\b|~/lab\b|~/wt\b|~/bin\b|~/pictures\b|~/Hyperdraft\b|\bBRIEF\b|yardkit|\bharness\b")
hit = 0
for name in sys.argv[1:]:
    for n, line in enumerate(Path(name).read_text(errors="replace").splitlines(), 1):
        for kind, pattern in (("KEY", space["SECRET"]), ("PLACE", space["PLACE"]), ("look", EXTRA)):
            for m in pattern.finditer(line):
                hit = 1
                print(f"{name}:{n}: {kind}: {m[0]!r}: {line.strip()[:140]}")
sys.exit(hit)
