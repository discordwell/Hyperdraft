"""Help with thinking for whoever sits here without our bots' eyes: the lines worth a look, and how often each wins.

A line is weighed by playing it on many times, on deals of what the seat cannot see, with a quick player on both sides
(``TableGame.play_out``), to the end or until the game's judge can say who stands better. Every line meets the same
deals, and the worse half drops out each round, so the time goes to the lines that are close. A game whose own search
tells how often each move wins (``TableGame.searched``) is asked for that instead. Nothing here knows more than the seat
does.
"""
from __future__ import annotations

import random
import time
from collections import Counter
from dataclasses import dataclass, replace
from math import sqrt
from typing import Any, Optional, Sequence

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action
from src.ai.core.seeds import seed_for
from src.table import telling
from src.table.game import TableGame
from src.table.guest import Seat
from src.table.match import Match

SHOWN = 4  # lines told
MOST_MOVES = 40  # of one turn
WORSE = 0.1  # a line whose chance is so much below the best one's is asked about before it is played
FEWEST = 6  # deals before a line may drop out
ALONE = 8  # deals for the only line there is: nothing waits on how good it is
TOLD = 3  # tries after which it is told how many of them a line won
SURE = 100  # deals after which a line may be called clearly ahead, in a game that says how many are ``enough``
SEARCHING, PLAYING = 0.3, 0.85  # the shares of the time after which the search and the playing out stop
WINNING, AGAIN = 0.15, 0.2  # of the first share, what goes to a win for sure; of the second, what goes to the best lines once more

Line = tuple[Action, ...]


@dataclass
class Weighed:
    """A line and how it fared: ``tries`` of it, ``won`` of them (a guess at the chance counts as that much of one), ``squares`` the sum of
    their squares. ``sure``: it wins this turn, whatever is hidden and whatever they answer."""

    line: Line
    tries: int = 0
    won: float = 0.0
    squares: float = 0.0
    sure: bool = False
    ahead: float = 0.0  # as many more tries, all won, it is taken to have had (``TableGame.trust``)
    looked: int = 0  # deals in which it was asked whether the other side has a win after it that playing on misses
    struck: int = 0  # and has one
    unsure: Optional[float] = None  # by so much its distance from the best line may be off, going by the deals both met

    def add(self, result: float) -> None:
        self.tries, self.won, self.squares = self.tries + 1, self.won + result, self.squares + result * result

    @property
    def mean(self) -> float:
        if self.sure or not self.tries:
            return float(self.sure)
        return (self.won + self.ahead) / (self.tries + self.ahead) * (1 - self.struck / max(1, self.looked))

    @property
    def margin(self) -> float:
        """Half the width of the range the chance most likely lies in: small where every deal says about the same."""
        if self.sure:
            return 0.0
        n, won = self.tries + 4, self.won + 2  # as if it had also won two and lost two
        return 2 * sqrt(max(0.0, self.squares + 2 - won * won / n)) / n


class _Clock:
    """Tells whether the next play-out still ends in time, going by the longest one so far."""

    def __init__(self, until: float):
        self.until, self.longest, self.began = until, 0.0, 0.0

    def starts(self) -> bool:
        self.began = time.monotonic()
        return not self.until or self.began + self.longest <= self.until

    def ended(self) -> None:
        self.longest = max(self.longest, time.monotonic() - self.began)


