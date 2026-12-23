"""What a position is worth to a seat, in points: about one for each point of power on the table.

``weights.json`` holds the numbers. They are fitted to who won in matches the bot played against itself
(``scripts/cube/fit.py``): what a card is worth on the table beyond its size, and what it is worth in hand."""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

from src.engine import draft_core as D

WEIGHTS = Path(__file__).with_name("weights.json")
W: dict[str, Any] = json.loads(WEIGHTS.read_text())
TABLE: dict[str, float] = W["table"]    # a permanent, beyond its size and words
HAND: dict[str, float] = W["hand"]      # a card in hand
WORDS: dict[str, tuple[float, float]] = {k: tuple(v) for k, v in W["words"].items()}  # word: (flat, for each power)
POWER, TOUGH, LAND = W["power"], W["tough"], W["land"]
CARD = W["card"]                        # an unseen card in a hand
HELD = W.get("held_lands", (0.9, 0.3))  # a land in hand: the first two, the rest
LIFE_SPAN, LIFE_SCALE, DEAD = W["life_span"], W["life_scale"], 400.0
_LIFE = [-DEAD] + [LIFE_SCALE * (1 - math.exp(-n / LIFE_SPAN)) for n in range(1, 121)]


def life_value(n: int) -> float:
    return _LIFE[n] if 0 < n < 121 else -DEAD + n if n <= 0 else _LIFE[120]


def size_value(p: int, t: int, kw: frozenset) -> float:
    if t <= 0:
        return 0.0
    p = max(p, 0)
    out = POWER * p + TOUGH * min(t, 8)
    for word in kw:
        w = WORDS.get(word)
        if w is not None:
            out += w[0] + w[1] * p
    return max(out, 0.2)


def beyond(card: D.Card) -> float:
    """What a permanent is worth on the table beyond its size and words."""
    known = TABLE.get(card.name)
    if known is None:
        known = 0.0 if card.creature or card.land or D.is_spellcard(card) else 0.6 + 0.8 * card.mv
    return known


def in_hand(card: D.Card) -> float:
    """What a card is worth in hand: less than it is on the table, or it would stay there."""
    known = HAND.get(card.name)
    if known is None:
        known = 1.0 + 0.45 * card.mv
        if card.creature:
            known = min(known, 0.7 * (beyond(card) + size_value(card.p, card.t, card.kw)) + 0.2)
        elif not D.is_spellcard(card):
            known = 0.7 * beyond(card)
        HAND[card.name] = known
    return known


def permanent_value(g: D.Game, o: D.Obj, v: D.Seen | None) -> float:
    out = beyond(o.card)
    if v is not None:
        out += size_value(v.p, v.t, v.kw)
        if o.marks and "stays tapped" in o.marks:
            out -= 0.4
    if o.att is not None and o.card.aura is not None:
        out = TABLE.get(o.card.name, 0.3) if o.card.makes != "holds" else 0.0
    return out


LANDS = [0.0]
for _n in range(1, 21):
    LANDS.append(LANDS[-1] + LAND * (1.0 if _n <= 3 else 0.8 if _n <= 5 else 0.4 if _n <= 7 else 0.1))


def side_value(g: D.Game, seat: int, vw: dict[str, D.Seen]) -> float:
    """What the seat has on the table: creatures as they are, lands and the rest."""
    out, lands = 0.0, 0
    held = {g.obj[i].att for i in g.bf if g.obj[i].card.makes == "holds"}
    for i in g.bf:
        o = g.obj[i]
        if o.ctl != seat:
            continue
        if o.card.land:
            lands += 1
            continue
        worth = permanent_value(g, o, vw.get(i))
        out += worth * 0.25 if i in held else worth
    return out + LANDS[min(lands, 20)]


def hand_value(g: D.Game, seat: int, known: frozenset) -> float:
    """Cards in hand: the ones in ``known`` by what they are, the others by the average."""
    out, lands = 0.0, 0
    for i in g.hand[seat]:
        if i in known:
            card = g.obj[i].card
            if card.land:
                lands += 1
                out += HELD[lands > 2]
            else:
                out += in_hand(card)
        else:
            out += CARD
    return out


def value(g: D.Game, seat: int, known: frozenset) -> float:
    """The whole position, seat's side less the other's."""
    if g.over is not None:
        return 0.0 if g.over < 0 else DEAD * 2 if g.over == seat else -DEAD * 2
    vw = D.view(g)
    foe = 1 - seat
    return (side_value(g, seat, vw) - side_value(g, foe, vw) + life_value(g.life[seat]) - life_value(g.life[foe])
            + hand_value(g, seat, known) - CARD * len(g.hand[foe]))
