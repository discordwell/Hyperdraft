"""Do players do what stands on the page they were given? For each belief: how often it was followed where it speaks, with that page and without one.

    python scripts/school/followed.py RUN none tested handbook haiku:none haiku:tested        (names of the exam's tables, ``exam.py``)
"""
from __future__ import annotations

import importlib
import sys
from typing import Any

import run as school
from bank import told
from claims import Turn

from src.table.game import table_game
from src.table.match import Match


def turn_of(folder: Any, label: str, n: int) -> tuple[Turn, list[dict[str, Any]]] | None:
    """The position and the whole turn that was played there."""
    at, path = folder / "exam" / "positions" / f"{n}.json", folder / "exam" / label / f"{n}.json"
    begun, kept = school.read(at), school.read(path)
    if not kept or len(kept["log"]) <= begun["since"]:
        return None
    setup = school.setup_of(begun)
    match = school.no_clock(Match.replay("turn", setup, begun["log"]))
    board, moves = match.rules.board(match.game, match.guest), []
    for id in kept["log"][begun["since"]:]:
        if match.mover != match.guest:
            break
        moves += told(match.rules, match.rules.board(match.game, match.guest), (match._find(id, match.guest),))
        match._again(id)
    return Turn(board, setup.decks[1 - setup.guest]), moves


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    folder, run = school.open_run(sys.argv[1])
    table_game(run.game).decks()
    claims = [c for c in importlib.import_module(f"claims_{run.game}").CLAIMS if not c.start]
    labels, numbers = sys.argv[2:], [int(p.stem) for p in (folder / "exam" / "positions").glob("*.json")]
    turns = {label: [t for n in numbers if (t := turn_of(folder, label, n))] for label in labels}
    print(f"{'followed, of the turns where it speaks':>40} " + "".join(f"{label:>18}" for label in labels))
    for c in claims:
        row = []
        for label in labels:
            does = [c.follows(t, m) for t, m in turns[label] if c.when(t)]
            does = [d for d in does if d is not None]
            row.append(f"{100 * sum(does) // len(does):3}% of {len(does):2}" if len(does) >= 6 else "-")
        if any(x != "-" for x in row):
            print(f"{c.id:>40} " + "".join(f"{x:>18}" for x in row))


if __name__ == "__main__":
    main()
