"""The draft on the ladder (``src.ai.core.bench``): the ten ready decks, one for each pair of colours, and the bots."""
from __future__ import annotations

import hashlib
import json
import random
import time
from dataclasses import dataclass
from typing import Any, Callable, Iterator

from src.ai.core import bench
from src.ai.core.bench import Caps, RandomLegal
from src.ai.core.port import Action, Decision
from src.ai.core.seeds import bot_rng
from src.ai.draft import player as mind
from src.ai.draft.port import HAND, PORT, SEAT_INDEX, SEATS, DraftGame, new_game
from src.ai.draft.words import Words
from src.cards.cube.decks import DECKS, listed
from src.engine import draft_core as D

GAME = "draft"
CAPS = Caps(turns=100, decisions=1500)
#: What somebody plays who only presses Play: creatures that grow against creatures that come twice. Even on Hard (51 of
#: 100, 126 matches) and close on Regular (57, 120), eight turns each, and the lead changes hands two or three times.
FIRST = ("WG", "WU")


class Seat:
    """A bot as the table and the ladder ask it."""

    def __init__(self, seat: str, level: str, dice: random.Random):
        self.seat = seat
        self.player = mind.Player(SEAT_INDEX[seat], level, dice)

    @property
    def clock(self) -> Callable[[], float]:
        return self.player.clock

    @clock.setter
    def clock(self, clock: Callable[[], float]) -> None:
        self.player.clock = clock

    def decide(self, game: DraftGame, d: Decision, port: Any) -> Action:
        return PORT.action(game, self.player.move(game.g))


BOTS: dict[str, bench.Factory] = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": lambda seed, deck: lambda seat: Seat(seat, "regular", bot_rng(seed)),
    "hard": lambda seed, deck: lambda seat: Seat(seat, "hard", bot_rng(seed)),
}


@dataclass
class Match:
    game: DraftGame
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return listed(deck)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = new_game((deck_list(deck_a), deck_list(deck_b)), seed)
    return Match(game, {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})


def play(match: Match, caps: Caps, meter: bench.Meter) -> bench.Played:
    return bench.play_port(match.game, PORT, match.bots, caps, meter, turn=lambda game: game.g.turn)


def casts(match: Match) -> list[dict[str, int]]:
    return [dict(c) for c in match.game.casts]


def in_play(match: Match) -> list[list[str]]:
    g = match.game.g
    return [sorted(g.obj[i].card.name for i in g.bf if g.obj[i].ctl == s) for s in (0, 1)]


def digest(match: Match) -> str:
    return hashlib.sha256(json.dumps(PORT.facts(match.game), sort_keys=True).encode()).hexdigest()


def lines(game: DraftGame, seat: str, seconds: float, dice: random.Random) -> list[tuple[Action, ...]]:
    """The best few ways to play on from here, as moves of the person's port. ``game`` may be the true one: the search
    deals what the seat cannot see again before it looks."""
    return [tuple(by_hand(game, line)) for line in mind.best_lines(game.g, SEAT_INDEX[seat], dice, time.monotonic, seconds)]


def by_hand(game: DraftGame, line: list[tuple]) -> Iterator[Action]:
    """A line of the bot's, with attackers and blockers put forward one at a time."""
    words, asked = Words(game.g, game.g.ask.seat), game.g.ask.kind
    for n, move in enumerate(line):
        follows = line[n + 1] if n + 1 < len(line) else None
        if move[0] in ("attack", "block"):
            want = {(i, SEATS[1 - game.g.active]) for i in move[1]} if move[0] == "attack" else set(move[1])
            for who, at in game.placed:
                if (who, at) not in want:
                    off = "home" if move[0] == "attack" else "unguard"
                    yield Action(f"{off}:{who}", f"{words.yours(who)} stays out of it", off, source=who)
            for who, at in sorted(want - set(game.placed)):
                on, name = ("send", f"send:{who}") if move[0] == "attack" else ("guard", f"guard:{who}>{at}")
                yield Action(name, f"{words.yours(who)} attacks" if on == "send" else f"{words.yours(who)} blocks {words.thing(at)}",
                             on, source=who, targets=(at,))
            if move[1] or asked != "main":
                yield Action(f"go:{move[0]}", words.move(move), move[0])
            else:
                yield Action("go:end", "End turn", "end")
        elif move == D.PASS and asked == "main":
            if follows is None:
                yield Action("go:end", "End turn", "end")
        elif move == D.PASS and HAND.decision(game).kind == "block":
            yield Action("go:block", "No blocks", "block")
        else:
            yield PORT.action(game, move)
