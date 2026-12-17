"""Magic rules a player meets, fixed in wave 6 (MTG-21).

- A planeswalker that combat damage takes to 0 loyalty is put into the
  graveyard once, by the state-based check after the damage step (CR 704.5i,
  510.2), and every hit declared at it in that step lands, with its lifelink.
  ``planeswalker.py``'s zero-loyalty interceptor destroyed it on the spot,
  twice, and a later hit in the step was lost.
- A block the rules forbid is refused with its reason by
  ``CombatManager.check_blocks``: one creature declared on two attackers (CR
  509.1a), a creature that can't block, and a creature with shadow blocking
  one without it (CR 702.28b). The base took all three (MTG-10's findings 1
  to 3); no served seat declared one (the session offers only legal pairs and
  refuses a blocker twice; the legacy bot declared none in 36 seeded games).
- Six served spells act on the targets chosen as they were cast, checked as
  they resolve: one whose target is gone does nothing (CR 608.2b).
- Doomsday Excruciator (UB), cast, leaves each library its bottom six cards
  and exiles the rest face down; a bot's fork keeps them face down.

Each test builds a real ``Game`` and reads what a player meets.
"""
import asyncio

import pytest

from src.cards import ALL_CARDS
from src.engine import AttackDeclaration, EventType, Game, PlayerAction
from src.engine.types import CardType, Characteristics, ZoneType


def _game():
    game = Game(mode="mtg")
    a, b = game.add_player("A"), game.add_player("B")
    game.turn_manager.set_turn_order([a.id, b.id])
    game.turn_manager.turn_state.active_player_id = game.state.active_player = a.id
    return game, a, b


def _put(game, player, name, zone=ZoneType.BATTLEFIELD):
    card_def = ALL_CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=player.id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    if zone == ZoneType.BATTLEFIELD:
        obj.entered_zone_at = -1
        obj.state.summoning_sickness = False
    return obj


def _creature(game, player, name, power, toughness, *keywords):
    obj = game.create_object(
        name=name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness,
                                        abilities=[{"keyword": k} for k in keywords]),
    )
    obj.entered_zone_at = -1
    obj.state.summoning_sickness = False
    return obj


def _destroyed(game, obj, since=0):
    return [e.payload.get("reason") for e in game.state.event_log[since:]
            if e.type == EventType.OBJECT_DESTROYED and e.payload.get("object_id") == obj.id]


def _table():
    """tests/cards/mtg/mtg_card_kit.py's table: you in your precombat main phase."""
    import sys
    from pathlib import Path
    kit = str(Path(__file__).parent / "cards" / "mtg")
    if kit not in sys.path:
        sys.path.insert(0, kit)
    from mtg_card_kit import Table
    return Table()


def _attack_planeswalker(game, attackers, walker):
    game.set_attack_handler(lambda player_id, legal: [
        AttackDeclaration(x.id, walker.id, is_attacking_planeswalker=True) for x in attackers])
    game.set_block_handler(lambda player_id, attacks, legal: [])
    asyncio.run(game.combat_manager.run_combat())


# ---------------------------------------------------------------------------
# Step 1: a planeswalker dies once, at the state-based check
# ---------------------------------------------------------------------------

def test_a_planeswalker_two_attackers_take_to_zero_dies_once_and_the_second_hit_lands():
    """Vivien Reid (Mono-Green Landfall) at 3 loyalty: a 3/3 declared first
    takes her to 0, and the 2/2 lifelink declared second still deals its 2 to
    her, so its controller gains 2."""
    game, a, b = _game()
    vivien = _put(game, b, "Vivien Reid")
    vivien.state.counters["loyalty"] = 3
    first, second = _creature(game, a, "Ogre", 3, 3), _creature(game, a, "Linker", 2, 2, "lifelink")

    _attack_planeswalker(game, [first, second], vivien)

    assert _destroyed(game, vivien) == ["zero_loyalty"]
    assert vivien.zone == ZoneType.GRAVEYARD
    hits = [e.payload["amount"] for e in game.state.event_log
            if e.type == EventType.PLANESWALKER_DAMAGED and e.payload.get("target") == vivien.id]
    assert hits == [3, 2]
    assert (a.life, b.life) == (22, 20)


