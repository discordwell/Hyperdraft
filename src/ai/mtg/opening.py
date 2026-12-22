"""The mulligan, a rule per deck: land count, colours, a play by turn 2-3.

A seven is kept when its lands are within the deck's bounds (``MULLIGAN``), they make every colour the deck needs by turn
3, and it holds a spell they cast by turn 3 (mana value at most 3 and at most its lands plus one). After one mulligan the
six kept (the seven less the card ``bottom`` picks) need only lands within the bounds; after two, any hand is kept, so
this rule never goes below five. ``bottom`` puts back the cards the rule values least: lands past the deck's ideal count,
else the costliest spells.
"""
from __future__ import annotations

from typing import Any, Optional

from src.ai.core.port import Action, Decision
from src.ai.mtg import port as P
from src.ai.mtg.worth import colours_of, mana_value, symbols
from src.engine.types import CardType

# deck: (fewest lands, most lands, ideal lands in a kept hand, the colours it needs by turn 3, each set one land
# must make). Bounds from each deck's land count: 26-27 lands (control, landfall) keep 2 to 5, 21-24 keep 2 to 4.
MULLIGAN = {
    "azorius_simulacrum_netdeck": (2, 5, 3, ({"W"}, {"U"})),
    "mono_red_netdeck": (2, 4, 2, ({"R"},)),
    "sc32_2026_02_03_1st_mono_green_landfall_netdeck": (2, 5, 3, ({"G"},)),
    "golgari_midrange_netdeck": (2, 4, 3, ({"B"}, {"G"})),
    "sc64_2026_02_02_7th_ub_netdeck": (2, 5, 3, ({"U"}, {"B"})),
    "sc32_2026_02_03_4th_izzet_lessons_netdeck": (2, 4, 3, ({"U"}, {"R"})),
    "jeskai_control_netdeck": (2, 5, 3, ({"U"}, {"W", "R"})),
    "simic_ouroboroid_netdeck": (2, 4, 3, ({"G"}, {"U"})),
}
DEFAULT_MULLIGAN = (2, 5, 3, ())


def _is_land(obj: Any) -> bool:
    return CardType.LAND in obj.characteristics.types


def keeps(hand: list[Any], deck: Optional[str], taken: int) -> bool:
    """Whether the mulligan rule keeps ``hand`` (the cards it keeps, after ``taken`` mulligans' bottoms)."""
    fewest, most, _ideal, needs = MULLIGAN.get(deck or "", DEFAULT_MULLIGAN)
    if taken >= 2:
        return True
    lands = [c for c in hand if _is_land(c)]
    if not fewest <= len(lands) <= most:
        return False
    if taken:
        return True
    made = set().union(*(colours_of(c) for c in lands)) if lands else set()
    if not all(need & made for need in needs):
        return False
    return any(not _is_land(c) and mana_value(c.characteristics.mana_cost) <= min(3, len(lands) + 1)
               and all(symbol & made for symbol in symbols(c.characteristics.mana_cost)) for c in hand)


def bottom(hand: list[Any], deck: Optional[str], n: int) -> list[Any]:
    """The ``n`` cards of ``hand`` the rule values least: lands past the ideal count, then the costliest spells."""
    _fewest, _most, ideal, _needs = MULLIGAN.get(deck or "", DEFAULT_MULLIGAN)
    order = {id(c): i for i, c in enumerate(hand)}
    lands = [c for c in hand if _is_land(c)]
    spells = sorted((c for c in hand if not _is_land(c)), key=lambda c: (-mana_value(c.characteristics.mana_cost), order[id(c)]))
    out: list[Any] = []
    while len(out) < n:
        spare = [c for c in lands if c not in out]
        if spare and len(lands) - sum(1 for c in out if _is_land(c)) > ideal:
            out.append(spare[-1])
        elif any(c not in out for c in spells):
            out.append(next(c for c in spells if c not in out))
        else:
            out.append(next(c for c in hand if c not in out))
    return out


def _hand(game: Any, seat: str) -> list[Any]:
    return [game.state.objects[o] for o in game.state.zones[f"hand_{seat}"].objects]


def mulligan_action(game: Any, decision: Decision, port: Any, deck: Optional[str]) -> Action:
    """Keep or mulligan by ``keeps``, judged on the cards kept after this mulligan's bottoms."""
    taken = ((getattr(game.state, "_mtg_port", None) or {}).get("mull") or {}).get("taken", 0)
    hand = _hand(game, decision.seat)
    kept = [c for c in hand if c not in bottom(hand, deck, min(taken, len(hand)))]
    want = "keep" if keeps(kept, deck, taken) else "mulligan"
    return next(a for a in port.legal(game, decision) if a.id == want)


def bottom_action(game: Any, decision: Decision, port: Any, deck: Optional[str]) -> Action:
    """The kept hand's bottom cards (the port's ``choice`` while a mulligan's bottom is open)."""
    n = game.state._mtg_port["mull"]["bottom"]
    hand = _hand(game, decision.seat)
    picked = {c.id for c in bottom(hand, deck, n)}
    ids = [c.id for c in hand if c.id in picked]
    want = P.chosen(ids)
    return next((a for a in port.legal(game, decision) if a.id == want), Action(want, "bottom", "choose"))


def in_bottom(game: Any, decision: Decision) -> bool:
    mull = (getattr(game.state, "_mtg_port", None) or {}).get("mull")
    return decision.kind == "choice" and bool(mull and mull["bottom"])
