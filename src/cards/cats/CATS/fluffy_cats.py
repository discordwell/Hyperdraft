"""CATS — Fluffy-category Cats (8 cards).

Fluffy cats install the Fluffy rule when played as Pounce: highest Value wins,
ties go to whoever has fewer total cards across scoring piles (the underdog
cat wins social ties). Mechanically they reward "behind" play and have
pile-time triggers that scale by pile size.

Capabilities exercised: pile-time triggers (on_pile_cap_reached),
round-time triggers (on_round_start, on_round_end), some vanilla.
"""

from __future__ import annotations

from src.engine import (
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    new_id,
)
from src.engine.cats import make_cat_card
from src.engine.cats_core import Triggered, DRAW, ENTER, GAME_END, NAP, POINTS, ROUND_END, TERRITORY, WIN, with_effects

from .sleek_cats import _on_win_trigger, _on_enter_pile_trigger, _on_lose_trigger


# ---------------------------------------------------------------------------
# Helper: on round-start / round-end trigger
# ---------------------------------------------------------------------------

def _on_round_start_trigger(obj: GameObject, react_fn):
    def filter_fn(ev: Event, st: GameState) -> bool:
        return ev.type == EventType.CATS_ROUND_START

    def handler(ev: Event, st: GameState) -> InterceptorResult:
        new_events = react_fn(ev, st) or []
        return InterceptorResult(
            action=InterceptorAction.REACT if new_events else InterceptorAction.PASS,
            new_events=new_events,
        )

    return Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=filter_fn,
        handler=handler,
        duration="forever",
    )


def _on_round_end_trigger(obj: GameObject, react_fn):
    def filter_fn(ev: Event, st: GameState) -> bool:
        return ev.type == EventType.CATS_ROUND_END

    def handler(ev: Event, st: GameState) -> InterceptorResult:
        new_events = react_fn(ev, st) or []
        return InterceptorResult(
            action=InterceptorAction.REACT if new_events else InterceptorAction.PASS,
            new_events=new_events,
        )

    return Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=filter_fn,
        handler=handler,
        duration="forever",
    )


def _on_pile_cap_trigger(obj: GameObject, pile: str, react_fn):
    """REACT when ANY player's named pile hits its cap (filter on payload's player)."""
    def filter_fn(ev: Event, st: GameState) -> bool:
        if ev.type != EventType.CATS_PILE_CAPPED:
            return False
        return (
            ev.payload.get("player") == obj.controller
            and ev.payload.get("pile") == pile
        )

    def handler(ev: Event, st: GameState) -> InterceptorResult:
        new_events = react_fn(ev, st) or []
        return InterceptorResult(
            action=InterceptorAction.REACT if new_events else InterceptorAction.PASS,
            new_events=new_events,
        )

    return Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=filter_fn,
        handler=handler,
        duration="forever",
    )


# ---------------------------------------------------------------------------
# Fluffy 1: Sir Reginald Loafington II — pile-cap reward
# (The character also exists as a Commander; this is "II", his son.)
# ---------------------------------------------------------------------------

def reginald_ii_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.LIFE_CHANGE,
                payload={"player": obj.controller, "amount": 3, "reason": "reginald_ii_nap_cap"},
                source=obj.id,
            )
        ]
    return [_on_pile_cap_trigger(obj, "pile_nap", react)]


SIR_REGINALD_LOAFINGTON_II = make_cat_card(
    name="Sir Reginald Loafington II",
    value=5,
    category="Fluffy",
    rarity="rare",
    setup_interceptors=reginald_ii_setup,
)
with_effects(SIR_REGINALD_LOAFINGTON_II, Triggered(GAME_END, POINTS, 3, if_full=NAP), flavor="The loaf legacy continues.")


# ---------------------------------------------------------------------------
# Fluffy 2: Cinnamon Bun — round-start fluff
# ---------------------------------------------------------------------------

def cinnamon_bun_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        round_no = ev.payload.get("round_number", 0)
        if round_no % 3 != 0:
            return []
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "cinnamon_bun_warmth"},
                source=obj.id,
            )
        ]
    return [_on_round_start_trigger(obj, react)]


