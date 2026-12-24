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


def forget_abilities(obj: GameObject, state: GameState) -> None:
    """Take back whatever ``obj`` has registered."""
    for ident in obj.interceptor_ids:
        state.interceptors.pop(ident, None)
    obj.interceptor_ids.clear()
    obj.stripped = False


def enter_battlefield(obj: GameObject, state: GameState) -> None:
    """Give ``obj``, which has just come onto the battlefield, what its card says, unless it has all of it still from when the
    game began. A card that has been somewhere else since is a new object (CR 400.7): what is left of its earlier life goes."""
    if obj.card_def is None or not obj.card_def.setup_interceptors:
        return
    if obj.stripped and state.game_mode == "mtg":
        forget_abilities(obj, state)
        now = obj.state
        now.activated_abilities, now.exiled_with_source, now.pt_modifiers = [], [], []
        now.suspected = now._exile_on_leave_battlefield = False
    if not obj.interceptor_ids:
        register_abilities(obj, state, obj.card_def.setup_interceptors)


def return_hidden(obj: GameObject, state: GameState) -> None:
    """``obj`` has come back into a hand or a library, and what it was has ended: it is again the card it was when the game
    began, with what it does before it is on the battlefield ("This spell costs {1} less", "When you cast this spell")."""
    if obj.stripped and state.game_mode == "mtg" and obj.card_def is not None and obj.card_def.setup_interceptors:
        forget_abilities(obj, state)
        register_abilities(obj, state, obj.card_def.setup_interceptors)


def enter_hand(obj: GameObject, state: GameState) -> None:
    """Give ``obj``, which has just come into a hand, what it can do from there (cycling, the Adventure half, "Discard this
    card: ..."): ``card_def.setup_in_hand``."""
    if obj.card_def is not None and callable(setup := getattr(obj.card_def, "setup_in_hand", None)):
        register_abilities(obj, state, setup)
