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
from src.ai.pokemon.value import LORE, known, lack
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Game, Mon

WON = 100.0
_Z = [random.Random(7).getrandbits(61) for _ in range(400)]


@dataclass
class Effort:
    worlds: int
    width: int  # positions kept at each step
    nodes: int  # positions looked at in one world
    ends: int = 0  # how many ends are met with the other seat's turn
    reply_width: int = 0
    reply_nodes: int = 0


class Node:
    __slots__ = ("g", "line", "roots", "score", "sure")

    def __init__(self, g: Game, line: tuple[Move, ...], roots: set[Move], score: float, sure: int):
        self.g, self.line, self.roots, self.score = g, line, roots, score
        self.sure = sure  # how many moves of the line come before the seat is shown something, that one included


@dataclass
class Look:
    """What one world said: for each first move its best end, and the line there."""

    best: dict[Move, float] = field(default_factory=dict)
    line: dict[Move, tuple[tuple[Move, ...], int]] = field(default_factory=dict)
    nodes: int = 0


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


def options(g: Game) -> list[Move]:
    """The moves that may matter: of targets that are alike only the first, and no Energy where it does nothing."""
    listed = PORT.moves(g)
    if g.asked is not None:
        if g.asked.where != "play" or len(listed) < 3:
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
def turn_passed(g: Game, me: int) -> bool:
    return g.mover != me and g.asked is None


def settle(g: Game, me: int, value: Callable[[Game, int], float]) -> None:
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
            v = WON if child.over and child.winner == 1 - me else -WON if child.over else value(child, 1 - me)
            if best is None or v > best[0]:
                best = v, move
        C.make(g, best[1])


def score(g: Game, me: int, value: Callable[[Game, int], float]) -> float:
    if g.over:
        return 0.0 if g.winner is None else WON - g.turn * 0.01 if g.winner == me else -WON + g.turn * 0.01
    return value(g, me)


def look(world: Game, me: int, value: Callable[[Game, int], float], effort: Effort,
         late: Optional[Callable[[], bool]] = None) -> Look:
    """Search ``me``'s turn from here in one world."""
    found = Look()
    ends: list[Node] = []
    roots = options(world)
    frontier = [Node(world, (), set(), 0.0, 0)]
    seen: dict[tuple, Node] = {}
    for depth in range(60):
        children: list[Node] = []
        for node in frontier:
            for move in roots if depth == 0 else options(node.g):
                if found.nodes >= effort.nodes and depth > 0 or late is not None and late():
                    break
                found.nodes += 1
                g = node.g.copied()
                C.make(g, move)
                shown = g.shown >> me & 1
                if g.asked is not None and g.asked.seat != me:
                    settle(g, me, value)
                line = (*node.line, move)
                sure = node.sure if node.sure else len(line) if shown else 0
                done = g.over or turn_passed(g, me)
                k = key(g)
                twin = seen.get(k)
                mine = {move} if depth == 0 else node.roots
                if twin is not None:
                    twin.roots |= mine
                    continue
                child = Node(g, line, set(mine), score(g, me, value), sure)
                seen[k] = child
                (ends if done else children).append(child)
        if not children:
            break
        children.sort(key=lambda n: -n.score)
        frontier = _keep(children, effort.width)
        if found.nodes >= effort.nodes:
            break
    ends.sort(key=lambda n: -n.score)
    if not ends:  # out of room before any turn was over: judge by where it stood
        ends = frontier
    if effort.ends:
        met: set[Move] = set()
        chosen = []
        for end in ends:  # the best ends, and the best end of every first move that is close
            if len(chosen) < effort.ends or (not end.roots <= met and len(chosen) < 2 * effort.ends):
                chosen.append(end)
                met |= end.roots
        for end in chosen:
            if not end.g.over and turn_passed(end.g, me):
                end.score = replied(end.g, me, value, effort, found)
        ends = chosen
    for end in ends:
        for root in end.roots:
            if root not in found.best or end.score > found.best[root]:
                found.best[root] = end.score
                line = (root, *end.line[1:]) if end.line[0] == root else (root,)
                found.line[root] = (line, end.sure or len(line))
    return found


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


def replied(g: Game, me: int, value: Callable[[Game, int], float], effort: Effort, found: Look) -> float:
    """What the position is worth to ``me`` after the other seat's best turn, as far as a quick look finds it."""
    foe = 1 - me
    best = None
    frontier = [g]
    seen: set[tuple] = set()
    nodes = 0
    while frontier and nodes < effort.reply_nodes:
        children = []
        for node in frontier:
            for move in options(node):
                nodes += 1
                child = node.copied()
                C.make(child, move)
                if child.asked is not None and child.asked.seat != foe:
                    settle(child, foe, value)
                k = key(child)
                if k in seen:
                    continue
                seen.add(k)
                v = score(child, foe, value)
                if child.over or turn_passed(child, foe):
                    if best is None or v > best[0]:
                        best = v, child
                else:
                    children.append((v, len(children), child))
        children.sort(key=lambda c: -c[0])
        frontier = [c for _, _, c in children[:effort.reply_width]]
    found.nodes += nodes
    if best is None:
        return score(g, me, value)
    return score(best[1], me, value)
