"""Clankers on the ladder (`src.ai.core.bench`): the starter decks on the core, random-legal and the combat solvers.

Pairings. The ordered pairings, mirrors included, of the `CLAN_STARTER_DECKS`
decks whose Core and 60 cards are all in `clankers_core.catalog()`. Today these
are `CLAN_forge` and `CLAN_ethos`; a deck joins with no edit here once its
cards are in the catalog (CLK-5's MIRTH). The lists come from
`CLAN_STARTER_DECKS` (`src/cards/clankers/CLAN/decks.py`), whose import loads
the old card modules and through them the old engine; it is imported inside
`_decks` only, and CLK-7 moves the lists.

Caps. Measured 2026-12-14 over 400 random-legal games (200 pairs, run seed 1,
the four pairings) through this registry with caps that never bind: the longest
game took 29 turns and the most bot calls in one game were 304. So `turns` is
ceil(1.5 x 29) = 44 and `decisions` is ceil(1.5 x 304) = 456.

Bots. `random` chooses among the enabled actions with `bot_rng(seed)`.
`combat` is `CombatBot`: at an `attack` or `block` decision it calls
`planner.choose` with one world and the combat module's solver; at `main` and
`choice` (the refill included) it chooses among the enabled actions with
`bot_rng(seed)`. The legacy bot plays only the old engine; CLK-7 puts it on the
core. Regular and Hard come with CLK-B2.
"""
from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from typing import Any

from src.ai.clankers.combat import attack_solver, block_solver
from src.ai.clankers.port import PORT, SEATS, ClankersGame, new_game
from src.ai.core import bench, planner
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.budget import REGULAR
from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.engine import clankers_core as core

GAME = "clankers"
CAPS = Caps(turns=44, decisions=456)

SOLVERS = {"attack": attack_solver, "block": block_solver}


def _no_evaluation(game: Any, seat: str) -> float:
    return 0.0


class CombatBot:
    """Random-legal at `main` and `choice`; the combat solvers, through `planner.choose` on one world, at `attack`
    and `block`."""

    def __init__(self, seat: str, rng):
        self.seat, self.rng = seat, rng

    def decide(self, game: ClankersGame, decision: Decision, port: GamePort) -> Action:
        solver = SOLVERS.get(decision.kind)
        if solver is not None:
            return planner.choose(game, decision, port, _no_evaluation, REGULAR, self.rng, solver=solver)
        return self.rng.choice([a for a in port.legal(game, decision) if a.disabled_reason is None])


BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "combat": lambda seed, deck: lambda seat: CombatBot(seat, bot_rng(seed)),
}


@dataclass
class Match:
    """What `build_match` returns: the game and a bot per seat, kept off the game so no fork copies them."""

    game: ClankersGame
    bots: dict[str, Any]


@lru_cache(maxsize=None)
def _decks() -> dict[str, tuple[str, tuple[str, ...]]]:
    """Each starter deck the core can deal: its Core's name and its 60 card names."""
    from src.cards.clankers.CLAN.decks import CLAN_STARTER_DECKS  # loads the old card modules; CLK-7 moves the lists

    catalog = core.catalog()
    decks = {}
    for name, make in CLAN_STARTER_DECKS.items():
        core_card, cards = make()
        names = tuple(c.name for c in cards)
        if (catalog.get(core_card.name, None) is not None and catalog[core_card.name].kind == core.CORE
                and len(names) == core.DECK_SIZE
                and all(n in catalog and catalog[n].kind != core.CORE for n in names)):
            decks[name] = (core_card.name, names)
    return decks


def pairings() -> list[tuple[str, str]]:
    """The ordered pairings of the decks the core can deal, mirrors included, seat-0 deck first."""
    decks = list(_decks())
    return [(a, b) for a in decks for b in decks]


def deck_list(deck: str) -> list[str]:
    return list(_decks()[deck][1])


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    decks = _decks()
    game = new_game(seed, [core.SeatSpec(SEATS[0], *decks[deck_a]), core.SeatSpec(SEATS[1], *decks[deck_b])])
    return Match(game, {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.state.turn)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played."""
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the cards on its floor at the end, parts included."""
    state = match.game.state
    return [sorted(state.objects[o].card for o in state.seats[s].floor) for s in state.order]


def digest(match: Match) -> str:
    """The running sha256 of every event the game's actions made (core ids hold no uuid)."""
    return match.game.digest
