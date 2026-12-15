"""Breaks a Hearthstone player met, each fixed at its cause.

Regression tests (each failed at ce560a848): a minion that cannot attack was
offered an attack that spent it; a second copy of a Secret, or a sixth Secret,
could be played; a silenced aura minion kept changing costs; a minion returned
by RETURN_TO_HAND kept its cost aura; Ignis Ascendant lost its Spell Damage
and its Spark after a return and a replay; Freezing Trap's "It costs (2) more"
was undone on the way into the hand; Execute and the other cards that opened a
dialog did nothing for a person, and a spell with no legal target was offered
and paid for.
"""

from __future__ import annotations

import asyncio

import pytest

from src.cards.hearthstone import classic, hunter, mage, paladin, riftclash, rogue, stormrift, warrior
from src.engine.hearthstone_cost import effective_cost
from src.engine.hearthstone_legal_actions import apply_hearthstone_action, legal_hearthstone_actions
from src.engine.hearthstone_play import attack, play_card
from src.engine.types import CardType, Event, EventType, ZoneType

from src.server.models import PlayerActionRequest
from tests.server.test_mode_loop import put_on_battlefield
from tests.test_hearthstone_human_path import _hand, _in_hand, _run
from tests.test_hearthstone_play import _activate, _game, _make, _set_mana, _zone


def _secrets_in_play(game, pid):
    state = game.state
    return [o for o in state.zones["battlefield"].objects
            if state.objects[o].controller == pid and CardType.SECRET in state.objects[o].characteristics.types]


def _listed_plays(game, pid, card):
    return [a for a in legal_hearthstone_actions(game, pid)
            if a["type"] == "HS_PLAY_CARD" and a["payload"]["card_id"] == card.id]


def _listed_attacks(game, pid, attacker):
    return [a for a in legal_hearthstone_actions(game, pid)
            if a["type"] == "HS_ATTACK" and a["payload"]["attacker_id"] == attacker.id]


# --- A minion that cannot attack ------------------------------------------------------

def _ancient_watcher(game, pid):
    return _make(game, classic.ANCIENT_WATCHER, pid, ZoneType.BATTLEFIELD)


def _void_matrix_buffed(game, pid):
    matrix = _make(game, riftclash.VOID_MATRIX, pid, ZoneType.BATTLEFIELD)
    game.pipeline.emit(Event(type=EventType.PT_MODIFICATION, payload={
        "object_id": matrix.id, "power_mod": 4, "toughness_mod": 4, "duration": "permanent"}, source=matrix.id))
    return matrix


@pytest.mark.parametrize("make", [_ancient_watcher, _void_matrix_buffed], ids=["ancient_watcher", "void_matrix"])
def test_a_minion_that_cannot_attack_is_not_offered_and_is_refused(make):
    game, a, b = _game()
    minion = make(game, a.id)
    minion.state.summoning_sickness = False

    assert _listed_attacks(game, a.id, minion) == []
    answer = attack(game, a.id, minion.id, b.hero_id)

    assert (answer.ok, answer.reason) == (False, "It cannot attack")
    assert minion.state.attacks_this_turn == 0
    assert b.life == 30


def test_a_silenced_ancient_watcher_may_attack():
    game, a, b = _game()
    watcher = _ancient_watcher(game, a.id)
    watcher.state.summoning_sickness = False
    game.pipeline.emit(Event(type=EventType.SILENCE_TARGET, payload={"target": watcher.id}, source=b.hero_id))

    assert len(_listed_attacks(game, a.id, watcher)) == 1
    assert attack(game, a.id, watcher.id, b.hero_id).ok
    assert b.life == 26


# --- Secrets ----------------------------------------------------------------------------

