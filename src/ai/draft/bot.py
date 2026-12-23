"""The draft's opponent: it looks through the whole of its turn, and at what the answer to it would be.

On its turn it plays lines out on copies of the position (``plan``): each line ends with the best attack
(``combat.strike``), the other side's best blocks, and their best attack back; the line worth most is played. On the
other side's turn every answer it holds is played out against doing nothing. It only ever looks at copies dealt again
from what its seat may know (``core.redeal``)."""
from __future__ import annotations

import random
import time
from typing import Any, Callable, Optional

from src.ai.draft import combat
from src.ai.draft.value import DEAD, in_hand, permanent_value, value
from src.engine import draft_core as D

#: ``replies``: how many of the best lines are looked at again with the other side's next turn played out, in ``worlds``
#: deals of its hand.
LEVELS = {
    "hard": {"beam": 6, "depth": 7, "nodes": 900, "seconds": 2.5, "replies": 5, "worlds": 2},
    "regular": {"beam": 1, "depth": 4, "nodes": 60, "seconds": 0.8, "replies": 0, "worlds": 0},
}
REPLY = {"beam": 1, "depth": 4, "nodes": 40, "seconds": 0.3, "replies": 0, "worlds": 0}
PASS = D.PASS
#: What only ever answers something: never used at leisure in one's own main phase.
WAITS = {"Temur Battle Rage", "Adanto Vanguard", "Selfless Spirit", "Experiment One"}


