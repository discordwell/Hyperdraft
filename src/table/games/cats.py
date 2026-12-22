"""Cats on the table."""
from __future__ import annotations

from typing import Any

from src.ai.cats import registry
from src.ai.cats.port import PORT, SEATS
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


class Cats(TableGame):
    id, name, port = "cats", "Cats", PORT

    def decks(self) -> list[Deck]:
        return [Deck(key, key) for key in CATS_DECKS]

    def first_match(self) -> tuple[str, str]:
        return "Couch Empire", "Naptime Tyrants"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        state = game.state
        me = SEATS.index(seat)
        cards: dict[str, Any] = {}

        def show(cid: str) -> str:
            spec = state.spec(cid)
            cards[cid] = {"name": spec.name, "value": spec.value, "kind": spec.kind, "category": spec.category}
            return cid

        def side(i: int) -> dict[str, Any]:
            s = state.seats[i]
            known = s.hand if i == me else [c for c in s.hand if c in state.seats[me].known]
            return {"hand": [show(c) for c in known], "hand_size": len(s.hand), "library": len(s.library),
                    "piles": {p: [show(c) for c in s.pile(p)] for p in C.PILES},
                    "score": C.score(state, i).total, "marks": s.marks}

        trick = state.trick
        return {"turn": min(state.round, C.ROUNDS), "phase": state.phase, "you": side(me), "foe": side(1 - me),
                "trick": {"pounce": show(trick.pounce) if trick.pounce else None,
                          "counter": show(trick.counter) if trick.counter else None}, "cards": cards}


GAME = Cats()
