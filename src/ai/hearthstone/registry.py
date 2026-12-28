"""Hearthstone for ``src.ai.core.bench`` and the table: the nine decks, the bots, a seeded match."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Optional

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import PORT, SEATS, Hearth, Lists, deal
from src.cards.hearth.decks import CLASSES
from src.cards.hearth.decks import deck as deck_of
from src.engine.hearthstone_core import CARDS

GAME = "hearthstone"
CAPS = Caps(turns=90, decisions=1500)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(SEATS.index(seat), "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(SEATS.index(seat), "hard", bot_rng(seed)),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat, kept off the game so that no copy holds them."""

    game: Hearth
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """Every two different classes."""
    return [(a, b) for i, a in enumerate(CLASSES) for b in CLASSES[i + 1:]]


def deck_list(deck: str) -> list[str]:
    return [CARDS[key].name for key in deck_of(deck).cards]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any, lists: Optional[Lists] = None) -> Match:
    return Match(deal(deck_a, deck_b, seed, lists), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.core.turn)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card played, and how often."""
    return [dict(c) for c in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    return [sorted(CARDS[m.key].name for m in s.board) for s in match.game.core.sides]


def digest(match: Match) -> str:
    import hashlib
    return hashlib.sha256(repr(sorted(PORT.facts(match.game).items())).encode()).hexdigest()
