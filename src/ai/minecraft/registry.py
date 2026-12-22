"""Minecraft on the ladder (`src.ai.core.bench`): the five served decks, random-legal, Regular and Hard.

`turns` counts each side's turns. A match that reaches the cap is a draw for the ladder; at the table nothing stops it.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.minecraft.bot import Bot
from src.ai.minecraft.port import PORT, SEATS, MinecraftGame, new_game
from src.cards.minecraft.world import DECKS

GAME = "minecraft"
CAPS = Caps(turns=90, decisions=2000)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    """What `build_match` returns: the game and a bot per seat, kept off the game so no fork copies them."""

    game: MinecraftGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return list(DECKS[deck])


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = new_game((DECKS[deck_a], DECKS[deck_b]), seed)
    return Match(game, {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: g.world.turn + 1)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played."""
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of its pieces and gear at the end."""
    w = match.game.world
    return [sorted([p.card.name for p in w.pieces.values() if p.owner == i] + [w.names[g] for g in s.gear if g])
            for i, s in enumerate(w.seats)]


def digest(match: Match) -> str:
    return match.game.digest
