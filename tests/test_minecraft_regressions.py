"""Minecraft rules regressions.

Each test reproduces a bug a player could meet: a card played in one game
changing the same card in every other game on the server, and "until end of
turn" effects that never ended.
"""

import asyncio

import pytest

from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.queries import get_power
from src.engine.types import Event, EventType, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, ZoneType, new_id
from src.cards.minecraft import MINECRAFT_CARDS


def _new_game():
    game = Game(mode="minecraft")
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    # A few library cards each, so the turn's draw never decks a player out.
    game.setup_minecraft_player(p1, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.setup_minecraft_player(p2, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.turn_manager.set_turn_order([p1.id, p2.id])
    game.state.active_player = p1.id
    for material in mc.MATERIALS:
        p1.mc_materials[material] = 9
        p2.mc_materials[material] = 9
    return game, p1, p2


def _object(game, player_id, name, zone):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(
        name=card.name,
        owner_id=player_id,
        zone=zone,
        characteristics=card.characteristics,
        card_def=card,
    )
    obj.state.summoning_sickness = False
    return obj


def _avatar_hit(game, attacker, defender) -> int:
    before = defender.life
    ok, msg, _ = mc.avatar_attack(game, attacker.id, target_column=0)
    assert ok, msg
    return before - defender.life


def test_enchanting_table_raises_only_the_weapon_in_its_own_game():
    game_a, a1, a2 = _new_game()
    sword_a = _object(game_a, a1.id, "Iron Sword", ZoneType.HAND)
    assert mc.play_card(game_a, a1.id, sword_a.id)[0]
    table = _object(game_a, a1.id, "Enchanting Table", ZoneType.HAND)
    assert mc.play_card(game_a, a1.id, table.id, cell={"x": 0, "y": 0})[0]
    assert _avatar_hit(game_a, a1, a2) == 5

    game_b, b1, b2 = _new_game()
    sword_b = _object(game_b, b1.id, "Iron Sword", ZoneType.HAND)
    assert mc.play_card(game_b, b1.id, sword_b.id)[0]
    assert _avatar_hit(game_b, b1, b2) == 4
    assert MINECRAFT_CARDS["Iron Sword"].mc_attack == 4


# (card played, keyword it gives, the card that receives it, target is an enemy)
KEYWORD_GRANTS = [
    ("Fog Roll", "climb", "Zombie", False),
    ("Bloodmoon Ritual", "aerial", "Zombie", False),
    ("Inkmoth Surge", "infect", "Zombie", False),
    # Skinwalker copies the target's keywords onto itself; Ghast is Aerial.
    ("Skinwalker, Wearer of Faces", "aerial", "Skinwalker, Wearer of Faces", True),
]


@pytest.mark.parametrize("card_name,keyword,receiver_name,enemy_target", KEYWORD_GRANTS)
def test_keyword_grant_stays_on_the_one_object(card_name, keyword, receiver_name, enemy_target):
    printed = set(getattr(MINECRAFT_CARDS[receiver_name], "mc_keywords", None) or ())
    assert keyword not in printed

    game_a, a1, a2 = _new_game()
    card = _object(game_a, a1.id, card_name, ZoneType.HAND)
    if enemy_target:
        target = _object(game_a, a2.id, "Ghast", ZoneType.BATTLEFIELD)
        receiver = card
    else:
        target = receiver = _object(game_a, a1.id, receiver_name, ZoneType.BATTLEFIELD)
    other_copy = _object(game_a, a1.id, receiver_name, ZoneType.BATTLEFIELD)
    ok, msg, _ = mc.play_card(game_a, a1.id, card.id, target_id=target.id)
    assert ok, msg

    assert keyword in mc.mc_keywords_of(receiver)
    assert keyword not in mc.mc_keywords_of(other_copy)

    game_b, b1, _ = _new_game()
    fresh = _object(game_b, b1.id, receiver_name, ZoneType.BATTLEFIELD)
    assert keyword not in mc.mc_keywords_of(fresh)
    assert set(getattr(MINECRAFT_CARDS[receiver_name], "mc_keywords", None) or ()) == printed


def _wall_in_front_of_bed(game, defender):
    bed = _object(game, defender.id, "Bed", ZoneType.HAND)
    assert mc.play_card(game, defender.id, bed.id, cell={"x": 1, "y": 1})[0]
    wall = _object(game, defender.id, "Cobblestone Wall", ZoneType.HAND)
    assert mc.play_card(game, defender.id, wall.id, cell={"x": 1, "y": 2})[0]
    return bed, wall


def test_fog_roll_climb_reaches_the_bed_only_in_its_own_game():
    game_a, a1, a2 = _new_game()
    bed_a, wall_a = _wall_in_front_of_bed(game_a, a2)
    zombie_a = _object(game_a, a1.id, "Zombie", ZoneType.BATTLEFIELD)
    fog = _object(game_a, a1.id, "Fog Roll", ZoneType.HAND)
    assert mc.play_card(game_a, a1.id, fog.id, target_id=zombie_a.id)[0]
    assert mc.declare_attackers(game_a, a1.id, [{"attacker_id": zombie_a.id, "target_column": 1}])[0]
    assert (bed_a.state.damage, wall_a.state.damage) == (2, 0)

    game_b, b1, b2 = _new_game()
    bed_b, wall_b = _wall_in_front_of_bed(game_b, b2)
    zombie_b = _object(game_b, b1.id, "Zombie", ZoneType.BATTLEFIELD)
    assert mc.declare_attackers(game_b, b1.id, [{"attacker_id": zombie_b.id, "target_column": 1}])[0]
    assert (bed_b.state.damage, wall_b.state.damage) == (0, 2)


def _scripted(actions_by_player):
    """A human-seat handler that plays a fixed list of actions per player and
    then ends the turn. A callable entry runs (for a mid-turn snapshot) and is
    skipped."""
    queues = {pid: list(actions) for pid, actions in actions_by_player.items()}

    async def handler(player_id, state):
        queue = queues.get(player_id, [])
        while queue and callable(queue[0]):
            queue.pop(0)()
        if queue:
            return queue.pop(0)
        return {"action_type": "MC_END_TURN"}

    return handler


def test_end_of_turn_effects_end_at_turn_end_and_damage_stays():
    game, p1, p2 = _new_game()
    guardian = _object(game, p1.id, "Elder Guardian", ZoneType.BATTLEFIELD)
    worker = _object(game, p1.id, "Steve's Helper", ZoneType.BATTLEFIELD)
    blaze = _object(game, p1.id, "Blaze", ZoneType.BATTLEFIELD)
    lamp = _object(game, p1.id, "Redstone Lamp", ZoneType.HAND)
    fog = _object(game, p1.id, "Fog Roll", ZoneType.HAND)
    assert mc.play_card(game, p1.id, fog.id, target_id=worker.id)[0]
    guardian.state.damage = 1
    base = {"worker": get_power(worker, game.state), "blaze": get_power(blaze, game.state)}

    seen = {}

    def snapshot():
        seen["worker"] = get_power(worker, game.state)
        seen["blaze"] = get_power(blaze, game.state)
        seen["haste"] = "haste" in worker.characteristics.keywords

    def grant_temporary_effects():
        game.emit(Event(type=EventType.GRANT_KEYWORD, payload={"object_id": worker.id, "keyword": "haste"}))
        game.register_interceptor(Interceptor(
            id=new_id(),
            source=guardian.id,
            controller=p1.id,
            priority=InterceptorPriority.REACT,
            filter=lambda event, state: False,
            handler=lambda event, state: InterceptorResult(action=InterceptorAction.PASS),
            duration="end_of_turn",
        ), guardian)
        seen["interceptors"] = len(guardian.interceptor_ids)

    game.turn_manager.human_action_handler = _scripted({
        p1.id: [
            {"action_type": "MC_AVATAR_ACTION", "kind": "mine", "biome_index": 0},
            {"action_type": "MC_PLAY_CARD", "card_id": lamp.id, "cell": {"x": 1, "y": 2}},
            grant_temporary_effects,
            snapshot,
        ],
    })

    asyncio.run(game.turn_manager.run_turn(p1.id))
    assert seen == {"worker": base["worker"] + 1, "blaze": base["blaze"] + 1, "haste": True, "interceptors": 1}

    asyncio.run(game.turn_manager.run_turn(p2.id))
    assert get_power(worker, game.state) == base["worker"]
    assert get_power(blaze, game.state) == base["blaze"]
    assert "haste" not in worker.characteristics.keywords
    assert guardian.interceptor_ids == []
    # Permanent things stay: damage never heals, and Fog Roll's Climb is for good.
    assert guardian.state.damage == 1
    assert "climb" in mc.mc_keywords_of(worker)
