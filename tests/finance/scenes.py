"""Positions of Finance for the tests of its page: ``python -m tests.finance.scenes`` writes them, as the server sends them, to
frontend/src/table/recorded/finance-scenes.json."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from src.ai.finance.port import PORT, SEATS
from src.engine.finance_core import Floor
from src.server.routes.table import _move
from src.table.game import table_game
from tests.finance.table import do, table

GAME = table_game("finance")


def _seen(f: Floor, seat: int) -> dict[str, Any]:
    """What whoever sits there has before them, on their own decision."""
    decision = PORT.decision(f)
    return {"board": GAME.board(f, SEATS[seat]), "ask": decision.kind, "moves": [_move(a) for a in PORT.legal(f, decision)]}


def turns() -> dict[str, Any]:
    """Your Traders ready, one of them lined up; and three of theirs on their way to you, with none, one and two of yours before them."""
    ready = table(["Stag", ("Unicorn", 2), "Bear Cub", "Magpie"], ["Fox", "Hare"], hand=["Merger"], cash=1)
    lined, struck = ready.copied(), table(["Fox", "Hare", "Stag"], ["Hedgehog", "Night Owl", "Bear Cub"])
    do(lined, "send", "Stag")
    for name in ("Fox", "Hare", "Stag"):
        do(struck, "send", name)
    do(struck, "fight")
    one = struck.copied()
    do(one, "block", "Hedgehog", "Stag")
    two = one.copied()
    do(two, "block", "Night Owl", "Fox")
    return {"ready": _seen(ready, 0), "lined": _seen(lined, 0), "struck": _seen(struck, 1), "one": _seen(one, 1), "two": _seen(two, 1)}


def ends() -> dict[str, Any]:
    """The last move of a match: the board before it, the board after it and what happened inside, as ``you`` see it."""
    dry = table(library=[], capital=(9, 1))
    dry.seats[1].library = []
    crash = table([("Hare", 1), ("Unicorn", 6)], capital=(6, 9), hand=["Crash"])
    for p in crash.seats[0].floor:
        p.damage = p.card.health - 1
    fight = table(["Hare", ("Stag", 1)], capital=(9, 5))
    do(fight, "send", "Hare")
    do(fight, "send", "Stag")
    mourned = table(["Grizzly"], [("Fox", 1)], capital=(9, 4), hand=["Short Sale"])
    blocked = table(["Stag", "Hare"], [("Unicorn", 6)], capital=(9, 9))
    blocked.seats[1].floor[0].damage = blocked.seats[1].floor[0].card.health - 1
    for step in (("send", "Stag"), ("send", "Hare"), ("fight",), ("block", "Unicorn", "Hare")):
        do(blocked, *step)
    vultures = table(["Magpie", "Hyena", "Hyena", "Cockroach"], capital=(9, 3))
    found = {
        "Hyena": (vultures, 1, ("use", "Magpie", "Cockroach")), "won by Hyena": (vultures, 0, ("use", "Magpie", "Cockroach")),
        "Stag": (fight, 1, ("fight",)), "bill": (table([("Unicorn", 5)], tape=[3], capital=(4, 9)), 0, ("end",)),
        "debt": (crash, 0, ("play", "Crash")), "Default": (table([("Fox", 2)], hand=["Default"], capital=(9, 4)), 1, ("play", "Default", "Fox")),
        "dry": (dry, 1, ("end",)), "Grizzly and Debt": (mourned, 1, ("play", "Short Sale", "Fox")), "attack and Debt": (blocked, 1, ("done",)),
    }
    out = {}
    for name, (f, you, move) in found.items():
        after = f.copied()
        do(after, *move)
        assert after.winner is not None, name
        out[name] = {"won": after.winner == you, "before": GAME.board(f, SEATS[you]), "after": GAME.board(after, SEATS[you]), "beats": GAME.beats(f, after, None, SEATS[you])}
    return out


if __name__ == "__main__":
    to = Path(__file__).parents[2] / "frontend/src/table/recorded/finance-scenes.json"
    to.write_text(json.dumps({"turns": turns(), "ends": ends()}, separators=(",", ":")) + "\n")
