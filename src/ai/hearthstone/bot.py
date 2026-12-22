"""Hearthstone's bot: it plans its turn, looks at the answer, and plays the plan up to the first thing it could not know.

``ranked`` searches the seat's own turn in a world dealt from what the seat may see (``redeal``): a beam over the moves,
positions reached twice kept once. A move that turns something up (a draw, a roll) ends a line there: nobody plans with
a card they have not drawn. The best few lines are then played again in other worlds, the turn is ended, the enemy
answers with a small search of its own, and what is left is judged by ``value``.

Hard looks at many lines and several worlds; Regular at few lines, one world, and no answer from the enemy.
"""
from __future__ import annotations

import math
import random
import time
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.engine.hearthstone_core import (CARDS, HAND_MAX, HEARTH_MAX, LIFESTEAL, POISON, SHIELD, STEALTH, TAUNT, WINDFURY,
                                         Card, Game, Minion, Move)

WIN = 10_000.0
# What things are worth, in points of about one Attack in play. Fitted to who won, over 17,000 positions of Hard playing
# itself; the lead that wins three matches in four is ``LEAD``.
LEAD = 16.0
AVERAGE_CARD = 2.6  # a card not yet seen
BODY, ATTACK, HEALTH, EXTRA = 2.2, 1.05, 0.76, 1.3  # a minion, each point of its Attack, of its health, of its card's ``worth``
CARD, CARD_COST, CHEAPER = 1.9, 0.23, 1.2  # a card in the hand, each mana of its printed cost, each it costs less
FULL_HAND = 3.7  # each card past the eighth
LIFE_LOW, LIFE_MID, LIFE_HIGH = 3.5, 2.15, 1.05  # each point up to 10, up to 20, above
TRAP_SET, GLOWING = 4.5, 2.8
INVEST = 0.23  # each mana of a stone's printed cost: it gets cheaper there and can come back
RIPE = 0.1  # each mana it has got cheaper there
WEAPON = 0.95  # each point of its Attack, each time it can still strike
UNSWUNG = 0.65  # each point of a weapon's Attack that was not used this turn
MANA_LEFT = 0.55  # mana still to be spent after something was turned up
DIM = 3.7  # a stone that gives nothing next turn
DECK_LOW, DECK_OUT, TIRED = 3.0, 4.8, 10.0  # each card fewer than eight in the deck, than four, each draw from the empty deck
DEAD, NEAR, KILL, CLOSE = 9.0, 1.25, 3.3, 0.35  # what stands across can finish the hero next turn, or nearly
STONE = (12.0, 11.0, 10.3, 6.8, 4.4, 2.9, 2.2, 1.8, 1.1)  # the first stone, the second, ...


@dataclass(frozen=True)
class Level:
    width: int  # lines kept at each step
    nodes: int  # positions looked at in one plan
    finals: int  # lines that are played out in the other worlds
    worlds: int
    answer: int  # positions the enemy's answer looks at, 0 for none
    ceiling: float  # seconds, when a clock is given
    plays: int = 0  # matches played on in all to weigh the finals against each other, 0 for none
    ahead: int = 120  # turns each of them is played on before it is judged
    scale: float = LEAD  # the lead that wins three matches in four, in points of ``value``
    mix: float = 0.0


LEVELS = {
    "hard": Level(width=14, nodes=1400, finals=8, worlds=3, answer=90, ceiling=3.0),
    "lab": Level(width=6, nodes=250, finals=4, worlds=2, answer=40, ceiling=1.0),
    "regular": Level(width=3, nodes=90, finals=1, worlds=1, answer=0, ceiling=1.0),
}


# ── what a position is worth ─────────────────────────────────────────────────

def minion_value(g: Game, seat: int, m: Minion, louder: float = 0.3) -> float:
    """``louder``: what a point of damage on every spell is worth to its owner."""
    d = CARDS[m.key]
    atk, hp, kw = m.atk, m.hp, m.kw
    if hp <= 0:
        return 0.0
    v = BODY + ATTACK * atk + HEALTH * hp + EXTRA * d.worth
    if kw:
        if kw & SHIELD:
            v += 0.9 + 0.95 * atk
        if kw & TAUNT:
            v += 2.4
        if kw & WINDFURY:
            v += atk
        if kw & LIFESTEAL:
            v += 0.9 * atk
        if kw & POISON:
            v += 2.0
        if kw & STEALTH:
            v += 1.3
    if d.spell_damage:
        v += louder
    if m.frozen and g.active != seat:
        v -= 1.2 * atk
    return v


