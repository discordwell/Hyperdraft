"""Putting a card's abilities into the game."""
from __future__ import annotations

import copy
from typing import TYPE_CHECKING, Callable, Iterable, Optional

from . import faults
from .types import ObjectState, ZoneType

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


#: What a card is and has only while it lies on the table, beside its counters, its damage and what made it larger.
_ON_THE_TABLE = {name: getattr(ObjectState(), name) for name in (
    "tapped", "attacking", "blocking", "damage_marked", "suspected", "crewed_until_eot", "can_attack_despite_defender",
    "saddled_until_eot", "saddled_count_this_turn", "cast_half",
)}
_ON_THE_TABLE_ONLY = ("unlocked_doors", "class_level", "_warp_pending_exile", "_exile_on_leave_battlefield")
#: What still tells of a card that has left what it was there: "where X is this creature's power" asks it afterwards (CR 608.2h).
_HOW_LARGE = ("counters", "pt_modifiers", "damage", "last_damage_source")


def leave_behind(obj: GameObject, state: GameState) -> None:
    """``obj``, a card of Magic, has left the battlefield or the stack: it is as printed again, and whatever was laid on it there
    has ended (CR 400.7). How large it was stays with it until it moves on (``move_on``).

    Reported 2026-12-24: a Forest that earthbend had made a creature went back to the hand as a "Forest 3/3" with haste, and
    died and came back when it was played."""
    for ident in [i.id for i in state.interceptors.values() if i.laid_on == obj.id]:
        state.interceptors.pop(ident, None)
    for ends in (getattr(state, "_becomes_creature_cleanups", None), getattr(state, "_becomes_copy_cleanups", None)):
        for tag in [tag for tag, entry in (ends or {}).items() if entry.get("target_id") == obj.id]:
            del ends[tag]
    if obj.card_def is not None and obj.card_def.characteristics is not None and not obj.state.face_down:
        obj.name, obj.characteristics = obj.card_def.name, copy.deepcopy(obj.card_def.characteristics)
    vars(obj.state).update(_ON_THE_TABLE)
    for name in _ON_THE_TABLE_ONLY:
        vars(obj.state).pop(name, None)


def move_on(obj: GameObject) -> None:
    """``obj`` leaves a hand, a library, a graveyard or exile to be played: of how large it was once, nothing is left."""
    obj.state.counters, obj.state.damage, obj.state.last_damage_source = {}, 0, None
    if hasattr(obj.state, "pt_modifiers"):
        obj.state.pt_modifiers = []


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
    if state.game_mode != "mtg" or obj.card_def is None:
        return
    held = {name: getattr(obj.state, name) for name in ("foil", "is_token", *_HOW_LARGE) if hasattr(obj.state, name)}
    vars(obj.state).clear()
    vars(obj.state).update(vars(ObjectState(**{k: v for k, v in held.items() if k != "pt_modifiers"})), **held)
    forget_abilities(obj, state)
    if obj.card_def.setup_interceptors:
        register_abilities(obj, state, obj.card_def.setup_interceptors)
    if obj.zone == ZoneType.HAND:
        enter_hand(obj, state)


def enter_graveyard(obj: GameObject, state: GameState) -> None:
    """Give ``obj``, which has just come into a graveyard, what it can do from there ("Exile this card from your graveyard: ..."):
    ``card_def.setup_in_graveyard``. Every way into a graveyard comes through here.

    Until 2026-12-24 only a card that had died could: Qarsi Revenant thrown away for Bitter Triumph lay there and did nothing."""
    if obj.card_def is not None and callable(setup := getattr(obj.card_def, "setup_in_graveyard", None)):
        register_abilities(obj, state, setup)


def enter_hand(obj: GameObject, state: GameState) -> None:
    """Give ``obj``, which has just come into a hand, what it can do from there (cycling, the Adventure half, "Discard this
    card: ..."): ``card_def.setup_in_hand``."""
    if obj.card_def is not None and callable(setup := getattr(obj.card_def, "setup_in_hand", None)):
        register_abilities(obj, state, setup)
