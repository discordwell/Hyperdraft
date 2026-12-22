"""Yu-Gi-Oh! on the ladder (``src.ai.core.bench``) and, through it, at the table: the served decks and the bots."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.yugioh.bot import HARD, REGULAR, Bot
from src.ai.yugioh.port import PORT, SEATS, DuelGame, new_game
from src.cards.yugioh.core_decks import DECKS

GAME = "yugioh"
CAPS = Caps(turns=150, decisions=1500)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, REGULAR, bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, HARD, bot_rng(seed)),
}


@dataclass
class Match:
    game: DuelGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return list(DECKS[deck].main)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    return Match(new_game(DECKS[deck_a], DECKS[deck_b], seed), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.duel.turn)


def casts(match: Match) -> list[dict[str, int]]:
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    d = match.game.duel
    return [sorted([m.card.name for m in d.mons(s)] + [b.card.name for b in d.backs(s)]) for s in (0, 1)]


def digest(match: Match) -> str:
    return repr(PORT.facts(match.game))
