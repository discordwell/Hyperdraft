"""Compile the games' plain-data cores and the players on them with mypyc: the same source, some four times as fast.

    python scripts/compile_cores.py OUT [GAME...]      leaves the compiled modules under OUT, laid out as the source is

The image is built with them (Dockerfile); where they are missing the same files run as plain Python. Python takes a compiled
module before the source beside it, so in a tree you edit they would hide what you change.
Needs mypy, setuptools and a C compiler.
"""
from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
#: Modules that call each other are compiled together.
CORES = {
    "hearthstone": ["src/engine/hearthstone_core.py", "src/ai/hearthstone/bot.py", "src/ai/hearthstone/judge.py",
                    "src/ai/hearthstone/master.py"],
    "draft": ["src/engine/draft_core.py", *(f"src/ai/draft/{part}.py" for part in ("value", "combat", "judge", "bot", "quick", "player"))],
}
#: What mypy says about Optionals and tables of functions; at run time the compiled code checks these as Python does.
LET_BE = ("operator", "index", "union-attr", "misc", "arg-type", "call-overload", "assignment", "attr-defined", "var-annotated",
          "return-value")


def compiled(modules: list[str], out: Path) -> None:
    with tempfile.TemporaryDirectory() as empty:
        tree = Path(empty)
        for module in modules:
            at = tree / module
            at.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(ROOT / module, at)
            for package in list(at.relative_to(tree).parents)[:-1]:
                (tree / package / "__init__.py").touch()
        subprocess.run(["mypyc", "--ignore-missing-imports", *(f"--disable-error-code={code}" for code in LET_BE), *modules],
                       cwd=tree, check=True)
        shutil.rmtree(tree / "build", ignore_errors=True)
        for made in tree.rglob("*.so"):
            to = out / made.relative_to(tree)
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(made, to)


if __name__ == "__main__":
    for name in sys.argv[2:] or CORES:
        compiled(CORES[name], Path(sys.argv[1]).resolve())
        print(name, "compiled")