def test_a_served_planeswalker_one_attacker_takes_to_zero_is_destroyed_once():
    """Ugin, Eye of the Storms (Azorius Control) dealt 7 at 7 loyalty."""
    game, a, b = _game()
    ugin = _put(game, b, "Ugin, Eye of the Storms")
    ugin.state.counters["loyalty"] = 7

    _attack_planeswalker(game, [_creature(game, a, "Giant", 7, 7)], ugin)

    assert _destroyed(game, ugin) == ["zero_loyalty"]
    assert ugin.zone == ZoneType.GRAVEYARD


def test_a_loyalty_cost_that_takes_a_planeswalker_to_zero_resolves_and_it_dies_at_the_check():
    """Guard: it goes as the cost is paid, at the base and now (no player gets
    priority before the check, CR 704.5i), so it is gone by the check before
    its ability resolves; the ability resolves all the same."""
    from tests.test_planeswalker import _make_test_pw, _setup_game_for_player, _spawn_on_battlefield

    game, a, _ = _game()
    _setup_game_for_player(a.id, game)
    walker_def = _make_test_pw(starting_loyalty=3)
    walker = _spawn_on_battlefield(game, a, walker_def)
    [minus] = [la for la in game.priority_system.get_legal_actions(a.id)
               if la.source_id == walker.id and "-3" in (la.description or "")]

    asyncio.run(game.priority_system._execute_action(PlayerAction(
        type=minus.type, player_id=a.id, source_id=walker.id, ability_id=minus.ability_id)))
    asyncio.run(game.priority_system._check_state_based_actions())
    assert walker.zone == ZoneType.GRAVEYARD
    game.stack.resolve_top()

    assert walker_def._test_log == [("-3", walker.id)]
    assert _destroyed(game, walker) == ["zero_loyalty"]


# ---------------------------------------------------------------------------
# Step 2: blocks the rules forbid are refused, each with its reason
# ---------------------------------------------------------------------------

def _blocks(game, defender, *pairs):
    from src.engine.combat import BlockDeclaration
    accepted, refused = game.combat_manager.check_blocks(
        defender.id, [BlockDeclaration(blocker.id, attacker.id) for blocker, attacker in pairs])
    return ([(d.blocker_id, d.blocking_attacker_id) for d in accepted],
            [(d.blocker_id, d.blocking_attacker_id, reason) for d, reason in refused])


def test_one_creature_declared_on_two_attackers_blocks_the_first_only():
    """CR 509.1a. The base took both, and the blocker dealt its damage to both."""
    from src.engine.combat import BlockDeclaration
    game, a, b = _game()
    left, right = _creature(game, a, "Left", 2, 2), _creature(game, a, "Right", 2, 2)
    wall = _creature(game, b, "Wall", 2, 2)

    assert _blocks(game, b, (wall, left), (wall, right)) == (
        [(wall.id, left.id)], [(wall.id, right.id, "Wall can block only one attacker")])

    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(left.id, b.id), AttackDeclaration(right.id, b.id)])
    game.set_block_handler(lambda pid, attacks, legal: [BlockDeclaration(wall.id, left.id),
                                                        BlockDeclaration(wall.id, right.id)])
    asyncio.run(game.combat_manager.run_combat())
    assert (left.zone, right.zone, wall.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD)
    assert b.life == 18


def test_a_creature_that_cant_block_is_refused():
    game, a, b = _game()
    bear = _creature(game, a, "Bear", 2, 2)
    meek = _creature(game, b, "Meek", 2, 2, "cant_block")

    assert _blocks(game, b, (meek, bear)) == ([], [(meek.id, bear.id, "Meek can't block")])


def test_a_creature_with_shadow_cannot_block_one_without_shadow():
    """CR 702.28b. The base read the attacker's shadow only."""
    game, a, b = _game()
    plain = _creature(game, a, "Plain", 2, 2)
    shade = _creature(game, b, "Shade", 2, 2, "shadow")

    assert _blocks(game, b, (shade, plain)) == (
        [], [(shade.id, plain.id, "Shade has shadow: it can block only a creature with shadow")])


def test_a_creature_with_shadow_blocks_one_with_shadow():
    """Guard."""
    game, a, b = _game()
    raider = _creature(game, a, "Raider", 2, 2, "shadow")
    shade = _creature(game, b, "Shade", 2, 2, "shadow")

    assert _blocks(game, b, (shade, raider)) == ([(shade.id, raider.id)], [])


