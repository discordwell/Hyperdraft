"""One match: whose move is it, what may they do, do it. No sockets, no promises, and no clock but the one a bot
thinks by (``patience.py``).

A match is its ``Setup`` and the ids of the moves taken, in order; everything else is worked out from them. What the
people at the table read is ``steps``: one per move, each with the board as the reader sees it after it. The list
only grows, so a client that has seen the first N asks for the rest and can never show an old state over a new one.

Everybody reads ``now``, the match between two moves. A move is made in a copy and then takes its place, so what
somebody is looking at, in whatever thread, never changes under them.

Three may sit here: the person, a bot of ours, and a guest, which is an AI from outside (``guest.py``). The person and
the guest each see the match from their own side, in their own list of steps; where nobody but a guest and a bot
plays, the page looks over the guest's shoulder.
"""
from __future__ import annotations

import hashlib
import json
import logging
import random
import threading
import traceback
from dataclasses import asdict, dataclass, field, replace
from typing import Any, Optional

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.port import Action, Outcome
from src.ai.core.seeds import seed_for
from src.ai.core.uncollected import uncollected
from src.engine import faults
from src.table import keep
from src.table.game import Setup, TableGame, table_game
from src.table.ids import Counter, counted
from src.table.patience import Patience, on_the_clock

log = logging.getLogger(__name__)

LONGEST = 100  # moves in a line that is looked at. Some can be made for ever (a setting, on and off), and each takes its time
ANSWERS = 60  # so many answers to a question are looked at before what asks it is taken to spare the match
LOSES_IN = 8  # deals in which a move has to lose the match before whoever makes it is warned
WINS_IN = 12  # and those in which it is made again before it is said to win, where the game does not list them (``TableGame.tries``)
NEW = {"unsure": True, "new": True}  # a card that nobody has seen: whichever it is, it is none of those that lay there
UNSURE = {"unsure": True}  # stands in a preview's board where the deals disagree
MAYBE = {**UNSURE, "maybe": True}  # a card that lies there in some of the deals only: so many more there may be
UPDATED = "The game was updated"  # what a match says that goes on under other rules than it was played by
PLACE = ("moves", "ids", "mover", "ended", "position", "digest")  # of what is written down, what says where a match stands

PASSING = (OSError, MemoryError)  # trouble of the machine and of the moment, which says nothing about a match


class Stale(RuntimeError):
    """The client asked at a step the match has left behind."""


@dataclass
class Step:
    """One thing that happened, as one side saw it. ``by`` is "you", "foe" or None (the table itself)."""

    n: int
    by: Optional[str]
    kind: str  # the move's kind, "alone" for one that nobody chose; "deal", "undo", "fault" and "over" are the table's own
    label: str
    source: Optional[str] = None
    targets: tuple[str, ...] = ()
    placement: Optional[str] = None
    board: dict[str, Any] = field(default_factory=dict)
    beats: list[dict[str, Any]] = field(default_factory=list)
    undoes: Optional[int] = None  # an undo: the step it took back


@dataclass(frozen=True)
class Standing:
    """The match between two moves. Nothing in it ever changes."""

    n: int  # each is one more than the one before it, also when a move was taken back
    game: Any
    ids: int  # how many ids it has counted
    made: int  # how many moves led here
    mover: Optional[str]  # the seat whose move it is, None once the match is over
    moves: tuple[Action, ...]  # what the mover may do, the refused moves with their reason
    seen: dict[str, list[Step]]  # what each reader has been shown
    ended: Optional[Outcome]
    undo_refusal: Optional[str]  # why the last move cannot be taken back; None when it can


@dataclass(frozen=True)
class _Past:
    """A move that may be taken back."""

    was: Standing
    seat: str  # whose move it was
    told: frozenset  # what had been told of broken cards by then


