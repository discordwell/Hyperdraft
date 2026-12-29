"""The turn that lost the match, found quickly: what a page after a match could name, with no model.

    python scripts/school/dearest.py RUN --matches 48 [--cores 6]        (how fast it is, and how often it names the turn the full measure names)

``dearest`` goes over a match with few deals. For each turn: our search's lines, then the best of them and what was played, in the same deals. A turn costs a fixed number of matches played on, so it can be
worked out while the other side is thinking about its own turn, and the answer is there when the match ends.
"""
from __future__ import annotations

import argparse
import json
import random
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any, Optional, Sequence

import measure
import run as school
from curve import OPEN, turns

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.thinking import weigh

SPEEDS = {"4 and 16": (4, 16), "6 and 30": (6, 30), "12 and 60": (12, 60)}  # deals a line to find the best (twice as many for the better half, and so on), and deals to say what it is worth more
SURE = 6.0  # wins of 100 below which no turn is named: nobody lost the match by it


def costs(setup: Any, log: Sequence[str], find: int, count: int) -> list[dict[str, Any]]:
    """What each of the guest's decisions gave away, roughly; with the seconds it took."""
    rules, out = table_game(setup.game), []
    match, deck = school.no_clock(Match("dearest", setup)), setup.decks[setup.guest]
    for n, (game, line) in enumerate(measure.decisions(match, log)):
        if len(rules.port.legal(game, rules.port.decision(game))) < 2:
            continue
        began, seat, seed = time.process_time(), match.guest, seed_for(setup.seed, f"dearest:{n}", 0)
        board = rules.board(game, seat)
        lines = list(dict.fromkeys([line, *rules.lines(game, seat, deck, measure.SECONDS, seed)]))
        fared = weigh(rules, game, seat, lines, seed, tries=find * len(lines) * max(1, (len(lines) - 1).bit_length()), keep=[line])
        best, cost = fared[0], 0.0
        if not measure.same(best.line, line):
            cost = sum(rules.try_line(game, seat, best.line, seed + 1000 + i) - rules.try_line(game, seat, line, seed + 1000 + i) for i in range(count)) / count
        out.append({"turn": board.get("turn"), "phase": "mulligan" if school.starting(board) else "main", "cost": 100 * cost, "best": 100 * best.mean, "parts": {}, "seconds": time.process_time() - began})
    return out


def dearest(rows: list[dict[str, Any]]) -> Optional[int]:
    """The turn to name, or None."""
    worst = max(turns(rows), key=lambda t: t["cost"], default=None)
    return worst["turn"] if worst and worst["cost"] >= SURE else None


def one(path: str) -> dict[str, Any]:
    kept, full = school.read(Path(path)), school.read(Path(path).with_name(f"{Path(path).stem}.cost.json"))
    true = {t["turn"]: t["cost"] for t in turns(full)}
    out: dict[str, Any] = {"true": true}
    for name, (find, count) in SPEEDS.items():
        rows = costs(school.setup_of(kept), kept["log"], find, count)
        out[name] = {"turn": dearest(rows), "seconds": [r["seconds"] for r in rows]}
    return out


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--matches", type=int, default=48)
    p.add_argument("--cores", type=int, default=6)
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    lost = [str(path) for own in school.learners(folder) for k, path, kept in school.matches(own) if not kept["over"]["won"] and path.with_name(f"{k}.cost.json").exists()]
    with ProcessPoolExecutor(a.cores) as pool:
        rows = [r for r in pool.map(one, random.Random(5).sample(lost, min(a.matches, len(lost)))) if r["true"]]
    school.write(folder / "dearest.json", json.dumps(rows))
    for name in SPEEDS:
        named = [r for r in rows if r[name]["turn"] is not None]
        top = lambda r: max(r["true"], key=r["true"].get)
        right = sum(r[name]["turn"] == top(r) for r in named)
        near = sum(r["true"].get(r[name]["turn"], 0) >= max(r["true"].values()) - 5 for r in named)
        poor = sum(r["true"].get(r[name]["turn"], 0) < 5 for r in named)
        times = sorted(s for r in rows for s in r[name]["seconds"])
        print(f"{name:>10}: names a turn in {len(named)} of {len(rows)}; the dearest {right}, one within 5 of it {near}, one that cost less than 5 {poor}; "
              f"a turn takes {sum(times) / len(times):.2f} s of a core, one in ten more than {times[int(.9 * len(times))]:.2f}")


if __name__ == "__main__":
    main()
