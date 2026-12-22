"""What one card game gives the table, and the list of games on it.

A game is a module ``src/table/games/<id>.py`` with ``GAME``, a ``TableGame``. Its rules stay in ``src/engine`` and
its port and bots in ``src/ai/<id>``; this is the seam where the table meets them.
"""
from __future__ import annotations

import importlib
from dataclasses import dataclass, field
from typing import Any, Optional

from src.ai.core.port import Action, Decision, GamePort

LEVELS = ("regular", "hard")


@dataclass(frozen=True)
class Deck:
    """A deck a person may pick. ``line`` is one sentence; ``art`` the picture that stands for it."""

    id: str
    name: str
    line: str = ""
    art: Optional[str] = None
    side: Optional[str] = None  # a game whose seats differ (SCP): which one this deck plays


@dataclass(frozen=True)
class Setup:
    """All it takes to deal a match again. ``decks`` are by seat (0, 1); ``you`` is the person's seat, None to watch."""

    game: str
    decks: tuple[str, str]
    you: Optional[int]
    level: str
    seed: int
    options: dict[str, Any] = field(default_factory=dict)


@dataclass
class Dealt:
    """A dealt, started game and who sits where: ``seats`` are the engine's player ids, ``bots`` one per bot seat."""

    game: Any
    seats: tuple[str, str]
    bots: dict[str, Any]


class TableGame:
    """Subclass per game. The five below are needed; the rest have a default."""

    id: str
    name: str
    port: GamePort  # the bots' port
    hand: GamePort  # the person's, where it differs (one attacker at a time, say); the same ``port`` otherwise

    def __init_subclass__(cls) -> None:
        if hasattr(cls, "port") and not hasattr(cls, "hand"):
            cls.hand = cls.port

    def decks(self) -> list[Deck]:
        raise NotImplementedError

    def first_match(self) -> tuple[str, str]:
        """The (your, their) decks of a newcomer's first match: an even one."""
        raise NotImplementedError

    def deal(self, setup: Setup) -> Dealt:
        """Deal and start the game from ``setup`` alone: the same setup, the same game."""
        raise NotImplementedError

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        """What ``seat`` sees, for drawing (the shape is in ``docs/cards/TABLE.md``). Names nothing hidden from it."""
        raise NotImplementedError

    def seat_for(self, deck: str) -> Optional[int]:
        """The seat this deck must sit in, or None when either will do (the table then tosses a coin)."""
        return None

    def forced(self, game: Any, decision: Decision, moves: list[Action]) -> Optional[Action]:
        """A move the table makes for the person because there is nothing to choose (Magic: a pass that is the only
        move). Never a choice the rules give the player."""
        return None

    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        """The things that happened inside one move, in order, for the client to show one after another."""
        return []


GAME_IDS = ("cats", "hearthstone", "mtg", "yugioh", "depths", "scp", "clankers", "pokemon", "finance", "minecraft")


def table_game(game_id: str) -> Optional[TableGame]:
    """The game, or None when it is not on the table yet."""
    if game_id not in GAME_IDS:
        return None
    try:
        return importlib.import_module(f"src.table.games.{game_id}").GAME
    except ModuleNotFoundError as missing:
        if missing.name == f"src.table.games.{game_id}":
            return None
        raise
