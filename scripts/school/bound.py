"""A belief held for whole matches: the same strong player, once free and once bound to the belief, on the same deals.

    python scripts/school/bound.py RUN CLAIM[,CLAIM...] --matches 200 [--cores 6]

The bank (``claims.py``) asks what a belief is worth on one turn. This asks what becomes of somebody who follows it always: wherever a turn can be played by
the belief, the bound player chooses among those ways only. Both think alike otherwise: our search's lines, and sixty deals for each to choose by.
"""
from __future__ import annotations

import argparse
import importlib
import json
from concurrent.futures import ProcessPoolExecutor
from typing import Any, Optional

import run as school
from bank import told, ways
from claims import Claim, Turn
from measure import FIND, SECONDS, spread

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.thinking import weigh


def claim_of(game: str, id: Optional[str]) -> Optional[Claim]:
    return next((c for c in importlib.import_module(f"claims_{game}").CLAIMS if c.id == id), None) if id else None


def played(job: tuple[dict[str, Any], int, Optional[str]]) -> float:
    fields, n, id = job
    setup = school.Run(**{**fields, "seed": 500 + fields["seed"]}).setup(1 + n // 900, 1 + n % 900)
    rules, claim = table_game(setup.game), claim_of(setup.game, id)
    match, deck, foe = school.no_clock(Match("bound", setup)), setup.decks[setup.guest], setup.decks[1 - setup.guest]
    while match.ended is None and len(match.log) < 2000:
        if match.bot_to_move:
            match.foe_step()
            continue
        game, seat, seed = match.game, match.guest, seed_for(setup.seed, f"bound:{len(match.log)}", 0)
        lines = [tuple(x) for x in rules.lines(game, seat, deck, SECONDS, seed)]
        board = rules.board(game, seat)
        if claim and school.starting(board) == claim.start and claim.when(Turn(board, foe)):
            by = [x for x in lines if claim.follows(Turn(board, foe), told(rules, board, x)) is not False]
            if not any(claim.follows(Turn(board, foe), told(rules, board, x)) for x in by):  # the search does not like it: look for it
                by = [x for x in ways(rules, game, seat, deck, seed) if claim.follows(Turn(board, foe), told(rules, board, x))]
            lines = by or lines
        if not lines:
            match.act(rules.port.legal(game, rules.port.decision(game))[0].id, seat)
            continue
        best = weigh(rules, game, seat, lines, seed, tries=FIND * len(lines) * max(1, (len(lines) - 1).bit_length()))[0].line if len(lines) > 1 else lines[0]
        for move in best:
            if match.mover != seat or match.act(move.id, seat) is not None or match.turned_up:
                break
    return 0.5 if match.ended is None or match.ended.winner is None else float(match.ended.winner == match.guest)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("claims")
    p.add_argument("--matches", type=int, default=200)
    p.add_argument("--cores", type=int, default=6)
    a = p.parse_args()
    folder, run = school.open_run(a.run)
    fields = {k: v for k, v in school.asdict(run).items() if k != "models"}
    path = folder / "bound.json"
    known = json.loads(path.read_text()) if path.exists() else {}
    with ProcessPoolExecutor(a.cores) as pool:
        for id in ["free", *a.claims.split(",")]:
            had = known.get(id, [])
            had += list(pool.map(played, [(fields, n, None if id == "free" else id) for n in range(len(had), a.matches)]))
            known[id] = had
            school.write(path, json.dumps(known))
            m, off = spread(had)
            line = f"{id:22} wins {100 * m:.0f} +-{100 * off:.0f} of 100 ({len(had)} matches)"
            if id != "free":
                d, d_off = spread([x - y for x, y in zip(had, known["free"])])
                line += f"; against the free one on the same deals {100 * d:+.0f} +-{100 * d_off:.0f}"
            print(line, flush=True)


if __name__ == "__main__":
    main()