def test_a_second_copy_of_a_secret_and_a_sixth_secret_are_refused():
    game, a, b = _game(("Hunter", "Warrior"))
    _set_mana(a, 30)
    first = _make(game, hunter.EXPLOSIVE_TRAP, a.id, ZoneType.HAND)
    second = _make(game, hunter.EXPLOSIVE_TRAP, a.id, ZoneType.HAND)
    assert play_card(game, a.id, first.id).ok

    assert _listed_plays(game, a.id, second) == []
    answer = play_card(game, a.id, second.id)
    assert (answer.ok, answer.reason) == (False, "That Secret is already in play")
    assert second.id in _zone(game, "hand", a.id)
    assert a.mana_crystals_available == 28

    for card_def in (hunter.FREEZING_TRAP, hunter.SNIPE, hunter.SNAKE_TRAP, hunter.MISDIRECTION):
        assert play_card(game, a.id, _make(game, card_def, a.id, ZoneType.HAND).id).ok
    assert len(_secrets_in_play(game, a.id)) == 5
    sixth = _make(game, paladin.NOBLE_SACRIFICE, a.id, ZoneType.HAND)
    mana = a.mana_crystals_available

    assert _listed_plays(game, a.id, sixth) == []
    answer = play_card(game, a.id, sixth.id)
    assert (answer.ok, answer.reason) == (False, "You already have 5 Secrets")
    assert sixth.id in _zone(game, "hand", a.id)
    assert a.mana_crystals_available == mana
    assert len(_secrets_in_play(game, a.id)) == 5


# --- Silence ends an aura's cost change -----------------------------------------------

def _silence(game, target, source):
    game.pipeline.emit(Event(type=EventType.SILENCE_TARGET, payload={"target": target.id}, source=source))


def test_a_silenced_aura_minion_changes_no_cost():
    game, a, b = _game()
    apprentice = _make(game, mage.SORCERERS_APPRENTICE, a.id, ZoneType.BATTLEFIELD)
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    assert effective_cost(fireball, a.id, game.state) == 3

    _silence(game, apprentice, b.hero_id)
    assert effective_cost(fireball, a.id, game.state) == 4

    game.pipeline.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": apprentice.id}, source=b.hero_id))
    assert effective_cost(fireball, a.id, game.state) == 4


def test_kirin_tor_mages_discount_outlives_a_silence_of_the_mage():
    game, a, b = _game()
    _set_mana(a, 10)
    kirin_tor = _make(game, mage.KIRIN_TOR_MAGE, a.id, ZoneType.HAND)
    counterspell = _make(game, mage.COUNTERSPELL, a.id, ZoneType.HAND)
    assert play_card(game, a.id, kirin_tor.id).ok
    assert effective_cost(counterspell, a.id, game.state) == 0

    _silence(game, kirin_tor, b.hero_id)
    assert effective_cost(counterspell, a.id, game.state) == 0


# --- A return to the hand runs the leave watchers ---------------------------------------

def _return(game, minion, kind, source):
    game.pipeline.emit(Event(type=kind, payload={"object_id": minion.id}, source=source))


def _fill_hand(game, pid, count):
    for _ in range(count):
        _make(game, classic.WISP, pid, ZoneType.HAND)


def test_a_minion_returned_by_return_to_hand_ends_its_cost_aura():
    game, a, b = _game()
    wraith = _make(game, classic.MANA_WRAITH, a.id, ZoneType.BATTLEFIELD)
    _fill_hand(game, a.id, 5)
    assert (len(a.cost_modifiers), len(b.cost_modifiers)) == (1, 1)

    _return(game, wraith, EventType.RETURN_TO_HAND, b.hero_id)

    assert wraith.zone == ZoneType.HAND
    assert (a.cost_modifiers, b.cost_modifiers) == ([], [])


def test_sap_on_an_enemy_mana_wraith_ends_its_cost_aura():
    game, a, b = _game(("Rogue", "Mage"))
    wraith = _make(game, classic.MANA_WRAITH, b.id, ZoneType.BATTLEFIELD)
    sap = _make(game, rogue.SAP, a.id, ZoneType.HAND)
    _set_mana(a, 2)

    assert play_card(game, a.id, sap.id, [wraith.id]).ok

    assert wraith.zone == ZoneType.HAND
    assert (a.cost_modifiers, b.cost_modifiers) == ([], [])


@pytest.mark.parametrize("kind", [EventType.BOUNCE, EventType.RETURN_TO_HAND], ids=["bounce", "return_to_hand"])
def test_ignis_ascendant_returned_and_replayed_keeps_its_spell_damage_and_spark(kind):
    game, a, b = _game()
    game.setup_hearthstone_player(a, stormrift.STORMRIFT_HEROES["Pyromancer"], stormrift.STORMRIFT_HERO_POWERS["Pyromancer"])
    ignis = _make(game, stormrift.IGNIS_ASCENDANT, a.id, ZoneType.HAND)
    _set_mana(a, 6)
    assert play_card(game, a.id, ignis.id).ok
    _return(game, ignis, kind, b.hero_id)
    assert ignis.zone == ZoneType.HAND
    _set_mana(a, 6)
    assert play_card(game, a.id, ignis.id).ok

    ogre = _make(game, classic.BOULDERFIST_OGRE, b.id, ZoneType.BATTLEFIELD)
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    _set_mana(a, 4)
    assert play_card(game, a.id, fireball.id, [ogre.id]).ok

    assert ogre.state.damage == 7
    sparks = [o for o in game.state.zones["battlefield"].objects
              if game.state.objects[o].controller == a.id and game.state.objects[o].name == "Ascendant Spark"]
    assert len(sparks) == 1


