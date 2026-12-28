"""The port of Clankers: ``src/engine/clankers_core.py`` for the table and the ladder.

``HAND`` is the person's: every card in the hand has its own moves, all ready robots can be sent at once, and a robot is
sent "over" the line and called back to the "floor", where a drone is built alone, since all of them can also be aimed at
robots. ``PORT`` is the bots' and the ladder's: of two cards alike it lists one. A move's id is its tuple joined by spaces,
so ``weld c12 c7`` reads as it is played.
"""
from __future__ import annotations

import hashlib
import random
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import clankers_core as C

SEATS = C.SEATS
SEND_ALL = "send all"


class ClankersGame:
    """The match for the port: the rules' state, what each seat has played, and a running digest."""

    def __init__(self, state: C.State):
        self.state = state
        self.plays: list[dict[str, int]] = [{}, {}]
        self.digest = ""

    def copied(self) -> "ClankersGame":
        """A whole copy, for ``fork``: nothing of the two is shared that a move changes."""
        c = ClankersGame(C.clone(self.state))
        c.state.log = [] if self.state.log is not None else None
        c.plays, c.digest = [dict(p) for p in self.plays], self.digest
        if hasattr(self, "_core_world_seat"):
            c._core_world_seat = self._core_world_seat
        return c


def new_game(seed: int, first: str, second: str, lists: Optional[C.Lists] = None) -> ClankersGame:
    return ClankersGame(C.new_game(seed, first, second, lists))


def parse(move_id: str) -> C.Move:
    for kind in ("set up", "back under"):
        if move_id.startswith(kind + " "):
            return kind, move_id[len(kind) + 1:]
    return tuple(move_id.split(" "))


def _picked(option: str) -> tuple[Optional[str], tuple[str, ...]]:
    """What an answer to a card's question is about: what is taken up, and the things it goes to."""
    if option == "no":
        return None, ()
    if option in SEATS:
        return None, (f"core_{option}",)
    part, _, robot = option.partition(">")
    return (part, (robot,)) if robot else (None, (part,))


def _all_ready(s: C.State) -> list[str]:
    """The robots that could still be sent in this attack."""
    return [m[1] for m in C.moves(s) if m[0] == "send"]


def _shows(s: C.State, m: C.Move) -> bool:
    """Whether the move turns up a card for the one who makes it: tried on a copy."""
    if m[0] in ("send", "back", "climb", "down", "block", "back under"):
        return False
    i = C.to_move(s)[0]
    c = C.clone(s)
    C.do(c, m)
    return c.seen[i] > s.seen[i]