class Mind:
    """One decision's worth of thinking for ``seat`` over copies of ``g``."""

    def __init__(self, g: D.Game, seat: int, level: dict[str, Any], dice: random.Random,
                 clock: Callable[[], float] = time.monotonic, *, dealt: bool = False):
        self.seat, self.level, self.clock, self.dice = seat, level, clock, dice
        self.known = frozenset(g.hand[seat])
        self.turn = g.turn
        self.root = D.clone(g)
        self.root.log = None
        self.root.quiet = seat
        if not dealt:
            D.redeal(self.root, seat, dice)
        self.stop_at = clock() + level["seconds"]
        self.nodes = 0
        self.lines: list[tuple[float, list[tuple], D.Game]] = []

    # ---------------------------------------------------------------- playing a copy on
    def after(self, g: D.Game, move: tuple) -> D.Game:
        h = D.clone(g)
        D.apply(h, move)
        self.nodes += 1
        return h

    def tired(self) -> bool:
        return self.nodes >= self.level["nodes"] or self.clock() > self.stop_at

    def roll(self, h: D.Game, until_main: bool) -> D.Game:
        """Play ``h`` on in place: my attack, their blocks, nobody answers. Stops at my next real decision
        (``until_main``), or else at the first main phase of the next turn."""
        turn = self.turn
        for _ in range(80):
            a = h.ask
            if a is None:
                return h
            if h.turn != turn and a.kind in ("main", "attack"):
                return h
            if a.kind == "main":
                if until_main and a.seat == self.seat:
                    return h
                D.apply(h, PASS)
            elif a.kind == "respond":
                D.apply(h, self.ninja(h) if a.window == "blocks" and a.seat == h.active else PASS)
            elif a.kind == "attack":
                D.apply(h, ("attack", self.attack(h, a.seat)))
            elif a.kind == "block":
                D.apply(h, ("block", self.block(h)))
            elif a.window == "order":
                D.apply(h, ("pick", self.order(h, a)))
            elif until_main and a.seat == self.seat and h.turn == turn:
                return h
            else:
                D.apply(h, ("pick", self.quick(h, a)))
        return h

    def attack(self, h: D.Game, seat: int) -> tuple[str, ...]:
        foe = 1 - seat
        able = D.can_attack(h, seat)
        home = combat.ready_blockers(h, seat)
        _, group, _ = combat.strike(combat.units(h, able), combat.ready_blockers(h, foe), h.life[foe], h.life[seat],
                                    (combat.next_attackers(h, foe), home), D.must_attack(h))
        ids = {u.id for u in group}
        return tuple(i for i in able if i in ids)

    def ninja(self, h: D.Game) -> tuple:
        """Attackers nobody blocked, and ninjas in hand: the best swap, or none."""
        seat, best = h.active, PASS
        swaps: dict[str, tuple] = {}
        for move in D.priority_moves(h, seat, "blocks"):
            if move[0] == "act" and h.obj[move[1]].card.acts[move[2]].swap and h.obj[move[1]].zone == "hand":
                was = swaps.get(move[1])
                if was is None or worth_back(h, move[3][0]) < worth_back(h, was[3][0]):
                    swaps[move[1]] = move
        if swaps:
            sign = 1 if seat == self.seat else -1
            best_v = sign * self.outcome(self.after(h, PASS))
            for move in swaps.values():
                v = sign * self.outcome(self.after(h, move))
                if v > best_v + 1e-6:
                    best, best_v = move, v
        return best

    def block(self, h: D.Game) -> tuple[tuple[str, str], ...]:
        foe = 1 - h.active
        able = [u for u in combat.ready_blockers(h, foe)]
        laid = combat.best_blocks(combat.units(h, h.att), able, h.life[foe], h.life[h.active]).blocks
        return laid if D.check_blocks(h, laid) is None else ()

    @staticmethod
    def order(h: D.Game, a: D.Ask) -> str:
        """Hit first what is worth most for the damage it takes, if it can be killed at all."""
        deadly = "deathtouch" in D.seen(h, a.source).kw
        done = [b for b in h.blk[a.source] if b not in a.options]
        left = D.seen(h, a.source).p - sum(1 if deadly else u.t for u in combat.units(h, done))

        def gain(u: combat.Unit) -> tuple:
            need = 1 if deadly else max(1, u.t)
            return need <= left, u.worth / need
        return max(combat.units(h, a.options), key=gain).id

    def quick(self, h: D.Game, a: D.Ask) -> Any:
        """A question on the way, answered by the position right after it (the chooser's best)."""
        options = a.options
        if len(options) == 1:
            return options[0]
        if a.window in ("cleanup", "bottom") or a.prompt in ("Discard", "Discard down to seven"):
            return self.worst(h, a)
        sign, best, best_v = 1 if a.seat == self.seat else -1, options[0], None
        for option in options[:14]:
            v = sign * value(self.after(h, ("pick", option)), self.seat, self.known)
            if best_v is None or v > best_v + 1e-9:
                best, best_v = option, v
        return best

    @staticmethod
    def worst(h: D.Game, a: D.Ask) -> str:
        """The card in hand that is missed least."""
        lands = sum(1 for i in h.bf if h.obj[i].ctl == a.seat and h.obj[i].card.land)
        held = sum(1 for i in h.hand[a.seat] if h.obj[i].card.land)

        def worth(i: str) -> float:
            card = h.obj[i].card
            if card.land:
                return 3.0 if lands + held <= 4 else 1.2 if lands + held <= 6 and held <= 1 else 0.2
            late = max(0, card.mv - lands - held - 1)
            return in_hand(card) - 0.6 * late
        cards = [i for i in a.options if i is not None]
        return min(cards, key=worth)

    # ---------------------------------------------------------------- what a position is worth
    def leaf(self, h: D.Game) -> float:
        """At the start of a main phase: the position, and the best attack of whoever's turn it is."""
        points = value(h, self.seat, self.known)
        if h.over is not None:
            return points - 0.01 * h.turn * (1 if points > 0 else -1)
        seat = h.active
        come = combat.units(h, D.can_attack(h, seat))
        if come:
            got = combat.strike(come, combat.ready_blockers(h, 1 - seat), h.life[1 - seat], h.life[seat], effort=14)[0]
            points += got if seat == self.seat else -got
        return points

    def outcome(self, h: D.Game) -> float:
        return self.leaf(self.roll(D.clone(h), False))

    def answered(self, end: D.Game, seed: int) -> float:
        """The same after the other side's whole next turn, played out in a deal of what it may hold."""
        if end.over is not None or end.active == self.seat:
            return self.leaf(end)
        h = D.clone(end)
        D.redeal(h, self.seat, random.Random(seed))
        foe = Mind(h, 1 - self.seat, REPLY, self.dice, self.clock, dealt=True)
        foe.plan()
        return self.leaf(max(foe.lines, key=lambda e: e[0])[2])

    # ---------------------------------------------------------------- my turn
    def plan(self) -> list[tuple]:
        """The moves of the best line found from here, first to last. ``lines`` keeps every line tried, by its points."""
        level = self.level
        start = self.root
        best_line: list[tuple] = [PASS]
        best = None
        frontier: list[tuple[float, D.Game, list[tuple]]] = [(0.0, start, [])]
        seen_before: set = set()
        for _ in range(level["depth"]):
            grown: list[tuple[float, D.Game, list[tuple]]] = []
            for _, g, line in frontier:
                for move in self.worth_trying(g):
                    if self.tired() and best is not None:
                        break
                    h = self.roll(self.after(g, move), True)
                    mark = signature(h)
                    if mark in seen_before:
                        continue
                    seen_before.add(mark)
                    end = self.roll(D.clone(h), False)
                    score = self.leaf(end) - 0.02 * len(line)
                    way = line + [move]
                    self.lines.append((score, way, end))
                    if best is None or score > best + 1e-6 or (move == PASS and score > best - 0.05 and not line):
                        best, best_line = score, way
                    if h.over is None and h.ask is not None and h.ask.seat == self.seat and h.turn == start.turn:
                        grown.append((score, h, way))
            if not grown or self.tired():
                break
            grown.sort(key=lambda e: -e[0])
            frontier = grown[:level["beam"]]
        return self.weighed(best_line, best) if level["replies"] and best is not None and abs(best) < DEAD else best_line

    def weighed(self, line: list[tuple], score: float) -> list[tuple]:
        """The best of the best few lines once the other side has had its next turn."""
        few: dict[tuple, tuple[float, list[tuple], D.Game]] = {}
        for entry in sorted(self.lines, key=lambda e: -e[0]):
            if len(few) >= self.level["replies"] or entry[0] < score - 6:
                break
            few.setdefault(signature(entry[2]), entry)
        if len(few) < 2:
            return line
        seeds = [self.dice.getrandbits(32) for _ in range(self.level["worlds"])]
        best, best_v = line, None
        for first, way, end in few.values():
            v = 0.3 * first + sum(self.answered(end, seed) for seed in seeds) / len(seeds)
            if best_v is None or v > best_v + 1e-6:
                best, best_v = way, v
            if self.clock() > self.stop_at + 0.5:
                break
        return best

    def worth_trying(self, g: D.Game) -> list[tuple]:
        a = g.ask
        if a.kind not in ("main", "respond"):
            return [("pick", o) for o in a.options]
        moves = [m for m in sensible(g, a.seat, D.priority_moves(g, a.seat)) if not waits(g, m)]
        lands = sorted((m for m in moves if m[0] == "land"), key=lambda m: missed(g, a.seat, m[1]))
        return [PASS] + lands + [m for m in moves if m[0] != "land"]     # the first of two equal lines is played

    def attack_after(self, line: list[tuple]) -> list[tuple]:
        """The attack this line leads to, when it ends by going to combat."""
        h = D.clone(self.root)
        for n, move in enumerate(line):
            if h.ask is None or move not in D.moves(h):
                return []
            D.apply(h, move)
            if n < len(line) - 1:
                self.roll(h, True)
        while h.ask is not None and h.turn == self.turn and h.ask.kind != "attack" and h.ask.seat == self.seat and h.step != "main2":
            D.apply(h, PASS if h.ask.kind in ("main", "respond") else ("pick", self.quick(h, h.ask)))
        if h.ask is None or h.turn != self.turn or h.ask.kind != "attack" or line[-1] != PASS:
            return []
        return [("attack", self.attack(h, self.seat))]

    # ---------------------------------------------------------------- the other side's spell is on the stack
    def answer(self, moves: list[tuple]) -> tuple:
        """An answer now, if it beats letting the thing happen and answering afterwards just as well."""
        g = self.root
        let = self.after(g, PASS)
        best, best_v = PASS, self.outcome(let)
        for move in moves:
            now = self.outcome(self.after(g, move)) - 0.35
            if now <= best_v + 1e-6 and best == PASS:
                continue
            later = self.later(let, move)
            if now > max(best_v, later) + 1e-6:
                best, best_v = move, now
            if self.clock() > self.stop_at:
                break
        return best

    def later(self, let: D.Game, move: tuple) -> float:
        """The same answer once the thing has happened, if it can still be given."""
        a = let.ask
        if a is None or let.turn != self.turn or let.stack or a.kind not in ("main", "respond", "attack", "block"):
            return float("-inf")
        h = D.clone(let)
        h.ask = D.Ask(self.seat, "respond", window="stack")
        if move not in D.priority_moves(h, self.seat):
            return float("-inf")
        try:
            D.apply(h, move)
        except ValueError:
            return float("-inf")
        return self.outcome(h) - 0.35

    # ---------------------------------------------------------------- one answer among several
    def best_of(self, moves: list[tuple], care: float = 0.0) -> tuple:
        """The move whose played-out position is worth most; the first one keeps a tie, and ``care`` on top."""
        best, best_v = moves[0], None
        for n, move in enumerate(moves):
            v = self.outcome(self.after(self.root, move)) - (care if n else 0.0)
            if best_v is None or v > best_v + 1e-6:
                best, best_v = move, v
            if self.clock() > self.stop_at:
                break
        return best


