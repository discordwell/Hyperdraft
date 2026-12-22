"""How the bot looks for its turn: a wide, shallow search through the moves of one turn, in several worlds.

A world is the game with everything the seat cannot see dealt again. ``look(world, me, ...)`` follows the best few
dozen positions move by move until the turn is over, and gives for each first move the best it led to. The best ends
are then met with the other seat's own best turn (a narrower search of the same kind), so a turn that leaves a prize
standing is worth less than one that does not.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Callable, Optional

from src.ai.pokemon.port import PORT, Move
from src.ai.pokemon.value import FACTS, LORE, Value, known, lack
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Game, Mon

WON = 100.0
_Z = [random.Random(7).getrandbits(61) for _ in range(400)]


@dataclass
class Effort:
    worlds: int
    width: int  # positions kept at each step
    nodes: int  # positions looked at in one world
    inner: int = 2  # ways to answer a card's questions that are kept
    ends: int = 0  # how many ends are met with the other seat's turn
    reply_width: int = 0
    reply_nodes: int = 0
    ahead: int = 1  # turns played on from there: the reply, then on for both


# ---------------------------------------------------------------- positions that are the same
def mon_key(g: Game, m: Mon) -> int:
    k = known(g, m)
    if k.key is None:
        cards = g.cards
        k.key = hash((k.card.n, sum([_Z[cards[e].n] for e in m.energy]), cards[m.tool].n if m.tool else 0, m.damage,
                      m.status, m.came if m.came == g.turn else 0, m.grew if m.grew == g.turn else 0,
                      m.used if m.used == g.turn else 0, len(m.cards), m.marks))
    return k.key


def key(g: Game) -> tuple:
    cards = g.cards
    parts = []
    for s in g.seats:
        parts.append((mon_key(g, s.active) if s.active is not None else None,
                      sum([mon_key(g, m) for m in s.bench]), sum([_Z[cards[c].n] for c in s.hand]), len(s.hand),
                      sum([_Z[cards[c].n] for c in s.discard]), len(s.prizes), s.attached, s.supporter, s.stadium,
                      s.stadium_used, s.retreated, s.once, s.boost))
    a = g.asked
    return (parts[0], parts[1], cards[g.stadium[0]].n if g.stadium else 0, g.turn, g.phase, g.again, g.over,
            (a.seat, a.options, a.data) if a is not None else None)


# ---------------------------------------------------------------- moves worth a look
def wanted(g: Game, me: int, m: Mon, letter: str) -> bool:
    """Whether an Energy of this kind does anything for it."""
    card = g.face(m)
    have = "".join(g.letters(m))
    if card.name == "Chien-Pao ex" and letter == "W":
        return True
    if card.name == "Munkidori" and letter == "D":
        return "D" not in have
    if any(lack(have + letter, cost) < lack(have, cost) for cost in LORE.costs[card.n]):
        return True
    return m is g.seats[me].active and len(have) < g.retreat_cost(m)


def throwing(g: Game, listed: list[Move]) -> list[Move]:
    """Hail Blade's Energy: as many as it takes to Knock Out and no more, those that are missed least first."""
    me = g.asked.seat
    mons, target = g.seats[me].mons(), g.seats[1 - me].active
    thrown = g.asked.data[0]
    left = g.left(target)
    enough = thrown and g.dealt(me, mons[0], target, 60 * thrown) >= left
    if enough:
        return [("stop",)]
    least = max((m for m in listed if m[0] == "pick"),
                key=lambda m: next(len(x.energy) - 3 * (x is mons[0]) for x in mons if m[1] in x.energy))
    if thrown and g.dealt(me, mons[0], target, 60 * (thrown + sum(g.letters(x).count("W") for x in mons))) < left:
        return [least, ("stop",)]
    return [least]


