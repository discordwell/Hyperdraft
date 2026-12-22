"""The CLAN cards with no ability, from all four archetypes: numbers only. Kept as they were; the game at the table
does not serve this list (its cards are in the four modules beside it, and the originals in ``clan_*.py``)."""
from __future__ import annotations

from dataclasses import dataclass

CHASSIS, WEAPON, ADD_ON = "chassis", "weapon", "add_on"


@dataclass(frozen=True)
class Card:
    name: str
    kind: str
    archetype: str
    cost: int = 0
    power: int = 0
    integrity: int = 0
    weapon_slots: int = 0
    add_on_slots: int = 0
    power_bonus: int = 0
    integrity_bonus: int = 0
    slot_cost: int = 1


FORGE, ETHOS, MIRTH, BULWARK = "forge", "ethos", "mirth", "bulwark"


def _chassis(name: str, archetype: str, cost: int, power: int, integrity: int, weapon_slots: int,
             add_on_slots: int) -> Card:
    return Card(name, CHASSIS, archetype, cost=cost, power=power, integrity=integrity,
                weapon_slots=weapon_slots, add_on_slots=add_on_slots)


def _weapon(name: str, archetype: str, cost: int, power_bonus: int, slot_cost: int = 1) -> Card:
    return Card(name, WEAPON, archetype, cost=cost, power_bonus=power_bonus, slot_cost=slot_cost)


def _add_on(name: str, archetype: str, cost: int, power_bonus: int, integrity_bonus: int) -> Card:
    return Card(name, ADD_ON, archetype, cost=cost, power_bonus=power_bonus, integrity_bonus=integrity_bonus)


CARDS = (
    # FORGE
    _chassis("Heavy Assembly", FORGE, 5, 5, 6, 3, 4),
    _chassis("Carbon-Steel Drudge", FORGE, 3, 2, 6, 1, 4),
    _chassis("Apex Hulk", FORGE, 7, 7, 7, 3, 4),
    _weapon("Buzzsaw Arm", FORGE, 1, 2),
    _weapon("BUZZSAW MK-III", FORGE, 3, 4),
    _weapon("Bolt-Driver Mk-II", FORGE, 2, 3),
    _add_on("Reinforced Plating", FORGE, 2, 0, 2),
    _add_on("Bulwark Brace", FORGE, 3, 0, 4),
    # ETHOS
    _chassis("Bulwark Frame", ETHOS, 4, 3, 6, 1, 4),
    _chassis("Endurance Frame", ETHOS, 6, 4, 7, 1, 4),
    # MIRTH
    _chassis("Sparkbot", MIRTH, 1, 2, 1, 1, 0),
    # BULWARK
    _chassis("Vault Chassis", BULWARK, 4, 2, 7, 1, 4),
    _chassis("Sentinel Crane", BULWARK, 6, 3, 8, 1, 4),
    _chassis("Embankment", BULWARK, 3, 1, 5, 0, 4),
    _chassis("Workshop Prototype", BULWARK, 2, 2, 3, 1, 2),
    _weapon("Standard Issue Blaster", BULWARK, 1, 1),
    _weapon("Riveter Mk-I", BULWARK, 2, 2),
    _weapon("Spare Coilgun", BULWARK, 3, 3),
    _add_on("Vault Bracer", BULWARK, 2, 0, 3),
)
