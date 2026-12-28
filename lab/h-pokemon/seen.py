"""seen.py MATCH NAME...: in which steps of a kept match a card of that name stood in play or was named, and whose."""
import json
import sys
from pathlib import Path

match, *names = sys.argv[1:]
lines = (Path("~/hands/matches") / f"{match}.steps").read_text().splitlines()
print(len(lines), "lines; first keys:", list(json.loads(lines[0]))[:12] if lines[0].startswith("{") else lines[0][:200])
for i, line in enumerate(lines):
    for name in names:
        if name in line:
            print(i, name, line.count(name), line[:160])
