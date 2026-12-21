"""MIRTHBOT-1, Affection.exe and the MIRTH cards with an ability, as data.

The numbers are the old definitions' (src/cards/clankers/CLAN/clan_mirth.py); each effect is what the core runs
and what `rules_text` prints. Sparkbot, the MIRTH chassis with no ability, is in common.py. The add-on the old
file also names "Affection.exe" is "Affection Module" here: the Core keeps the name (CLK-5 row 50).
"""
from __future__ import annotations

from src.engine.clankers_core import (
    ADD_COUNTER,
    ADD_ON,
    ATTACH_PART,
    ATTACHED_TO_THIS,
    CHASSIS,
    CHASSIS_ENTERS,
    CORE,
    COUNTER_INTEGRITY,
    DRAW,
    ENTERED,
    ENTERS,
    GAIN_SCRAP,
    HOST,
    HOST_UNBLOCKED,
    IF_CONTROL,
    IF_HOST_HAS,
    INTEGRITY,
    PART_ATTACHED,
    PLAY_CHASSIS,
    POWER,
    POWER_AND_INTEGRITY,
    RECLAIM,
    RESOLVES,
    RETURN_TO_HAND,
    SELF,
    SELF_MOBILE,
    STATIC,
    STRUCTURE,
    SYNCHRONIZE,
    SYNCHRONIZE_WINDOW,
    THIS_ATTACHED,
    TRANSIENT,
    UNTIL_END_OF_TURN,
    WEAPON,
    YOURS,
    Card,
    Check,
    Condition,
    Effect,
    Keyword,
    Target,
)

MIRTH = "mirth"

SYNC = (Keyword(SYNCHRONIZE),)
MOBILE = (Keyword(SELF_MOBILE),)
YOUR_SYNC_CHASSIS = Condition(kind=CHASSIS, keyword=SYNCHRONIZE)
HOST_HAS_SYNC = Check(IF_HOST_HAS, keyword=SYNCHRONIZE)
THREE_CHASSIS = Check(IF_CONTROL, CHASSIS, n=3)
DRAW_WITH_THREE = Effect(THIS_ATTACHED, DRAW, 1, check=THREE_CHASSIS)


def _chassis(name: str, cost: int, power: int, integrity: int, weapon_slots: int, add_on_slots: int,
             *effects: Effect, keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, CHASSIS, MIRTH, cost=cost, power=power, integrity=integrity, weapon_slots=weapon_slots,
                add_on_slots=add_on_slots, keywords=keywords, effects=effects)


def _weapon(name: str, cost: int, power_bonus: int, integrity_bonus: int = 0, *effects: Effect,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, WEAPON, MIRTH, cost=cost, power_bonus=power_bonus, integrity_bonus=integrity_bonus,
                slot_cost=1, keywords=keywords, effects=effects)


def _add_on(name: str, cost: int, power_bonus: int, integrity_bonus: int, *effects: Effect,
            keywords: tuple[Keyword, ...] = ()) -> Card:
    return Card(name, ADD_ON, MIRTH, cost=cost, power_bonus=power_bonus, integrity_bonus=integrity_bonus,
                keywords=keywords, effects=effects)


def _other(name: str, kind: str, cost: int, *effects: Effect) -> Card:
    return Card(name, kind, MIRTH, cost=cost, effects=effects)


