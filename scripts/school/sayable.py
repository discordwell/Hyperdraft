"""How much of what learners give away goes against a rule that can be put in words, and how much does no rule name?

    python scripts/school/sayable.py RUN [--ways none] [--cores 4]

Every open turn's cost (``measure.py``), and beside it whether what was played there broke one of the beliefs that tested true, or followed one that tested false.
"""
from __future__ import annotations

import argparse
import importlib
import json
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any

import claims
import run as school
from bank import told
from curve import OPEN
from measure import decisions

from src.table.match import Match


def proven(folder: Path) -> tuple[set[str], set[str]]:
    """The beliefs that tested true, and those that tested false."""
    quick, whole = ({c["id"]: c for c in school.read(folder / name) or ()} for name in ("claims.json", "claims-end.json"))
    whole = whole or quick  # a game of ``measure.LONG`` is tested by whole matches only
    said = {id: claims.both(quick[id], whole[id])["verdict"] for id in quick if id in whole}
    return {i for i, v in said.items() if v == "true"}, {i for i, v in said.items() if v == "false"}


def one(job: tuple[str, list[str], list[str]]) -> list[dict[str, Any]]:
    """Each open turn's first decision: what it cost, and which rules it broke."""
    path, good, bad = Path(job[0]), set(job[1]), set(job[2])
    kept, rows = school.read(path), {r["n"]: r for r in school.read(path.with_name(f"{path.stem}.cost.json"))}
    setup = school.setup_of(kept)
    rules = [c for c in importlib.import_module(f"claims_{setup.game}").CLAIMS if not c.start and c.id in good | bad]
    match, out, seen = Match("sayable", setup), [], set()
    for n, (game, line) in enumerate(decisions(match, kept["log"])):
        r = rows.get(n)
        if r is None or r["phase"] == "mulligan" or r["turn"] in seen:
            continue
        seen.add(r["turn"])
        if not OPEN[0] <= r["best"] <= OPEN[1]:
            continue
        board = match.rules.board(game, match.guest)
        t, moves = claims.Turn(board, setup.decks[1 - setup.guest]), told(match.rules, board, line)
        spoke = [c.id for c in rules if c.when(t) and c.follows(t, moves) is not None]
        broke = [c.id for c in rules if c.when(t) and (does := c.follows(t, moves)) is not None and does == (c.id in bad)]
        out.append({"cost": r["cost"], "broke": broke, "spoke": spoke, "parts": r["parts"]})
    return out


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--ways", default="none")
    p.add_argument("--cores", type=int, default=4)
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    good, bad = map(sorted, proven(folder))
    jobs = [(str(path), good, bad) for own in school.learners(folder) if own.name.rpartition("-")[0] in a.ways.split(",") for k, path, _ in school.matches(own)
            if path.with_name(f"{k}.cost.json").exists()]
    with ProcessPoolExecutor(a.cores) as pool:
        turns = [t for some in pool.map(one, jobs, chunksize=4) for t in some]
    school.write(folder / f"sayable-{a.ways}.json", json.dumps(turns))
    whole = sum(t["cost"] for t in turns)
    broke = [t for t in turns if t["broke"]]
    print(f"{len(turns)} turns, {whole / len(turns):.2f} given away each; {len(broke)} broke a rule ({100 * len(broke) // len(turns)}%), {sum(t['cost'] for t in broke) / max(1, len(broke)):.2f} each; "
          f"the others {sum(t['cost'] for t in turns if not t['broke']) / max(1, len(turns) - len(broke)):.2f} each")
    print(f"of all that was given away, {100 * sum(t['cost'] for t in broke) / whole:.0f}% lies in turns that broke a rule")
    by: dict[str, list[float]] = defaultdict(list)
    for t in turns:
        for id in t["broke"]:
            by[id].append(t["cost"])
    for id, costs in sorted(by.items(), key=lambda x: -sum(x[1]))[:18]:
        kept = [t["cost"] for t in turns if id in t["spoke"] and id not in t["broke"]]
        print(f"  {id:>20}: broken {len(costs):4} times of {len(costs) + len(kept):4}, {sum(costs) / len(costs):5.1f} given away each; {sum(kept) / max(1, len(kept)):5.1f} where it was kept")


if __name__ == "__main__":
    main()