def life_value(n: int) -> float:
    """What ``n`` life and armour are worth: the last points most."""
    return LIFE_LOW * min(n, 10) + LIFE_MID * min(max(n - 10, 0), 10) + LIFE_HIGH * min(max(n - 20, 0), 25)


_LIFE = [life_value(n) for n in range(80)]


def _card_value(d: Any, cost: int, less: int, extra: int, stones: int) -> float:
    """A card in the hand: more when it is big, less when it is far from being playable."""
    if d.trap is not None:
        return 4.0 if stones < HEARTH_MAX else 0.4
    return CARD + CARD_COST * min(d.cost, 9) + 0.4 * extra + CHEAPER * min(less, d.cost)


_WORTH: dict[tuple, float] = {}  # (key, what it costs less, what it gained, stones) -> its worth
_LOUD: dict[str, bool] = {}  # whether spell damage helps the card


def side_value(g: Game, seat: int, known: Optional[frozenset]) -> float:
    """``known``: the ids whose names count; any other card in the hand counts as an average one."""
    s = g.sides[seat]
    n = len(s.hearth)
    hand = s.hand
    life = s.life + s.armor
    v = _LIFE[life if life < 80 else 79] if life > 0 else 0.0
    louder = 0.3
    if known is None:
        v += AVERAGE_CARD * len(hand)
    else:
        loud = 0
        for card in hand:
            if card.id not in known:
                v += AVERAGE_CARD
                continue
            key = card.key
            if key not in _LOUD:
                _LOUD[key] = "{" in CARDS[key].text
            loud += _LOUD[key]
            less = card.less
            d = CARDS[key]
            if d.price is not None:
                v += _card_value(d, max(0, d.cost - less) - d.price(g, seat, card), less, card.atk + card.hp, n)
                continue
            at = (key, less, card.atk + card.hp, n)
            worth = _WORTH.get(at)
            if worth is None:
                worth = _WORTH[at] = _card_value(d, d.cost - less, less, card.atk + card.hp, n)
            v += worth
        louder = 0.6 * (loud if loud < 3 else 3)
    for m in s.board:
        v += minion_value(g, seat, m, louder)
    v += _STONES[n]
    for card, down in s.hearth:
        d = CARDS[card.key]
        if down:
            v += TRAP_SET
        elif d.glow is not None or d.glow_aura is not None:
            v += GLOWING
        v += INVEST * d.cost + RIPE * (card.less if card.less < d.cost else d.cost)
    if len(hand) > HAND_MAX - 2:
        v -= FULL_HAND * (len(hand) - HAND_MAX + 2)
    if s.weapon is not None:
        v += WEAPON * s.blade[0] * min(s.blade[1], 3)
    if s.dim:
        v -= DIM * min(s.dim, n)
    left = len(s.deck)
    if left < 8:
        v -= DECK_LOW * (8 - left)
        if left < 4:
            v -= DECK_OUT * (4 - left) + TIRED * s.tired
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
    v = side_value(g, me, known) - side_value(g, 1 - me, None)
    mover = g.active  # its turn is all but over: the other one strikes next
    sides = g.sides
    danger = 0.0
    left = sides[mover].life + sides[mover].armor - reach(g, 1 - mover)
    if left <= 0:
        danger = -DEAD
    elif left < 7:
        danger = -NEAR * (7 - left)
    left = sides[1 - mover].life + sides[1 - mover].armor - reach(g, mover)
    if left <= 0:
        danger += KILL
    elif left < 7:
        danger += CLOSE * (7 - left)
    return v + danger - unswung(g, me) if mover == me else v - danger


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
    """Equal for two positions of one turn that are the same but for the order of the moves that led there."""
    out = []
    for s in g.sides:
        out.append((s.life, s.armor, s.mana, s.power_used, s.tended, s.extra_burns, s.swings, s.hero_atk, *s.blade, s.dim,
                    s.dimmed, len(s.deck), s.played, s.melted, tuple([c.id for c in s.hand]), tuple(s.hearth),
                    tuple([(m.id, m.key, m.atk, m.hp, m.kw, m.temp, m.sick, m.swings, m.frozen) for m in s.board])))
    ask = g.ask
    out.append((g.active, ask and (ask.source, ask.note, ask.ids)))
    return tuple(out)


