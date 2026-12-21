"""ETHOS-7, SUBROUTINE-α and the ETHOS cards with an ability, as data; and Scrap Salvo, which the ETHOS deck holds.

The numbers are the old definitions' (src/cards/clankers/CLAN/clan_ethos.py, and clan_bulwark.py for Scrap
Salvo); each effect is what the core runs and what `rules_text` prints. Bulwark Frame and Endurance Frame,
ETHOS cards with no ability, are in common.py.
"""
from __future__ import annotations

from src.engine.clankers_core import (
    ABSORBS,
    ACTIVATED,
    ADD_ON,
    ARMOR_KEYWORD,
    CHASSIS,
    CORE,
    DEAL_DAMAGE,
    DEAL_WEAPON_DAMAGE,
    DESTROYED,
    DISCOUNT,
    DRAW,
    ENTERS,
    GAIN_COMPUTE,
    HOST,
    HOST_ATTACKS,
    IF_HOST_DAMAGE,
    IF_IN_HEAP,
    IF_PLAYED,
    INTEGRITY,
    LOCK_ADD_ONS,
    MAY_SCRAP_TOP,
    NEXT_DISCOUNT,
    PLAY_TRANSIENT,
    POWER,
    PRICE,
    READY_ADD_ON,
    RECLAIM,
    REMOVE_DAMAGE,
    RESOLVES,
    RETICULATE,
    RETURN_TO_HAND,
    SCRAP_COST,
    SCRAP_FROM_HAND,
    SCRAP_HEAP,
    SCRY,
    SELF,
    SELF_MOBILE,
    START_OF_BOOT,
    START_OF_REASSEMBLE,
    STATIC,
    STRUCTURE,
    THIS_ATTACHED,
    TRANSIENT,
    UNTIL_END_OF_TURN,
    WEAPON,
    YOURS,
    Card,
    Check,
    Condition,
    Cost,
    Effect,
    Keyword,
    Target,
)

ETHOS = "ethos"

A_TRANSIENT = Condition(kind=TRANSIENT)
YOUR_CHASSIS = Target((CHASSIS,))
CHASSIS_OR_CORE = Target((CHASSIS, CORE), whose="any")
TRANSIENT_IN_HEAP = Target((TRANSIENT,), zone=SCRAP_HEAP)
GROWS_THIS_TURN = Effect(PLAY_TRANSIENT, POWER, 1, applies=SELF, duration=UNTIL_END_OF_TURN)


def _chassis(name: str, cost: int, power: int, integrity: int, weapon_slots: int, add_on_slots: int,
             *effects: Effect, keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, CHASSIS, ETHOS, cost=cost, power=power, integrity=integrity, weapon_slots=weapon_slots,
                add_on_slots=add_on_slots, keywords=keywords, effects=effects)


def _weapon(name: str, cost: int, power_bonus: int, *effects: Effect, keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, WEAPON, ETHOS, cost=cost, power_bonus=power_bonus, slot_cost=1, keywords=keywords,
                effects=effects)


def _add_on(name: str, cost: int, power_bonus: int, integrity_bonus: int, *effects: Effect,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, ADD_ON, ETHOS, cost=cost, power_bonus=power_bonus, integrity_bonus=integrity_bonus,
                keywords=keywords, effects=effects)


def _other(name: str, kind: str, cost: int, *effects: Effect, archetype: str = ETHOS,
           keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, kind, archetype, cost=cost, keywords=keywords, effects=effects)