def worth_back(g: D.Game, oid: str) -> float:
    """What a creature loses by going back to hand: what it is here, less what it is there."""
    o = g.obj[oid]
    return permanent_value(g, o, D.seen(g, oid)) - (0.0 if o.token else in_hand(o.card))


def waits(g: D.Game, move: tuple) -> bool:
    name = g.obj[move[1]].card.name
    if move[0] == "act":
        return name in WAITS
    return move[0] == "cast" and (name in WAITS or (name == "Valorous Stance" and move[6] == 0)) and not g.obj[move[1]].card.creature


def signature(h: D.Game) -> tuple:
    """Two orders of the same plays come to one position."""
    a = h.ask
    return (h.step, h.turn, a.kind if a else "", a.source if a else "", tuple(a.options) if a and a.kind == "target" else len(a.options) if a else 0,
            tuple(h.life), tuple(sorted(h.hand[0])), tuple(sorted(h.hand[1])), h.pool,
            tuple(sorted((i, (o := h.obj[i]).tapped, o.plus, o.ep, o.et, o.dmg, o.att or "", o.ctl) for i in h.bf)),
            len(h.grave[0]), len(h.grave[1]), len(h.lib[0]), len(h.lib[1]), len(h.exile))


def sensible(g: D.Game, seat: int, moves: list[tuple]) -> list[tuple]:
    """Without the aims nobody would choose: harm on one's own, help on the other's, more X than it takes."""
    out = []
    for move in moves:
        kind = move[0]
        if kind == "cast":
            card = g.obj[move[1]].card
            specs = (card.aura,) if card.aura is not None else card.modes[move[6]].specs if card.modes else ()
            refs, x = move[3], move[4]
        elif kind == "act":
            card = g.obj[move[1]].card
            specs, refs, x = card.acts[move[2]].specs, move[3], 0
        else:
            out.append(move)
            continue
        silly = False
        for spec, ref in zip(specs, refs):
            if ref is None or spec.where != "bf":
                continue
            own = D.seat_of(ref) == seat if D.is_player(ref) else g.obj[ref].ctl == seat
            if own != spec.good:
                silly = True
                break
        if silly:
            continue
        if x and refs and refs[0] is not None and card.cost.x == 1:
            ref = refs[0]
            need = g.life[D.seat_of(ref)] if D.is_player(ref) else max(1, D.seen(g, ref).t - g.obj[ref].dmg)
            most = max(m[4] for m in moves if m[0] == "cast" and m[1] == move[1] and m[3] == refs)
            if x != min(need, most):
                continue
        elif x and card.cost.x == 2:
            if x != max(m[4] for m in moves if m[0] == "cast" and m[1] == move[1]):
                continue
        out.append(move)
    return out


