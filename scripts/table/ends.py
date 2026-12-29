"""Matches played out by two bots, as the page of whoever sits in the first seat has them: for tests that draw the end of a match, won and lost.

    python scripts/table/ends.py <game> <matches> <folder> [first seed]

writes ``<folder>/<game>-<seed>.json``: the page the server sends, with every step and its board. ``--last`` keeps the last step alone, and of
all the matches one that was won and one that was lost: ``frontend/src/table/recorded/last/<game>.json`` is made so, for ``every-game.test.tsx``.
``--told`` keeps whole matches, and of each step only what its lines in the list of what happened are made of: ``recorded/cats-told.json`` (``cats 3 <folder> 706 --told``).
``--middle`` keeps the page of a match half played, at a turn of the first seat's with its moves (``recorded/middle/<game>.json``, for ``every-game.test.tsx``).
"""
from __future__ import annotations

import dataclasses
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.server.routes.table import _decks_of, _move  # noqa: E402
from src.table.game import Setup, table_game  # noqa: E402
from src.table.match import Match  # noqa: E402

LONGEST = 900  # moves; a match that goes on after them is left out


def pair(game: str, seed: int) -> tuple[str, str]:
    """Two decks that the server would seat against each other: in SCP one side guards and the other steals."""
    rules, pick = table_game(game), random.Random(seed)
    mine, theirs = ([d.id for d in rules.decks() if rules.seat_for(d.id) in (None, seat)] for seat in (0, 1))
    return pick.choice(mine), pick.choice(theirs)


def played(game: str, seed: int, until: int = LONGEST, asked: bool = False) -> dict | None:
    """One match on Regular, both sides by the bot. None: it did not end. ``asked``: it is left at the first turn of its own of the first seat after ``until`` moves."""
    setup = Setup(game=game, decks=pair(game, seed), you=0, level="regular", seed=seed)
    match, watched = Match(f"{game}-{seed}", setup), Match("twin", dataclasses.replace(setup, you=None))
    match.bots[match.seats[0]] = watched.bots[watched.seats[0]]
    for n in range(LONGEST):
        ask = match.ask() if match.ended is None and match.now.mover == match.you else None
        if match.ended is not None or (asked and n >= until and ask == "main") or not match.foe_step():
            break
    over = match.ended
    if (over is None) != asked:
        return None
    return {
        "id": match.id, "game": game, "level": "regular", "decks": _decks_of(match), "run": None, "last": len(match.steps) - 1,
        "steps": [dataclasses.asdict(s) for s in match.steps], "turn": "you" if asked else None, "watch": False, "moving": "you" if asked else None, "guest": None, "ask": "main" if asked else None,
        "moves": [_move(a) for a in match.now.moves], "undo": {"can": False, "why": None},
        "over": over and {"won": None if over.winner is None else over.winner == match.you, "cause": over.cause, "turns": over.turns, "broke": match.broke}}


def told(step: dict) -> dict:
    """What a step is told by: its beats with the scores they set, and of the board the scores, the trick and the names."""
    board, beats = step["board"], step["beats"]
    return {**{k: step[k] for k in ("n", "kind", "by", "undoes")},
            "beats": [{**b, "set": {k: v for k, v in (b.get("set") or {}).items() if k.endswith(".score")}} for b in beats],
            "board": {**{k: board[k] for k in ("turn", "phase", "trick")}, **{who: {"score": board[who]["score"], "hand": []} for who in ("you", "foe")},
                      "cards": {k: {"name": c["name"], "owner": c.get("owner")} for k, c in board["cards"].items() if c.get("name")}}}


def main() -> None:
    last, middle, tells = "--last" in sys.argv, "--middle" in sys.argv, "--told" in sys.argv
    game, matches, folder, *first = [a for a in sys.argv[1:] if not a.startswith("--")]
    kept: dict[str, dict] = {}
    Path(folder).mkdir(parents=True, exist_ok=True)
    for seed in range(int(first[0]) if first else 1, 10**6):
        if len(kept) == int(matches):
            break
        page = played(game, seed)
        if page is None:
            print(f"{game} {seed}: no end", flush=True)
            continue
        if middle:
            half = played(game, seed, len(page["steps"]) // 2, asked=True)
            if half is None:
                continue
            kept[str(seed)] = half
            Path(folder, f"{game}.json").write_text(json.dumps({**half, "last": 0, "steps": [{**half["steps"][-1], "n": 0}]}, separators=(",", ":"), sort_keys=True) + "\n")
            continue
        print(f"{game} {seed}: won {page['over']['won']}, {page['over']['cause']}, {len(page['steps'])} steps, broke {page['over']['broke']}", flush=True)
        if tells:
            kept[str(seed)] = {"id": page["id"], "steps": [told(s) for s in page["steps"]]}
            Path(folder, f"{game}-told.json").write_text(json.dumps(list(kept.values()), separators=(",", ":"), sort_keys=True) + "\n")
        elif not last:
            kept[str(seed)] = page
            Path(folder, f"{game}-{seed}.json").write_text(json.dumps(page))
        elif page["over"]["won"] is not None:
            kept.setdefault("won" if page["over"]["won"] else "lost", {**page, "last": 0, "steps": [{**page["steps"][-1], "n": 0}]})
    if last:
        Path(folder, f"{game}.json").write_text(json.dumps(kept, separators=(",", ":"), sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