CARDS = (
    # Cores
    Card("ETHOS-7", CORE, ETHOS, core_integrity=22, effects=(
        Effect(PRICE, DISCOUNT, 1, applies=YOURS, condition=Condition(kind=TRANSIENT, first_each_turn=True),
               floor=0),)),
    Card("SUBROUTINE-α", CORE, ETHOS, core_integrity=24, effects=(
        Effect(START_OF_REASSEMBLE, SCRAP_FROM_HAND, then=GAIN_COMPUTE, then_n=2),)),
    # Chassis
    _chassis("Subroutine Core", 3, 2, 4, 1, 3, GROWS_THIS_TURN),
    _chassis("Loop Engine", 5, 4, 5, 1, 3, Effect(START_OF_REASSEMBLE, DRAW, 1, check=Check(IF_PLAYED, TRANSIENT))),
    _chassis("Heuristic Sentry", 2, 1, 3, 1, 2, Effect(ENTERS, SCRAP_FROM_HAND, then=DRAW, then_n=1)),
    _chassis("Long-Memory Husk", 4, 2, 6, 1, 4, keywords=(Keyword(RECLAIM, 2),)),
    _chassis("Recursive Sentinel", 5, 3, 5, 2, 3, GROWS_THIS_TURN),
    _chassis("Containment Scribe", 3, 2, 4, 1, 3, Effect(PLAY_TRANSIENT, SCRY, 1)),
    # Weapons
    _weapon("Logic Lance", 2, 3, Effect(THIS_ATTACHED, SCRY, 1)),
    _weapon("Memory Blade", 3, 3,
            Effect(HOST_ATTACKS, MAY_SCRAP_TOP, condition=A_TRANSIENT, then=DRAW, then_n=1)),
    _weapon("Recursion Hook", 4, 3, Effect(DESTROYED, RETURN_TO_HAND, condition=A_TRANSIENT)),
    _weapon("Subroutine Driver", 2, 2, keywords=(Keyword(RECLAIM, 1),)),
    _weapon("Heuristic Lance", 3, 3, GROWS_THIS_TURN),
    _weapon("Decoder Spike", 1, 1,
            Effect(PLAY_TRANSIENT, DRAW, 1, condition=Condition(kind=TRANSIENT, first_each_turn=True))),
    _weapon("Cipher Rotor", 4, 3, keywords=(Keyword(SELF_MOBILE),)),
    _weapon("Containment Lance", 4, 5, Effect(HOST_ATTACKS, LOCK_ADD_ONS)),
    # Add-ons
    _add_on("Containment Lattice", 2, 0, 2, keywords=(Keyword(ARMOR_KEYWORD, 2),)),
    _add_on("Heuristic Layer", 2, 0, 1, Effect(PLAY_TRANSIENT, DRAW, 1, once_each_turn=True)),
    _add_on("Logic Buffer", 3, 0, 3, keywords=(Keyword(ARMOR_KEYWORD, 3),)),
    _add_on("Subroutine Dampener", 1, 0, 1,
            Effect(PLAY_TRANSIENT, INTEGRITY, 1, applies=HOST, duration=UNTIL_END_OF_TURN)),
    _add_on("Recursive Tape", 4, 1, 3, Effect(DESTROYED, DRAW, 2)),
    _add_on("Soft-Cycle Ridge", 3, 0, 2, Effect(ABSORBS, DRAW, 1), keywords=(Keyword(ARMOR_KEYWORD, 2),)),
    _add_on("Cooldown Harness", 2, 0, 2, Effect(START_OF_BOOT, READY_ADD_ON)),
    _add_on("Patient Frame", 3, 0, 4, Effect(STATIC, POWER, 2, applies=HOST, check=Check(IF_HOST_DAMAGE, n=4))),
    _add_on("Memory Buffer", 2, 0, 2,
            Effect(ACTIVATED, RETURN_TO_HAND, cost=Cost(compute=2, exhaust_self=True), targets=(TRANSIENT_IN_HEAP,))),
    # Transients
    _other("Heuristic Loop", TRANSIENT, 2,
           Effect(RESOLVES, DRAW, 2, check=Check(IF_IN_HEAP, TRANSIENT, 3), instead=3)),
    _other("Reroute Power", TRANSIENT, 1,
           Effect(RESOLVES, DEAL_WEAPON_DAMAGE, targets=(YOUR_CHASSIS, CHASSIS_OR_CORE))),
    _other("Garbage Collector", TRANSIENT, 3, Effect(RESOLVES, RETURN_TO_HAND, targets=(TRANSIENT_IN_HEAP,))),
    _other("Diagnostic Sweep", TRANSIENT, 2, Effect(RESOLVES, SCRY, 3)),
    _other("Subroutine Cascade", TRANSIENT, 4, Effect(RESOLVES, DRAW, 3),
           Effect(RESOLVES, NEXT_DISCOUNT, 2, condition=A_TRANSIENT, floor=0)),
    _other("Patch", TRANSIENT, 1, Effect(RESOLVES, REMOVE_DAMAGE, targets=(YOUR_CHASSIS,))),
    # In CLAN_ethos (3 of its 4 deck copies); the old definition is in the BULWARK file, archetype neutral.
    _other("Scrap Salvo", TRANSIENT, 2, Effect(PRICE, SCRAP_COST, 3),
           Effect(RESOLVES, DEAL_DAMAGE, 3, targets=(CHASSIS_OR_CORE,)), archetype="neutral"),
    # Structures
    _other("Recursive Observatory", STRUCTURE, 3, keywords=(Keyword(RETICULATE),)),
    _other("Compute Trickle", STRUCTURE, 3, Effect(START_OF_BOOT, GAIN_COMPUTE, 1)),
)