def missed(g: D.Game, seat: int, land: str) -> tuple[int, int]:
    """Which land to play first, least first: the one whose colour the cards in hand still lack, then the one there is
    least of."""
    have = [c for i in g.bf if g.obj[i].ctl == seat and g.obj[i].card.land for c in g.obj[i].card.taps]
    lack = 0
    for c in g.obj[land].card.taps:
        want = max((sum(pip == c for pip in g.obj[i].card.cost.pips) for i in g.hand[seat]), default=0)
        lack = max(lack, want - have.count(c))
    return -lack, min((have.count(c) for c in g.obj[land].card.taps), default=9)


def land_first(g: D.Game, line: list[tuple]) -> list[tuple]:
    """The same turn with its land played before anything else, if it is in hand by now."""
    lands = [m for m in line if m[0] == "land" and m[1] in g.hand[g.ask.seat]]
    return lands + [m for m in line if m not in lands]


# ---------------------------------------------------------------- the seat
def keep(g: D.Game, seat: int, taken: int) -> bool:
    hand = [g.obj[i].card for i in g.hand[seat]]
    lands = [c for c in hand if c.land]
    makes = {c for land in lands for c in land.taps}
    early = sum(1 for c in hand if not c.land and c.mv <= 3 and all(any(x in makes for x in pip) for pip in c.cost.pips))
    if taken >= 2:
        return True
    if taken == 1:
        return 2 <= len(lands) <= 5
    return 3 <= len(lands) <= 4 or (len(lands) == 2 and early >= 2) or (len(lands) == 5 and early >= 1)


