"""Depths on the ladder (``src.ai.core.bench``): the served fleets, random-legal, Regular and Hard."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT, SEATS, DepthsGame, new_game
from src.cards.depths.fleets import FLEETS

GAME = "depths"
CAPS = Caps(turns=100, decisions=1500)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    game: DepthsGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in FLEETS for b in FLEETS]


def deck_list(deck: str) -> list[str]:
    return [c.name for c in FLEETS[deck].cards]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    return Match(new_game((FLEETS[deck_a], FLEETS[deck_b]), seed), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.sea.turn)


def casts(match: Match) -> list[dict[str, int]]:
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    return [sorted(b.card.name for b in match.game.sea.of(i)) for i in (0, 1)]


def digest(match: Match) -> str:
    return match.game.digest
