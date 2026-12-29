"""The turn that cost a lost match, and the better way to play it. No model is asked, and nothing here knows more than the side that lost.

A match is made again from its moves. A *choice* is what that side did between two things it could not foresee: a whole turn, or the part of one up to a card
that was turned up, and the rest from there. At each our search names a few lines; they and the side's own are played on from there for a few turns in deals of
what it could not see, and a judge says who stands better (``TableGame.try_line``). That finds the best line, and the few turns that seem to have cost most.
It does not say which of them did: the judge has favourites of its own. Held against itself it was right in 99 matches of 100, and against whole matches in 65
to 78 (Nine Fires, 29 December 2026). So those few turns are played in both ways to the end of the match, by our Regular bot on both sides, and what the
better way wins more often is what the turn cost; the judge has a quarter of the say, for forty matches are few. Where none stands out nothing is named: a wrong
finger teaches the wrong thing.

    python -m src.table.dearest < {"setup": ..., "log": [...], "side": 0}        what ``look_back`` says of it, as JSON

is how the server runs it (``src/server/dearest.py``): a process of its own, that gives way to everything else.
"""
from __future__ import annotations

import hashlib
import json
import random
import resource
import sys
from dataclasses import asdict, dataclass, field
from math import sqrt
from typing import Any, Mapping, Optional, Sequence

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action
from src.ai.core.seeds import seed_for
from src.table import telling
from src.table.game import Setup, TableGame, table_game
from src.table.match import Match, Stale, Step
from src.table.patience import on_the_clock
from src.table.store import changed, changes, setup_in
from src.table.thinking import Line, weigh

LONG = 600.0  # seconds, never reached: how far a search looks is told in positions, so that the same match gets the same answer
#: The words by which a board says that the first hand is still being chosen: that is no turn.
STARTS = {"phase": ("mulligan",), "deciding": ("open", "mulligan")}
MOVES_MOST = 3000  # of a match played on: by then nobody has won it
CPU_S = 60  # seconds of a processor for one match,
MEMORY = 384 << 20  # and bytes: the greediest of 36 long matches took 167 MB (29 December 2026). One that takes more is not looked back at
MOST, MUCH = "cost you the most", "cost you much"  # the lead of the card games, 29 December 2026: the first where it is the dearest, the second where another may be as dear
YOURS, BETTER = "You played", "Better"  # the two ways to play the turn, as the page and a visiting AI are told of them


@dataclass(frozen=True)
class Bounds:
    """When a turn is named, for one deck of a game (``TableGame.dearest``), in parts of a match won. Counted by ``scripts/table/dearest.py``; the tables stand in the
    games' pages of ``docs/cards``."""

    most: float = 0.10  # so much more than the next one it has to have cost to have "cost you the most",
    much: float = 0.10  # and so much to have "cost you much"; less than that, and it is not named. As high as the other one it is never said
    least: float = 0.06  # a turn that cost less than this lost nobody a match


FIND = 4  # deals a line in which the best one is looked for (twice as many for the better half, and so on)
LOOK, SEEMS, FEW = 40, 0.03, 4  # deals in which the judge says what a choice seems to have cost; what a turn has to seem to be played on, and how many are at most
WHOLE = 20  # whole matches in which both ways are played, and as many again for the turns that are close
JUDGE = 0.25  # the judge's part in what a turn cost
#: What a card turned up inside a turn makes that turn look dearer to the judge than it was: the quick player finishes the line there, and worse than the side
#: went on (813 such moments of Nine Fires: 4.2 +-0.7 of 100, 29 December 2026).
PIECE = 0.042


@dataclass(frozen=True)
class Choice:
    """What a side did from the ``began``-th entry of the match's log on: from step ``at`` of those it was shown to step ``to``."""

    game: Any
    line: Line
    began: int
    at: int
    to: int


@dataclass
class Cost:
    """A choice against the best line our search knows there."""

    choice: Choice
    best: Line
    seed: int
    seems: float  # what that one wins more, by the judge
    whole: list[float] = field(default_factory=list)  # and in whole matches, deal by deal


