"""The Clankers bot. It plans a whole turn on copies of the match, with what it cannot see dealt again.

A plan is: build and weld (a beam over ``moves``), then the attack that is best against the best blocks, then what is
left to build, then what the other side's robots could do about it next turn. Positions are compared by ``worth``:
the workshops, the robots by power and body, the yard the other side picks from first.

The attack and the blocks share one table, ``Lanes``: every attacker against every blocker, fought out alone in a
copy, once. A set of attackers is then met by the best assignment of blockers from that table, which is exact and
takes microseconds, so eight robots against ten are a few milliseconds.
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, replace
from typing import Any, Callable, Optional

from src.ai.clankers.port import SEATS, deal_hidden, parse, position
from src.ai.core.port import Action, Decision, GamePort
from src.engine import clankers_core as C


@dataclass(frozen=True)
class Weights:
    power: float = 1.0
    body: float = 0.5
    both: float = 0.035  # power times body: a robot that is big in both lasts and hits
    robot: float = 0.8
    mount: float = 0.25  # a free one
    rooted: float = 0.45  # what power is worth on a robot that cannot attack
    shut: float = 0.25  # what power is worth on a robot that is held
    life: float = 15.0
    machine: float = 2.0  # by its price
    yard: float = 0.22  # a part in it, to the side that picks first
    card: float = 0.25  # each in hand
    ready: float = 0.35  # power that can still attack this turn
    danger: float = 2.0  # life the other side could take beyond what it shows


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
    tries: int = 0  # how often each of its best ideas is played on to the end by the quickest player
    ideas: int = 5


QUICKEST = Level(beam=1, depth=6, ends=1, attacks=1, after=1, reply=False)
REGULAR = Level(beam=3, depth=5, ends=3, attacks=1, after=1, reply=False, seconds=1.0)
QUICK = Level(beam=6, depth=7, ends=8, attacks=2, after=2, reply=True)
HARD = Level(beam=18, depth=9, ends=36, attacks=3, after=4, reply=True)

TRIED = replace(HARD, tries=12)

WON = 1e6
_WEAPONLIKE = {}


def piece_worth(c: C.Card, w: Weights) -> float:
    """What a part is worth to whoever can weld it."""
    got = _WEAPONLIKE.get(c.name)
    if got is None:
        got = _WEAPONLIKE[c.name] = c.power + 0.55 * c.body + 0.5 * c.cost
    return got


def robot_worth(r: C.Robot, power: int, w: Weights) -> float:
    b = C.body(r)
    c = r.card
    hits = w.rooted if c.rooted else 1.0
    if C.shut(r):  # what holds it is no shield of its owner's
        b -= r.parts[-1].body
        hits = w.shut
    n = w.robot + w.power * power * hits + w.body * b + w.both * power * b * hits + _extra(c)
    free = c.mounts
    for p in r.parts:
        free -= p.card.size
        n += _extra(p.card)
    if free > 0 and c.kind == C.CHASSIS:
        n += w.mount * min(free, 3)
    if r.stuck:
        n -= 0.45 * power + 0.15 * b
    return n


_EXTRA: dict[str, float] = {}


def _extra(c: C.Card) -> float:
    """What a card's words are worth beside its numbers: its price, less what its numbers would cost."""
    got = _EXTRA.get(c.name)
    if got is None:
        plain = (c.power + 0.55 * c.body - (1.2 if c.kind == C.CHASSIS else 0)) / 2.0
        got = _EXTRA[c.name] = 0.0 if not c.text and not c.acts else min(2.5, max(0.4, 1.1 * (min(c.cost, 6) - plain)))
    return got


def life_worth(n: int, w: Weights) -> float:
    return w.life * math.log((max(n, 0) + 3) / 3)


def worth(s: C.State, me: int, w: Weights) -> float:
    """The position for ``me``, whoever moves next."""
    if s.phase == "over":
        return 0.0 if s.winner is None else WON if s.winner == me else -WON
    total = 0.0
    for i in (me, 1 - me):
        seat = s.seats[i]
        n = life_worth(seat.life, w) + w.card * len(seat.hand)
        for r, p in zip(seat.floor, C.powers(s, i)):
            n += robot_worth(r, p - r.turn if p > r.turn else 0, w)
        for m in seat.machines:
            n += w.machine * m.card.cost
        n += seat.bonus
        total += n if i == me else -n
    if s.yard:
        best = sorted((piece_worth(p.card, w) for p in s.yard), reverse=True)[:4]
        total += (1 if s.active == me else -1) * w.yard * sum(best)
    return total


