"""A match played on in a hurry, for both sides: how often does this position win?

One player for both seats. It lays its land, casts whatever leaves it best off right away, and attacks and blocks as the
strong bot does; it answers nothing. After ``TURNS`` turns the ``judge`` says who stands better: far less is left to luck
than by the end of the match, and it takes a quarter of the time."""
from __future__ import annotations

import random

from src.ai.draft import combat
from src.ai.draft.bot import LOOKED, Mind, missed, sensible, waits, worth_back
from src.ai.draft.judge import chance
from src.ai.draft.value import in_hand, value
from src.engine import draft_core as D

TURNS = 4
TRIED = 5           # spells and powers looked at for each step of a turn


def play_out(g: D.Game, seat: int, dice: random.Random, turns: int = TURNS) -> float:
    """The chance that ``seat`` wins from ``g``, which is used up."""
    g.quiet = None
    last = g.turn + turns
    while g.over is None and g.ask is not None and g.turn < last:
        D.apply(g, move(g, dice))
    return chance(g, seat)


def move(g: D.Game, dice: random.Random) -> tuple:
    a = g.ask
    if a.kind == "main":
        return _main(g, a.seat)
    if a.kind == "respond":
        return D.PASS
    if a.kind == "attack":
        return "attack", _attack(g, a.seat)
    if a.kind == "block":
        return "block", combat.defence(g)
    if a.kind == "mulligan":
        return ("keep",)
    if a.window == "order":
        return "pick", Mind.order(g, a)
    if a.window in ("cleanup", "bottom") or a.prompt in ("Discard", "Discard down to seven"):
        return "pick", Mind.worst(g, a)
    if a.prompt in LOOKED:
        return "pick", Mind.looked_at(g, a)
    options = sorted(a.options, key=lambda o: o is not None)[:TRIED]        # "no more" first
    return "pick", _best(g, a.seat, [("pick", o) for o in options])[1] if len(options) > 1 else options[0]


def _best(g: D.Game, seat: int, moves: list[tuple]) -> tuple:
    def after(m: tuple) -> float:
        h = D.clone(g)
        h.log = h.witness = None
        h.quiet = seat
        D.apply(h, m)
        if m[0] == "pick":
            Mind.enough(h, g.ask)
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
        return min(lands, key=lambda m: missed(g, seat, m[1]))
    first: dict[tuple, tuple[float, tuple]] = {}
    after = g.step == "main1" and bool(D.can_attack(g, seat))       # creatures come after the attack, if there can be one
    for m in sensible(g, seat, moves):
        card = g.obj[m[1]].card
        if m[0] == "mana" or waits(g, m) or after and card.creature and m[0] == "cast" and "haste" not in card.kw:
            continue
        aim = sum(worth_back(g, r) for r in m[3] if r in g.obj and g.obj[r].zone == "bf" and g.obj[r].ctl != seat)
        points = aim + (in_hand(card) if m[0] == "cast" else 0.0)
        best, second = (m[0], card.name, 0), (m[0], card.name, 1)       # the two best aims of each spell
        if best not in first or points > first[best][0]:
            if best in first:
                first[second] = first[best]
            first[best] = (points, m)
        elif second not in first or points > first[second][0]:
            first[second] = (points, m)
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
