"""The Python tests that read the client's sources of these games (what a wiki or a rule says, held against what the page draws), one test a line.

    python scripts/table/lead/reads_client.py scp depths

A change of the client alone can turn them red, so land.sh runs them.
"""
from __future__ import annotations

import ast
import re
import sys
from pathlib import Path

TREE = Path(__file__).resolve().parents[3]
games = "|".join(map(re.escape, sys.argv[1:])) or sys.exit(__doc__)
of = re.compile(rf"games/(?:{games})\b|games[\"']? */ *[\"'](?:{games})[\"']")
for path in sorted((TREE / "tests").rglob("test_*.py")):
    text = path.read_text(encoding="utf-8")
    if not of.search(text):
        continue
    body = ast.parse(text).body

    def says(node: ast.AST) -> bool:
        return bool(of.search(ast.get_source_segment(text, node) or ""))

    held = {t.id for n in body if isinstance(n, ast.Assign) and says(n) for t in n.targets if isinstance(t, ast.Name)}
    held |= {n.name for n in body if isinstance(n, ast.FunctionDef) and not n.name.startswith("test") and says(n)}
    for n in body:
        if isinstance(n, ast.FunctionDef) and n.name.startswith("test") and (says(n) or any(isinstance(x, ast.Name) and x.id in held for x in ast.walk(n))):
            print(f"{path.relative_to(TREE)}::{n.name}")
