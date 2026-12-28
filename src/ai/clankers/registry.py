"""Clankers on the ladder (`src.ai.core.bench`): the four served decks, random-legal, Regular and Hard.

`turns` counts each side's turns. No match gets near the cap: from turn `clankers_core.OVERTIME` on, whoever starts a
turn loses workshop.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Optional

from src.ai.clankers.bot import HARD, REGULAR, Bot
from src.ai.clankers.port import PORT, SEATS, ClankersGame, new_game
from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.engine import clankers_core as core

GAME = "clankers"
CAPS = Caps(turns=60, decisions=2000)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, REGULAR, bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, HARD, bot_rng(seed)),
}


@dataclass
class Match:
    """What `build_match` returns: the game and a bot per seat, kept off the game so no fork copies them."""

    game: ClankersGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in core.decks() for b in core.decks()]


def deck_list(deck: str) -> list[str]:
    return list(core.decks()[deck].cards)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any, lists: Optional[core.Lists] = None) -> Match:
    return Match(new_game(seed, deck_a, deck_b, lists), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.state.turn)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played."""
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of its robots, their parts and its machines at the end."""
    s = match.game.state
    return [sorted(c.name for c, r, p in core.sources(s, i) if r is not None or p is not None) for i in (0, 1)]


def digest(match: Match) -> str:
    return match.game.digest
