"""Why a card in a person's hand cannot be played now, in a drafted match: one move for each such card, refused, with the
reason in the words both Magic games share (``src/ai/core/needs.py``; Magic's own reading is ``src/ai/mtg/why.py``, and
the order is the same: when, then the mana, then what else it costs, then what it would be aimed at)."""
from __future__ import annotations

import json
from typing import Iterable, Iterator, Optional

from src.ai.core import needs as N
from src.ai.core.port import Action
from src.engine import draft_core as D


def refused(g: D.Game, seat: int, moves: Iterable[Action]) -> list[Action]:
    """The cards in ``seat``'s hand that none of the ``moves`` starts from."""
    usable, out, purse = {a.source for a in moves}, [], D._purse(g, seat)
    for oid in g.hand[seat]:
        card = g.obj[oid].card
        if oid in usable:
            continue
        why = _when(g, seat, True) or (N.lands_a_turn(1) if g.lands[seat] else None) if card.land else _no_cast(g, seat, oid, purse)
        kind = "land" if card.land else "cast"
        out.append(Action(json.dumps([kind, oid], separators=(",", ":")), f"{'Play' if card.land else 'Cast'} {card.name}", kind, source=oid,
                          disabled_reason=why or "Not now"))
    return out


def kept_home(g: D.Game, seat: int) -> list[Action]:
    """The creatures of ``seat`` that cannot attack now, where it could be said who does: each with the reason that stays the longest."""
    able, seen, out = set(D.can_attack(g, seat)), D.view(g), []
    for o in D.mine(g, seat):
        if o.id not in seen or o.id in able:
            continue
        why = N.DEFENDS if "defender" in seen[o.id].kw else N.TAPPED if o.tapped else N.CAME
        out.append(Action(f"send:{o.id}", f"Attack with {o.card.name}", "send", source=o.id, placement="front", disabled_reason=why))
    return out


def _when(g: D.Game, seat: int, slow: bool) -> Optional[str]:
    """Why nothing of this speed can be played at this moment."""
    if slow and g.active != seat:
        return N.THEIR_TURN
    if slow and g.step not in ("main1", "main2"):
        return N.MAIN if g.step in ("untap", "draw", "to end", "end", "cleanup") else N.FIGHT
    if slow and g.stack:
        return N.WAITS
    return {"attack": N.ATTACK_FIRST, "block": N.BLOCK_FIRST}.get(g.ask.kind if g.ask else "")


def _no_cast(g: D.Game, seat: int, oid: str, purse: list) -> Optional[str]:
    card = g.obj[oid].card
    when = _when(g, seat, not ("Instant" in card.types or "flash" in card.kw))
    until = max((u for name, who, u in g.barred if name == card.name and who == seat), default=0)
    barred = "Not before their next turn" if until > g.turn else None
    ways = []
    for cost in _costs(g, seat, oid):
        n, mana = _short(g, seat, cost, purse) or (0, None)
        dear = None if card.can is None or card.can(g, seat) else "No creature to sacrifice"
        there = [why for why in (when, barred, mana, dear, None if _aimed(g, seat, oid) else N.NO_AIM) if why]
        ways.append((len(there), n, there))
    return next(iter(min(ways, key=lambda way: way[:2])[2]), None)


def _costs(g: D.Game, seat: int, oid: str) -> Iterator[D.Cost]:
    """What it can be cast for, the printed cost first; an {X} is at least 1, and what it delves pays for some."""
    card = g.obj[oid].card
    cost = D.cost_of(g, seat, oid)
    yield cost.less(len(g.grave[seat])) if card.delve else cost.with_x(1) if cost.x else cost
    if card.evoke is not None:
        yield D.cost_of(g, seat, oid, "evoke")


def _aimed(g: D.Game, seat: int, oid: str) -> bool:
    o = g.obj[oid]
    if o.card.aura is not None:
        return bool(D.aims(g, (o.card.aura,), False, seat, o, o.card))
    return any(mode is None or not mode.specs or D.aims(g, mode.specs, mode.distinct, seat, o, o.card) for mode in o.card.modes or (None,))


def _short(g: D.Game, seat: int, cost: D.Cost, purse: list) -> Optional[tuple[int, str]]:
    """How much mana is missing for ``cost``, and in words; None when it can be paid."""
    if D.can_pay(g, seat, cost, purse):
        return None
    least = cost.value - len(purse)
    short = N.missing(lambda some: D.can_pay(g, seat, cost, purse + [(None, c, -1) for c in some]), "".join(cost.pips), least)
    lands = [g.obj[i].card.taps for i in (*g.bf, *g.hand[seat]) if g.obj[i].card.land and g.obj[i].owner == seat]
    fresh = not any(g.obj[i].tapped and g.obj[i].card.taps for i in g.bf if g.obj[i].ctl == seat)
    return len(short[0]), N.needs(short, least > 0, lands, fresh)
