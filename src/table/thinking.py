"""Help with thinking for whoever sits here without our bots' eyes: the lines worth a look, and how often each wins.

A line is weighed by playing it on to the end many times, on deals of what the seat cannot see, with a quick player on
both sides (``TableGame.play_out``). Every line meets the same deals, and the worse half drops out each round, so the
time goes to the lines that are close. Nothing here knows more than the seat does.
"""
from __future__ import annotations

import random
import time
from collections import Counter
from dataclasses import dataclass, field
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
REPLIES = 3  # deals in which the other side's answer is looked at
MOST_MOVES = 40  # of one turn
FEWEST = 6  # deals before a line may drop out
SEARCHING, PLAYING = 0.3, 0.85  # the shares of the time after which the search and the playing out stop

Line = tuple[Action, ...]


@dataclass
class Weighed:
    line: Line
    won: list[float] = field(default_factory=list)

    @property
    def mean(self) -> float:
        return sum(self.won) / len(self.won) if self.won else 0.0

    @property
    def margin(self) -> float:
        """Half the width of the range the chance most likely lies in."""
        n = len(self.won)
        p = (sum(self.won) + 2) / (n + 4)
        return 2 * sqrt(p * (1 - p) / (n + 4))


def played(rules: TableGame, game: Any, seat: str, line: Sequence[Action]) -> bool:
    """Make ``line`` in ``game``; whether the turn ran as the line has it. It stops where the deal has no such move."""
    for move in line:
        d = rules.port.decision(game)
        port = rules.port if d and any(a.id == move.id for a in rules.port.legal(game, d)) else rules.hand
        here = None
        if d is not None and d.seat == seat and rules.port.outcome(game) is None:
            here = next((a for a in port.legal(game, port.decision(game)) if a.id == move.id and not a.disabled_reason), None)
        if here is None or not port.apply(game, here).ok:
            return False
    return True


