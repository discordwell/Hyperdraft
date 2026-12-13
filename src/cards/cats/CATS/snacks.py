"""CATS — Snack cards (7 cards).

Snacks have a Value (typically low) and contribute to the trick comparison
normally. If a trick contains a Snack from either player, the winner is
forced to claim into their Snack pile (or attention if Snack is full).

Capabilities exercised: on-enter-pile triggers (capability #2), replacement-
effect-style logic (Snack pile forcing — engine-level, not card-level),
some vanilla snacks.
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
from src.engine.cats import make_snack_card
from src.engine.cats_core import Triggered, CLAIMED, DRAW, ENTER, MARK, POINTS, SNACK, with_effects

from .sleek_cats import _on_enter_pile_trigger


# ---------------------------------------------------------------------------
# Snack 1: Catnip Mouse — on-enter-snack: draw
# ---------------------------------------------------------------------------

def catnip_mouse_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 1, "reason": "catnip_mouse_high"},
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_snack", react)]


CATNIP_MOUSE = make_snack_card(
    name="Catnip Mouse",
    value=2,
    rarity="common",
    setup_interceptors=catnip_mouse_setup,
)
with_effects(CATNIP_MOUSE, Triggered(ENTER, DRAW, pile=SNACK), flavor="The high is real.")


# ---------------------------------------------------------------------------
# Snack 2: Tuna Can — vanilla low
# ---------------------------------------------------------------------------

TUNA_CAN = make_snack_card(
    name="Tuna Can",
    value=1,
    rarity="common",
)
with_effects(TUNA_CAN, flavor="The can opener is the call to worship.")


# ---------------------------------------------------------------------------
# Snack 3: The Forbidden Houseplant — on-enter, attention bump
# ---------------------------------------------------------------------------

def forbidden_houseplant_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.CATS_PILE_ACTIVATE,
                payload={
                    "player": obj.controller,
                    "card_id": obj.id,
                    "pile": "pile_attention",
                    "reason": "forbidden_houseplant",
                },
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_snack", react)]


THE_FORBIDDEN_HOUSEPLANT = make_snack_card(
    name="The Forbidden Houseplant",
    value=2,
    rarity="uncommon",
    setup_interceptors=forbidden_houseplant_setup,
)
with_effects(THE_FORBIDDEN_HOUSEPLANT, Triggered(ENTER, MARK, pile=SNACK), flavor="NO. NOT THAT ONE.")


# ---------------------------------------------------------------------------
# Snack 4: A Single Crumb — vanilla
# ---------------------------------------------------------------------------

A_SINGLE_CRUMB = make_snack_card(
    name="A Single Crumb",
    value=1,
    rarity="common",
)
with_effects(A_SINGLE_CRUMB, flavor="It fell. It is now hers. (His. Theirs. The cat's.)")


# ---------------------------------------------------------------------------
# Snack 5: The Whole Roast Chicken — value 3, draws 2 on entry
# ---------------------------------------------------------------------------

def roast_chicken_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.DRAW,
                payload={"player": obj.controller, "count": 2, "reason": "roast_chicken_feast"},
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_snack", react)]


THE_WHOLE_ROAST_CHICKEN = make_snack_card(
    name="The Whole Roast Chicken",
    value=3,
    rarity="rare",
    setup_interceptors=roast_chicken_setup,
)
with_effects(THE_WHOLE_ROAST_CHICKEN, Triggered(ENTER, DRAW, 2, pile=SNACK), flavor="This was meant for the family.")


# ---------------------------------------------------------------------------
# Snack 7: The Disputed Slice of Cheese — vanilla mid
# ---------------------------------------------------------------------------

THE_DISPUTED_SLICE_OF_CHEESE = make_snack_card(
    name="The Disputed Slice of Cheese",
    value=2,
    rarity="common",
)
with_effects(THE_DISPUTED_SLICE_OF_CHEESE, flavor="Was on the floor for 0.4 seconds. It is now contested international territory.")


# ---------------------------------------------------------------------------
# Snack 8: That One Thing Off The Counter — top value
# ---------------------------------------------------------------------------

def counter_thing_setup(obj: GameObject, state: GameState):
    def react(ev: Event, st: GameState):
        return [
            Event(
                type=EventType.LIFE_CHANGE,
                payload={"player": obj.controller, "amount": 2, "reason": "counter_thing_victory"},
                source=obj.id,
            )
        ]
    return [_on_enter_pile_trigger(obj, "pile_snack", react)]


THAT_ONE_THING_OFF_THE_COUNTER = make_snack_card(
    name="That One Thing Off The Counter",
    value=3,
    rarity="rare",
    setup_interceptors=counter_thing_setup,
)
with_effects(THAT_ONE_THING_OFF_THE_COUNTER, Triggered(CLAIMED, POINTS, 2), flavor="The cat planned this. The cat has been planning this for HOURS.")


# ---------------------------------------------------------------------------
# Aggregate
# ---------------------------------------------------------------------------

SNACKS = [
    CATNIP_MOUSE,
    TUNA_CAN,
    THE_FORBIDDEN_HOUSEPLANT,
    A_SINGLE_CRUMB,
    THE_WHOLE_ROAST_CHICKEN,
    THE_DISPUTED_SLICE_OF_CHEESE,
    THAT_ONE_THING_OFF_THE_COUNTER,
]