@dataclass
class Turn:
    """One turn of the side's, with those of its choices that something else would have been better than."""

    turn: int
    to: int = 0  # the last step of it
    pieces: int = 0
    costs: list[Cost] = field(default_factory=list)

    @property
    def seems(self) -> float:
        return sum(c.seems for c in self.costs) - PIECE * (self.pieces - 1)

    @property
    def whole(self) -> float:
        return sum(sum(c.whole) / len(c.whole) for c in self.costs)

    @property
    def cost(self) -> float:
        return JUDGE * self.seems + (1 - JUDGE) * self.whole

    @property
    def spread(self) -> float:
        """The square of the margin of ``cost``. A few matches that all end the same prove little: a twentieth is added."""
        mean = lambda xs: sum(xs) / len(xs)
        return sum((sum((x - mean(c.whole)) ** 2 for x in c.whole) + 0.05) / len(c.whole) ** 2 for c in self.costs)


def choices(match: Match, log: Sequence[str], seat: str) -> list[Choice]:
    """Those of ``seat`` that stood. Makes the moves of ``log`` in ``match``, which has just been dealt. In a game of rounds each move is one: an answer to their
    cat and the cat one leads next are no line (Cats said "Better: The Brigadier answers" to somebody who had answered with him)."""
    made: list[Optional[tuple[Any, Action, int, int, int, bool]]] = []  # one for each move that stands; None for one of the other side's
    for n, entry in enumerate(log):
        was, mine, steps = match.now, match.mover == seat, len(match.seen[seat])
        move = match._named(entry) if mine else None
        match.again(entry)
        del made[len(match.moves):]  # taken back
        if len(match.moves) > len(made):
            made.append(None if move is None else (was.game, move, n, steps - 1, len(match.seen[seat]) - 1, match.rules.rounds or match.turned_up or match.mover != seat))
    out: list[Choice] = []
    line: list[tuple[Any, Action, int, int, int, bool]] = []
    for one in made:
        line = [] if one is None else [*line, one]
        if one is not None and one[-1]:
            game, _, began, at, *_ = line[0]
            out.append(Choice(game, tuple(move for _, move, *_ in line), began, at, one[4]))
            line = []
    return out


def same(a: Line, b: Line) -> bool:
    """Whether two lines do the same, in whatever order."""
    done = lambda line: sorted((m.kind, m.source or "", m.targets, m.modes) for m in line if m.kind not in telling.ENDS)
    return done(a) == done(b)


def best_there(rules: TableGame, game: Any, seat: str, deck: str, line: Line, seed: int, find: int = FIND) -> tuple[Line, float]:
    """The best line our search knows there, ``line`` itself among them, and its chance."""
    if won := rules.sure(game, seat, LONG, seed):
        return won, 1.0
    lines = list(dict.fromkeys([line, *rules.lines(game, seat, deck, LONG, seed)]))
    first = weigh(rules, game, seat, lines, seed, tries=find * len(lines) * max(1, (len(lines) - 1).bit_length()), keep=[line])[0]
    return first.line, first.mean


def costs(rules: TableGame, setup: Setup, seat: str, deck: str, made: Sequence[Choice], least: float) -> list[Turn]:
    """The turns in which something else would have been better, each with what that is and what it seems to have been worth."""
    out: dict[int, Turn] = {}
    for n, choice in enumerate(made):
        game, board = choice.game, rules.board(choice.game, seat)
        if any(board.get(word) in at for word, at in STARTS.items()) or len(rules.port.legal(game, rules.port.decision(game))) < 2:
            continue
        turn, seed = out.setdefault(board["turn"], Turn(board["turn"])), seed_for(setup.seed, f"dearest:{n}", 0)
        turn.to, turn.pieces = choice.to, turn.pieces + 1
        best, chance = best_there(rules, game, seat, deck, choice.line, seed)
        if chance >= least and not same(best, choice.line):  # what is lost already can cost no more
            tried = [[rules.try_line(game, seat, line, seed + 1000 + i) for i in range(LOOK)] for line in (best, choice.line)]
            if None in tried[0] + tried[1]:
                raise ValueError(f"{rules.id} cannot play a line on")
            turn.costs.append(Cost(choice, best, seed + 2000, (sum(tried[0]) - sum(tried[1])) / LOOK))
    return [t for t in out.values() if t.costs]


def _regulars(rules: TableGame, decks: Mapping[str, str], seed: int) -> dict[str, Any]:
    """Our Regular for both sides, on no clock."""
    return {who: on_the_clock(rules.yardstick(who, deck, seed_for(seed, who, 0)), None) for who, deck in decks.items()}


