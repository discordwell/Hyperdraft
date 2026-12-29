"""What one card game gives the table, and the list of games on it.

A game is a module ``src/table/games/<id>.py`` with ``GAME``, a ``TableGame``. Its rules stay in ``src/engine`` and
its port and bots in ``src/ai/<id>``; this is the seam where the table meets them.
"""
from __future__ import annotations

import functools
import importlib
import logging
import random
import time
from dataclasses import KW_ONLY, dataclass, field
from typing import TYPE_CHECKING, Any, Mapping, Optional, Sequence

from src.ai.core.fork import fork_for_seat, state_digest
from src.ai.core.port import Action, Decision, GamePort, Result
from src.table import keep, telling
from src.table.patience import on_the_clock

if TYPE_CHECKING:
    from src.table.dearest import Bounds
    from src.table.road import Way

log = logging.getLogger(__name__)

LEVELS = ("regular", "hard")


@dataclass(frozen=True)
class Deck:
    """A deck a person may pick. ``line`` is one sentence; ``art`` the picture that stands for it."""

    id: str
    name: str
    line: str = ""
    _: KW_ONLY
    art: Optional[str] = None
    side: Optional[str] = None  # a game whose seats differ (SCP): which one this deck plays
    makes: tuple[str, ...] = ()  # the pictures of the five cards that make it, its face in the middle: they fan out on the door
    across: str = ""  # the same sentence to whoever plays against it, where "you" and "they" change places
    answers: tuple[str, ...] = ()  # what Hard puts beside this one, by the toss, where nobody has chosen the other deck. None: the level changes nothing about the decks


@dataclass(frozen=True)
class Setup:
    """All it takes to deal a match again. ``decks`` are by seat (0, 1); ``you`` is the person's seat, None to watch;
    ``guest`` the seat of an AI from outside (``guest.py``). A bot sits wherever neither does."""

    game: str
    decks: tuple[str, str]
    you: Optional[int]
    level: str
    seed: int
    options: dict[str, Any] = field(default_factory=dict)
    guest: Optional[int] = None


@dataclass
class Dealt:
    """A dealt, started game and who sits where: ``seats`` are the engine's player ids, ``bots`` one for every seat but
    the person's."""

    game: Any
    seats: tuple[str, str]
    bots: dict[str, Any]


@dataclass(frozen=True)
class Happening:
    """One thing that happened inside a move, with the board as it stood then: it is a step of its own."""

    kind: str
    label: str
    board: Optional[dict[str, Any]]
    by: Optional[str] = None  # "you", "foe", or None
    source: Optional[str] = None
    targets: tuple[str, ...] = ()
    beats: tuple[dict[str, Any], ...] = ()  # what happened inside it, in order (``TableGame.beats``)
    #: Of the first, the move itself: it ends what an earlier one began (the last thing chosen while a spell is cast), and its step is of this kind, with this ``source`` and these ``targets``.
    ends: Optional[str] = None


