"""Kindling on the ladder (``src.ai.core.bench``): the served decks, random-legal, Regular and Hard."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.kindling.bot import BUDGETS, Bot
from src.ai.kindling.port import PORT, SEATS, KindlingGame, new_game
from src.cards.kindling import BOOK, DECKS

GAME = "kindling"
CAPS = Caps(turns=100, decisions=1500)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, BUDGETS["regular"], bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, BUDGETS["hard"], bot_rng(seed)),
}


@dataclass
class Match:
    game: KindlingGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return [BOOK.cards[c].name for c in DECKS[deck].cards]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    return Match(new_game((deck_a, deck_b), seed), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.st.turn)


def casts(match: Match) -> list[dict[str, int]]:
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    return [sorted(b.form.name for b in side.beings()) for side in match.game.st.sides]


def digest(match: Match) -> str:
    return match.game.digest
