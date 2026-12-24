"""How a Depths bot judges a position and finds its turn.

It works on copies of the ``Sea`` in which everything it cannot see has been dealt again (``redeal``), so it knows no
more than a person in its seat. A turn is found in three passes: a beam over its own moves, where each shot is answered
as well as the other side can; then, for the best few ends of the turn, the other side's best shots back; and the best
few of those are played on, for some turns of both sides, in many deals (``carry_on``), the worse half dropping out
each round. What a position is worth is learned (``judge.py``).

Three things are looked for by themselves, since the beam may not reach them (``win.py``): a win this turn that nothing can stop,
before anything else; at the end whether the best line leaves the other side such a win in what is in sight; and, before a shot is
answered, whether the rest of that turn is one.
"""
from __future__ import annotations

import random
from typing import Any, Callable, NamedTuple, Optional

from src.ai.depths.judge import JUDGE, chance
from src.ai.depths.win import BLANK, END, Win, different, doomed, is_now, may_be, place, shapes_of
from src.engine.depths_core import Boat, Card, Held, Move, Sea, do, moves, to_move

WIN = 100.0
FUSS = 0.008  # what each move of a line must be good for: no boat goes up and down for nothing
TIRED = 0.001  # the same once the line is played on, in chance to win
LONGEST = 14  # moves of a turn that begins as it comes
DEALS = 24  # in which the answers to a shot are looked into for a win that the shooter then has this turn
EAGER = 0.02  # what a move must be good for in the quick player's eyes


class Effort(NamedTuple):
    """How hard a bot looks."""

    beam: int       # lines kept at each step of its turn
    ends: int       # ends of the turn that are played on into the other side's
    worlds: int     # deals of what it cannot see
    steps: int      # moves in a turn
    lines: int = 0  # the best of them that are then played on (0: the best is taken as it is) ...
    tries: int = 0  # ... so many times in all
    ahead: int = 3  # ... for so many turns of either side, and judged there
    rolls: int = 0  # turns looked at beside those of the beam, which begin with a few shots as they come
    wins: int = 0   # positions looked into for a win this turn that nothing can stop, before all else
    sight: int = 0  # the same to see whether a line leaves the other side such a win next turn
    finish: int = 0  # the same to see whether an answer to a shot leaves the shooter such a win in the rest of its turn
    bared: float = 0.0  # what a line must be good for that brings the Flagship up into sight for next to nothing: in chance to win, and four
                        # times that in the logarithm of its odds


def value(sea: Sea, me: int) -> float:
    """What the position is worth to side ``me`` if the turn ended here: the logarithm of its odds to win. The judge has
    learned from positions at the start of a turn, so that is what it is asked about: what is left over now can only be
    used a turn later."""
    if sea.winner is None:
        sea = sea.copy()
        do(sea, END)
        if sea.winner is None:
            return JUDGE.value(sea, me)
    return WIN if sea.winner == me else -WIN


# ------------------------------------------------------------------ looking
def weighed(sea: Sea) -> list[Move]:
    """What a turn may go on with: one move of each kind, and none that takes the Flagship up once its torpedo is spent. It cannot guard
    then nor fire, higher up it is only seen the sooner, and before its next shot it can still rise."""
    flag = sea.flagship(sea.active)
    return different(sea, [m for m in moves(sea) if flag.loaded or m.kind != "rise" or m.source != flag.id])


def answered(sea: Sea) -> Sea:
    """The position once the other side has answered the shot under way as well as it can see to."""
    while sea.shot is not None and sea.winner is None:
        who, best = 1 - sea.active, None
        for move in different(sea, moves(sea)):
            after = sea.copy()
            do(after, move)
            if after.shot is not None:  # it looked, and may guard now
                after = answered(after)
            worth = value(after, who)
            if best is None or worth > best[0]:
                best = (worth, after)
        sea = best[1]
    return sea


