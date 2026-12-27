"""What plain Python lets pass and the site's compiled rules (mypyc) throw at in the middle of a match. 15 seconds at first, 3 afterwards.

    python scripts/table/lead/kinds.py          prints the lines, exit 1 if there are any

- a list handed to a function that takes a tuple, or the like;
- in a compiled module, a name that is given another kind of thing than it was born with (``got = ()``, then ``got += (x,)``): say what it is
  (``got: tuple = ()``) or take another name;
- the ``__slots__`` of a thing, which a compiled class has not: ``names_of(type(x))`` of src/table/keep.py knows both.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cores import CORES, HANDS, TREE, tools  # noqa: E402

compiled = {module for modules in CORES.values() for module in modules}
found = [f"{path.relative_to(TREE)}:{n}: {line.strip()}" for path in sorted((TREE / "src/table").rglob("*.py"))
         for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1) if re.search(r"[A-Za-z_)]\.__slots__", line)]
cache = HANDS / "mypy" / TREE.name
cache.mkdir(parents=True, exist_ok=True)
looked = subprocess.run([str(tools() / "mypy"), "--cache-dir", str(cache), "--follow-imports=silent", "--ignore-missing-imports", "--no-error-summary",
                         "src/ai", "src/table", *sorted(str(p.relative_to(TREE)) for p in (TREE / "src/engine").glob("*_core.py"))],
                        cwd=TREE, capture_output=True, text=True)
if looked.returncode not in (0, 1):
    sys.exit(f"mypy itself fails:\n{looked.stderr[-1500:]}")
KIND = "list|set|dict|tuple|frozenset"
for line in looked.stdout.splitlines():
    handed = re.search(rf'incompatible type "({KIND}|Generator)\[.*"; expected "({KIND})\[', line)
    born = re.search(r'in assignment \(expression has type "(.*)", variable has type "(.*)"\)', line)
    if handed and handed[1] != handed[2]:
        found.append(line)
    elif born and line.split(":")[0] in compiled and " | None" not in born[1] + born[2] and not born[1].startswith("Callable"):
        found.append(line)
print(*found, sep="\n", end="\n" if found else "")
sys.exit(bool(found))
