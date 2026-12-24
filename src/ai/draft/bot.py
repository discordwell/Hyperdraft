"""The draft's opponent: it looks through the whole of its turn, and at what the answer to it would be.

On its turn it plays lines out on copies of the position (``plan``): each line ends with the best attack
(``combat.strike``), the other side's best blocks, and their best attack back; the line worth most is played. On the
other side's turn every answer it holds is played out against doing nothing. It only ever looks at copies dealt again
from what its seat may know (``core.redeal``)."""
from __future__ import annotations

import random
import re
import time
from typing import Any, Callable, Optional

from src.ai.draft import combat
from src.ai.draft.value import DEAD, in_hand, permanent_value, value
from src.engine import draft_core as D

#: ``near``: it does not see what its attack leaves open, nor the other side's next attack at all.
#: ``replies``: how many of the best lines are looked at again with the other side's next turn played out, in ``worlds``
#: deals of its hand. ``certain`` and ``ahead``: how many positions ``sure`` looks at for a win this turn, and for theirs
#: in the next. ``swaps``: after how many positions no ninja is swapped in any more. After each the next one may come, and
#: the one sent home too: four of them and fourteen lands were a quarter of a million.
LEVELS = {
    "hard": {"beam": 6, "depth": 7, "nodes": 900, "seconds": 2.5, "replies": 5, "worlds": 2, "plays": 0, "lines": 6, "trust": 6,
             "surely": 9.0, "turns": 40, "certain": 450, "ahead": 400, "swaps": 15_000},
    "regular": {"beam": 1, "depth": 4, "nodes": 60, "seconds": 0.8, "replies": 0, "worlds": 0, "near": True, "certain": 40, "swaps": 15_000},
}
#: Positions looked at whatever the clock says, as many as Regular looks at: on a busy machine the turn is finished as Regular
#: would finish it, and not given away.
ANYWAY = 60
REPLY = {"beam": 1, "depth": 4, "nodes": 40, "seconds": 0.3, "replies": 0, "worlds": 0, "swaps": 1_500}
PASS = D.PASS
MORE = 16       # blocks with one guard more that are played out
#: Questions about a card on top of the library, and what it has to be worth (``wanted``) to stay there.
LOOKED = ("Scry", "Explore", "Which on top?")
DRAWN = 1.3
#: What only ever answers something: never used at leisure in one's own main phase.
LIFE_FOR_A_BODY = re.compile(r"Sacrifice.*: gain .*life$")
WAITS = {"Temur Battle Rage", "Adanto Vanguard", "Selfless Spirit", "Experiment One", "Falkenrath Aristocrat"}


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
            self.root.comes = None if level.get("near") else Comes(seat, self.known)
        self.stop_at = clock() + level["seconds"]
        self.nodes = 0
        self.lines: list[tuple[float, list[tuple], D.Game]] = []
        self.struck: dict[tuple, Any] = {}      # attacks worked out already: most lines come to the same ones

    # ---------------------------------------------------------------- playing a copy on
    def after(self, g: D.Game, move: tuple) -> D.Game:
        h = D.clone(g)
        D.apply(h, move)
        self.nodes += 1
        return h

    def tired(self) -> bool:
        return self.nodes >= self.level["nodes"] or self.late()

    def late(self) -> bool:
        return self.nodes >= ANYWAY and self.clock() > self.stop_at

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

    def strike(self, att: list[combat.Unit], able: list[combat.Unit], life: int, my_life: int, back: Optional[tuple] = None,
               must: tuple = (), effort: int = 40) -> tuple[float, tuple[combat.Unit, ...], Any]:
        """``combat.strike``, once for the same creatures and lives."""
        mark = (drawn(att), drawn(able), life, my_life, None if back is None else (drawn(back[0]), drawn(back[1])), must, effort)
        got = self.struck.get(mark)
        if got is None:
            got = self.struck[mark] = combat.strike(att, able, life, my_life, back, must, effort)
        return got

    def attack(self, h: D.Game, seat: int) -> tuple[str, ...]:
        foe = 1 - seat
        able = D.can_attack(h, seat)
        home = combat.ready_blockers(h, seat)
        back = None if self.level.get("near") else (combat.next_attackers(h, foe), home)
        _, group, _ = self.strike(combat.units(h, able), combat.ready_blockers(h, foe), h.life[foe], h.life[seat], back,
                                  tuple(D.must_attack(h)))
        ids = {u.id for u in group}
        return tuple(i for i in able if i in ids)

    def ninja(self, h: D.Game) -> tuple:
        """Attackers nobody blocked, and ninjas in hand: the best swap, or none. None either once it has looked enough."""
        seat, best = h.active, PASS
        if self.swapped():
            return PASS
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
                if self.swapped():
                    break
                v = sign * self.outcome(self.after(h, move))
                if v > best_v + 1e-6:
                    best, best_v = move, v
        return best

    def swapped(self) -> bool:
        return self.nodes >= self.level["swaps"] or self.late()

    def block(self, h: D.Game) -> tuple[tuple[str, str], ...]:
        if not self.level.get("near"):
            return combat.defence(h)
        foe = 1 - h.active
        laid = combat.best_blocks(combat.units(h, h.att), combat.ready_blockers(h, foe), h.life[foe], h.life[h.active]).blocks
        return laid if D.check_blocks(h, laid) is None else ()

    def others(self, first: tuple) -> list[tuple]:
        """Blocks with one guard more than ``first``, for playing out: the sums on paper miss what a fight sets off."""
        g = self.root
        free = [u.id for u in combat.ready_blockers(g, self.seat) if all(u.id != b for b, _ in first)]
        more = [(*first, (b, u.id)) for u in sorted(combat.units(g, g.att), key=lambda u: -u.worth) for b in free]
        return [laid for laid in more if D.check_blocks(g, laid) is None][:MORE]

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
        """A question on the way, answered by the position right after it (the chooser's best). Where one may stop choosing,
        another one has to be worth more than that."""
        best, looked = picked(h, a, self.seat, self.known)
        self.nodes += looked
        return best

    @staticmethod
    def enough(h: D.Game, a: D.Ask) -> D.Game:
        """``h`` with nothing more chosen, where the same is asked again."""
        while (b := h.ask) is not None and (b.seat, b.kind, b.prompt) == (a.seat, a.kind, a.prompt) and None in b.options:
            D.apply(h, ("pick", None))
        return h

    @staticmethod
    def worst(h: D.Game, a: D.Ask) -> str:
        """The card in hand that is missed least."""
        return min([i for i in a.options if i is not None], key=lambda i: wanted(h, a.seat, i))

    @staticmethod
    def looked_at(h: D.Game, a: D.Ask) -> Any:
        """Whether the card on top is one to draw, or which of several and which sooner."""
        if a.prompt == "Which on top?":
            return max(a.options, key=lambda i: wanted(h, a.seat, i))
        if a.options[0][0] == "scry":
            seen = {i: wanted(h, a.seat, i) for i in a.options[0][1]}
            order = sorted((i for i in seen if seen[i] >= DRAWN), key=lambda i: -seen[i])
            return next(o for o in a.options if [D.alike(h, i) for i in o[1]] == [D.alike(h, i) for i in order])
        stay, away = a.options
        return stay if wanted(h, a.seat, stay[1]) >= DRAWN else away

    # ---------------------------------------------------------------- what a position is worth
    def leaf(self, h: D.Game) -> float:
        """At the start of a main phase: the position, and the best attack of whoever's turn it is."""
        points = value(h, self.seat, self.known)
        if h.over is not None:
            return points - 0.01 * h.turn * (1 if points > 0 else -1)
        seat = h.active
        if seat != self.seat and self.level.get("near"):
            return points
        come = combat.units(h, D.can_attack(h, seat))
        if come:
            got = self.strike(come, combat.ready_blockers(h, 1 - seat), h.life[1 - seat], h.life[seat], effort=14)[0]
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
        foe.struck = self.struck
        foe.plan()
        return self.leaf(max(foe.lines, key=lambda e: e[0])[2])

    # ---------------------------------------------------------------- my turn
    def plan(self) -> list[tuple]:
        """The moves of the best line found from here, first to last. ``lines`` keeps every line tried, by its points."""
        level = self.level
        start = self.root
        best_line: list[tuple] = [PASS]
        best: Optional[float] = None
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
            return [("pick", o) for o in answers(g, a)]
        moves = self.spared(g, [m for m in sensible(g, a.seat, D.priority_moves(g, a.seat)) if not waits(g, m)])
        lands = sorted((m for m in moves if m[0] == "land"), key=lambda m: missed(g, a.seat, m[1]))
        return [PASS] + lands + [m for m in moves if m[0] != "land"]     # the first of two equal lines is played

    def spared(self, g: D.Game, moves: list[tuple]) -> list[tuple]:
        """``moves`` without a body given up for nothing but life (Ravenous Baloth, Bottle Gnomes), as long as the seat would
        live without it and the body stay: that can be done just as well when it is needed (2026-12-24, seen on Hard)."""
        buys = {m: bodies for m in moves if (bodies := self.given(g, m))}
        if not buys:
            return moves
        let = self.roll(self.after(g, PASS), False)
        if let.over == 1 - self.seat:
            return moves
        stays = {i for i in let.bf if let.obj[i].ctl == self.seat}
        return [m for m in moves if m not in buys or buys[m] - stays]

    def given(self, g: D.Game, move: tuple) -> frozenset[str]:
        """The bodies of which ``move`` turns one into life, and into nothing else; none for any other move."""
        if move[0] != "act" or not LIFE_FOR_A_BODY.match(g.obj[move[1]].card.acts[move[2]].label):
            return frozenset()
        h = self.after(g, move)
        paid = frozenset(g.bf) - frozenset(h.bf)
        if h.ask is not None and h.ask.kind == "choice" and h.ask.seat == self.seat:        # which of them
            paid = frozenset(h.ask.options)
            D.apply(h, ("pick", h.ask.options[0]))
        end = self.settled(h)
        foe = 1 - self.seat
        same = end.life[foe] == g.life[foe] and len(end.hand[self.seat]) == len(g.hand[self.seat]) and set(end.bf) < set(g.bf) and all(
            end.obj[i].plus == g.obj[i].plus for i in end.bf)
        return paid if same else frozenset()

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
        let = self.settled(self.after(g, PASS))
        best, best_v = PASS, self.outcome(let)
        for move in moves:
            now = self.outcome(self.after(g, move)) - 0.35
            if now <= best_v + 1e-6 and best == PASS:
                continue
            later = self.later(let, move)
            if now > max(best_v, later) + 1e-6:
                best, best_v = move, now
            if self.late():
                break
        return best

    def settled(self, h: D.Game) -> D.Game:
        """``h`` once everything on the stack has happened, what a creature does as it enters too; nobody answers."""
        for _ in range(20):
            a = h.ask
            if a is None or not h.stack or h.turn != self.turn:
                break
            D.apply(h, PASS if a.kind in ("main", "respond") else ("pick", self.quick(h, a)))
        return h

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
    def ranked(self, moves: list[tuple], care: float = 0.0) -> list[tuple[float, tuple]]:
        """The moves by what the position each leads to is worth, best first; ``care`` is the first one's lead. When
        several win, or all lose, the one that gives up least on the way."""
        out = []
        for n, move in enumerate(moves):
            h = self.after(self.root, move)
            v = self.outcome(h) - (care if n else 0.0)
            out.append((round(v + 0.002 * value(h, self.seat, self.known) if abs(v) > DEAD else v, 6), move))
            if self.late():
                break
        return sorted(out, key=lambda e: -e[0])