# ---------------------------------------------------------------- one attack
class Lanes:
    """Every attacker of the active seat against every blocker, fought out alone. ``cost[a][b]`` is what the pair
    does to the attacker's side beside the workshops; ``left[a][b]`` what gets through."""

    def __init__(self, s: C.State, w: Weights, attackers: list[str]):
        self.s, self.w = s, w
        a, d = s.active, 1 - s.active
        self.a, self.d = a, d
        self.ids = attackers
        self.blockers = [b.id for b in s.seats[d].floor if C.can_block(s, d, b, b)]
        self.life = s.seats[d].life
        self.table: dict[str, dict[Optional[str], tuple[float, int]]] = {}
        base = self._robots(s)
        for x in attackers:
            row: dict[Optional[str], tuple[float, int]] = {}
            at = C.find(s, x)[1]
            for b in [None, *self.blockers]:
                if b is not None and not C.can_block(s, d, C.find(s, b)[1], at):
                    continue
                t = C.clone(s)
                t.sent, t.blocks, t.phase = [x], {}, "main"
                C.fight(t)
                if t.phase == "block":
                    if b is not None:
                        t.blocks = {x: b}
                    C.hold(t)
                if t.phase == "over":
                    row[b] = (0.0, 999)
                    continue
                row[b] = (self._robots(t) - base, s.seats[d].life - t.seats[d].life)
            self.table[x] = row

    def _robots(self, s: C.State) -> float:
        w, n = self.w, 0.0
        for i, sign in ((self.a, 1), (self.d, -1)):
            for r, p in zip(s.seats[i].floor, C.powers(s, i)):
                n += sign * robot_worth(r, p, w)
        for p in s.yard:
            n += 0.12 * piece_worth(p.card, w)  # the attacker picks first
        return n

    def answer(self, sent: list[str]) -> tuple[float, dict[str, str], int]:
        """The defender's best blocks against ``sent``: the attacker's worth then, the blocks, the damage."""
        best: Optional[tuple[float, dict[str, str], int]] = None
        w = self.w
        for each in (w.life / (self.life + 3), 2.2, 40.0):  # what a point of workshop is held to be worth
            blocks = self._assign(sent, each)
            gain = damage = 0
            for x in sent:
                g, n = self.table[x].get(blocks.get(x)) or self.table[x][None]
                gain += g
                damage += n
            total = gain + life_worth(self.life, w) - life_worth(self.life - damage, w)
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


def attacks(s: C.State, w: Weights, most: int, guard: float) -> list[tuple[float, list[str], dict[str, str]]]:
    """The best attacks from here with the blocks they meet, best first; staying home is one of them. ``guard``: how
    much a robot that attacks is missed at home."""
    i = s.active
    can = [r.id for r in s.seats[i].floor if C.why_no_attack(s, r) is None]
    if s.fought or not can:
        return [(0.0, [], {})]
    lanes = Lanes(s, w, can)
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
                seen[key] = (n - sum(missed[x] for x in sent), list(sent), blocks)
        return seen[key][0]

    for start in ([], can):
        now, best = list(start), score(start)
        while True:
            step = None
            for x in can:
                new = [y for y in now if y != x] if x in now else now + [x]
                n = score(new)
                if n > best + 1e-9:
                    best, step = n, new
            if step is None:
                break
            now = step
    return sorted(seen.values(), key=lambda t: -t[0])[:most]


def _attack(s: C.State, sent: list[str], blocks: dict[str, str]) -> None:
    """Fight it out in this copy, against these blocks."""
    s.sent = list(sent)
    C.fight(s)
    if s.phase == "block":
        s.blocks = {x: b for x, b in blocks.items() if x in s.sent and C.has(s, b)}
        C.hold(s)


# ---------------------------------------------------------------- a turn
@dataclass
class Line:
    s: C.State
    moves: tuple[str, ...]
    score: float


_FIGHTING = ("send", "back", "fight", "end")


