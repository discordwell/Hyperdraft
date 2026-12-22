"""Three served cards take the target their text names, an untargetable minion
stays untargetable, and a silenced minion comes back as printed.

Regression tests (each failed at 8ea9e5a81 on behaviour): Swipe put its 4
damage on a random enemy minion and refused a named target; Shield Slam hit a
random enemy minion and refused a named one; Void Sprite's text said "Freeze
one" while it froze one at random; Fireball and Fireblast could target a Faerie
Dragon; a silenced Loot Hoarder resurrected, or returned to the hand and
replayed, stayed blank and drew nothing on its death; a silenced Fire Elemental
replayed dealt nothing.

Guards (they pass at the base too): a silenced minion stays blank while it is
on the battlefield; a Polymorphed minion stays a Sheep; a Battlecry may target
a Faerie Dragon; a minion taken mid-turn cannot attack for its old controller.
"""

from __future__ import annotations

import pytest

from src.ai.core.fork import fork
from src.cards.hearthstone import classic, druid, mage, shaman, stormrift, warrior
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from src.engine.hearthstone_play import attack, play_card
from src.engine.hearthstone_targets import legal_targets
from src.engine.types import Event, EventType, ZoneType

from tests.test_hearthstone_play import _game, _make, _set_mana, _zone


def _board(game, owner_id, *card_defs):
    out = []
    for card_def in card_defs:
        obj = _make(game, card_def, owner_id, ZoneType.BATTLEFIELD)
        obj.state.summoning_sickness = False
        out.append(obj)
    return out


def _listed_targets(game, player_id, card):
    return sorted(tuple(x["payload"]["targets"]) for x in legal_hearthstone_actions(game, player_id)
                  if x["type"] == "HS_PLAY_CARD" and x["payload"]["card_id"] == card.id)


def _seeded(classes, seed):
    game, a, b = _game(classes)
    game.state.rng_seed = seed
    game.state._rng = None
    _set_mana(a, 10)
    return game, a, b


# --- R1. Swipe ---------------------------------------------------------------------------

@pytest.mark.parametrize("named", ["minion", "hero"])
def test_swipe_puts_its_4_damage_on_the_enemy_the_move_names(named):
    for seed in range(10):
        game, a, b = _seeded(("Druid", "Warrior"), seed)
        yeti, ogre = _board(game, b.id, classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE)
        swipe = _make(game, druid.SWIPE, a.id, ZoneType.HAND)

        assert _listed_targets(game, a.id, swipe) == sorted([(yeti.id,), (ogre.id,), (b.hero_id,)])
        refused = play_card(game, a.id, swipe.id)
        assert (refused.ok, refused.reason) == (False, "Choose a target")
        assert a.mana_crystals_available == 10 and swipe.id in _zone(game, "hand", a.id)

        target = ogre.id if named == "minion" else b.hero_id
        answer = play_card(game, a.id, swipe.id, [target])

        assert answer.ok, (seed, answer.reason)
        if named == "minion":
            assert (ogre.state.damage, yeti.state.damage, b.life) == (4, 1, 29), seed
        else:
            assert (ogre.state.damage, yeti.state.damage, b.life) == (1, 1, 26), seed


# --- R2. Shield Slam ---------------------------------------------------------------------

def test_shield_slam_hits_the_minion_the_move_names():
    assert warrior.SHIELD_SLAM.text == "Deal 1 damage to a minion for each Armor you have."
    for seed in range(10):
        game, a, b = _seeded(("Warrior", "Mage"), seed)
        a.armor = 5
        yeti, ogre = _board(game, b.id, classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE)
        own, = _board(game, a.id, classic.BOULDERFIST_OGRE)
        slam = _make(game, warrior.SHIELD_SLAM, a.id, ZoneType.HAND)

        assert _listed_targets(game, a.id, slam) == sorted([(yeti.id,), (ogre.id,), (own.id,)])
        answer = play_card(game, a.id, slam.id, [ogre.id])

        assert answer.ok, (seed, answer.reason)
        assert (ogre.state.damage, yeti.state.damage, own.state.damage, b.life) == (5, 0, 0, 30), seed

    game, a, b = _seeded(("Warrior", "Mage"), 0)
    a.armor = 5
    own, = _board(game, a.id, classic.BOULDERFIST_OGRE)
    slam = _make(game, warrior.SHIELD_SLAM, a.id, ZoneType.HAND)
    assert play_card(game, a.id, slam.id, [own.id]).ok
    assert own.state.damage == 5

    # With no Armor it is still cast and deals nothing.
    game, a, b = _seeded(("Warrior", "Mage"), 0)
    ogre, = _board(game, b.id, classic.BOULDERFIST_OGRE)
    slam = _make(game, warrior.SHIELD_SLAM, a.id, ZoneType.HAND)
    answer = play_card(game, a.id, slam.id, [ogre.id])
    assert answer.ok and ogre.state.damage == 0 and slam.id not in _zone(game, "hand", a.id)


