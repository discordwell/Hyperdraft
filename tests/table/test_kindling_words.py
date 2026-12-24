"""Whom a card says it does something to, and whom the rules let it: Lamplighter spoke of a creature on the bench and lit the one in front
as well (2026-12-24). So every card with something to aim is held here with everybody on the table it could be aimed at, and every effect
that asks for nobody is made, and each time those the words name are those the rules take."""
from __future__ import annotations

import re
from dataclasses import replace
from typing import Callable, Iterator

import pytest

from src.cards.kindling import BOOK, words
from src.engine import kindling_core as C
from tests.table.test_kindling import scene

Who = Callable[[C.State, C.Being], bool]


def _mine(st: C.State, b: C.Being) -> bool:
    return b in st.sides[0].beings()


#: What names one creature or more, the longer before the shorter it holds: whoever a reader would take it for.
CREATURES: tuple[tuple[str, Who], ...] = (
    ("one of your creatures that is hurt", lambda st, b: _mine(st, b) and b.hurt > 0),
    ("the newest light of one of your creatures|one of your creatures(?= gives)", lambda st, b: _mine(st, b) and bool(b.lights)),
    ("any enemy that is hurt", lambda st, b: not _mine(st, b) and b.hurt > 0),
    ("an enemy on the bench|each enemy on the bench", lambda st, b: b in st.sides[1].bench),
    ("an enemy(?= gives| loses)", lambda st, b: not _mine(st, b) and bool(b.lights)),
    ("a grown or vast creature of either side", lambda st, b: b.form.size > 1),
    ("a creature of either side(?= grows)", lambda st, b: bool(BOOK.grows.get(b.form.id))),
    ("each creature on your bench that holds no light", lambda st, b: b in st.sides[0].bench and not b.lights),
    ("an? creature on your bench", lambda st, b: b in st.sides[0].bench),
    ("your creature in front", lambda st, b: b is st.sides[0].front),
    ("the enemy in front|that one", lambda st, b: b is st.sides[1].front),
    ("every other creature, yours too", lambda st, b: True),
    ("another of your creatures|one of your creatures|each of your creatures", _mine),
    ("an enemy", lambda st, b: not _mine(st, b)),
)
OTHERS: dict[str, Callable[[C.State], list[str]]] = {
    "one of your ghosts": lambda st: [g[0] for g in st.sides[0].ghosts], "a ghost of either side": lambda st: [g[0] for s in st.sides for g in s.ghosts],
    "a card from your hand": lambda st: [h[0] for h in st.sides[0].hand], "a card from your used pile": lambda st: [h[0] for h in st.sides[0].pile],
}
NAMES = re.compile("|".join(f"(?P<n{i}>{p})" for i, p in enumerate((*(p for p, _ in CREATURES), *OTHERS))), re.I)


def named(st: C.State, said: str, but: str | None) -> list[frozenset[str]]:
    """Those each part of these words names; ``but``: whoever is spoken to, whom "another" and "every other" leave out."""
    out = []
    for m in NAMES.finditer(said):
        n = int(m.lastgroup[1:])
        if n >= len(CREATURES):
            out.append(frozenset(OTHERS[m[0].lower()](st)))
        else:
            out.append(frozenset(b.id for s in st.sides for b in s.beings() if CREATURES[n][1](st, b) and not (b.id == but and "other" in m[0])))
    return out


def everybody(front: str = "helmbeak", bench: str = "mossling", hand: tuple[str, ...] = ("temper",)) -> C.State:
    """Somebody of each kind on both sides: small, grown, vast and one that never grows, hurt and whole, with lights and with none; ghosts and used cards."""
    st = scene(front, "gatepaw", bench=[bench, "threesister", "greenwolf"], foe_bench=["sizzle", "judge", "petal"], hand=hand, lights=("sun",) * 4, foe_lights=("sun",))
    for s in st.sides:
        s.candles = 4
        s.bench[1].lights = ("leaf", "moon", "leaf", "sun")
        s.bench[1].hurt = s.bench[2].hurt = 1
        s.pile = [(f"p{s is st.sides[1]:d}", BOOK.cards["bellows"])]
        s.ghosts = [(f"g{s is st.sides[1]:d}", BOOK.cards["cackle"], BOOK.cards["cackle"])]
    return st


