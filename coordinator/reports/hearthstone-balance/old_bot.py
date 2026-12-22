"""Hearthstone's bot: it plans its turn, looks at the answer, and plays the plan up to the first thing it could not know.

``ranked`` searches the seat's own turn in a world dealt from what the seat may see (``redeal``): a beam over the moves,
positions reached twice kept once. A move that turns something up (a draw, a roll) ends a line there: nobody plans with
a card they have not drawn. The best few lines are then played again in other worlds, the turn is ended, the enemy
answers with a small search of its own, and what is left is judged by ``value``.

Hard looks at many lines and several worlds; Regular at few lines, one world, and no answer from the enemy.
"""
from __future__ import annotations

import random
import time
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.engine.hearthstone_core import (CARDS, HAND_MAX, HEARTH_MAX, LIFESTEAL, POISON, SHIELD, STEALTH, TAUNT, WINDFURY,
                                         Card, Game, Minion, Move)

WIN = 10_000.0
AVERAGE_CARD = 2.7  # a card not yet seen
BODY, ATTACK, HEALTH = 0.7, 1.05, 0.95  # a minion, each point of its Attack, each of its health
CARD, CARD_COST = 1.9, 0.28  # a card in the hand, each mana of its printed cost
FAR = 0.8  # how much of that is left for each mana it is out of reach
LIVES = 1.0  # life, against everything else
TRAP_SET, GLOWING = 2.2, 1.6
STONES = 1.0
INVEST = 0.12  # each mana of a stone's printed cost: it gets cheaper there and can come back
RIPE = 0.12  # each mana it has got cheaper there
WEAPON = 0.75  # each point of its Attack, each time it can still strike
UNSWUNG = 0.65  # each point of a weapon's Attack that was not used this turn
MANA_LEFT = 0.55  # mana still to be spent after something was turned up
STONE = (4.6, 4.5, 4.2, 3.8, 3.3, 2.8, 2.3, 1.8, 1.4, 1.0)  # the first stone, the second, ...


@dataclass(frozen=True)
class Level:
    width: int  # lines kept at each step
    nodes: int  # positions looked at in one plan
    finals: int  # lines that are played out in the other worlds
    worlds: int
    answer: int  # positions the enemy's answer looks at, 0 for none
    ceiling: float  # seconds, when a clock is given


LEVELS = {
    "hard": Level(width=14, nodes=1400, finals=8, worlds=3, answer=90, ceiling=3.0),
    "regular": Level(width=3, nodes=90, finals=1, worlds=1, answer=0, ceiling=1.0),
}


# ── what a position is worth ─────────────────────────────────────────────────

def minion_value(g: Game, seat: int, m: Minion, louder: float = 0.8) -> float:
    """``louder``: what a point of damage on every spell is worth to its owner."""
    d = CARDS[m.key]
    atk, hp, kw = m.atk, m.hp, m.kw
    if hp <= 0:
        return 0.0
    v = BODY + ATTACK * atk + HEALTH * hp + d.worth
    if kw:
        if kw & SHIELD:
            v += 0.9 + 0.35 * atk
        if kw & TAUNT:
            v += 0.4 + 0.15 * hp
        if kw & WINDFURY:
            v += 0.6 * atk
        if kw & LIFESTEAL:
            v += 0.4 * atk
        if kw & POISON:
            v += 2.0
        if kw & STEALTH:
            v += 0.8
    if d.spell_damage:
        v += louder
    if atk == 0 and not d.worth:
        v -= 0.6
    if m.frozen and g.active != seat:
        v -= 0.35 * atk
    return v


def life_value(n: int) -> float:
    """What ``n`` life and armour are worth: the last points most."""
    if n <= 0:
        return -30.0
    v = 0.0
    if n > 20:
        v += 0.28 * (min(n, 45) - 20)
        n = 20
    if n > 10:
        v += 0.42 * (n - 10)
        n = 10
    return v + 0.95 * n - 9.5


def card_value(g: Game, seat: int, card: Card, stones: int) -> float:
    """A card in the hand: more when it is big, less when it is far from being playable."""
    d = CARDS[card.key]
    if d.trap is not None:
        return 2.2 if stones < HEARTH_MAX else 0.4
    cost = max(0, d.cost - card.less)
    if d.price is not None:
        cost = max(0, cost - d.price(g, seat, card))
    v = CARD + CARD_COST * min(d.cost, 9) + 0.25 * (card.atk + card.hp)
    late = cost - stones - 2
    if late > 0:
        v *= FAR ** late
    if card.less > 0:
        v += 0.5 * card.less
    return v


