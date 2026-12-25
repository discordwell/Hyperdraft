"""A Magic match on the table from a position laid by hand, for the tests of its rules and its bot."""
from __future__ import annotations

import random
from typing import Any, Callable, Iterable, Optional, Union

from src.ai.mtg import port as P
from src.ai.mtg.bot import Bot
from src.ai.mtg.hand import sit
from src.engine.abilities import enter_graveyard
from src.engine.game import Game
from src.engine.types import ZoneType
from src.table.game import Dealt, Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match
from tests.mtg_small_cards import CARDS

Card = Union[str, tuple[str, dict]]  # "Forest", or ("Forest", {"tapped": True, "sick": True, "counters": {...}})
FILLER = ["Mountain"] * 20


class Passer:
    """The other side: does what ``wants`` names when it can, and otherwise as little as it may."""

    def __init__(self, wants: Iterable[str] = ()):
        self.wants = list(wants)

    def decide(self, game: Any, d: Any, port: Any) -> Any:
        actions = [a for a in port.legal(game, d) if not a.disabled_reason]
        for want in self.wants:
            if (hit := next((a for a in actions if a.label.startswith(want)), None)) is not None:
                self.wants.remove(want)
                return hit
        for idle in ("pass", "attack:", "block:"):
            if (hit := next((a for a in actions if a.id == idle), None)) is not None:
                return hit
        return actions[0]


class Hitter(Passer):
    """Attacks with everything, and blocks with all it has."""

    def decide(self, game: Any, d: Any, port: Any) -> Any:
        if d.kind in ("attack", "block"):
            return max(port.legal(game, d), key=lambda a: len(a.attackers if d.kind == "attack" else a.blocks))
        return super().decide(game, d, port)


class Hard:
    """The other side is our own bot on Hard."""

    def __init__(self) -> None:
        self.bot: Optional[Bot] = None

    def decide(self, game: Any, d: Any, port: Any) -> Any:
        self.bot = self.bot or Bot(d.seat, "hard", random.Random(1))
        return self.bot.decide(game, d, port)


def lay(you: dict[str, Any], foe: dict[str, Any], *, turn: int = 9, active: str = "you", at: str = "main1") -> tuple[Any, str, str]:
    """(game, you, foe). Each side: ``life``, ``hand``, ``board``, ``graveyard``, ``library`` (from the top). ``at`` is the
    driver's segment to begin in: main1, begin_combat, end_step, ..."""
    game = Game(mode="mtg")
    seats = [game.add_player(name).id for name in ("You", "Foe")]
    state, tm = game.state, game.turn_manager
    tm.set_turn_order(seats)
    tm.current_player_index = 0 if active == "you" else 1
    tm.turn_state.turn_number = state.turn_number = turn
    tm.turn_state.active_player_id = state.active_player = seats[tm.current_player_index]
    state.turn_start_timestamp = state.next_timestamp()
    state.rng_seed = 1
    for pid, side in zip(seats, (you, foe)):
        state.players[pid].life = side.get("life", 20)
        for where, zone in (("board", ZoneType.BATTLEFIELD), ("graveyard", ZoneType.GRAVEYARD), ("hand", ZoneType.HAND),
                            ("library", ZoneType.LIBRARY)):
            for entry in side.get(where, FILLER if where == "library" else ()):
                name, how = entry if isinstance(entry, tuple) else (entry, {})
                card = CARDS[name]
                obj = game.create_object(name=card.name, owner_id=pid, zone=zone, characteristics=card.characteristics,
                                         card_def=card)
                if where == "graveyard":
                    enter_graveyard(obj, state)
                if where == "board":
                    obj.entered_zone_at = state.turn_start_timestamp if how.get("sick") else -1
                    obj.state.summoning_sickness = bool(how.get("sick"))
                    obj.state.tapped = bool(how.get("tapped"))
                    obj.state.counters = dict(how.get("counters", {}))
    P._new_cursor(game, at)
    P._advance(game)
    return game, seats[0], seats[1]


def table(you: dict[str, Any], foe: dict[str, Any], *, bot: Optional[Callable[[], Any]] = None, guest: bool = False, **how: Any) -> Match:
    """The match from that position, with a person as ``you``, or a visiting AI (``guest``)."""

    class Laid(MagicTable):
        def deal(self, setup: Setup) -> Dealt:
            game, me, other = lay(you, foe, **how)
            sit(game, me)
            return Dealt(game, (me, other), {other: (bot or Passer)()})

    match = Match("laid", Setup("mtg", ("", ""), None if guest else 0, "hard", 1, guest=0 if guest else None), Laid())
    foe_moves(match)
    return match


def foe_moves(match: Match) -> None:
    while match.foe_step():
        pass


def do(match: Match, start: str) -> None:
    """Make the move whose label begins with ``start``, and let the other side answer."""
    moves = [a for a in match.legal() if not a.disabled_reason]
    move = next((a for a in moves if a.label.startswith(start)), None)
    assert move is not None, f"no move {start!r} in {[a.label for a in moves]}"
    assert match.act(move.id) is None
    foe_moves(match)


def after(you: dict[str, Any], foe: dict[str, Any], *moves: str, **how: Any) -> Match:
    """The match from that position once these moves are made."""
    match = table(you, foe, **how)
    for start in moves:
        do(match, start)
    return match


def labels(match: Match) -> list[str]:
    return [a.label for a in match.legal() if not a.disabled_reason]


def names(match: Match, side: str, where: str) -> list[str]:
    board = match.board()
    return sorted(board["cards"][i]["name"] for i in board[side][where])


def side(match: Match, who: str = "you") -> dict[str, Any]:
    return match.board()[who]


def card(match: Match, name: str, nth: int = 0) -> dict[str, Any]:
    return [c for c in match.board()["cards"].values() if c["name"] == name][nth]


def may(match: Match, start: str) -> bool:
    return any(label.startswith(start) for label in labels(match))