class _Line:
    __slots__ = ("game", "moves", "score", "open")

    def __init__(self, game: Game, moves: tuple, score: float, open: bool):
        self.game, self.moves, self.score, self.open = game, moves, score, open


def _answered(g: Game, me: int, known: Optional[frozenset], line: tuple, keep: int = 3) -> list[tuple[Game, tuple]]:
    """``g`` with every question it puts to ``me`` answered, the ``keep`` best ways; as it is when there is none. A card
    that asks is judged by what comes of it, not by the half of it that is done when it asks. ``line`` grows by the
    answers up to the first thing that is turned up; what is answered after that is a guess for the judging."""
    if g.ask is None or g.ask.seat != me:
        return [(g, line)]
    keep = 1 if g.blind else keep
    front, done = [(g, line)], []
    while front:
        nxt = []
        for at, made in front:
            for mv in moves(at):
                g = at.clone()
                g.do(mv)
                g.blind = g.blind or at.blind
                (done if g.over or g.ask is None or g.ask.seat != me else nxt).append((g, made if at.blind else made + (mv,)))
        if len(nxt) > keep:
            nxt.sort(key=lambda x: -value(x[0], me, known))
            del nxt[keep:]
        front = nxt
    if len(done) > keep:
        done.sort(key=lambda x: -value(x[0], me, known))
        del done[keep:]
    return done


def _search(root: Game, me: int, width: int, nodes: int, known: Optional[frozenset],
            late: Callable[[], bool]) -> list[_Line]:
    """Lines of ``me``'s turn from ``root``, best first; every one may be ended where it stops."""
    asked = root.ask is not None
    done = [] if asked else [_Line(root, (), value(root, me, known), True)]
    front = [_Line(root, (), 0.0, True)]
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
                more = line.moves + (mv,)
                for g, more in _answered(g, me, known, more):
                    key = _digest(g)
                    if key in seen:
                        continue
                    seen.add(key)
                    score = value(g, me, known)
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
                    if g.active == me:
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
    g = _answered(g, me, known, (), 1)[0][0]
    if not level.answer or g.over:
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
    if level.plays:
        return _weigh(game, me, lines, level, rng, late)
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


def _chance(g: Game, me: int, scale: float) -> float:
    if g.over:
        return 0.5 if g.winner is None else float(g.winner == me)
    hand = lambda i: frozenset(c.id for c in g.sides[i].hand) | frozenset(s.card.id for s in g.sides[i].hearth)
    lead = value(g, me, hand(me))
    return 1 / (1 + math.exp(max(-60.0, min(60.0, -lead * 1.0986 / scale))))


def _weigh(game: Game, me: int, lines: list[_Line], level: Level, rng: random.Random, late) -> list[tuple[Move, ...]]:
    """The lines in the order of how often they win, each played on in the same deals; the worse half drops out each round."""
    from src.ai.hearthstone.port import redeal
    won = [0.0] * len(lines)
    n = [0] * len(lines)
    alive = list(range(len(lines)))
    out: list[int] = []
    rounds = max(1, (len(lines) - 1).bit_length())
    lead = lambda x: 1 / (1 + math.exp(max(-60.0, min(60.0, -x * 1.0986 / level.scale))))
    prior = [level.mix * lead(line.score - lines[0].score) for line in lines]
    for round_ in range(rounds):
        for _ in range(max(1, level.plays // rounds // len(alive))):
            w = game.clone()
            redeal(w, me, rng)
            for i in alive:
                g = w.clone()
                for mv in lines[i].moves:
                    if g.over or g.seat != me or mv not in g.legal():
                        break
                    g.do(mv)
                g = quick(g, game.turn + level.ahead)
                won[i] += _chance(g, me, level.scale)
                n[i] += 1
            if late():
                break
        alive.sort(key=lambda i: -(won[i] / n[i] + prior[i]))
        if late():
            break
        if round_ < rounds - 1:
            half = (len(alive) + 1) // 2
            out = alive[half:] + out
            alive = alive[:half]
    return [lines[i].moves for i in alive + out]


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
            after.do(mv)
            if g.ask is None:
                after = _answered(after, me, hand, (), 1)[0][0]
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
