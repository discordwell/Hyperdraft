"""Positions of Kindling for the tests: two creatures face each other in the middle of a match, and what lies about them."""
from __future__ import annotations

from src.ai.kindling.port import PORT, KindlingGame
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from src.table.game import Action


def scene(mine: str, theirs: str, *, hand=(), bench=(), foe_bench=(), lights=(), foe_lights=(), turn=5) -> C.State:
    """Side 0 to move, in the middle of a match, with these creatures out for a while. Ids: x0 and x1 in front, y00… and y10… behind them, h0… in the hand."""
    st = C.new_state(BOOK, (DECKS["storm"].cards, DECKS["storm"].cards), 1)
    st.phase, st.turn, st.active = "main", turn, 0
    for i, (front, others, held) in enumerate(((mine, bench, lights), (theirs, foe_bench, foe_lights))):
        side = st.sides[i]
        side.hand, side.front, side.bench = [], being(f"x{i}", front), [being(f"y{i}{n}", c) for n, c in enumerate(others)]
        side.front.lights = tuple(held)
    st.sides[0].hand = [(f"h{n}", BOOK.cards[c]) for n, c in enumerate(hand)]
    return st


def being(id: str, form: str) -> C.Being:
    b, card = C.Being(id, BOOK.cards[form], 0), BOOK.cards[form]
    while card.after:
        card = BOOK.cards[card.after[0]]
        b.past = (card, *b.past)
    b.seed = card
    return b


def moves(st: C.State, kind: str) -> list[C.Move]:
    return [m for m in C.moves(st) if m.kind == kind]


def offered(game: KindlingGame) -> list[Action]:
    """What the table lists for whoever is to move, with what cannot be done and why."""
    return list(PORT.legal(game, PORT.decision(game)))


def told(st: C.State, move: C.Move) -> list[dict]:
    """What happens in this move, as the rules tell it."""
    st.events = []
    C.do(st, move)
    return st.events
