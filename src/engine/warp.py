"""
Edge of Eternities — Warp mechanic.

A card with Warp may be cast from its owner's hand for its warp cost (an
alternate cost), each time it is in the hand. The permanent a warped spell
becomes is exiled at the beginning of the next end step; its owner may cast
the card from exile on a later turn, for its mana cost.

Reference card text:
    "Warp {2}{R}{R} (You may cast this card from your hand for its warp
     cost. Exile this creature at the beginning of the next end step,
     then you may cast it from exile on a later turn.)"

The cast path (``src/engine/priority.py``) offers the warp cast from the hand
(``is_warp_castable_from_hand``, ``parse_warp_cost``), marks the spell
(``mark_warp_cast``) and schedules the end-step exile
(``schedule_warp_exile_for_object``). The exile records the turn, and
``cast_permission.query_cast_permission`` lets the owner cast the card from
exile on a later turn (``warp_exile_cast_allowed``).
"""

from __future__ import annotations

import functools
import re
from typing import Optional

from .types import (
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    ZoneType,
    new_id,
)
from .mana import ManaCost


# =============================================================================
# Text parsing
# =============================================================================

# Match "Warp {2}{R}{R}" — a Warp keyword followed by one or more {...} symbols.
# The reminder text in parentheses (if present) is ignored by this regex.
_WARP_COST_RE = re.compile(
    r"\bWarp\s*((?:\{[^}]+\})+)",
    re.IGNORECASE,
)


@functools.lru_cache(maxsize=None)
def parse_warp_cost(text: Optional[str]) -> Optional[ManaCost]:
    """Return the parsed warp cost from a card's rules text, or None.

    Examples:
        "Warp {2}{R}{R}"       -> ManaCost({2}{R}{R})
        "Warp {W}"             -> ManaCost({W})
        "Warp {X}{G}"          -> ManaCost({X}{G})
        "no warp here"         -> None
    """
    if not text:
        return None
    m = _WARP_COST_RE.search(text)
    if not m:
        return None
    cost_str = m.group(1)
    try:
        return ManaCost.parse(cost_str)
    except Exception:
        return None


def card_has_warp(card: object) -> bool:
    """Return True if the card definition (or game object) has a printed warp cost."""
    text: Optional[str] = None
    card_def = getattr(card, "card_def", None) or card
    text = getattr(card_def, "text", None)
    return parse_warp_cost(text) is not None


# =============================================================================
# Cast-time bookkeeping (used by the priority system)
# =============================================================================

# Marker attribute on GameObject.state. When set, the object was cast for
# its warp cost and should be exiled at the next end step.
_WARP_PENDING_FLAG = "_warp_pending_exile"


def mark_warp_cast(obj: GameObject) -> None:
    """Mark this object as having been warp-cast (for end-step exile)."""
    if obj is None or getattr(obj, "state", None) is None:
        return
    setattr(obj.state, _WARP_PENDING_FLAG, True)


def is_warp_pending(obj: GameObject) -> bool:
    """Return True if this object was warp-cast and is awaiting end-step exile."""
    if obj is None or getattr(obj, "state", None) is None:
        return False
    return bool(getattr(obj.state, _WARP_PENDING_FLAG, False))


def clear_warp_pending(obj: GameObject) -> None:
    """Clear the warp-pending flag (after exile fires or if cast is countered)."""
    if obj is None or getattr(obj, "state", None) is None:
        return
    if hasattr(obj.state, _WARP_PENDING_FLAG):
        try:
            delattr(obj.state, _WARP_PENDING_FLAG)
        except Exception:  # pragma: no cover
            setattr(obj.state, _WARP_PENDING_FLAG, False)


# Marker attribute on GameObject.state: the turn on which the warp end-step
# exile took the card. Its owner may cast it from exile on a later turn.
_WARP_EXILED_ON_TURN = "_warp_exiled_on_turn"


def warp_exile_cast_allowed(obj: GameObject, state: GameState, player_id: str) -> bool:
    """Whether ``player_id`` may cast ``obj`` from exile now: its warp exile
    took it there on an earlier turn, it is still in exile, and they own it."""
    if obj is None or obj.zone != ZoneType.EXILE or obj.owner != player_id:
        return False
    exiled_on = getattr(obj.state, _WARP_EXILED_ON_TURN, None)
    return exiled_on is not None and state.turn_number > exiled_on