def shots_back(sea: Sea, limit: int = 6) -> Sea:
    """The side to move fires, one shot after another, while a shot (with the look it needs) improves its position."""
    foe = sea.active
    now = value(sea, foe)
    for _ in range(limit):
        if sea.winner is not None or sea.active != foe:
            break
        best = None
        for move in different(sea, moves(sea)):
            if move.kind == "fire":
                after = sea.copy()
                do(after, move)
                tried = [answered(after)]
            elif move.kind == "look":
                looked = sea.copy()
                do(looked, move)
                target = looked.boats.get(move.targets[0])
                if target is None:
                    continue
                tried = []
                for shot in different(looked, [m for m in moves(looked) if m.kind == "fire" and m.targets == (target.id,)]):
                    after = looked.copy()
                    do(after, shot)
                    tried.append(answered(after))
            else:
                continue
            for after in tried:
                worth = value(after, foe)
                if worth > now + 0.03 and (best is None or worth > best[0]):
                    best = (worth, after)
        if best is None:
            break
        now, sea = best
    return sea


def _assigned(shapes: list[Boat], pool: list[Card]) -> Optional[list[Card]]:
    """A card of the ``pool`` for each shape, taken out of it: the first that leaves one for all the others."""
    if not shapes:
        return []
    tried = set()
    for i, card in enumerate(pool):
        if card.name in tried or not may_be(card, shapes[0]):
            continue
        tried.add(card.name)
        left = pool[:i] + pool[i + 1:]
        rest = _assigned(shapes[1:], left)
        if rest is not None:
            pool[:] = left
            return [card] + rest
    return None


def redeal(sea: Sea, seat: int, rng: random.Random) -> None:
    """Deal everything ``seat`` cannot see again, in place: the enemy's hand, library and unknown boats (each gets a
    card that it may be), and the order of its own library. Nothing of the true cards stays where it was but by chance."""
    theirs = sea.sides[1 - seat]
    shapes = shapes_of(sea, 1 - seat)
    pool = [h.card for h in theirs.library] + [h.card for h in theirs.hand] + [b.card for b in shapes]
    pool.sort(key=lambda c: c.name)
    rng.shuffle(pool)
    dealt = _assigned(shapes, pool)
    if dealt is None:  # what lies there fits, so this is a mistake in ``may_be``: even then it is not told
        dealt = [pool.pop() for _ in shapes]
    for shape, card in zip(shapes, dealt):
        is_now(shape, card, sea.turn)
    theirs.library = [Held(h.id, card) for h, card in zip(theirs.library, pool)]
    theirs.hand = [Held(h.id, card) for h, card in zip(theirs.hand, pool[len(theirs.library):])]
    mine = sea.sides[seat]
    cards = sorted([h.card for h in mine.library], key=lambda c: c.name)
    rng.shuffle(cards)
    mine.library = [Held(h.id, card) for h, card in zip(mine.library, cards)]
    sea._gather_auras()