def aiming() -> Iterator[tuple[str, tuple[str, ...], tuple[C.Do, ...], str, C.State, str]]:
    """Whatever a card lets one aim: what it asks for, what it does, its words, and the table with it, by its id there."""
    for card in BOOK.cards.values():
        if card.kind == C.CHARM and card.does:
            yield card.name, card.aim, card.does, words.text(card), everybody(hand=(card.id, "temper")), "h0"
        for p in card.powers:
            if p.when != "always":
                held = p.when == "laid" and card.kind == C.KIN
                yield f"{card.name}, {p.when}", p.aim, p.does, words.power(p, card.kind), everybody(hand=(card.id,)) if held else everybody(bench=card.id) if card.kind == C.KIN else everybody(), "h0" if held else "y00"
        for a in card.attacks:
            yield f"{card.name}, {a.name}", (a.aim,) if a.aim else (), a.does, words.attack_more(a), everybody(front=card.id), "x0"


AIMING = [x for x in aiming() if x[1] or any(d.who in ("target", "second") for d in x[2])]


@pytest.mark.parametrize("asks, does, said, st, by", [x[1:] for x in AIMING], ids=[x[0] for x in AIMING])
def test_a_card_can_be_aimed_at_everybody_it_names_and_at_nobody_else(asks, does, said, st, by):
    assert len(asks) > max((("target", "second").index(d.who) for d in does if d.who in ("target", "second")), default=-1), "it is aimed by what it says, not by a guess"
    kinds = {"h": ("play", "lay"), "y": ("power",), "x": ("attack",)}[by[0]]
    aims = [m.targets for m in C.moves(st) if m.source == by and m.kind in kinds]
    assert aims and all(len(t) == len(asks) for t in aims)
    first = aims[0][0]  # of two, and "another" is another than that one
    taken = [frozenset(t[0] for t in aims), *(frozenset(t[1] for t in aims if t[0] == first) for _ in asks[1:])]
    everyone = named(st, said, first if asks[1:] else by)
    if any(d.who == "front" for d in does):  # Changing of the Guard speaks of the one in front as well
        everyone.remove(frozenset({"x0"}))
    assert sorted(map(sorted, taken)) == sorted(map(sorted, everyone)), said


def _done(b: C.Being) -> tuple:
    return b.form.id, b.hurt, b.lights, b.burn, b.asleep, b.stuck, b.guard, b.rage


#: Every effect of the game that asks for nobody and is not its own doer's, whichever card has it.
UNASKED = sorted({replace(d, when="") for c in BOOK.cards.values() for does in (c.does, *(p.does for p in c.powers if p.when != "always"), *(a.does for a in c.attacks)) for d in does
                  if d.op != "harder" and d.who not in ("self", "target", "second")}, key=repr)


@pytest.mark.parametrize("does", UNASKED, ids=[f"{d.op} {d.who}" for d in UNASKED])
def test_what_asks_for_nobody_is_done_to_everybody_it_names_and_to_nobody_else(does):
    st = everybody()
    for s in st.sides:
        for b in s.beings():
            b.hurt = 1
    was = {b.id: _done(b) for s in st.sides for b in s.beings()}
    said = words.power(C.Power("once", (does,)))
    everyone = named(st, said, "y00")
    C.run(st, 0, st.sides[0].bench[0], (does,), ())
    changed = frozenset(b.id for s in st.sides for b in s.beings() if _done(b) != was[b.id])
    assert everyone == [changed - ({"y00"} if does.op == "steal" else set())], said


def test_what_a_creature_does_when_it_is_laid_is_aimed_as_it_is_laid():
    """The card asks for it, and its power says whom: one is the other."""
    for card in BOOK.cards.values():
        if card.kind == C.KIN:
            assert card.aim == next((p.aim for p in card.powers if p.when == "laid"), ()), card.name
