"""The Clankers bot. It plans a whole turn on copies of the match, with what it cannot see dealt again.

A plan is: build and weld (a beam over ``moves``), then the attack that is best against the best blocks, then what is
left to build, then what the other side's robots could do about it next turn. Positions are compared by ``worth``:
the workshops, the robots by power and body, the yard the other side picks from first. Before any plan it looks for a
win this turn, and it leaves out the plans after which the other side has one in plain sight (``win.py``).

The attack and the blocks share one table, ``Lanes``: every attacker against every blocker, fought out alone in a
copy, once. A set of attackers is then met by the best assignment of blockers from that table, which is exact and
takes microseconds, so eight robots against ten are a few milliseconds.
"""
from __future__ import annotations

import itertools
import math
import random
from dataclasses import dataclass, replace
from typing import Any, Callable, Optional, Sequence

from src.ai.clankers.port import SEATS, deal_hidden, parse, position
from src.ai.clankers.judge import SCALE, WON, Judge, learned
from src.ai.clankers.win import Danger, in_sight, left, ways_out, winning
from src.ai.core.port import Action, Decision, GamePort
from src.engine import clankers_core as C


@dataclass(frozen=True)
class Level:
    """How far it looks. ``beam`` lines, each step of a turn; ``ends`` of them are fought out; ``reply``: whether it
    looks at the other side's next attack."""

    beam: int
    depth: int
    ends: int
    attacks: int
    after: int
    reply: bool
    seconds: float = 3.0  # at the table, where a person waits
    tries: int = 0  # how often the best ``lines`` are played on, all together, for ``ahead`` turns by a quick player
    lines: int = 8
    ahead: int = 4
    trust: float = 2.0  # how many tries the search's own word counts for
    able: bool = False  # the quick player who plays them on: the abler one
    heeds: bool = False  # and one who takes a win of its turn that no block can stop, with what it has in hand as well
    foe: bool = False  # its opening hand goes by the other side's deck as well
    sure: int = 0  # moves tried in looking for a win this turn, and for the other side's next turn after each plan
    near: float = 999.0  # it does not look for a win while more than this would be left of the workshop, by a quick count


QUICKEST = Level(beam=1, depth=6, ends=1, attacks=1, after=1, reply=False)
#: Hard counts what stands across from it (``win.py``), and of what the other side adds out of its hand it knew only what QUICKEST does with it:
#: Forge stayed at home with 25 left before nine small robots and a Joybomb, and was dead (won from there: 1 of 100, and 58 the other way, 2026-12-29).
HEEDING = replace(QUICKEST, sure=600, near=8.0)
QUICKER = Level(beam=2, depth=6, ends=3, attacks=2, after=1, reply=True)
REGULAR = Level(beam=3, depth=5, ends=3, attacks=1, after=1, reply=False, seconds=1.0)
QUICK = Level(beam=6, depth=7, ends=8, attacks=2, after=2, reply=True)
HARD = Level(beam=18, depth=9, ends=36, attacks=3, after=4, reply=True, tries=60, seconds=2.5, sure=4500, foe=True, heeds=True)
GUIDE = HARD  # what a guest is advised by

JUDGE = learned()
BEGINS = 30.0  # what a robot to begin with is worth, in points of 100: without one 15 of 100 are won, with one 43
LOST = -300.0  # a turn after which what stands there already wins for the other side

# ---------------------------------------------------------------- one attack
def _like(r: C.Robot) -> tuple:
    """Two robots with the same one fight alike."""
    return (r.card.name, r.dmg, r.plus, r.extra, r.turn, r.hits, r.ready, r.used,
            tuple((p.card.name, p.dmg, p.plus, p.extra) for p in r.parts))


def _brings(s: C.State, i: int) -> tuple[int, int, int]:
    """What an attack of side ``i`` may better besides the other workshop: how many of theirs, parts too, stand no longer or are held
    fast, and what it has in hand and in compute."""
    me, foe = s.seats[i], s.seats[1 - i]
    return (-sum([1 + len(r.parts) - r.stuck for r in foe.floor]), len(me.hand), me.compute + me.bonus)