class Bot:
    """``sees``: the position it is given is already a deal of what its seat cannot see. ``clock`` is set at the table:
    it then goes by what it has found once the level's seconds are up."""

    def __init__(self, seat: str, level: Level, rng: random.Random, weights: Weights = Weights(), sees: bool = False):
        self.seat, self.me, self.sees = seat, SEATS.index(seat), sees
        self.level, self.rng, self.w = level, rng, weights
        self.plan: list[str] = []
        self.turn = 0  # the turn the plan is for
        self.clock: Optional[Callable[[], float]] = None
        self._until = 0.0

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
        if s.turn != self.turn:
            self.turn, self.plan = s.turn, []
        if len(legal) == 1:
            self.plan = self.plan[1:]
            return legal[0]
        kind = C.to_move(s)[1]
        if kind == "block":
            return self._block(s)
        if kind == "mulligan":
            return self._opening(s)
        while self.plan:
            m = parse(self.plan.pop(0))
            if m in legal:
                return m
            self.plan = []
        world = self._dealt(s)
        found = self._plans(world)
        self.plan = self._tried(s, [moves for _, moves in found]) if found else [" ".join(C.moves(world)[0])]
        m = parse(self.plan.pop(0))
        return m if m in legal else legal[-1]

    def _dealt(self, s: C.State) -> C.State:
        world = C.clone(s)
        if not self.sees:
            deal_hidden(world, self.me, self.rng)
        return world

    def _tried(self, s: C.State, ideas: list[list[str]]) -> list[str]:
        """Of a few ideas, best first, the one that wins most often when the match is played on after it, every idea
        on the same deals. A win late counts a little less, so that it ends a match it has won."""
        lv, some = self.level, []
        for moves in ideas:
            if moves not in some:
                some.append(moves)
        some = some[:lv.ideas]
        if not lv.tries or len(some) < 2:
            return some[0]
        if self.clock is not None:
            self._until = self.clock() + 0.4 * lv.seconds
        won = [0.02 * (len(some) - k) for k in range(len(some))]  # the first idea needs beating
        left = list(range(len(some)))
        for n in range(1, lv.tries + 1):
            world, seed = self._dealt(s), self.rng.random()
            for k in left:
                t = C.clone(world)
                for m in map(parse, some[k]):
                    if t.phase == "over" or C.to_move(t)[0] != self.me or m not in C.moves(t):
                        break
                    C.do(t, m)
                winner = play_on(t, random.Random(seed))
                won[k] += 0.5 if winner is None else (winner == self.me) * (1 - 0.004 * (t.turn - s.turn))
            if n % 4 == 0:
                best = max(won[k] for k in left)
                left = [k for k in left if won[k] > best - 0.9 * math.sqrt(n)]
            if len(left) == 1 or self._late():
                break
        return some[max(left, key=lambda k: won[k])]

    def _opening(self, s: C.State) -> C.Move:
        """Keep what the first three turns can pay for, and two dearer cards at most."""
        cards = sorted(C.in_hand(s, self.me), key=lambda x: x[1].cost)
        early = [c for _, c in cards if c.cost <= 3]
        robots = sum(c.kind == C.CHASSIS for c in early)
        dear = [x for x, c in cards if c.cost > 3]
        back = dear[2:] if robots else [x for x, c in cards if c.kind != C.CHASSIS or c.cost > 3][1:]
        return ("back under", back[-1]) if back else ("keep",)

    # ------------------------------------------------------------ blocks
    def _block(self, s: C.State) -> C.Move:
        """All the blocks at once, then one move at a time."""
        if not s.blocks:
            t = C.clone(s)
            t.phase = "main"
            lanes = Lanes(t, self.w, list(s.sent))
            options = [lanes.answer(list(s.sent))[1], {}]
            for each in (0.3, 0.6, 1.2, 2.5, 60.0):
                options.append(lanes._assign(list(s.sent), each))
            scored = []
            for blocks in options:
                u = C.clone(s)
                u.blocks = dict(blocks)
                C.hold(u)
                n = worth(u, self.me, self.w)
                if u.phase != "over" and self.level.reply:
                    n += 0.5 * self._mine_next(u)
                scored.append((n, [f"block {b} {x}" for x, b in blocks.items()] + ["hold"]))
            scored.sort(key=lambda x: -x[0])
            self.plan = self._tried(s, [moves for _, moves in scored])
        while self.plan:
            m = parse(self.plan.pop(0))
            if m in C.moves(s):
                return m
        return ("hold",)

    def _mine_next(self, s: C.State) -> float:
        """What my own attack is worth from here, were it my turn."""
        t = C.clone(s)
        t.active, t.fought, t.phase, t.sent, t.blocks = self.me, False, "main", [], {}
        for r in t.seats[self.me].floor:
            r.ready, r.fresh = not r.stuck, False
        return attacks(t, self.w, 1, 0.1)[0][0]

    # ------------------------------------------------------------ the plan
    def _late(self) -> bool:
        return self.clock is not None and self.clock() >= self._until

    def _beam(self, root: C.State, width: int, depth: int) -> list[Line]:
        """Lines of building from here, the root among them, each position once."""
        me, w = self.me, self.w
        first = Line(root, (), self._look(root))
        seen = {position(root)}
        out, front = [first], [first]
        for _ in range(depth):
            if self._late():
                break
            nxt = []
            for line in front:
                twins = _twins(line.s, me)
                for m in C.moves(line.s):
                    if m[0] in _FIGHTING or len(m) > 1 and m[1] in twins:
                        continue
                    t = C.clone(line.s)
                    C.do(t, m)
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
        n = worth(s, self.me, self.w)
        if s.phase != "over" and not s.fought and s.active == self.me:
            for r, p in zip(s.seats[self.me].floor, C.powers(s, self.me)):
                if C.why_no_attack(s, r) is None:
                    n += self.w.ready * p
        return n

    def lines(self, s: C.State, most: int) -> list[list[str]]:
        """The best few ways to play the turn from this dealt position, best first."""
        if C.to_move(s)[1] == "block":
            blocks = self._block(s)
            return [[" ".join(blocks), *self.plan, "hold"]] if blocks != ("hold",) else [["hold"]]
        return [moves for _, moves in self._plans(s)[:most]]

    def _plans(self, root: C.State) -> list[tuple[float, list[str]]]:
        """Whole turns from here with what each is worth, best first."""
        lv, me = self.level, self.me
        if self.clock is not None:  # the last half of the time is for fighting the lines out
            now = self.clock()
            self._until = now + lv.seconds / 2
        if root.asks:
            lines = self._beam(root, lv.beam, max(2, lv.depth - 2))
            lines = [x for x in lines if x.moves]
        else:
            lines = self._beam(root, lv.beam, lv.depth)
        lines.sort(key=lambda x: -x.score)
        if self.clock is not None:
            self._until = now + lv.seconds * (0.6 if lv.tries else 1.0)
        found: list[tuple[float, list[str]]] = []
        some = lines[:lv.ends]
        if not root.asks and all(x.moves for x in some):  # attack first and spend it all afterwards
            some.append(next(x for x in lines if not x.moves))
        for line in some:
            if found and self._late():
                break
            s = line.s
            if s.phase == "over":
                found.append((worth(s, me, self.w), list(line.moves)))
                continue
            if s.asks:
                continue
            for _, sent, blocks in attacks(s, self.w, lv.attacks, 0.0 if lv.reply else 0.22) if not s.fought else [
                    (0.0, [], {})]:
                t = C.clone(s)
                if sent:
                    _attack(t, sent, blocks)
                n, rest = self._finish(t)
                moves = list(line.moves) + [f"send {x}" for x in sent] + (["fight"] if sent else rest + ["end"])
                found.append((n - 0.01 * len(moves), moves))
        return sorted(found, key=lambda x: -x[0])

    def _finish(self, s: C.State) -> tuple[float, list[str]]:
        """What is left to build after the attack, then the other side's turn as far as it can be seen."""
        lv, me, w = self.level, self.me, self.w
        if s.phase == "over":
            return worth(s, me, w), []
        if s.asks and s.asks[0].seat != me:
            return worth(s, me, w), []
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
                for _, sent, blocks in attacks(line.s, w, 1, 0.0):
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
            return worth(s, me, w), []
        return best

    def _after(self, s: C.State) -> float:
        """The turn ended, and the other side's best attack with what stands there now."""
        me, w = self.me, self.w
        if s.phase == "over":
            return worth(s, me, w)
        t = C.clone(s)
        C.do(t, ("end",)) if not t.sent else None
        for _ in range(4):
            if not t.asks or t.phase == "over":
                break
            C.do(t, C.moves(t)[0])
        if t.phase == "over":
            return worth(t, me, w)
        n = worth(t, me, w)
        if not self.level.reply:
            return n
        got, sent, blocks = attacks(t, w, 1, 0.12)[0]
        if sent:
            n -= max(0.0, got)
        i = 1 - me
        guards = sum(1 for r in t.seats[me].floor if r.ready and not C.shut(r))
        bare = sorted((p for r, p in zip(t.seats[i].floor, C.powers(t, i)) if C.why_no_attack(t, r) is None),
                      reverse=True)
        open_ = sum(bare[guards:]) + (4 if bare else 0)
        life = t.seats[me].life
        if open_ >= life:
            n -= w.danger * (3 + open_ - life)
        return n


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


def play_on(s: C.State, rng: random.Random, level: Level = QUICKEST) -> Optional[int]:
    """Play a dealt position to its end with a quick player on both sides, and say who won. ``s`` is used up."""
    bots = [Bot(seat, level, rng, sees=True) for seat in SEATS]
    s.log = None
    while (who := C.to_move(s)) is not None:
        C.do(s, bots[who[0]].move(s))
    return s.winner


def make(level: Level, **weights: float) -> Callable[[str, random.Random], Bot]:
    return lambda seat, rng: Bot(seat, level, rng, replace(Weights(), **weights))