def clear_warp_exile(obj: GameObject) -> None:
    """Forget the warp exile (the card was cast, so it has left exile)."""
    if obj is not None and hasattr(obj.state, _WARP_EXILED_ON_TURN):
        delattr(obj.state, _WARP_EXILED_ON_TURN)


# =============================================================================
# End-step exile interceptor
# =============================================================================

def register_warp_end_step_exile(
    state: GameState,
    obj: GameObject,
    controller_id: str,
) -> Interceptor:
    """Register a one-shot interceptor that exiles ``obj`` at the next end step.

    The interceptor fires once on PHASE_START with phase == 'end_step'. If
    the object is still on the battlefield, it emits an EXILE event; if not
    (it died, was bounced, etc.), the trigger does nothing — matching the
    actual card behavior.

    The interceptor is registered against ``obj`` so it is cleaned up when
    the object's interceptors are cleaned up.
    """
    obj_id = obj.id

    def _filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        return event.payload.get("phase") == "end_step"

    def _handler(event: Event, st: GameState) -> InterceptorResult:
        current = st.objects.get(obj_id)
        if current is None or current.zone != ZoneType.BATTLEFIELD or not is_warp_pending(current):
            # It left the battlefield, or this permanent was not warped (the
            # warped spell was countered and the card cast again another way).
            return InterceptorResult(action=InterceptorAction.PASS)

        clear_warp_pending(current)
        # "... then you may cast it from exile on a later turn."
        setattr(current.state, _WARP_EXILED_ON_TURN, st.turn_number)

        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=[
                Event(
                    type=EventType.WARP_EXILE,
                    payload={"object_id": obj_id, "reason": "warp_end_step"},
                    source=obj_id,
                    controller=controller_id,
                ),
                Event(
                    type=EventType.EXILE,
                    payload={"object_id": obj_id, "reason": "warp_end_step"},
                    source=obj_id,
                    controller=controller_id,
                ),
            ],
        )

    interceptor = Interceptor(
        id=new_id(),
        source=obj_id,
        controller=controller_id,
        priority=InterceptorPriority.REACT,
        filter=_filter,
        handler=_handler,
        duration="forever",
        uses_remaining=1,
    )
    interceptor.timestamp = state.next_timestamp()
    state.interceptors[interceptor.id] = interceptor
    if interceptor.id not in obj.interceptor_ids:
        obj.interceptor_ids.append(interceptor.id)

    # Emit a marker event so triggers on warp-cast can react.
    # (Not pushed through the pipeline here; callers may emit if desired.)
    return interceptor


def schedule_warp_exile_for_object(
    state: GameState,
    obj: GameObject,
    controller_id: str,
) -> Optional[Interceptor]:
    """Public entry point: if ``obj`` was warp-cast, set up its end-step exile.

    Idempotent: returns the existing/new interceptor or None if the object
    is not warp-pending.
    """
    if obj is None:
        return None
    if not is_warp_pending(obj):
        return None
    # Avoid double-registration if this is called multiple times.
    for iid in list(obj.interceptor_ids):
        existing = state.interceptors.get(iid)
        if existing is None:
            continue
        if getattr(existing, "_warp_marker", False):
            return existing
    interceptor = register_warp_end_step_exile(state, obj, controller_id)
    setattr(interceptor, "_warp_marker", True)
    return interceptor


# =============================================================================
# Cast-from-hand eligibility
# =============================================================================

def is_warp_castable_from_hand(
    card: GameObject,
    state: GameState,
    player_id: str,
) -> bool:
    """Whether ``card`` has a warp cost and is in ``player_id``'s hand. Mana
    and timing are the cast path's checks (``priority.py``)."""
    if card is None or card.zone != ZoneType.HAND:
        return False
    if card.controller != player_id and card.owner != player_id:
        return False
    return card_has_warp(card)


def get_warp_cost(card: GameObject) -> Optional[ManaCost]:
    """Return the parsed warp cost for ``card``, or None if it has no Warp."""
    text = None
    card_def = getattr(card, "card_def", None)
    if card_def is not None:
        text = getattr(card_def, "text", None)
    if text is None:
        text = getattr(card, "text", None)
    return parse_warp_cost(text)