def side_value(g: Game, seat: int, known: Optional[frozenset]) -> float:
    """``known``: the ids whose names count; any other card in the hand counts as an average one."""
    s = g.sides[seat]
    v = LIVES * life_value(s.life + s.armor)
    louder = 0.8
    if known is not None:
        louder = 0.2 + 0.6 * min(3, sum("{" in CARDS[c.key].text for c in s.hand if c.id in known))
    for m in s.board:
        v += minion_value(g, seat, m, louder)
    n = len(s.hearth)
    v += STONES * _STONES[n]
    for stone in s.hearth:
        d = CARDS[stone.card.key]
        if stone.down:
            v += TRAP_SET
        elif d.glow is not None or d.glow_aura is not None:
            v += GLOWING
        v += INVEST * d.cost + RIPE * min(stone.card.less, d.cost)
    hand = s.hand
    if known is None:
        v += AVERAGE_CARD * len(hand)
    else:
        for card in hand:
            v += card_value(g, seat, card, n) if card.id in known else AVERAGE_CARD
    if len(hand) > HAND_MAX - 2:
        v -= 1.8 * (len(hand) - HAND_MAX + 2)
    if s.weapon is not None:
        v += WEAPON * s.blade[0] * min(s.blade[1], 3)
    if s.dim:
        v -= 1.15 * min(s.dim, n)
    if len(s.deck) < 4:
        v -= 1.2 * (4 - len(s.deck)) + 0.6 * s.tired
    return v


_STONES = [sum(STONE[:i]) for i in range(len(STONE) + 1)]


def reach(g: Game, seat: int) -> int:
    """The damage ``seat``'s side in play can deal to the other hero in a turn of its own, past no Taunt."""
    foe = g.sides[1 - seat]
    if any(m.kw & TAUNT and not m.kw & STEALTH for m in foe.board):
        return 0
    s = g.sides[seat]
    n = sum(g.attack_of(seat, m) * (2 if m.kw & WINDFURY else 1) for m in s.board if not m.frozen)
    return n + (s.blade[0] if s.weapon is not None else 0)


def unswung(g: Game, me: int) -> float:
    """What it costs to end the turn with a weapon that could have struck."""
    s = g.sides[me]
    return 0.0 if s.weapon is None or g.hero_ready(me) is not None else UNSWUNG * s.blade[0]


def value(g: Game, me: int, known: Optional[frozenset] = None) -> float:
    """How good the position is for ``me``."""
    if g.over:
        return 0.0 if g.winner is None else WIN if g.winner == me else -WIN
    foe = 1 - me
    v = side_value(g, me, known) - side_value(g, foe, None)
    # Whoever is about to be hit feels it now.
    hit = reach(g, foe if g.active == me else me)
    if g.active == me:
        v -= unswung(g, me)
        left = g.sides[me].life + g.sides[me].armor - hit
        if left <= 0:
            v -= 26
        elif left <= 6:
            v -= 1.1 * (7 - left)
    else:
        left = g.sides[foe].life + g.sides[foe].armor - hit
        if left <= 0:
            v += 14
        elif left <= 6:
            v += 0.7 * (7 - left)
    return v


# ── the moves worth looking at ───────────────────────────────────────────────

def _twin(m: Minion) -> tuple:
    return (m.key, m.atk, m.hp, m.kw, m.temp, m.sick, m.swings, m.frozen)


