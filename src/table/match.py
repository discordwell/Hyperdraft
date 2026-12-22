"""One match: whose move is it, what may they do, do it. No sockets, no promises, no clocks.

A match is its ``Setup`` and the ids of the moves taken, in order; everything else is worked out from them. What the
people at the table read is ``steps``: one per move, each with the board as the person sees it after it. The list
only grows, so a client that has seen the first N asks for the rest and can never show an old state over a new one.
"""
from __future__ import annotations

import logging
import random
import threading
import traceback
from dataclasses import dataclass, field, replace
from typing import Any, Optional

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.port import Action, Outcome
from src.ai.core.seeds import seed_for
from src.table.game import Setup, TableGame, table_game
from src.table.ids import Counter, counted

log = logging.getLogger(__name__)

PREVIEW_WORLDS = 3  # a move that turns something up is looked at in this many deals of what the person cannot see
UNSURE = {"unsure": True}  # stands in a preview's board where the deals disagree


class Stale(RuntimeError):
    """The client asked at a step the match has left behind."""


@dataclass
class Step:
    """One thing that happened. ``by`` is "you", "foe" or None (the table itself)."""

    n: int
    by: Optional[str]
    kind: str  # the move's kind; "deal", "undo", "fault" and "over" are the table's own
    label: str
    source: Optional[str] = None
    targets: tuple[str, ...] = ()
    placement: Optional[str] = None
    board: dict[str, Any] = field(default_factory=dict)
    beats: list[dict[str, Any]] = field(default_factory=list)
    undoes: Optional[int] = None  # an undo: the step it took back


@dataclass
class _Past:
    """Where the match stood before a move that may be taken back."""

    game: Any
    ids: int
    moves: int
    step: int


