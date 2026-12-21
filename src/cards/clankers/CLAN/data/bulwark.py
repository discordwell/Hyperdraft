"""BULWARK-9 and the BULWARK cards with an ability, as data; and the four neutral cards the BULWARK file defines.

The numbers are the old definitions' (src/cards/clankers/CLAN/clan_bulwark.py); each effect is what the core runs
and what `rules_text` prints. The BULWARK cards with no ability (Vault Chassis, Sentinel Crane, Embankment, Workshop
Prototype, Standard Issue Blaster, Riveter Mk-I, Spare Coilgun, Vault Bracer) are in common.py, and Scrap Salvo,
which the ETHOS deck holds, is in ethos.py.
"""
from __future__ import annotations

from src.engine.clankers_core import (
    ABSORBS,
    ACTIVATED,
    ADD_COUNTER,
    ADD_ON,
    ARMOR_KEYWORD,
    ATTACH_PART,
    ATTACK_TAX,
    BOOT_COMPUTE,
    CANT_ATTACK,
    CHASSIS,
    CHASSIS_DESTROYED,
    COMBAT_DAMAGE,
    CORE,
    CORE_INTEGRITY,
    COUNTER_INTEGRITY,
    DAMAGE_CORE,
    DAMAGE_SOURCE,
    DISCOUNT,
    DRAW,
    END_OF_YOUR_TURN,
    EXTRA_TICK,
    GAIN_SCRAP,
    HOST,
    HOST_ATTACKS,
    HOST_BLOCKS,
    HOST_DESTROYS,
    HOST_SHIELD,
    HOST_UNBLOCKED,
    IF_CONTROL,
    IF_DEATHCLOCK,
    IF_HOST_PARTS,
    IF_PLAYED_NONE,
    MAY_EXHAUST,
    NEEDS_EXHAUSTED,
    PART,
    PLAY_ONLY_IF,
    POWER,
    PRICE,
    PUT_ONTO_FLOOR,
    READY_ADD_ON,
    READY_SELF,
    REASSEMBLE,
    RECLAIM,
    RESOLVES,
    SCRAP_HEAP,
    SCRAP_THEIR_TOP,
    SELF,
    START_OF_BOOT,
    STATIC,
    STRUCTURE,
    THEIRS,
    TRANSIENT,
    UNBLOCKED,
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

BULWARK, NEUTRAL = "bulwark", "neutral"

THREE_EXHAUSTED = Check(IF_CONTROL, ADD_ON, n=3, exhausted=True)  # "you control 3 or more exhausted add-ons" (row 52)


def _chassis(name: str, cost: int, power: int, integrity: int, weapon_slots: int, add_on_slots: int,
             *effects: Effect) -> Card:
    return Card(name, CHASSIS, BULWARK, cost=cost, power=power, integrity=integrity, weapon_slots=weapon_slots,
                add_on_slots=add_on_slots, effects=effects)


def _weapon(name: str, cost: int, power_bonus: int, *effects: Effect, archetype: str = BULWARK,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, WEAPON, archetype, cost=cost, power_bonus=power_bonus, slot_cost=1, keywords=keywords,
                effects=effects)


def _add_on(name: str, cost: int, integrity_bonus: int, *effects: Effect, keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, ADD_ON, BULWARK, cost=cost, integrity_bonus=integrity_bonus, keywords=keywords, effects=effects)


def _other(name: str, kind: str, cost: int, *effects: Effect, archetype: str = BULWARK) -> Card:
    return Card(name, kind, archetype, cost=cost, effects=effects)


CARDS = (
    Card("BULWARK-9", CORE, BULWARK, core_integrity=27, effects=(
        Effect(END_OF_YOUR_TURN, GAIN_SCRAP, 1, check=THREE_EXHAUSTED, then=CORE_INTEGRITY, then_n=1),)),
    # Chassis
    _chassis("Bastion Frame", 4, 1, 6, 1, 4,
             Effect(ACTIVATED, READY_ADD_ON, cost=Cost(scrap=1), condition=Condition(on_this=True))),
    _chassis("Containment Sergeant", 4, 2, 5, 1, 3,
             Effect(END_OF_YOUR_TURN, CORE_INTEGRITY, 1, check=Check(IF_CONTROL, ADD_ON, n=2, exhausted=True))),
    _chassis("Ready-Up Engineer", 3, 2, 4, 1, 3, Effect(START_OF_BOOT, READY_ADD_ON)),
    _chassis("Counterweight Walker", 5, 3, 6, 1, 3,
             Effect(CHASSIS_DESTROYED, ADD_COUNTER, 2, counter=COUNTER_INTEGRITY, condition=Condition(other=True))),
    _chassis("Mortar Lieutenant", 4, 4, 4, 2, 2, Effect(UNBLOCKED, DAMAGE_CORE, 1)),
    _chassis("Foreman's Watch", 6, 4, 6, 1, 4, Effect(END_OF_YOUR_TURN, DRAW, 1, check=THREE_EXHAUSTED)),
    # Weapons
    _weapon("Riot Baton", 2, 2, Effect(HOST_BLOCKS, POWER, 1, applies=SELF, duration=UNTIL_END_OF_TURN)),
    _weapon("Containment Whip", 3, 2, Effect(HOST_ATTACKS, MAY_EXHAUST, then=COMBAT_DAMAGE, then_n=1)),
    _weapon("Riot Mortar", 4, 3, Effect(HOST_UNBLOCKED, DAMAGE_CORE, 2)),
    _weapon("Stunner Arm", 2, 1, Effect(ACTIVATED, CANT_ATTACK, cost=Cost(compute=1, exhaust_host=True),
                                        targets=(Target((CHASSIS,), whose=THEIRS),))),
    _weapon("Sentinel Cannon", 3, 3, Effect(HOST_DESTROYS, CORE_INTEGRITY, 1)),
    _weapon("Heavy Watchpost", 4, 2, Effect(STATIC, CANT_ATTACK, applies=HOST), Effect(HOST_BLOCKS, HOST_SHIELD, 2)),
    _weapon("Burnout Cannon", 5, 4, Effect(HOST_UNBLOCKED, SCRAP_THEIR_TOP, 1)),
    _weapon("Containment Pike", 3, 3, keywords=(Keyword(RECLAIM, 2),)),
    _weapon("Workshop Wrench", 1, 1, Effect(ACTIVATED, READY_ADD_ON, cost=Cost(compute=1, exhaust_host=True)),
            archetype=NEUTRAL),
    # Add-ons
    _add_on("Reactive Shielding", 3, 2, keywords=(Keyword(ARMOR_KEYWORD, 3),)),
    _add_on("Riot Plating", 3, 2, Effect(ABSORBS, DAMAGE_SOURCE, 1), keywords=(Keyword(ARMOR_KEYWORD, 2),)),
    _add_on("Bunker Cradle", 4, 4, keywords=(Keyword(ARMOR_KEYWORD, 4),)),
    _add_on("Counterweight Sleeve", 2, 2, Effect(HOST_BLOCKS, HOST_SHIELD, 1)),
    _add_on("Coolant Cradle", 1, 1,
            Effect(ACTIVATED, READY_SELF, cost=Cost(scrap=1, phase=REASSEMBLE), needs=NEEDS_EXHAUSTED)),
    _add_on("Containment Lining", 3, 3,
            Effect(STATIC, POWER, 1, applies=HOST, check=Check(IF_HOST_PARTS, ADD_ON, n=3, exhausted=True)),
            keywords=(Keyword(ARMOR_KEYWORD, 2),)),
    _add_on("Spotter Rig", 2, 2, Effect(HOST_BLOCKS, DRAW, 1)),
    # Transients
    _other("Burnout Protocol", TRANSIENT, 4, Effect(PRICE, PLAY_ONLY_IF, check=Check(IF_DEATHCLOCK)),
           Effect(RESOLVES, EXTRA_TICK, 1)),
    _other("Repair Subroutine", TRANSIENT, 2, Effect(RESOLVES, READY_ADD_ON, 2)),
    _other("Containment Recall", TRANSIENT, 3,
           Effect(RESOLVES, PUT_ONTO_FLOOR, exhausted=True, targets=(Target((ADD_ON,), zone=SCRAP_HEAP),))),
    # Structures
    _other("Containment Baffle", STRUCTURE, 3, Effect(STATIC, ATTACK_TAX, 1, condition=Condition(kind=CHASSIS,
                                                                                               min_power=4))),
    _other("Workshop Sprinkler", STRUCTURE, 4, Effect(END_OF_YOUR_TURN, READY_ADD_ON)),
    _other("Shared Bus", STRUCTURE, 2,
           Effect(PRICE, DISCOUNT, 1, applies=YOURS, condition=Condition(kind=PART, first_each_turn=True), floor=0),
           archetype=NEUTRAL),
    _other("Public Telemetry", STRUCTURE, 3,
           Effect(END_OF_YOUR_TURN, BOOT_COMPUTE, 1, check=Check(IF_PLAYED_NONE, TRANSIENT)), archetype=NEUTRAL),
    _other("Auxiliary Bench", STRUCTURE, 1, Effect(ACTIVATED, ATTACH_PART, cost=Cost(scrap=1, phase=REASSEMBLE)),
           archetype=NEUTRAL),
)
