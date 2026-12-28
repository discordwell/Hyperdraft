"""SCP on the ladder (``src.ai.core.bench``, ``scripts/yardstick.py``) and on the table: its decks and its bots."""
from __future__ import annotations

import hashlib
from dataclasses import dataclass
from typing import Any, Optional, Sequence

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.seeds import bot_rng
from src.ai.scp.bot import Bot, Quick
from src.ai.scp.port import PORT, SEATS, Game
from src.cards.scp.site import CREWS, DECKS, FRONT, SITES
from src.engine import scp_core as C

GAME = "scp"
CAPS = Caps(turns=C.MAX_TURNS // 2 + 1, decisions=1500)

BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "quick": lambda seed, deck: lambda seat: Quick(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Bot(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    game: Game
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """The guards sit in seat 0 and move first."""
    return [(g.key, t.key) for g in SITES for t in CREWS]


def deck_list(deck: str) -> list[str]:
    return [c.name for c in DECKS[deck].cards]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any, lists: Optional[Sequence[Sequence[str]]] = None) -> Match:
    """``lists``: other cards for the two leaders, by their keys, in place of what the decks hold (the road's)."""
    guards, thieves = DECKS[deck_a], DECKS[deck_b]
    if (guards.side, thieves.side) != (C.GUARDS, C.THIEVES):  # their cards mean nothing on the other side, and every move with one of them breaks
        raise ValueError(f"{guards.name} and {thieves.name} cannot play each other so: the guards sit in seat 0, the thieves in seat 1")
    cards = [[C.BOOK[key] for key in own] for own in lists] if lists else [guards.cards, thieves.cards]
    for deck, own in zip((guards, thieves), cards):
        if any(c.side != deck.side for c in own):
            raise ValueError(f"{deck.name} cannot use a card of the other side")
    site = C.deal((guards.boss, list(cards[0])), (thieves.boss, list(cards[1])), seed, FRONT)
    return Match(Game(site), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda g: (g.site.turn + 1) // 2)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played, laid or used."""
    return [dict(p) for p in match.game.plays]


def in_play(match: Match) -> list[list[str]]:
    s = match.game.site
    mine = [c for c in s.table[C.GUARDS]] + [c for cell in s.cells for c in [cell.card, *cell.doors] if c >= 0]
    return [sorted(s.cards[c].name for c in mine), sorted(s.cards[c].name for c in s.table[C.THIEVES])]


def digest(match: Match) -> str:
    return hashlib.sha256(repr(sorted(PORT.facts(match.game).items())).encode()).hexdigest()
