"""Positions of Finance for the tests of its page: ``python -m tests.table.finance_scenes`` writes them, as the server sends them, to
frontend/src/table/recorded/finance-scenes.json."""
from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

from src.ai.finance.port import PORT, SEATS
from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C
from src.engine.finance_core import Floor
from src.server.routes.table import _move
from src.table.game import table_game
from tests.table.finance_floor import do, evenings, table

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


def prices() -> list[dict[str, Any]]:
    """What the page needs of a board to draw its flags, slips and banners, out of matches of random moves, and beside it what each side then pays
    on each day shown. Every one has a kind of difference between what is printed and what is paid that none before it has."""
    seen, out = set(), []
    for seed in range(60):
        rng = random.Random(seed)
        f = C.new_floor(seed, tuple(deck(rng.choice(list(DECKS))) for _ in range(2)))
        while f.winner is None and f.turn < 30:
            listed = [a for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
            if f.phase == "main" and f.ask is None and not f.sent and f.turn > 3:
                for you in (0, 1):
                    board, pays = GAME.board(f, SEATS[you]), evenings(f)
                    owes = [f.seats[i].debt for i in (you, 1 - you)]
                    kinds = {("mine" if f.active == you else "theirs", min(i, 1), who, day[f"{who}_rate"] - day["rate"], day["your_rate"] == day["their_rate"], day[f"{who}_bill"] > 0,
                              day[f"{who}_bill"] != day[f"{who}_rate"] * owes[who == "their"])
                             for i, day in enumerate(board["tape"]) for who in ("your", "their") if day[f"{who}_rate"] is not None and day[f"{who}_rate"] != day["rate"] or i and day[f"{who}_bill"] != day[f"{who}_rate"] * owes[who == "their"]}
                    if len(kinds - seen) > 2:
                        seen |= kinds
                        purse = {who: {k: v for k, v in board[who].items() if not isinstance(v, list) or k == "bill_takes"} | {"face_down": [], "floor": [], "discard": []} for who in ("you", "foe")}
                        out.append({"board": {"active": board["active"], "phase": "main", "tape": board["tape"], **purse, "attack": None, "cards": {}},
                                    "pays": [{"who": "you" if seat == you else "foe", "day": day + 1, "bill": bill, "out": gone} for (seat, day), (_, bill, gone) in pays.items()]})
            assert PORT.apply(f, rng.choice(listed)).ok
    return out


if __name__ == "__main__":
    to = Path(__file__).parents[2] / "frontend/src/table/recorded/finance-scenes.json"
    to.write_text(json.dumps({"turns": turns(), "ends": ends(), "prices": prices()}, separators=(",", ":")) + "\n")
