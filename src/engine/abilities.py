"""Putting a card's abilities into the game."""
from __future__ import annotations

from typing import TYPE_CHECKING, Callable, Iterable, Optional

from . import faults

if TYPE_CHECKING:
    from .types import GameObject, GameState, Interceptor


def register_abilities(obj: GameObject, state: GameState,
                       setup: Callable[[GameObject, GameState], Optional[Iterable[Interceptor]]]) -> None:
    """Run ``setup`` (a card's ``setup_interceptors``, ``setup_in_hand`` ...) for ``obj`` and register what it gives,
    each stamped with its place in time."""
    for interceptor in faults.effect(state, obj.id, "ability", setup, obj, state):
        interceptor.timestamp = state.next_timestamp()
        state.interceptors[interceptor.id] = interceptor
        obj.interceptor_ids.append(interceptor.id)


def enter_hand(obj: GameObject, state: GameState) -> None:
    """Give ``obj``, which has just come into a hand, what it can do from there (cycling, the Adventure half, "Discard this
    card: ..."): ``card_def.setup_in_hand``."""
    if obj.card_def is not None and callable(setup := getattr(obj.card_def, "setup_in_hand", None)):
        register_abilities(obj, state, setup)
