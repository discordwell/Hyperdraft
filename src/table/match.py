"""One match: whose move is it, what may they do, do it. No sockets, no promises, no clocks.

A match is its ``Setup`` and the ids of the moves taken, in order; everything else is worked out from them. What the
people at the table read is ``steps``: one per move, each with the board as the reader sees it after it. The list
only grows, so a client that has seen the first N asks for the rest and can never show an old state over a new one.

Three may sit here: the person, a bot of ours, and a guest, which is an AI from outside (``guest.py``). The person and
the guest each see the match from their own side, in their own list of steps; where nobody but a guest and a bot
plays, the page looks over the guest's shoulder.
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
from src.ai.core.uncollected import uncollected
from src.engine import faults
from src.table.game import Setup, TableGame, table_game
from src.table.ids import Counter, counted

log = logging.getLogger(__name__)

PREVIEW_WORLDS = 3  # a move that turns something up is looked at in this many deals of what the person cannot see
UNSURE = {"unsure": True}  # stands in a preview's board where the deals disagree


class Stale(RuntimeError):
    """The client asked at a step the match has left behind."""


@dataclass
class Step:
    """One thing that happened, as one side saw it. ``by`` is "you", "foe" or None (the table itself)."""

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
    step: dict[str, int]


class Match:
    def __init__(self, match_id: str, setup: Setup, game: Optional[TableGame] = None):
        rules = game or table_game(setup.game)
        if rules is None:
            raise ValueError(f"{setup.game!r} is not on the table")
        self.id, self.setup, self.rules = match_id, setup, rules
        self.ids = Counter()
        with counted(self.ids):
            dealt = rules.deal(setup)
        self.game, self.seats = dealt.game, dealt.seats
        self.guest: Optional[str] = None if setup.guest is None else self.seats[setup.guest]
        self.bots = {seat: bot for seat, bot in dealt.bots.items() if seat != self.guest}
        page = next((s for s in (setup.you, setup.guest) if s is not None), 0)
        self.you: str = self.seats[page]  # whose side the page shows; nobody's moves are made there in a watched match
        self.seen: dict[str, list[Step]] = {self.you: []}
        if self.guest is not None:
            self.seen.setdefault(self.guest, [])
        self.moves: list[str] = []  # every move taken and not undone, by either side
        self.log: list[str] = []  # what to do to have every step again: the moves, "undo", "fault:..." and "concede:<seat>"
        self.faults: list[dict[str, str]] = []
        self.ended: Optional[Outcome] = None
        self._past: list[_Past] = []
        self._undo_refusal = "Nothing to undo"
        self._barred: set[tuple[tuple[str, ...], str]] = set()  # (moves so far, move id) that broke there
        self._hand_on = threading.RLock()  # held while the game changes: a bot moves in its own thread
        self._told = 0  # how many of the effects the engine skipped have been told
        self._add(None, "deal", "The cards are dealt")
        self._tell_skipped()
        self._settle()

    # ---------------------------------------------------------------- reading
    @property
    def steps(self) -> list[Step]:
        """What the page has been shown."""
        return self.seen[self.you]

    @property
    def mover(self) -> Optional[str]:
        """The seat whose move it is, None once the match is over."""
        d = None if self.ended is not None else self.rules.port.decision(self.game)
        return None if d is None else d.seat

    @property
    def turn_of(self) -> Optional[str]:
        """"you" or "foe" as the page sees it, None once the match is over."""
        mover = self.mover
        return None if mover is None else "you" if mover == self.you else "foe"

    @property
    def bot_to_move(self) -> bool:
        return self.mover in self.bots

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

    def legal(self, seat: Optional[str] = None) -> list[Action]:
        """The moves of ``seat`` (the page's side) now, the refused ones with their reason; empty when it is not its move."""
        return self._legal() if self.mover == (seat or self.you) else []

    def ask(self, seat: Optional[str] = None) -> Optional[str]:
        """The kind of decision ``seat`` owes ("main", "block", "target", ...)."""
        return self.rules.hand.decision(self.game).kind if self.mover == (seat or self.you) else None

    @property
    def undo_refusal(self) -> Optional[str]:
        """Why the last move cannot be taken back; None when it can."""
        return None if self._past and self.ended is None else self._undo_refusal

    def board(self, game: Any = None, seat: Optional[str] = None) -> dict[str, Any]:
        return self.rules.board(self.game if game is None else game, seat or self.you)

    # ---------------------------------------------------------------- looking
    def preview(self, move_id: str, seat: Optional[str] = None) -> dict[str, Any]:
        """The board after the move, from what ``seat`` may know. ``sure`` is false when something hidden decides
        part of it; that part reads ``{"unsure": true}``."""
        move = self._find(move_id, seat)
        if move.disabled_reason:
            return {"ok": False, "reason": move.disabled_reason}
        after = self.ahead([move_id], seat)
        return {"ok": False, "reason": after["reason"]} if not after["played"] else {
            "ok": True, "sure": after["sure"], "board": after["board"]}

    def ahead(self, move_ids: list[str], seat: Optional[str] = None) -> dict[str, Any]:
        """``preview`` for a whole line of ``seat``'s moves: ``played`` says how many of them can be made from here
        whatever is hidden, ``reason`` why it stops there, ``board`` what stands then."""
        me = seat or self.you
        reason = self._find(move_ids[0], me).disabled_reason
        worlds, moves = [self._deal_again(me, 0)], []
        for move_id in move_ids if reason is None else []:
            move = self._in(worlds[0], me, move_id)
            if move is None or move.disabled_reason:
                reason = move.disabled_reason if move else f"{move_id} is not a move there"
                break
            if move.chance and len(worlds) == 1:  # from here on the deals may part
                for world in range(1, PREVIEW_WORLDS):
                    worlds.append(self._deal_again(me, world))
                    for made in moves:
                        self._make(worlds[-1], made)
            before = [(fork(game), ids.copy()) for game, ids in worlds]
            there = [self._in(world, me, move_id) for world in worlds]
            refusals = [self._make(world, here) if here else "Something hidden decides that"
                        for world, here in zip(worlds, there)]
            reason = next((r for r in refusals if r), None)
            if reason:
                worlds = before
                break
            moves.append(move)
        boards = []
        for game, ids in worlds:
            with counted(ids.copy()):
                boards.append(self.board(game, me))
        return {"played": len(moves), "reason": reason, "sure": len(worlds) == 1, "moves": moves, "board": agreed(boards)}

    def moves_after(self, move_ids: list[str], seat: str) -> list[Action]:
        """What ``seat`` could do after a line of its moves, in the first deal ``ahead`` looks at."""
        world = self._deal_again(seat, 0)
        for move_id in move_ids:
            move = self._in(world, seat, move_id)
            if move is None or self._make(world, move):
                return []
        with counted(world[1].copy()):
            d = self.rules.hand.decision(world[0])
            return self.rules.hand.legal(world[0], d) if d is not None and d.seat == seat else []

    def _deal_again(self, seat: str, world: int) -> tuple[Any, Counter]:
        """A copy with everything ``seat`` cannot see dealt anew, and the ids it will go on counting with."""
        ids = self.ids.copy()
        with counted(ids):
            return fork_for_seat(self.game, seat, self.rules.hand,
                                 random.Random(seed_for(self.setup.seed, f"look:{len(self.moves)}", world))), ids

    def _in(self, world: tuple[Any, Counter], seat: str, move_id: str) -> Optional[Action]:
        port = self.rules.hand
        with counted(world[1].copy()):
            d = port.decision(world[0])
            return None if d is None or d.seat != seat else next(
                (a for a in port.legal(world[0], d) if a.id == move_id), None)

    def _make(self, world: tuple[Any, Counter], move: Action) -> Optional[str]:
        with counted(world[1]):
            try:
                result = self.rules.hand.apply(world[0], move)
            except Exception:  # the move itself will say so if it is made
                if faults.strict():
                    raise
                log.exception("preview of %s broke in match %s", move.id, self.id)
                return "This move cannot be shown"
        return None if result.ok else result.reason

    # ---------------------------------------------------------------- moving
    def _find(self, move_id: str, seat: Optional[str] = None) -> Action:
        move = next((a for a in self.legal(seat) if a.id == move_id), None)
        if move is None:
            raise Stale(f"{move_id} is not a move now")
        return move

    def act(self, move_id: str, seat: Optional[str] = None) -> Optional[str]:
        """The move of ``seat`` (the page's side). Returns the reason it is refused, or None when it is made."""
        move = self._find(move_id, seat)
        if move.disabled_reason:
            return move.disabled_reason
        with self._hand_on:
            return self._take(move, self.rules.port.decision(self.game).seat)

    def foe_step(self) -> bool:
        """The bot whose move it is makes one. False when it is somebody else's move or the match is over."""
        if not self.bot_to_move:
            return False
        d = self.rules.port.decision(self.game)
        choices = [a for a in self._legal() if not a.disabled_reason]
        try:
            with counted(Counter(1 << 24)), uncollected():  # a bot's own copies must not use up the match's ids
                move = self.bots[d.seat].decide(self.game, d, self.rules.port)
            if self._barred and (tuple(self.moves), move.id) in self._barred:
                raise RuntimeError(f"the bot chose {move.id}, which broke here")
        except Exception:
            self._fault("", f"bot at {d.kind}")
            move = choices[-1]
        with self._hand_on:
            if self.ended is not None:  # the other side conceded while it thought
                return False
            if self._take(move, d.seat) is not None and self.ended is None:
                self._bar(move.id)  # refused: it must not be asked for again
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
        past = _Past(before, ids_before, len(self.moves), {who: len(steps) for who, steps in self.seen.items()})
        self.moves.append(move.id)
        self.log.append(move.id)
        self._add(seat, move.kind, move.label, move, before)
        self._tell_skipped()
        shown = self._settle() or move.chance
        if seat not in self.bots and not shown and self.mover == seat:
            self._past.append(past)
        else:
            self._past.clear()
            self._undo_refusal = "Something hidden was shown" if self.mover == seat else "The other side has moved"
        return None

    def undo(self, seat: Optional[str] = None) -> Optional[str]:
        """Take the last move of ``seat`` (the page's side) back. Returns why not, or None when it is done."""
        seat = seat or self.you
        if self.undo_refusal is not None or self.mover != seat:
            return self.undo_refusal or "Not now"
        past = self._past.pop()
        self.game, self.ids.n = past.game, past.ids
        self._told = len(self._skipped())
        del self.moves[past.moves:]
        self.log.append("undo")
        self._add(seat, "undo", "Taken back", undoes=past.step)
        if not self._past:
            self._undo_refusal = "Nothing to undo"
        return None

    def concede(self, seat: Optional[str] = None) -> None:
        seat = seat or self.you
        with self._hand_on:
            if self.ended is None:
                self.log.append(f"concede:{self.seats.index(seat)}")
                self._end(Outcome(next(s for s in self.seats if s != seat), "conceded", 0))

    # ---------------------------------------------------------------- the table's own
    def _settle(self) -> bool:
        """Make the moves that are no choice, then see whether the match is over. True if one showed something hidden."""
        shown = False
        for _ in range(200):
            if self.mover is None or self.bot_to_move:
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
            for who, steps in self.seen.items():
                steps[-1].board = self.board(seat=who)
            self._tell_skipped()
        if self.ended is None:
            over = self.rules.port.outcome(self.game)
            if over is not None:
                self._end(over)
        return shown

    def _end(self, outcome: Outcome) -> None:
        self.ended = outcome
        self._past.clear()
        self._add(None, "over", outcome.cause)

    def _skipped(self) -> list:
        """The effects the engine skipped so far because their card's code tripped (``src.engine.faults``)."""
        return getattr(getattr(self.game, "state", None), "faults", [])

    def _tell_skipped(self) -> None:
        """A step for each effect skipped since the last look: the move stands, that part of it did nothing."""
        for fault in self._skipped()[self._told:]:
            self.faults.append({"where": f"{fault.card}: {fault.doing}", "after": str(len(self.moves)),
                                "trace": fault.trace})
            self._add(None, "fault", f"{fault.card or 'Something'} broke: its {fault.doing} was skipped")
        self._told = len(self._skipped())

    def _fault(self, words: str, where: str) -> None:
        """Keep the crash being handled, with how to get back to it, and tell the person ``words`` if there are any.
        In a test it is a failure."""
        if faults.strict():
            raise  # noqa: PLE0704: the exception being handled
        trace = traceback.format_exc()
        log.error("match %s (%s) after %d moves, at %s:\n%s", self.id, self.setup, len(self.moves), where, trace)
        self.faults.append({"where": where, "after": str(len(self.moves)), "trace": trace})
        if words:
            self.log.append(f"fault:{words}")
            self._add(None, "fault", words)

    def _add(self, by: Optional[str], kind: str, label: str, move: Optional[Action] = None, before: Any = None, *,
             undoes: Optional[dict[str, int]] = None) -> None:
        """One more step for everybody who reads this match. ``by`` is the seat that moved."""
        for who, steps in self.seen.items():
            told = label if move is None or by == who else self.rules.heard(before, move)
            steps.append(Step(
                len(steps), None if by is None else "you" if by == who else "foe", kind, told,
                source=move.source if move else None, targets=tuple(move.targets) if move else (),
                placement=move.placement if move else None, board=self.board(seat=who),
                beats=self.rules.beats(before, self.game, move, who) if move else [],
                undoes=undoes[who] if undoes else None))

    # ---------------------------------------------------------------- again
    @classmethod
    def replay(cls, match_id: str, setup: Setup, log: list[str], game: Optional[TableGame] = None) -> "Match":
        """The same match with the same steps, from its setup and its ``log`` (or ``moves``). No bot thinks. Raises
        ``Stale`` if a move no longer exists."""
        match = cls(match_id, setup, game)
        for entry in log:
            what, _, rest = entry.partition(":")
            if what == "undo":
                match.undo(match.mover)
            elif what == "fault":
                match.log.append(entry)
                match._add(None, "fault", rest)
            elif what == "concede":
                match.concede(match.seats[int(rest or setup.you or 0)])
            else:
                match._again(entry)
        return match

    def _again(self, move_id: str) -> None:
        d = self.rules.port.decision(self.game)
        if d is None:
            raise Stale(f"the match was over before {move_id}")
        port = self._port(d.seat)
        move = next((a for a in port.legal(self.game, port.decision(self.game)) if a.id == move_id), None)
        if move is None:
            raise Stale(f"{move_id} is not a move after {len(self.moves)} moves")
        if self._take(move, d.seat) is not None:
            raise Stale(f"{move_id} is refused after {len(self.moves)} moves")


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
