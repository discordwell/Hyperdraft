"""What the computer does not even weigh: spending something on what is known or empty. Seen in two matches on Hard (critic, 2026-12-24)."""
from __future__ import annotations

import random

from src.ai.scp.bot import choices
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, THIEVES, Site
from tests.ai.scp.test_rules import hold, laid, pass_turn, site

ORDER = lambda card: card.kind == "order" and not card.on.get("looked")


def named(key: str):
    return lambda card: card.key == key


def with_a_lie(seen: bool, heat: int = 1) -> Site:
    """The guards' turn; an order lies in cell 1 with heat on it, and nothing in their hand could move that."""
    s = site("corridor", "redrite")
    lie = hold(s, GUARDS, ORDER)
    laid(s, lie, 1, heat)
    s.hand[GUARDS] = [c for c in s.hand[GUARDS] if s.cards[c].kind == "door"]
    if seen:
        s.seen.add(lie)
    pass_turn(s)
    return s


def test_no_heat_goes_on_a_lie_the_thieves_have_seen():
    assert ("heat", 1) in choices(with_a_lie(seen=False))
    s = with_a_lie(seen=True)
    assert ("heat", 1) in s.moves() and ("heat", 1) not in choices(s)
    s.cards = (*s.cards, next(c for c in (*s.cards, *site("blackfiles").cards) if c.key == "archivist"))
    s.table[GUARDS].append(len(s.cards) - 1)  # he lays a monster there, and the heat stays
    assert ("heat", 1) in choices(s)


def test_a_monster_they_have_seen_still_gets_its_heat():
    s = site("corridor", "redrite")
    monster = hold(s, GUARDS, lambda card: card.kind == MONSTER)
    laid(s, monster, 1, 1)
    s.seen.add(monster)
    pass_turn(s)
    assert ("heat", 1) in choices(s)


def before_a_door(key: str, card: bool, crew: str, known: bool) -> tuple[Site, tuple]:
    """The thieves' turn with The Burning Elevator in hand, and one door before cell 1; ``card``: something lies behind it."""
    s = site("blackfiles", "wreckers")
    s.table[THIEVES] = [s.table[THIEVES][0]]
    door, fire = hold(s, GUARDS, named(key)), hold(s, THIEVES, named("fire"))
    s.acts = 9
    if card:
        s.do(("lay", hold(s, GUARDS, ORDER), 1))
    s.do(("door", door, 1))
    pass_turn(s)
    s.money[THIEVES] = 20
    s.table[THIEVES].append(hold(s, THIEVES, named(crew)))
    s.hand[THIEVES].remove(s.table[THIEVES][-1])
    if known:
        s.shut.add(door)
    return s, ("play", fire, (1, 0))


def test_no_wrecker_goes_on_a_door_before_an_empty_cell_that_is_cheap_or_unknown():
    s, burn = before_a_door("rook", card=False, crew="cross", known=False)
    assert burn in s.moves() and burn not in choices(s)
    s, burn = before_a_door("rook", card=False, crew="cross", known=True)
    assert burn in s.moves() and burn not in choices(s)
    s, burn = before_a_door("rook", card=True, crew="cross", known=False)
    assert burn in choices(s)


def test_a_dear_door_is_wrecked_before_the_next_monster_lies_behind_it():
    """The Black Vault, 5 for Chief Sato: The Elevator spent on it was well played (the same critic)."""
    s, burn = before_a_door("vault", card=False, crew="sato", known=True)
    assert burn in choices(s)


def test_nobody_is_hired_twice():
    s = site("blackfiles", "wreckers")
    one = hold(s, THIEVES, named("sato"))
    s.hand[THIEVES].remove(one)
    two = hold(s, THIEVES, named("sato"))
    s.hand[THIEVES].append(one)
    pass_turn(s)
    s.money[THIEVES] = 20
    assert any(m[:2] == ("play", one) or m[:2] == ("play", two) for m in choices(s))
    s.do(("play", one, None))
    again = [m for m in s.moves() if m[:2] == ("play", two)]
    assert again and not set(again) & set(choices(s))


def test_no_break_in_stands_before_a_door_that_nobody_can_pass():
    """The office behind a closed Front Desk with nobody to break it: they turned back at once, and two cells had heat for it."""
    s = site("nightshift", "wreckers")
    s.table[THIEVES] = [c for c in s.table[THIEVES] if not s.cards[c].breaks]
    pass_turn(s)
    s.money[THIEVES] = 3
    assert ("run", OFFICE) in s.moves() and ("run", OFFICE) not in choices(s)
    breaker = next(c for c in (*s.hand[THIEVES], *s.deck[THIEVES]) if s.cards[s.cells[OFFICE].doors[0]].door in s.cards[c].breaks)
    s.table[THIEVES].append(breaker)
    s.money[THIEVES] = 20
    assert ("run", OFFICE) in choices(s)


def test_there_is_always_something_to_do():
    for seed in range(8):
        s, r = site("blackfiles", "wreckers", seed), random.Random(seed)
        while s.over is None and s.turn < 30:
            left = choices(s)
            assert left and set(left) <= set(s.moves())
            s.do(r.choice(left))