class Comes:
    """What comes with a blow, as the rules carry it out on a copy: what a creature's hit brings its side beside the damage
    (a card drawn), and what its side gets for its death (a thing stolen; a card, for a point of life). Worked out once for
    each creature while the same ones listen for it."""

    def __init__(self, seat: int, known: frozenset):
        self.seat, self.known = seat, known
        self.met: dict[tuple, float] = {}

    def __call__(self, g: D.Game, units: list[combat.Unit]) -> None:
        hits: list[str] = []
        dies: list[str] = []
        for i in g.bf:
            on = g.obj[i].card.on
            if on:
                if "hits player" in on or "combat hits" in on:
                    hits.append(i)
                if "dies" in on:
                    dies.append(i)
        for u in units if hits or dies else ():
            if hits:
                u.hit = self.worth(g, u, False, hits)
            if dies:
                u.worth = max(0.1, u.worth - self.worth(g, u, True, dies))

    def worth(self, g: D.Game, u: combat.Unit, death: bool, heard: list[str]) -> float:
        ctl = g.obj[u.id].ctl
        mark = (u.id, ctl, death, tuple(heard))
        got = self.met.get(mark)
        if got is None:
            got = self.met[mark] = (1 if ctl == self.seat else -1) * self.brings(g, u, ctl, death)
        return got

    def brings(self, g: D.Game, u: combat.Unit, ctl: int, death: bool) -> float:
        h = at_rest(g)
        before = value(h, self.seat, self.known)
        if death:
            D.leave_all(h, [u.id], "grave", why="dies")
            before -= (1 if ctl == self.seat else -1) * u.worth
        else:
            D.emit(h, "hits player", {"o": h.obj[u.id], "id": u.id, "seat": 1 - ctl, "n": max(1, u.p), "combat": True})
            D.emit(h, "combat hits", {"ids": (u.id,), "seat": 1 - ctl})
        if not h.pending:
            return 0.0
        D.advance(h)
        for _ in range(20):
            a = h.ask
            if a is None or h.turn != g.turn or a.kind == "main" and not h.stack:
                break
            D.apply(h, PASS if a.kind in ("main", "respond") else ("pick", picked(h, a, self.seat, self.known)[0]))
        return value(h, self.seat, self.known) - before


