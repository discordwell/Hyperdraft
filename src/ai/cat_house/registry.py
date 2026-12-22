"""Cats on the ladder (``src.ai.core.bench``): the six decks, and the random, Regular and Hard players."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.cat_house.bot import Bot
from src.ai.cat_house.port import PORT, SEATS, cat_id, digest as position
from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.cards.cats.house import DECKS
from src.engine import cat_house as E

GAME = "cat_house"
CAPS = Caps(turns=E.ROUNDS + 1, decisions=60)  # a match is ten rounds; neither cap is ever reached

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    game: E.House
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return [cat.name for cat in DECKS[deck].cats]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    a, b = DECKS[deck_a], DECKS[deck_b]
    return Match(E.deal(((a.head, a.cats), (b.head, b.cats)), seed), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda h: h.round)


def casts(match: Match) -> list[dict[str, int]]:
    return [{name: names.count(name) for name in names} for names in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    return [sorted(match.game.cats[c].name for c, _ in E.cats_at(match.game, side)) for side in (0, 1)]


def digest(match: Match) -> str:
    return position(match.game)
