"""Finance on the ladder (``src.ai.core.bench``): the served decks, random-legal, Regular and Hard."""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass, field
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.finance.bot import Bot
from src.ai.finance.port import PORT, SEATS, move_of
from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C

GAME = "finance"
CAPS = Caps(turns=120, decisions=3000)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    game: C.Floor
    bots: dict[str, Any]
    played: list[Counter] = field(default_factory=lambda: [Counter(), Counter()])


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(name: str) -> list[str]:
    return [card.name for card in deck(name)]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = C.new_floor(seed, (deck(deck_a), deck(deck_b)))
    return Match(game, {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


class _Counted:
    """The port, counting the cards each seat plays."""

    def __init__(self, match: Match):
        self.match = match

    def __getattr__(self, name: str) -> Any:
        return getattr(PORT, name)

    def apply(self, game: C.Floor, action: Any) -> Any:
        seat, move = C.to_move(game), move_of(action.id)
        card = next((c for i, c in game.seats[seat].hand if i == move[1]), None) if move[0] == "play" else None
        result = PORT.apply(game, action)
        if result.ok and card is not None:
            self.match.played[seat][card.name] += 1
        return result


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, _Counted(match), match.bots, caps, meter, turn=lambda g: g.turn)


def casts(match: Match) -> list[dict[str, int]]:
    return [dict(c) for c in match.played]


def in_play(match: Match) -> list[list[str]]:
    return [sorted(p.card.name for p in s.floor + s.fixtures) for s in match.game.seats]


def digest(match: Match) -> str:
    return repr(match.game.key())