class Lanes:
    """Every attacker of the active seat against every blocker, fought out alone. ``cost[a][b]`` is what the pair
    does to the attacker's side beside the workshops; ``left[a][b]`` what gets through; ``brings[a, b]`` whether it
    betters anything else. ``out``: the attackers are on their way already, and what hits them there has."""

    def __init__(self, s: C.State, judge: Judge, attackers: list[str], out: bool = False):
        self.s, self.judge = s, judge
        a, d = s.active, 1 - s.active
        self.a, self.d = a, d
        self.ids = attackers
        self.blockers = [b.id for b in s.seats[d].floor if C.can_block(s, d, b, b)]
        self.life = s.seats[d].life
        #: what an attack takes from a machine that holds only so many
        self.worn = 0.0 if out else float(sum([judge.machine_worth(s, d, m) / C.water(m) for m in s.seats[d].machines if "water" in m.card.on]))
        self.table: dict[str, dict[Optional[str], tuple[float, int]]] = {}
        self.brings: dict[tuple[str, Optional[str]], bool] = {}
        had = _brings(s, a)
        base = self._robots(s)
        self.like = {r.id: _like(r) for _, r in C.robots(s)}
        known: dict[tuple, tuple[float, int, bool]] = {}  # a crowd of Tinkerlings is fought once
        for x in attackers:
            row: dict[Optional[str], tuple[float, int]] = {}
            at = C.find(s, x)[1]
            for b in [None, *self.blockers]:
                if b is not None and not C.can_block(s, d, C.find(s, b)[1], at):
                    continue
                pair = (self.like[x], self.like.get(b))
                if pair not in known:
                    t = C.clone(s)
                    t.sent, t.blocks, t.phase = [x], {}, "block" if out else "main"
                    if not out:
                        C.fight(t)
                    if t.phase == "block":
                        if b is not None:
                            t.blocks = {x: b}
                        C.hold(t)
                    known[pair] = (0.0, 999, True) if t.phase == "over" else (
                        self._robots(t) - base, s.seats[d].life - t.seats[d].life, any([y > x for x, y in zip(had, _brings(t, a))]))
                n, through, brings = known[pair]
                row[b], self.brings[x, b] = (n, through), brings
            self.table[x] = row

    def _robots(self, s: C.State) -> float:
        judge, n = self.judge, 0.0
        for i, sign in ((self.a, 1), (self.d, -1)):
            for r, p in zip(s.seats[i].floor, C.powers(s, i)):
                n += sign * judge.robot_worth(r, p)
        for lying in s.yard:
            n += judge.lying * judge.laid[lying.card.name]  # the attacker picks first
        return n

    def idle(self, sent: list[str], blocks: dict[str, str]) -> bool:
        """Whether these attackers against these blocks bring nothing at all: they may only scratch what stands in their way."""
        return not any([self.table[x][blocks.get(x)][1] > 0 or self.brings[x, blocks.get(x)] for x in sent])

    def answer(self, sent: list[str]) -> tuple[float, dict[str, str], int]:
        """The defender's best blocks against ``sent``: the attacker's worth then, the blocks, the damage."""
        best: Optional[tuple[float, dict[str, str], int]] = None
        judge = self.judge
        for each in (judge.slope(self.life), 2.2, 40.0):  # what a point of workshop is held to be worth
            blocks = self._assign(sent, each)
            gain, damage = self.worn if sent else 0.0, 0
            for x in sent:
                g, n = self.table[x].get(blocks.get(x)) or self.table[x][None]
                gain += g
                damage += n
            total = gain + judge.life_worth(self.life) - judge.life_worth(self.life - damage)
            if damage >= self.life:
                total += WON
            if best is None or total < best[0]:
                best = (total, blocks, damage)
            if damage < self.life - 6:
                break
        return best

    def _assign(self, sent: list[str], each: float) -> dict[str, str]:
        """The assignment of blockers to attackers that is worst for the attacker, a point of workshop at ``each``."""
        gains = []
        for x in sent:
            row = self.table[x]
            free = row[None][0] + each * row[None][1]
            for b, (g, n) in row.items():
                if b is not None and free - (g + each * n) > 0.01:
                    gains.append((free - (g + each * n), x, b))
        gains.sort(key=lambda t: -t[0])
        blocks: dict[str, str] = {}
        busy: dict[str, str] = {}
        value = {(x, b): g for g, x, b in gains}
        for g, x, b in gains:
            if x not in blocks and b not in busy:
                blocks[x], busy[b] = b, x
        # swap and move until nothing is better
        for _ in range(6):
            better = False
            for x in sent:
                now = value.get((x, blocks.get(x)), 0.0)
                for b in self.blockers:
                    mine = value.get((x, b))
                    if mine is None or blocks.get(x) == b:
                        continue
                    other = busy.get(b)
                    if other is None:
                        if mine > now + 1e-9:
                            busy.pop(blocks.get(x), None)
                            blocks[x], busy[b] = b, x
                            now, better = mine, True
                    else:
                        old = blocks.get(x)
                        theirs = value.get((other, b), 0.0)
                        swapped = value.get((other, old), 0.0) if old is not None else 0.0
                        if mine + swapped > now + theirs + 1e-9:
                            busy.pop(old, None)
                            blocks.pop(other, None)
                            blocks[x], busy[b] = b, x
                            if old is not None and swapped > 0:
                                blocks[other], busy[old] = old, other
                            now, better = mine, True
            if not better:
                break
        return blocks


