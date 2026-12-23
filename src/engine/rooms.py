"""Rooms (Duskmourn): an enchantment with two doors, each with its own name, cost and text.

The card prints both, ``Name {cost}:`` over each half (``doors``). Either is cast from the hand (CR 709.5): the first by the
card's plain cast, the second as ``hand:door`` (``priority.py``), which marks the card (``cast_as``). As it enters, the door it
was cast as is unlocked; the other opens for its cost, any time its controller could cast a sorcery, without the stack.
``UNLOCK_DOOR`` opens one (``obj.state.unlocked_doors``), and "When you unlock this door" triggers on that event
(``interceptor_helpers.make_room_setup``).

What a room is worth in mana follows its doors (CR 202.3d, 709.4, 709.5): both in every zone but two, on the stack the one it
was cast as, on the battlefield those that are open.
"""
from __future__ import annotations

import functools
import re
from typing import NamedTuple, Optional

from .types import (
    Event,
    EventType,
    GameObject,
    GameState,
    ZoneType,
)

_DOOR = re.compile(r"^(\S[^{\n]*?) ((?:\{[^}]+\})+):?", re.M)


class Door(NamedTuple):
    name: str
    cost: str
    text: str


@functools.lru_cache(maxsize=None)
def _printed_doors(text: str) -> tuple[Door, ...]:
    halves = [half.strip() for half in text.split("//")]
    found = [(m, half) for half in halves if (m := _DOOR.match(half)) is not None]
    return tuple(Door(m[1], m[2], half[m.end():].strip()) for m, half in found) if len(found) == 2 else ()


def doors(card: Optional[GameObject]) -> tuple[Door, ...]:
    """The two doors a room prints; none for any other card."""
    if card is None or card.card_def is None or "Room" not in card.characteristics.subtypes:
        return ()
    return _printed_doors(card.card_def.text or "")


def second_door(card: Optional[GameObject]) -> Optional[Door]:
    """The door ``hand:door`` casts."""
    return next(iter(doors(card)[1:]), None)


def cast_as(card: GameObject) -> Optional[Door]:
    """The door a room was last cast as."""
    both = doors(card)
    return next((d for d in both if d.name == getattr(card.state, "cast_door", None)), both[0] if both else None)


def open_doors(card: GameObject) -> tuple[Door, ...]:
    """Those that count now: on the stack the one it was cast as, on the battlefield the unlocked ones, elsewhere both."""
    if card.zone == ZoneType.STACK:
        return tuple(filter(None, [cast_as(card)]))
    if card.zone != ZoneType.BATTLEFIELD:
        return doors(card)
    unlocked = getattr(card.state, "unlocked_doors", None) or ()
    return tuple(d for d in doors(card) if d.name in unlocked)


def called(card: GameObject) -> str:
    """The name it goes by: a room on the stack or the battlefield has only its open doors' names."""
    if card.zone not in (ZoneType.STACK, ZoneType.BATTLEFIELD) or card.state.face_down:
        return card.name
    return " // ".join(d.name for d in open_doors(card)) or card.name


def cost_of(card: GameObject) -> str:
    """The mana cost its mana value is counted from: a room's is that of its open doors."""
    if not doors(card):
        return card.characteristics.mana_cost or ""
    return "".join(d.cost for d in open_doors(card))


def _handle_unlock_door(event: Event, state: GameState) -> list[Event]:
    """Resolve an UNLOCK_DOOR event by marking the door unlocked.

    Payload:
        object_id: the Room being mutated
        door_name: the name of the door that was unlocked
    """
    obj_id = event.payload.get("object_id")
    door_name = event.payload.get("door_name")
    if not obj_id or not door_name:
        return []
    obj = state.objects.get(obj_id)
    if obj is None:
        return []
    if not isinstance(getattr(obj.state, "unlocked_doors", None), list):
        obj.state.unlocked_doors = []
    if door_name not in obj.state.unlocked_doors:
        obj.state.unlocked_doors.append(door_name)
    return []


ROOMS_EVENT_HANDLERS = {
    EventType.UNLOCK_DOOR: _handle_unlock_door,
}


__all__ = [
    "ROOMS_EVENT_HANDLERS", "Door", "called", "cast_as", "cost_of", "doors", "open_doors", "second_door",
]
