"""CATS — Scrappy-category Cats (7 cards).

Scrappy cats install the Scrappy rule when played as Pounce: LOWEST Value
wins. The scrappy cat wins by being the underdog. Effects often reward
losing tricks or playing junk cards.

Capabilities exercised: trick-time triggers (on_lose), pile-time triggers
(on_enter_pile), and vanilla cards.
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
from src.engine.cats_core import Triggered, DRAW, ENTER, LOSE, SNACK, WIN, with_effects

from .sleek_cats import _on_win_trigger, _on_lose_trigger, _on_enter_pile_trigger


# ---------------------------------------------------------------------------
# Scrappy 1: Gary Junior — vanilla low (scrappy bait)
# ---------------------------------------------------------------------------

GARY_JUNIOR = make_cat_card(
    name="Gary Junior",
    value=1,
    category="Scrappy",
    rarity="common",
)
with_effects(GARY_JUNIOR, flavor="Gary's son. Gary's eye. (Different eye.)")


# ---------------------------------------------------------------------------
# Scrappy 2: The Alley Phantom — on-lose draw
# ---------------------------------------------------------------------------

def alley_phantom_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "alley_phantom_skulk"},
                source=obj.id,
            )
        ]
    return [_on_lose_trigger(obj, react)]


THE_ALLEY_PHANTOM = make_cat_card(
    name="The Alley Phantom",
    value=2,
    category="Scrappy",
    rarity="uncommon",
    setup_interceptors=alley_phantom_setup,
)
with_effects(THE_ALLEY_PHANTOM, Triggered(LOSE, DRAW), flavor="She prefers the shadows anyway.")


# ---------------------------------------------------------------------------
# Scrappy 3: One-Tooth Eduardo — vanilla mid
# ---------------------------------------------------------------------------

ONE_TOOTH_EDUARDO = make_cat_card(
    name="One-Tooth Eduardo",
    value=4,
    category="Scrappy",
    rarity="common",
)
with_effects(ONE_TOOTH_EDUARDO, flavor="Eduardo has one tooth. It's enough. It's plenty.")


# ---------------------------------------------------------------------------
# Scrappy 4: Princess Mayhem the Fourth — on-win, snack-pile bonus
# (Naming chain: I (origin lost), II (also lost), III is Commander, IV plays.)
# ---------------------------------------------------------------------------

def mayhem_iv_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "mayhem_iv_chaos"},
                source=obj.id,
            )
        ]
    return [_on_win_trigger(obj, react)]


PRINCESS_MAYHEM_THE_FOURTH = make_cat_card(
    name="Princess Mayhem the Fourth",
    value=3,
    category="Scrappy",
    rarity="rare",
    setup_interceptors=mayhem_iv_setup,
)
with_effects(PRINCESS_MAYHEM_THE_FOURTH, Triggered(WIN, DRAW), flavor="The Mayhem dynasty endures.")


# ---------------------------------------------------------------------------
# Scrappy 5: The Yowling Stranger — vanilla high (scrappy bomb if rule flips)
# ---------------------------------------------------------------------------

THE_YOWLING_STRANGER = make_cat_card(
    name="The Yowling Stranger",
    value=8,
    category="Scrappy",
    rarity="uncommon",
)
with_effects(THE_YOWLING_STRANGER, flavor="No one knows this cat. Everyone knows this cat. The neighborhood weeps at 4 a.m.")


# ---------------------------------------------------------------------------
# Scrappy 6: The Bedraggled Earl — on-enter-snack draw (snack synergy)
# ---------------------------------------------------------------------------

def bedraggled_earl_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "bedraggled_earl_snack"},
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_snack", react)]


THE_BEDRAGGLED_EARL = make_cat_card(
    name="The Bedraggled Earl",
    value=5,
    category="Scrappy",
    rarity="rare",
    setup_interceptors=bedraggled_earl_setup,
)
with_effects(THE_BEDRAGGLED_EARL, Triggered(ENTER, DRAW, pile=SNACK), flavor="Title intact. Dignity, less so.")


# ---------------------------------------------------------------------------
# Scrappy 7: Maximum Carnage — top of curve, on-win and on-lose both fire
# ---------------------------------------------------------------------------

def maximum_carnage_setup(obj: GameObject, state: GameState):
    def react_lose(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "maximum_carnage_lose"},
                source=obj.id,
            )
        ]

    return [
        _on_lose_trigger(obj, react_lose),
    ]


# Nerf: dropped the on-win +1 score bonus (deckbuilding-pass flagged her as
# the second strongest card — Value 10 with positive payoff in both win+lose
# paths is too much). Keeping the lose-draw consolation; the 10 Value alone
# is still a top-tier stat. Card text updated.
MAXIMUM_CARNAGE = make_cat_card(
    name="Maximum Carnage",
    value=10,
    category="Scrappy",
    rarity="mythic",
    setup_interceptors=maximum_carnage_setup,
)
with_effects(MAXIMUM_CARNAGE, Triggered(LOSE, DRAW), flavor="Win is its own reward; the curtains are ruined.")


# ---------------------------------------------------------------------------
# Aggregate
# ---------------------------------------------------------------------------

SCRAPPY_CATS = [
    GARY_JUNIOR,
    THE_ALLEY_PHANTOM,
    ONE_TOOTH_EDUARDO,
    PRINCESS_MAYHEM_THE_FOURTH,
    THE_YOWLING_STRANGER,
    THE_BEDRAGGLED_EARL,
    MAXIMUM_CARNAGE,
]