# ---------------------------------------------------------------------------
# Step 3: a spell's target is chosen as it is cast and checked as it resolves
# ---------------------------------------------------------------------------

def test_lightning_helix_at_a_creature_that_leaves_does_nothing():
    """CR 608.2b: with its only target gone, it does nothing and its caster
    gains no life. The stack does not make this check for a cast spell (its
    item carries no target_requirements, ``StackManager.cast_spell``), so the
    resolve checks its own (``legal_target_ids``). At the base it asked a
    target again, over the two players, and dealt 3 and gained 3 on that."""
    from src.engine import Event
    t = _table()
    bear = t.card("src.cards.foundations", "Bear Cub", owner=t.opp)
    t.lands("Mountain", 1)
    t.lands("Plains", 1)
    helix = t.card("src.cards.murders_karlov_manor", "Lightning Helix", ZoneType.HAND)
    t.cast(helix, [bear.id])
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": bear.id, "from_zone_type": ZoneType.BATTLEFIELD, "to_zone_type": ZoneType.HAND}))

    t.resolve()

    assert (bear.zone, helix.zone) == (ZoneType.HAND, ZoneType.GRAVEYARD)
    assert (t.life(), t.life(t.opp)) == (20, 20)


def test_get_lost_at_a_creature_that_leaves_makes_no_maps():
    """CR 608.2b, as above: its controller creates no Maps. A guard: true at
    the base too, whose second ask found no creature left to offer."""
    from src.engine import Event
    t = _table()
    bear = t.card("src.cards.foundations", "Bear Cub", owner=t.opp)
    t.lands("Plains", 2)
    t.cast(t.card("src.cards.lost_caverns_ixalan", "Get Lost", ZoneType.HAND), [bear.id])
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": bear.id, "from_zone_type": ZoneType.BATTLEFIELD, "to_zone_type": ZoneType.HAND}))

    t.resolve()

    assert bear.zone == ZoneType.HAND
    assert [o.name for o in t.battlefield(t.opp)] == []


# ---------------------------------------------------------------------------
# Step 4: Doomsday Excruciator's exile is face down, in a bot's fork too
# ---------------------------------------------------------------------------

def _doomsday_cast():
    """Doomsday Excruciator (UB) cast and resolved, each library 20 cards and each hand 3."""
    t = _table()
    for player in (t.you, t.opp):
        for i in range(20):
            t.any_card("Island" if i % 2 else "Swamp", ZoneType.LIBRARY, player)
        for _ in range(3):
            t.any_card("Forest", ZoneType.HAND, player)
    t.lands("Swamp", 6)
    t.cast(t.card("src.cards.duskmourn", "Doomsday Excruciator", ZoneType.HAND))
    t.resolve()
    return t


def _exiled(game, owner):
    state = game.state
    return [state.objects[oid] for oid in state.zones["exile"].objects if state.objects[oid].owner == owner.id]


def test_a_fork_after_doomsday_keeps_each_seats_exile_face_down():
    from src.ai.core.fork import fork

    t = _doomsday_cast()
    world = fork(t.game)

    for player in (t.you, t.opp):
        exiled = _exiled(world, player)
        assert len(exiled) == 14 and all(card.state.face_down for card in exiled)
        assert len(world.state.zones[f"library_{player.id}"].objects) == 6


@pytest.mark.xfail(strict=True, reason=(
    "src/ai/mtg/port.py's redeal deals the opponent's face-down exiled cards with their hand and library "
    "(redeal_pools moves cards between the slots) but moves no face_down flag with them: after a redeal "
    "about half of the opponent's exile is face up and face-down cards sit in their hand and library. "
    "The port is MTG-11's (src/ai/mtg/*)."))
def test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down():
    import random

    from src.ai.core.fork import fork
    from src.ai.mtg.port import PORT

    t = _doomsday_cast()
    PORT.adopt(t.game, "main")
    for seed in range(5):
        world = fork(t.game)
        PORT.redeal(world, t.you.id, random.Random(seed))
        exiled = _exiled(world, t.opp)
        assert len(exiled) == 14 and all(card.state.face_down for card in exiled)
        hidden = [world.state.objects[oid] for zone in (f"hand_{t.opp.id}", f"library_{t.opp.id}")
                  for oid in world.state.zones[zone].objects]
        assert not any(card.state.face_down for card in hidden)