class Port:
    def __init__(self, every_copy: bool):
        self.every_copy = every_copy

    def decision(self, game: ClankersGame) -> Optional[Decision]:
        who = C.to_move(game.state)
        return None if who is None else Decision(SEATS[who[0]], who[1])

    def moves(self, s: C.State) -> list[C.Move]:
        out = C.moves(s)
        if self.every_copy:
            return out
        i, kind = C.to_move(s)
        if kind not in ("main", "mulligan"):
            return out
        seen: set[str] = set()
        twins = set()
        for x in s.seats[i].hand:
            name = s.names[x].name
            if name in seen:
                twins.add(x)
            seen.add(name)
        return [m for m in out if len(m) < 2 or m[1] not in twins] if twins else out

    def legal(self, game: ClankersGame, d: Decision) -> list[Action]:
        s = game.state
        acts = [self._action(s, m, None) for m in self.moves(s)]
        if self.every_copy:
            acts += [self._action(s, m, why) for m, why in C.refused(s)]
            ready = _all_ready(s)
            if len(ready) > 1:
                acts.append(Action(SEND_ALL, f"Send {'all' if not s.sent else 'the other'} {len(ready)} to attack", "send_all"))
        return acts

    def _action(self, s: C.State, m: C.Move, why: Optional[str]) -> Action:
        kind = m[0]
        source = m[1] if len(m) > 1 else None
        targets = (m[-1],) if len(m) > 2 and not (kind == "act" and len(m) == 3) else ()
        if kind == "pick":
            source, targets = _picked(m[1])
        place = None
        if self.every_copy:
            place = "over" if kind == "send" else "floor" if kind == "back" or kind == "build" and s.names[source].drone else None
        return Action(" ".join(m), C.label(s, m), kind, source=source, targets=targets, placement=place, disabled_reason=why,
                      chance=why is None and _shows(s, m))

    def apply(self, game: ClankersGame, a: Action) -> Result:
        s = game.state
        if a.id == SEND_ALL and self.every_copy:
            for x in _all_ready(s):
                C.do(s, ("send", x))
            if s.log is not None:
                s.log = []
            game.digest = hashlib.sha256((game.digest + a.id).encode()).hexdigest()
            return Result(True)
        m = parse(a.id)
        if C.to_move(s) is None:
            return Result(False, "The match is over")
        if m not in C.moves(s):
            return Result(False, next((why for r, why in C.refused(s) if r == m), "Not a move now"))
        if s.log is not None:
            s.log = []
        i = C.to_move(s)[0]
        if m[0] in ("build", "weld", "run", "set up"):
            name = s.names[m[1]].name
            game.plays[i][name] = game.plays[i].get(name, 0) + 1
        C.do(s, m)
        game.digest = hashlib.sha256((game.digest + a.id).encode()).hexdigest()
        return Result(True, "", tuple(e["what"] for e in s.log or ()))

    def view(self, game: ClankersGame, seat: str) -> View:
        s, i = game.state, SEATS.index(seat)
        return View.of(seat, {"position": repr(position(s, i)), "hand": [s.names[x].name for x in s.seats[i].hand]})

    def outcome(self, game: ClankersGame) -> Optional[Outcome]:
        s = game.state
        if s.phase != "over":
            return None
        return Outcome(None if s.winner is None else SEATS[s.winner], s.cause, s.turn)

    def known_lists(self, game: ClankersGame) -> dict[str, list[str]]:
        dealt = [c.name for c in game.state.names.values()]  # the first seat's, then the second's
        return {seat: sorted(dealt[i * C.DECK:(i + 1) * C.DECK]) for i, seat in enumerate(SEATS)}

    def redeal(self, fork: ClankersGame, seat: str, rng: random.Random) -> None:
        deal_hidden(fork.state, SEATS.index(seat), rng)

    def key(self, game: ClankersGame) -> tuple:
        return position(game.state)


def deal_hidden(s: C.State, i: int, rng: random.Random) -> None:
    """Deal again everything seat ``i`` cannot see: its own library, and the other's hand and library."""
    mine, theirs = s.seats[i], s.seats[1 - i]
    mine.lib.sort()
    rng.shuffle(mine.lib)
    known = [x for x in theirs.hand if x in theirs.known]
    pool = sorted(theirs.lib + [x for x in theirs.hand if x not in theirs.known])
    rng.shuffle(pool)
    n = len(theirs.hand) - len(known)
    theirs.hand, theirs.lib = known + pool[:n], pool[n:]


def position(s: C.State, seen_by: Optional[int] = None) -> tuple:
    """The position as a value: two copies with the same one are the same. ``seen_by``: only what that seat sees."""
    def hand(i: int) -> tuple:
        x = s.seats[i]
        return tuple(sorted(s.names[c].name for c in x.hand if seen_by in (None, i) or c in x.known)) + (len(x.hand),)

    def piece(p: C.Piece) -> tuple:
        return p.card.name, p.dmg, p.plus, p.extra, p.used

    def robot(r: C.Robot) -> tuple:
        return (r.card.name, r.dmg, r.plus, r.extra, r.turn, r.ready, r.fresh, r.quick, r.stuck, r.used, r.hits,
                r.id in s.sent, tuple(piece(p) for p in r.parts))

    return (s.phase, s.fought, s.turn, tuple(sorted(piece(p) for p in s.yard)), len(s.asks), tuple(
        (x.life, x.compute, x.programs, x.built, x.welded, x.bonus, len(x.lib),
         hand(i), tuple(sorted(robot(r) for r in x.floor)),
         tuple(sorted(piece(m) for m in x.machines)), len(x.spent)) for i, x in enumerate(s.seats)))


PORT, HAND = Port(False), Port(True)