CINNAMON_BUN = make_cat_card(
    name="Cinnamon Bun",
    value=4,
    category="Fluffy",
    rarity="uncommon",
    setup_interceptors=cinnamon_bun_setup,
)
with_effects(CINNAMON_BUN, Triggered(ROUND_END, DRAW, rounds=(3, 6)), flavor="A bun, you understand.")


# ---------------------------------------------------------------------------
# Fluffy 3: Marshmallow — on-enter draw
# ---------------------------------------------------------------------------

def marshmallow_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "marshmallow_squish"},
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_territory", react)]


MARSHMALLOW = make_cat_card(
    name="Marshmallow",
    value=3,
    category="Fluffy",
    rarity="common",
    setup_interceptors=marshmallow_setup,
)
with_effects(MARSHMALLOW, Triggered(ENTER, DRAW, pile=TERRITORY), flavor="He squishes most pleasingly.")


# ---------------------------------------------------------------------------
# Fluffy 4: Sergeant Snuggles — vanilla anchor
# ---------------------------------------------------------------------------

SERGEANT_SNUGGLES = make_cat_card(
    name="Sergeant Snuggles",
    value=8,
    category="Fluffy",
    rarity="uncommon",
)
with_effects(SERGEANT_SNUGGLES, flavor="Reporting for duty. Duty is being snuggled.")


# ---------------------------------------------------------------------------
# Fluffy 5: Pillow Princess — round-end bonus when you're behind
# ---------------------------------------------------------------------------

def pillow_princess_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        # Only if behind on total pile cards
        from src.engine.cats import _pile_total  # type: ignore[attr-defined]
        try:
            my_total = _pile_total(st, obj.controller)
            opp_total = max(
                (_pile_total(st, pid) for pid in st.players if pid != obj.controller),
                default=0,
            )
            if my_total >= opp_total:
                return []
        except Exception:
            return []
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "pillow_princess_solace"},
                source=obj.id,
            )
        ]
    return [_on_round_end_trigger(obj, react)]


PILLOW_PRINCESS = make_cat_card(
    name="Pillow Princess",
    value=6,
    category="Fluffy",
    rarity="rare",
    setup_interceptors=pillow_princess_setup,
)
with_effects(PILLOW_PRINCESS, Triggered(ROUND_END, DRAW, if_behind=True), flavor="She has been wronged.")


# ---------------------------------------------------------------------------
# Fluffy 6: Biscuit — vanilla high
# ---------------------------------------------------------------------------

BISCUIT = make_cat_card(
    name="Biscuit",
    value=7,
    category="Fluffy",
    rarity="common",
)
with_effects(BISCUIT, flavor="Biscuit kneads the air. Biscuit IS the bakery.")


# ---------------------------------------------------------------------------
# Fluffy 7: Toby the Tubster — value 1, fat and happy (vanilla)
# ---------------------------------------------------------------------------

TOBY_THE_TUBSTER = make_cat_card(
    name="Toby the Tubster",
    value=1,
    category="Fluffy",
    rarity="common",
)
with_effects(TOBY_THE_TUBSTER, flavor="Toby is large. Toby has feelings about this. Toby continues.")


# ---------------------------------------------------------------------------
# Fluffy 8: Empress Pomf — top of curve, fires on win, draws AND life
# ---------------------------------------------------------------------------

def empress_pomf_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "empress_pomf"},
                source=obj.id,
            ),
            Event(
                type=EventType.LIFE_CHANGE,
                payload={"player": obj.controller, "amount": 2, "reason": "empress_pomf_grace"},
                source=obj.id,
            ),
        ]
    return [_on_win_trigger(obj, react)]


EMPRESS_POMF = make_cat_card(
    name="Empress Pomf",
    value=9,
    category="Fluffy",
    rarity="rare",
    setup_interceptors=empress_pomf_setup,
)
with_effects(EMPRESS_POMF, Triggered(WIN, DRAW), Triggered(WIN, POINTS, 2), flavor="The fluff has spoken.")


# ---------------------------------------------------------------------------
# Aggregate
# ---------------------------------------------------------------------------

FLUFFY_CATS = [
    SIR_REGINALD_LOAFINGTON_II,
    CINNAMON_BUN,
    MARSHMALLOW,
    SERGEANT_SNUGGLES,
    PILLOW_PRINCESS,
    BISCUIT,
    TOBY_THE_TUBSTER,
    EMPRESS_POMF,
]