class Match:
    def __init__(self, match_id: str, setup: Setup, game: Optional[TableGame] = None):
        rules = game or table_game(setup.game)
        if rules is None:
            raise ValueError(f"{setup.game!r} is not on the table")
        self.id, self.setup, self.rules = match_id, setup, rules
        self.ids = Counter()
        self.moves: list[str] = []  # every move taken and not undone, by either side
        self.log: list[str] = []  # what to do to have every step again: the moves, "undo", "still:" (the cards may be others now), "fault:..." and "concede:<seat>"
        self.faults: list[dict[str, str]] = []
        self.broke = False  # it ended because the game itself could not go on
        self._published = 0
        self.turned_up = False  # whether the last move showed its mover something hidden
        self._moved = False  # whether anybody but a bot has made a move
        self._past: list[_Past] = []
        self._undo_refusal = "Nothing to undo"
        self._barred: set[tuple[tuple[str, ...], str]] = set()  # (moves so far, move id) that broke there
        self._by_itself: list[str] = []  # the moves the table has made since the last that somebody made
        self.now: Optional[Standing] = None  # until the cards are dealt
        self._told: frozenset = frozenset()  # the skipped effects that were told: (card, what it was doing, turn)
        self._hand_on = threading.RLock()  # held while a move is made: a bot moves in its own thread
        with faults.told() as skipped:
            with counted(self.ids):
                dealt = rules.deal(setup)
            self.seats = dealt.seats
            self.guest: Optional[str] = None if setup.guest is None else self.seats[setup.guest]
            self.patience = Patience(setup.level)
            self._thinks: Optional[str] = None  # in a watched match, whose move the clock was last begun for
            self.bots = {seat: on_the_clock(bot, self.patience) for seat, bot in dealt.bots.items() if seat != self.guest}
            page = next((s for s in (setup.you, setup.guest) if s is not None), 0)
            self.you: str = self.seats[page]  # whose side the page shows; nobody's moves are made there in a watched match
            # The match as the move being made has it so far. Only under ``_hand_on``; everybody else reads ``now``.
            self._game: Any = dealt.game
            self._ended: Optional[Outcome] = None
            self._listed: list[Action] = []
            self._seen: dict[str, list[Step]] = {self.you: []}
            if self.guest is not None:
                self._seen.setdefault(self.guest, [])
            self._add(None, "deal", "The cards are dealt")
            self._settle(skipped)
        self._tell(skipped)
        self._publish()

    # ---------------------------------------------------------------- reading
    @property
    def game(self) -> Any:
        """The position. It is replaced by a move and never changed."""
        return self.now.game

    @property
    def seen(self) -> dict[str, list[Step]]:
        return self.now.seen

    @property
    def steps(self) -> list[Step]:
        """What the page has been shown."""
        return self.now.seen[self.you]

    @property
    def ended(self) -> Optional[Outcome]:
        return self.now.ended

    @property
    def mover(self) -> Optional[str]:
        """The seat whose move it is, None once the match is over."""
        return self.now.mover

    @property
    def turn_of(self) -> Optional[str]:
        """"you" or "foe" as the page sees it, None once the match is over."""
        return self.side(self.now.mover)

    @property
    def bot_to_move(self) -> bool:
        return self.now.mover in self.bots

    @property
    def undo_refusal(self) -> Optional[str]:
        """Why the last move cannot be taken back; None when it can."""
        return self.now.undo_refusal

    def side(self, seat: Optional[str]) -> Optional[str]:
        """"you" or "foe" as the page sees ``seat``."""
        return None if seat is None else "you" if seat == self.you else "foe"

    def legal(self, seat: Optional[str] = None) -> list[Action]:
        """The moves of ``seat`` (the page's side) now, the refused ones with their reason; empty when it is not its move."""
        now = self.now
        return list(now.moves) if now.mover == (seat or self.you) else []

    def ask(self, seat: Optional[str] = None) -> Optional[str]:
        """The kind of decision ``seat`` owes ("main", "block", "target", ...)."""
        now = self.now
        return self.rules.hand.decision(now.game).kind if now.mover == (seat or self.you) else None

    def board(self, game: Any = None, seat: Optional[str] = None) -> dict[str, Any]:
        return self.rules.board(self.game if game is None else game, seat or self.you)

    def written(self) -> tuple[Standing, dict[str, Any]]:
        """The match between two moves, and all of that moment that ``replay`` and ``stood`` need to go on from it."""
        with self._hand_on:
            now = self.now
            return now, {
                "log": list(self.log), "moves": list(self.moves), "ids": now.ids, "moved": self._moved, "mover": now.mover,
                "barred": [[list(moves), move] for moves, move in self._barred], "faults": list(self.faults),
                "over": now.ended is not None, "ended": now.ended and asdict(now.ended), "broke": self.broke, "lies": lies(now),
                "steps": {who: len(steps) for who, steps in now.seen.items()}, **self.rules.position(now.game)}

    # ---------------------------------------------------------------- looking
    def preview(self, move_id: str, seat: Optional[str] = None) -> dict[str, Any]:
        """The board after the move, from what ``seat`` may know. ``sure`` is false when something hidden decides
        part of it; that part reads ``{"unsure": true}``. Several ids, a line each, are moves made one after the other."""
        line = move_id.split("\n")
        move = self._find(line[0], seat)
        if move.disabled_reason:
            return {"ok": False, "reason": move.disabled_reason}
        after = self.ahead(line, seat)
        return {"ok": False, "reason": after["reason"]} if after["played"] < len(line) else {
            "ok": True, "sure": after["sure"], "won": after["won"], "board": after["board"]}

    def ahead(self, move_ids: list[str], seat: Optional[str] = None) -> dict[str, Any]:
        """``preview`` for a whole line of ``seat``'s moves: ``played`` says how many of them can be made from here
        whatever is hidden, ``reason`` why it stops there, ``board`` what stands then, ``won`` and ``lost`` whether the match is over by it for them, and how."""
        me, now = seat or self.you, self.now
        first = self._find(move_ids[0], me)
        long = "This is too long a line to be shown" if len(move_ids) > LONGEST else None
        try:
            return self._ahead(now, me, move_ids, long or first.disabled_reason)
        except Exception:
            self._unseen(move_ids)
            return {"played": 0, "reason": "This move cannot be shown", "sure": False, "won": False, "lost": False, "moves": [], "board": self.board(now.game, me)}

    def loses(self, move_ids: list[str], seat: Optional[str] = None) -> bool:
        """Whether a line of ``seat``'s moves ends the match in its own defeat, as far as it may know that, where something else it can
        do now does not: the last trick of a match that is lost whatever one plays is no slip."""
        if not self.ahead(move_ids, seat)["lost"]:
            return False
        plays = lambda moves: [a.id for a in moves if not a.disabled_reason and a.kind not in self.rules.asides]
        looks = 0
        for other in plays(self.legal(seat)):
            if other == move_ids[0] or self.ahead([other], seat)["lost"]:
                continue
            answers = plays(self.moves_after([other], seat or self.you))  # one that only asks something first spares nothing if every answer loses
            looks += len(answers)
            if not answers or looks > ANSWERS or any(not self.ahead([other, answer], seat)["lost"] for answer in answers):
                return True
        return False

    def _ahead(self, now: Standing, me: str, move_ids: list[str], reason: Optional[str]) -> dict[str, Any]:
        worlds, moves, certain = [self._deal_again(now, me, 0)], [], True
        for move_id in move_ids if reason is None else []:
            move = self._in(worlds[0], me, move_id)
            if move is None or move.disabled_reason:
                reason = move.disabled_reason if move else f"{move_id} is not a move there"
                break
            before = [(fork(game), ids.copy()) for game, ids in worlds]
            made = [self._make(world, me, move_id) for world in worlds]
            refusal, _, shown = made[0]
            if len(worlds) == 1 and not refusal and (shown or self.rules.shows(before[0][0], worlds[0][0], me, move)):
                others = self._other_deals(now, me, moves)  # it turned something up: see what the other deals say
                before += [(fork(game), ids.copy()) for game, ids in others]
                made += [self._make(world, me, move_id) for world in others]
                worlds += others
            reason = next((refusal for refusal, *_ in made if refusal), None)
            if reason:
                worlds = before
                break
            certain = certain and all(sure for _, sure, _ in made)
            moves.append(move)
        boards = []
        for game, ids in [paid for world in worlds for paid in self._paid(world, me, moves)]:
            with counted(ids.copy()):
                boards.append(self.board(game, me))
        lost = reason is None and self._all_lost(worlds, me)
        if lost and not (certain and len(worlds) == 1):  # what is hidden decided part of it: only what every deal says is said
            lost = self._all_lost(self._other_deals(now, me, moves, max(self.rules.looks, LOSES_IN)), me)
        won = reason is None and certain and self._won(worlds[0][0], me) and self._wins(now, me, moves, turned=len(worlds) > 1)
        was = self.board(now.game, me)
        hid = False
        if not self.rules.makes:
            seen = {*was["cards"], *(cid for move in moves for cid in (move.source, *move.targets) if cid)}
            boards, hides = map(list, zip(*(covered(board, seen) for board in boards)))
            hid = any(hides)
        board = agreed(boards, was=was)
        return {"played": len(moves), "reason": reason, "sure": certain and len(worlds) == 1 and not hid, "moves": moves, "board": board,
                "won": won, "lost": lost}

    def _paid(self, world: tuple[Any, Counter], me: str, moves: list[Action]) -> list[tuple[Any, Counter]]:
        """``world`` after ``moves``; where the last of them still asks its price, as it is once each of the answers has been given: what they have in common is shown."""
        out = []
        for answer in self.rules.prices(world[0], moves[-1], me) if moves else ():
            there = (fork(world[0]), world[1].copy())
            if self._make(there, me, answer)[0] is None:
                out.append(there)
        return out or [world]

    def _all_lost(self, worlds: list[tuple[Any, Counter]], me: str) -> bool:
        return all(end is not None and end.winner not in (None, me) for end in (self.rules.port.outcome(game) for game, _ in worlds))

    def _won(self, game: Any, me: str) -> bool:
        end = self.rules.port.outcome(game)
        return end is not None and end.winner == me

    def _wins(self, now: Standing, me: str, moves: list[Action], turned: bool) -> bool:
        """Whether ``moves`` win the match whatever the other side may hold, as far as ``me`` can know it. Said where a trap could still spring it is a false promise,
        and left out only where one does lie there it gives the trap away: so it hangs on what ``me`` sees and on nothing else. Every deal has to end so, and in none may the
        other side have been able to step in (``foresee`` is sure). ``turned``: something hidden came up on the way, and unless the game can list the deals nothing is said then."""
        if turned and self.rules.worlds(now.game, me) is None:
            return False
        listed = self.rules.tries(now.game, me)
        worlds = [self._deal_again(now, me, n) for n in range(1, WINS_IN)] if listed is None else [(world, Counter(now.ids)) for world in listed]
        for world in worlds:
            for move in moves:
                refusal, sure, _ = self._make(world, me, move.id)
                if refusal or not sure:
                    return False
            if not self._won(world[0], me):
                return False
        return True

    def moves_after(self, move_ids: list[str], seat: str) -> list[Action]:
        """What ``seat`` could do after a line of its moves, in the first deal ``ahead`` looks at."""
        here, world = [], None
        for move_id in move_ids:
            here, world = self.next_moves(move_id, seat, world)
        return here

    def next_moves(self, move_id: str, seat: str, world: Any = None) -> tuple[list[Action], Any]:
        """What ``seat`` could do after one more move of a line, and the deal to hand back in for the move after it."""
        try:
            world = world or self._deal_again(self.now, seat, 0)
            if self._make(world, seat, move_id)[0]:
                return [], world
            with counted(world[1].copy()):
                d = self.rules.hand.decision(world[0])
                return self.rules.hand.legal(world[0], d) if d is not None and d.seat == seat else [], world
        except Exception:
            self._unseen([move_id])
            return [], world

    def _unseen(self, move_ids: list[str]) -> None:
        """A look ahead broke: the move itself will say so if it is made. In a test it is a failure."""
        if faults.strict():
            raise  # noqa: PLE0704: the exception being handled
        log.exception("looking at %s broke in match %s", move_ids, self.id)

    def _deal_again(self, now: Standing, seat: str, world: int) -> tuple[Any, Counter]:
        """A copy with everything ``seat`` cannot see dealt anew, and the ids it will go on counting with."""
        ids = Counter(now.ids)
        with counted(ids):
            return fork_for_seat(now.game, seat, self.rules.hand,
                                 random.Random(seed_for(self.setup.seed, f"look:{now.made}", world))), ids

    def _other_deals(self, now: Standing, seat: str, moves: list[Action], looks: Optional[int] = None) -> list[tuple[Any, Counter]]:
        """The further deals a preview looks at, with ``moves`` made in each."""
        listed = self.rules.worlds(now.game, seat)
        worlds = ([self._deal_again(now, seat, n) for n in range(1, looks or self.rules.looks)] if listed is None
                  else [(world, Counter(now.ids)) for world in listed])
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

    def _make(self, world: tuple[Any, Counter], seat: str, move_id: str) -> tuple[Optional[str], bool, bool]:
        """Make a move there, and those the table makes by itself after it: why it is refused, or None; whether what came
        of it is sure; and whether one of the table's turned something up."""
        move = self._in(world, seat, move_id)
        if move is None:
            return "Something hidden decides that", False, False
        shown = False
        with counted(world[1]):
            try:
                result, sure = self.rules.foresee(world[0], move, seat)
                while self.rules.tells and result.ok and (alone := self._alone(world, seat)) is not None:
                    result, known = self.rules.foresee(world[0], alone, seat)
                    sure, shown = sure and known, shown or alone.chance
            except Exception:
                self._unseen([move.id])
                return "This move cannot be shown", False, False
        return None if result.ok else result.reason, sure, shown

    def _alone(self, world: tuple[Any, Counter], seat: str) -> Optional[Action]:
        """The move the table makes for ``seat`` there, as ``_settle`` does in the match itself."""
        game, port = world[0], self.rules.hand
        with counted(world[1].copy()):
            d = port.decision(game)
            return None if d is None or d.seat != seat else self.rules.forced(game, d, port.legal(game, d))

    # ---------------------------------------------------------------- moving
    def _port(self, seat: str):
        return self.rules.port if seat in self.bots else self.rules.hand

    def _list(self) -> list[Action]:
        """What the mover may do where the match stands, ``_barred`` moves as refused ones."""
        d = None if self._ended is not None else self.rules.port.decision(self._game)
        if d is None:
            return []
        port = self._port(d.seat)
        moves = port.legal(self._game, port.decision(self._game))
        if not self._barred:
            return moves
        here = tuple(self.moves)
        return [replace(a, disabled_reason="This card is broken") if (here, a.id) in self._barred else a for a in moves]

    def _named(self, move_id: str) -> Optional[Action]:
        """The mover's move with this id. A port whose list leaves some out (one of too many attacks, a set of cards
        picked in another order) knows them by ``named``. Whatever is not found here is never made, so every move that
        was made is found again by ``replay``."""
        now = self.now
        move = next((a for a in now.moves if a.id == move_id), None)
        port = None if now.mover is None else self._port(now.mover)
        return port.named(now.game, move_id) if move is None and hasattr(port, "named") else move

    def _find(self, move_id: str, seat: Optional[str] = None) -> Action:
        move = next((a for a in self.legal(seat) if a.id == move_id), None)
        if move is None:
            raise Stale(f"{move_id} is not a move now")
        return move

    def act(self, move_id: str, seat: Optional[str] = None) -> Optional[str]:
        """The move of ``seat`` (the page's side). Returns the reason it is refused, or None when it is made."""
        with self._hand_on:
            move = self._find(move_id, seat)
            return move.disabled_reason or self._take(move)

    def foe_step(self) -> bool:
        """The bot whose move it is makes one. False when it is somebody else's move or the match is over."""
        now = self.now
        if now.mover not in self.bots:
            return False
        d = self.rules.port.decision(now.game)
        if len(self.bots) == len(self.seats) and d.seat != self._thinks:  # nobody moves in a watched match: each waits for the other
            self._thinks = d.seat
            self.patience.begin()
        try:
            with counted(Counter(1 << 24)), uncollected():  # a bot's own copies must not use up the match's ids
                chosen = self.bots[d.seat].decide(now.game, d, self.rules.port).id
            move = self._named(chosen)  # in the table's words, not the bot's
            if move is None or move.disabled_reason:
                raise RuntimeError(f"the bot chose {chosen}, which is not a move here")
        except Exception:
            self._fault("", f"bot at {d.kind}")
            move = [a for a in now.moves if not a.disabled_reason][-1]
        with self._hand_on:
            if self._ended is not None:  # the other side conceded while it thought
                return False
            if self._take(move) is not None and self._ended is None:
                self._bar(move.id)  # refused: it must not be asked for again
        return True

    def _take(self, move: Action) -> Optional[str]:
        """The mover makes ``move``. It counts once everything after it has been worked out and drawn too: until then
        nobody has seen anything of it, and where something breaks on the way it has not been made."""
        was, seat = self.now, self.now.mover
        logged, told, told_of = len(self.log), self._told, len(self.faults)
        self._game = fork(was.game)
        try:
            with faults.told() as skipped:
                with counted(self.ids):
                    result = self._port(seat).apply(self._game, move)
                shown = self._follow(move, seat, skipped) if result.ok else False
        except Exception:
            self._stand(was)
            self._ended, self._told = None, told
            for who, steps in self._seen.items():
                del steps[len(was.seen[who]):]
            del self.log[logged:], self.faults[told_of:]
            self._fault(f"{self._aloud(was.game, move)} broke, so the move was taken back", move.id)
            self._bar(move.id)
            return "This card broke. The move was taken back."
        if not result.ok:
            self._stand(was)
            return result.reason
        if seat not in self.bots:
            self.patience.begin()
        theirs = seat in self.bots and not self.rules.quiet(move)
        self.turned_up = shown
        self._moved = self._moved or seat not in self.bots
        if self._ended is not None:
            self._no_undo("The match is over")
        elif theirs or shown:
            self._no_undo("Nothing to undo" if not self._moved else "The other side has moved" if theirs else self.rules.no_undo(was.game, move))
        elif seat not in self.bots:
            if self._mover() in (seat, *self.bots):
                self._past.append(_Past(was, seat, told))
            else:
                self._no_undo("The other side has moved")
        self._tell(skipped)
        self._publish()
        return None

    def _follow(self, move: Action, seat: str, skipped: list[faults.Fault]) -> bool:
        """What comes of a move that was made: its steps, the moves that are no choice, whether the match is over. True
        if something hidden from its mover was shown."""
        was = self.now.game
        self.moves.append(move.id)
        self.log.append(move.id)
        quiet = seat in self.bots and self.rules.quiet(move)
        for who in self._seen:
            self._show(who, seat, move, was, quiet)
        eyes = self._past[-1].seat if quiet and self._past else seat
        shown = self._settle(skipped) or self.rules.shows(was, self._game, eyes, move)
        for who, steps in self._seen.items():
            steps[-1].board = self._drawn(who)
        return shown

    def _drawn(self, who: str) -> dict[str, Any]:
        """The board as ``who`` sees it. One that cannot be drawn once the match is over stays as it last stood: a drawing that breaks must
        not take back the blow that won (it did in Nine Fires, 2026-12-23)."""
        over = self._ended is not None or self.rules.port.outcome(self._game) is not None
        try:
            return (self.rules.at_end if over else self.rules.board)(self._game, who)
        except Exception:
            if not over:
                raise
            self._fault("", "the board at the end")
            return self._seen[who][-1].board

    def _stand(self, was: Standing) -> None:
        """The match stands where it stood."""
        self._game, self.ids.n, self._listed, self._by_itself = was.game, was.ids, list(was.moves), []
        del self.moves[was.made:]

    def _bar(self, move_id: str) -> None:
        """This move broke here: nobody is offered it again, and with nothing else to do the match is broken off."""
        self._barred.add((tuple(self.moves), move_id))
        self._listed = self._list()
        if not [a for a in self._listed if not a.disabled_reason]:
            self._break_off()
        self._publish()

    def break_off(self) -> None:
        """The bot cannot make its move and nothing else is left to try: the person is told instead of waiting for ever."""
        with self._hand_on:
            if self._ended is None:
                self._break_off()
                self._publish()

    def _break_off(self) -> None:
        self.broke = True
        self._end(Outcome(None, "The game broke and cannot go on. Nobody lost.", 0))

    def _aloud(self, game: Any, move: Action) -> str:
        """``move`` as everybody may hear of it: a move taken back has shown nobody the card it was made with."""
        try:
            heard = self.rules.heard(game, move)
        except Exception:  # what broke the move may break its words
            heard = ""
        return f"{heard}: this card" if heard else "A card"

    def _pointed(self, who: str, seat: str, move: Action, before: Any, board: dict[str, Any]) -> tuple[Optional[str], tuple[str, ...]]:
        """The source and the targets of a move of ``seat`` as ``who`` is told of them, without the cards only ``seat``
        sees: in some games a card's id says which card it is."""
        hidden = {move.source, *move.targets} - {None, *board["cards"]}
        if hidden and who != seat:
            hidden &= {*self.rules.board(before, seat)["cards"], *self.rules.board(self._game, seat)["cards"], *self.rules.buried(before)}
            hidden -= set(self.rules.board(before, who)["cards"])
        else:
            hidden = set()
        return None if move.source in hidden else move.source, tuple(t for t in move.targets if t not in hidden)

    def _show(self, who: str, seat: str, move: Action, before: Any, quiet: bool, alone: bool = False) -> None:
        """The steps ``who`` reads of a move of ``seat``: the move, then what happened inside it. ``alone``: it was the only one there was."""
        steps, by, told = self._seen[who], "you" if who == seat else "foe", self.rules.during(self._game, who)
        own = told.pop(0) if told and told[0].kind == "move" else None
        label = own.label if own else move.label if who == seat else self.rules.heard(before, move)
        spoken = bool(label) and not quiet
        if spoken:
            board = own.board if own and own.board else self._drawn(who)
            source, targets = (own.source, own.targets) if own and own.ends else self._pointed(who, seat, move, before, board)
            steps.append(Step(
                len(steps), by, "alone" if alone else own.ends if own and own.ends else move.kind, label, source=source, targets=targets, placement=move.placement, board=board,
                beats=[*(own.beats if own else ()), *self.rules.beats(before, self._game, move, who)]))
        for h in told:
            steps.append(Step(len(steps), h.by, h.kind, h.label, source=h.source, targets=h.targets, board=h.board, beats=list(h.beats)))
        if not spoken and not told and (now := self._drawn(who)) != steps[-1].board:
            steps.append(Step(len(steps), None, "still", "", board=now))

    def _no_undo(self, why: str) -> None:
        self._past.clear()
        self._undo_refusal = why

    def undo(self, seat: Optional[str] = None) -> Optional[str]:
        """Take the last move of ``seat`` (the page's side) back. Returns why not, or None when it is done."""
        with self._hand_on:
            now, seat = self.now, seat or self.you
            if now.undo_refusal is not None or now.mover != seat:
                return now.undo_refusal or "Not now"
            past = self._past.pop()
            self._stand(past.was)
            self._told = past.told
            self.log.append("undo")
            self._add(seat, "undo", "Taken back", undoes={who: len(steps) for who, steps in past.was.seen.items()})
            if not self._past:
                self._undo_refusal = "Nothing to undo"
            self._publish()
            return None

    def concede(self, seat: Optional[str] = None) -> None:
        seat = seat or self.you
        with self._hand_on:
            if self._ended is None:
                self.log.append(f"concede:{self.seats.index(seat)}")
                self._end(Outcome(next(s for s in self.seats if s != seat), "conceded", 0))
                self._publish()

    # ---------------------------------------------------------------- the table's own
    def _mover(self) -> Optional[str]:
        d = None if self._ended is not None else self.rules.port.decision(self._game)
        return None if d is None else d.seat

    def _publish(self) -> None:
        """The match as it stands is what everybody reads from here on."""
        mover = self._mover()
        refusal = self._undo_refusal if not self._past or self._ended is not None else \
            "The other side is to move" if mover in self.bots else None
        self._published += 1
        self.now = Standing(self._published, self._game, self.ids.n, len(self.moves), mover, tuple(self._listed) if mover else (),
                            {who: list(steps) for who, steps in self._seen.items()}, self._ended, refusal)

    def _settle(self, skipped: list[faults.Fault]) -> bool:
        """Make the moves that are no choice, then see whether the match is over. True if one showed something hidden."""
        shown, self._by_itself = False, []
        for _ in range(200):
            self._listed, mover = self._list(), self._mover()
            if mover is None or mover in self.bots:
                break
            port = self.rules.hand
            move = self.rules.forced(self._game, port.decision(self._game), self._listed)
            if move is None:
                break
            before = fork(self._game) if self.rules.tells else None
            with counted(self.ids):
                if not port.apply(self._game, move).ok:
                    break
            self._by_itself.append(move.id)
            if before is not None:
                for who in self._seen:
                    self._show(who, mover, move, before, False, alone=True)
            shown = shown or move.chance
        if self._ended is None:
            over = self.rules.port.outcome(self._game)
            if over is not None:
                self._tell(skipped)
                self._end(over)
        return shown

    def _end(self, outcome: Outcome) -> None:
        self._ended = outcome
        self._add(None, "over", outcome.cause)

    def _tell(self, skipped: list[faults.Fault]) -> None:
        """A step for each effect that was skipped because its card tripped: the move stands, that part of it did
        nothing."""
        for fault in skipped:
            what = (fault.card, fault.doing, fault.turn)
            if what in self._told:
                continue
            self._told |= {what}
            self.faults.append({"where": f"{fault.card}: {fault.doing}", "after": str(len(self.moves)),
                                "trace": fault.trace})
            self._add(None, "fault", {who: f"{fault.card if fault.card and self._knows(who, fault.card) else 'Something'} broke: "
                                           f"its {fault.doing} was skipped" for who in self._seen})

    def _knows(self, who: str, card: str) -> bool:
        """Whether ``who`` has seen a card of this name in the move being made or on the board around it. A card may trip
        in a hand, where only its owner knows of it."""
        steps = self._seen[who]
        steps = steps[max(0, len(self.now.seen[who]) - 1) if self.now else 0:]
        boards = [self.rules.board(self._game, who), *(s.board for s in steps if s.board)]
        return any(card in s.label for s in steps) or any(c.get("name") == card for b in boards for c in b["cards"].values())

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

    def _add(self, by: Optional[str], kind: str, label: str | dict[str, str], *, undoes: Optional[dict[str, int]] = None) -> None:
        """One more step of the table's own for everybody who reads this match. ``by`` is the seat it is about; ``label``
        may be one for each reader."""
        for who, steps in self._seen.items():
            steps.append(Step(len(steps), None if by is None else "you" if by == who else "foe", kind,
                              label if isinstance(label, str) else label[who],
                              board=self._drawn(who), undoes=undoes[who] if undoes else None))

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
            match.again(entry)
        return match

    @classmethod
    def stood(cls, match_id: str, setup: Setup, kept: dict[str, Any], seen: dict[str, list[Step]], game: Optional[TableGame] = None) -> "Match":
        """The match as it was written down (``written``), under other rules than it was played by: the position as it was, the
        cards as they are today, and ``seen``, the steps everybody has been shown. What came before cannot be taken back.
        Raises ``Stale`` where the position does not fit today's rules: nobody is shown another board than they left."""
        try:
            match = cls(match_id, setup, game)
            match._stand_up(kept, seen)
            return match
        except PASSING:
            raise
        except Exception as why:
            raise Stale(f"{type(why).__name__}: {why}") from why

    def _stand_up(self, kept: dict[str, Any], seen: dict[str, list[Step]]) -> None:
        if set(seen) != set(self._seen) or not all(seen.values()):
            raise keep.Unfit("nobody knows what was seen")
        game = self.rules.stand_up(kept, self.now.game)
        self._game, self.ids.n, self._seen = game, kept["ids"], seen
        self.log, self.moves, self.faults = list(kept["log"]), list(kept["moves"]), list(kept["faults"])
        self._moved, self.broke = kept["moved"], kept["broke"]
        self._barred = {(tuple(moves), move) for moves, move in kept["barred"]}
        self._ended = kept["ended"] and Outcome(**kept["ended"])
        self._listed = []
        self._no_undo("The match is over" if self._ended else UPDATED)
        if self._mover() != kept["mover"]:
            raise keep.Unfit("it is somebody else's move")
        boards = {who: self.rules.board(game, who) for who in self.seats}  # also of a side nobody looks from: all has to be there
        for who in seen:
            left = _lying(seen[who][-1].board)
            if _lying(boards[who]) != left and all(_lying(drawn[who]) != left for drawn in self._opened()):
                raise keep.Unfit("the cards do not lie where they lay")
        if self._ended is None:
            self._settle([])
        for who in seen:
            now, steps = boards[who] if self._game is game else self.rules.board(self._game, who), seen[who]
            if json.loads(json.dumps(now)) == steps[-1].board:
                steps[-1].board = now  # the same, with the types the rules give it
            elif kept["ended"] is None:  # a match that is over stays as it was seen
                steps.append(Step(len(steps), None, "still", UPDATED, board=now))
        self._publish()

    def _opened(self) -> list[dict[str, dict[str, Any]]]:
        """The boards of a match that is over once more, with what ``at_end`` turns over. Both ways are the same match: it may have been
        kept before its game turned anything over. Regression (2026-12-24): a trap that lay open at the end of Nine Fires was taken for a
        card that lies elsewhere, and the match was refused after the next update."""
        return [{who: self.rules.at_end(self._game, who) for who in self._seen}] if self._ended else []

    def lies(self) -> set[str]:
        """What ``lies`` can have said of this match when it was written down."""
        drawn = [{who: self.rules.board(self._game, who) for who in self._seen}, *self._opened()] if self._ended else []
        return {lies(self.now), *(_lies(self.now, boards) for boards in drawn)}

    def replayed_unseen(self) -> None:
        """Its moves were made again and nobody wrote down what they led to then: it says that the cards may be others now."""
        with self._hand_on:
            if self._ended is None:
                self.log.append("still:")
                self._add(None, "still", UPDATED)
                self._publish()

    def same(self, kept: dict[str, Any]) -> bool:
        """Whether this is the match that was written down as ``kept``, to the last card nobody has seen."""
        mine = json.loads(json.dumps(self.written()[1]))
        return mark(mine) == kept["mark"] if "mark" in kept else (
            mine["steps"] == kept["steps"] and all(mine[k] == kept[k] for k in PLACE))

    def again(self, entry: str) -> None:
        """Do what one entry of a ``log`` says."""
        what, _, rest = entry.partition(":")
        if what == "undo":
            self.undo(self.mover)
        elif what == "fault":
            self.log.append(entry)
            self._add(None, "fault", rest)
            self._publish()
        elif what == "still":
            self.replayed_unseen()
        elif what == "concede":
            self.concede(self.seats[int(rest or self.setup.you or 0)])
        else:
            self._again(entry)

    def _again(self, move_id: str) -> None:
        if self.mover is None:
            raise Stale(f"the match was over before {move_id}")
        move = self._named(move_id)
        if move is None and move_id in self._by_itself:  # who was asked for it then had no other answer; the table gives it now, in as many steps
            return self._by_itself.remove(move_id)
        if move is None:
            raise Stale(f"{move_id} is not a move after {len(self.moves)} moves")
        if self._take(move) is not None:
            raise Stale(f"{move_id} is refused after {len(self.moves)} moves")


