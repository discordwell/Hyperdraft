"""FORGE-Δ and the FORGE cards with an ability, as data.

The numbers are the old definitions' (src/cards/clankers/CLAN/clan_forge.py);
each effect is what the core runs and what `rules_text` prints.
"""
from __future__ import annotations

from src.engine.clankers_core import (
    ACTIVATED,
    ADD_COUNTER,
    ADD_ON,
    ARMOR_KEYWORD,
    ATTACHED_TO_THIS,
    CHASSIS,
    CHASSIS_ENTERS,
    COMBAT_DAMAGE,
    CORE,
    COUNTER_INTEGRITY,
    DEAL_DAMAGE,
    DEAL_POWER_DAMAGE,
    DISCOUNT,
    DRAW,
    ENTERS,
    GAIN_SCRAP,
    HAND,
    HOST,
    HOST_ATTACKS,
    HOST_DESTROYS,
    INTEGRITY,
    MODULAR,
    PER_ATTACHED_WEAPON,
    PER_SCRAP,
    POWER,
    PRICE,
    PUT_ONTO_FLOOR,
    READY_SELF,
    REASSEMBLE,
    RECLAIM,
    RESOLVES,
    SCRAP_HEAP,
    SCRAP_TOP,
    SELF,
    SHIELD,
    STATIC,
    STRUCTURE,
    TARGET,
    TRANSIENT,
    UNTIL_END_OF_COMBAT,
    UNTIL_END_OF_TURN,
    WEAPON,
    YOURS,
    Card,
    Condition,
    Cost,
    Effect,
    Keyword,
    NEEDS_EXHAUSTED,
    Target,
)

FORGE = "forge"

HEAVY = Condition(kind=CHASSIS, min_printed_integrity=5)  # "chassis with printed integrity 5 or more"
YOUR_CHASSIS = Target((CHASSIS,))
ANY_CHASSIS = Target((CHASSIS,), whose="any")


def _chassis(name: str, cost: int, power: int, integrity: int, weapon_slots: int, add_on_slots: int,
             *effects: Effect) -> Card:
    return Card(name, CHASSIS, FORGE, cost=cost, power=power, integrity=integrity, weapon_slots=weapon_slots,
                add_on_slots=add_on_slots, effects=effects)


def _weapon(name: str, cost: int, power_bonus: int, *effects: Effect, slot_cost: int = 1,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, WEAPON, FORGE, cost=cost, power_bonus=power_bonus, slot_cost=slot_cost, keywords=keywords,
                effects=effects)


def _add_on(name: str, cost: int, power_bonus: int, integrity_bonus: int, *effects: Effect,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, ADD_ON, FORGE, cost=cost, power_bonus=power_bonus, integrity_bonus=integrity_bonus,
                keywords=keywords, effects=effects)


def _other(name: str, kind: str, cost: int, *effects: Effect) -> Card:
    return Card(name, kind, FORGE, cost=cost, effects=effects)