class Thinker:
    """The search of one seat. ``late`` is true once its time is up."""

    def __init__(self, seat: int, effort: Effort, rng: random.Random):
        self.seat, self.effort, self.rng = seat, effort, rng
        self.win: Optional[Win] = None  # what is known of a sure win in this turn

    def world(self, sea: Sea) -> Sea:
        world = sea.copy()
        self.deal(world)
        return world

    def deal(self, sea: Sea) -> None:
        redeal(sea, self.seat, self.rng)

    def sure(self, sea: Sea, late: Callable[[], bool] = lambda: False) -> Optional[Move]:
        """The next move of a line that wins this turn whatever is hidden and whatever the other side answers, if it finds one."""
        if self.win is not None and self.win.turn == sea.turn:
            move = self.win.move(sea)
            if move is not None:
                return move
        self.win = Win(sea)
        if not self.win.found(sea, self.effort.wins, late):
            return None
        short = Win(sea, short=True)
        if short.found(sea, self.effort.wins // 2, late):
            self.win = short
        return self.win.move(sea)

    def turn(self, sea: Sea, late: Callable[[], bool] = lambda: False, last: Optional[Callable[[], bool]] = None) -> list[Move]:
        """The moves of the turn from here, the last of them ``end`` unless it wins."""
        return self.lines(sea, 1, late, last)[0]

    def lines(self, sea: Sea, n: int, late: Callable[[], bool] = lambda: False,
              last: Optional[Callable[[], bool]] = None) -> list[list[Move]]:
        """The best ``n`` ways to go on, best first: a turn of its own, or one answer to a shot. After ``late`` it only looks
        whether the best of them leaves its Flagship to what is in sight, until ``last``."""
        if sea.shot is not None:
            return [[move] for move in self.answers(sea, late)[:n]]
        root = self.world(sea)
        kept = sorted(self._beam(root, late), key=lambda e: -e[0])
        if late():
            kept.insert(0, self._finished(kept[0]))
        ends = kept[:self.effort.ends]
        if n == 1 and ends[0][2].winner == self.seat:  # in this deal: who asks for more lines weighs it against them
            return [ends[0][1]]
        others = [self.world(sea) for _ in range(self.effort.worlds - 1)]
        judged, met, at = [], set(), root
        for nth in range(len(ends) + self.effort.rolls):
            if judged and late():
                break
            if nth < len(ends):
                line, after = ends[nth][1], ends[nth][2]
            else:
                if (nth - len(ends)) % 4 == 0:
                    at = self.world(sea)
                line, after = self._rolled(at)
            if tuple(line) in met:
                continue
            met.add(tuple(line))
            worths = [self._played_on(after.copy())]
            worths += [self._played_on(self._replayed(world, line)) for world in others]
            judged.append((sum(worths) / len(worths) - FUSS * len(line) - 4 * self._bared(root if nth < len(ends) else at, line, after), line))
        judged.sort(key=lambda j: -j[0])
        found = [line for _, line in judged]
        if self.effort.lines > 1 and len(found) > 1:
            found = self._tried(sea, found[:self.effort.lines], late) + found[self.effort.lines:]
        if self.effort.sight:
            safe = self._safe(root, found + [line for _, line, _ in kept[self.effort.ends:]], last or late)
            found = safe + [line for line in found if line not in safe]
        return [line + [END] for line in found[:n]]

    def _safe(self, root: Sea, lines: list[list[Move]], late: Callable[[], bool]) -> list[list[Move]]:
        """The first of these lines after which the other side has no sure win in what the seat sees of it, or none."""
        for i, line in enumerate(lines):
            if i and late():
                break
            after = self._replayed(root, line)
            if after.winner is None and not doomed(after, self.effort.sight, late):
                return [line]
        return []

    def _tried(self, sea: Sea, found: list[list[Move]], late: Callable[[], bool]) -> list[list[Move]]:
        """These lines, best first by how they go on: every line meets the same deals, and the worse half drops out."""
        alive, sums, deals = list(range(len(found))), [0.0] * len(found), 0
        rounds = (len(found) - 1).bit_length()
        out: list[int] = []
        for _ in range(rounds):
            for _ in range(max(1, self.effort.tries // rounds // len(alive))):
                if late():
                    break
                world = self.world(sea)
                for i in alive:
                    after = self._replayed(world, found[i])
                    bared = self._bared(world, found[i], after)
                    if after.winner is None and sea.shot is None:
                        do(after, END)
                    sums[i] += carry_on(after, self.seat, self.effort.ahead) * (1 - TIRED * len(found[i])) - bared
                deals += 1
            alive.sort(key=lambda i: -sums[i])
            half = (len(alive) + 1) // 2
            alive, out = alive[:half], alive[half:] + out
        return [found[i] for i in alive + out]

    def _outlived(self, sea: Sea, listed: list[Move], late: Callable[[], bool]) -> list[Move]:
        """Those of the answers to the shot under way that its Flagship outlives best: after how many of the same deals is the rest of this
        very turn a sure win for the shooter? To play on does not show it: the quick player fires as it comes, and a person counts what is
        left of the Flagship. On 2026-12-24 Hard let a 4 and a 1 through at 8 hull, with two boats beside it that could have taken them."""
        lost, whole, over = [0] * len(listed), 0, [False]

        def out() -> bool:  # asked only while a win is looked for: a Flagship that is out of reach costs next to nothing
            over[0] = over[0] or late()
            return over[0]

        while whole < DEALS:
            world = self.world(sea)
            fell = [self._lost(world, move, out) for move in listed]
            if over[0]:  # the answers looked into last would seem the safer ones
                break
            whole, lost = whole + 1, [k + int(gone) for k, gone in zip(lost, fell)]
            behind = [k - min(lost) for k in lost]
            clear = max(lost) == 0 or max(behind) >= DEALS // 6 and not any([1 < k < DEALS // 6 for k in behind])
            if whole >= DEALS // 3 and clear:
                break
        return [move for move, k in zip(listed, lost) if k <= min(lost) + whole // 16]

    def _lost(self, sea: Sea, answer: Move, late: Callable[[], bool]) -> bool:
        after = sea.copy()
        do(after, answer)
        if after.winner is not None:
            return after.winner != self.seat
        if after.shot is not None:  # it looked, and may guard now
            return all([self._lost(after, move, late) for move in moves(after)])
        theirs = after.sides[after.active]
        theirs.library = [Held(held.id, BLANK) for held in theirs.library]
        return Win(after, True).found(after, self.effort.finish, late)

    def _played_on(self, sea: Sea) -> float:
        """What the position is worth after the other side's shots back. Lost is lost, but the better position before them is
        still the better one: they may not see it."""
        before = value(sea, self.seat)
        if sea.winner is None:
            do(sea, END)
            sea = shots_back(sea)
        after = value(sea, self.seat)
        return after if after > -WIN else 0.1 * before - WIN

    def _bared(self, before: Sea, line: list[Move], after: Sea) -> float:
        """What a line has against it that brings the Flagship up into sight, where no dive can hide it any more this turn, for a shot that did
        no more than 1 and sank nothing that was paid for. A few tries cannot tell such a shot from none, and there it lies to be shot at.
        Up for 2 it goes as it always has: a Hard that was kept from that won 82 matches of 192 against one that was not (2026-12-24)."""
        was, flag = before.flagship(self.seat), after.flagship(self.seat)
        if not self.effort.bared or after.winner is not None or not flag.moved or not after.seen(flag) or flag.depth >= was.depth and before.seen(was):
            return 0.0
        hit = next((before.boats.get(m.targets[0]) for m in line if m.kind == "fire" and m.source == flag.id), None)
        little = hit is None or min(after.reach(flag, hit.depth), hit.left) <= 1 and (hit.id in after.boats or not hit.card.torpedoes)
        return self.effort.bared if little else 0.0

    def _replayed(self, world: Sea, line: list[Move]) -> Sea:
        sea = world.copy()
        for move in line:
            if sea.winner is not None or move not in moves(sea):
                break
            do(sea, move)
            sea = answered(sea)
        return sea

    def _beam(self, root: Sea, late: Callable[[], bool]) -> list[tuple[float, list[Move], Sea]]:
        """Every place the turn could stop at that the beam kept: (value, line, position)."""
        me = self.seat
        kept = front = [(value(root, me), [], root)]
        met = {place(root)}
        for _ in range(self.effort.steps):
            grown = []
            for _, line, sea in front:
                if late():
                    break
                for move in weighed(sea):
                    if move.kind == "end":
                        continue
                    after = sea.copy()
                    do(after, move)
                    after = answered(after)
                    key = place(after)
                    if key not in met:
                        met.add(key)
                        grown.append((value(after, me) - FUSS * (len(line) + 1) - 4 * self._bared(root, line + [move], after), line + [move], after))
            if not grown:
                break
            grown.sort(key=lambda g: -g[0])
            kept = kept + grown[:self.effort.beam]
            front = [g for g in grown[:self.effort.beam] if g[2].winner is None]
        return kept

    def _finished(self, cut: tuple[float, list[Move], Sea]) -> tuple[float, list[Move], Sea]:
        """The best line of a beam that ran out of time, gone on with as the quick player would: no turn ends because the clock did."""
        _, line, at = cut
        while at.winner is None and len(line) < LONGEST and (move := quick_move(at)).kind != "end":
            at = at.copy()
            do(at, move)
            at, line = answered(at), line + [move]
        return value(at, self.seat) - FUSS * len(line), line, at

    def _rolled(self, root: Sea) -> tuple[list[Move], Sea]:
        """A turn that begins with a few shots, or moves, as they come and goes on like the quick player's. A volley is a poorer place
        at each of its shots until the card is played that loads the boats again: no beam keeps it to its end."""
        at, line, first = root.copy(), [], self.rng.randint(1, 5)
        while at.winner is None and len(line) < LONGEST:
            listed = [m for m in weighed(at) if m.kind != "end"]
            if listed and len(line) < first and self.rng.random() < 0.8:
                move = self.rng.choice([m for m in listed if m.kind == "fire"] or listed)
            else:
                move = quick_move(at)
            if move.kind == "end":
                break
            do(at, move)
            at = answered(at)
            line.append(move)
        return line, at

    def answer(self, sea: Sea, late: Callable[[], bool] = lambda: False, last: Optional[Callable[[], bool]] = None) -> Move:
        return self.answers(sea, late, last)[0]

    def answers(self, sea: Sea, late: Callable[[], bool] = lambda: False, last: Optional[Callable[[], bool]] = None) -> list[Move]:
        """Guard, look or let it through, best first by how the rest of the enemy's shots then go. Whether its Flagship outlives them it
        looks until ``last``."""
        listed = moves(sea)
        if self.effort.finish and len(listed) > 1:
            sea = sea.copy()
            for boat in sea.of(self.seat):  # until its own turn it is all one when a boat came, and whether it has moved
                boat.fresh = boat.moved = False
            listed = self._outlived(sea, different(sea, listed), last or late)
        if len(listed) == 1:
            return listed
        totals = [0.0] * len(listed)
        for _ in range(self.effort.worlds):
            world = self.world(sea)
            for i, move in enumerate(listed):
                after = world.copy()
                do(after, move)
                after = answered(after)
                totals[i] += value(shots_back(after, 4), self.seat)
        ranked = [listed[i] for i in sorted(range(len(listed)), key=lambda i: (-totals[i], i))]
        if self.effort.lines > 1:
            ranked[:self.effort.lines] = [line[0] for line in self._tried(sea, [[m] for m in ranked[:self.effort.lines]], late)]
        return ranked


def quick_move(sea: Sea) -> Move:
    """The best next move by the look of the position right after it."""
    me = to_move(sea)
    listed = weighed(sea) if sea.shot is None else moves(sea)
    now, best = value(sea, me) + EAGER, None
    for move in listed:
        if move.kind == "end":
            continue
        after = sea.copy()
        do(after, move)
        worth = value(answered(after), me)
        if worth > now or sea.shot is not None and best is None:
            now, best = worth, move
    return best or END


def carry_on(sea: Sea, seat: int, turns: int) -> float:
    """``seat``'s chance to win when both sides make the best next move they see for ``turns`` turns. Uses ``sea`` up."""
    until = sea.turn + turns
    while sea.winner is None and sea.turn < until:
        do(sea, quick_move(sea))
    if sea.winner is not None:
        return float(sea.winner == seat)
    return chance(JUDGE.value(sea, seat))


def play_out(sea: Sea, seat: int) -> float:
    """``seat``'s chance to win from here. Uses ``sea`` up."""
    return carry_on(sea, seat, 8)
