"""Is the turn that is named after a lost match the one that cost it? The table a game needs before it may name one (``TableGame.dearest``, ``src/table/dearest.py``).

    python scripts/table/dearest.py GAME [--matches 60] [--cores 6] [--first 1]        fresh lost matches, all the game's decks, against Hard
    python scripts/table/dearest.py GAME --kept FOLDER                                  matches that lie there as JSON: ``setup``, ``log``
    python scripts/table/dearest.py GAME --rows FILE ...                                the table of matches counted before (``--out FILE``), by the bounds as they are now

Whoever loses is our Regular, that plays one turn in four in one of the poorer ways our search knows there. The turns that seem to have cost most are then
played on to the end of the match in both ways, ``TRUE`` times, by Regular on both sides: none of these deals was seen by whoever named the turn. ``dearest``
says how often no other turn cost more there, ``within 5`` how often none cost 5 wins of 100 more, ``nothing`` how often the better way won no more matches.
Then the same by how far the turn was ahead of the next, for whoever sets the bounds.
Never hold a measure against a longer look of its own judge: that said 99 of 100 where whole matches said 65 to 78 (Nine Fires, 29 December 2026).
Run it with the rules compiled (``scripts/table/lead/cores.py``): it is four times as quick. A match takes a core about a minute.
"""
from __future__ import annotations

import argparse
import json
import random
import sys
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path
from typing import Any, Optional, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.core.seeds import seed_for  # noqa: E402
from src.table import store  # noqa: E402
from src.table.dearest import LONG, Bounds, choices, costs, in_whole_matches, ranked  # noqa: E402
from src.table.game import Setup, table_game  # noqa: E402
from src.table.match import Match  # noqa: E402
from src.table.patience import on_the_clock  # noqa: E402

TRUE, UNSEEN = 160, 100_000


class ByABot(Match):
    """A bot of ours sits in the person's seat: in some games a person makes another kind of move (an attacker at a time)."""

    def _port(self, seat: str) -> Any:
        return self.rules.port


