"""Compile the games' plain-data cores and the players on them with mypyc: the same source, some four times as fast.

    python scripts/compile_cores.py OUT [GAME...]     leaves the compiled modules under OUT, laid out as the source is
    python scripts/compile_cores.py --check           plays a match on each compiled game in this tree; takes away the
                                                      compiled modules of one that fails, so that it runs as plain Python

The image is built with them (Dockerfile); where they are missing the same files run as plain Python. Python takes a compiled
module before the source beside it, so in a tree you edit they would hide what you change.
Compiling needs mypy, setuptools and a C compiler.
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
    "hearthstone": ["src/engine/hearthstone_core.py", *(f"src/ai/hearthstone/{part}.py" for part in ("bot", "judge", "master"))],
    "draft": ["src/engine/draft_core.py", *(f"src/ai/draft/{part}.py" for part in ("value", "combat", "judge", "bot", "quick"))],
}
#: What mypy says about Optionals and tables of functions; at run time the compiled code checks these as Python does.
LET_BE = ("operator", "index", "union-attr", "misc", "arg-type", "call-overload", "assignment", "attr-defined", "var-annotated",
          "return-value")
MOVES = 60  # of the match played on a compiled game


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


def play(name: str) -> None:
    """The start of a match of the game's own bots, and one look at the lines a visiting AI gets."""
    sys.path.insert(0, str(ROOT))
    from src.table.game import Setup, table_game
    rules = table_game(name)
    decks = rules.first_match()
    dealt = rules.deal(Setup(name, decks, None, "regular", 1))
    bots = {seat: rules.bot(seat, deck, "regular", n) for n, (seat, deck) in enumerate(zip(dealt.seats, decks))}
    for _ in range(MOVES):
        d = rules.port.decision(dealt.game)
        if d is None or rules.port.outcome(dealt.game) is not None:
            break
        rules.port.apply(dealt.game, bots[d.seat].decide(dealt.game, d, rules.port))
    if (d := rules.port.decision(dealt.game)) is not None:
        for line in rules.lines(dealt.game, d.seat, dict(zip(dealt.seats, decks))[d.seat], 1.0, 1):
            rules.try_line(dealt.game, d.seat, line, 1)


def check() -> None:
    for name, modules in CORES.items():
        made = [so for module in modules for so in (ROOT / module).parent.glob(f"{Path(module).stem}.cpython-*.so")]
        if not made:
            print(name, "runs as plain Python")
        elif subprocess.run([sys.executable, __file__, "--play", name], timeout=300).returncode:
            for so in made:
                so.unlink()
            print(name, "does not play compiled: it runs as plain Python")
        else:
            print(name, "plays compiled")


if __name__ == "__main__":
    if sys.argv[1] == "--check":
        check()
    elif sys.argv[1] == "--play":
        play(sys.argv[2])
    else:
        for name in sys.argv[2:] or CORES:
            try:
                compiled(CORES[name], Path(sys.argv[1]).resolve())
                print(name, "compiled")
            except subprocess.CalledProcessError:
                print(name, "does not compile")
