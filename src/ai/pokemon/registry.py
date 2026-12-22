"""Pokémon on the ladder (``src.ai.core.bench``) and for ``scripts/yardstick.py``: the served decks and the bots."""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass, field
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.pokemon import bot
from src.ai.pokemon.port import PORT, SEATS
from src.cards.pokemon.printed import decks
from src.cards.pokemon.printed.cards import dealt_cards
from src.engine.pokemon_core import Game, new_game

GAME = "pokemon"
CAPS = Caps(turns=120, decisions=4000)  # a deck of 60 is drawn out long before

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": bot.make("regular"),
    "hard": bot.make("hard"),
}


@dataclass
class Match:
    game: Game
    bots: dict[str, Any]
    plays: tuple[Counter, Counter] = field(default_factory=lambda: (Counter(), Counter()))


class _Counting:
    """``PORT``, noting the cards each seat plays."""

    def __init__(self, match: Match):
        self.match = match

    def __getattr__(self, name: str) -> Any:
        return getattr(PORT, name)

    def apply(self, game: Game, a: Any) -> Any:
        result = PORT.apply(game, a)
        for beat in game.beats:
            if beat["do"] in ("play", "bench", "evolve", "attach") and "seat" in beat:
                self.match.plays[beat["seat"]].update(game.cards[c].name for c in beat["cards"])
        return result


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in decks.DECKS for b in decks.DECKS]


def deck_list(deck: str) -> list[str]:
    return decks.deck_list(deck)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    cards, piles = dealt_cards((deck_a, deck_b), seed)
    return Match(new_game(cards, piles, seed), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, _Counting(match), match.bots, caps, meter, turn=lambda g: g.turn)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played; a first Pokémon, placed face down, counts too."""
    placed = [Counter(match.game.cards[m.cards[0]].name for m in s.mons() if m.came == 0) for s in match.game.seats]
    return [dict(p + q) for p, q in zip(match.plays, placed)]