def attacks(s: C.State, judge: Judge, most: int, guard: float) -> list[tuple[float, list[str], dict[str, str]]]:
    """The best attacks from here with the blocks they meet, best first; staying home is one of them. One that brings nothing and
    costs something is none, whoever is short of time (a stripped robot went alone at three blockers, 2026-12-24).
    ``guard``: how much a robot that attacks is missed at home."""
    i = s.active
    can = [r.id for r in s.seats[i].floor if C.why_no_attack(s, r) is None]
    if s.fought or not can:
        return [(0.0, [], {})]
    lanes = Lanes(s, judge, can)
    threat = sum(C.powers(s, 1 - i))
    missed = {}
    for r in s.seats[i].floor:
        if r.id in can:
            missed[r.id] = 0.0 if C.flag(r, "vigil") or C.flag_on(r, "always_blocks") else guard * min(
                C.body(r) + 1, threat)
    seen: dict[frozenset, tuple[float, list[str], dict[str, str]]] = {}

    def score(sent: list[str]) -> float:
        key = frozenset(sent)
        if key not in seen:
            if not sent:
                seen[key] = (0.0, [], {})
            else:
                n, blocks, _ = lanes.answer(sent)
                n -= sum(missed[x] for x in sent)
                seen[key] = (n - WON if n < 0 and lanes.idle(sent, blocks) else n, list(sent), blocks)
        return seen[key][0]

    for start in ([], can):
        now, best = list(start), score(start)
        while True:
            step, tried = None, set()
            for x in can:
                kind = (lanes.like[x], x in now)
                if kind in tried:
                    continue
                tried.add(kind)
                new = [y for y in now if y != x] if x in now else now + [x]
                n = score(new)
                if n > best + 1e-9:
                    best, step = n, new
            if step is None:
                break
            now = step
    top = sorted([x for x in seen.values() if x[0] > -WON / 2], key=lambda t: -t[0])[:most]
    return top if most == 1 or any(not sent for _, sent, _ in top) else [*top, seen[frozenset()]]


def _attack(s: C.State, sent: list[str], blocks: dict[str, str]) -> None:
    """Fight it out in this copy, against these blocks."""
    s.sent = list(sent)
    C.fight(s)
    if s.phase == "block":
        s.blocks = {x: b for x, b in blocks.items() if x in s.sent and C.has(s, b)}
        C.hold(s)


def opening_worth(kept: list[tuple[C.Card, float]], deck: list[C.Card]) -> float:
    """An opening hand, in points of 100: what each card kept does better than another drawn for it, and the chance that there is
    a robot to begin with, among them or in what is drawn from ``deck`` for the rest and as the first turn begins."""
    def begins(c: C.Card) -> bool:
        return c.kind == C.CHASSIS and c.cost <= 3

    drawn = C.HAND - len(kept) + 1
    none = 0.0 if any(begins(c) for c, _ in kept) else math.comb(sum(not begins(c) for c in deck), drawn) / math.comb(len(deck), drawn)
    return sum(n for _, n in kept) - BEGINS * none


# ---------------------------------------------------------------- a turn
@dataclass
class Line:
    s: C.State
    moves: tuple[str, ...]
    score: float


@dataclass
class _Tried:
    """A plan and how it fared: ``won`` of ``tries``, a guess at the chance counting as that much of one."""

    moves: list[str]
    tries: float
    won: float


_FIGHTING = ("send", "back", "fight", "end")


