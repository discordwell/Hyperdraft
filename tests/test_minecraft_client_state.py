"""The numbers a Minecraft player loses to reach the client.

A player lost to oil counters with the bot at 8 HP and nothing on screen to
say why: the server never sent the counters. A mob's shown number was its
printed power, not what it hits for (Wolf Pack read 3 and hit for 5), and
the avatars' hit and armor were not sent at all. ``mode_state`` now carries
each, and every number here is checked against what the engine then deals.
"""

from __future__ import annotations

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import ZoneType
from src.server.session import GameSession


def _new_session():
    game = Game(mode="minecraft")
    p1 = game.add_player("Human")
    p2 = game.add_player("Bot")
    # A few library cards each, so nothing reads as decked out.
    game.setup_minecraft_player(p1, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.setup_minecraft_player(p2, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.turn_manager.set_turn_order([p1.id, p2.id])
    game.state.active_player = p1.id
    for material in mc.MATERIALS:
        p1.mc_materials[material] = 9
        p2.mc_materials[material] = 9
    session = GameSession(id="mc-client-state", game=game, mode="human_vs_bot")
    session.player_ids = [p1.id, p2.id]
    session.player_names = {p1.id: "Human", p2.id: "Bot"}
    session.human_players.add(p1.id)
    return session, game, p1, p2


def _mode_state(session, viewer):
    return session.get_client_state(viewer).mode_state


def _object(game, pid, name, zone=ZoneType.BATTLEFIELD):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(
        name=card.name, owner_id=pid, zone=zone,
        characteristics=card.characteristics, card_def=card,
    )
    obj.state.summoning_sickness = False
    return obj


def _play(game, pid, name, **kwargs):
    obj = _object(game, pid, name, ZoneType.HAND)
    ok, msg, _ = mc.play_card(game, pid, obj.id, **kwargs)
    assert ok, msg
    return obj


def _unblocked_attack(game, attacker, defender):
    """Life the defender loses to ``attacker`` attacking its empty column 0."""
    before = defender.life
    ok, msg, _ = mc.resolve_combat(
        game, attacker.controller, defender.id,
        [{"attacker_id": attacker.id, "target_id": defender.id, "target_column": 0}], {})
    assert ok, msg
    return before - defender.life


def _avatar_hit(game, attacker, defender):
    """Life the defender loses to ``attacker``'s avatar hitting an empty column."""
    attacker.mc_avatar_action_used = False
    before = defender.life
    ok, msg, _ = mc.avatar_attack(game, attacker.id, target_column=0)
    assert ok, msg
    return before - defender.life


def test_oil_counters_are_sent_and_track_infect_damage():
    session, game, p1, p2 = _new_session()
    p2.mc_oil_counters = 3
    sent = _mode_state(session, p1.id)
    assert sent["oil"] == {p1.id: 0, p2.id: 3}
    assert sent["oil_to_lose"] == 5

    crusader = _object(game, p1.id, "Phyrexian Crusader")
    hits_for = _mode_state(session, p1.id)["attack"][crusader.id]
    _unblocked_attack(game, crusader, p2)
    assert _mode_state(session, p1.id)["oil"][p2.id] == 3 + hits_for


def test_a_mobs_number_is_what_it_hits_for():
    session, game, p1, p2 = _new_session()
    wolf = _object(game, p1.id, "Wolf Pack")
    _object(game, p1.id, "Steve's Helper")
    _object(game, p1.id, "Steve's Helper")
    assert wolf.characteristics.power == 3
    assert _mode_state(session, p2.id)["attack"][wolf.id] == 5
    assert _unblocked_attack(game, wolf, p2) == 5

    zombie = _object(game, p2.id, "Zombie")
    game.state.minecraft_day_phase = "night"
    assert _mode_state(session, p1.id)["attack"][zombie.id] == zombie.characteristics.power + 1
    assert _unblocked_attack(game, zombie, p1) == zombie.characteristics.power + 1


def test_the_avatars_hit_and_armor_are_sent():
    session, game, p1, p2 = _new_session()
    assert _mode_state(session, p1.id)["avatar"][p1.id] == {"attack": 1, "armor": 0}
    assert _avatar_hit(game, p1, p2) == 1

    _play(game, p1.id, "Iron Sword")
    assert _mode_state(session, p2.id)["avatar"][p1.id]["attack"] == 4
    assert _avatar_hit(game, p1, p2) == 4

    _play(game, p1.id, "Enchanting Table", cell={"x": 0, "y": 0})
    assert _mode_state(session, p2.id)["avatar"][p1.id]["attack"] == 5
    assert _avatar_hit(game, p1, p2) == 5

    _play(game, p2.id, "Diamond Armor")
    _play(game, p1.id, "Diamond Sword")
    sent = _mode_state(session, p1.id)["avatar"]
    assert sent[p2.id]["armor"] == 4
    assert sent[p1.id]["attack"] == 6
    assert _avatar_hit(game, p1, p2) == 2


def test_exposed_targets_are_no_longer_sent():
    session, game, p1, p2 = _new_session()
    _play(game, p2.id, "Cobblestone Wall", cell={"x": 1, "y": 2})
    _play(game, p2.id, "Bed", cell={"x": 0, "y": 0})
    assert "minecraft_exposed_targets" not in session.get_client_state(p1.id).model_dump()
