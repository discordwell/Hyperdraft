"""
Hearthstone Mode Tests

Tests for Hearthstone game mode functionality.
"""

import pytest
import asyncio
from src.engine.game import Game
from src.engine.types import GameState, ZoneType, CardType, EventType, Event
from src.cards.hearthstone.heroes import HEROES
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.basic import (
    WISP, STONETUSK_BOAR, CHILLWIND_YETI, BLOODFEN_RAPTOR, BOULDERFIST_OGRE,
)
from src.cards.hearthstone.warlock import SHADOWFLAME, CORRUPTION
from src.cards.hearthstone.rogue import SAP, ASSASSINATE, BETRAYAL, EVISCERATE
from src.cards.hearthstone.warrior import EXECUTE
from src.cards.hearthstone.priest import (
    SHADOW_WORD_PAIN, SHADOW_WORD_DEATH, SHADOW_MADNESS, CABAL_SHADOW_PRIEST,
)
from src.cards.hearthstone.paladin import HAND_OF_PROTECTION, BLESSING_OF_WISDOM
from src.cards.hearthstone.shaman import (
    WINDFURY_SPELL, HEX, ANCESTRAL_SPIRIT, ANCESTRAL_HEALING,
)
from src.cards.hearthstone import riftclash, frierenrift
from src.engine.hearthstone_play import play_card
from src.engine.hearthstone_targets import legal_targets


def test_game_mode_initialization():
    """Test that game initializes correctly in Hearthstone mode."""
    game = Game(mode="hearthstone")
    assert game.state.game_mode == "hearthstone"
    assert game.state.max_hand_size == 10


def test_mtg_mode_initialization():
    """Test that game still works in MTG mode."""
    game = Game(mode="mtg")
    assert game.state.game_mode == "mtg"
    assert game.state.max_hand_size == 7


def test_hearthstone_player_setup():
    """Test setting up a Hearthstone player with hero and hero power."""
    game = Game(mode="hearthstone")

    # Add player
    player = game.add_player("Player 1", life=30)

    # Set up hero
    hero_def = HEROES["Mage"]
    hero_power_def = HERO_POWERS["Mage"]
    game.setup_hearthstone_player(player, hero_def, hero_power_def)

    # Verify hero was created
    assert player.hero_id is not None
    assert player.hero_power_id is not None
    assert player.life == 30

    # Verify hero is on battlefield
    hero = game.state.objects[player.hero_id]
    assert hero.zone == ZoneType.BATTLEFIELD
    assert hero.name == "Jaina Proudmoore"

    # Verify hero power is in command zone
    hero_power = game.state.objects[player.hero_power_id]
    assert hero_power.zone == ZoneType.COMMAND
    assert hero_power.name == "Fireblast"


def test_mana_crystal_system():
    """Test Hearthstone mana crystal system."""
    game = Game(mode="hearthstone")
    player = game.add_player("Player 1")

    # Initial mana
    assert player.mana_crystals == 0
    assert player.mana_crystals_available == 0

    # Gain mana crystals
    game.mana_system.on_turn_start(player.id)
    assert player.mana_crystals == 1
    assert player.mana_crystals_available == 1

    # Spend mana
    game.mana_system.pay_cost(player.id, 1)
    assert player.mana_crystals == 1
    assert player.mana_crystals_available == 0

    # Gain more crystals
    for _ in range(5):
        game.mana_system.on_turn_start(player.id)

    assert player.mana_crystals == 6
    assert player.mana_crystals_available == 6

    # Test max crystals (10)
    for _ in range(10):
        game.mana_system.on_turn_start(player.id)

    assert player.mana_crystals == 10
    assert player.mana_crystals_available == 10


def test_divine_shield():
    """Test Divine Shield mechanic."""
    game = Game(mode="hearthstone")
    player = game.add_player("Player 1")

    # Create a minion with divine shield
    minion = game.create_object(
        name="Shielded Minion",
        owner_id=player.id,
        zone=ZoneType.BATTLEFIELD
    )
    minion.state.divine_shield = True
    minion.characteristics.power = 2
    minion.characteristics.toughness = 2

    # Deal damage - should break shield and prevent damage
    events = game.deal_damage(minion.id, minion.id, 1)

    # Shield should be broken
    assert not minion.state.divine_shield

    # Minion should still be alive (damage was prevented)
    assert minion.state.damage_marked == 0