class Bot:
    """``sees``: the position it is given is already a deal of what its seat cannot see. ``clock`` is set at the table:
    it then goes by what it has found once the level's seconds are up."""

    def __init__(self, seat: str, level: Level, rng: random.Random, judge: Judge = JUDGE, sees: bool = False,
                 end: Optional[Judge] = None):
        self.seat, self.me, self.sees = seat, SEATS.index(seat), sees
        self.level, self.rng, self.judge, self.end = level, rng, judge, end or judge
        self.plan: list[str] = []
        self.turn = 0  # the turn the plan is for
        self.seen = 0  # the cards it had turned up when it made the plan
        self.won = False  # the plan is a sure win: a card turned up on the way does not change it
        self.clock: Optional[Callable[[], float]] = None
        self._from = self._until = 0.0
        self._looked = 0.0  # how long this move has looked for a sure win, its own and theirs: the plans are played on for less

    # ------------------------------------------------------------ the table's call
    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        s = game.state
        want = " ".join(_first_copy(s, self.move(s)))
        found = next((a for a in port.legal(game, decision) if a.id == want and not a.disabled_reason), None)
        if found is None:
            raise RuntimeError(f"the bot chose {want}, which is not a move")
        return found

    def move(self, s: C.State) -> C.Move:
        legal = C.moves(s)
        if s.turn != self.turn or s.seen[self.me] != self.seen and not self.won:  # a card turned up is a reason to think again
            self.turn, self.plan = s.turn, []
        self.seen = s.seen[self.me]
        if len(legal) == 1:
            self.plan = self.plan[1:]
            return legal[0]
        kind = C.to_move(s)[1]
        self._from = self._now()
        self._until, self._looked = self._in(1.0), 0.0
        if kind == "block":
            return self._block(s)
        if kind == "mulligan":
            return self._opening(s)
        while self.plan:
            m = parse(self.plan.pop(0))
            if m in legal:
                return m
            self.plan = []
        line = self._sure(s)
        self.won = bool(line)
        if line:
            self.plan = line
        else:
            world = self._dealt(s)
            found = self._plans(world)
            self.plan = _to_the_fight(self._best(s, found)) if found else [" ".join(C.moves(world)[0])]
        m = parse(self.plan.pop(0))
        return m if m in legal else legal[-1]

    def _sure(self, s: C.State) -> list[str]:
        """A win this turn that nothing hidden and no block can stop, up to its first attack."""
        if not self.level.sure or self.level.near < 999 and left(s, self.me) > self.level.near:
            return []
        self._until = self._in(0.2)
        line = winning(in_sight(s, self.me), self.me, self.level.sure, self._late)
        self._looked += self._now() - self._from
        return [" ".join(m) for m in line or ()]

    def _dealt(self, s: C.State) -> C.State:
        world = C.clone(s)
        if not self.sees:
            deal_hidden(world, self.me, self.rng)
        return world

    def _opening(self, s: C.State) -> C.Move:
        """Keep the cards that do best together. Who does not look at the other side's answer goes by the price alone."""
        seat = s.seats[self.me]
        foe = s.seats[1 - self.me].core.ai if self.level.foe else ""
        cards = [(x, c, self.judge.kept(c, foe) if self.level.reply else 10.0 - 3 * c.cost) for x, c in C.in_hand(s, self.me)]
        deck = [s.names[x] for x in seat.lib[C.HAND - len(cards):]]  # what is under it already is not drawn again
        kept = max(itertools.product((True, False), repeat=len(cards)),
                   key=lambda some: opening_worth([(c, n) for (_, c, n), stays in zip(cards, some) if stays], deck))
        back = [x for (x, _, _), stays in zip(cards, kept) if not stays]
        return ("back under", back[-1]) if back else ("keep",)

    @staticmethod
    def _orders(now: list[str], sent: list[str]) -> list[str]:
        """The moves from the robots already sent to the ones that attack."""
        return [f"back {x}" for x in now if x not in sent] + [f"send {x}" for x in sent if x not in now] + (["fight"] if sent else [])

    # ------------------------------------------------------------ blocks
    def _block(self, s: C.State) -> C.Move:
        """All the blocks at once, then one move at a time."""
        if not s.blocks:
            self.plan = self._best(s, self._blocks(s))
        while self.plan:
            m = parse(self.plan.pop(0))
            if m in C.moves(s):
                return m
        return ("hold",)

    def _blocks(self, s: C.State) -> list[tuple[float, list[str]]]:
        """Ways to meet the attack, by what a point of the workshop may be worth, best first."""
        lanes = Lanes(s, self.judge, list(s.sent), out=True)
        options = [lanes.answer(list(s.sent))[1], {}]
        for each in (0.3, 0.6, 1.2, 2.5, 60.0):
            options.append(lanes._assign(list(s.sent), each))
        found: list[tuple[float, list[str]]] = []
        for blocks in options:
            u = C.clone(s)
            u.blocks = dict(blocks)
            C.hold(u)
            n = self.judge.worth(u, self.me)
            if u.phase != "over" and self.level.reply:
                n += 0.5 * self._mine_next(u)
            found.append((n, [f"block {b} {x}" for x, b in blocks.items()] + ["hold"]))
        return sorted(found, key=lambda x: -x[0])

    # ------------------------------------------------------------ playing on
    def _best(self, s: C.State, found: list[tuple[float, list[str]]]) -> list[str]:
        """Of these plans, best first, the one that fares best when it is played on in deals of what is hidden."""
        lv = self.level
        if lv.tries <= 0 or len(found) < 2 or found[0][0] >= WON / 2:
            return found[0][1]
        alive = self._out_of_danger(s, found, self._unlike(s, found)) if lv.sure else self._unlike(s, found)
        rounds = max(1, (len(alive) - 1).bit_length())
        began, made = self._now(), 0
        for _ in range(rounds):
            if len(alive) == 1:
                break
            for _ in range(max(1, lv.tries // rounds // len(alive))):
                if self._late() or 0 < self._looked * made >= (lv.tries - made) * (self._now() - began):  # the rest would take no longer
                    break
                made += len(alive)
                deal, seed = self._dealt(s), self.rng.randrange(1 << 30)
                for x in alive:
                    w = C.clone(deal)
                    self._play(w, x.moves)
                    x.tries += 1
                    x.won += play_on(w, self.me, random.Random(seed), s.turn + lv.ahead, HEEDING if lv.heeds else QUICKER if lv.able else QUICKEST, self.end)
            alive.sort(key=lambda x: -x.won / x.tries)
            alive = alive[:(len(alive) + 1) // 2]
        return alive[0].moves

    def _out_of_danger(self, s: C.State, found: list[tuple[float, list[str]]], best: list["_Tried"]) -> list["_Tried"]:
        """Of the best plans those after which the other side has no sure win in plain sight; if there are none, others; if there
        are none of those either, the best as they are."""
        lv, began = self.level, self._now()
        self._until = self._in(0.7)
        danger = Danger(1 - self.me, lv.sure, self._late)
        out = [x for x in best if not self._loses(s, x.moves, danger)]
        if not out and C.to_move(s)[1] != "block":
            out = [_Tried([" ".join(m) for m in line], lv.trust, lv.trust / 2) for line in ways_out(in_sight(s, self.me), self.me, danger, 60, 3)]
        for worth, moves in found:
            if out or self._late():
                break
            if not any([x.moves == moves for x in best]) and not self._loses(s, moves, danger):
                out.append(_Tried(moves, lv.trust, lv.trust * chance(worth)))
        self._until = self._in(1.0)
        self._looked += self._now() - began
        return out or best

    def _loses(self, s: C.State, moves: list[str], danger: Danger) -> bool:
        """Whether the other side surely wins after these moves with what I can see of it, blocked as a quick player would or not
        at all."""
        me = self.me
        for blocks in (True, False) if "fight" in moves else (True,):
            w = self._dealt(s)
            self._play(w, moves, blocks)
            while w.phase == "main" and w.active == me and (w.asks or not w.sent):  # it turned up a card and will be thought of again
                C.do(w, C.moves(w)[-1])
            if w.phase == "over" and w.winner == 1 - me or w.phase == "main" and w.active != me and danger.wins(in_sight(w, me)):
                return True
        return False

    def _unlike(self, s: C.State, found: list[tuple[float, list[str]]]) -> list["_Tried"]:
        """The best plans that come to different things, not all of them with the same attack."""
        lv, first = self.level, self._dealt(s)
        out: list[_Tried] = []
        met: set[tuple] = set()
        sent: dict[tuple, int] = {}
        done: set[frozenset] = set()
        for each in (max(2, lv.lines // 3), lv.lines):
            for worth, moves in found:
                if len(out) == lv.lines:
                    return out
                attack = tuple(sorted(x for x in moves if x.startswith("send ")))
                if sent.get(attack, 0) >= each or frozenset(moves) in done:  # the same moves in another order
                    continue
                done.add(frozenset(moves))
                w = C.clone(first)
                self._play(w, moves)
                key = position(w)
                if key not in met:
                    met.add(key)
                    sent[attack] = sent.get(attack, 0) + 1
                    out.append(_Tried(moves, lv.trust, lv.trust * chance(worth)))
        return out

    def _play(self, w: C.State, moves: list[str], blocks: bool = True) -> None:
        """Make a plan's moves in this deal, up to the first that turns up a card or cannot be made here. The other side
        blocks as a quick player would, or without ``blocks`` lets everything through."""
        me, seen = self.me, w.seen[self.me]
        foe = Bot(SEATS[1 - me], QUICKEST, self.rng, self.judge, sees=True)
        for x in moves:
            while (who := C.to_move(w)) is not None and who[0] != me and who[1] == "block":
                C.do(w, foe.move(w) if blocks else ("hold",))
            m = parse(x)
            if w.phase == "over" or m not in C.moves(w):
                break
            C.do(w, m)
            if w.seen[me] != seen:
                break

    def _mine_next(self, s: C.State) -> float:
        """What my own attack is worth from here, were it my turn."""
        t = C.clone(s)
        t.active, t.fought, t.phase, t.sent, t.blocks = self.me, False, "main", [], {}
        for r in t.seats[self.me].floor:
            r.ready, r.fresh = not r.stuck, False
        return attacks(t, self.judge, 1, 0.1)[0][0]

    # ------------------------------------------------------------ the plan
    def _now(self) -> float:
        return self.clock() if self.clock is not None else 0.0

    def _in(self, part: float) -> float:
        """When this part of the level's seconds is over, by the clock."""
        return self._from + part * self.level.seconds

    def _late(self) -> bool:
        return self.clock is not None and self.clock() >= self._until

    def _beam(self, root: C.State, width: int, depth: int) -> list[Line]:
        """Lines of building from here, the root among them, each position once. When the time is up the best of them is still
        followed to its end, a move at a time: a turn planned halfway is no plan."""
        me = self.me
        first = Line(root, (), self._look(root))
        seen = {position(root)} if width > 1 else set()
        out, front = [first], [first]
        for _ in range(depth):
            if self._late():
                front, width = front[:1], 1
            nxt = []
            for line in front:
                twins = _twins(line.s, me)
                for m in C.moves(line.s):
                    if m[0] in _FIGHTING or len(m) > 1 and m[1] in twins:
                        continue
                    t = C.clone(line.s)
                    C.do(t, m)
                    if width > 1:
                        key = position(t)
                        if key in seen:
                            continue
                        seen.add(key)
                    new = Line(t, line.moves + (" ".join(m),), self._look(t))
                    nxt.append(new)
            nxt.sort(key=lambda x: -x.score)
            front = [x for x in nxt[:width] if x.s.phase == "main" and C.to_move(x.s)[0] == me]
            out += nxt[:width]
        return out

    def _look(self, s: C.State) -> float:
        """A position on the way through my turn. What still lies in the yard when it ends the other side picks from first."""
        n = self.judge.worth(s, self.me)
        return n - 2 * self.judge.first_pick(s) if s.phase != "over" and s.active == self.me else n

    def sure(self, s: C.State) -> list[str]:
        """A win of this turn that nothing hidden and no block can stop, up to its first attack; empty when it sees none."""
        self._from = self.clock() if self.clock is not None else 0.0
        return [] if C.to_move(s)[1] in ("block", "mulligan") else self._sure(s)

    def lines(self, s: C.State, most: int) -> list[list[str]]:
        """The best few ways to play the turn from this dealt position that come to different things, best first."""
        kind = C.to_move(s)[1]
        if kind == "mulligan":
            w, back = C.clone(s), []
            while (m := self._opening(w)) != ("keep",):
                back.append(" ".join(m))
                C.do(w, m)
            return [[*back, "keep"], ["keep"]][:most if back else 1]
        self._from = self.clock() if self.clock is not None else 0.0
        found = self._plans(s) if kind != "block" else [] if s.blocks else self._blocks(s)
        best = self._unlike(s, found)
        if self.level.sure and best:
            best = self._out_of_danger(s, found, best)
        return [_to_the_fight(x.moves) for x in best][:most] or [["hold"]]

    def _plans(self, root: C.State) -> list[tuple[float, list[str]]]:
        """Whole turns from here with what each is worth, best first."""
        lv, me = self.level, self.me
        parts = [self._in(x) for x in ((0.25, 0.5, 1.0) if lv.tries else (0.5, 1.0, 1.0))]  # to search, to fight out, to play on
        self._until = parts[0]
        if root.asks:
            lines = self._beam(root, lv.beam, max(2, lv.depth - 2))
            lines = [x for x in lines if x.moves]
        else:
            lines = self._beam(root, lv.beam, lv.depth)
        lines.sort(key=lambda x: -x.score)
        self._until = parts[1]
        found: list[tuple[float, list[str]]] = []
        some = lines[:lv.ends]
        if not root.asks and all(x.moves for x in some):  # attack first and spend it all afterwards
            some.append(next(x for x in lines if not x.moves))
        for line in some:
            if found and self._late():
                break
            s = line.s
            if s.phase == "over":
                found.append((self.judge.worth(s, me), list(line.moves)))
                continue
            if not s.asks:
                found += self._fought(s, line.moves)
        found.sort(key=lambda x: -x[0])
        if lv.tries and not root.asks and not root.sent:
            for n, (_, moves) in enumerate(found[:lv.after]):
                if n and self._late():
                    break
                found += self._programs_first(root, moves)
            found.sort(key=lambda x: -x[0])
        self._until = parts[2]
        return found

    def _fought(self, s: C.State, line: Sequence[str]) -> list[tuple[float, list[str]]]:
        """The turns that go on from a position of mine, reached by these moves, with each of its best attacks."""
        lv, found = self.level, []
        for _, sent, blocks in attacks(s, self.judge, lv.attacks, 0.0 if lv.reply else self.judge.home) if not s.fought else [(0.0, [], {})]:
            t = C.clone(s)
            if sent:
                _attack(t, sent, blocks)
            else:
                t.sent = []
            n, rest = self._finish(t)
            moves = [*line, *self._orders(s.sent, sent), *rest, "end"]
            found.append((n - 0.01 * len(moves), moves))
        return found

    def _programs_first(self, root: C.State, moves: list[str]) -> list[tuple[float, list[str]]]:
        """A plan whose programs come after its attack, with those that can be run at once before it, and who attacks thought of
        anew: they may open the way (a robot went alone at three blockers, and then two Cascades hit them, 2026-12-24)."""
        if "fight" not in moves:
            return []
        fight = moves.index("fight")
        s, line, moved = C.clone(root), [], False
        for x in [m for m in moves[:fight] if not m.startswith(("send ", "back "))] + [m for m in moves[fight:] if m.startswith(("run ", "act "))]:
            if s.phase == "main" and not s.asks and parse(x) in C.moves(s):
                C.do(s, parse(x))
                line.append(x)
                moved = moved or x not in moves[:fight]
        return self._fought(s, line) if moved and s.phase == "main" and not s.asks else []

    def _finish(self, s: C.State) -> tuple[float, list[str]]:
        """What is left to build after the attack, then the other side's turn as far as it can be seen."""
        lv, me, judge = self.level, self.me, self.judge
        if s.phase == "over":
            return judge.worth(s, me), []
        if s.asks and s.asks[0].seat != me:
            return judge.worth(s, me), []
        lines = [Line(s, (), 0.0)] if not s.asks else []
        if s.fought or s.asks:
            lines = self._beam(s, lv.after, 5)
            lines.sort(key=lambda x: -x.score)
        best = (-math.inf, [])
        for line in lines[:lv.after]:
            if line.s.asks and line.s.phase != "over":
                continue
            ends = [(line.s, line.moves)]
            if line.moves and not line.s.fought and line.s.phase == "main":  # a card lets it attack once more
                for _, sent, blocks in attacks(line.s, judge, 1, 0.0):
                    if sent:
                        t = C.clone(line.s)
                        _attack(t, sent, blocks)
                        ends.append((t, (*line.moves, *(f"send {x}" for x in sent), "fight")))
            for t, moves in ends:
                if not t.asks or t.phase == "over":
                    n = self._after(t)
                    if n > best[0]:
                        best = (n, list(moves))
        if best[0] == -math.inf:
            return judge.worth(s, me), []
        return best

    def _after(self, s: C.State) -> float:
        """The turn ended, and the other side's best attack with what stands there now."""
        me, judge = self.me, self.end
        if s.phase == "over":
            return judge.worth(s, me)
        t = C.clone(s)
        C.do(t, ("end",)) if not t.sent else None
        for _ in range(4):
            if not t.asks or t.phase == "over":
                break
            C.do(t, C.moves(t)[0])
        if t.phase == "over" or not self.level.reply:
            return judge.worth(t, me)
        stood = judge.sides(t, me)
        got, sent, blocks = attacks(t, self.judge, 1, 0.12)[0]
        if sent:
            _attack(t, sent, blocks)
        if t.phase == "over":  # lost, unless they do not see it: of such turns too the one that leaves most in their way
            return LOST + stood + 2 * t.seats[me].life if t.winner != me else judge.worth(t, me)
        t.active, t.fought, t.phase, t.asks = me, False, "main", []  # as if they did nothing else
        for r in t.seats[me].floor:
            r.ready, r.stuck, r.fresh, r.turn = not r.stuck, False, False, 0
        for r in t.seats[1 - me].floor:
            r.turn = 0
        return judge.worth(t, me)


def _to_the_fight(moves: list[str]) -> list[str]:
    """A plan up to its attack: what comes after it is thought of again when the blocks are known."""
    return moves[:moves.index("fight") + 1] if "fight" in moves else moves


def _twins(s: C.State, i: int) -> set[str]:
    """Of cards alike in a hand, all but the first."""
    seen: set[str] = set()
    out = set()
    for x in s.seats[i].hand:
        name = s.names[x].name
        if name in seen:
            out.add(x)
        seen.add(name)
    return out


def _first_copy(s: C.State, m: C.Move) -> C.Move:
    """The same move with the first of the cards alike in the hand, the one the port lists."""
    i, kind = C.to_move(s)
    hand = s.seats[i].hand
    if kind not in ("main", "mulligan") or len(m) < 2 or m[1] not in hand:
        return m
    name = s.names[m[1]].name
    return (m[0], next(x for x in hand if s.names[x].name == name), *m[2:])


def play_on(s: C.State, me: int, rng: random.Random, last: int = 999, level: Level = QUICKEST, judge: Judge = JUDGE) -> float:
    """Play a dealt position on with a quick player on both sides: 1.0 if ``me`` wins, 0.0 if not, 0.5 for a draw, and
    once turn ``last`` of the match begins the chance the position gives. ``s`` is used up."""
    bots = [Bot(seat, level, rng, judge, sees=True) for seat in SEATS]
    s.log = None
    while (who := C.to_move(s)) is not None and s.turn < last:
        C.do(s, bots[who[0]].move(s))
    if s.phase != "over":
        return chance(judge.worth(s, me))
    return 0.5 if s.winner is None else float(s.winner == me)


def tried(s: C.State, me: int, moves: list[str], seed: int, last: int, level: Level) -> float:
    """What ``moves`` of ``me`` come to in one deal of what it cannot see, both sides then played on by ``level`` until turn ``last``."""
    w = C.clone(s)
    w.log = None
    deal_hidden(w, me, random.Random(seed))
    Bot(SEATS[me], level, random.Random(seed), sees=True)._play(w, moves)
    return play_on(w, me, random.Random(seed), last, level)


def opened(s: C.State, me: int, moves: list[str], seed: int, last: int, level: Level) -> float:
    """What an opening hand of ``me`` comes to: the one its bot would keep is played on as in ``tried``, and what the judge's
    numbers say between the two is added. They come from thousands of matches played to the end; a few turns do not show it."""
    judge, foe, w, best = JUDGE, s.seats[1 - me].core.ai, C.clone(s), []
    deck = [s.names[x] for x in s.seats[me].lib]
    while (m := Bot(SEATS[me], GUIDE, random.Random(seed))._opening(w)) != ("keep",):
        best.append(" ".join(m))
        C.do(w, m)

    def kept(back: list[str]) -> float:
        return opening_worth([(c, judge.kept(c, foe)) for x, c in C.in_hand(s, me) if f"back under {x}" not in back], deck)

    here = tried(s, me, [*best, "keep"], seed, last, level)
    return max(0.0, min(1.0, here + (kept(moves) - kept(best)) / 100))


def chance(worth: float) -> float:
    return 1 / (1 + math.exp(-max(-30.0, min(30.0, worth / SCALE))))


def make(level: Level) -> Callable[[str, random.Random], Bot]:
    return lambda seat, rng: Bot(seat, level, rng)