def lost(game: str, k: int) -> Optional[tuple[Setup, list[str], int]]:
    """The ``k``-th lost match, and which side lost it."""
    rules, rng = table_game(game), random.Random(seed_for(k, f"lost {game}", 0))
    ids = [d.id for d in rules.decks()]
    for _ in range(40):
        you, foe = rng.sample(ids, 2)
        mine, theirs = rules.seat_for(you), rules.seat_for(foe)
        if mine is not None and mine == theirs:
            continue
        at = mine if mine is not None else 1 - theirs if theirs is not None else rng.randrange(2)
        setup = Setup(game, (you, foe) if at == 0 else (foe, you), at, "hard", rng.getrandbits(31))
        match = ByABot("lost", setup)
        for bot in match.bots.values():
            on_the_clock(bot, None)
        seat, turn, plan = match.seats[at], None, []
        own = on_the_clock(rules.bot(seat, you, "regular", rng.getrandbits(30)), None)
        while match.ended is None and len(match.log) < 1500:
            if match.mover != seat:
                match.foe_step()
                continue
            if (now := match.board(seat=seat).get("turn")) != turn:
                turn, plan = now, []
                if rng.random() < 0.25 and (ways := rules.lines(match.game, seat, you, LONG, rng.getrandbits(30))):
                    plan = [m.id for m in rng.choice(ways[len(ways) // 2:])]
            move = plan.pop(0) if plan else None
            if move is None or all(a.id != move or a.disabled_reason for a in match.legal(seat)):
                plan, move = [], own.decide(match.game, rules.port.decision(match.game), rules.port).id
            match.again(move)
        if match.ended is not None and match.ended.winner not in (None, seat):
            return setup, match.log, at
    return None


def one(game: str, k: int, path: Optional[str]) -> Optional[dict[str, Any]]:
    if path:
        kept = json.loads(Path(path).read_text())
        setup = store.setup_in(kept)
        found = setup, kept["log"], setup.you if setup.you is not None else setup.guest
    else:
        found = lost(game, k)
    if found is None:
        return None
    setup, log, side = found
    rules, match, deck = table_game(game), (Match if path else ByABot)("again", setup), setup.decks[side]
    seat, least, decks, began = match.seats[side], rules.dearest.get(deck, Bounds()).least, dict(zip(match.seats, setup.decks)), time.process_time()
    order = ranked(rules, seat, decks, costs(rules, setup, seat, deck, choices(match, log, seat), least), least)
    if match.ended is None or match.ended.winner in (None, seat):
        return None
    took = time.process_time() - began
    true = lambda t: sum(sum(in_whole_matches(rules, seat, decks, c, range(UNSEEN, UNSEEN + TRUE))) for c in t.costs) / TRUE
    return {"k": k, "path": path, "deck": deck, "foe": setup.decks[1 - side], "seconds": took,
            "turns": [{"turn": t.turn, "seems": t.seems, "whole": t.whole, "cost": t.cost, "true": true(t)} for t in order]}


def ahead(row: dict[str, Any]) -> float:
    """By how much the dearest turn is ahead of the next."""
    first, *others = row["turns"]
    return first["cost"] - max((t["cost"] for t in others), default=0.0)


def named(row: dict[str, Any], bounds: Bounds, apart: Optional[tuple[float, float]] = None) -> Optional[str]:
    """Whether the first turn is named, "most" or "much"; or, whatever the bounds are for that, whether it is so far ahead."""
    if not row["turns"] or row["turns"][0]["cost"] < bounds.least:
        return None
    by = ahead(row)
    return ("so" if apart[0] <= by < apart[1] else None) if apart else "most" if by >= bounds.most else "much" if by >= bounds.much else None


def table(rows: Sequence[dict[str, Any]], name: str, of: Any) -> str:
    said = [r for r in rows if of(r)]
    true = [(r["turns"][0]["true"], max(t["true"] for t in r["turns"])) for r in said]
    share = lambda n: f"{100 * n / len(said):3.0f}%" if said else "  - "
    return (f"{name:<24} {len(said):4} of {len(rows):4} matches ({100 * len(said) / max(1, len(rows)):3.0f}%): the dearest {share(sum(c >= top for c, top in true))}, "
            f"within 5 {share(sum(c >= top - 0.05 for c, top in true))}, nothing {share(sum(c <= 0 for c, _ in true))}, worth {100 * sum(c for c, _ in true) / max(1, len(said)):3.0f} wins of 100")


def tables(game: str, rows: Sequence[dict[str, Any]]) -> str:
    bounds = lambda r: table_game(game).dearest.get(r["deck"], Bounds())
    out = [table(rows, f"{game}, named", lambda r: named(r, bounds(r)))]
    out += [table(rows, f"  \"{word}\"", lambda r, word=word: named(r, bounds(r)) == word) for word in ("most", "much")]
    for deck in sorted({r["deck"] for r in rows}):
        out += [table([r for r in rows if r["deck"] == deck], f"  {deck}", lambda r: named(r, bounds(r)))]
    out.append("so far ahead of the next, of 100:")
    for lo, hi in ((0, 2), (2, 4), (4, 6), (6, 8), (8, 12), (12, 20), (20, 999)):
        out.append(table(rows, f"  {lo} to {hi}" if hi < 999 else f"  {lo} and more", lambda r, a=(lo / 100, hi / 100): named(r, bounds(r), a)))
    times = sorted(r["seconds"] for r in rows)
    out.append(f"it takes {sum(times) / len(times):.1f} s of a core a match, one in ten more than {times[int(.9 * len(times))]:.1f}")
    return "\n".join(out)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("game")
    p.add_argument("--matches", type=int, default=60)
    p.add_argument("--first", type=int, default=1)
    p.add_argument("--kept")
    p.add_argument("--rows", nargs="*")
    p.add_argument("--cores", type=int, default=6)
    p.add_argument("--out", help="a line of JSON for each match")
    a = p.parse_args()
    if a.rows:
        rows = [json.loads(line) for path in a.rows for line in open(path)]
        print(tables(a.game, [{**r, "turns": sorted(r["turns"], key=lambda t: -t["cost"])} for r in rows]))
        return
    paths = sorted(map(str, Path(a.kept).glob("**/*.json"))) if a.kept else []
    jobs = [(a.game, n, path) for n, path in enumerate(paths, 1)][:a.matches] or [(a.game, k, None) for k in range(a.first, a.first + a.matches)]
    rows = []
    with ProcessPoolExecutor(a.cores) as pool:
        for done in as_completed([pool.submit(one, *job) for job in jobs]):
            if row := done.result():
                rows.append(row)
                if a.out:
                    with open(a.out, "a") as out:
                        out.write(json.dumps(row) + "\n")
    print(tables(a.game, rows))


if __name__ == "__main__":
    main()
