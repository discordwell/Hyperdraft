"""Red cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

import pytest
from mtg_card_kit import MTG, Table
from src.engine import AttackDeclaration
from src.engine.queries import get_power, has_ability
from src.engine.stack import TriggeredStackItem
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


def _opponent_loses(t, amount=1):
    t.happen(Event(type=EventType.DAMAGE, payload={"target": t.opp.id, "amount": amount, "is_combat": True}))


def _speed(t, player=None):
    return getattr(t.state.players[(player or t.you).id], "speed", 0)


def _burn(t, module_name, lands, *targets, **cast):
    spell = t.card(module_name, ZoneType.HAND)
    t.lands(lands, 6)
    t.cast(spell, *targets, **cast)
    return spell


def _offered(t, obj):
    return [la.description for la in t.offered(obj)]


def _counters(obj) -> int:
    return obj.state.counters.get("+1/+1", 0)


def _claw_grows(t, claw) -> list:
    return [la.description for la in t.offered(claw) if la.type.name == "ACTIVATE_ABILITY"]


def _option_ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


def _their_turn_cast(t, name, *targets, lands="Mountain", n=2):
    """The opponent casts `name` with its own lands."""
    spell = t.card(name, ZoneType.HAND, owner=t.opp)
    for _ in range(n):
        t.card(lands, owner=t.opp)
    t.cast(spell, *targets, player=t.opp)
    return spell


@card_test(MTG, "Burnout Bashtronaut", text_sha="d666bcd65e0e0908ca876ab8ada34457d78fa1bbb9424f234bf16adf2bb34a67")
@covers("Start your engines! (If you have no speed, it starts at 1. It increases once on each of your turns when an opponent loses life. Max speed is 4.)",
        "{2}: This creature gets +1/+0 until end of turn.",
        "Max speed — This creature has double strike.")
def test_burnout_bashtronaut_revs_to_max_speed_and_gains_double_strike():
    t = Table()
    bash = t.card("Burnout Bashtronaut", ZoneType.HAND)
    t.lands("Mountain", 3)
    assert _speed(t) == 0
    t.cast(bash)
    t.resolve()
    assert _speed(t) == 1

    with play(t.game):
        _opponent_loses(t)
    _opponent_loses(t)  # once each turn
    assert _speed(t) == 2
    t.state.active_player = t.opp.id
    t.state.turn_number += 1
    _opponent_loses(t)  # not on their turn
    assert _speed(t) == 2
    t.state.active_player = t.you.id
    for speed in (3, 4, 4):  # 4 is the most
        assert not has_ability(bash, "double_strike", t.state) or speed == 4
        t.state.turn_number += 1
        t.happen(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": -1}))
        assert _speed(t) == speed
    assert has_ability(bash, "double_strike", t.state)

    bash.state.summoning_sickness = False
    t.activate(bash, "{2}")
    with play(t.game):
        t.resolve()
    assert get_power(bash, t.state) == 2


@card_test(MTG, "Lightning Strike", text_sha="034d3d8758d78e9cd061ec08cf71bcd1e9f565e222a2626a19f4097b556cc617")
@covers("Lightning Strike deals 3 damage to any target.")
def test_lightning_strike_deals_3_to_a_creature_or_a_player():
    t = Table()
    t.card(GROUND, owner=t.opp)
    _burn(t, "Lightning Strike", "Mountain", [t.opp.id])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 17

    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    _burn(t, "Lightning Strike", "Mountain", [bear.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD


def test_lightning_strike_offers_every_target_and_asks_for_one():
    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    strike = t.card("Lightning Strike", ZoneType.HAND)
    t.lands("Mountain", 2)
    t.cast(strike)  # no target given: the engine asks
    assert set(t.state.pending_choice.options and [o["id"] for o in t.state.pending_choice.options]) == {bear.id, t.you.id, t.opp.id}


@card_test(MTG, "Firebending Lesson", text_sha="72b9376c78fc0c3321c6ffc29dfb00421af5d6d4ddaec3c45a853830b810911a")
@covers("Kicker {4} (You may pay an additional {4} as you cast this spell.)",
        "Firebending Lesson deals 2 damage to target creature.",
        "If this spell was kicked, it deals 5 damage to that creature instead.")
def test_firebending_lesson_deals_2_or_5_when_kicked():
    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    _burn(t, "Firebending Lesson", "Mountain", [bear.id])  # the plain cast: no kicker
    assert t.state.pending_choice is None
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD  # 2 damage kills the 2/2

    t = Table()
    giant = t.card("Fire Elemental", owner=t.opp)  # a 5/4
    _burn(t, "Firebending Lesson", "Mountain", [giant.id], ability_id="hand:kicker")
    assert sum(land.state.tapped for land in t.battlefield(t.you)) == 5  # {R} and kicker {4}
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.GRAVEYARD

    t = Table()
    giant = t.card("Fire Elemental", owner=t.opp)
    _burn(t, "Firebending Lesson", "Mountain", [giant.id])
    t.resolve()
    assert (giant.zone, giant.state.damage) == (ZoneType.BATTLEFIELD, 2)


def test_firebending_lesson_targets_only_a_creature():
    t = Table()
    lesson = t.card("Firebending Lesson", ZoneType.HAND)
    t.lands("Mountain", 1)
    assert t.offered(lesson) == []  # no creature anywhere


@card_test(MTG, "Combustion Technique", text_sha="e4434f21c814235a9c7f50a72bc2d6762207227ce7a075829d2b9f25e5eb208a")
@covers("Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature.",
        "If that creature would die this turn, exile it instead.")
def test_combustion_technique_burns_by_lessons_and_exiles_what_dies():
    t = Table()
    t.card("Boomerang Basics", ZoneType.GRAVEYARD)  # one Lesson: 3 damage
    giant = t.card("Fire Elemental", owner=t.opp)  # a 5/4
    _burn(t, "Combustion Technique", "Mountain", [giant.id])
    with play(t.game):
        t.resolve()
    assert (giant.zone, giant.state.damage) == (ZoneType.BATTLEFIELD, 3)
    _burn(t, "Lightning Strike", "Mountain", [giant.id])  # it dies later this turn
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.EXILE

    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    _burn(t, "Combustion Technique", "Mountain", [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.EXILE


@card_test(MTG, "Iroh's Demonstration", text_sha="5a5a70c16e88a27ddd7105f1c8f896a043189ab1a947f21b5ab2169491ef2517")
@covers("• Iroh's Demonstration deals 1 damage to each creature your opponents control.",
        "• Iroh's Demonstration deals 4 damage to target creature.")
def test_irohs_demonstration_pings_their_board_or_burns_one_creature():
    t = Table()
    theirs = [t.card(GROUND, owner=t.opp) for _ in range(2)]
    mine = t.card(GROUND)
    t.lands("Mountain", 4)
    t.cast(t.card("Iroh's Demonstration", ZoneType.HAND))
    with play(t.game):
        t.resolve(answers=[[0]])
    assert [b.state.damage for b in theirs] == [1, 1] and mine.state.damage == 0

    giant = t.card("Fire Elemental", owner=t.opp)
    t.card("Survey Mechan", owner=t.opp)  # prints hexproof: no target for the burn
    t.cast(t.card("Iroh's Demonstration", ZoneType.HAND))
    offered = []
    with play(t.game):
        t.resolve(answers=[[1], lambda c: offered.extend(o["id"] for o in c.options) or [giant.id]])
    assert giant.id in offered and len(offered) == 4  # the bears, yours and the giant; not the hexproof one
    assert giant.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Artist's Talent", text_sha="21148f4d309b39ab8c2d7baa1d3f9d1635835ab9ef3f299b4c08ec0c2aa38d7e")
@covers("(Gain the next level as a sorcery to add its ability.)",
        "Whenever you cast a noncreature spell, you may discard a card.", "If you do, draw a card.",
        "{2}{R}: Level 2", "Noncreature spells you cast cost {1} less to cast.",
        "{2}{R}: Level 3",
        "If a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.")
def test_artists_talent_loots_then_levels_to_cheaper_spells_and_bigger_burn():
    t = Table()
    talent = t.card("Artist's Talent")
    for _ in range(4):
        t.card("Island", ZoneType.LIBRARY)
    spare = t.card("Plains", ZoneType.HAND)
    mountains = t.lands("Mountain", 6)

    def untap(n):
        for i, land in enumerate(mountains):
            land.state.tapped = i >= n

    assert _offered(t, talent) == ["Activate Artist's Talent: {2}{R}: Level 2"]  # not Level 3 yet

    # Level 1: a noncreature spell loots.
    t.cast(t.card("Lightning Strike", ZoneType.HAND), [t.opp.id])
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
    strike = t.card("Lightning Strike", ZoneType.HAND)
    t.cast(strike, [t.opp.id])
    t.answer(["none"])
    t.resolve()
    assert t.life(t.opp) == 14

    # Level 3: noncombat damage to an opponent or their permanent is +2; not to you.
    untap(6)
    t.activate(talent, "Level 3")
    t.resolve()
    t.cast(t.card("Lightning Strike", ZoneType.HAND), [t.opp.id])
    t.answer(["none"])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 9
    t.cast(t.card("Lightning Strike", ZoneType.HAND), [t.you.id])
    t.answer(["none"])
    t.resolve()
    assert t.life() == 17


@card_test(MTG, "Hired Claw", text_sha="0f12170e4ff122271552b32a8122b4f5e1648631f60b67e9cb5900ce2c63869b")
@covers("Whenever you attack with one or more Lizards, this creature deals 1 damage to target opponent.",
        "{1}{R}: Put a +1/+1 counter on this creature.",
        "Activate only if an opponent lost life this turn and only once each turn.")
def test_hired_claw_pings_on_a_lizard_attack_and_grows_once_after_a_life_loss():
    from src.engine import BlockDeclaration
    t = Table()
    claw = t.card("Hired Claw")
    wall = t.card("Aegis Turtle", owner=t.opp)  # a 0/5 blocks it: only the trigger hits the player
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


def test_hired_claw_grows_after_combat_damage_or_a_life_loss_this_turn_even_one_before_it_entered():
    """It reads the engine's life-lost tally (turn_state.life_lost_this_turn),
    which counts damage dealt to a player: a loss before Hired Claw entered
    counts. At the base the card kept its own count, which began only when
    it entered."""
    # Combat damage from a creature that is no Lizard (no trigger).
    t = Table()
    claw = t.card("Hired Claw")
    elf = t.card("Llanowar Elves")  # a 1/1
    t.lands("Mountain", 2)
    assert _claw_grows(t, claw) == []
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(elf.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    asyncio.run(t.game.combat_manager.run_combat())
    assert t.life(t.opp) == 19
    assert _claw_grows(t, claw) == ["Activate Hired Claw: {1}{R}: Put a +1/+1 counter on this creature."]

    # A life loss before it entered counts; yours does not.
    for loser, grows in (("opp", True), ("you", False)):
        t = Table()
        t.lands("Mountain", 2)
        t.happen(Event(type=EventType.LIFE_CHANGE, payload={"player": getattr(t, loser).id, "amount": -1}))
        claw = t.card("Hired Claw")  # enters after the loss
        assert bool(_claw_grows(t, claw)) is grows, loser


@card_test(MTG, "Sunspine Lynx", text_sha="d727bb20c0b6686e16c8417e080a29b31d8f81299c8d9ac7c8aede9aea2099d2")
@covers("Players can't gain life.", "Damage can't be prevented.",
        "When this creature enters, it deals damage to each player equal to the number of nonbasic lands that player controls.")
def test_sunspine_lynx_punishes_nonbasics_and_stops_life_gain():
    """"Damage can't be prevented" is checked as the card's half of the contract
    with MTG-19: every DAMAGE event, from any source, is processed marked
    cant_be_prevented while Lynx is on the battlefield. That a prevention
    effect then prevents nothing is MTG-19's PREVENT rule (the integration's
    end-to-end check)."""
    t = Table()
    t.card("Mountain")  # basic: no damage
    for _ in range(2):
        t.card("Rockface Village", owner=t.opp)  # nonbasic
    bear = t.card(GROUND, owner=t.opp)
    lynx = t.card("Sunspine Lynx", ZoneType.HAND)
    with play(t.game):
        t.enter(lynx)
    assert (t.life(), t.life(t.opp)) == (20, 18)
    t.happen(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": 3}))
    assert t.life(t.opp) == 18

    def damage_marks():
        start = len(t.state.event_log)
        t.happen(Event(type=EventType.DAMAGE, payload={"target": bear.id, "amount": 1, "source": bear.id},
                          source=bear.id))
        return [e.payload.get("cant_be_prevented") for e in t.state.event_log[start:] if e.type == EventType.DAMAGE]

    assert damage_marks() == [True]  # another source's damage, too
    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": lynx.id}))
    t.happen(Event(type=EventType.LIFE_CHANGE, payload={"player": t.opp.id, "amount": 3}))
    assert t.life(t.opp) == 21  # gone: life can be gained again
    assert damage_marks() == [None]  # and damage can be prevented again


@card_test(MTG, "Nova Hellkite", text_sha="3dd0d2b1c1763a5528a78bc580442893bb067f648bc1cacf8e834c632b5293b8")
@covers("When this creature enters, it deals 1 damage to target creature an opponent controls.")
def test_nova_hellkite_deals_1_to_an_opposing_creature_as_it_enters_cast_either_way():
    for cast_by in (None, "hand:warp"):
        t = Table()
        elf = t.card("Llanowar Elves", owner=t.opp)  # a 1/1
        t.card("Llanowar Elves")  # yours: not a target
        kite = t.card("Nova Hellkite", ZoneType.HAND)
        t.lands("Mountain", 5)
        t.cast(kite, ability_id=cast_by)
        offered = []
        with play(t.game):
            t.resolve(answers=[lambda c: offered.extend(_option_ids(c)) or [elf.id]])
        assert kite.zone == ZoneType.BATTLEFIELD, cast_by
        assert offered == [elf.id] and elf.zone == ZoneType.GRAVEYARD, cast_by

    # No creature an opponent controls: nothing is asked and nothing is dealt.
    t = Table()
    kite = t.card("Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 5)
    t.cast(kite)
    t.resolve()
    assert kite.zone == ZoneType.BATTLEFIELD and t.life(t.opp) == 20


@card_test(MTG, "Burst Lightning", text_sha="17dac5bb4f99555906182912ad5a200bbe1a0d2f3cd6523564c4871f88e2a54a")
@covers("Kicker {4} (You may pay an additional {4} as you cast this spell.)",
        "Burst Lightning deals 2 damage to any target.",
        "If this spell was kicked, it deals 4 damage instead.")
def test_burst_lightning_deals_2_or_4_when_kicked():
    """The kicked cast is its own action, offered when {4} more can be paid;
    the plain cast asks nothing and is not kicked."""
    for kick, dealt, tapped in (("hand:kicker", 4, 5), (None, 2, 1)):
        t = Table()
        burst = t.card("Burst Lightning", ZoneType.HAND)
        t.lands("Mountain", 5)
        assert [la.description for la in t.offered(burst)] == [
            "Cast Burst Lightning", "Cast Burst Lightning (kicker {4})"]
        t.cast(burst, ability_id=kick)
        t.answer([t.opp.id])  # the target; nothing else is asked
        with play(t.game):
            t.resolve()
        assert t.life(t.opp) == 20 - dealt, kick
        assert sum(land.state.tapped for land in t.battlefield(t.you)) == tapped

    # Four lands: no kicked cast.
    t = Table()
    burst = t.card("Burst Lightning", ZoneType.HAND)
    t.lands("Mountain", 4)
    assert [la.description for la in t.offered(burst)] == ["Cast Burst Lightning"]


@card_test(MTG, "Hexing Squelcher", text_sha="5740fb631b40db863c407f822fa725a26543381f03e40476c805dbabd539470d")
@covers("This spell can't be countered.", "Ward—Pay 2 life.", "Spells you control can't be countered.",
        'Other creatures you control have "Ward—Pay 2 life."')
def test_hexing_squelcher_cannot_be_countered_and_wards_your_creatures_for_2_life():
    # This spell can't be countered.
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    squelcher = _their_turn_cast(t, "Hexing Squelcher")
    t.lands("Island", 2)
    t.cast(t.card("It'll Quench Ya!", ZoneType.HAND), [squelcher.id])
    t.resolve()
    assert squelcher.zone == ZoneType.BATTLEFIELD

    # Spells you control can't be countered (while it is on the battlefield).
    t = Table()
    t.card("Hexing Squelcher")
    bear = t.card(GROUND, ZoneType.HAND)
    t.lands("Forest", 2)
    t.cast(bear)
    _their_turn_cast(t, "It'll Quench Ya!", [bear.id], lands="Island")
    t.resolve()
    assert bear.zone == ZoneType.BATTLEFIELD

    # Ward—Pay 2 life, on it and on your other creatures: paid, the spell resolves; not paid, it is countered.
    for warded, pays in (("squelcher", True), ("squelcher", False), ("bear", False)):
        t = Table()
        squelcher = t.card("Hexing Squelcher")
        bear = t.card(GROUND)
        target = squelcher if warded == "squelcher" else bear
        strike = _their_turn_cast(t, "Lightning Strike", [target.id])
        with play(t.game):
            t.answer(["pay" if pays else "decline"])
            t.resolve()
        assert target.zone == (ZoneType.GRAVEYARD if pays else ZoneType.BATTLEFIELD), (warded, pays)
        assert t.life(t.opp) == (18 if pays else 20)
        assert strike.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Sear", text_sha="77dbe1bd7f48f593cd0161b8a17e89386814fb5c956092e577550e198977d4ee")
@covers("Sear deals 4 damage to target creature or planeswalker.")
def test_sear_deals_4_to_a_creature_and_is_not_offered_without_one():
    t = Table()
    sear = t.card("Sear", ZoneType.HAND)
    t.lands("Mountain", 2)
    assert t.offered(sear) == []  # mtg.play.md break 9: no creature or planeswalker, no Sear
    giant = t.card("Fire Elemental", owner=t.opp)  # a 5/4
    assert [la.description for la in t.offered(sear)] == ["Cast Sear"]
    t.cast(sear)  # no target given: the engine asks, and offers no player
    assert [o["id"] for o in t.state.pending_choice.options] == [giant.id]
    t.answer([giant.id])
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.GRAVEYARD


@pytest.mark.parametrize("name", ["Hexing Squelcher", "Mistrise Village"])
def test_a_spell_cast_while_a_triggered_ability_waits_cant_be_countered(name):
    """Regression: these cards read every item on the stack, and a triggered ability had no card to read. A match on
    the site died there with Hexing Squelcher in play and any ability waiting."""
    t = Table()
    source = t.card(name)
    waiting = TriggeredStackItem(id="", controller=t.you.id, source_id=source.id, source_card_name=name,
                                 trigger_event=Event(type=EventType.TURN_START), effect_fn=lambda event, state: [])
    t.game.stack.push(waiting)
    t.lands("Mountain", 1)
    if name == "Mistrise Village":
        t.lands("Island", 1)
        t.activate(source, "can't be countered")
        t.resolve()
        t.game.stack.push(waiting)
    shock = t.card("Shock", ZoneType.HAND)
    t.cast(shock, [t.opp.id])
    assert [item.can_be_countered for item in t.game.stack.items if item.card_id == shock.id] == [False]


@card_test(MTG, "Shock", text_sha="a7b357197a4c544b56984802625f09764893a30f06241be624c13c722ada0fd4")
@covers("Shock deals 2 damage to any target.")
def test_shock_deals_2_to_a_creature_or_a_player_and_needs_a_target():
    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    shock = t.card("Shock", ZoneType.HAND)
    t.lands("Mountain", 1)
    t.cast(shock, [bear.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD

    t = Table()
    shock = t.card("Shock", ZoneType.HAND)
    t.lands("Mountain", 1)
    t.cast(shock, [t.opp.id])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 18


@card_test(MTG, "Tersa Lightshatter", text_sha="100802a7d0115166b8ae8a95ec289a4ae85c568fed3277b7f532a7b2ebe55ba7")
@covers("Haste", "When Tersa Lightshatter enters, discard up to two cards, then draw that many cards.",
        "Whenever Tersa Lightshatter attacks, if there are seven or more cards in your graveyard, exile a card at random from your graveyard.",
        "You may play that card this turn.")
def test_tersa_lightshatter_rummages_two_and_attacks_to_cast_from_the_graveyard():
    import asyncio
    from src.engine import AttackDeclaration
    t = Table()
    for _ in range(3):
        t.card("Mountain", ZoneType.LIBRARY)
    spare = [t.card("Plains", ZoneType.HAND) for _ in range(2)]
    tersa = t.card("Tersa Lightshatter", ZoneType.HAND)
    t.lands("Mountain", 3)
    t.cast(tersa)
    with play(t.game):
        t.resolve(answers=[[c.id for c in spare]])
    assert all(c.zone == ZoneType.GRAVEYARD for c in spare) and [c.name for c in t.hand()] == ["Mountain"] * 2
    assert t.game.combat_manager._can_attack(tersa.id, t.you.id)  # haste: it can attack the turn it arrives

    strike = t.card("Lightning Strike", ZoneType.GRAVEYARD)
    for c in list(t.graveyard()):
        if c is not strike:
            c.zone = ZoneType.EXILE  # leave only the spell...
            t.state.zones[f"graveyard_{t.you.id}"].objects.remove(c.id)
    for _ in range(6):
        t.card("Lightning Strike", ZoneType.GRAVEYARD)  # ...and six more like it
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(tersa.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    with play(t.game):
        asyncio.run(t.game.combat_manager.run_combat())
        t.resolve()
    exiled = [c for c in t.exile() if c.name == "Lightning Strike"]
    assert len(exiled) == 1 and len(t.graveyard()) == 6
    t.lands("Mountain", 2)
    assert any(la.card_id == exiled[0].id for la in t.legal())  # castable from exile this turn


def test_a_spell_answered_with_another_of_its_name_deals_its_own_damage():
    """Each of two Lightning Strikes on the stack is the source of its own damage: the one on top took the one under it."""
    t = Table()
    t.lands("Mountain", 2)
    t.lands("Mountain", 2, owner=t.opp)
    first = t.card("Lightning Strike", ZoneType.HAND)
    answer = t.card("Lightning Strike", ZoneType.HAND, owner=t.opp)
    t.cast(first, [t.opp.id])
    t.cast(answer, [t.you.id], player=t.opp)
    for spell, hit in ((answer, t.you), (first, t.opp)):
        events = t.game.stack.resolve_top()
        dealt = [e for e in events if e.type == EventType.DAMAGE]
        assert [(e.source, e.payload["target"]) for e in dealt] == [(spell.id, hit.id)]
        for event in events:
            t.game.emit(event)


@card_test(MTG, "Pyroclasm", text_sha="80b0d75e7e88e81007c70d5769a2859894e80cb2a96ecf5c201a3868bba62794")
@covers("Pyroclasm deals 2 damage to each creature.")
def test_pyroclasm_burns_every_creature_for_2_on_both_sides():
    t = Table()
    bear, mine, big = t.card(GROUND, owner=t.opp), t.card(GROUND), t.card("Fire Elemental", owner=t.opp)
    t.lands("Mountain", 2)
    t.cast(t.card("Pyroclasm", ZoneType.HAND))
    with play(t.game):
        t.resolve()
    assert (bear.zone, mine.zone, big.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
    assert (big.state.damage, t.life(), t.life(t.opp)) == (2, 20, 20)


@card_test(MTG, "Slagstorm", text_sha="9198105aa8a511ee3c9797b448c758671c31cbbbf832c756283223e9c405d4de")
@covers("• Slagstorm deals 3 damage to each creature.", "• Slagstorm deals 3 damage to each player.")
def test_slagstorm_burns_every_creature_for_3_or_both_players():
    t = Table()
    bear, mine, big = t.card(GROUND, owner=t.opp), t.card(GROUND), t.card("Fire Elemental", owner=t.opp)
    t.lands("Mountain", 6)
    t.cast(t.card("Slagstorm", ZoneType.HAND))
    with play(t.game):
        t.resolve(answers=[[0]])
    assert (bear.zone, mine.zone, big.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
    assert (big.state.damage, t.life(), t.life(t.opp)) == (3, 20, 20)
    t.cast(t.card("Slagstorm", ZoneType.HAND))
    with play(t.game):
        t.resolve(answers=[[1]])
    assert (big.state.damage, t.life(), t.life(t.opp)) == (3, 17, 17)