def mark(written: dict[str, Any]) -> str:
    """Where a match stands, in a few letters, for a file that no longer holds its position."""
    return hashlib.sha256(json.dumps([written[k] for k in PLACE], sort_keys=True).encode()).hexdigest()


def lies(now: Standing) -> str:
    """Which cards lie where on the boards that were seen last, whose move it is and whether it is over, in a few letters. It
    outlives most changes to the rules, which ``mark`` does not: a number on a card, a field a class has gained."""
    return _lies(now, {who: steps[-1].board for who, steps in now.seen.items() if steps})


def _lies(now: Standing, boards: dict[str, dict[str, Any]]) -> str:
    return hashlib.sha256(json.dumps([now.mover, now.ended is not None, {who: _lying(b) for who, b in boards.items()}], sort_keys=True).encode()).hexdigest()


def _lying(board: dict[str, Any]) -> dict[str, list[str]]:
    """Which cards lie where on a board, whatever is printed on them."""
    zones: dict[str, list[str]] = {}

    def look(part: Any, at: str) -> None:
        if isinstance(part, dict):
            for key, inside in part.items():
                if at or key != "cards":
                    look(inside, f"{at}/{key}")
        elif isinstance(part, (list, tuple)):
            if part and all(isinstance(x, str) and x in board["cards"] for x in part):
                zones[at] = list(part)
            for n, inside in enumerate(part):
                if not isinstance(inside, str):
                    look(inside, f"{at}/{n}")

    look(board, "")
    return zones