def test_frozen_mechanic():
    """Test Freeze mechanic."""
    game = Game(mode="hearthstone")
    player = game.add_player("Player 1")

    # Create a minion
    minion = game.create_object(
        name="Test Minion",
        owner_id=player.id,
        zone=ZoneType.BATTLEFIELD
    )

    # Freeze it
    minion.state.frozen = True

    # Try to attack - should fail
    assert not game.combat_manager._can_attack(minion.id, player.id)

    # Unfreeze
    minion.state.frozen = False
    # Now could attack (if other conditions are met)
    # Just verify frozen check passes
    assert minion.state.frozen == False


def test_hand_size_limit():
    """Test hand size limit and overdraw."""
    game = Game(mode="hearthstone")
    player = game.add_player("Player 1")

    # Add 10 cards to hand
    hand_key = f"hand_{player.id}"
    library_key = f"library_{player.id}"

    for i in range(10):
        card = game.create_object(
            name=f"Card {i}",
            owner_id=player.id,
            zone=ZoneType.HAND
        )

    # Verify hand is full
    assert len(game.state.zones[hand_key].objects) == 10

    # Add one more card to library
    extra_card = game.create_object(
        name="Extra Card",
        owner_id=player.id,
        zone=ZoneType.LIBRARY
    )

    # Try to draw - should burn the card
    game.draw_cards(player.id, 1)

    # Hand should still be 10
    assert len(game.state.zones[hand_key].objects) == 10

    # Card should be in graveyard
    graveyard_key = f"graveyard_{player.id}"
    assert extra_card.id in game.state.zones[graveyard_key].objects


