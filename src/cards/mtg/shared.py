"""What cards of several colours use."""

from typing import Callable, Optional

from src.cards.interceptor_helpers import resolving
from src.engine import Event, EventType, GameObject, GameState, ZoneType
from src.engine.activated import register_activated_ability
from src.engine.queries import get_types


def caster_and_spell(state: GameState, name: str) -> tuple[Optional[str], Optional[str]]:
    """Who cast the spell of this name that resolves, and the spell's id."""
    spell = resolving(state, name)
    return (spell.controller, spell.id) if spell else (state.active_player, None)


def lessons_in_graveyard(state: GameState, player_id: str) -> int:
    """Count Lesson cards in player's graveyard."""
    graveyard = state.zones.get(f'graveyard_{player_id}')
    if graveyard is None:
        return 0
    count = 0
    for obj_id in graveyard.objects:
        obj = state.objects.get(obj_id)
        if obj and 'Lesson' in (obj.characteristics.subtypes or set()):
            count += 1
    return count


def class_level(obj: GameObject) -> int:
    return getattr(obj.state, 'class_level', 1)


def register_class_levels(obj: GameObject, level2_cost: str, level3_cost: str,
                           on_level: Optional[Callable] = None) -> None:
    """Register "<cost>: Level 2" and "<cost>: Level 3". ``on_level(obj,
    state, level)`` returns the events of "When this Class becomes level N".
    Two defs, not one in a loop: the engine merges registrations whose cost
    text and effect code are the same."""
    def gain(o: GameObject, st: GameState, level: int) -> list[Event]:
        if class_level(o) != level - 1 or o.zone != ZoneType.BATTLEFIELD:
            return []
        o.state.class_level = level
        return list(on_level(o, st, level) or []) if on_level else []

    def level_2(o: GameObject, st: GameState, targets) -> list[Event]:
        return gain(o, st, 2)

    def level_3(o: GameObject, st: GameState, targets) -> list[Event]:
        return gain(o, st, 3)

    obj.state.class_level = 1
    for level, cost, effect in ((2, level2_cost, level_2), (3, level3_cost, level_3)):
        register_activated_ability(
            obj, cost=cost, effect_fn=effect, description=f"{cost}: Level {level}",
            sorcery_speed=True,
            precondition_fn=lambda o, st, level=level: class_level(o) == level - 1,
        )


def on_battlefield(state: GameState, oid: str, card_type=None) -> bool:
    obj = state.objects.get(oid)
    return bool(obj and obj.zone == ZoneType.BATTLEFIELD
                and (card_type is None or card_type in get_types(obj, state)))


def return_to_owners_hand(oid: str, state: GameState, source_id: str) -> list[Event]:
    """A permanent, or a spell (its stack item goes with it), to its owner's hand."""
    obj = state.objects.get(oid)
    if obj is None or obj.zone not in (ZoneType.BATTLEFIELD, ZoneType.STACK):
        return []
    if obj.zone == ZoneType.STACK:
        stack = state._game.stack
        stack.items[:] = [item for item in stack.items if getattr(item, 'card_id', None) != oid]
    return [Event(type=EventType.ZONE_CHANGE,
                  payload={'object_id': oid, 'from_zone_type': obj.zone, 'to_zone_type': ZoneType.HAND,
                           'to_zone': f'hand_{obj.owner}'},
                  source=source_id)]
