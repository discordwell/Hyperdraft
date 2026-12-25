"""Positions of Nine Fires for the tests: a match past the mulligan, and what is laid into it."""
from __future__ import annotations

from src.ai.hearthstone.port import HAND, SEATS, Hearth, deal
from src.engine.hearthstone_core import CARDS, Minion, Move, Stone
from src.table.game import Dealt, Setup
from src.table.games.hearthstone import GAME, Hearthstone
from src.table.match import Match


def table(mine: str = "Mage", theirs: str = "Warrior") -> tuple[Hearth, int, int]:
    """A match past the mulligan with empty hands and hearths, ``mine`` to move: the match, its seat, the other."""
    game = next(m for m in (deal(mine, theirs, seed) for seed in range(99)) if m.core.first == 0)
    while game.core.phase == "mulligan":
        game.core.do(Move("done"))
    for s in game.core.sides:
        s.hand, s.hearth = [], []
    return game, 0, 1


def hold(game: Hearth, seat: int, *keys: str) -> list[int]:
    cards = [game.core.make(k) for k in keys]
    game.core.sides[seat].hand += cards
    return [c.id for c in cards]


def lay(game: Hearth, seat: int, *keys: str, down: bool = False) -> list[int]:
    stones = [Stone(game.core.make(k), down) for k in keys]
    game.core.sides[seat].hearth += stones
    return [s.id for s in stones]


def stand(game: Hearth, seat: int, *keys: str) -> int:
    """These minions, ready to attack; the id of the last one."""
    for key in keys:
        m = Minion(game.core.new_id(), CARDS[key])
        m.sick = False
        game.core.sides[seat].board.append(m)
    return m.id


def lies(game: Hearth, id: int) -> str:
    """Where this card is: hearth, hand or table; "" elsewhere."""
    return next((where for s in game.core.sides for where, cards in (("hearth", [x.card for x in s.hearth]), ("hand", s.hand), ("table", s.board))
                 for c in cards if c.id == id), "")


def legal(game: Hearth) -> dict[str, object]:
    return {a.id: a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None}


def refused(game: Hearth, id: str) -> str | None:
    return next((a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.id == id), None)


def make(game: Hearth, id: str) -> None:
    done = HAND.apply(game, legal(game)[id])
    assert done.ok, done.reason


def seen(game: Hearth, seat: int = 0) -> dict:
    return GAME.board(game, SEATS[seat])


def seated(game: Hearth, guest: int | None = None) -> Match:
    """That game as a match, with a person as its first seat, or somebody's AI in the seat ``guest``."""

    class Laid(Hearthstone):
        def deal(self, setup: Setup) -> Dealt:
            return Dealt(game, SEATS, {})

    return Match("laid", Setup("hearthstone", ("", ""), 0 if guest is None else None, "regular", 1, guest=guest), Laid())
