"""A match played on in a hurry, for both sides: how often does this position win?

One player for both seats. It lays its land, casts whatever leaves it best off right away, and attacks and blocks as the
strong bot does; it answers nothing. A match that is not over after ``TURNS`` turns is guessed from its position."""
from __future__ import annotations

import math
import random

from src.ai.draft import combat
from src.ai.draft.bot import WAITS, Mind, sensible, worth_back
from src.ai.draft.value import in_hand, value
from src.engine import draft_core as D

TURNS = 40
TRIED = 5           # spells and powers looked at for each step of a turn
TILT = 0.25         # log-odds of winning for one point of position, once the turns are up
NOBODY = frozenset()


def play_out(g: D.Game, seat: int, dice: random.Random, turns: int = TURNS) -> float:
    """The chance that ``seat`` wins from ``g``, which is used up."""
    g.quiet = None
    last = g.turn + turns
    while g.over is None and g.ask is not None and g.turn < last:
        D.apply(g, move(g, dice))
    if g.over is None:
        return 1 / (1 + math.exp(-TILT * value(g, seat, NOBODY)))
    return 1.0 if g.over == seat else 0.0 if g.over == 1 - seat else 0.5


def move(g: D.Game, dice: random.Random) -> tuple:
    a = g.ask
    if a.kind == "main":
        return _main(g, a.seat)
    if a.kind == "respond":
        return D.PASS
    if a.kind == "attack":
        return "attack", _attack(g, a.seat)
    if a.kind == "block":
        laid = combat.best_blocks(combat.units(g, g.att), combat.ready_blockers(g, a.seat), g.life[a.seat], g.life[g.active]).blocks
        return "block", laid if D.check_blocks(g, laid) is None else ()
    if a.kind == "mulligan":
        return ("keep",)
    if a.window == "order":
        return "pick", Mind.order(g, a)
    if a.window in ("cleanup", "bottom") or a.prompt in ("Discard", "Discard down to seven"):
        return "pick", Mind.worst(g, a)
    return "pick", _best(g, a.seat, [("pick", o) for o in a.options[:TRIED]])[1] if len(a.options) > 1 else a.options[0]


def _best(g: D.Game, seat: int, moves: list[tuple]) -> tuple:
    def after(m: tuple) -> float:
        h = D.clone(g)
        h.log = h.witness = None
        h.quiet = seat
        D.apply(h, m)
        for _ in range(6):
            a = h.ask
            if a is None or a.kind in ("main", "attack", "block") or not h.stack and a.kind == "respond":
                break
            D.apply(h, D.PASS if a.kind == "respond" else ("pick", a.options[0]))
        return value(h, seat, frozenset(h.hand[seat]))
    return max(moves, key=after)


def _main(g: D.Game, seat: int) -> tuple:
    moves = D.priority_moves(g, seat)
    if lands := [m for m in moves if m[0] == "land"]:
        have = [c for i in g.bf if g.obj[i].ctl == seat for c in g.obj[i].card.taps]
        return min(lands, key=lambda m: min((have.count(c) for c in g.obj[m[1]].card.taps), default=9))
    first: dict[tuple, tuple[float, tuple]] = {}
    for m in sensible(g, seat, moves):
        card = g.obj[m[1]].card
        if m[0] == "mana" or card.name in WAITS or g.step == "main1" and card.creature and m[0] == "cast" and "haste" not in card.kw:
            continue
        aim = sum(worth_back(g, r) for r in m[3] if r in g.obj and g.obj[r].zone == "bf" and g.obj[r].ctl != seat)
        points = aim + (in_hand(card) if m[0] == "cast" else 0.0)
        for n in (0, 1):                # the two best aims of each spell
            key = (m[0], card.name, n)
            if key not in first or points > first[key][0]:
                first[key], (points, m) = (points, m), first.get(key, (-99.0, None))
            if m is None:
                break
    tries = [m for _, m in sorted(first.values(), key=lambda e: -e[0])[:TRIED]]
    return _best(g, seat, [D.PASS] + tries) if tries else D.PASS


def _attack(g: D.Game, seat: int) -> tuple[str, ...]:
    able = D.can_attack(g, seat)
    if not able:
        return ()
    foe = 1 - seat
    _, group, _ = combat.strike(combat.units(g, able), combat.ready_blockers(g, foe), g.life[foe], g.life[seat],
                                (combat.next_attackers(g, foe), combat.ready_blockers(g, seat)), D.must_attack(g), effort=8)
    ids = {u.id for u in group}
    return tuple(i for i in able if i in ids)
