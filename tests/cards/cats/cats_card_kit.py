"""What the Cats card behavior tests share: a table built by card name, and the probe the verb floor reads.

    t = Table(({"hand": ["Duchess Velvet", FILLER], "library": [FILLER] * 3}, {"hand": [FILLER]}), pounce="Tabitha")
    with play(t):                      # src.wiki.testing.play: the snapshot before and after
        t.play(0, "Duchess Velvet")    # through src.engine.cats_core.apply
    assert t.event(TrickResolved).winner == 0

A table's decks are exactly the cards its seats name: each seat's hand, library,
discard, piles and attached Trinkets, plus the Pounce card and the Commanders.
"""

from __future__ import annotations

import src.engine.cats_core as C
from src.cards.cats.CATS import commanders, fluffy_cats, moods, scrappy_cats, sleek_cats, snacks, sneaky_cats, trinkets
from src.wiki.checks import ObjectSnap, Snapshot

FILLER = "Toby the Tubster"  # Fluffy 1, no effect
LIBRARY = {"library": [FILLER] * 6}

_LISTS = (
    (commanders, commanders.COMMANDERS), (sleek_cats, sleek_cats.SLEEK_CATS), (fluffy_cats, fluffy_cats.FLUFFY_CATS),
    (scrappy_cats, scrappy_cats.SCRAPPY_CATS), (sneaky_cats, sneaky_cats.SNEAKY_CATS), (moods, moods.MOODS),
    (snacks, snacks.SNACKS), (trinkets, trinkets.TRINKETS),
)
CARDS = {card.name: card for _, cards in _LISTS for card in cards}
MODULE = {card.name: module.__name__ for module, cards in _LISTS for card in cards}


def _named(data: dict, seat: int):
    for key in ("hand", "library", "discard", *C.PILES):
        for entry in data.get(key, ()):
            yield (entry, seat) if isinstance(entry, str) else entry
    for names in (data.get("attached") or {}).values():
        for name in names:
            yield name, seat


def build(seats=({}, {}), *, round: int = 1, pounce: str | None = None, commanders=(None, None)) -> C.CatsState:
    decks = ([], [])
    for seat, data in enumerate(seats):
        for name, owner in _named(data, seat):
            decks[owner].append(CARDS[name])
    if pounce is not None:
        decks[1 if round % 2 else 0].append(CARDS[pounce])
    pairs = tuple((CARDS[c] if c else None, d) for c, d in zip(commanders, decks))
    return C.position(pairs, round=round, seats=seats, pounce=pounce)


class Table:
    """A core state that tests step through `apply`, and the probe `src.wiki.testing.play` snapshots."""

    def __init__(self, seats=({}, {}), **kw) -> None:
        self.state = build(seats, **kw)
        self.events: tuple = ()

    def id(self, seat: int, name: str, where: str = "hand") -> str:
        s = self.state.seats[seat]
        zone = getattr(s, where) if where in ("hand", "library", "discard") else s.pile(where)
        return next(cid for cid in zone if self.state.spec(cid).name == name)

    def apply(self, action: C.Action) -> C.Step:
        step = C.apply(self.state, action)
        assert step.ok, step.reason
        self.state, self.events = step.state, step.events
        return step

    def play(self, seat: int, name: str) -> C.Step:
        return self.apply(C.Action(C.PLAY, seat, card=self.id(seat, name)))

    def claim(self, pile: str) -> C.Step:
        return self.apply(C.Action(C.CLAIM_PILE, self.state.trick.winner, pile=pile))

    def event(self, kind):
        return next(e for e in self.events if isinstance(e, kind))

    def hand(self, seat: int) -> int:
        return len(self.state.seats[seat].hand)

    def score(self, seat: int) -> C.Score:
        return C.score(self.state, seat)

    def snapshot(self) -> Snapshot:
        """Each seat's hand size and each card's zone: library, hand, graveyard (the discard), trick,
        attached, or the pile it sits in. Cats has no life."""
        state, objects = self.state, {}
        trick = state.trick
        for cid in (trick.claim or (trick.pounce,)) if trick.pounce else ():
            if state.spec(cid).kind != C.TRINKET:
                objects[cid] = ObjectSnap(zone="trick", owner=cid[1])
        for s in state.seats:
            for zone, cards in (("hand", s.hand), ("library", s.library), ("graveyard", s.discard)):
                for cid in cards:
                    objects[cid] = ObjectSnap(zone=zone, owner=cid[1])
            for pile, cards in zip(C.PILES, s.piles):
                for cid in cards:
                    objects[cid] = ObjectSnap(zone=pile, owner=cid[1])
            for cards in s.attached:
                for cid in cards:
                    objects[cid] = ObjectSnap(zone="attached", owner=cid[1])
        return Snapshot(life={}, hand={str(i): len(s.hand) for i, s in enumerate(state.seats)}, objects=objects)


def trick(pounce: str, counter: str, *, seats=({}, {}), **kw) -> Table:
    """Round 1: seat 1 has Pounced `pounce`; seat 0 holds `counter` and a filler. Not yet played."""
    s0 = {**seats[0], "hand": [counter, FILLER, *seats[0].get("hand", ())]}
    s1 = {**seats[1], "hand": [FILLER, *seats[1].get("hand", ())]}
    return Table((s0, s1), pounce=pounce, **kw)