def moves(g: Game) -> list[Move]:
    """The legal moves without those that repeat another, and without hurting oneself or helping the enemy."""
    listed = g.legal()
    if g.ask is not None or g.phase != "main":
        if g.ask is not None and g.ask.cards and len(listed) > 3:
            seen, out = set(), []
            for mv in listed:
                c = next((c for c in g.ask.cards if c.id == mv.src), None)
                key = (c.key, c.less) if c is not None else None
                if key not in seen:
                    seen.add(key)
                    out.append(mv)
            return out
        return listed
    me = g.active
    s, foe = g.sides[me], g.sides[1 - me]
    sig: dict[int, Any] = {foe.hero_id: "foe", s.hero_id: "own"}
    mine = {s.hero_id}
    for m in foe.board:
        sig[m.id] = ("foe",) + _twin(m)
    for m in s.board:
        sig[m.id] = ("own",) + _twin(m)
        mine.add(m.id)
    card = {c.id: (c.key, c.less, c.atk, c.hp) for c in s.hand}
    key_of = {c.id: c.key for c in s.hand}
    seen, out = set(), []
    for mv in listed:
        kind = mv.kind
        if kind == "play" or kind == "burn":
            src: Any = card[mv.src]
            if mv.target:
                d = CARDS[key_of[mv.src]]
                aim = d.aim if kind == "play" else d.ember_aim
                if aim == "foe" and mv.target in mine or aim == "own" and mv.target in sig and mv.target not in mine:
                    continue
        elif kind == "attack":
            src = sig[mv.src]
        elif kind == "power":
            src = 0
            aim = CARDS[s.cls].aim
            if mv.target and (aim == "foe" and mv.target in mine or aim == "own" and mv.target not in mine):
                continue
        else:
            src = mv.src
        key = (kind, src, sig.get(mv.target, mv.target), mv.option)
        if key not in seen:
            seen.add(key)
            out.append(mv)
    return out


def _digest(g: Game) -> tuple:
    out = []
    for s in g.sides:
        out.append((s.life, s.armor, s.mana, s.power_used, s.tended, s.extra_burns, s.swings, s.hero_atk, s.blade[0],
                    s.blade[1], s.dim, s.dimmed, len(s.deck), s.played, s.melted, tuple(sorted(c.id for c in s.hand)),
                    tuple(sorted((x.card.id, x.down) for x in s.hearth)), tuple(sorted(_twin(m) for m in s.board))))
    ask = g.ask
    out.append((g.active, ask and (ask.source, ask.note, ask.ids)))
    return tuple(out)


class _Line:
    __slots__ = ("game", "moves", "score", "open")

    def __init__(self, game: Game, moves: tuple, score: float, open: bool):
        self.game, self.moves, self.score, self.open = game, moves, score, open


def _search(root: Game, me: int, width: int, nodes: int, known: Optional[frozenset],
            late: Callable[[], bool]) -> list[_Line]:
    """Lines of ``me``'s turn from ``root``, best first; every one may be ended where it stops."""
    front = [_Line(root, (), value(root, me, known), True)]
    done = [front[0]]
    seen = {_digest(root)}
    left = nodes
    while front and left > 0:
        nxt = []
        for line in front:
            for mv in moves(line.game):
                if mv.kind == "end":
                    continue
                if left <= 0 or (left & 31) == 0 and late():
                    left = 0
                    break
                left -= 1
                g = line.game.clone()
                g.do(mv)
                key = _digest(g)
                if key in seen:
                    continue
                seen.add(key)
                score = value(g, me, known)
                more = line.moves + (mv,)
                if g.over:
                    if g.winner == me:
                        return [_Line(g, more, WIN, False)]
                    done.append(_Line(g, more, score, False))
                    continue
                if g.blind:  # what comes next hangs on what was turned up: the mana left is worth something
                    s = g.sides[me]
                    if g.active == me:
                        score += MANA_LEFT * min(s.mana, 1 + 2 * len(s.hand))
                    done.append(_Line(g, more, score, False))
                    continue
                if g.ask is None and g.active == me:
                    done.append(_Line(g, more, score, True))
                nxt.append(_Line(g, more, score, True))
            if left <= 0:
                break
        nxt.sort(key=lambda x: -x.score)
        front = nxt[:width]
    done.sort(key=lambda x: -x.score)
    return done


def _finish(g: Game, me: int, level: Level, known: Optional[frozenset], rng: random.Random) -> float:
    """The worth of ending the turn here, once the enemy has answered."""
    if g.over:
        return value(g, me, known)
    if not level.answer or g.ask is not None:
        return value(g, me, known)
    s = g.sides[me]
    bonus = MANA_LEFT * min(s.mana, 1 + 2 * len(s.hand)) if g.blind and g.active == me else 0.0
    g = g.clone()
    if g.active == me and g.phase == "main":
        bonus -= unswung(g, me)
        g.end_turn()
    if g.over:
        return value(g, me, known)
    foe = g.active
    if foe == me:
        return value(g, me, known) + bonus
    best = _search(g, foe, 3, level.answer, None, lambda: False)[0]
    after = best.game
    if not after.over and after.ask is None and after.active == foe:
        after = after.clone()
        after.fire("end", foe)
        after.settle()
        # judged as my turn begins: what the enemy left standing is there to hit me again
    return value(after, me, known) + bonus


