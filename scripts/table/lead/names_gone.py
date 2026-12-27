"""Names in quotes that src/cards held in what is deployed (origin/main) and holds nowhere any more, counted as the deploy counts them.

    python scripts/table/lead/names_gone.py          one line a file, then the sum; exit 1 over 30, which the deploy refuses

Any name counts, a card's or not. A card that leaves a deck or a pack stays in the code: matches that hold it need it.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

TREE, MOST = Path(__file__).resolve().parents[3], 30


def git(*said: str) -> str:
    return subprocess.run(["git", *said], cwd=TREE, capture_output=True, text=True, check=True).stdout


def names(text: str) -> set[str]:
    quoted = {a or b for a, b in re.findall(r'''"((?:[^"\\\n]|\\.){3,60})"|'((?:[^'\\\n]|\\.){3,60})\'''', text)}
    return {t for t in quoted if re.fullmatch(r"[A-Z][\w’'\-]*(?:[ ,:&!?.—-]+[\w’'\-!]+)*[!?.]?", t)}


here = set().union(*(names(p.read_text(encoding="utf-8")) for p in (TREE / "src/cards").rglob("*") if p.suffix in (".py", ".json") and "/custom/" not in str(p)))
total = 0
for line in git("diff", "--name-only", "--no-renames", "--diff-filter=MD", "origin/main", "--", "src/cards").splitlines():
    if line.endswith((".py", ".json")) and (gone := sorted(names(git("show", f"origin/main:{line}")) - here)):
        total += len(gone)
        print(f"{line}: {len(gone)} gone: {', '.join(gone)[:300]}")
print(total, "names gone from all of src/cards")
sys.exit(total > MOST)