def to_the_end(rules: TableGame, game: Any, seat: str, line: Line, decks: Mapping[str, str], seed: int) -> float:
    """Whether ``seat`` wins the match after ``line`` in the deal ``seed`` makes, when our Regular plays both sides on from there."""
    world = fork_for_seat(game, seat, rules.port, random.Random(seed))
    rules.play_line(world, seat, line)
    bots = _regulars(rules, decks, seed)
    for _ in range(MOVES_MOST):
        over = rules.port.outcome(world)
        if over is not None:
            return 0.5 if over.winner is None else float(over.winner == seat)
        d = rules.port.decision(world)
        if not rules.port.apply(world, bots[d.seat].decide(world, d, rules.port)).ok:
            break
    return 0.5


def in_whole_matches(rules: TableGame, seat: str, decks: Mapping[str, str], cost: Cost, deals: range) -> list[float]:
    """What the better line wins more than the one that was played, match by match."""
    ends = lambda line, n: to_the_end(rules, cost.choice.game, seat, line, decks, cost.seed + n)
    return [ends(cost.best, n) - ends(cost.choice.line, n) for n in deals]


def ranked(rules: TableGame, seat: str, decks: Mapping[str, str], among: Sequence[Turn], least: float) -> list[Turn]:
    """The turns that seem dear, the dearest first by what whole matches say."""
    def play(turns: Sequence[Turn]) -> None:
        for c in (c for turn in turns for c in turn.costs):
            c.whole += in_whole_matches(rules, seat, decks, c, range(len(c.whole), len(c.whole) + WHOLE))

    some = sorted((t for t in among if t.seems >= SEEMS), key=lambda t: -t.seems)[:FEW]
    if not some:
        return []
    play(some)
    first, *others = sorted(some, key=lambda t: -t.cost)
    close = [t for t in others if first.cost - t.cost < sqrt(first.spread + t.spread)]
    if abs(first.cost - least) < sqrt(first.spread) or close and first.cost >= least:
        play([first, *close])
    return sorted(some, key=lambda t: -t.cost)


def said_of(order: Sequence[Turn], bounds: Bounds) -> str:
    """What the dearest turn did to whoever played it, as far as the count goes; empty where it does not go far enough."""
    if not order or order[0].cost < bounds.least:
        return ""
    ahead = order[0].cost - max((t.cost for t in order[1:]), default=0.0)
    return MOST if ahead >= bounds.most else MUCH if ahead >= bounds.much else ""


def look_back(setup: Setup, log: Sequence[str], side: int, rules: Optional[TableGame] = None) -> Optional[dict[str, Any]]:
    """The turn that cost the seat ``side`` a match it has lost, as the page and a visiting AI are told of it; None where none stands out. ``at`` and ``to`` are the
    steps it was shown between which it played the turn, ``steps`` those of the better line, made from ``at`` on in the match as it really lay (``unpacked``)."""
    rules = rules or table_game(setup.game)
    bounds = rules and rules.dearest.get(setup.decks[side])
    if bounds is None:
        return None
    try:
        match = Match("again", setup, rules)
        seat = match.seats[side]
        made = choices(match, log, seat)
    except (Stale, KeyError):  # it was played by other rules
        return None
    order = ranked(rules, seat, dict(zip(match.seats, setup.decks)), costs(rules, setup, seat, setup.decks[side], made, bounds.least), bounds.least)
    if not (did := said_of(order, bounds)):
        return None
    turn = order[0]
    dearest = max(turn.costs, key=lambda c: sum(c.whole) / len(c.whole))
    choice = dearest.choice
    before, to = match.seen[seat][choice.at].board, turn.to
    instead = played(rules, setup, log[:choice.began], seat, dearest.best)
    if instead is None:
        return None
    to = over_at(match.seen[seat], to, before)
    play_on(instead, seat, before)
    if not rules.seen_better(match.seen[seat][to].board, instead.seen[seat][-1].board):
        return None
    answered = rules.rounds or before.get("active") == "foe"  # one move in what both sides do
    if answered and not looks_better(match, instead, log, seat, to, dearest.seed):
        return None
    steps, says = instead.seen[seat][choice.at + 1:], f"{rules.turn_name(before)} {did}"
    lines = {YOURS: standing(match.seen[seat][choice.at + 1:to + 1]), BETTER: steps}
    return {"turn": turn.turn, "says": says, "yours": YOURS, "better": BETTER, "at": choice.at, "to": to, "stood": stood(before), "steps": packed(before, steps),
            "told": "\n".join([f"{says}. There you stood so:", rules.tell(before), *(f"{way}: {'; '.join(('They: ' if s.by == 'foe' else '') + s.label for s in line if s.by)}." for way, line in lines.items())])}