# --- Freezing Trap ------------------------------------------------------------------------

def test_freezing_trap_returns_the_attacker_costing_2_more():
    game, a, b = _game(("Hunter", "Rogue"))
    trap = _make(game, hunter.FREEZING_TRAP, a.id, ZoneType.HAND)
    _set_mana(a, 2)
    assert play_card(game, a.id, trap.id).ok

    _activate(game, b.id)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    yeti.state.summoning_sickness = False
    assert attack(game, b.id, yeti.id, a.hero_id).ok

    assert yeti.zone == ZoneType.HAND
    assert effective_cost(yeti, b.id, game.state) == 6
    _set_mana(b, 6)
    assert play_card(game, b.id, yeti.id).ok

    _activate(game, a.id)
    sap = _make(game, rogue.SAP, a.id, ZoneType.HAND)
    _set_mana(a, 2)
    assert play_card(game, a.id, sap.id, [yeti.id]).ok

    assert yeti.zone == ZoneType.HAND
    assert effective_cost(yeti, b.id, game.state) == 4


# --- Execute: a person names its target; no legal target, no play ----------------------

def test_a_human_execute_names_its_target_or_is_refused():
    async def test(session, human, bot):
        yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
        yeti.state.damage = 1
        execute = _in_hand(session, human, warrior.EXECUTE)
        player = session.game.state.players[human]
        player.mana_crystals_available = 1
        hand = _hand(session, human)

        answer = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=execute.id))
        assert answer == (False, "Choose a target")
        assert player.mana_crystals_available == 1
        assert _hand(session, human) == hand
        assert session.game.state.pending_choice is None

        ok, message = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=execute.id, targets=[[yeti.id]]))
        assert ok, message
        assert yeti.zone == ZoneType.GRAVEYARD
        assert session.game.state.pending_choice is None

    _run(test)


def test_a_spell_with_no_legal_target_is_not_offered_and_costs_nothing():
    game, a, b = _game(("Warrior", "Mage"))
    _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    execute = _make(game, warrior.EXECUTE, a.id, ZoneType.HAND)
    _set_mana(a, 1)
    hand = list(_zone(game, "hand", a.id))

    assert _listed_plays(game, a.id, execute) == []
    answer = play_card(game, a.id, execute.id)

    assert (answer.ok, answer.reason) == (False, "No legal target")
    assert a.mana_crystals_available == 1
    assert _zone(game, "hand", a.id) == hand


def _two_damaged_enemies():
    game, a, b = _game(("Warrior", "Mage"))
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    ogre = _make(game, classic.BOULDERFIST_OGRE, b.id, ZoneType.BATTLEFIELD)
    yeti.state.damage = ogre.state.damage = 1
    execute = _make(game, warrior.EXECUTE, a.id, ZoneType.HAND)
    _set_mana(a, 1)
    return game, a, {"yeti": yeti, "ogre": ogre}, execute


def test_the_legal_list_offers_execute_at_each_damaged_enemy_minion_for_any_seat():
    game, a, minions, execute = _two_damaged_enemies()
    assert not game.turn_manager.ai_players
    listed = _listed_plays(game, a.id, execute)
    named = {name for name, minion in minions.items() for action in listed
             if action["payload"]["targets"] == [minion.id]}
    assert len(listed) == 2 and named == {"yeti", "ogre"}

    for name in ("yeti", "ogre"):
        game, a, minions, execute = _two_damaged_enemies()
        (action,) = [x for x in _listed_plays(game, a.id, execute)
                     if x["payload"]["targets"] == [minions[name].id]]
        ok, reason, _ = asyncio.run(apply_hearthstone_action(game, a.id, action))
        assert ok, reason
        assert minions[name].zone == ZoneType.GRAVEYARD
        other = minions["ogre" if name == "yeti" else "yeti"]
        assert other.zone == ZoneType.BATTLEFIELD
        assert game.state.pending_choice is None