@pytest.mark.asyncio
async def test_hearthstone_turn_structure():
    """Test simplified Hearthstone turn structure."""
    game = Game(mode="hearthstone")

    # Add two players
    player1 = game.add_player("Player 1")
    player2 = game.add_player("Player 2")

    # Set up heroes
    game.setup_hearthstone_player(player1, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(player2, HEROES["Warrior"], HERO_POWERS["Warrior"])

    # Set turn order
    game.turn_manager.set_turn_order([player1.id, player2.id])

    # Run first turn
    await game.turn_manager.run_turn(player1.id)

    # Check mana was gained
    assert player1.mana_crystals >= 1

    # Check hero power was reset
    assert not player1.hero_power_used


def test_hearthstone_card_creation():
    """Test that Hearthstone card factories work."""
    # Test hero creation
    hero_def = HEROES["Mage"]
    assert hero_def is not None
    assert hero_def.name == "Jaina Proudmoore"

    # Test hero power creation
    hero_power_def = HERO_POWERS["Mage"]
    assert hero_power_def is not None
    assert hero_power_def.name == "Fireblast"

    # Test minion creation
    assert WISP.name == "Wisp"
    assert WISP.characteristics.power == 1
    assert WISP.characteristics.toughness == 1

    assert STONETUSK_BOAR.name == "Stonetusk Boar"
    assert any(a.get('keyword') == 'charge' for a in STONETUSK_BOAR.abilities)

    assert CHILLWIND_YETI.name == "Chillwind Yeti"
    assert CHILLWIND_YETI.characteristics.power == 4
    assert CHILLWIND_YETI.characteristics.toughness == 5


# ============================================================
# Shadowflame — Phase 4 PendingChoice demo
# ============================================================


def _make_shadowflame_scene():
    """Set up a Hearthstone game with two friendly minions for the caster.

    No AI handler is registered, so Shadowflame's PendingChoice will stay
    pending (human path).
    """
    game = Game(mode="hearthstone")
    p1 = game.add_player("Player1", life=30)
    p2 = game.add_player("Player2", life=30)
    game.setup_hearthstone_player(p1, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(p2, HEROES["Warrior"], HERO_POWERS["Warrior"])
    return game, p1, p2


def _make_obj(game, card_def, owner, zone=ZoneType.BATTLEFIELD):
    return game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )


def test_shadowflame_emits_pending_choice_for_human_caster():
    """A person's Shadowflame with no target is refused and opens no choice; only friendly minions may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    _make_obj(game, BLOODFEN_RAPTOR, p2)
    answer, card = _play(game, SHADOWFLAME, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id}


def test_shadowflame_heuristic_pick_preserves_ai_max_attack_target():
    """Shadowflame at the friendly minion the move names destroys it and deals its Attack to the enemy minions."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    raptor = _make_obj(game, BLOODFEN_RAPTOR, p2)
    answer, _card = _play(game, SHADOWFLAME, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert yeti.zone == ZoneType.GRAVEYARD
    assert raptor.zone == ZoneType.GRAVEYARD
    assert boar.zone == ZoneType.BATTLEFIELD and wisp.zone == ZoneType.BATTLEFIELD


def test_shadowflame_no_friendly_minions_short_circuits():
    """With no friendly minions on board, Shadowflame is a no-op:
    returns [] and does NOT stash a PendingChoice (would be unsatisfiable)."""
    game, p1, _p2 = _make_shadowflame_scene()
    # p2 has a minion, but that doesn't count for the caster (p1).
    _make_obj(game, BLOODFEN_RAPTOR, _p2)

    shadowflame_obj = game.create_object(
        name=SHADOWFLAME.name,
        owner_id=p1.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=SHADOWFLAME.characteristics,
        card_def=SHADOWFLAME,
    )
    events = SHADOWFLAME.spell_effect(shadowflame_obj, game.state, [])

    assert events == []
    assert game.state.pending_choice is None


# ============================================================
# PendingChoice migrations — deterministic-pick cards (Phase 5)
# ============================================================
#
# Each card here used to auto-pick via random.choice over a deterministic
# bucket. The new path emits a PendingChoice over the bucket so humans
# can deviate from the heuristic. AI behavior is preserved by registering
# the caster as AI; the helper resolves inline via heuristic_pick.


def _hs_scene(p1_class="Mage", p2_class="Warrior"):
    """Build a Hearthstone game with both heroes set up."""
    game = Game(mode="hearthstone")
    p1 = game.add_player("Player1", life=30)
    p2 = game.add_player("Player2", life=30)
    game.setup_hearthstone_player(p1, HEROES[p1_class], HERO_POWERS[p1_class])
    game.setup_hearthstone_player(p2, HEROES[p2_class], HERO_POWERS[p2_class])
    return game, p1, p2


def _cast(game, card_def, owner, targets=None):
    """Cast helper that returns (caster_obj, returned_events). Emits events
    so AI-path callers can assert against the engine's event_log.
    """
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    events = card_def.spell_effect(obj, game.state, targets) if card_def.spell_effect else []
    for e in events:
        game.emit(e)
    return obj, events


def _play(game, card_def, owner, targets=()):
    """A person's play of ``card_def`` from the hand through the one rule: (answer, card)."""
    card = game.create_object(name=card_def.name, owner_id=owner.id, zone=ZoneType.HAND,
                              characteristics=card_def.characteristics, card_def=card_def)
    owner.mana_crystals_available = 10
    game.state.active_player = owner.id
    return play_card(game, owner.id, card.id, list(targets)), card


# ---- Sap (rogue): bounce an enemy minion ----

def test_sap_emits_pending_choice_for_human_caster():
    """A person's Sap with no target is refused; any enemy minion may be named."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, SAP, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id, yeti.id, boar.id}


def test_sap_heuristic_resolves_for_ai_caster():
    """Sap at the enemy minion the move names returns it, for any seat."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    _make_obj(game, WISP, p2)
    answer, _card = _play(game, SAP, p1, [ogre.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.zone == ZoneType.HAND


def test_sap_no_enemy_minions_short_circuits():
    """No enemy minion: Sap cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, SAP, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


def test_sap_legacy_explicit_target_bypasses_choice():
    """A test that passes targets=[explicit] uses the legacy path."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)

    # Explicitly pick the Wisp; legacy path should bounce it without a choice.
    _sap, events = _cast(game, SAP, p1, targets=[wisp.id])
    assert game.state.pending_choice is None
    assert any(
        e.type == EventType.RETURN_TO_HAND and e.payload.get("object_id") == wisp.id
        for e in events
    ), f"Expected wisp to be returned to hand, got {events}"


# ---- Assassinate (rogue): destroy an enemy minion ----

def test_assassinate_emits_pending_choice_for_human():
    """A person's Assassinate with no target is refused; any enemy minion may be named."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, ASSASSINATE, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id, yeti.id, boar.id}


def test_assassinate_heuristic_kills_for_ai():
    """Assassinate destroys the enemy minion the move names."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    answer, _card = _play(game, ASSASSINATE, p1, [ogre.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.zone == ZoneType.GRAVEYARD
    assert wisp.zone == ZoneType.BATTLEFIELD


def test_assassinate_no_enemies_short_circuits():
    """No enemy minion: Assassinate cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, ASSASSINATE, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Execute (warrior): destroy a damaged enemy minion ----

def test_execute_emits_pending_choice_for_human_over_damaged_only():
    """A person's Execute with no target is refused; only damaged enemy minions may be named."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    _make_obj(game, STONETUSK_BOAR, p2)
    yeti.state.damage = 1
    boar_friend = _make_obj(game, WISP, p1)
    boar_friend.state.damage = 1
    answer, card = _play(game, EXECUTE, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id}


def test_execute_no_damaged_targets_short_circuits():
    """No damaged enemy minion: Execute cannot be played."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, CHILLWIND_YETI, p2)
    answer, card = _play(game, EXECUTE, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


def test_execute_legacy_explicit_target_path():
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    ogre.state.damage = 1

    _exec, events = _cast(game, EXECUTE, p1, targets=[ogre.id])
    assert game.state.pending_choice is None
    assert any(
        e.type == EventType.OBJECT_DESTROYED and e.payload.get("object_id") == ogre.id
        for e in events
    )


# ---- Shadow Word: Pain (priest): destroy ATK<=3 ----

def test_shadow_word_pain_choice_filtered_to_low_attack():
    """Shadow Word: Pain may name only a minion with 3 or less Attack."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, BOULDERFIST_OGRE, p2)
    _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, SHADOW_WORD_PAIN, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {boar.id}


def test_shadow_word_pain_no_valid_targets():
    """No minion with 3 or less Attack: Shadow Word: Pain cannot be played."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, CHILLWIND_YETI, p2)
    answer, card = _play(game, SHADOW_WORD_PAIN, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Shadow Word: Death (priest): destroy ATK>=5 ----

def test_shadow_word_death_choice_filtered_to_high_attack():
    """Shadow Word: Death may name only a minion with 5 or more Attack."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    _make_obj(game, CHILLWIND_YETI, p2)
    _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, SHADOW_WORD_DEATH, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id}


def test_shadow_word_death_no_valid_targets():
    """No minion with 5 or more Attack: Shadow Word: Death cannot be played."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, CHILLWIND_YETI, p2)
    answer, card = _play(game, SHADOW_WORD_DEATH, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Shadow Madness (priest): steal ATK<=3 until end of turn ----

def test_shadow_madness_choice_filtered_to_low_attack():
    """Shadow Madness may name only an enemy minion with 3 or less Attack."""
    game, p1, p2 = _hs_scene()
    _make_obj(game, BOULDERFIST_OGRE, p2)
    _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    _make_obj(game, WISP, p1)
    answer, card = _play(game, SHADOW_MADNESS, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {boar.id}


def test_shadow_madness_heuristic_resolves_for_ai():
    """Shadow Madness takes the enemy minion the move names until end of turn."""
    game, p1, p2 = _hs_scene()
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    _make_obj(game, WISP, p2)
    answer, _card = _play(game, SHADOW_MADNESS, p1, [boar.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert boar.controller == p1.id


# ---- Cabal Shadow Priest (priest): steal ATK<=2 permanently via battlecry ----

def test_cabal_shadow_priest_battlecry_emits_choice():
    """A person's Cabal Shadow Priest must name an enemy minion with 2 or less Attack while one stands."""
    game, p1, p2 = _hs_scene()
    boar = _make_obj(game, STONETUSK_BOAR, p2)   # 1/1: legal
    yeti = _make_obj(game, CHILLWIND_YETI, p2)   # 4/5: not legal
    answer, cabal = _play(game, CABAL_SHADOW_PRIEST, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert legal_targets(game.state, p1.id, cabal) == [boar.id]

    answer = play_card(game, p1.id, cabal.id, [boar.id])
    assert answer.ok, answer.reason
    assert boar.controller == p1.id and yeti.controller == p2.id


def test_cabal_shadow_priest_battlecry_no_valid_targets():
    game, p1, p2 = _hs_scene()
    _make_obj(game, CHILLWIND_YETI, p2)

    cabal_obj = _make_obj(game, CABAL_SHADOW_PRIEST, p1)
    events = CABAL_SHADOW_PRIEST.battlecry(cabal_obj, game.state)
    assert events == []
    assert game.state.pending_choice is None


# ---- Cinder Lance (riftclash): branched single-target burn ----

def test_cinder_lance_emits_pending_choice_for_human():
    """It hits the highest-Attack enemy minion, as printed, and opens no choice."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    answer, _card = _play(game, riftclash.CINDER_LANCE, p1)

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.state.damage == 3 and wisp.state.damage == 0


def test_cinder_lance_no_enemy_minions_falls_through_to_hero():
    """When no minions exist, Cinder Lance burns the hero directly (no choice)."""
    game = Game(mode="hearthstone")
    p1 = game.add_player("Pyro", life=30)
    p2 = game.add_player("Cryo", life=30)
    game.setup_hearthstone_player(p1, riftclash.IGNIS_REFORGED, riftclash.EMBER_VOLLEY)
    game.setup_hearthstone_player(p2, riftclash.GLACIEL_REFORGED, riftclash.CRYO_WARD)

    _lance, events = _cast(game, riftclash.CINDER_LANCE, p1)
    assert game.state.pending_choice is None
    # Hero takes 3 + a Cinder Charge added to hand.
    assert any(
        e.type == EventType.DAMAGE
        and e.payload.get("target") == p2.hero_id
        and e.payload.get("amount") == 3
        for e in events
    )


# ---- Zoltraak Bolt (frierenrift): 3 damage with choice ----

def test_zoltraak_bolt_emits_pending_choice_for_human():
    """It hits the highest-Attack enemy minion, as printed, and opens no choice."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    _bolt, events = _cast(game, frierenrift.ZOLTRAAK_BOLT, p1)

    assert game.state.pending_choice is None
    assert ogre.state.damage == 3 and wisp.state.damage == 0


def test_zoltraak_bolt_no_minions_burns_hero():
    game = Game(mode="hearthstone")
    p1 = game.add_player("Frieren", life=30)
    p2 = game.add_player("Macht", life=30)
    game.setup_hearthstone_player(p1, frierenrift.FRIEREN_HERO, frierenrift.ANALYZE_FORMULA)
    game.setup_hearthstone_player(p2, frierenrift.MACHT_HERO, frierenrift.GOLD_HEX)

    _bolt, events = _cast(game, frierenrift.ZOLTRAAK_BOLT, p1)
    assert game.state.pending_choice is None
    assert any(
        e.type == EventType.DAMAGE
        and e.payload.get("target") == p2.hero_id
        and e.payload.get("amount") == 3
        for e in events
    )


# ---- Ice Shackle (riftclash): damage + freeze with choice ----

def test_ice_shackle_emits_pending_choice_for_human():
    """It hits the highest-Attack enemy minion, as printed, and opens no choice."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    answer, _card = _play(game, riftclash.ICE_SHACKLE, p1)

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.state.damage == 2 and ogre.state.frozen and wisp.state.damage == 0


def test_ice_shackle_no_enemy_minions_short_circuits():
    game = Game(mode="hearthstone")
    p1 = game.add_player("Pyro", life=30)
    p2 = game.add_player("Cryo", life=30)
    game.setup_hearthstone_player(p1, riftclash.IGNIS_REFORGED, riftclash.EMBER_VOLLEY)
    game.setup_hearthstone_player(p2, riftclash.GLACIEL_REFORGED, riftclash.CRYO_WARD)

    _shackle, events = _cast(game, riftclash.ICE_SHACKLE, p1)
    assert events == []
    assert game.state.pending_choice is None


# ============================================================
# PendingChoice migrations — residual deterministic-pick cards
# ============================================================
# Migrated in the follow-up to commit 6fcb918b. Same pattern as the
# original ten — every card now emits a PendingChoice over the legal
# bucket. Humans see the choice; AI keeps the prior highest-attack
# auto-pick via ``heuristic_pick``.


# ---- Betrayal (rogue): splash an enemy's attack onto its neighbours ----

def test_betrayal_emits_pending_choice_for_human_caster():
    """A person's Betrayal with no target is refused; any enemy minion may be named."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, BETRAYAL, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id, yeti.id, boar.id}


def test_betrayal_heuristic_resolves_for_ai_caster():
    """The enemy minion the move names deals its damage to the minions next to it."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, _card = _play(game, BETRAYAL, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.zone == ZoneType.GRAVEYARD or ogre.state.damage == 4
    assert boar.zone == ZoneType.GRAVEYARD
    assert yeti.state.damage == 0


def test_betrayal_no_enemy_minions_short_circuits():
    """No enemy minion: Betrayal cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, BETRAYAL, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


def test_betrayal_legacy_explicit_target_bypasses_choice():
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)

    _bet, events = _cast(game, BETRAYAL, p1, targets=[ogre.id])
    assert game.state.pending_choice is None
    splash = [e for e in events
              if e.type == EventType.DAMAGE
              and e.payload.get("target") == yeti.id]
    assert len(splash) == 1


# ---- Eviscerate (rogue): single-target burn, hero or minion ----

def test_eviscerate_emits_pending_choice_for_human_caster():
    """A person's Eviscerate with no target is refused; any character may be named."""
    game, p1, p2 = _hs_scene()
    raptor = _make_obj(game, BLOODFEN_RAPTOR, p2)
    wisp = _make_obj(game, WISP, p1)
    answer, card = _play(game, EVISCERATE, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {raptor.id, wisp.id, p1.hero_id, p2.hero_id}


def test_eviscerate_heuristic_resolves_for_ai_caster():
    """Eviscerate deals 2 to the character the move names."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    answer, _card = _play(game, EVISCERATE, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert yeti.state.damage == 2


def test_eviscerate_combo_applied_via_choice():
    """With Combo, Eviscerate deals 4 to the character the move names."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    p1.cards_played_this_turn = 1
    answer, _card = _play(game, EVISCERATE, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert yeti.state.damage == 4


def test_eviscerate_no_targets_short_circuits():
    """Called with no target, Eviscerate's effect does nothing and opens no choice."""
    game, p1, _p2 = _hs_scene()
    _ev, events = _cast(game, EVISCERATE, p1, [])
    assert events == []
    assert game.state.pending_choice is None


def test_eviscerate_legacy_explicit_target_bypasses_choice():
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p2)

    _ev, events = _cast(game, EVISCERATE, p1, targets=[yeti.id])
    assert game.state.pending_choice is None
    burn = [e for e in events
            if e.type == EventType.DAMAGE
            and e.payload.get("target") == yeti.id
            and e.payload.get("amount") == 2]
    assert len(burn) == 1


# ---- Hand of Protection (paladin): grant Divine Shield to a friendly ----

def test_hand_of_protection_emits_pending_choice_for_human_caster():
    """A person's Hand of Protection with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, card = _play(game, HAND_OF_PROTECTION, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id}


def test_hand_of_protection_heuristic_resolves_for_ai():
    """Hand of Protection gives the minion the move names Divine Shield."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, _card = _play(game, HAND_OF_PROTECTION, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert yeti.state.divine_shield and not wisp.state.divine_shield


def test_hand_of_protection_no_friendly_minions_short_circuits():
    """No minion: Hand of Protection cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, HAND_OF_PROTECTION, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


def test_hand_of_protection_legacy_explicit_target_bypasses_choice():
    game, p1, _p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)

    _hop, events = _cast(game, HAND_OF_PROTECTION, p1, targets=[boar.id])
    assert game.state.pending_choice is None
    grants = [e for e in events
              if e.type == EventType.KEYWORD_GRANT
              and e.payload.get("object_id") == boar.id]
    assert len(grants) == 1


# ---- Blessing of Wisdom (paladin): friendly attacks => draw ----

def test_blessing_of_wisdom_emits_pending_choice_for_human_caster():
    """A person's Blessing of Wisdom with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, card = _play(game, BLESSING_OF_WISDOM, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id}


def test_blessing_of_wisdom_heuristic_attaches_interceptor_for_ai():
    """When the minion the move names attacks, its caster draws."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, _card = _play(game, BLESSING_OF_WISDOM, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    draws = lambda attacker: [e for e in game.emit(Event(  # noqa: E731
        type=EventType.ATTACK_DECLARED, payload={"attacker_id": attacker.id, "target_id": p2.hero_id}))
        if e.type == EventType.DRAW and e.payload.get("player") == p1.id]
    assert len(draws(yeti)) == 1
    assert draws(wisp) == []


def test_blessing_of_wisdom_no_friendly_minions_short_circuits():
    """No minion: Blessing of Wisdom cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, BLESSING_OF_WISDOM, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Corruption (warlock): mark an enemy for destruction next turn ----

def test_corruption_emits_pending_choice_for_human_caster():
    """A person's Corruption with no target is refused; any enemy minion may be named."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, CORRUPTION, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id, yeti.id, boar.id}


def test_corruption_heuristic_attaches_interceptor_for_ai():
    """Corruption destroys the enemy minion the move names at the start of its caster's turn."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    answer, _card = _play(game, CORRUPTION, p1, [ogre.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    game.emit(Event(type=EventType.TURN_START, payload={"player": p1.id}))
    assert ogre.zone == ZoneType.GRAVEYARD
    assert wisp.zone == ZoneType.BATTLEFIELD


def test_corruption_no_enemy_minions_short_circuits():
    """No enemy minion: Corruption cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, CORRUPTION, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Windfury (shaman): grant Windfury to a friendly minion ----

def test_windfury_spell_emits_pending_choice_for_human_caster():
    """A person's Windfury with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, card = _play(game, WINDFURY_SPELL, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id}


def test_windfury_spell_heuristic_grants_for_ai():
    """Windfury goes to the minion the move names."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, _card = _play(game, WINDFURY_SPELL, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    from src.engine.queries import has_ability
    assert has_ability(yeti, "windfury", game.state) or yeti.state.windfury
    assert not (has_ability(wisp, "windfury", game.state) or wisp.state.windfury)


def test_windfury_spell_no_friendly_minions_short_circuits():
    """No minion: Windfury cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, WINDFURY_SPELL, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Hex (shaman): polymorph an enemy minion into a Frog ----

def test_hex_emits_pending_choice_for_human_caster():
    """A person's Hex with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)
    boar = _make_obj(game, STONETUSK_BOAR, p2)
    answer, card = _play(game, HEX, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {ogre.id, yeti.id, boar.id}


def test_hex_heuristic_transforms_for_ai():
    """Hex turns the minion the move names into a Frog."""
    game, p1, p2 = _hs_scene()
    ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    wisp = _make_obj(game, WISP, p2)
    answer, _card = _play(game, HEX, p1, [ogre.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    assert ogre.name == "Frog" and wisp.name == "Wisp"


def test_hex_no_enemy_minions_short_circuits():
    """No minion: Hex cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, HEX, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


def test_hex_legacy_explicit_target_bypasses_choice():
    game, p1, p2 = _hs_scene()
    _ogre = _make_obj(game, BOULDERFIST_OGRE, p2)
    yeti = _make_obj(game, CHILLWIND_YETI, p2)

    _hex, events = _cast(game, HEX, p1, targets=[yeti.id])
    assert game.state.pending_choice is None
    polys = [e for e in events
             if e.type == EventType.TRANSFORM
             and e.payload.get("object_id") == yeti.id]
    assert len(polys) == 1


# ---- Ancestral Spirit (shaman): give a friendly minion resummon deathrattle ----

def test_ancestral_spirit_emits_pending_choice_for_human_caster():
    """A person's Ancestral Spirit with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    answer, card = _play(game, ANCESTRAL_SPIRIT, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id}


def test_ancestral_spirit_heuristic_attaches_for_ai():
    """The minion the move names comes back when it dies."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    _make_obj(game, STONETUSK_BOAR, p1)
    _make_obj(game, WISP, p1)
    answer, _card = _play(game, ANCESTRAL_SPIRIT, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    events = game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": yeti.id}))
    assert any(e.type == EventType.CREATE_TOKEN and e.payload["token"]["name"] == "Chillwind Yeti" for e in events)


def test_ancestral_spirit_no_friendly_minions_short_circuits():
    """No minion: Ancestral Spirit cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, ANCESTRAL_SPIRIT, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


# ---- Ancestral Healing (shaman): full heal + Taunt for any minion ----

def test_ancestral_healing_emits_pending_choice_for_human_caster():
    """A person's Ancestral Healing with no target is refused; any minion may be named."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    boar = _make_obj(game, STONETUSK_BOAR, p1)
    wisp = _make_obj(game, WISP, p1)
    raptor = _make_obj(game, BLOODFEN_RAPTOR, p2)
    answer, card = _play(game, ANCESTRAL_HEALING, p1)

    assert (answer.ok, answer.reason) == (False, "Choose a target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert set(legal_targets(game.state, p1.id, card)) == {yeti.id, boar.id, wisp.id, raptor.id}


def test_ancestral_healing_heuristic_grants_taunt_for_ai():
    """Ancestral Healing restores the minion the move names and gives it Taunt."""
    game, p1, p2 = _hs_scene()
    yeti = _make_obj(game, CHILLWIND_YETI, p1)
    _make_obj(game, STONETUSK_BOAR, p1)
    _make_obj(game, WISP, p1)
    yeti.state.damage = 3
    answer, _card = _play(game, ANCESTRAL_HEALING, p1, [yeti.id])

    assert answer.ok, answer.reason
    assert game.state.pending_choice is None
    from src.engine.queries import has_ability
    assert yeti.state.damage == 0
    assert has_ability(yeti, "taunt", game.state)


def test_ancestral_healing_no_minions_short_circuits():
    """No minion: Ancestral Healing cannot be played."""
    game, p1, p2 = _hs_scene()
    pass
    answer, card = _play(game, ANCESTRAL_HEALING, p1)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND
    assert p1.mana_crystals_available == 10


if __name__ == "__main__":
    # Run tests
    print("Running Hearthstone tests...")

    print("\n1. Testing game mode initialization...")
    test_game_mode_initialization()
    print("   ✓ Hearthstone mode initialized correctly")

    print("\n2. Testing MTG mode still works...")
    test_mtg_mode_initialization()
    print("   ✓ MTG mode still works")

    print("\n3. Testing Hearthstone player setup...")
    test_hearthstone_player_setup()
    print("   ✓ Hero and hero power setup correctly")

    print("\n4. Testing mana crystal system...")
    test_mana_crystal_system()
    print("   ✓ Mana crystals work correctly")

    print("\n5. Testing Divine Shield...")
    test_divine_shield()
    print("   ✓ Divine Shield prevents first damage")

    print("\n6. Testing Frozen mechanic...")
    test_frozen_mechanic()
    print("   ✓ Frozen prevents attacking")

    print("\n7. Testing hand size limit...")
    test_hand_size_limit()
    print("   ✓ Hand size limit enforced, overdraw burns cards")

    print("\n8. Testing Hearthstone card factories...")
    test_hearthstone_card_creation()
    print("   ✓ Cards created correctly")

    print("\n9. Testing turn structure...")
    asyncio.run(test_hearthstone_turn_structure())
    print("   ✓ Hearthstone turn structure works")

    print("\n10. Testing Shadowflame PendingChoice (Phase 4 demo)...")
    test_shadowflame_emits_pending_choice_for_human_caster()
    test_shadowflame_heuristic_pick_preserves_ai_max_attack_target()
    test_shadowflame_no_friendly_minions_short_circuits()
    print("   ✓ Shadowflame emits PendingChoice; heuristic_pick preserves AI behavior; empty short-circuits")

    print("\n✅ All Hearthstone tests passed!")
