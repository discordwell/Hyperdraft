"""Bloomburrow cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

from mtg_card_kit import Table

from src.engine import AttackDeclaration, Event, EventType
from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType

BLB = "src.cards.bloomburrow"
FDN = "src.cards.foundations"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _counters(obj) -> int:
    return obj.state.counters.get("+1/+1", 0)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_plumecreed_mentor_hears_a_printed_flyer_enter_and_skips_flyers():
    t = Table()
    mentor = t.card(BLB, "Plumecreed Mentor")  # prints Flying: never the counter's target
    bear = t.card(*GROUND)
    flyer = t.card(*FLYER, ZoneType.HAND)
    t.enter(flyer)
    assert (_counters(bear), _counters(mentor), _counters(flyer)) == (1, 0, 0)

    t = Table()
    t.card(BLB, "Plumecreed Mentor")
    bear = t.card(*GROUND)
    other = t.card(*GROUND, ZoneType.HAND)
    t.enter(other)  # a creature without flying: no trigger
    assert (_counters(bear), _counters(other)) == (0, 0)


def test_pileated_provisioner_offers_only_creatures_without_printed_flying():
    t = Table()
    skyhunter = t.card(*FLYER)
    bear = t.card(*GROUND)
    provisioner = t.card(BLB, "Pileated Provisioner", ZoneType.HAND)
    t.enter(provisioner)
    assert t.state.pending_choice.options == [bear.id]
    t.answer([bear.id])
    assert (_counters(bear), _counters(skyhunter)) == (1, 0)


def _dies(t, creature, answers=()):
    # Jackdaw Savior's filter hears a ZONE_CHANGE from the battlefield to a
    # graveyard (a sacrifice); a destroy moves the card without one.
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": creature.id, "from_zone_type": ZoneType.BATTLEFIELD, "to_zone_type": ZoneType.GRAVEYARD}))
    t.resolve(answers)  # a death trigger goes on the stack and resolves


def test_jackdaw_savior_hears_a_printed_flyer_die():
    t = Table()
    t.card(BLB, "Jackdaw Savior")
    fallen = t.card(*GROUND, ZoneType.GRAVEYARD)
    flyer = t.card(*FLYER)
    _dies(t, flyer, answers=[[fallen.id]])
    assert flyer.zone == ZoneType.GRAVEYARD
    assert fallen.zone == ZoneType.BATTLEFIELD

    t = Table()
    t.card(BLB, "Jackdaw Savior")
    fallen = t.card(*GROUND, ZoneType.GRAVEYARD)
    bear = t.card(*GROUND)
    _dies(t, bear)
    assert bear.zone == ZoneType.GRAVEYARD
    assert fallen.zone == ZoneType.GRAVEYARD


def test_salvation_swan_offers_only_creatures_without_printed_flying():
    t = Table()
    t.card(*FLYER)
    bear = t.card(*GROUND)
    swan = t.card(BLB, "Salvation Swan", ZoneType.HAND)
    t.enter(swan)
    assert t.state.pending_choice.options == [bear.id]


def test_seedpod_squire_pumps_a_creature_without_printed_flying():
    t = Table()
    squire = t.card(BLB, "Seedpod Squire")  # prints Flying, and comes first
    bear = t.card(*GROUND)
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(squire.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    asyncio.run(t.game.combat_manager.run_combat())
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (3, 3)
    assert get_power(squire, t.state) == squire.characteristics.power
