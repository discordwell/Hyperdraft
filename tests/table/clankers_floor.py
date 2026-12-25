"""Small floors of Clankers for its tests: a turn of a match with nothing standing anywhere, and what one puts there."""
from __future__ import annotations

from src.ai.clankers.port import ClankersGame
from src.engine import clankers_core as C
from src.table.games.clankers import GAME


def begun(seed: int, *decks: str) -> C.State:
    s = C.new_game(seed, *decks)
    C.do(s, ("keep",)), C.do(s, ("keep",))
    return s


def floor(turn: int = 5, *decks: str, compute: int = 10) -> C.State:
    """A turn that has just begun: both floors are empty, and nobody holds a card."""
    s = begun(1, *(decks or ("forge", "bulwark")))
    for seat in s.seats:
        seat.hand.clear()
    s.turn, s.active = turn, (turn - 1) % 2
    s.seats[s.active].compute = compute
    return s


def stand(s: C.State, seat: int, chassis: str, *parts: str) -> C.Robot:
    """A robot that has stood there since last turn, its parts from the inside out."""
    r = C.Robot(C.new_id(s), C.card(chassis))
    r.fresh = False
    r.parts = [piece(s, p) for p in parts]
    s.seats[seat].floor.append(r)
    return r


def piece(s: C.State, name: str) -> C.Piece:
    return C.Piece(C.new_id(s), C.card(name))


def give(s: C.State, seat: int, name: str) -> str:
    x = C.new_id(s)
    s.names[x] = C.card(name)
    s.seats[seat].hand.append(x)
    return x


def attack(s: C.State, *robots: C.Robot, block: tuple[C.Robot, C.Robot] | None = None) -> None:
    """These attack; of ``block`` the first stands in the way of the second."""
    for r in robots:
        C.do(s, ("send", r.id))
    C.do(s, ("fight",))
    if block:
        C.do(s, ("block", block[0].id, block[1].id))
    if s.phase == "block":
        C.do(s, ("hold",))


def names(pieces) -> list[str]:
    return [p.card.name for p in pieces]


def told(s: C.State, seat: str = "p1") -> dict:
    """The board as this seat is told it."""
    return GAME.board(ClankersGame(s), seat)
