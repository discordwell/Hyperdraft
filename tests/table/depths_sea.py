"""Small seas of Depths for its tests, and matches in which they lie."""
from __future__ import annotations

import random
from collections.abc import Iterator
from dataclasses import replace

from src.ai.depths.port import PORT, DepthsGame
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import Held, Move
from src.table.game import Setup
from src.table.games.depths import board
from src.table.match import Match

END = Move("end")


def sea(mine: dict[str, int] = {}, theirs: dict[str, int] = {}, hand: tuple[str, ...] = (), torpedoes=10, sonar=10) -> C.Sea:
    """Side 0 to move with these boats in the water (card name -> depth), ready to fire, and these cards in hand."""
    s = C.new_sea((FLEETS["wolfpack"], FLEETS["deep"]), 1)
    for side, boats in enumerate((mine, theirs)):
        for name, depth in boats.items():
            s.put(side, CARDS[name], depth, name).fresh = False
    s.sides[0].hand = [Held(name, CARDS[name]) for name in hand]
    s.sides[0].torpedoes, s.sides[0].sonar, s.sides[1].sonar = torpedoes, sonar, 0
    return s


def fires(s: C.Sea, source: str) -> set[str]:
    return {m.targets[0] for m in C.moves(s) if m.kind == "fire" and m.source == source}


def told(s: C.Sea, seat: str = "p1") -> dict:
    """The board as this seat is told it."""
    return board(DepthsGame(s), seat)


def listed(s: C.Sea) -> list:
    """Every move of the table, those that cannot be made with their reason."""
    game = DepthsGame(s)
    return PORT.legal(game, PORT.decision(game))


def walk(seed: int, moves: int) -> Iterator[tuple[DepthsGame, object]]:
    """Positions of a match between two fleets that move at random."""
    rng, ids = random.Random(seed), list(FLEETS)
    game = DepthsGame(C.new_sea((FLEETS[ids[seed % 4]], FLEETS[ids[seed // 4 % 4]]), seed))
    for _ in range(moves):
        d = PORT.decision(game)
        if d is None:
            return
        yield game, d
        able = [a for a in PORT.legal(game, d) if not a.disabled_reason]
        ends = [a for a in able if a.kind != "end"]
        assert PORT.apply(game, rng.choice(ends if ends and rng.random() < 0.8 else able)).ok


def laid(decks, turn, light, purses, hands, standing, *boats) -> C.Sea:
    """A position out of a match, side 0 to move. A boat: side, card or Flagship, depth, hull left, and of "seen", "dark", "shape" (the
    other side does not know it) and "spent" what holds."""
    s = C.new_sea(tuple(FLEETS[d] for d in decks), 1)
    s.turn = turn
    s.shift = light - (s.round - 1) // C.LIGHT_EVERY
    for n, (side, name, depth, left, how) in enumerate(boats, 1):
        boat = s.boats.get(name) or C.Boat(f"{name} {n}", CARDS[name], side, depth, n, turn - 2)
        s.boats[boat.id] = boat
        boat.depth, boat.damage, boat.fresh = depth, boat.card.hull - left, False
        boat.found, boat.known, boat.loaded = "seen" in how, "shape" not in how, "spent" not in how
    for side, (torpedoes, sonar), cards, orders in zip(s.sides, purses, hands, standing):
        side.torpedoes, side.sonar = torpedoes, sonar
        side.hand = [Held(f"{name} {n}", CARDS[name]) for n, name in enumerate(cards)]
        side.standing = [Held(f"{name} in force", CARDS[name]) for name in orders]
    s._gather_auras()
    s.relight()
    return s


def match_of(*decks: str, seed: int = 3, guest: int = 0, **more) -> Match:
    """A match without a bot's own first move, in which a test lays its boats; then ``again`` it."""
    return Match("0" * 16, Setup("depths", decks, None, "hard", seed, guest=guest, **more))


def again(match: Match, game: DepthsGame | None = None) -> Match:
    """The table looks once more at what lies in the water."""
    game = game or match.game
    d = PORT.decision(game)
    match.now = replace(match.now, game=game, mover=d.seat, moves=PORT.legal(game, d))
    return match


def all_seen(s: C.Sea) -> None:
    for boat in s.boats.values():
        boat.found = boat.known = True