def at_rest(g: D.Game) -> D.Game:
    """A copy with nothing under way, where nobody answers and nobody is about to lose: what a blow brings, and not whether
    it ends the match."""
    h = D.clone(g)
    h.ask, h.stack, h.pending, h.att, h.blk, h.step, h.passed = None, [], [], [], {}, "main2", 0
    h.quiet, h.comes, h.life = -1, None, [max(n, 10) for n in h.life]
    return h


def picked(h: D.Game, a: D.Ask, seat: int, known: frozenset) -> tuple[Any, int]:
    """The chooser's best answer by the position right after it, worked out for ``seat``, and how many it looked at."""
    if a.prompt in LOOKED:
        return Mind.looked_at(h, a), 0
    options = answers(h, a)
    if len(options) == 1:
        return options[0], 0
    if a.window in ("cleanup", "bottom") or a.prompt in ("Discard", "Discard down to seven"):
        return Mind.worst(h, a), 0
    sign, best, best_v = 1 if a.seat == seat else -1, options[0], None
    for option in options[:14]:
        c = D.clone(h)
        D.apply(c, ("pick", option))
        v = sign * value(Mind.enough(c, a), seat, known)
        if best_v is None or v > best_v + 1e-9:
            best, best_v = option, v
    return best, min(14, len(options))