class TableGame:
    """Subclass per game. The five below are needed; the rest have a default."""

    id: str
    name: str
    port: GamePort  # the bots' port
    hand: GamePort  # the person's, where it differs (one attacker at a time, say); the same ``port`` otherwise
    looks: int = 3  # in how many deals a move that turns something up is previewed; what they agree on is shown as sure
    enough: int = 0  # play-outs of all a turn's lines together after which more no longer make better choices (measured)
    asides: frozenset[str] = frozenset()  # kinds of move that are no play (a setting): an AI is not told of them
    lets: frozenset[str] = frozenset()  # kinds of answer that leave a move as it was foreseen: a guest's line goes on after them
    waves: frozenset[str] = frozenset()  # the ids of such answers, in a game where they are no step of their own
    way: Optional["Way"] = None  # what the road has to know of this game (``road.py``); None: no road leads through it
    dearest: Mapping[str, "Bounds"] = {}  # by deck: when the turn is named that cost whoever plays it a lost match (``dearest.py``). A deck that is not in it is one nobody has counted for, and none is named
    makes: bool = True  # whether cards come to be in a match (tokens, copies). Where none does, one that a preview finds and that was not there came out of a deck, a hand or a pile face down: it is told as unsure
    rounds: bool = False  # whether a turn is a round to which both sides add a move or two, and what one of them was worth is seen when it is over
    tells: bool = False  # whether a ``forced`` move is a step of its own, seen like one the person made, and part of what a preview shows
    replies: int = 3  # deals in which the other side's answer to the best line is looked at and told

    def __init_subclass__(cls) -> None:
        if hasattr(cls, "port") and not hasattr(cls, "hand"):
            cls.hand = cls.port

    def decks(self) -> list[Deck]:
        raise NotImplementedError

    def first_match(self) -> tuple[str, str]:
        """The (your, their) decks of a newcomer's first match: an even one."""
        raise NotImplementedError

    def deal(self, setup: Setup) -> Dealt:
        """Deal and start the game from ``setup`` alone: the same setup, the same game."""
        raise NotImplementedError

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        """What ``seat`` sees, for drawing (the shape is in ``docs/cards/TABLE.md``). Names nothing hidden from it."""
        raise NotImplementedError

    def turn_name(self, board: dict[str, Any]) -> str:
        """What the page calls the turn of this board, as in "Turn 4 cost you the most" (``turnName`` of the game's module on the page)."""
        return f"Turn {board['turn']}"

    def seen_better(self, own: dict[str, Any], better: dict[str, Any]) -> bool:
        """Of the two boards with which a turn may have ended, whether anybody sees that the second is the better one, without knowing the cards. Where not, the turn is
        not named (``dearest.py``). By default any difference counts."""
        return own != better

    def at_end(self, game: Any, seat: str) -> dict[str, Any]:
        """The board from the blow that ends the match on, given up too: a game with hidden cards on the table turns them over here."""
        return self.board(game, seat)

    def seat_for(self, deck: str) -> Optional[int]:
        """The seat this deck must sit in, or None when either will do (the table then tosses a coin)."""
        return None

    def forced(self, game: Any, decision: Decision, moves: list[Action]) -> Optional[Action]:
        """A move the table makes for the person because there is nothing to choose (Magic: a pass that is the only
        move). Never a choice the rules give the player."""
        return None

    def during(self, game: Any, seat: str) -> list[Happening]:
        """What happened inside the move just applied, in order, as ``seat`` sees it: each is a step of its own after
        the move's (a spell put on the stack and then resolved; blocks, then damage). The first may be of kind "move": it
        gives the move's own step its label and its board (None: as the move leaves it). The last step always shows the
        board as it stands."""
        return []

    def quiet(self, action: Action) -> bool:
        """A bot's move that is no news (Magic: it lets something happen). Only what it brought about is a step, and
        the person may still take back what they did before it."""
        return False

    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:
        """Whether ``action`` turned up something hidden from ``seat``: then it cannot be taken back, and its preview is
        made in several deals. By default what ``Action.chance`` said beforehand; a game may look at the two instead."""
        return action.chance

    def no_undo(self, game: Any, action: Action) -> str:
        """Why ``action``, made in ``game``, cannot be taken back where it turned something up: what Undo says then."""
        return "Something hidden was shown"

    def prices(self, game: Any, action: Action, seat: str) -> list[str]:
        """Of a move that has been made and still asks ``seat`` what it is paid with, before anything comes of it: the ids of the answers. A preview gives each of them and
        shows what they have in common."""
        return []

    def foresee(self, game: Any, action: Action, seat: str) -> tuple[Result, bool]:
        """Make the move on a copy for a preview: the result, and whether it is sure. A game whose other side may
        answer carries on as if it did not, and is not sure."""
        return self.hand.apply(game, action), True

    def worlds(self, game: Any, seat: str) -> Optional[list[Any]]:
        """Every deal of what ``seat`` cannot see that its next move could tell apart (``fork.as_world``), where the game
        can list them: a preview then calls sure only what is. None: ``looks`` deals are drawn."""
        return None

    def tries(self, game: Any, seat: str) -> Optional[list[Any]]:
        """Deals (``fork.as_world``) that between them put every card the other side may hold hidden wherever it may lie: a move is said to win the match only if it does in
        all of them. Default: ``worlds``. None: a few are drawn, which is enough where ``foresee`` itself knows from the open cards whether anything could step in."""
        return self.worlds(game, seat)

    def heard(self, game: Any, action: Action) -> str:
        """What the other side is told of ``action``, taken in ``game``: its label, unless that names something hidden
        ("Plays a secret"); "" for what does not concern it."""
        return action.label

    def tell(self, board: dict[str, Any]) -> str:
        """``board`` in words for an AI, which sees no picture. The cards' own texts are told beside it, once each."""
        return telling.position(board)

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        """What is different between two boards of one side, in words for an AI, a line each and what matters most first."""
        return telling.changes(before, after)

    def listed(self, moves: Sequence[Action]) -> str:
        """The moves an AI can make now, one a line: the handle, then the words."""
        return telling.listed(moves)

    def news(self, game: Any) -> bool:
        """Whether the move just made, which turned something up, told so much that a guest's line stops there to be thought over."""
        return True

    def goes_on(self, before: dict[str, Any], after: dict[str, Any]) -> bool:
        """Whether a guest's line goes on after an answer in ``lets`` that led from the one board of its side to the other: not
        where that turned up something worth a new thought."""
        return True

    def line(self, moves: Sequence[Action]) -> list[str]:
        """The words of a line that is not played yet. Its labels were made in one deal of what is hidden: a game whose labels
        would name there what is only guessed says less."""
        return [m.label for m in moves]

    def guessed(self, game: Any, action: Action) -> str:
        """What an AI is told of a move the other side would make in ``game``, a deal of what is hidden: its label. A game whose
        labels speak from the mover's side, or name what is only guessed in this deal, says it as the other side would hear it."""
        return action.label

    def hidden(self, game: Any, seat: str, foe: str) -> Optional[str]:
        """What ``seat`` can work out about what it cannot see, in words. None: the odds of ``unseen`` are told."""
        return None

    def buried(self, game: Any) -> Sequence[str]:
        """The ids of cards on no board that a move may still name: one taken from a deck by itself, before anybody looked into it."""
        return ()

    def unseen(self, game: Any, seat: str, foe: str) -> Optional[dict[str, Any]]:
        """What ``foe`` may hold: ``cards``, the names of its cards ``seat`` has not seen, and ``held``, how many of
        them are in hand. From a deal of what is hidden, which holds the same cards as the true one, sorted so that
        nothing of this deal shows. None for a game that cannot say."""
        dealt = fork_for_seat(game, seat, self.port, random.Random(0))
        foe_sees, seat_sees = self.board(dealt, foe), self.board(dealt, seat)
        hand = foe_sees["you"].get("hand")
        library = self.library(dealt, foe)
        if hand is None or library is None:
            return None
        known = [c for c in seat_sees["foe"].get("hand") or [] if c in seat_sees["cards"]]
        held = [foe_sees["cards"][c]["name"] for c in hand if c not in known]
        return {"cards": sorted(held + library), "held": len(held)}

    def odds(self, game: Any, seat: str) -> str:
        """What ``seat`` can make of the hidden cards on the table, told to an AI under the lines weighed for it. Nothing it may
        not know. Empty: nothing to add."""
        return ""

    def library(self, game: Any, seat: str) -> Optional[list[str]]:
        """The names of the cards left in ``seat``'s deck, or None if the game does not say."""
        state = getattr(game, "state", None)
        zone = getattr(state, "zones", {}).get(f"library_{seat}") if state is not None else None
        return None if zone is None else [state.objects[c].name for c in zone.objects]

    def bot(self, seat: str, deck: str, level: str, seed: int) -> Any:
        """One of our bots for a seat of a game already dealt."""
        made = importlib.import_module(f"src.ai.{self.id}.registry").BOTS[level](seed, deck)
        return on_the_clock(made(seat) if callable(made) else made, time.monotonic)

    def yardstick(self, seat: str, deck: str, seed: int) -> Any:
        """Who plays on where a turn is weighed or an answer foreseen, for either side (``src/table/dearest.py``, ``thinking.py``): our Regular. A game whose
        Regular slips on purpose gives one that does not: a level may be moved, what is measured by it may not."""
        return self.bot(seat, deck, "regular", seed)

    def play_out(self, game: Any, seat: str, seed: int) -> Optional[float]:
        """How ``game`` ends for ``seat`` when both sides play it on from here with a quick sensible player: 1.0 won,
        0.0 lost, 0.5 drawn, or a guess at the chance where it stops early. Uses ``game`` up, a deal of what is hidden.
        Milliseconds, or it is no use: a line is weighed by hundreds. None for a game that has no such player."""
        return None

    def try_line(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> Optional[float]:
        """How ``line``, played from here in the deal ``seed`` makes of what is hidden, ends for ``seat`` (``play_out``).
        A game overrides it where its core does this faster than its port."""
        world = fork_for_seat(game, seat, self.port, random.Random(seed))
        self.play_line(world, seat, line)
        return self.play_out(world, seat, seed)

    def glance(self, game: Any, seat: str) -> float:
        """How many times as long as in other games the lines told with this move of a guest's are weighed."""
        return 1.0

    def trust(self, game: Any, seat: str) -> float:
        """How many tries, all won, the first of ``lines`` starts ahead when they are weighed: a few that went well do not put
        another before what our bot would do."""
        return 0.0

    def at_risk(self, game: Any, seat: str) -> bool:
        """Whether the other side might win in its very next turn: then ``refuted`` is asked about the best lines."""
        return False

    def refuted(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> Optional[bool]:
        """Whether the other side wins at once after ``line`` in the deal ``seed`` makes, though playing on did not see it: for a game
        with a search for such a win, too slow for every try. None: playing on saw it too."""
        return None

    def play_line(self, game: Any, seat: str, line: Sequence[Action]) -> bool:
        """Make ``line`` in ``game``; whether the turn ran as the line has it. It stops where the deal has no such move."""
        for move in line:
            d = self.port.decision(game)
            port = self.port if d and any(a.id == move.id for a in self.port.legal(game, d)) else self.hand
            here = None
            if d is not None and d.seat == seat and self.port.outcome(game) is None:
                here = next((a for a in port.legal(game, port.decision(game)) if a.id == move.id and not a.disabled_reason), None)
            if here is None or not port.apply(game, here).ok:
                return False
        return True

    def searched(self, game: Any, seat: str, until: float, seed: int) -> list[tuple[Action, int, float, float]]:
        """For a game whose own search reads a move's chance better than playing lines on does: each of ``seat``'s moves, how
        often the search tried it by ``until`` (time.monotonic), how many of those it won, and the sum of the squares of
        the results. It looks at a bounded number of matches however late ``until`` is. Empty: ``lines`` are weighed."""
        return []

    def sure(self, game: Any, seat: str, seconds: float, seed: int) -> tuple[Action, ...]:
        """A line that wins this turn whatever is hidden and whatever the other side answers, as far as it can be said now. Empty when
        there is none, or none was found: then the ``lines`` are weighed."""
        return ()

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """The best few ways to play ``seat``'s turn from here, best first, each up to the first thing it turns up.
        Read from ``seat``'s side: nothing hidden from it may be used."""
        bot, world, moves = self.bot(seat, deck, "hard", seed), fork_for_seat(game, seat, self.port, random.Random(seed)), []
        until = time.monotonic() + seconds
        while time.monotonic() < until:
            d = self.port.decision(world)
            if d is None or d.seat != seat or self.port.outcome(world) is not None:
                break
            moves.append(bot.decide(world, d, self.port))
            if moves[-1].chance or not self.port.apply(world, moves[-1]).ok:
                break
        return [tuple(moves)] if moves else []

    # ---------------------------------------------------------------- on the disk
    #: Fields (``Mon.memo``) that hold what is worked out from the rest or over already, and what they are kept as.
    passing: Mapping[str, Any] = {}

    def printed(self) -> Optional[Mapping[str, Any]]:
        """All that every match of this game shares, by names that stay: its cards. A match on the disk holds a card by this
        name and has it as it is printed on the day it goes on. None: the game is no plain data (``keep.py``), and a match
        goes on only where the same moves lead to the same position."""
        return None

    def stood(self, game: Any) -> None:
        """``game`` was made from what a match on the disk holds: work out again what it holds of its cards' numbers."""

    @functools.cached_property
    def _shared(self) -> keep.Printed:
        return keep.Printed(self.printed())

    def position(self, game: Any) -> dict[str, Any]:
        """``game`` for the disk: ``position``, from which it can be stood up (None where it cannot), ``cards``, which it names and
        which have to be there then, and ``digest``, which says whether another game is the same where there is no position."""
        position, cards = None, []
        if self.printed() is not None:
            try:
                position, cards = keep.write(game, self._shared, self.passing)
            except keep.Unkept as why:
                log.warning("%s: a position is not kept, for it holds %s", self.id, why)
            except Exception:  # the match is there to be played, also when it cannot be written down whole
                log.exception("%s: a position could not be kept", self.id)
        return {"position": position, "cards": cards, "digest": None if position else self.digest(game)}

    def digest(self, game: Any) -> Optional[str]:
        """Equal for two games in the same position. None for a game that cannot say."""
        facts = getattr(self.port, "facts", None)
        return state_digest(game, facts(game) if facts else None) if facts or hasattr(game, "state") else None

    def stand_up(self, kept: dict[str, Any], fresh: Any) -> Any:
        """The game of ``position`` under today's rules. ``fresh`` is a match of the same setup, dealt today."""
        if self.printed() is None or not kept.get("position"):
            raise keep.Unfit(f"{self.name} keeps no position")
        if gone := [name for name in kept.get("cards", ()) if name not in self._shared.cards]:
            raise keep.Unfit(f"there is no {' and no '.join(gone)} any more")
        game = keep.read(kept["position"], self._shared, fresh)
        self.stood(game)
        return game

    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        """The things that happened inside one move, in order, for the client to show one after another."""
        return []


GAME_IDS = ("cats", "hearthstone", "mtg", "yugioh", "draft", "depths", "scp", "clankers", "pokemon", "finance", "minecraft", "kindling")


def table_game(game_id: str) -> Optional[TableGame]:
    """The game, or None when it is not on the table yet."""
    if game_id not in GAME_IDS:
        return None
    try:
        return importlib.import_module(f"src.table.games.{game_id}").GAME
    except ModuleNotFoundError as missing:
        if missing.name == f"src.table.games.{game_id}":
            return None
        raise