def options(g: Game, value: Optional[Value] = None) -> list[Move]:
    """The moves that may matter: of targets that are alike only the first, and no Energy where it does nothing."""
    a = g.asked
    if a is not None and a.source == "Hail Blade":
        return throwing(g, C.moves(g))
    listed = PORT.moves(g)
    if a is not None:
        if a.kind == "discard" and value is not None and len(listed) > 4:  # what is held least dear
            w, cards = value.w, g.cards
            return sorted(listed, key=lambda m: w[FACTS.held[cards[m[1]].n]] if m[0] == "pick" else 9.0)[:4]
        if a.where != "play" or len(listed) < 3:
            return listed
        seen: set = set()
        out = []
        for move in listed:
            if move[0] == "pick":
                m = g.mon(move[1])
                k = (mon_key(g, m), m is g.seats[g.owner(m.id)].active, g.owner(m.id))
                if k in seen:
                    continue
                seen.add(k)
            out.append(move)
        return out
    me = g.mover
    s = g.seats[me]
    seen = set()
    out = []
    psychic = None
    for move in listed:
        what = move[0]
        if what in ("energy", "evolve", "play", "ability") and len(move) > 2:
            m = g.mon(move[2])
            if what == "energy" and not wanted(g, me, m, g.cards[move[1]].type):
                continue
            if what == "ability":
                name = g.face(g.mon(move[1])).ability.name
                if name == "Super Cold":
                    if not wanted(g, me, m, "W"):
                        continue
                elif name == "Psychic Embrace":
                    if g.face(m).name not in ("Drifloon", "Scream Tail") and not wanted(g, me, m, "P"):
                        continue
                k = (what, name, mon_key(g, m), m is s.active or m is g.seats[1 - me].active)
            else:
                k = (what, g.cards[move[1]].n, mon_key(g, m), m is s.active or m is g.seats[1 - me].active)
            if k in seen:
                continue
            seen.add(k)
        elif what == "ability":
            m = g.mon(move[1])
            k = (what, mon_key(g, m), m is s.active)
            if k in seen:
                continue
            seen.add(k)
        elif what == "retreat":
            m = g.mon(move[1])
            k = (what, mon_key(g, m), tuple(sorted(g.cards[e].n for e in move[2:])))
            if k in seen:
                continue
            seen.add(k)
        out.append(move)
    return out


# ---------------------------------------------------------------- the search
EMPTY_HANDED = 20.0  # off a turn that pays a Pokémon's last Energy to retreat and then does not attack


def turn_passed(g: Game, me: int) -> bool:
    return g.mover != me and g.asked is None


def settle(g: Game, me: int, value: Value) -> None:
    """The other seat's answers inside ``me``'s search: the one that looks best to it."""
    while not g.over and g.asked is not None and g.asked.seat != me:
        moves = PORT.moves(g)
        if len(moves) == 1:
            C.make(g, moves[0])
            continue
        best = None
        for move in moves:
            child = g.copied()
            C.make(child, move)
            v = score(child, 1 - me, value)
            if best is None or v > best[0]:
                best = v, move
        C.make(g, best[1])


def score(g: Game, me: int, value: Value) -> float:
    if g.over:
        return 0.0 if g.winner is None else WON - g.turn * 0.01 if g.winner == me else -WON + g.turn * 0.01
    return value(g, me)


class Node:
    __slots__ = ("g", "line", "sure", "roots", "score", "over", "skip", "owes")

    def __init__(self, g: Game, line: tuple[Move, ...], sure: int, roots: set[Move], score: float, over: bool,
                 owes: bool = False, skip: frozenset = frozenset()):
        self.g, self.line, self.roots, self.score, self.over, self.owes = g, line, roots, score, over, owes
        self.sure = sure  # how many moves of the line come before the seat is shown something, that one included
        self.skip = skip  # moves whose place is before the last one taken: that order is looked at elsewhere


