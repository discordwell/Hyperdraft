"""Cats on the ladder (`src.ai.core.bench`): the six served decks, random-legal, Regular, Hard and the legacy tiers.

Caps. A game is 9 rounds, so `turns` is ceil(1.5 x 9) = 14 rounds and never
binds. `decisions` is 1.5 times the most bot calls in one of 600 random-legal
games (the 36 ordered pairings, run seed 1, through this registry), measured
2026-12-13: the most was 27 calls (9 rounds of Pounce, Counter and claim), so
`decisions` is ceil(1.5 x 27) = 41.

Bots:

- `random` chooses among the enabled actions with `bot_rng(seed)`;
- `regular` is `bot.Bot(seat, "regular", rng)`;
- `hard` is `bot.Bot(seat, "hard", rng)`, which draws its worlds from `rng`;
- `legacy` is the legacy bot's Hard tier (`src/ai/cats_adapter.py`), the rung
  `bench.bar` judges criterion 1 against; it reads the other seat's hidden hand.
  `legacy-medium` and `legacy-easy` are its other two tiers. Each is
  `CatsAIAdapter(tier, seat).choose(state)` answered as the port's action. None
  draws on its seed: Easy draws from the state's own numbers, so a paired run
  replays.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEAT_INDEX, SEATS, CatsGame, claim_action, new_game, play_action
from src.ai.cats_adapter import CatsAIAdapter
from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C

GAME = "cats"
CAPS = Caps(turns=14, decisions=41)


class Legacy:
    """A tier of the legacy bot as a port bot: its core action, answered as the action `port.legal` lists."""

    def __init__(self, seat: str, tier: str):
        self.bot = CatsAIAdapter(tier, seat=SEAT_INDEX[seat])

    def decide(self, game: CatsGame, decision: Decision, port: GamePort) -> Action:
        a = self.bot.choose(game.state)
        return play_action(game.state, a.card) if a.kind == C.PLAY else claim_action(game.state, a.seat, a.pile)


def _legacy(tier: str) -> bench.Factory:
    return lambda seed, deck: lambda seat: Legacy(seat, tier)


BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
    "legacy": _legacy("hard"),
    "legacy-medium": _legacy("medium"),
    "legacy-easy": _legacy("easy"),
}


@dataclass
class Match:
    """What `build_match` returns: the game and a bot per seat, kept off the game so no fork copies them."""

    game: CatsGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """The 36 ordered pairings of the served decks, mirrors included, seat-0 deck first."""
    return [(a, b) for a in CATS_DECKS for b in CATS_DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in CATS_DECKS[deck][1]]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = new_game((CATS_DECKS[deck_a], CATS_DECKS[deck_b]), seed)
    return Match(game, {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.state.round)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played (a Trinket's play included)."""
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the cards in its piles and attached to them at the end."""
    state = match.game.state
    return [sorted(state.spec(cid).name for zone in (*s.piles, *s.attached) for cid in zone) for s in state.seats]


def digest(match: Match) -> str:
    """The running sha256 of every event the game's actions made (core ids hold no uuid)."""
    return match.game.digest