class Player:
    """Plays one seat of a core game. ``move(g)`` answers the open question."""

    def __init__(self, seat: int, level: str | dict[str, Any], dice: random.Random,
                 clock: Callable[[], float] = time.monotonic):
        self.seat, self.dice, self.clock = seat, dice, clock
        self.level = LEVELS[level] if isinstance(level, str) else level
        self.line: list[tuple] = []     # what is left of the plan
        self.mark: tuple = ()

    def move(self, g: D.Game) -> tuple:
        a = g.ask
        if a.kind == "mulligan":
            return ("keep",) if keep(g, self.seat, g.mull[1]) else ("mulligan",)
        if len(a.options) == 1:
            return ("pick", a.options[0])
        mind = Mind(g, self.seat, self.level, self.dice, self.clock)
        if a.kind == "attack":
            return self.attack(g, mind)
        if a.kind == "block":
            return self.block(g, mind)
        if a.window == "order":
            return ("pick", mind.order(g, a))
        if a.window in ("cleanup", "bottom") or a.prompt == "Discard":
            return ("pick", mind.worst(g, a))
        if a.kind == "respond":
            moves = sensible(g, self.seat, D.priority_moves(g, self.seat))
            if not moves:
                return PASS
            return mind.answer(moves) if a.window == "stack" else mind.best_of([PASS] + moves, care=0.35)
        if g.active == self.seat and g.step in ("main1", "main2"):
            return self.main(g, mind)
        return mind.best_of([("pick", o) for o in a.options])

    def main(self, g: D.Game, mind: Mind) -> tuple:
        mark = (g.turn, g.peeks[self.seat], len(g.hand[1 - self.seat]))
        if self.line and self.mark == mark:
            legal = D.moves(g)
            if self.line[0] in legal:
                return self.line.pop(0)
        self.line, self.mark = land_first(g, mind.plan()), mark
        if not any(m[0] == "land" for m in self.line) and (land := self.spare_land(g)):
            return land
        return self.line.pop(0)

    def spare_land(self, g: D.Game) -> Optional[tuple]:
        """A land in hand that could lie on the table goes there."""
        return min((m for m in D.moves(g) if m[0] == "land"), key=lambda m: missed(g, self.seat, m[1]), default=None)

    def attack(self, g: D.Game, mind: Mind) -> tuple:
        able = D.can_attack(g, self.seat)
        must = D.must_attack(g)
        first = mind.attack(mind.root, self.seat)
        tries = [first]
        for other in (tuple(must), tuple(able), tuple(i for i in first if i in must or i != (first or (None,))[0])):
            if other not in tries and D.check_attack(g, other) is None:
                tries.append(other)
        return mind.best_of([("attack", t) for t in tries], care=0.1)

    def block(self, g: D.Game, mind: Mind) -> tuple:
        first = mind.block(mind.root)
        tries = [first] + [t for t in ((),) if t != first]
        for n in range(len(first)):
            fewer = first[:n] + first[n + 1:]
            if fewer not in tries and D.check_blocks(g, fewer) is None:
                tries.append(fewer)
        return mind.best_of([("block", t) for t in tries], care=0.1)


def best_lines(g: D.Game, seat: int, dice: random.Random, clock: Callable[[], float], seconds: float,
               most: int = 7) -> list[list[tuple]]:
    """The best few lines for a seat's open question that do different things, best first; a line that goes to combat
    ends with its attack."""
    a = g.ask
    if a is None or a.seat != seat:
        return []
    player = Player(seat, "hard", dice, clock)
    if a.kind != "main":
        return [[player.move(g)]]
    mind = Mind(g, seat, LEVELS["hard"] | {"seconds": seconds}, dice, clock)
    met: set[frozenset] = set()
    out = []
    for line in [land_first(g, mind.plan())] + [line for _, line, _ in sorted(mind.lines, key=lambda e: -e[0])]:
        if PASS in line:
            line = line[:line.index(PASS)]
        does = frozenset(m for m in line if m[0] != "land")
        if does in met:
            continue
        met.add(does)
        attack = mind.attack_after(line + [PASS]) if g.step == "main1" else []
        out.append(line + [PASS] + attack if attack or not line else line)
        if len(out) >= most:
            break
    return out