def covered(board: dict[str, Any], seen: set[str]) -> tuple[dict[str, Any], bool]:
    """``board`` with every card that is not among ``seen`` told as unsure, and whether there was one. All deals can agree on a card that nobody has seen:
    by luck, or because it is the last one left. The preview of an attack put a player's last Prize card into the hand, face up (Pokémon, 2026-12-29)."""
    hidden = {cid for cid in board["cards"] if cid not in seen}

    def cover(part: Any) -> Any:
        if isinstance(part, dict):
            return {key: cover(inside) for key, inside in part.items() if key not in hidden}
        if isinstance(part, (list, tuple)):
            return [cover(inside) for inside in part]
        return dict(NEW) if isinstance(part, str) and part in hidden else part

    return (cover(board), True) if hidden else (board, False)


def agreed(boards: list[Any], cards: Optional[set[str]] = None, was: Any = None) -> Any:
    """What several boards have in common; ``UNSURE`` where they differ. ``cards``: the ids of all that lie on them; ``was``: the board they come of."""
    first = boards[0]
    if all(b == first for b in boards[1:]):
        return first
    if cards is None:
        cards = {cid for b in boards if isinstance(b, dict) for cid in b.get("cards") or ()}
    if all(isinstance(b, dict) for b in boards):
        keys = [k for k in first if all(k in b for b in boards)]
        return {k: agreed([b[k] for b in boards], cards, was.get(k) if isinstance(was, dict) else None) for k in keys}
    if all(isinstance(b, list) for b in boards):
        stood = {x for x in was if isinstance(x, str) and x in cards} if isinstance(was, list) else set()
        lost = {frozenset(x for x in stood if x not in b) for b in boards}
        if len(lost) > 1 and len({len(gone) for gone in lost}) == 1:  # as many go in every deal, and not the same: chance picks, and it may be any of them
            boards = [[dict(UNSURE) if isinstance(x, str) and x in stood else x for x in b] for b in boards]
        if len({len(b) for b in boards}) == 1:
            return [agreed([b[i] for b in boards], cards) for i in range(len(first))]
        if all(isinstance(x, str) and x in cards for b in boards for x in b):  # a zone: a card that is there in every deal surely stays
            stay = [x for x in first if all(x in b for b in boards)]
            fewest, most = min(map(len, boards)), max(map(len, boards))
            return stay + [dict(UNSURE) for _ in range(fewest - len(stay))] + [dict(MAYBE) for _ in range(most - fewest)]
    return dict(UNSURE)