def ranked(game: Game, me: int, level: Level, rng: random.Random,
           late: Callable[[], bool] = lambda: False) -> list[tuple[Move, ...]]:
    """The best few ways to play on from here, best first, each up to and including the first move that turns something up."""
    from src.ai.hearthstone.port import redeal
    worlds = []
    for _ in range(level.worlds):
        w = game.clone()
        redeal(w, me, rng)
        worlds.append(w)
    known = frozenset(c.id for c in game.sides[me].hand) | frozenset(s.card.id for s in game.sides[me].hearth)
    lines = _search(worlds[0], me, level.width, level.nodes, known, late)[:level.finals]
    if len(lines) == 1:
        return [lines[0].moves]
    judged = []
    for line in lines:
        total = 0.0
        for k, w in enumerate(worlds):
            if k == 0:
                g = line.game
            else:
                g = w.clone()
                for mv in line.moves:
                    if g.over or g.seat != me or mv not in g.legal():
                        break
                    g.do(mv)
                    if g.blind and mv is not line.moves[-1]:
                        break
            total += _finish(g, me, level, known, rng)
        judged.append((total, line.moves))
        if late():
            break
    judged.sort(key=lambda x: -x[0])
    return [moves for _, moves in judged]


def quick(g: Game, until: int) -> Game:
    """``g`` played on for both sides, up to the turn ``until``, by one who makes the best-looking move, one at a time:
    some 25 ms a match. ``g`` is a world already dealt, and is used up."""
    while not g.over and g.turn < until:
        me = g.seat
        if g.phase == "mulligan":
            for id in toss(g, me):
                g.do(Move("toss", id))
            g.do(Move("done"))
            continue
        hand = frozenset(c.id for c in g.sides[me].hand) | frozenset(s.card.id for s in g.sides[me].hearth)
        best, top = None, value(g, me, hand) + 0.05 if g.ask is None else -2 * WIN
        for mv in moves(g):
            if mv.kind == "end":
                continue
            after = g.clone()
            after.blind = False
            after.do(mv)
            worth = value(after, me, hand) + (0.5 if after.blind and after.active == me else 0.0)
            if worth > top:
                best, top = after, worth
        if best is None:
            g.do(Move("end"))
        else:
            g = best
    return g


def toss(game: Game, me: int) -> list[int]:
    """The mulligan: keep cheap cards and one thing to burn, put back what is far away."""
    s = game.sides[me]
    keep_big = 1  # the first stones have to come from somewhere
    out = []
    for c in sorted(s.hand, key=lambda c: c.d.cost):
        d = c.d
        if d.is_trap or d.cost <= 3 or d.ember is not None and d.cost <= 4:
            continue
        if keep_big:
            keep_big -= 1
            continue
        out.append(c.id)
    return out


class Bot:
    """``decide(game, decision, port) -> Action`` for one seat. ``clock`` is set when a person is waiting."""

    def __init__(self, seat: int, level: str | Level, rng: random.Random):
        self.seat = seat
        self.level = LEVELS[level] if isinstance(level, str) else level
        self.rng = rng
        self.clock: Optional[Callable[[], float]] = None
        self.queue: list[Move] = []
        self.turn = -1

    def move(self, game: Game) -> Move:
        """The next move, for the core."""
        if game.phase == "mulligan":
            wanted = [i for i in toss(game, self.seat) if i not in game.tossed]
            return Move("toss", wanted[0]) if wanted else Move("done")
        legal = game.legal()
        if len(legal) == 1:
            return legal[0]
        if self.turn != game.turn:
            self.queue, self.turn = [], game.turn
        if self.queue:
            nxt = self.queue.pop(0)
            if nxt in legal:
                return nxt
            self.queue = []
        late = lambda: False
        if self.clock is not None:
            clock, until = self.clock, self.clock() + self.level.ceiling
            late = lambda: clock() >= until
        line = ranked(game, self.seat, self.level, self.rng, late)[0]
        if not line:
            return Move("end") if game.ask is None else legal[0]
        self.queue = list(line[1:])
        return line[0] if line[0] in legal else Move("end") if game.ask is None else legal[0]

    def decide(self, game: Any, decision: Any, port: Any) -> Any:
        return port.action(game, self.move(game.core))
