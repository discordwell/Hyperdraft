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
