"""From what margin on is the quick answer right? ``dearest.py`` on many lost matches, against the full measure, by the distance between the dearest turn and the next.

    python scripts/school/dearest_margin.py RUN --matches 320 [--cores 8]

Twice: as it is, and with ``PIECE`` taken off for every card that was turned up inside a turn. There the quick player finishes a line that the learner went on with better: over 813 such moments of Nine Fires the best way on was
worth 4.2 +-0.7 more than the quick player had made of it (29 December 2026), so a turn in several pieces is priced that much too high for each.
"""
from __future__ import annotations

import argparse
import json
import random
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any

import dearest
import run as school
from curve import turns

PIECE = 4.2


def priced(rows: list[dict[str, Any]], piece: float) -> dict[int, float]:
    """Each open turn with its price."""
    return {t["turn"]: t["cost"] - piece * (len(t["rows"]) - 1) for t in turns(rows)}


def one(path: str) -> dict[str, Any]:
    kept, full = school.read(Path(path)), school.read(Path(path).with_name(f"{Path(path).stem}.cost.json"))
    return {"match": "/".join(Path(path).parts[-2:]), "full": full, "quick": dearest.costs(school.setup_of(kept), kept["log"], *dearest.SPEEDS["6 and 30"])}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--matches", type=int, default=320)
    p.add_argument("--cores", type=int, default=8)
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    lost = sorted(str(path) for own in school.learners(folder) for k, path, kept in school.matches(own) if not kept["over"]["won"] and path.with_name(f"{k}.cost.json").exists())
    with ProcessPoolExecutor(a.cores) as pool:
        rows = list(pool.map(one, random.Random(9).sample(lost, min(a.matches, len(lost)))))
    school.write(folder / "dearest-margin.json", json.dumps([{"match": r["match"], "quick": [{k: v for k, v in q.items() if k != "parts"} for q in r["quick"]]} for r in rows]))
    for piece in (0.0, PIECE):
        by: dict[str, Counter] = {}
        for r in rows:
            quick, full = priced(r["quick"], piece), priced(r["full"], PIECE)
            if not quick or not full or max(quick.values()) < dearest.SURE:
                continue
            ranked = sorted(quick, key=quick.get, reverse=True)
            apart = quick[ranked[0]] - (quick[ranked[1]] if len(ranked) > 1 else 0.0)
            name = next(f"{lo:2} to {hi}" if hi < 999 else f"{lo} and more" for lo, hi in ((0, 2), (2, 4), (4, 6), (6, 8), (8, 12), (12, 20), (20, 999)) if lo <= apart < hi)
            c = by.setdefault(name, Counter())
            c["all"] += 1
            c["right"] += ranked[0] == max(full, key=full.get)
            c["near"] += full.get(ranked[0], 0.0) >= max(full.values()) - 5
            c["poor"] += full.get(ranked[0], 0.0) < 5
        print(f"{'as it is' if not piece else f'{piece} off for each card turned up'}; margin between the dearest turn and the next, matches, the dearest itself, it or one within 5, one that cost under 5")
        for name in sorted(by, key=lambda n: int(n.split()[0])):
            c = by[name]
            print(f"  {name:>12}  {c['all']:4}  {100 * c['right'] // c['all']:3}%  {100 * c['near'] // c['all']:3}%  {100 * c['poor'] // c['all']:3}%")
        whole = sum(by.values(), Counter())
        print(f"  {'any':>12}  {whole['all']:4}  {100 * whole['right'] // whole['all']:3}%  {100 * whole['near'] // whole['all']:3}%  {100 * whole['poor'] // whole['all']:3}%")


if __name__ == "__main__":
    main()
