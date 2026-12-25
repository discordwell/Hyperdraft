"""Matches for the tests of the table: any of the twelve games dealt from a seed, with bots that move at random."""
from __future__ import annotations

import random
from dataclasses import replace

from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match

GAMES = [g for g in GAME_IDS if table_game(g) is not None]


def setup(game: str, seed: int, you: int | None = None) -> Setup:
    rules = table_game(game)
    mine, theirs = rules.first_match()
    seat = rules.seat_for(mine)
    seat = seat if seat is not None else (you if you is not None else seed % 2)
    return Setup(game, (mine, theirs) if seat == 0 else (theirs, mine), seat, "regular", seed)


class _Random:
    """A stand-in bot: these tests are about the table, not about good play."""

    def __init__(self, seed: int):
        self.rng = random.Random(seed)

    def decide(self, game, decision, port):
        return self.rng.choice([a for a in port.legal(game, decision) if not a.disabled_reason])


def begin(game: str, seed: int, you: int | None = None) -> Match:
    match = Match("0" * 16, setup(game, seed, you))
    match.bots = {pid: _Random(seed) for pid in match.bots}
    return match


def seat_two(game: str, seed: int) -> Match:
    """A person and a guest, and no bot."""
    asked = setup(game, seed)
    return Match("1" * 16, replace(asked, guest=1 - asked.you))


def enabled(match: Match, seat: str | None = None) -> list:
    return [a for a in match.legal(seat) if not a.disabled_reason]


def theirs(match: Match) -> None:
    """The bot's moves, until it is the person's turn or all is over."""
    while match.foe_step():
        pass


def walk(match: Match, rng: random.Random, moves: int, each=lambda match, move: None, after=lambda match: None) -> None:
    for _ in range(moves):
        theirs(match)
        if match.ended is not None:
            return
        move = rng.choice(enabled(match))
        each(match, move)
        assert match.act(move.id) is None
        after(match)
