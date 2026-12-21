"""Seeded Clankers games through the port, for the Clankers bot tests (not a test file).

The decks are named, not read from the registry, so a deck that joins the
registry later (CLK-5's MIRTH) does not join these tests.
"""
from __future__ import annotations

import random
from functools import lru_cache
from typing import Callable, Iterator, Optional

from src.ai.clankers.port import PORT, ClankersGame, new_game
from src.ai.core.port import Action, Decision
from src.engine import clankers_core as core

DECKS = ("CLAN_forge", "CLAN_ethos")
PAIRINGS = [(a, b) for a in DECKS for b in DECKS]  # the 4 ordered pairings, seat p1's deck first


@lru_cache(maxsize=None)
def deck(name: str) -> tuple[str, tuple[str, ...]]:
    """A starter deck as the core takes it: its Core's name and its 60 card names."""
    from src.cards.clankers.CLAN.decks import CLAN_STARTER_DECKS  # loads the old card modules; read here only

    core_card, cards = CLAN_STARTER_DECKS[name]()
    return core_card.name, tuple(c.name for c in cards)


def game(i: int) -> ClankersGame:
    """Game `i`: pairing `i mod 4`, dealt from seed `i`."""
    a, b = PAIRINGS[i % len(PAIRINGS)]
    return new_game(i, [core.SeatSpec("p1", *deck(a)), core.SeatSpec("p2", *deck(b))])


def enabled(g: ClankersGame, d: Decision) -> list[Action]:
    return [a for a in PORT.legal(g, d) if a.disabled_reason is None]


def walk(g: ClankersGame, rng: random.Random,
         policy: Optional[Callable[[list[Action]], Action]] = None) -> Iterator[tuple[Decision, list[Action], Action]]:
    """Play `g` to its end with random enabled actions (or `policy`'s); yield each decision, its actions and the one
    taken, before it is applied."""
    while (d := PORT.decision(g)) is not None:
        actions = PORT.legal(g, d)
        options = [a for a in actions if a.disabled_reason is None]
        chosen = policy(options) if policy else rng.choice(options)
        yield d, actions, chosen
        result = PORT.apply(g, chosen)
        assert result.ok, result.reason


def no_attacks(rng: random.Random) -> Callable[[list[Action]], Action]:
    """A random policy that never declares an attacker, so a seeded game lasts past turn 12."""
    return lambda options: rng.choice([a for a in options if a.kind != "declare_attacker"])


def until(g: ClankersGame, rng: random.Random, stop: Callable[[ClankersGame], bool],
          policy: Optional[Callable[[list[Action]], Action]] = None) -> ClankersGame:
    """Step `g` with random enabled actions until `stop(g)` holds; it must hold before the game ends."""
    while not stop(g):
        d = PORT.decision(g)
        assert d is not None, "the game ended first"
        options = enabled(g, d)
        assert PORT.apply(g, policy(options) if policy else rng.choice(options)).ok
    return g


def at_main(turn: int) -> Callable[[ClankersGame], bool]:
    """At the first main decision of `turn`."""
    def stop(g: ClankersGame) -> bool:
        p = core.pending(g.state)
        return g.state.turn == turn and p is not None and p.kind == "main"
    return stop