def answers(g: D.Game, a: D.Ask) -> list[Any]:
    """What may be said to a question, for the first of equals to be taken: one's own tapped land, which is a mana back;
    nothing at all; what stands on the side the ability is meant for; the other side. What helps goes to the other side
    only where being aimed at hurts."""
    it = next((it for it in g.pending if it.ctl == a.seat and len(it.tg) < len(it.specs)), None) if a.window == "trigger" else None
    if it is None:
        return sorted(a.options, key=lambda o: o is not None)
    good = it.specs[len(it.tg)].good

    def place(option: Any) -> int:
        if option is None or option not in g.obj:
            return 1 if option is None else 2
        o = g.obj[option]
        if o.ctl == a.seat and o.tapped and o.card.land:
            return 0
        return 2 if (o.ctl == a.seat) == good else 3
    order = sorted(a.options, key=place)
    return [o for o in order if not good or place(o) < 3 or "targeted" in g.obj[o].card.on] or order


def wanted(g: D.Game, seat: int, oid: str) -> float:
    """What this card is worth in hand to a seat with these lands on the table and in hand."""
    lands = sum(1 for i in g.bf if g.obj[i].ctl == seat and g.obj[i].card.land)
    held = sum(1 for i in g.hand[seat] if g.obj[i].card.land)
    card = g.obj[oid].card
    if card.land:
        return 3.0 if lands + held <= 4 else 1.2 if lands + held <= 6 and held <= 1 else 0.2
    return in_hand(card) - 0.6 * max(0, card.mv - lands - held - 1)


def drawn(units: list[combat.Unit]) -> tuple:
    """All that a fight on paper depends on."""
    return tuple([(u.id, u.p, u.t, u.f, u.worth) for u in units])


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
