"""Effects shared by the Minecraft card sets (alpha, horror, phyrexia,
tricky_trials).

Each factory returns a card hook. Hooks are called as
``hook(obj, state, target_id)`` from play and attack, ``hook(obj, state,
attacker_id)`` from block, and ``hook(obj, state)`` from death, and return the
events the engine then emits. ``obj`` is the card's own object, so
``obj.controller`` is the player the effect works for.
"""

from __future__ import annotations

from src.engine import minecraft as mc
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.types import CardType, Event, EventType, GameState


def opponent(state: GameState, controller: str) -> str | None:
    """The first player other than ``controller`` who has not lost."""
    return next((pid for pid in state.players if pid != controller and not state.players[pid].has_lost), None)


def gain(materials: dict[str, int]):
    def effect(obj, state, target_id=None):
        return [mc.gain_materials(state, obj.controller, materials)]
    return effect


def draw(count: int):
    def effect(obj, state, target_id=None):
        return [Event(type=EventType.DRAW, payload={"player": obj.controller, "count": count}, source=obj.id)]
    return effect


def heal(amount: int):
    """Heal the controller's avatar. The LIFE_CHANGE handler keeps life under the mode's cap."""
    def effect(obj, state, target_id=None):
        return [Event(type=EventType.LIFE_CHANGE, payload={"player": obj.controller, "amount": amount}, source=obj.id)]
    return effect


def _damage(obj, target: str, amount: int) -> Event:
    return Event(
        type=EventType.DAMAGE,
        payload={"target": target, "amount": amount, "source": obj.id, "is_combat": False},
        source=obj.id,
    )


def damage_opponent(amount: int):
    """Deal ``amount`` to the opponent's avatar."""
    def effect(obj, state, target_id=None):
        opp = opponent(state, obj.controller)
        return [_damage(obj, opp, amount)] if opp else []
    return effect


def damage_attacker(amount: int):
    """Block hook: deal ``amount`` to the mob this one blocks."""
    def effect(obj, state, attacker_id):
        return [_damage(obj, attacker_id, amount)] if attacker_id else []
    return effect


def _grid_option(state: GameState, object_id: str) -> dict:
    target = state.objects[object_id]
    power, toughness = target.characteristics.power, target.characteristics.toughness
    return {
        "id": object_id,
        "label": target.card_def.name if target.card_def else object_id,
        "description": f"Mob {power}/{toughness}" if power is not None and toughness is not None else "Mob",
    }


def _avatar_option(state: GameState, player_id: str) -> dict:
    player = state.players[player_id]
    return {"id": player_id, "label": f"{player.name} (Avatar)", "description": f"Avatar · {player.life} life"}


def damage_target(amount: int, *, destroy_block: bool = False):
    """Deal ``amount`` to a target: the opponent's frontmost grid card in a
    column, or the opponent's avatar.

    A target chosen before play (``target_id``, or the column ``play_card``
    resolved) is hit. With no opponent card in front of any column, the
    avatar is hit. Otherwise the controller is asked to pick among each
    column's frontmost card and the avatar; a bot seat takes the first
    frontmost card, columns left to right. With ``destroy_block`` (TNT Blast),
    a Block that is hit is also destroyed.
    """
    def hit(obj, state, target: str) -> list[Event]:
        events = [_damage(obj, target, amount)]
        hit_obj = state.objects.get(target)
        if destroy_block and hit_obj and CardType.MC_BLOCK in hit_obj.characteristics.types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={"object_id": target, "reason": "tnt"},
                source=obj.id,
            ))
        return events

    def effect(obj, state, target_id=None):
        if target_id:
            return hit(obj, state, target_id)
        opp = opponent(state, obj.controller)
        if not opp:
            return []
        fronts = [oid for column in range(mc.GRID_SIZE) if (oid := mc.column_target(state, opp, column))]
        if not fronts:
            return hit(obj, state, opp)

        def resolve(choice, selected, st):
            chosen = selected[0] if selected else None
            if isinstance(chosen, dict):
                chosen = chosen.get("id")
            return hit(obj, st, chosen) if chosen else []

        return create_choice_and_resolve(
            state,
            choice_type="target",
            player_id=obj.controller,
            prompt=f"Deal {amount} damage to which target?",
            options=[_grid_option(state, oid) for oid in fronts] + [_avatar_option(state, opp)],
            source_id=obj.id,
            min_choices=1,
            max_choices=1,
            handler=resolve,
            heuristic_pick=[fronts[0]],
        )
    return effect


def aoe_enemy_grid(amount: int):
    """Deal ``amount`` to every card on the opponent's grid."""
    def effect(obj, state, target_id=None):
        opp = opponent(state, obj.controller)
        if not opp:
            return []
        return [_damage(obj, oid, amount) for row in (state.minecraft_grid.get(opp) or []) for oid in row if oid]
    return effect


def aoe_enemy_mobs(amount: int):
    """Deal ``amount`` to every opponent mob in the battle row."""
    def effect(obj, state, target_id=None):
        opp = opponent(state, obj.controller)
        battlefield = state.zones.get("battlefield")
        if not opp or not battlefield:
            return []
        events: list[Event] = []
        for oid in list(battlefield.objects):
            o = state.objects.get(oid)
            if not o or o.controller != opp or CardType.MC_MOB not in o.characteristics.types:
                continue
            if o.state.mc_grid_x is not None:
                continue
            events.append(_damage(obj, oid, amount))
        return events
    return effect


def summon_token(name: str, attack: int, health: int, subtypes: set[str], count: int = 1):
    """Create ``count`` ``attack``/``health`` mob tokens for the controller,
    with ``subtypes`` plus "Mob". Works as a play hook (``target_id``), a
    block hook (``attacker_id``) or a death hook, and ignores the target."""
    def effect(obj, state, target_id=None, attacker_id=None):
        return [
            mc.make_minecraft_token(name, obj.controller, attack, health, set(subtypes) | {"Mob"})
            for _ in range(count)
        ]
    return effect


def grant_keyword(keyword: str):
    """Give the target object a Minecraft keyword for good. The grant goes on
    that object's abilities, never on the card definition."""
    def effect(obj, state, target_id=None):
        if not target_id or target_id not in state.objects:
            return []
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={"object_id": target_id, "keyword": keyword, "duration": "permanent"},
            source=obj.id,
        )]
    return effect


def explore_free(obj, state, target_id=None):
    """Upgrade the controller's first upgradable biome, without using the
    avatar action (Explore Map)."""
    biomes = state.minecraft_biomes.get(obj.controller, [])
    for i, biome in enumerate(biomes):
        repl = mc.BIOME_UPGRADES.get(biome.get("name"))
        if repl:
            biomes[i] = dict(repl, yields=dict(repl["yields"]))
            return [Event(
                type=EventType.MC_EXPLORE_BIOME,
                payload={"player": obj.controller, "biome_index": i, "biome": biomes[i]},
                source=obj.id,
            )]
    return []


def explore_with_avatar_action(obj, state, target_id=None):
    """Explore the controller's first upgradable biome as the avatar action
    (Scout New Biome); nothing if that action is used.

    ``mc.explore_biome`` emits MC_EXPLORE_BIOME itself, and this hook returns
    that event too, so play_card emits it a second time.
    """
    player = state.players.get(obj.controller)
    if not player or player.mc_avatar_action_used:
        return []
    for i, biome in enumerate(state.minecraft_biomes.get(obj.controller, []) or []):
        if mc.BIOME_UPGRADES.get(biome.get("name")):
            ok, _msg, events = mc.explore_biome(state._game, obj.controller, i)
            return events if ok else []
    return []
