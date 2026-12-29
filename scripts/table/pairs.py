"""How every pairing of a game's decks stands under several rules: the same deals under each, our own bots on both seats.

    python scripts/table/pairs.py kindling 4a1059cd6d^ 4a1059cd6d HEAD --kind hh --seconds 1500 --out ~/data --first 0

Each commit's rules are laid out apart and compiled. Every pairing of two different decks is dealt in both seat orders, round after round, and every rule plays the same rounds; a commit may read COMMIT+NAME, with
``OUT/NAME.patch`` laid over it. A line stands for a finished match in ``OUT/<commit>.<kind>.<first>.jsonl``, and further runs with other ``--first`` add rounds. ``--page`` only reads what lies there: what each deck and
each pairing wins of 100 with its 95% margin, and how many of the deals both rules played turned either way.
"""
from __future__ import annotations

import argparse
import io
import json
import math
import subprocess
import sys
import tarfile
import tempfile
import time
from collections import defaultdict
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parents[2]


def play(root: str, game: str, kind: str, first: int, until: float, nth: int, of: int, out: str, touched: set[str]) -> None:
    """In a process of its own: the rules are those that lie under ``root``."""
    sys.path[:0] = [root, f"{root}/scripts/table"]
    import count
    from src.ai.core import bench
    rules, registry, n = count.table_game(game), bench.load(game), 0
    if kind == "qq":  # Kindling's Hard at a fifth of its time, which gives nearly Hard's table (docs/cards/kin.md)
        from dataclasses import replace
        from src.ai.kindling.bot import HARD, Bot
        registry.BOTS["hard"], kind = (lambda seed, deck: lambda seat: Bot(seat, replace(HARD, turns=24, deals=4, again=16), count.bot_rng(seed))), "hh"
    pairs, round_ = [p for p in count.pairs(registry, rules) if not touched or touched & {*p}], first
    with open(out, "w") as f:
        while time.time() < until:
            for pair in pairs:
                n += 1
                if n % of == nth and time.time() < until:
                    r = count.play(registry, rules, {"decks": pair, "kind": kind, "round": round_, "judged": False}, 77)
                    f.write(json.dumps({k: r.get(k) for k in ("decks", "round", "winner", "error")}) + "\n")
                    f.flush()
            round_ += 1


def margin(won: float, n: int) -> str:
    p = won / n
    return f"{100 * p:5.1f} ±{196 * math.sqrt(max(p * (1 - p), 0.0001) / n):3.1f}"


def page(folder: Path, commits: list[str], kind: str, touched: set[str]) -> None:
    lines = {c: {(tuple(r["decks"]), r["round"]): r["winner"] for f in sorted(folder.glob(f"{c.replace('^', '_')}.{kind}.*.jsonl")) for r in map(json.loads, f.read_text().splitlines())
                 if r["winner"] is not None and not r["error"]} for c in commits}
    for c in commits[1:] if touched else ():  # the others play alike under every rule
        lines[c].update({k: w for k, w in lines[commits[0]].items() if not touched & {*k[0]}})
    decks, of_deck, of_pair = sorted({d for m in lines.values() for pair, _ in m for d in pair}), defaultdict(list), defaultdict(list)
    for c, played in lines.items():
        for (pair, _), winner in played.items():
            for i, d in enumerate(pair):
                of_deck[c, d].append(winner == i), of_pair[c, d, pair[1 - i]].append(winner == i)
    print(f"{kind}: matches " + ", ".join(f"{c} {len(m)}" for c, m in lines.items()))
    for d in decks:
        print(f"  {d:10}" + "".join(f"  {margin(sum(w), len(w))}" for c in commits if (w := of_deck[c, d])))
    for i, a in enumerate(decks):
        for b in decks[i + 1:]:
            print(f"    {a:8} beats {b:8}" + "".join(f"  {margin(sum(w), len(w))}" for c in commits if (w := of_pair[c, a, b])))
    for c in commits[1:]:
        both = lines[commits[0]].keys() & lines[c].keys()
        for d in decks:
            turned = [sum(lines[commits[0]][k] != k[0].index(d) and lines[c][k] == k[0].index(d) for k in both if d in k[0]), sum(lines[commits[0]][k] == k[0].index(d) and lines[c][k] != k[0].index(d) for k in both if d in k[0])]
            print(f"  {commits[0]} to {c}, {d}: {turned[0]} turned to wins, {turned[1]} to losses, of {sum(d in k[0] for k in both)}")


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("game"), p.add_argument("commits", nargs="+")
    p.add_argument("--kind", choices=("rr", "hh", "qq"), default="rr", help="Regular, Hard, or Kindling's Hard at a fifth of its time"), p.add_argument("--seconds", type=float, default=600), p.add_argument("--first", type=int, default=0)
    p.add_argument("--out", type=Path, default=Path("shots/pairs")), p.add_argument("--cores", type=int, default=1, help="processes for each of the commits")
    p.add_argument("--touched", default="", help="the decks whose matches the change can turn (with commas): only theirs are played under the later commits")
    p.add_argument("--narrow", action="store_true", help="play only those under the first commit too")
    p.add_argument("--page", action="store_true"), p.add_argument("--play", nargs=6, help=argparse.SUPPRESS)
    a: Any = p.parse_args()
    touched = {*a.touched.split(",")} - {""}
    if a.play:
        root, until, nth, of, out, only = a.play
        play(root, a.game, a.kind, a.first, float(until), int(nth), int(of), out, touched if only == "touched" else set())
        return 0
    if not a.page:
        a.out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as folder:
            roots = {}
            for c in a.commits:
                root = roots[c] = Path(folder) / c.replace("^", "_")
                commit, _, patch = c.partition("+")
                packed = subprocess.run(["git", "archive", commit, "src", "scripts", "data", "Dockerfile"], cwd=HERE, check=True, capture_output=True).stdout
                tarfile.open(fileobj=io.BytesIO(packed)).extractall(root, filter="data")
                if patch:
                    subprocess.run(["patch", "-p1", "-s", "-i", str((a.out / f"{patch}.patch").resolve())], cwd=root, check=True)
                made = subprocess.run([sys.executable, "scripts/table/lead/cores.py", f"{root}/compiled"], cwd=root, capture_output=True, text=True)
                if made.returncode:
                    print(f"{c}: not compiled, plays slowly\n{made.stdout[-300:]}{made.stderr[-300:]}")
                else:
                    subprocess.run(["cp", "-r", f"{root}/compiled/.", str(root)], check=True)
            until = time.time() + a.seconds
            at_work = [subprocess.Popen(["nice", "-n", "10", sys.executable, str(roots[c] / "../pairs.py"), a.game, c, "--kind", a.kind, "--first", str(a.first), "--touched", a.touched, "--play", str(roots[c]), str(until), str(n), str(a.cores),
                                         str((a.out / f"{c.replace('^', '_')}.{a.kind}.{a.first}-{n}.jsonl").resolve()), "all" if c == a.commits[0] and not a.narrow else "touched"], cwd=roots[c])
                       for c in a.commits for n in range(a.cores) if (Path(folder) / "pairs.py").write_text(Path(__file__).read_text())]
            if any(w.wait() for w in at_work):
                return 1
    page(a.out, a.commits, a.kind, touched)
    return 0


if __name__ == "__main__":
    sys.exit(main())