def weigh(rules: TableGame, game: Any, seat: str, lines: Sequence[Line], seed: int, *, until: float = 0.0, tries: int = 0,
          keep: Sequence[Line] = ()) -> list[Weighed]:
    """The lines, best first, each with how it fared, within ``until`` (time.monotonic) or about ``tries`` plays in all.
    Those in ``keep`` never drop out. A game that cannot play itself out gives the lines back as they came."""
    fared, alive = [Weighed(line) for line in lines], list(range(len(lines)))
    rounds, began, deals = max(1, (len(lines) - 1).bit_length()), time.monotonic(), 0
    for round_ in range(1, rounds + 1):
        ends = began + (until - began) * round_ / rounds
        fewest = max(1, tries // rounds // len(alive)) if tries else FEWEST
        n = 0
        while n < fewest or not tries and time.monotonic() < ends:
            for i in alive:
                world = fork_for_seat(game, seat, rules.port, random.Random(seed + deals))
                played(rules, world, seat, fared[i].line)
                result = rules.play_out(world, seat, seed + deals)
                if result is None:
                    return fared
                fared[i].won.append(result)
            deals, n = deals + 1, n + 1
        alive.sort(key=lambda i: -fared[i].mean)
        if round_ < rounds:
            half = alive[:(len(alive) + 1) // 2]
            alive = half + [i for i in alive if i not in half and fared[i].line in keep]
    return [fared[i] for i in alive] + sorted((f for i, f in enumerate(fared) if i not in alive), key=lambda f: (-len(f.won), -f.mean))


def told_apart(fared: Sequence[Weighed], own: Sequence[Line], most: int) -> list[Weighed]:
    """The best ``most`` that differ in what is done, not only in where a thing is put; all of ``own``."""
    met, out = set(), []
    for w in fared:
        done = frozenset(Counter((m.kind, m.source, m.targets) for m in w.line).items())
        if w.line in own or done not in met and len(out) < most:
            out.append(w)
        met.add(done)
    return out


def think(chair: Seat, seconds: float, own: Sequence[Line] = ()) -> str:
    """The best lines for the turn, ``own`` (lines the seat asked about) among them, in words."""
    match, seat = chair.match, chair.seat
    rules, start = match.rules, time.monotonic()
    foe = next(s for s in match.seats if s != seat)
    seed = seed_for(match.setup.seed, f"think:{len(match.log)}", 0)
    lines = list(own) + [line for line in rules.lines(match.game, seat, chair.deck, seconds * SEARCHING, seed) if line not in own]
    fared = weigh(rules, match.game, seat, lines, seed, until=start + seconds * PLAYING, keep=own) if lines else []
    before, said = match.board(seat=seat), []
    for w in told_apart(fared, own, SHOWN):
        shown = match.ahead([m.id for m in w.line], seat)
        if not shown["played"]:
            continue
        n = len(said) + 1
        rate = f" WINS {100 * w.mean:.0f}% of {len(w.won)} (+-{100 * w.margin:.0f})" if w.won else ""
        told = [f"{n}.{rate}{' YOUR LINE' if w.line in own else ''} {'; '.join(m.label for m in w.line)}",
                f"   as moves: {', '.join(telling.short(m.id) for m in w.line)}"]
        told += [f"   - {c}" for c in telling.changes(before, shown["board"])[:14 if n == 1 else 6]]
        if n == 1 and (answer := _answers(match, seat, foe, w.line, chair.other_deck, start + seconds, seed)):
            told.append("   " + answer)
        said.append("\n".join(told))
    if not said:
        return ("Our search has nothing to say here.\n" + chair.hidden()).strip()
    how = ("Each was played on to the end many times against hands they may hold, by a quick player on both sides; a gap smaller "
           "than the +- is no gap." if fared[0].won else "Our search sees what you see, guesses the rest, and looks one turn ahead.")
    return "\n".join([f"The lines worth a look, best first. {how} It does not know your plan: name lines of your own in `lines` "
                      "to have them weighed beside these.", *said, chair.hidden()]).strip()


def play_on(match: Match, game: Any, seat: str, bot: Any, until: float) -> list[Action]:
    """``bot`` plays ``seat``'s moves in ``game`` until the move is somebody else's; the moves it made."""
    port, made = match.rules.port, []
    while len(made) < MOST_MOVES and time.monotonic() < until:
        d = port.decision(game)
        if d is None or d.seat != seat or port.outcome(game) is not None:
            break
        move = bot.decide(game, d, port)
        if not port.apply(game, move).ok:
            break
        made.append(move)
    return made


def _answers(match: Match, seat: str, foe: str, moves: tuple[Action, ...], deck: str, until: float, seed: int) -> str:
    """What the other side does after the line, over a few deals of its hand, and whether it can win at once."""
    port, seen, lost, dealt = match.rules.port, Counter(), 0, 0
    for n in range(REPLIES):
        if time.monotonic() > until and dealt:
            break
        world = fork_for_seat(match.game, seat, port, random.Random(seed + n))
        for move in moves:
            d = port.decision(world)
            here = next((a for a in port.legal(world, d) if a.id == move.id), None) if d and d.seat == seat else None
            if here is None or not port.apply(world, here).ok:
                break
        d = port.decision(world)
        if port.outcome(world) is not None or d is None or d.seat != foe:
            continue
        try:
            made = play_on(match, world, foe, match.rules.bot(foe, deck, "regular", seed + n), until + 2.0)
        except Exception:  # a bot's fault in a guess is no news for the seat
            continue
        dealt += 1
        over = port.outcome(world)
        lost += over is not None and over.winner == foe
        seen.update({m.label for m in made if m.kind != "end_turn"})
    if not dealt:
        return ""
    usual = ", ".join(f"{label} ({n} of {dealt})" for label, n in seen.most_common(5))
    return (f"They could WIN on their next turn in {lost} of {dealt} guesses at their hand. " if lost else "") + (
        f"Their likely answers: {usual}" if usual else "They would do little.")
