"""A bank of turns, each with many ways to play it: what the learners' beliefs are tested on.

    python scripts/school/bank.py RUN --turns 400 [--cores 6]
    python scripts/school/bank.py RUN --turns 400 --into five --where "len(b['you']['hearth']) == 5"        (only turns whose board b is so; claims.py RUN --bank five asks them)

Turns out of a run's matches, one a match at most in each third of it, as they stood before the learner moved. For each, the ways to play it: those our search likes, and for
*every* first move there is the best way to go on after it, so that also what nobody sensible does is there to be compared. Each way is
played on in the same few deals, to know the best of any kind; ``claims.py`` then asks of each belief what the best way that follows it is worth against
the best that does not, in fresh deals.
"""
from __future__ import annotations

import argparse
import json
import random
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any, Sequence

import run as school
from measure import SECONDS, Line, decisions, same

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.telling import ENDS

FIRST, SEEDS, ON = 16, 2, 2  # deals each way is looked at in; how often the search is asked; ways to go on after each first move


def ways(rules: Any, game: Any, seat: str, deck: str, seed: int) -> list[Line]:
    """Many ways to play the turn from here."""
    out: list[Line] = []

    def more(line: Line) -> None:
        if line and not any(same(line, x) for x in out):
            out.append(line)

    for n in range(SEEDS):
        for line in rules.lines(game, seat, deck, SECONDS, seed + n):
            more(tuple(line))
    d, met = rules.port.decision(game), set()
    for first in rules.port.legal(game, d):
        if first.disabled_reason or first.label in met:
            continue
        met.add(first.label)
        world = game.copied()
        if first.chance or first.kind in ENDS or not rules.port.apply(world, first).ok:
            more((first,))
            continue
        after = rules.port.decision(world)
        if after is None or after.seat != seat or rules.port.outcome(world) is not None:
            more((first,))
            continue
        for line in rules.lines(world, seat, deck, SECONDS, seed)[:ON]:
            more((first, *line))
    return out


def told(rules: Any, board: dict[str, Any], line: Line) -> list[dict[str, Any]]:
    """The moves of a way as a claim can ask about them: what kind, which card, at whom."""
    cards = board["cards"]
    name = lambda id: cards.get(id, {}).get("name", "") if id else ""
    side = lambda id: next((who for who in ("you", "foe") for v in board[who].values() if v == id or isinstance(v, list) and id in v), "")
    return [{"id": m.id, "kind": m.kind, "card": name(m.source), "source": m.source, "at": [{"id": t, "card": name(t), "side": side(t), "kind": cards.get(t, {}).get("kind", "")} for t in m.targets],
             "label": m.label} for m in line]


def one(job: tuple[str, int, str]) -> str:
    path, n, out = Path(job[0]), job[1], Path(job[2])
    kept = school.read(path)
    setup, rules = school.setup_of(kept), table_game(kept["setup"]["game"])
    match = school.no_clock(Match("bank", setup))
    game = next(g for i, (g, _) in enumerate(decisions(match, kept["log"])) if i == n)
    seat, deck, seed = match.guest, setup.decks[setup.guest], seed_for(setup.seed, f"bank:{n}", 0)
    board = rules.board(game, seat)
    lines = ways(rules, game, seat, deck, seed)
    rows = [{"moves": told(rules, board, line), "first": round(sum(rules.try_line(game, seat, line, seed + i) for i in range(FIRST)) / FIRST, 4)} for line in lines]
    school.write(out, json.dumps({"path": str(path), "n": n, "seed": seed, "foe": setup.decks[1 - setup.guest], "board": board, "ways": rows}))
    return out.name


def boards_of(path: Path, wanted: set[int]) -> dict[int, dict[str, Any]]:
    """The boards before these decisions of a match."""
    kept = school.read(path)
    match = Match("bank", school.setup_of(kept))
    return {i: match.rules.board(g, match.guest) for i, (g, _) in enumerate(decisions(match, kept["log"])) if i in wanted}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--turns", type=int, default=400)
    p.add_argument("--cores", type=int, default=6)
    p.add_argument("--start", action="store_true", help="opening hands instead of turns")
    p.add_argument("--where", default="", help="a line of Python about the board b before the turn")
    p.add_argument("--into", default="", help="another name for the bank")
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    found: list[tuple[str, int]] = []
    rng = random.Random(7)
    for own in school.learners(folder):
        for k, path, _ in school.matches(own):
            rows = school.read(path.with_name(f"{k}.cost.json")) or []
            seen: set = set()
            fit = []
            for r in rows:  # the first decision of each turn: nothing of it has been played yet
                if (r["phase"] == "mulligan") == a.start and (r["phase"], r["turn"]) not in seen and 10 <= r["best"] <= 97 and r["ways"] >= 2:
                    fit.append((str(path), r["n"]))
                seen.add((r["phase"], r["turn"]))
            if a.where:
                boards = boards_of(path, {n for _, n in fit})
                found += [(path_, n) for path_, n in fit if eval(a.where, {"b": boards[n]})]  # the one who gives the command writes it
                continue
            for i in range(3):
                third = fit[len(fit) * i // 3:len(fit) * (i + 1) // 3]
                found += [rng.choice(third)] if third else []
    rng.shuffle(found)
    where = folder / (a.into or ("bank-start" if a.start else "bank"))
    jobs = [(path, n, str(where / f"{Path(path).parent.name}-{Path(path).stem}-{n}.json")) for path, n in found[:a.turns]]
    jobs = [j for j in jobs if not Path(j[2]).exists()]
    with ProcessPoolExecutor(a.cores) as pool:
        for i, _ in enumerate(pool.map(one, jobs), 1):
            if i % 50 == 0:
                print(f"{i} of {len(jobs)}", flush=True)


if __name__ == "__main__":
    main()