CARDS = (
    Card("FORGE-Δ", CORE, FORGE, core_integrity=25,
         effects=(Effect(PRICE, DISCOUNT, 1, applies=YOURS, condition=HEAVY, floor=1),)),
    # Chassis
    _chassis("Ironclad Foreman", 4, 4, 5, 2, 3, Effect(ENTERS, GAIN_SCRAP, 2)),
    _chassis("Smelter Frame", 3, 3, 5, 2, 3,
             Effect(ATTACHED_TO_THIS, ADD_COUNTER, 1, condition=Condition(kind=WEAPON), counter=COUNTER_INTEGRITY)),
    _chassis("Tungsten Walker", 7, 6, 7, 3, 4, Effect(PRICE, DISCOUNT, 1, applies=SELF, per=PER_SCRAP, floor=0)),
    _chassis("Iron Spire", 4, 3, 6, 1, 4, Effect(ENTERS, SCRAP_TOP, condition=Condition(kind=CHASSIS), may=True)),
    _chassis("Foundryman", 5, 4, 6, 2, 3, Effect(STATIC, POWER, 1, applies=SELF, per=PER_ATTACHED_WEAPON)),
    _chassis("Salvager-7", 2, 1, 4, 1, 2,
             Effect(ACTIVATED, PUT_ONTO_FLOOR, cost=Cost(scrap=2, phase=REASSEMBLE), exhausted=True,
                    targets=(Target((CHASSIS,), zone=SCRAP_HEAP),))),
    _chassis("Plant Foreman", 3, 2, 5, 1, 3, Effect(CHASSIS_ENTERS, DRAW, 1, condition=HEAVY)),
    # Weapons
    _weapon("Modular Railgun", 4, 4, slot_cost=2, keywords=(Keyword(MODULAR),)),
    _weapon("Forge-Cannon", 5, 5, Effect(STATIC, INTEGRITY, 1, applies=HOST), slot_cost=2),
    _weapon("Heavy Spike", 2, 2, keywords=(Keyword(RECLAIM, 2),)),
    _weapon("Anvil Drone", 3, 3, Effect(HOST_ATTACKS, COMBAT_DAMAGE, 1, applies=HOST)),
    _weapon("Recoil Mount", 2, 2,
            Effect(ACTIVATED, DEAL_DAMAGE, 1, cost=Cost(compute=1, exhaust_self=True), targets=(ANY_CHASSIS,))),
    _weapon("Salvage Cleaver", 3, 3, Effect(HOST_DESTROYS, GAIN_SCRAP, 2)),
    _weapon("Apex Coilgun", 5, 6, slot_cost=2, keywords=(Keyword(MODULAR),)),
    # Add-ons
    _add_on("Sacrificial Plating", 2, 0, 3, keywords=(Keyword(RECLAIM, 3),)),
    _add_on("Thick Hide", 3, 0, 3, keywords=(Keyword(ARMOR_KEYWORD, 2),)),
    _add_on("Tungsten Carapace", 4, 1, 4, keywords=(Keyword(ARMOR_KEYWORD, 3),)),
    _add_on("Lugnut Cradle", 1, 0, 1, Effect(STATIC, INTEGRITY, 1, applies=HOST, per=PER_ATTACHED_WEAPON)),
    _add_on("Brace Plate", 2, 0, 2, keywords=(Keyword(RECLAIM, 2),)),
    _add_on("Foundry Bracer", 3, 1, 3,
            Effect(HOST_ATTACKS, POWER, 1, applies=HOST, duration=UNTIL_END_OF_COMBAT)),
    _add_on("Reactor Shell", 4, 1, 4,
            Effect(ACTIVATED, READY_SELF, cost=Cost(scrap=2, phase=REASSEMBLE), needs=NEEDS_EXHAUSTED)),
    # Transients
    _other("Forge Stoke", TRANSIENT, 1, Effect(RESOLVES, GAIN_SCRAP, 2)),
    _other("Hammer-On", TRANSIENT, 2,
           Effect(RESOLVES, POWER, 3, applies=TARGET, duration=UNTIL_END_OF_TURN, targets=(YOUR_CHASSIS,))),
    _other("Iron Audit", TRANSIENT, 3,
           Effect(RESOLVES, PUT_ONTO_FLOOR, exhausted=True, targets=(Target((CHASSIS,), zone=HAND),))),
    _other("Big Swing", TRANSIENT, 4,
           Effect(RESOLVES, DEAL_POWER_DAMAGE, targets=(YOUR_CHASSIS, Target((CHASSIS, CORE), whose="any")))),
    # Structures
    _other("Compounding Buttress", STRUCTURE, 3, Effect(STATIC, POWER, 1, applies=YOURS, condition=HEAVY)),
    _other("Reinforced Bay", STRUCTURE, 2, Effect(CHASSIS_ENTERS, SHIELD, 1, condition=Condition(kind=CHASSIS))),
    _other("Heavy Forge", STRUCTURE, 4,
           Effect(PRICE, DISCOUNT, 1, applies=YOURS, condition=Condition(kind=WEAPON), floor=1)),
)