CARDS = (
    # Cores
    Card("MIRTHBOT-1", CORE, MIRTH, core_integrity=23, effects=(Effect(PART_ATTACHED, GAIN_SCRAP, 1),)),
    Card("Affection.exe", CORE, MIRTH, core_integrity=25, effects=(
        Effect(PLAY_CHASSIS, ADD_COUNTER, 1, applies=ENTERED, counter=COUNTER_INTEGRITY,
               condition=Condition(kind=CHASSIS, first_each_turn=True)),)),
    # Chassis
    _chassis("Linked Crawler", 2, 1, 2, 1, 1, keywords=SYNC),
    _chassis("Skitterswarm", 1, 1, 1, 1, 1,
             Effect(ATTACHED_TO_THIS, POWER_AND_INTEGRITY, 1, applies=SELF, duration=UNTIL_END_OF_TURN)),
    _chassis("Joyful Walker", 3, 2, 2, 1, 1, keywords=SYNC),
    _chassis("Whirring Initiate", 1, 1, 2, 0, 2,
             Effect(ENTERS, DRAW, 1, check=Check(IF_CONTROL, CHASSIS, n=1, other=True))),
    _chassis("Magenta Buzzer", 2, 3, 1, 1, 0, keywords=SYNC),
    _chassis("Affection-Bot", 2, 2, 2, 1, 1, Effect(ATTACHED_TO_THIS, GAIN_SCRAP, 1)),
    _chassis("Crowd Marcher", 3, 3, 3, 1, 1, keywords=SYNC),
    _chassis("Tinkerling", 1, 1, 1, 1, 1, Effect(ENTERS, ATTACH_PART, may=True)),
    _chassis("Hum-Swarm Alpha", 4, 3, 3, 2, 2,
             Effect(STATIC, INTEGRITY, 1, applies=YOURS, check=SYNCHRONIZE_WINDOW,
                    condition=Condition(kind=CHASSIS, keyword=SYNCHRONIZE, other=True)), keywords=SYNC),
    _chassis("Quickforge Drudge", 2, 2, 2, 1, 1, Effect(ENTERS, ATTACH_PART, condition=Condition(kind=WEAPON))),
    _chassis("Conga Constructor", 3, 2, 3, 2, 1,
             Effect(CHASSIS_ENTERS, INTEGRITY, 1, applies=SELF, duration=UNTIL_END_OF_TURN,
                    condition=Condition(kind=CHASSIS))),
    # Weapons
    _weapon("Scout Drone", 3, 2, 1, keywords=MOBILE),
    _weapon("Joybuzzer", 1, 1, keywords=MOBILE),
    _weapon("Tinkerblade", 2, 2, 0, Effect(THIS_ATTACHED, GAIN_SCRAP, 1)),
    _weapon("Hum-Lance", 3, 2, 0, Effect(STATIC, POWER, 1, applies=HOST, check=HOST_HAS_SYNC)),
    _weapon("Stinger Pack", 1, 1, keywords=MOBILE),
    _weapon("Magenta Coil", 3, 3, 1, keywords=MOBILE),
    _weapon("Helping Claw", 1, 1, 0,
            Effect(CHASSIS_ENTERS, POWER, 1, applies=SELF, duration=UNTIL_END_OF_TURN,
                   condition=Condition(kind=CHASSIS))),
    _weapon("Spark Whip", 2, 2, keywords=MOBILE),
    _weapon("Tickle-Saw", 3, 3, keywords=MOBILE),
    _weapon("Affection Spike", 1, 1, 0, DRAW_WITH_THREE),
    # Add-ons
    _add_on("Wired Toolkit", 2, 0, 1, Effect(THIS_ATTACHED, DRAW, 1)),
    _add_on("Curiosity Routine", 1, 0, 1,
            Effect(THIS_ATTACHED, ATTACH_PART, may=True, condition=Condition(other=True)), keywords=MOBILE),
    _add_on("Affection Module", 2, 1, 1, keywords=MOBILE),
    _add_on("Charm Module", 1, 0, 1, Effect(HOST_UNBLOCKED, GAIN_SCRAP, 1)),
    _add_on("Tinker's Frame", 3, 1, 1, Effect(STATIC, INTEGRITY, 1, applies=HOST, check=HOST_HAS_SYNC)),
    _add_on("Joybuzzer Sleeve", 1, 1, 0, keywords=MOBILE),
    _add_on("Glee Plating", 2, 0, 2, keywords=(Keyword(RECLAIM, 1),)),
    _add_on("Affinity Coil", 4, 1, 2,
            Effect(STATIC, POWER, 1, applies=YOURS, condition=YOUR_SYNC_CHASSIS, check=SYNCHRONIZE_WINDOW)),
    _add_on("Speedlink", 2, 0, 1, DRAW_WITH_THREE),
    # Transients
    _other("Joybomb", TRANSIENT, 1,
           Effect(RESOLVES, POWER, 1, applies=YOURS, duration=UNTIL_END_OF_TURN, condition=Condition(kind=CHASSIS))),
    _other("Recall to Workshop", TRANSIENT, 2, Effect(RESOLVES, RETURN_TO_HAND, targets=(Target((CHASSIS,)),))),
    _other("Swarm Surge", TRANSIENT, 4,
           Effect(RESOLVES, POWER_AND_INTEGRITY, 1, applies=YOURS, duration=UNTIL_END_OF_TURN,
                  condition=YOUR_SYNC_CHASSIS)),
    # Structures
    _other("Iron Cluster", STRUCTURE, 4,
           Effect(STATIC, INTEGRITY, 1, applies=YOURS, condition=YOUR_SYNC_CHASSIS, check=SYNCHRONIZE_WINDOW)),
    _other("Mass-Production Line", STRUCTURE, 2,
           Effect(CHASSIS_ENTERS, POWER, 1, applies=ENTERED, duration=UNTIL_END_OF_TURN,
                  condition=Condition(kind=CHASSIS, max_printed_cost=2))),
    _other("Swarm Beacon", STRUCTURE, 3,
           Effect(STATIC, POWER, 1, applies=YOURS, condition=Condition(kind=CHASSIS), check=THREE_CHASSIS)),
)
