"""What a strong hand does with a deck that a newcomer does not, on the same deals.

    python scripts/school/differ.py RUN [--who hard] [--cores 8]        (``who`` sits in the learners' seats; moves of either, for each match, the largest differences first)
"""
from __future__ import annotations

import argparse
import collections
from concurrent.futures import ProcessPoolExecutor
from typing import Any

import run as school
from measure import spread

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match


def what(match: Match, move: Any) -> list[str]:
    """The kind of a move, and with its card."""
    cards = match.board(seat=match.guest)["cards"]
    name = (cards.get(move.source) or {}).get("name") or ""
    aims = [(cards.get(t) or {}) for t in (move.targets or ())]
    at = " at the hero" if move.kind == "attack" and any((c.get("type") or c.get("kind") or "").lower() == "hero" for c in aims) else ""
    return [f"{move.kind}{at}", *([f"{move.kind} {name}"] if name and move.kind != "attack" else [])]


def one(job: tuple[dict[str, Any], str]) -> tuple[dict[str, int], int]:
    """How often each thing was done, and in how many turns."""
    kept, who = job
    setup, did, turns = school.setup_of(kept), collections.Counter(), set()
    rules, match = table_game(setup.game), school.no_clock(Match("differ", setup))
    if who:
        bot = rules.bot(match.guest, setup.decks[setup.guest], who, seed_for(setup.seed, f"same {who}", 0))
        bot.clock = None
    log = iter(kept["log"])
    while match.ended is None and len(match.log) < 3000:
        if match.mover != match.guest:
            if who:
                match.foe_step()
            else:
                id = next(log, None)
                if id is None:
                    break
                match._again(id)
            continue
        id = bot.decide(match.game, rules.port.decision(match.game), rules.port).id if who else next(log, None)
        if id is None:
            break
        did.update(what(match, match._find(id, match.guest)))
        turns.add(school.turn_of(match.board(seat=match.guest))[0])
        match.act(id, match.guest) if who else match._again(id)
    return dict(did), len(turns)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--who", default="hard")
    p.add_argument("--cores", type=int, default=8)
    p.add_argument("--top", type=int, default=28)
    a = p.parse_args()
    kept = [k for own in school.learners(school.open_run(a.run)[0]) for _, _, k in school.matches(own)]
    with ProcessPoolExecutor(a.cores) as pool:
        ours, theirs = list(pool.map(one, [(k, "") for k in kept])), list(pool.map(one, [(k, a.who) for k in kept]))
    print(f"{a.run}: turns a match, learners {spread([float(t) for _, t in ours])[0]:.1f}, {a.who} {spread([float(t) for _, t in theirs])[0]:.1f}; below, how often in ten turns")
    rows = []
    for w in {x for d, _ in ours + theirs for x in d}:
        l, h = [10 * d.get(w, 0) / max(1, t) for d, t in ours], [10 * d.get(w, 0) / max(1, t) for d, t in theirs]
        m, off = spread([y - x for x, y in zip(l, h)])
        rows.append((abs(m) / max(off, 0.05), w, spread(l)[0], spread(h)[0], m, off))
    for z, w, l, h, m, off in sorted(rows, reverse=True)[:a.top]:
        print(f"  {w:44} learners {l:5.2f}  {a.who} {h:5.2f}  {m:+.2f} +-{off:.2f}{'  *' if z > 1 else ''}")


if __name__ == "__main__":
    main()