# --- R3. Void Sprite ---------------------------------------------------------------------

def test_void_sprite_does_what_its_text_says():
    assert stormrift.VOID_SPRITE.text == "Taunt. Deathrattle: Gain 1 Armor. Freeze a random damaged enemy minion."
    for seed in range(10):
        game, a, b = _seeded(("Warrior", "Mage"), seed)
        sprite, = _board(game, a.id, stormrift.VOID_SPRITE)
        hurt, whole = _board(game, b.id, classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE)
        hurt.state.damage = 1

        game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": sprite.id}))

        assert (hurt.state.frozen, whole.state.frozen, a.armor) == (True, False, 1), seed

    game, a, b = _seeded(("Warrior", "Mage"), 0)
    sprite, = _board(game, a.id, stormrift.VOID_SPRITE)
    yeti, ogre = _board(game, b.id, classic.CHILLWIND_YETI, classic.BOULDERFIST_OGRE)
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": sprite.id}))
    assert (yeti.state.frozen, ogre.state.frozen, a.armor) == (False, False, 1)


# --- R4. Can't be targeted by spells or Hero Powers --------------------------------------

@pytest.mark.parametrize("card_def", [classic.FAERIE_DRAGON, classic.LAUGHING_SISTER], ids=lambda c: c.name)
def test_a_minion_that_cannot_be_targeted_is_not_a_spell_or_hero_power_target(card_def):
    game, a, b = _seeded(("Mage", "Warrior"), 0)
    dragon, = _board(game, b.id, card_def)
    yeti, = _board(game, b.id, classic.CHILLWIND_YETI)
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    fireblast = game.state.objects[a.hero_power_id]

    assert dragon.id not in legal_targets(game.state, a.id, fireball)
    assert dragon.id not in legal_targets(game.state, a.id, fireblast)
    assert yeti.id in legal_targets(game.state, a.id, fireball)
    listed = legal_hearthstone_actions(game, a.id)
    assert not any(dragon.id in x["payload"].get("targets", []) for x in listed if x["type"] == "HS_PLAY_CARD")
    assert not any(x["payload"].get("target_id") == dragon.id for x in listed if x["type"] == "HS_HERO_POWER")

    answer = play_card(game, a.id, fireball.id, [dragon.id])

    assert (answer.ok, answer.reason) == (False, "Not a legal target")
    assert dragon.zone == ZoneType.BATTLEFIELD and dragon.state.damage == 0
    assert a.mana_crystals_available == 10 and fireball.id in _zone(game, "hand", a.id)


def test_a_battlecry_may_target_a_faerie_dragon():
    game, a, b = _seeded(("Shaman", "Warrior"), 0)
    dragon, = _board(game, b.id, classic.FAERIE_DRAGON)
    elemental = _make(game, shaman.FIRE_ELEMENTAL, a.id, ZoneType.HAND)

    assert dragon.id in legal_targets(game.state, a.id, elemental)
    assert play_card(game, a.id, elemental.id, [dragon.id]).ok
    assert dragon.zone == ZoneType.GRAVEYARD


def test_a_silenced_faerie_dragon_may_be_targeted():
    game, a, b = _seeded(("Mage", "Warrior"), 0)
    dragon, = _board(game, b.id, classic.FAERIE_DRAGON)
    game.emit(Event(type=EventType.SILENCE_TARGET, payload={"target": dragon.id}))
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)

    assert dragon.id in legal_targets(game.state, a.id, fireball)
    assert play_card(game, a.id, fireball.id, [dragon.id]).ok
    assert dragon.zone == ZoneType.GRAVEYARD


# --- R5, R6 and the traps. A silenced minion that leaves the battlefield --------------------

def _hoarder_game():
    game, a, b = _seeded(("Mage", "Warrior"), 0)
    for _ in range(5):
        game.add_card_to_library(a.id, classic.WISP)
    hoarder, = _board(game, a.id, classic.LOOT_HOARDER)
    return game, a, b, hoarder


def _silence(game, minion):
    game.emit(Event(type=EventType.SILENCE_TARGET, payload={"target": minion.id}))


def _destroy(game, minion):
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": minion.id}))
    assert minion.zone == ZoneType.GRAVEYARD