def played(rules: TableGame, setup: Setup, log: Sequence[str], seat: str, line: Line) -> Optional[Match]:
    """The match as it would stand had ``seat`` played ``line`` after ``log``, with everything as it really lay; None where something hidden stood in its way:
    the line was the better one all the same, and it would not look it."""
    match = Match.replay("instead", setup, list(log), rules)
    for move in line:
        if match.mover != seat:
            break
        try:
            if match.act(move.id, seat) is not None:
                return None
        except Stale:
            return None
    return match


def _whose(board: dict[str, Any]) -> tuple[Any, Any]:
    """Which turn it is, and in a game that says so, whose."""
    return board["turn"], board.get("active")


def over_at(steps: Sequence[Step], at: int, before: dict[str, Any]) -> int:
    """The step with which the turn of the board ``before`` was over, looked for from step ``at`` on."""
    return next((s.n for s in steps[at:] if _whose(s.board) != _whose(before)), len(steps) - 1)


def play_on(match: Match, seat: str, before: dict[str, Any]) -> None:
    """Our Regular goes on for both sides until the turn of the board ``before`` is over, or in a game of rounds the round, as it did in the whole matches that
    found the better way. A line stops at a card it turned up or where the other side may answer; what one cat was worth is seen when somebody has answered it."""
    bots = _regulars(match.rules, dict(zip(match.seats, match.setup.decks)), match.setup.seed)
    while match.ended is None and _whose(match.seen[seat][-1].board) == _whose(before):
        match.again(bots[match.mover].decide(match.game, match.rules.port.decision(match.game), match.rules.port).id)


def standing(steps: Sequence[Step]) -> list[Step]:
    """Without those that were taken back, and without the taking back."""
    gone = {n for s in steps if s.undoes is not None for n in range(s.undoes, s.n + 1)}
    return [s for s in steps if s.n not in gone]


def looks_better(match: Match, instead: Match, log: Sequence[str], seat: str, to: int, seed: int) -> bool:
    """Whether ``seat`` really stood better once the round was over the other way. Against the hand they really held the better move may come to nothing: then
    nobody would see why it was better."""
    rules, setup, was = match.rules, match.setup, Match("was", match.setup, match.rules)
    for entry in log:
        if len(was.seen[seat]) > to:
            break
        was.again(entry)
    decks = dict(zip(match.seats, setup.decks))
    won = lambda m: float(m.ended.winner == seat) if m.ended is not None else sum(to_the_end(rules, m.game, seat, (), decks, seed + n) for n in range(2 * WHOLE)) / (2 * WHOLE)
    return won(instead) > won(was)


def packed(board: dict[str, Any], steps: Sequence[Step]) -> list[dict[str, Any]]:
    """Steps that follow on ``board``, each with what it changed on the one before: a whole one takes twelve thousand letters."""
    return [{**asdict(step), "board": changes(was, step.board)} for was, step in zip([board, *(s.board for s in steps)], steps)]


def unpacked(told: dict[str, Any], steps: Sequence[Step]) -> Optional[dict[str, Any]]:
    """What ``look_back`` told, with whole boards, for a side that was shown ``steps``; None where they are no longer those it was told of."""
    if told["at"] >= len(steps) or stood(steps[told["at"]].board) != told["stood"]:
        return None
    board, out = steps[told["at"]].board, []
    for step in told["steps"]:
        board = changed(board, step["board"])
        out.append({**step, "board": board})
    return {**told, "steps": out}


def stood(board: dict[str, Any]) -> str:
    """A board in a few letters."""
    return hashlib.sha256(json.dumps(board, sort_keys=True).encode()).hexdigest()[:16]


def main() -> None:
    resource.setrlimit(resource.RLIMIT_CPU, (CPU_S, CPU_S))
    if sys.platform == "linux":  # elsewhere it is a promise nobody keeps, or refused
        resource.setrlimit(resource.RLIMIT_AS, (MEMORY, MEMORY))
    asked = json.load(sys.stdin)
    print(json.dumps(look_back(setup_in(asked), asked["log"], asked["side"]), separators=(",", ":")))


if __name__ == "__main__":
    main()
