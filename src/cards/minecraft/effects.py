"""Effects shared by the Minecraft card sets (alpha, horror, phyrexia,
tricky_trials).

Each factory returns a card hook. Hooks are called as
``hook(obj, state, target_id)`` from play and attack, ``hook(obj, state,
attacker_id)`` from block, and ``hook(obj, state)`` from death, and return the
events the engine then emits. ``obj`` is the card's own object, so
``obj.controller`` is the player the effect works for. A play hook that reads
its target carries the card's target rule (``mc.targets``); the engine checks
a play's target against it before the card is paid for.
"""

from __future__ import annotations

from src.engine import minecraft as mc
from src.engine.types import CardDefinition, CardType, Event, EventType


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
        opp = mc.opponent(state, obj.controller)
        return [_damage(obj, opp, amount)] if opp else []
    return effect


def damage_attacker(amount: int):
    """Block hook: deal ``amount`` to the mob this one blocks."""
    def effect(obj, state, attacker_id):
        return [_damage(obj, attacker_id, amount)] if attacker_id else []
    return effect


def damage_target(amount: int, *, destroy_block: bool = False, rule: mc.TargetRule = mc.ENEMY_TARGET):
    """Deal ``amount`` to the target the play names. ``rule`` is what the
    card may target ("a target" by default: an enemy mob, the front card of
    an enemy column, or the enemy avatar); the engine checks the play's
    target against it before the card is paid for. With no target (a replay
    that names none) it does nothing. With ``destroy_block`` (TNT Blast), a
    Block that is hit is also destroyed.
    """
    def effect(obj, state, target_id=None):
        if not target_id:
            return []
        events = [_damage(obj, target_id, amount)]
        hit = state.objects.get(target_id)
        if destroy_block and hit and CardType.MC_BLOCK in hit.characteristics.types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={"object_id": target_id, "reason": "tnt"},
                source=obj.id,
            ))
        return events
    return mc.targets(rule)(effect)


def aoe_enemy_grid(amount: int):
    """Deal ``amount`` to every card on the opponent's grid."""
    def effect(obj, state, target_id=None):
        opp = mc.opponent(state, obj.controller)
        if not opp:
            return []
        return [_damage(obj, oid, amount) for row in (state.minecraft_grid.get(opp) or []) for oid in row if oid]
    return effect


def aoe_enemy_mobs(amount: int):
    """Deal ``amount`` to every opponent mob in the battle row."""
    def effect(obj, state, target_id=None):
        opp = mc.opponent(state, obj.controller)
        return [_damage(obj, mob.id, amount) for mob in mc.battle_row(state, opp)] if opp else []
    return effect


def summon_token(
    name: str,
    attack: int,
    health: int,
    subtypes: set[str],
    count: int = 1,
    *,
    keywords: set[str] | None = None,
    card_def: CardDefinition | None = None,
):
    """Create ``count`` ``attack``/``health`` mob tokens for the controller,
    with ``subtypes`` plus "Mob", ``keywords`` and, for a copy of a printed
    card, that card's ``card_def`` (see ``mc.make_minecraft_token``). Works
    as a play hook (``target_id``), a block hook (``attacker_id``) or a death
    hook, and ignores the target."""
    def effect(obj, state, target_id=None, attacker_id=None):
        return [
            mc.make_minecraft_token(
                name, obj.controller, attack, health, set(subtypes) | {"Mob"},
                keywords=keywords, card_def=card_def,
            )
            for _ in range(count)
        ]
    return effect


def grant_keyword(keyword: str):
    """Give the target, one of your mobs, a Minecraft keyword for good. The
    grant goes on that object's abilities, never on the card definition."""
    def effect(obj, state, target_id=None):
        if not target_id or target_id not in state.objects:
            return []
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={"object_id": target_id, "keyword": keyword, "duration": "permanent"},
            source=obj.id,
        )]
    return mc.targets(mc.OWN_MOB)(effect)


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

    ``mc.explore_biome`` emits MC_EXPLORE_BIOME itself, so this hook returns
    no events: play_card emits whatever a hook returns.
    """
    player = state.players.get(obj.controller)
    if not player or player.mc_avatar_action_used:
        return []
    for i, biome in enumerate(state.minecraft_biomes.get(obj.controller, []) or []):
        if mc.BIOME_UPGRADES.get(biome.get("name")):
            mc.explore_biome(state._game, obj.controller, i)
            return []
    return []
