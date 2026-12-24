"""Every card of the guards, opened in every way there is, and every monster locked up: the rules' own account of it, as the thieves are told it, is written
down in ``frontend/src/table/recorded/scp-shown.json``, and there no head and no line the page writes over a card may say what the card is not
(``games/scp/shown.test.tsx``). "Not a monster" stood over The Concrete Saint as it burned the last card (2026-12-24).

    python -m tests.table.test_scp_shown    writes it down anew
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from src.ai.scp.port import Game
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, THIEVES
from src.table.games.scp import GAME, SCP
from tests.ai.scp.test_rules import site
from tests.client import client_source

HERE = Path(__file__).parents[2] / "frontend/src/table/recorded/scp-shown.json"
PLACE = 2
#: Where it lies, the cards in the thieves' hand, their money, and what is different besides.
OPENED = {"in a cell": (PLACE, 5, 9, ""), "in a cell, without money": (PLACE, 5, 0, ""), "in a cell, with one card": (PLACE, 1, 9, ""),
          "in a cell, without a card": (PLACE, 0, 0, ""), "in a cell, for the second time": (PLACE, 5, 9, "again"), "in a cell, by the Oracle": (PLACE, 5, 9, "called"),
          "in the office": (OFFICE, 5, 9, ""), "in the office, without money": (OFFICE, 5, 0, ""), "in the office, without a card": (OFFICE, 0, 0, "")}
LOCKED = {"locked up": 5, "locked up, and no card to burn": 0}


def _alone(card: C.Card, place: int, cards: int, money: int) -> tuple[C.Site, int]:
    """The thieves' turn, with ``card`` where it is to be found and nothing before it."""
    s = site()
    s.do(("end",))
    s.cards = (*s.cards, card)
    c = len(s.cards) - 1
    s.hand[GUARDS] = [c] if place == OFFICE else []
    s.cells[OFFICE].doors = []
    if place != OFFICE:
        s.cells[place] = C.Cell(c, 1, (), s.turn - 1)
    s.gone[THIEVES] += s.hand[THIEVES][cards:]
    s.hand[THIEVES] = s.hand[THIEVES][:cards]
    s.money[THIEVES] = money
    return s, c


def _told(s: C.Site, move: tuple) -> list[dict[str, Any]]:
    before, s.log = s.clone(), []
    s.do(move)
    return SCP.beats(GAME, Game(before), Game(s), None, "thieves")


def _ways(card: C.Card) -> dict[str, list[dict[str, Any]]]:
    out = {}
    for name, (place, cards, money, more) in OPENED.items():
        s, c = _alone(card, place, cards, money)
        if more == "again":
            s.marks.add(c)
        if more == "called":
            s.break_in(place)
            s.run.called = True
            s.log = []
            before = s.clone()
            s.settle()
            out[name] = SCP.beats(GAME, Game(before), Game(s), None, "thieves")
        else:
            out[name] = _told(s, ("run", place))
    for name, cards in LOCKED.items() if card.kind == MONSTER else ():
        s, c = _alone(card, PLACE, cards, 9)
        s.do(("end",))
        s.cells[PLACE].heat = C.MOST_HEAT
        out[name] = _told(s, ("lock", PLACE))
    for beats in out.values():
        for b in beats:
            for at in b.get("behind", ()):
                at["card"] = {k: at["card"][k] for k in ("name", "kind", "worth") if k in at["card"]}
    first = {json.dumps(beats): name for name, beats in reversed(out.items())}  # what comes to the same is written once
    return {name: beats for name, beats in out.items() if first[json.dumps(beats)] == name}


def written() -> dict[str, Any]:
    out = {}
    for card in sorted((c for c in C.BOOK.values() if c.side == GUARDS and c.kind != C.BOSS and c.key != "front"), key=lambda c: c.key):
        s, c = _alone(card, PLACE, 5, 9)
        out[card.name] = {"id": f"k{c}", "kind": card.kind, "worth": card.worth, "ways": _ways(card)}
    return out


def _lines(all_of: dict[str, Any]) -> str:
    return "{\n" + ",\n".join(f"{json.dumps(name)}: {json.dumps(it, separators=(',', ':'))}" for name, it in all_of.items()) + "\n}\n"


def test_what_the_page_is_tested_with_is_what_the_rules_say():
    assert json.loads(client_source("recorded/scp-shown.json")) == json.loads(_lines(written())), "write it down anew: python -m tests.table.test_scp_shown"


if __name__ == "__main__":
    HERE.write_text(_lines(written()))