def _resurrect(game, minion, player_id):
    game.emit(Event(type=EventType.RETURN_FROM_GRAVEYARD, payload={
        "object_id": minion.id, "player": player_id, "destination": "battlefield"}))
    assert minion.zone == ZoneType.BATTLEFIELD


def _death_draws(game, minion, player_id):
    before = len(_zone(game, "hand", player_id))
    _destroy(game, minion)
    return len(_zone(game, "hand", player_id)) - before


def test_a_silenced_minion_on_the_battlefield_stays_blank():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)

    assert hoarder.card_def.text == ""
    assert hoarder.card_def.deathrattle is None and hoarder.card_def.setup_interceptors is None
    assert _death_draws(game, hoarder, a.id) == 0


def test_a_silenced_minion_resurrected_has_its_printed_card():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)
    _destroy(game, hoarder)

    _resurrect(game, hoarder, a.id)

    assert hoarder.card_def is classic.LOOT_HOARDER
    assert hoarder.card_def.text == classic.LOOT_HOARDER.text
    assert hoarder.interceptor_ids
    assert _death_draws(game, hoarder, a.id) == 1


def test_a_silenced_minion_returned_to_the_hand_and_replayed_has_its_printed_card():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)
    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": hoarder.id}))

    assert hoarder.zone == ZoneType.HAND
    assert hoarder.card_def.text == classic.LOOT_HOARDER.text
    assert play_card(game, a.id, hoarder.id, (), None, 0).ok
    assert hoarder.interceptor_ids
    assert _death_draws(game, hoarder, a.id) == 1

    # A Battlecry minion, silenced, returned and replayed at a target, deals its 3.
    game, a, b = _seeded(("Shaman", "Warrior"), 0)
    elemental, = _board(game, a.id, shaman.FIRE_ELEMENTAL)
    yeti, = _board(game, b.id, classic.CHILLWIND_YETI)
    _silence(game, elemental)
    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": elemental.id}))

    assert play_card(game, a.id, elemental.id, [yeti.id]).ok
    assert yeti.state.damage == 3


def test_a_minion_silenced_twice_comes_back_as_printed():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)
    _silence(game, hoarder)
    assert hoarder.card_def.text == ""
    _destroy(game, hoarder)

    _resurrect(game, hoarder, a.id)

    assert hoarder.card_def is classic.LOOT_HOARDER
    assert _death_draws(game, hoarder, a.id) == 1


def test_a_silenced_then_polymorphed_minion_stays_a_sheep():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)
    polymorph = _make(game, classic.POLYMORPH, a.id, ZoneType.HAND)
    assert play_card(game, a.id, polymorph.id, [hoarder.id]).ok
    assert hoarder.name == "Sheep"

    assert _death_draws(game, hoarder, a.id) == 0
    _resurrect(game, hoarder, a.id)

    assert (hoarder.name, hoarder.characteristics.power, hoarder.characteristics.toughness) == ("Sheep", 1, 1)
    assert _death_draws(game, hoarder, a.id) == 0


def test_a_fork_restores_its_own_silenced_minion_only():
    game, a, b, hoarder = _hoarder_game()
    _silence(game, hoarder)

    copy = fork(game)
    twin = copy.state.objects[hoarder.id]
    copy.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": twin.id}))
    copy.emit(Event(type=EventType.RETURN_FROM_GRAVEYARD, payload={
        "object_id": twin.id, "player": a.id, "destination": "battlefield"}))

    assert twin.zone == ZoneType.BATTLEFIELD and twin.card_def.text == classic.LOOT_HOARDER.text
    assert hoarder.zone == ZoneType.BATTLEFIELD and hoarder.card_def.text == ""
    assert _death_draws(game, hoarder, a.id) == 0


# --- G-steal. A minion taken mid-turn --------------------------------------------------------

def test_a_minion_taken_mid_turn_cannot_attack_for_its_old_controller():
    game, a, b = _seeded(("Mage", "Priest"), 0)
    wyrm, = _board(game, a.id, mage.MANA_WYRM)
    game.emit(Event(type=EventType.CONTROL_CHANGE, payload={
        "object_id": wyrm.id, "new_controller": b.id, "duration": "permanent"}, source=wyrm.id))
    assert wyrm.controller == b.id

    by_old = attack(game, a.id, wyrm.id, b.hero_id)
    by_new = attack(game, b.id, wyrm.id, a.hero_id)

    assert (by_old.ok, by_old.reason) == (False, "That attacker is not yours")
    assert (by_new.ok, by_new.reason) == (False, "Not your turn")
    assert (a.life, b.life, wyrm.state.attacks_this_turn) == (30, 30, 0)
