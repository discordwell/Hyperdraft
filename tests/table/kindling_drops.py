"""Every charm, place and crystal in the hand of somebody who may still feed this turn, and of somebody who has fed: what the rules let each do
is written down in ``frontend/src/table/recorded/kindling.json``, which the page is tested with (``games/kindling/promises.test.tsx``):
the same drop must not feed a card once and play it the next time.

    python -m tests.table.kindling_drops    writes it down anew
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from src.ai.kindling.port import PORT, KindlingGame
from src.cards.kindling import BOOK
from src.engine import kindling_core as C
from src.table.games.kindling import board
from tests.table.kindling_scene import scene

HERE = Path(__file__).parents[2] / "frontend/src/table/recorded/kindling.json"
HANDS = [c.id for c in BOOK.cards.values() if c.kind != C.KIN] + ["twiglet", "lamplighter"]
#: Who stands on the bench: one with a light and one without, nobody, and no room for another, where only a few have a say.
BENCHES = {"some": (("cackle", "munch"), HANDS), "none": ((), HANDS),
           "full": (("cackle", "munch", "sip", "downy"), ["twiglet", "lamplighter", "holdfast", "harvest", "slipaway", "bellows"])}


def _position(card: str, bench: tuple[str, ...], fed: bool) -> KindlingGame:
    st = scene("skyfork", "gatepaw", bench=bench, foe_bench=("flitter", "snitch"), lights=("ember", "ember"), foe_lights=("sun",))
    side = st.sides[0]
    side.hand, side.candles, side.front.hurt, side.fed = [(card, BOOK.cards[card])], 4, 2, int(fed)
    side.ghosts = [("g0", BOOK.cards["rattle"], BOOK.cards["rattle"])]
    for b in side.bench[:1]:
        b.lights = ("moon",)
    return KindlingGame(st)


def written() -> dict[str, Any]:
    out: dict[str, Any] = {}
    for name, (bench, hands) in BENCHES.items():
        for fed in (False, True):
            of = out[f"{name}, {'fed' if fed else 'not fed'}"] = {}
            for card in hands:
                game = _position(card, bench, fed)
                shown = board(game, "p1")["cards"][card]
                of[card] = {"card": {k: shown[k] for k in ("kind", "gives", "acts_on", "fells_own") if k in shown},
                            "moves": [[a.id, a.kind, a.placement, list(a.targets), list(a.modes), a.disabled_reason or None]
                                      for a in PORT.legal(game, PORT.decision(game)) if a.source == card]}
    return out


def _lines(all_of: dict[str, Any]) -> str:
    rows = (f"{json.dumps(name)}: {{\n" + ",\n".join(f"{json.dumps(card)}: {json.dumps(it, separators=(',', ':'))}" for card, it in of.items()) + "\n}"
            for name, of in all_of.items())
    return "{\n" + ",\n".join(rows) + "\n}\n"


if __name__ == "__main__":
    HERE.write_text(_lines(written()))