class Search:
    """One turn of one seat in one world."""

    def __init__(self, me: int, value: Value, nodes: int, inner: int, late: Optional[Callable[[], bool]] = None):
        self.me, self.value, self.nodes, self.inner, self.late = me, value, nodes, inner, late
        self.spent = 0
        self.seen: dict[tuple, Node] = {}

    def full(self) -> bool:
        return self.spent >= self.nodes or (self.late is not None and self.late())

    def step(self, node: Node, move: Move) -> Node:
        """One move further, the other seat's answers to it included."""
        self.spent += 1
        me = self.me
        g = node.g.copied()
        owes = node.owes or move[0] == "retreat" and len(move) - 2 == len(g.seats[me].active.energy) > 0
        C.make(g, move)
        shown = g.shown >> me & 1
        if g.asked is not None and g.asked.seat != me:
            settle(g, me, self.value)
        line = (*node.line, move)
        worth = score(g, me, self.value) - (EMPTY_HANDED if owes and move[0] == "end" else 0.0)
        return Node(g, line, node.sure or (len(line) if shown else 0), node.roots or {move}, worth,
                    g.over or turn_passed(g, me), owes)

    def whole(self, node: Node, move: Move, inner: int) -> list[Node]:
        """The move with every choice it asks for, by the few answers that look best at each: positions in the middle of
        a card are only compared with each other."""
        open_, done = [self.step(node, move)], []
        while open_:
            asked = []
            for n in open_:
                (asked if n.g.asked is not None and not n.over else done).append(n)
            if not asked:
                break
            further: dict[tuple, Node] = {}
            for n in asked:
                for answer in options(n.g, self.value):
                    child = self.step(n, answer)
                    further.setdefault(key(child.g), child)
            open_ = sorted(further.values(), key=_by_score)[:inner]
        return sorted(done, key=_by_score)[:inner]

    def beam(self, root: Game, width: int) -> list[Node]:
        """The ends of the turn it found, best first."""
        ends: list[Node] = []
        frontier = [Node(root, (), 0, set(), 0.0, False)]
        first = True
        while frontier:
            full = self.full() and not first  # what is still open is brought to its end from where it is
            children: list[Node] = []
            for node in frontier:
                moves = [m for m in options(node.g, self.value) if m not in node.skip]
                if full:
                    moves = [m for m in moves if m[0] in ("attack", "end")]
                found: list[tuple[float, Move, list[Node]]] = []
                for move in moves:
                    got = self.whole(node, move, self.inner * 2 if first else self.inner)
                    if got:
                        found.append((-got[0].score, move, got))
                found.sort(key=lambda f: f[0])
                before: list[Move] = []
                for _, move, got in found:
                    free = move[0] in _FREE and len(got) == 1 and not got[0].sure
                    for child in got:
                        twin = self.seen.get(k := key(child.g))
                        if twin is not None:
                            twin.roots = twin.roots | child.roots  # not in place: a line's nodes share theirs
                            continue
                        self.seen[k] = child
                        if free:
                            child.skip = frozenset(before)
                        (ends if child.over else children).append(child)
                    if free:
                        before.append(move)
            children.sort(key=_by_score)
            frontier = _keep(children, width) if not full else children[:4]
            first = False
        ends.sort(key=_by_score)
        return ends


_FREE = {"bench", "energy", "evolve"}  # these come out the same in any order


def _by_score(n: Node) -> float:
    return -n.score


def _keep(children: list[Node], width: int) -> list[Node]:
    """The best ``width``, and the best one of every first move besides."""
    if len(children) <= width:
        return children
    kept = children[:width]
    have = set().union(*(n.roots for n in kept))
    for n in children[width:]:
        if not n.roots <= have and len(kept) < width * 2:
            kept.append(n)
            have |= n.roots
    return kept


@dataclass
class Look:
    """What one world said: for each first move its best end, and the line there up to the first thing turned up."""

    best: dict[Move, float] = field(default_factory=dict)
    line: dict[Move, tuple[Move, ...]] = field(default_factory=dict)
    nodes: int = 0


def look(world: Game, me: int, value: Value, effort: Effort, late: Optional[Callable[[], bool]] = None) -> Look:
    """Search ``me``'s turn from here in one world."""
    search = Search(me, value, effort.nodes, effort.inner, late)
    ends = search.beam(world, effort.width)
    found = Look(nodes=search.spent)
    if effort.ends:
        met: set[Move] = set()
        chosen = []
        for end in ends:  # the best ends, and the best end of a few other first moves
            if len(chosen) < effort.ends or (not end.roots <= met and len(chosen) < 2 * effort.ends):
                chosen.append(end)
                met |= end.roots
        for end in chosen:
            if not end.g.over:
                end.score = replied(end.g, me, value, effort, found) - (
                    EMPTY_HANDED if end.owes and end.line[-1][0] == "end" else 0.0)
        ends = chosen
    for end in ends:
        worth = end.score - 0.001 * len(end.line)  # of two ways to the same, the shorter
        for root in end.roots:
            if root not in found.best or worth > found.best[root]:
                found.best[root] = worth
                found.line[root] = end.line[:end.sure or len(end.line)] if end.line[0] == root else (root,)
    return found


def replied(g: Game, me: int, value: Value, effort: Effort, found: Look) -> float:
    """What the position is worth to ``me`` after the other seat's best turn, as far as a quick look finds it, and
    after the turns that follow, each played as ``play_out`` does."""
    for turn in range(effort.ahead):
        if g.over:
            break
        search = Search(C.mover(g), value, effort.reply_nodes if turn == 0 else 60, 1)
        g = search.beam(g, effort.reply_width if turn == 0 else 1)[0].g
        found.nodes += search.spent
    return score(g, me, value)


def play_out(g: Game, value: Value, nodes: int = 60) -> Game:
    """The match played on to its end for both sides, each taking what looks best step by step."""
    while not g.over:
        ends = Search(C.mover(g), value, nodes, 1).beam(g, 1)
        g = ends[0].g
    return g
