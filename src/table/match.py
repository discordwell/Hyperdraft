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
    seat: str  # whose move it was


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
        self._seen: dict[str, list[Step]] = {self.you: []}  # ``seen``, with the steps of the move being made
        if self.guest is not None:
            self._seen.setdefault(self.guest, [])
        self.seen: dict[str, list[Step]] = {}  # what each reader has been shown: whole moves only
        self.moves: list[str] = []  # every move taken and not undone, by either side
        self.log: list[str] = []  # what to do to have every step again: the moves, "undo", "fault:..." and "concede:<seat>"
        self.faults: list[dict[str, str]] = []
        self.ended: Optional[Outcome] = None
        self.broke = False  # it ended because the game itself could not go on
        self.turned_up = False  # whether the last move showed its mover something hidden
        self._moved = False  # whether anybody but a bot has made a move
        self._past: list[_Past] = []
        self._undo_refusal = "Nothing to undo"
        self._barred: set[tuple[tuple[str, ...], str]] = set()  # (moves so far, move id) that broke there
        self._hand_on = threading.RLock()  # held while the game changes: a bot moves in its own thread
        self._told = 0  # how many of the effects the engine skipped have been told
        self._add(None, "deal", "The cards are dealt")
        self._tell_skipped()
        self._settle()
        self._publish()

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
            self.broke = True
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
        if not self._past or self.ended is not None:
            return self._undo_refusal
        return "The other side is to move" if self.bot_to_move else None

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
        worlds, moves, certain = [self._deal_again(me, 0)], [], True
        for move_id in move_ids if reason is None else []:
            move = self._in(worlds[0], me, move_id)
            if move is None or move.disabled_reason:
                reason = move.disabled_reason if move else f"{move_id} is not a move there"
                break
            before = [(fork(game), ids.copy()) for game, ids in worlds]
            made = [self._make(world, me, move_id) for world in worlds]
            if len(worlds) == 1 and not made[0][0] and self.rules.shows(before[0][0], worlds[0][0], me, move):
                others = self._other_deals(me, moves)  # it turned something up: see what the other deals say
                before += [(fork(game), ids.copy()) for game, ids in others]
                made += [self._make(world, me, move_id) for world in others]
                worlds += others
            reason = next((refusal for refusal, _ in made if refusal), None)
            if reason:
                worlds = before
                break
            certain = certain and all(sure for _, sure in made)
            moves.append(move)
        boards = []
        for game, ids in worlds:
            with counted(ids.copy()):
                boards.append(self.board(game, me))
        return {"played": len(moves), "reason": reason, "sure": certain and len(worlds) == 1, "moves": moves,
                "board": agreed(boards)}

    def moves_after(self, move_ids: list[str], seat: str) -> list[Action]:
        """What ``seat`` could do after a line of its moves, in the first deal ``ahead`` looks at."""
        here, world = [], None
        for move_id in move_ids:
            here, world = self.next_moves(move_id, seat, world)
        return here

    def next_moves(self, move_id: str, seat: str, world: Any = None) -> tuple[list[Action], Any]:
        """What ``seat`` could do after one more move of a line, and the deal to hand back in for the move after it."""
        world = world or self._deal_again(seat, 0)
        if self._make(world, seat, move_id)[0]:
            return [], world
        with counted(world[1].copy()):
            d = self.rules.hand.decision(world[0])
            return self.rules.hand.legal(world[0], d) if d is not None and d.seat == seat else [], world

    def _deal_again(self, seat: str, world: int) -> tuple[Any, Counter]:
        """A copy with everything ``seat`` cannot see dealt anew, and the ids it will go on counting with."""
        ids = self.ids.copy()
        with counted(ids):
            return fork_for_seat(self.game, seat, self.rules.hand,
                                 random.Random(seed_for(self.setup.seed, f"look:{len(self.moves)}", world))), ids

    def _other_deals(self, seat: str, moves: list[Action]) -> list[tuple[Any, Counter]]:
        """The further deals a preview looks at, with ``moves`` made in each."""
        worlds = [self._deal_again(seat, n) for n in range(1, self.rules.looks)]
        for world in worlds:
            for made in moves:
                self._make(world, seat, made.id)
        return worlds

    def _in(self, world: tuple[Any, Counter], seat: str, move_id: str) -> Optional[Action]:
        port = self.rules.hand
        with counted(world[1].copy()):
            d = port.decision(world[0])
            return None if d is None or d.seat != seat else next(
                (a for a in port.legal(world[0], d) if a.id == move_id), None)

    def _make(self, world: tuple[Any, Counter], seat: str, move_id: str) -> tuple[Optional[str], bool]:
        """Make a move there: why it is refused, or None; and whether what came of it is sure."""
        move = self._in(world, seat, move_id)
        if move is None:
            return "Something hidden decides that", False
        with counted(world[1]):
            try:
                result, sure = self.rules.foresee(world[0], move, seat)
            except Exception:  # the move itself will say so if it is made
                if faults.strict():
                    raise
                log.exception("preview of %s broke in match %s", move.id, self.id)
                return "This move cannot be shown", False
        return None if result.ok else result.reason, sure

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
            refused = self._take(move, self.rules.port.decision(self.game).seat)
            self._publish()
            return refused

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
        move = next((a for a in choices if a.id == move.id), move)  # in the table's words, not the bot's
        with self._hand_on:
            if self.ended is not None:  # the other side conceded while it thought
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
        past = _Past(before, ids_before, len(self.moves), {who: len(steps) for who, steps in self._seen.items()}, seat)
        self.moves.append(move.id)
        self.log.append(move.id)
        quiet = seat in self.bots and self.rules.quiet(move)
        for who in self._seen:
            self._show(who, seat, move, before, quiet)
        self._tell_skipped()
        eyes = self._past[-1].seat if quiet and self._past else seat
        shown = self.turned_up = self._settle() or self.rules.shows(before, self.game, eyes, move)
        for who, steps in self._seen.items():
            steps[-1].board = self.board(seat=who)
        theirs = seat in self.bots and not quiet
        self._moved = self._moved or seat not in self.bots
        if theirs or shown:
            self._no_undo("Nothing to undo" if not self._moved else "The other side has moved" if theirs else "Something hidden was shown")
        elif seat not in self.bots:
            if self.mover in (seat, *self.bots):
                self._past.append(past)
            else:
                self._no_undo("The other side has moved")
        return None

    def _show(self, who: str, seat: str, move: Action, before: Any, quiet: bool) -> None:
        """The steps ``who`` reads of a move of ``seat``: the move, then what happened inside it."""
        steps, by, told = self._seen[who], "you" if who == seat else "foe", self.rules.during(self.game, who)
        own = told.pop(0) if told and told[0].kind == "move" else None
        label = own.label if own else move.label if who == seat else self.rules.heard(before, move)
        spoken = bool(label) and not quiet
        if spoken:
            steps.append(Step(
                len(steps), by, move.kind, label, source=move.source, targets=tuple(move.targets), placement=move.placement,
                board=own.board if own and own.board else self.board(seat=who),
                beats=self.rules.beats(before, self.game, move, who)))
        for h in told:
            steps.append(Step(len(steps), h.by, h.kind, h.label, source=h.source, targets=h.targets, board=h.board, beats=list(h.beats)))
        if not spoken and not told and (now := self.board(seat=who)) != steps[-1].board:
            steps.append(Step(len(steps), None, "still", "", board=now))

    def _no_undo(self, why: str) -> None:
        self._past.clear()
        self._undo_refusal = why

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
        self._publish()
        return None

    def concede(self, seat: Optional[str] = None) -> None:
        seat = seat or self.you
        with self._hand_on:
            if self.ended is None:
                self.log.append(f"concede:{self.seats.index(seat)}")
                self._end(Outcome(next(s for s in self.seats if s != seat), "conceded", 0))
                self._publish()

    # ---------------------------------------------------------------- the table's own
    def _publish(self) -> None:
        self.seen = {who: list(steps) for who, steps in self._seen.items()}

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

    def _add(self, by: Optional[str], kind: str, label: str, *, undoes: Optional[dict[str, int]] = None) -> None:
        """One more step of the table's own for everybody who reads this match. ``by`` is the seat it is about."""
        for who, steps in self._seen.items():
            steps.append(Step(len(steps), None if by is None else "you" if by == who else "foe", kind, label,
                              board=self.board(seat=who), undoes=undoes[who] if undoes else None))

    # ---------------------------------------------------------------- again
    @classmethod
    def replay(cls, match_id: str, setup: Setup, log: list[str], game: Optional[TableGame] = None) -> "Match":
        """The same match with the same steps, from its setup and its ``log`` (or ``moves``). No bot thinks. Raises
        ``Stale`` if a move no longer exists, or a card or deck it was dealt from."""
        try:
            match = cls(match_id, setup, game)
        except KeyError as gone:
            raise Stale(f"{gone} is not there any more") from gone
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
        match._publish()
        return match

    def _again(self, move_id: str) -> None:
        d = self.rules.port.decision(self.game)
        if d is None:
            raise Stale(f"the match was over before {move_id}")
        port = self._port(d.seat)
        move = next((a for a in port.legal(self.game, port.decision(self.game)) if a.id == move_id), None)
        if move is None and hasattr(port, "named"):  # one of too many attacks or blocks to write out
            move = port.named(self.game, move_id)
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