class Match:
    def __init__(self, match_id: str, setup: Setup, game: Optional[TableGame] = None):
        rules = game or table_game(setup.game)
        if rules is None:
            raise ValueError(f"{setup.game!r} is not on the table")
        self.id, self.setup, self.rules = match_id, setup, rules
        self.ids = Counter()
        with counted(self.ids):
            dealt = rules.deal(setup)
        self.game, self.seats, self.bots = dealt.game, dealt.seats, dealt.bots
        self.you: str = self.seats[setup.you if setup.you is not None else 0]
        self.moves: list[str] = []  # every move taken and not undone, by either side
        self.steps: list[Step] = []  # what a reader sees: whole moves only
        self._steps: list[Step] = []  # the same, and those of the move being made
        self.faults: list[dict[str, str]] = []
        self.ended: Optional[Outcome] = None
        self._past: list[_Past] = []
        self._undo_refusal = "Nothing to undo"
        self._barred: set[tuple[tuple[str, ...], str]] = set()  # (moves so far, move id) that broke there
        self._hand_on = threading.RLock()  # held while the game changes: a bot moves in its own thread
        self._add(None, "deal", "The cards are dealt")
        self._settle()
        self._publish()

    # ---------------------------------------------------------------- reading
    @property
    def turn_of(self) -> Optional[str]:
        """"you", "foe", or None once the match is over."""
        if self.ended is not None:
            return None
        d = self.rules.port.decision(self.game)
        if d is None:
            return None
        return "you" if d.seat not in self.bots else "foe"

    def _port(self, seat: str):
        return self.rules.port if seat in self.bots else self.rules.hand

    def _legal(self) -> list[Action]:
        d = self.rules.port.decision(self.game)
        if d is None or self.ended is not None:
            return []
        port = self._port(d.seat)
        moves = port.legal(self.game, port.decision(self.game))
        if not self._barred:
            return moves
        here = tuple(self.moves)
        return [replace(a, disabled_reason="This card is broken") if (here, a.id) in self._barred else a for a in moves]

    def _bar(self, move_id: str) -> None:
        """This move broke here: nobody is offered it again, and with nothing else to do the match is broken off."""
        self._barred.add((tuple(self.moves), move_id))
        if not [a for a in self._legal() if not a.disabled_reason]:
            self._end(Outcome(None, "The game broke and cannot go on. Nobody lost.", 0))

    def legal(self) -> list[Action]:
        """The person's moves now, the refused ones with their reason; empty when it is not their move."""
        return self._legal() if self.turn_of == "you" else []

    def ask(self) -> Optional[str]:
        """The kind of decision the person owes ("main", "block", "target", ...)."""
        return self.rules.hand.decision(self.game).kind if self.turn_of == "you" else None

    @property
    def undo_refusal(self) -> Optional[str]:
        """Why the last move cannot be taken back; None when it can."""
        if not self._past or self.ended is not None:
            return self._undo_refusal
        return None if self.turn_of == "you" else "The other side is to move"

    def board(self, game: Any = None) -> dict[str, Any]:
        return self.rules.board(self.game if game is None else game, self.you)

    # ---------------------------------------------------------------- looking
    def preview(self, move_id: str) -> dict[str, Any]:
        """The board after the move, from what the person may know. ``sure`` is false when something hidden decides
        part of it; that part reads ``{"unsure": true}``."""
        move = self._find(move_id)
        if move.disabled_reason:
            return {"ok": False, "reason": move.disabled_reason}
        boards, sure, worlds, world = [], True, PREVIEW_WORLDS if move.chance else 1, 0
        while world < worlds:
            with counted(self.ids.copy()):
                look = fork_for_seat(self.game, self.you, self.rules.hand,
                                     random.Random(seed_for(self.setup.seed, f"look:{len(self.moves)}", world)))
                try:
                    result, certain = self.rules.foresee(look, move, self.you)
                except Exception:  # the move itself will say so if it is made
                    log.exception("preview of %s broke in match %s", move.id, self.id)
                    return {"ok": False, "reason": "This move cannot be shown"}
                if not result.ok:
                    return {"ok": False, "reason": result.reason}
                if worlds == 1 and self.rules.shows(self.game, look, self.you):
                    worlds = PREVIEW_WORLDS
                sure = sure and certain
                boards.append(self.board(look))
                world += 1
        return {"ok": True, "sure": sure and worlds == 1, "board": agreed(boards)}

    # ---------------------------------------------------------------- moving
    def _find(self, move_id: str) -> Action:
        move = next((a for a in self.legal() if a.id == move_id), None)
        if move is None:
            raise Stale(f"{move_id} is not a move now")
        return move

    def act(self, move_id: str) -> Optional[str]:
        """The person's move. Returns the reason it is refused, or None when it is made."""
        move = self._find(move_id)
        if move.disabled_reason:
            return move.disabled_reason
        with self._hand_on:
            refused = self._take(move, self.rules.port.decision(self.game).seat)
            self._publish()
            return refused

    def foe_step(self) -> bool:
        """The bot whose move it is makes one. False when it is the person's move or the match is over."""
        if self.turn_of != "foe":
            return False
        d = self.rules.port.decision(self.game)
        choices = [a for a in self._legal() if not a.disabled_reason]
        try:
            with counted(Counter(1 << 24)):  # a bot's own copies must not use up the match's ids
                move = self.bots[d.seat].decide(self.game, d, self.rules.port)
            if self._barred and (tuple(self.moves), move.id) in self._barred:
                raise RuntimeError(f"the bot chose {move.id}, which broke here")
        except Exception:
            self._fault("", f"bot at {d.kind}")
            move = choices[-1]
        move = next((a for a in choices if a.id == move.id), move)  # in the table's words, not the bot's
        with self._hand_on:
            if self.ended is not None:  # the person conceded while it thought
                return False
            if self._take(move, d.seat) is not None and self.ended is None:
                self._bar(move.id)  # refused: it must not be asked for again
            self._publish()
        return True

    def _take(self, move: Action, seat: str) -> Optional[str]:
        before = fork(self.game)
        ids_before = self.ids.n
        try:
            with counted(self.ids):
                result = self._port(seat).apply(self.game, move)
        except Exception:
            self.game, self.ids.n = before, ids_before
            self._fault(f"{move.label}: this card broke, so the move was taken back", move.id)
            self._bar(move.id)
            return "This card broke. The move was taken back."
        if not result.ok:
            self.game, self.ids.n = before, ids_before
            return result.reason
        past = _Past(before, ids_before, len(self.moves), len(self._steps))
        self.moves.append(move.id)
        mine = seat not in self.bots
        told = self.rules.during(self.game)
        quiet = not mine and self.rules.quiet(move)
        own = told.pop(0) if told and told[0].kind == "move" else None
        if not quiet:
            self._add("you" if mine else "foe", move.kind, own.label if own else move.label, move,
                      board=own.board if own else None, beats=self.rules.beats(before, self.game, move, self.you))
        for h in told:
            self._steps.append(Step(len(self._steps), h.by, h.kind, h.label, h.source, h.targets, board=h.board))
        if quiet and not told and self.board() != self._steps[-1].board:
            self._add(None, "still", "")
        shown = self._settle() or move.chance or self.rules.shows(before, self.game, self.you)
        self._steps[-1].board = self.board()
        if mine and not shown:
            self._past.append(past)
        elif shown or not quiet:
            self._past.clear()
            self._undo_refusal = "Something hidden was shown" if mine or quiet else "The other side has moved"
        return None

    def undo(self) -> Optional[str]:
        """Take the person's last move back. Returns why not, or None when it is done."""
        if self.undo_refusal is not None:
            return self.undo_refusal
        past = self._past.pop()
        self.game, self.ids.n = past.game, past.ids
        del self.moves[past.moves:]
        self._add("you", "undo", "Taken back", undoes=past.step)
        if not self._past:
            self._undo_refusal = "Nothing to undo"
        self._publish()
        return None

    def concede(self) -> None:
        with self._hand_on:
            if self.ended is None:
                self.moves.append("concede")
                self._end(Outcome(next(s for s in self.seats if s != self.you), "conceded", 0))
                self._publish()

    # ---------------------------------------------------------------- the table's own
    def _publish(self) -> None:
        self.steps = list(self._steps)

    def _settle(self) -> bool:
        """Make the moves that are no choice, then see whether the match is over. True if one showed something hidden."""
        shown = False
        for _ in range(200):
            if self.turn_of != "you":
                break
            port = self.rules.hand
            d = port.decision(self.game)
            move = self.rules.forced(self.game, d, port.legal(self.game, d))
            if move is None:
                break
            with counted(self.ids):
                if not port.apply(self.game, move).ok:
                    break
            shown = shown or move.chance
            self._steps[-1].board = self.board()
        if self.ended is None:
            over = self.rules.port.outcome(self.game)
            if over is not None:
                self._end(over)
        return shown

    def _end(self, outcome: Outcome) -> None:
        self.ended = outcome
        self._past.clear()
        self._add(None, "over", outcome.cause)

    def _fault(self, words: str, where: str) -> None:
        """Keep the crash being handled, with how to get back to it, and tell the person ``words`` if there are any."""
        trace = traceback.format_exc()
        log.error("match %s (%s) after %d moves, at %s:\n%s", self.id, self.setup, len(self.moves), where, trace)
        self.faults.append({"where": where, "after": str(len(self.moves)), "trace": trace})
        if words:
            self._add(None, "fault", words)

    def _add(self, by: Optional[str], kind: str, label: str, move: Optional[Action] = None, *,
             board: Optional[dict] = None, beats: Optional[list] = None, undoes: Optional[int] = None) -> None:
        self._steps.append(Step(len(self._steps), by, kind, label, source=move.source if move else None,
                               targets=tuple(move.targets) if move else (), placement=move.placement if move else None,
                               board=board or self.board(), beats=beats or [], undoes=undoes))

    # ---------------------------------------------------------------- again
    @classmethod
    def replay(cls, match_id: str, setup: Setup, moves: list[str], game: Optional[TableGame] = None) -> "Match":
        """The same match, from its setup and moves. No bot thinks. Raises ``Stale`` if a move no longer exists."""
        match = cls(match_id, setup, game)
        for move_id in moves:
            if move_id == "concede":
                match.concede()
                break
            d = match.rules.port.decision(match.game)
            if d is None:
                raise Stale(f"the match was over before {move_id}")
            port = match._port(d.seat)
            move = next((a for a in port.legal(match.game, port.decision(match.game)) if a.id == move_id), None)
            if move is None:
                raise Stale(f"{move_id} is not a move after {len(match.moves)} moves")
            if match._take(move, d.seat) is not None:
                raise Stale(f"{move_id} is refused after {len(match.moves)} moves")
        match._publish()
        return match


def agreed(boards: list[Any]) -> Any:
    """What several boards have in common; ``UNSURE`` where they differ."""
    first = boards[0]
    if all(b == first for b in boards[1:]):
        return first
    if all(isinstance(b, dict) for b in boards):
        keys = [k for k in first if all(k in b for b in boards)]
        return {k: agreed([b[k] for b in boards]) for k in keys}
    if all(isinstance(b, list) for b in boards) and len({len(b) for b in boards}) == 1:
        return [agreed([b[i] for b in boards]) for i in range(len(first))]
    return dict(UNSURE)
