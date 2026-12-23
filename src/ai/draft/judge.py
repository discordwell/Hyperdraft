"""Who stands better in a match of the draft, learned from thousands of quick matches: the chance to win for a seat.

``features`` names what a position holds, each as what the side to move has less what the other has; ``chance`` weighs
them with the numbers in ``judge.json``, which ``scripts/table/learn.py`` finds. Both hands count by their cards, so ask it
only about a dealt world, never about a match with a hand somebody must not see."""
from __future__ import annotations

import json
import math
from pathlib import Path

from src.ai.draft import combat
from src.engine import draft_core as D

FILE = Path(__file__).with_name("judge.json")
WEIGHTS: dict[str, float] = json.loads(FILE.read_text()) if FILE.exists() else {}
LATE = 16.0         # the turn, counting both sides', from which the late weights hold whole
STEPS = (3, 6, 10, 15, 20, 30)
LEFT = 12           # life left after the attack that lies on the table: more than this is all the same


def features(g: D.Game) -> dict[str, float]:
    """The position at the start of a turn, as the side whose turn it is has it over the other."""
    me = g.active
    late = min(1.0, g.turn / LATE)
    out: dict[str, float] = {"turn": 1.0, "late.turn": late}
    vw = D.view(g)

    def add(name: str, x: float, both: bool = False) -> None:
        out[name] = out.get(name, 0.0) + x
        if both:
            out["late." + name] = out.get("late." + name, 0.0) + x * late

    for seat, sign in ((me, 1.0), (1 - me, -1.0)):
        life = max(0, g.life[seat])
        for step in STEPS:
            add(f"life.{step}", sign * min(life, step) / 10, True)
        lands, power, tough, bodies = 0, 0, 0, 0
        for i in g.bf:
            o = g.obj[i]
            if o.ctl != seat:
                continue
            if o.card.land:
                lands += 1
                continue
            add(f"table.{o.card.name}", sign)
            v = vw.get(i)
            if v is None:
                add("things", sign * o.card.mv)
                continue
            p, t = max(0, v.p), max(0, min(v.t, 12))
            bodies, power, tough = bodies + 1, power + p, tough + t
            add("least", sign * min(p, t))
            if o.plus:
                add("plus", sign * o.plus)
            for word in v.kw:
                if word in WORDS:
                    add(f"word.{word}", sign)
                    add(f"word.{word}.power", sign * p)
        add("power", sign * power / 5, True)
        add("tough", sign * tough / 5, True)
        add(f"bodies.{min(bodies, 7)}", sign)
        add(f"lands.{min(lands, 8)}", sign)
        held, now, far = 0, 0, 0
        for i in g.hand[seat]:
            card = g.obj[i].card
            if card.land:
                held += 1
                continue
            add(f"hand.{card.name}", sign)
            now += card.mv <= lands + 1
            far += max(0, card.mv - lands - 1)
        add(f"cards.{min(len(g.hand[seat]), 8)}", sign)
        add("cards", sign * len(g.hand[seat]) / 5, True)
        add(f"held.{min(held, 4)}", sign)
        add("now", sign * now)
        add("far", sign * far)
        add("grave", sign * len(g.grave[seat]) / 10)
        # what the attack that lies on the table does, the best blocks against it counted
        foe = 1 - seat
        come = combat.next_attackers(g, seat)
        through = combat.best_blocks(come, combat.ready_blockers(g, foe), g.life[foe], life).through if come else 0
        left = max(-1, min(LEFT, g.life[foe] - through))
        out[f"{'me' if seat == me else 'foe'}.left.{left}"] = 1.0
        out[f"{'me' if seat == me else 'foe'}.hit"] = through / 10
    return out


WORDS = frozenset(("flying", "reach", "first strike", "double strike", "deathtouch", "lifelink", "trample", "vigilance", "haste",
                   "menace", "indestructible", "shadow", "unblockable", "cannot block", "undying", "prowess", "hexproof", "defender",
                   "flash", "protection"))


def odds(g: D.Game, seat: int) -> float:
    """How likely ``seat`` wins from the start of a turn, as the logarithm of the odds: 0 is even, 2 is seven to one."""
    if g.over is not None:
        return 30.0 if g.over == seat else -30.0 if g.over == 1 - seat else 0.0
    get, z = WEIGHTS.get, 0.0
    for name, x in features(g).items():
        z += get(name, 0.0) * x
    return z if seat == g.active else -z


def chance(g: D.Game, seat: int) -> float:
    """The same as a chance: 1.0 won, 0.0 lost."""
    return 1 / (1 + math.exp(-max(-30.0, min(30.0, odds(g, seat)))))
