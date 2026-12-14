"""Bloomburrow cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

from mtg_card_kit import Table

from src.engine import AttackDeclaration, Event, EventType
from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

BLB = "src.cards.bloomburrow"
FDN = "src.cards.foundations"
TLA = "src.cards.avatar_tla"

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


# --- Cards wired by MTG-6 ------------------------------------------------------

def _offered(t, obj):
    return [la.description for la in t.offered(obj)]


@card_test(BLB, "Artist's Talent", text_sha="21148f4d309b39ab8c2d7baa1d3f9d1635835ab9ef3f299b4c08ec0c2aa38d7e")
@covers("(Gain the next level as a sorcery to add its ability.)",
        "Whenever you cast a noncreature spell, you may discard a card.", "If you do, draw a card.",
        "{2}{R}: Level 2", "Noncreature spells you cast cost {1} less to cast.",
        "{2}{R}: Level 3",
        "If a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.")
def test_artists_talent_loots_then_levels_to_cheaper_spells_and_bigger_burn():
    t = Table()
    talent = t.card(BLB, "Artist's Talent")
    for _ in range(4):
        t.any_card("Island", ZoneType.LIBRARY)
    spare = t.any_card("Plains", ZoneType.HAND)
    mountains = t.lands("Mountain", 6)

    def untap(n):
        for i, land in enumerate(mountains):
            land.state.tapped = i >= n

    assert _offered(t, talent) == ["Activate Artist's Talent: {2}{R}: Level 2"]  # not Level 3 yet

    # Level 1: a noncreature spell loots.
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.opp.id])
    with play(t.game):
        t.answer([spare.id])
    assert spare.zone == ZoneType.GRAVEYARD and [c.name for c in t.hand()] == ["Island"]
    t.resolve()
    assert t.life(t.opp) == 17

    # Level 2: noncreature spells cost {1} less, so Lightning Strike costs {R}.
    untap(6)
    t.activate(talent, "Level 2")
    t.resolve()
    assert _offered(t, talent) == ["Activate Artist's Talent: {2}{R}: Level 3"]
    untap(1)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND)
    t.cast(strike, [t.opp.id])
    t.answer(["none"])
    t.resolve()
    assert t.life(t.opp) == 14

    # Level 3: noncombat damage to an opponent or their permanent is +2; not to you.
    untap(6)
    t.activate(talent, "Level 3")
    t.resolve()
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.opp.id])
    t.answer(["none"])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 9
    t.cast(t.card(TLA, "Lightning Strike", ZoneType.HAND), [t.you.id])
    t.answer(["none"])
    t.resolve()
    assert t.life() == 17


@card_test(BLB, "Fabled Passage", text_sha="15665157865df6ac130e447ecf9d2111431b58fe506e1aad0c94d16472bdbe42")
@covers("{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        "Then if you control four or more lands, untap that land.")
def test_fabled_passage_fetches_a_basic_that_untaps_with_four_lands():
    for others, untapped in ((2, False), (3, True)):
        t = Table()
        t.lands("Forest", others)
        basic = t.any_card("Mountain", ZoneType.LIBRARY)
        passage = t.card(BLB, "Fabled Passage")
        t.activate(passage, "Search")
        with play(t.game):
            t.resolve(answers=[[basic.id]])
        assert passage.zone == ZoneType.GRAVEYARD
        assert (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, not untapped), others


@card_test(BLB, "Fecund Greenshell", text_sha="cb0f41f24477ec56330120bb4a173cf992b6aa2c4dddfeacc30632155075cff2")
@covers("As long as you control ten or more lands, creatures you control get +2/+2.",
        "Whenever this creature or another creature you control with toughness greater than its power enters, look at the top card of your library.",
        "If it's a land card, you may put it onto the battlefield tapped.",
        "Otherwise, put it into your hand.")
def test_fecund_greenshell_ramps_off_high_toughness_creatures_and_anthems_at_ten_lands():
    t = Table()
    t.lands("Forest", 8)
    top_land = t.any_card("Forest", ZoneType.LIBRARY)
    shell = t.card(BLB, "Fecund Greenshell", ZoneType.HAND)
    t.enter(shell)  # itself: the top card is a land
    with play(t.game):
        t.answer([True])
    assert (top_land.zone, top_land.state.tapped) == (ZoneType.BATTLEFIELD, True)
    assert (get_power(shell, t.state), get_toughness(shell, t.state)) == (4, 6)  # nine lands

    spell = t.any_card("Shock", ZoneType.LIBRARY)
    wall = t.any_card("Aegis Turtle", ZoneType.HAND)  # a 0/5: toughness greater than power
    with play(t.game):
        t.enter(wall)
    assert spell.zone == ZoneType.HAND  # not a land: into the hand

    bear = t.card(*GROUND)
    t.lands("Forest", 1)  # ten lands
    assert (get_power(shell, t.state), get_power(bear, t.state)) == (6, 4)
    assert t.state.pending_choice is None
    t.enter(t.card(*GROUND, ZoneType.HAND))  # a 2/2 enters: no look
    assert t.state.pending_choice is None


@card_test(BLB, "Hired Claw", text_sha="0f12170e4ff122271552b32a8122b4f5e1648631f60b67e9cb5900ce2c63869b")
@covers("Whenever you attack with one or more Lizards, this creature deals 1 damage to target opponent.",
        "{1}{R}: Put a +1/+1 counter on this creature.",
        "Activate only if an opponent lost life this turn and only once each turn.")
def test_hired_claw_pings_on_a_lizard_attack_and_grows_once_after_a_life_loss():
    from src.engine import BlockDeclaration
    t = Table()
    claw = t.card(BLB, "Hired Claw")
    wall = t.any_card("Aegis Turtle", owner=t.opp)  # a 0/5 blocks it: only the trigger hits the player
    t.lands("Mountain", 4)
    assert [la for la in t.offered(claw) if la.type.name == "ACTIVATE_ABILITY"] == []  # no life lost yet
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(claw.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [BlockDeclaration(wall.id, claw.id)])
    with play(t.game):
        asyncio.run(t.game.combat_manager.run_combat())
        t.resolve()
    assert t.life(t.opp) == 19

    with play(t.game):
        t.activate(claw, "{1}{R}")
        t.resolve()
    assert _counters(claw) == 1
    assert [la for la in t.offered(claw) if la.type.name == "ACTIVATE_ABILITY"] == []  # once each turn


def _claw_grows(t, claw) -> list:
    return [la.description for la in t.offered(claw) if la.type.name == "ACTIVATE_ABILITY"]


def test_hired_claw_grows_after_combat_damage_or_a_life_loss_this_turn_even_one_before_it_entered():
    """It reads the engine's life-lost tally (turn_state.life_lost_this_turn),
    which counts damage dealt to a player: a loss before Hired Claw entered
    counts. At the base the card kept its own count, which began only when
    it entered."""
    # Combat damage from a creature that is no Lizard (no trigger).
    t = Table()
    claw = t.card(BLB, "Hired Claw")
    elf = t.any_card("Llanowar Elves")  # a 1/1
    t.lands("Mountain", 2)
    assert _claw_grows(t, claw) == []
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(elf.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    asyncio.run(t.game.combat_manager.run_combat())
    assert t.life(t.opp) == 19
    assert _claw_grows(t, claw) == ["Activate Hired Claw: {1}{R}: Put a +1/+1 counter on this creature."]

    # A life loss before it entered; yours does not count.
    t = Table()
    t.lands("Mountain", 2)
    t.game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": t.you.id, "amount": -2}))
    claw = t.card(BLB, "Hired Claw")
    assert _claw_grows(t, claw) == []
    t.game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": -1}))
    other = t.card(BLB, "Hired Claw")  # enters after the loss
    assert _claw_grows(t, claw) and _claw_grows(t, other)


def _otters(t):
    return [o for o in t.battlefield(t.you) if "Otter" in o.characteristics.subtypes]


@card_test(BLB, "Stormchaser's Talent", text_sha="558459d0c36ab0b552897d6c47c392acb6872f1d108ca9212c9f2a8fbec58295")
@covers("(Gain the next level as a sorcery to add its ability.)",
        "When this Class enters, create a 1/1 blue and red Otter creature token with prowess.",
        "{3}{U}: Level 2",
        "When this Class becomes level 2, return target instant or sorcery card from your graveyard to your hand.",
        "{5}{U}: Level 3",
        "Whenever you cast an instant or sorcery spell, create a 1/1 blue and red Otter creature token with prowess.")
def test_stormchasers_talent_makes_otters_and_regrows_a_spell():
    t = Table()
    talent = t.card(BLB, "Stormchaser's Talent", ZoneType.HAND)
    islands = t.lands("Island", 7)
    t.cast(talent)
    with play(t.game):
        t.resolve()
    assert len(_otters(t)) == 1

    strike = t.card(TLA, "Lightning Strike", ZoneType.GRAVEYARD)
    for land in islands:
        land.state.tapped = False
    t.activate(talent, "Level 2")
    with play(t.game):
        t.resolve(answers=[[strike.id]])
    assert strike.zone == ZoneType.HAND

    for land in islands:
        land.state.tapped = False
    t.activate(talent, "Level 3")
    t.resolve()
    t.lands("Mountain", 2)
    t.cast(strike, [t.opp.id])
    with play(t.game):
        t.resolve()
    assert len(_otters(t)) == 2


@card_test(BLB, "Sunspine Lynx", text_sha="d727bb20c0b6686e16c8417e080a29b31d8f81299c8d9ac7c8aede9aea2099d2")
@covers("Players can't gain life.", "Damage can't be prevented.",
        "When this creature enters, it deals damage to each player equal to the number of nonbasic lands that player controls.")
def test_sunspine_lynx_punishes_nonbasics_and_stops_life_gain():
    """"Damage can't be prevented" is checked as the card's half of the contract
    with MTG-19: every DAMAGE event, from any source, is processed marked
    cant_be_prevented while Lynx is on the battlefield. That a prevention
    effect then prevents nothing is MTG-19's PREVENT rule (the integration's
    end-to-end check)."""
    t = Table()
    t.any_card("Mountain")  # basic: no damage
    for _ in range(2):
        t.any_card("Rockface Village", owner=t.opp)  # nonbasic
    bear = t.card(*GROUND, owner=t.opp)
    lynx = t.card(BLB, "Sunspine Lynx", ZoneType.HAND)
    with play(t.game):
        t.enter(lynx)
    assert (t.life(), t.life(t.opp)) == (20, 18)
    t.game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": 3}))
    assert t.life(t.opp) == 18

    def damage_marks():
        start = len(t.state.event_log)
        t.game.emit(Event(type=EventType.DAMAGE, payload={"target": bear.id, "amount": 1, "source": bear.id},
                          source=bear.id))
        return [e.payload.get("cant_be_prevented") for e in t.state.event_log[start:] if e.type == EventType.DAMAGE]

    assert damage_marks() == [True]  # another source's damage, too
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": lynx.id}))
    t.game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": 3}))
    assert t.life(t.opp) == 21  # gone: life can be gained again
    assert damage_marks() == [None]  # and damage can be prevented again


@card_test(BLB, "Keen-Eyed Curator", text_sha="efbf6f06acab8cbde8c842208547ff6940cfd741840e675eac44b3cb34497d1c")
@covers("As long as there are four or more card types among cards exiled with this creature, it gets +4/+4 and has trample.",
        "{1}: Exile target card from a graveyard.")
def test_keen_eyed_curator_grows_once_four_card_types_are_exiled_with_it():
    from src.engine.queries import has_ability
    t = Table()
    curator = t.card(BLB, "Keen-Eyed Curator")
    t.lands("Forest", 4)
    grave = [t.any_card("Mountain", ZoneType.GRAVEYARD, owner=t.opp),          # land
             t.card(*GROUND, ZoneType.GRAVEYARD, owner=t.opp),                  # creature
             t.card(TLA, "Lightning Strike", ZoneType.GRAVEYARD, owner=t.opp),  # instant
             t.card(FDN, "Soul-Guide Lantern", ZoneType.GRAVEYARD, owner=t.opp)]  # artifact
    for i, card in enumerate(grave):
        assert get_power(curator, t.state) == 3 and not has_ability(curator, "trample", t.state)
        with play(t.game):
            t.activate(curator, "Exile target card", [card.id])
            t.resolve()
        assert card.zone == ZoneType.EXILE
    assert (get_power(curator, t.state), get_toughness(curator, t.state)) == (7, 7)
    assert has_ability(curator, "trample", t.state)
