"""Compile the games' plain-data cores and the players on them with mypyc: the same source, some four times as fast.

    python scripts/compile_cores.py OUT [GAME...]     leaves the compiled modules under OUT, laid out as the source is
    python scripts/compile_cores.py --try             plays a match with those laid into this tree, and takes them out if it fails

The image is built with them (Dockerfile); where they are missing the same files run as plain Python. Python takes a compiled
module before the source beside it, so in a tree you edit they would hide what you change.
Needs mypy, setuptools and a C compiler; ``--try`` does not.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
#: Modules that call each other are compiled together. The Dockerfile copies them into its stage ``cores``.
CORES = {
    "hearthstone": ["src/engine/hearthstone_core.py", "src/ai/hearthstone/judge.py", "src/ai/hearthstone/win.py", "src/ai/hearthstone/bot.py"],
    "yugioh": ["src/engine/yugioh_core.py", "src/ai/yugioh/sense.py", "src/ai/yugioh/judge.py", "src/ai/yugioh/win.py", "src/ai/yugioh/bot.py", "src/ai/yugioh/guide.py"],
    "draft": ["src/engine/draft_core.py", *(f"src/ai/draft/{part}.py" for part in ("value", "combat", "judge", "bot", "sure", "quick", "drafter"))],
    "finance": ["src/engine/finance_core.py", *(f"src/ai/finance/{part}.py" for part in ("worth", "judge", "search", "win", "mind"))],
    "kindling": ["src/engine/kindling_core.py", *(f"src/ai/kindling/{part}.py" for part in ("judge", "quick", "win", "bot"))],
    "minecraft": ["src/engine/minecraft_core.py", "src/ai/minecraft/win.py", "src/ai/minecraft/bot.py"],
    "depths": ["src/engine/depths_core.py", "src/ai/depths/judge.py", "src/ai/depths/win.py", "src/ai/depths/think.py"],
    "clankers": ["src/engine/clankers_core.py", "src/ai/clankers/judge.py", "src/ai/clankers/win.py", "src/ai/clankers/bot.py"],
    "scp": ["src/engine/scp_core.py", *(f"src/ai/scp/{part}.py" for part in ("value", "quick", "win", "bot", "read"))],
    "pokemon": ["src/engine/pokemon_core.py", *(f"src/ai/pokemon/{part}.py" for part in ("facts", "value", "policy", "think", "win"))],
    "mtg": ["src/ai/mtg/combat.py"],
}
#: What mypy says about Optionals and tables of functions; at run time the compiled code checks these as Python does.
LET_BE = ("operator", "index", "union-attr", "misc", "arg-type", "call-overload", "assignment", "attr-defined", "var-annotated",
          "return-value", "func-returns-value")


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


MATCH = """
import importlib, json, signal, sys
from collections import defaultdict
from src.ai.core import bench
from src.table.game import Setup, table_game
from src.table.match import Match
r = importlib.import_module(f"src.ai.{sys.argv[1]}.registry")
a, b = r.pairings()[0]
# A visiting AI's look at its turn: the match is copied, dealt again and played on.
rules = table_game(sys.argv[1])
seated = [(n, rules.deal(Setup(sys.argv[1], (a, b), None, "regular", 1, guest=n))) for n in (0, 1)]
dealt, seat = next((d, d.seats[n]) for n, d in seated if rules.port.decision(d.game).seat == d.seats[n])
for line in rules.lines(dealt.game, seat, a, 1.0, 1):
    rules.try_line(dealt.game, seat, line, 1)
# A deploy in the middle of a match: every position is written down and stood up again (src/table/keep.py).
match, n = Match("0" * 16, Setup(sys.argv[1], (a, b), None, "regular", 1)), 0
while match.foe_step() and n < 60:
    kept, n = json.loads(json.dumps(match.written()[1])), n + 1
    if rules.position(rules.stand_up(kept, dealt.game))["position"] != kept["position"]:
        sys.exit("a position comes back as another")
def play(level):
    return r.play(r.build_match(1, a, b, r.BOTS[level](1, a), r.BOTS[level](2, b)), r.CAPS, bench.Meter("ab", defaultdict(list))).winner
said = f"{sys.argv[1]} plays: {play('regular')}"
class Enough(BaseException): pass
def enough(*_): raise Enough
# Hard thinks with parts that Regular never calls (2026-12-24: the draft's crashed compiled, and only there). It plays for a while.
signal.signal(signal.SIGALRM, enough)
signal.alarm(HARD_S)
try:
    said += f", on Hard {play('hard')}"
except Enough:
    said += ", on Hard for a while"
signal.alarm(0)
print(said)
"""
HARD_S = 15
AT_ONCE = 4


def tried() -> None:
    """The files beside a core change too: what compiled may still not run with them (2026-12-22: no card could be made)."""
    with ThreadPoolExecutor(min(AT_ONCE, os.cpu_count() or 1)) as side_by_side:
        ran = list(side_by_side.map(lambda name: subprocess.run([sys.executable, "-c", f"HARD_S = {HARD_S}{MATCH}", name], cwd=ROOT).returncode, CORES))
    for failed, (name, modules) in zip(ran, CORES.items()):
        if failed:
            print(name, "does not run compiled: plain Python it is")
            for module in modules:
                for made in (ROOT / module).parent.glob(f"{Path(module).stem}.*.so"):
                    made.unlink()


if __name__ == "__main__":
    if sys.argv[1] == "--try":
        tried()
        sys.exit()
    for name in sys.argv[2:] or CORES:
        try:
            compiled(CORES[name], Path(sys.argv[1]).resolve())
            print(name, "compiled")
        except (subprocess.CalledProcessError, FileNotFoundError) as why:  # this game only: the others keep theirs
            print(name, "does not compile: plain Python it is.", why)