def weigh(rules: TableGame, game: Any, seat: str, lines: Sequence[Line], seed: int, *, until: float = 0.0, tries: int = 0,
          keep: Sequence[Line] = (), first: Optional[Line] = None) -> list[Weighed]:
    """The lines, best first, each with how it fared, by ``until`` (time.monotonic) or after about ``tries`` plays in all; by
    ``until`` it stops early after ``rules.enough`` of them, or once one line is clearly ahead of the next.
    Those in ``keep`` never drop out, and ``first`` starts ``rules.trust`` won tries ahead. ``until`` holds whatever a play-out
    costs: where one is slow only the first lines are tried, and with no time even for that they come back as they came, as
    they do from a game that cannot play itself out."""
    fared, alive = [Weighed(line, ahead=rules.trust(game, seat) if line == first else 0.0) for line in lines], list(range(len(lines)))
    results: list[list[float]] = [[] for _ in lines]
    clock, deals = _Clock(until), 0

    def played_on(i: int) -> Optional[float]:
        """What line ``i`` came to in this deal; None when there is no time for it, or the game cannot say."""
        if not clock.starts():
            return None
        result = rules.try_line(game, seat, fared[i].line, seed + deals)
        clock.ended()
        return result

    def dealt() -> bool:
        """Every line still in it, once more, in the same deal; False when they could not all be."""
        got = []
        for i in alive:
            if (result := played_on(i)) is None:
                return False
            got.append(result)
        for i, result in zip(alive, got):
            fared[i].add(result)
            results[i].append(result)
        return True

    def clear() -> bool:
        """Whether more deals would only say again which line is best."""
        first, *rest = sorted((fared[i] for i in alive), key=lambda w: -w.mean)
        return not rest or first.mean - first.margin > max(w.mean + w.margin for w in rest)

    settled = False
    going = bool(lines) and (bool(tries) or played_on(0) is not None)
    if going and not tries:
        room = int((until - time.monotonic()) / max(clock.longest, 1e-6)) // FEWEST
        alive = [i for i in alive if i < max(2, room) or fared[i].line in keep]
    rounds, began = max(1, (len(alive) - 1).bit_length()), time.monotonic()
    for round_ in range(1, rounds + 1):
        ends = began + (until - began) * round_ / rounds
        wanted = tries or rules.enough
        most = max(1 if tries else FEWEST, wanted // rounds // max(1, len(alive)))
        n = 0
        while going and (n < most if tries else n < FEWEST or time.monotonic() < ends and (not wanted or n < most)):
            going = dealt()
            deals, n = deals + 1, n + 1
            if rules.enough and not tries and deals % SURE == 0 and clear():
                settled = True
                break
        alive.sort(key=lambda i: -fared[i].mean)
        if not going or settled:
            break
        if round_ < rounds:
            half = alive[:(len(alive) + 1) // 2]
            alive = half + [i for i in alive if i not in half and fared[i].line in keep]
    top = results[alive[0]] if alive else []
    for w, got in zip(fared, results):
        if n := len(got):
            apart = [a - b for a, b in zip(top, got)]
            w.unsure = 2 * sqrt(sum((d - sum(apart) / n) ** 2 for d in apart) + 0.1) / n
            if n < len(top):    # one that dropped out met the first deals only: it is as far from the best line as it was in those
                w.won = n * min(1.0, max(0.0, sum(top) / len(top) - sum(apart) / n))
    return [fared[i] for i in alive] + sorted((f for i, f in enumerate(fared) if i not in alive), key=lambda f: (-f.tries, -f.mean))


def look_twice(rules: TableGame, game: Any, seat: str, fared: list[Weighed], seed: int, *, own: Sequence[Line] = (), until: float = 0.0,
               deals: int = 24) -> list[Weighed]:
    """The first lines and ``own`` once more, best first: in how many ``deals`` the other side has a win after them that playing on missed."""
    first, clock = [w for i, w in enumerate(fared) if i < SHOWN or w.line in own], _Clock(until)
    if not all(w.tries for w in first):
        return fared
    for n in range(deals):
        got = []
        for w in first:
            if not clock.starts():
                break
            got.append(rules.refuted(game, seat, w.line, seed + n))
            clock.ended()
        if len(got) < len(first):
            break
        for w, struck in zip(first, got):
            w.looked, w.struck = w.looked + (struck is not None), w.struck + bool(struck)
    return sorted(first, key=lambda w: -w.mean) + [w for w in fared if w not in first]


def best(rules: TableGame, game: Any, seat: str, deck: str, seconds: float, seed: int, own: Sequence[Line] = ()) -> list[Weighed]:
    """The lines worth a look for ``seat``, best first, ``own`` among them, in most of ``seconds``."""
    began = time.monotonic()
    until = began + seconds * PLAYING
    if won := rules.sure(game, seat, seconds * WINNING, seed):
        return [Weighed(won, sure=True), *weigh(rules, game, seat, [line for line in own if line != won], seed, until=until, keep=own)]
    if searched := rules.searched(game, seat, until, seed):
        by = {move.id: Weighed((move,), tries, won, squares) for move, tries, won, squares in searched}
        asked = [replace(by[line[0].id], line=tuple(line)) for line in own if line and line[0].id in by]
        ours = [w for w in by.values() if w.line not in [a.line for a in asked]]
        return sorted(asked + ours, key=lambda w: -w.tries)  # a search looks most at what it likes best
    left = began + seconds * SEARCHING - time.monotonic()
    found = rules.lines(game, seat, deck, left, seed)
    lines = list(own) + [line for line in found if line not in own]
    if not lines:
        return []
    first = tuple(found[0]) if found else None
    if not rules.at_risk(game, seat):
        return weigh(rules, game, seat, lines, seed, until=until, tries=ALONE if len(lines) == 1 else 0, keep=own, first=first)
    fared = weigh(rules, game, seat, lines, seed, until=until - seconds * AGAIN, keep=own, first=first)
    return look_twice(rules, game, seat, fared, seed, own=own, until=until)


def _done(line: Line) -> frozenset:
    """What a line does, whatever the order and wherever a thing is put."""
    return frozenset(Counter((m.kind, m.source, m.targets) for m in line).items())


def known(chair: Seat, line: Line) -> Optional[Weighed]:
    """How ``line`` fared where the match stands, if it was weighed there: by itself, or as the start of one that was."""
    at, fared = chair.weighed
    if at != len(chair.match.log):
        return None
    ids = [m.id for m in line]
    return next((w for w in fared if (w.tries or w.sure) and (_done(w.line) == _done(line) or all(m.id == i for m, i in zip(w.line, ids)))), None)


def doubt(chair: Seat, line: Line) -> Optional[str]:
    """What to tell a seat that is about to play a weighed ``line`` much worse than the best; None when it is good enough."""
    ours, (_, fared) = known(chair, line), chair.weighed
    if ours is None or fared[0].mean - ours.mean < max(WORSE, fared[0].margin if fared[0].sure or ours.unsure is None else ours.unsure):
        return None  # or a few deals say nothing yet
    rate = lambda w: "this turn for sure" if w.sure else f"{100 * w.mean:.0f}% (+-{max(1.0, 100 * w.margin):.0f})"
    return (f"Nothing is played yet. In the deals we played on, your line wins {rate(ours)} and the best one {rate(fared[0])}: "
            f"{'; '.join(chair.match.rules.line(fared[0].line))}\n   as moves: {', '.join(telling.short(m.id) for m in fared[0].line)}\n"
            "`play` that one, or send your own again and it is played.")


def told_apart(fared: Sequence[Weighed], own: Sequence[Line], most: int) -> list[Weighed]:
    """The best ``most`` that differ in what is done, not only in where a thing is put; all of ``own``."""
    met, out = set(), []
    for w in fared:
        done = _done(w.line)
        if w.line in own or done not in met and len(out) < most:
            out.append(w)
        met.add(done)
    return out


def think(chair: Seat, seconds: float, own: Sequence[Line] = ()) -> str:
    """The best lines for the turn, ``own`` (lines the seat asked about) among them, in words, in about ``seconds``."""
    match, seat = chair.match, chair.seat
    rules, start = match.rules, time.monotonic()
    foe = next(s for s in match.seats if s != seat)
    seed = seed_for(match.setup.seed, f"think:{len(match.log)}", 0)
    at, fared = len(match.log), best(rules, match.game, seat, chair.deck, seconds, seed, own)
    chair.weighed = at, fared
    before, said = match.board(seat=seat), []
    for w in told_apart(fared, own, SHOWN):
        if said and w.line not in own and time.monotonic() > start + seconds:
            continue
        own_part = w.line[:-1] if len(w.line) > 1 and w.line[-1].kind in telling.ENDS else w.line
        shown = match.ahead([m.id for m in own_part], seat)  # what it leaves, before their turn begins
        if not shown["played"]:
            continue
        n = len(said) + 1
        rate = (" WINS THIS TURN whatever they hold or answer:" if w.sure else
                f" WINS {100 * w.mean:.0f}% of {w.tries} (+-{max(1.0, 100 * w.margin):.0f})" if w.tries >= TOLD else "")
        told = [f"{n}.{rate}{' YOUR LINE' if w.line in own else ''} {'; '.join(rules.line(w.line))}",
                f"   as moves: {', '.join(telling.short(m.id) for m in w.line)}"]
        if w.struck:
            told.append(f"   They then win at once in at least {w.struck} of {w.looked} deals of what you cannot see.")
        told += [f"   - {c}" for c in rules.changes(before, shown["board"])[:14 if n == 1 else 6]]
        if n == 1 and rules.replies and not w.sure and not chair.drafted and (answer := _answers(match, seat, foe, w.line, chair.other_deck, start + seconds, seed)):
            told.append("   " + answer)  # a drafted deck is its owner's secret, and the guesses would name its cards
        said.append("\n".join(told))
    if not said:
        return ("Our search has nothing to say here.\n" + chair.hidden()).strip()
    return "\n".join(["Lines weighed for you, best first:" if fared[0].tries or fared[0].sure else
                      "What our search would play, best first (it guesses their hand and looks one turn ahead):", *said, *filter(None, (rules.odds(match.game, seat), chair.hidden()))]).strip()


def play_on(match: Match, game: Any, seat: str, bot: Any, until: float) -> list[str]:
    """``bot`` plays ``seat``'s moves in ``game``, a deal, until the move is somebody else's; what is told of them."""
    port, made = match.rules.port, []
    while len(made) < MOST_MOVES and time.monotonic() < until:
        d = port.decision(game)
        if d is None or d.seat != seat or port.outcome(game) is not None:
            break
        move = bot.decide(game, d, port)
        said = "" if move.kind in telling.ENDS else match.rules.guessed(game, move)
        if not port.apply(game, move).ok:
            break
        made.append(said)
    return made


def _answers(match: Match, seat: str, foe: str, moves: tuple[Action, ...], deck: str, until: float, seed: int) -> str:
    """What the other side does after the line, over a few deals of its hand, and whether it can win at once."""
    port, seen, lost, dealt = match.rules.port, Counter(), 0, 0
    for n in range(match.rules.replies):
        if time.monotonic() > until and dealt:
            break
        world, bot = fork_for_seat(match.game, seat, port, random.Random(seed + n)), match.rules.bot(foe, deck, "regular", seed + n)
        try:
            for move in moves:
                if match.rules.lets:  # it may answer in the middle of the line
                    play_on(match, world, foe, bot, until)
                d = port.decision(world)
                here = next((a for a in port.legal(world, d) if a.id == move.id), None) if d and d.seat == seat else None
                if here is None or not port.apply(world, here).ok:
                    break
            d = port.decision(world)
            if port.outcome(world) is not None or d is None or d.seat != foe:
                continue
            made = play_on(match, world, foe, bot, until)
        except Exception:  # a bot's fault in a guess is no news for the seat
            continue
        dealt += 1
        over = port.outcome(world)
        lost += over is not None and over.winner == foe
        seen.update({said for said in made if said})
    if not dealt:
        return ""
    usual = ", ".join(f"{label} ({n} of {dealt})" for label, n in seen.most_common(5))
    return (f"They could WIN on their next turn in {lost} of {dealt} guesses at their hand. " if lost else "") + (
        f"Their likely answers: {usual}" if usual else "They would do little.")
