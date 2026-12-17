"""A Minecraft card that names a target takes one its text allows.

A person's Putrefy did nothing: Play sent no target, the cost was spent and
the card went to the graveyard while two enemy Workers stood. The bot aimed
every targeted card at the opponent's Bed, front card or avatar, so its Fog
Roll gave an enemy Wall Climb and its Putrefy at a Bed did nothing. Each
card that reads a target now declares a rule (``card_def.mc_target``);
``mc.target_choices`` lists what the rule allows, and ``play_card`` refuses
any other target before the cost is paid.
"""

from __future__ import annotations

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import CardType, Event, EventType, ZoneType


def _new_game():
    game = Game(mode="minecraft")
    me = game.add_player("A")
    them = game.add_player("D")
    game.setup_minecraft_player(me, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.setup_minecraft_player(them, [MINECRAFT_CARDS["Zombie"]] * 5)
    game.turn_manager.set_turn_order([me.id, them.id])
    game.state.active_player = me.id
    for material in mc.MATERIALS:
        me.mc_materials[material] = 9
        them.mc_materials[material] = 9
    return game, me, them


def _object(game, player_id, name, zone=ZoneType.BATTLEFIELD):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(
        name=card.name, owner_id=player_id, zone=zone,
        characteristics=card.characteristics, card_def=card,
    )
    obj.controller = player_id
    obj.state.summoning_sickness = False
    return obj


def _on_grid(game, player_id, name, x, y):
    obj = _object(game, player_id, name, ZoneType.HAND)
    ok, msg, _ = mc.play_card(game, player_id, obj.id, cell={"x": x, "y": y})
    assert ok, msg
    return obj


# ---------------------------------------------------------------------------
# The rules
# ---------------------------------------------------------------------------

# Each targeted card's name, by its rule as the brief's table words it.
ENEMY_TARGET = [
    "TNT Blast", "Voltage Surge", "Wither Skull", "Breeze Charge", "Wind Burst", "Ominous Bottle",
    "Trial Cleave", "Breeze Knockback", "Redstone Spark", "Copper Oxidation", "Chain Reaction",
    "Sonic Boom", "Lava Bucket", "Raid the Bed", "Ender Pearl Toss", "Dragon Breath",
    "Breeze", "Ominous Captain", "Chamber Champion", "Echo Warden", "Ancient City Warden", "Wither Raider",
]
ANY_MOB = ["Disfigure", "Putrefy", "Herobrine, World's Eye", "Hex Parasite"]
MOB_HP3 = ["Drag to the Dark"]
ENEMY_MOB = ["Skinwalker, Wearer of Faces", "The Mimicer"]
ENEMY_MOB_HP2 = ["Glistening Oil", "Possession"]
OWN_MOB = ["Fog Roll", "Bloodmoon Ritual", "Compleat", "Inkmoth Surge"]


def test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does():
    rule = mc.TargetRule
    expected = {
        **{name: mc.ENEMY_TARGET for name in ENEMY_TARGET},
        **{name: mc.ANY_MOB for name in ANY_MOB},
        **{name: rule(("mob",), side="either", max_hp=3) for name in MOB_HP3},
        "Wardens Warning": rule(("mob",), side="either", max_hp=3, wounded=True),
        **{name: mc.ENEMY_MOB for name in ENEMY_MOB},
        **{name: rule(("mob",), max_hp=2) for name in ENEMY_MOB_HP2},
        **{name: mc.OWN_MOB for name in OWN_MOB},
        "Reanimate": rule(("graveyard",), side="own", card_type=CardType.MC_MOB, subtype="Compleated"),
        "Yawgmoth's Will": rule(("graveyard",), side="own", card_type=CardType.MC_ACTION, untargeted=True),
        "Piston Push": rule(("front",), card_type=CardType.MC_BLOCK),
    }
    assert len(expected) == 39
    declared = {name: card.mc_target for name, card in MINECRAFT_CARDS.items() if getattr(card, "mc_target", None)}
    assert declared == expected


def _board():
    """An enemy Zombie (2 HP), an enemy Iron Golem with 1 damage (3 HP left)
    and an enemy Spider pumped +0/+2 (5 HP); your Zombie. The enemy grid:
    column 1 a Crafting Table at the front, column 2 a Cobblestone Wall in
    front of a Bed, column 3 empty. Your graveyard: a Compleated mob, a
    Zombie, an action that takes no target and one that does."""
    game, me, them = _new_game()
    b = {"game": game, "me": me.id, "them": them.id}
    b["z_enemy"] = _object(game, them.id, "Zombie").id
    golem = _object(game, them.id, "Iron Golem")
    golem.state.damage = 1
    b["golem"] = golem.id
    spider = _object(game, them.id, "Spider")
    game.emit(Event(type=EventType.PT_MODIFICATION, payload={
        "object_id": spider.id, "power_mod": 0, "toughness_mod": 2, "duration": "permanent"}))
    b["spider"] = spider.id
    b["z_mine"] = _object(game, me.id, "Zombie").id
    b["table"] = _on_grid(game, them.id, "Crafting Table", 0, 2).id
    b["bed"] = _on_grid(game, them.id, "Bed", 1, 1).id
    b["wall"] = _on_grid(game, them.id, "Cobblestone Wall", 1, 2).id
    b["walker"] = _object(game, me.id, "Phyrexian Walker", ZoneType.GRAVEYARD).id
    b["z_dead"] = _object(game, me.id, "Zombie", ZoneType.GRAVEYARD).id
    b["research"] = _object(game, me.id, "Compulsive Research", ZoneType.GRAVEYARD).id
    b["putrefy_dead"] = _object(game, me.id, "Putrefy", ZoneType.GRAVEYARD).id
    return b


def _choices(b, card_name):
    card = _object(b["game"], b["me"], card_name, ZoneType.HAND)
    return mc.target_choices(b["game"].state, b["me"], card)


def test_what_each_rule_lists_and_in_what_order():
    b = _board()
    named = {v: k for k, v in b.items() if isinstance(v, str)}

    def listed(card_name):
        return [named.get(oid, oid) for oid in _choices(b, card_name)]

    assert mc.hp_left(b["game"].state.objects[b["spider"]], b["game"].state) == 5
    # The enemy's mobs, the front card of each enemy column (not the Bed
    # behind the Wall; the empty column adds nothing), then the avatar.
    assert listed("TNT Blast") == ["z_enemy", "golem", "spider", "table", "wall", "them"]
    assert listed("Putrefy") == ["z_enemy", "golem", "spider", "z_mine"]
    assert listed("Drag to the Dark") == ["z_enemy", "golem", "z_mine"]
    assert listed("Wardens Warning") == ["golem"]  # the one mob with damage marked
    assert listed("Skinwalker, Wearer of Faces") == ["z_enemy", "golem", "spider"]
    assert listed("Glistening Oil") == ["z_enemy"]
    assert listed("Fog Roll") == ["z_mine"]
    assert listed("Reanimate") == ["walker"]
    assert listed("Yawgmoth's Will") == ["research"]
    assert listed("Piston Push") == ["wall"]
    assert _choices(b, "Zombie") is None


def test_a_mob_with_nothing_to_target_names_none_and_an_action_lists_nothing():
    game, me, _ = _new_game()
    skinwalker = _object(game, me.id, "Skinwalker, Wearer of Faces", ZoneType.HAND)
    putrefy = _object(game, me.id, "Putrefy", ZoneType.HAND)
    assert mc.target_choices(game.state, me.id, skinwalker) is None
    assert mc.target_choices(game.state, me.id, putrefy) == []


# ---------------------------------------------------------------------------
# The legacy bot names only a target its card allows
# ---------------------------------------------------------------------------

def _bot_plays(game, bot_id, **materials):
    from src.ai.minecraft_adapter import MinecraftAIAdapter

    player = game.state.players[bot_id]
    for material in mc.MATERIALS:
        player.mc_materials[material] = materials.get(material, 0)
    MinecraftAIAdapter()._play_affordable_cards(game.state, bot_id, game)


def test_the_bots_fog_roll_goes_on_its_own_mob():
    game, bot, them = _new_game()
    zombie = _object(game, bot.id, "Zombie")
    wall = _on_grid(game, them.id, "Cobblestone Wall", 0, 2)
    fog = _object(game, bot.id, "Fog Roll", ZoneType.HAND)

    _bot_plays(game, bot.id, wood=1, stone=1)

    assert fog.zone == ZoneType.GRAVEYARD
    assert "climb" in mc.mc_keywords_of(zombie)
    assert "climb" not in mc.mc_keywords_of(wall)


def test_the_bots_putrefy_destroys_the_opponents_strongest_mob():
    game, bot, them = _new_game()
    zombie = _object(game, them.id, "Zombie")       # 2 ATK
    golem = _object(game, them.id, "Iron Golem")    # 3 ATK
    bed = _on_grid(game, them.id, "Bed", 1, 2)
    _object(game, bot.id, "Putrefy", ZoneType.HAND)

    _bot_plays(game, bot.id, wood=1, iron=1)

    assert golem.zone == ZoneType.GRAVEYARD
    assert zombie.zone == ZoneType.BATTLEFIELD
    assert bed.zone == ZoneType.BATTLEFIELD


def test_the_bot_keeps_putrefy_when_no_enemy_mob_is_in_play():
    game, bot, them = _new_game()
    own = _object(game, bot.id, "Zombie")
    _on_grid(game, them.id, "Bed", 1, 2)
    putrefy = _object(game, bot.id, "Putrefy", ZoneType.HAND)
    zombie_card = _object(game, bot.id, "Zombie", ZoneType.HAND)

    _bot_plays(game, bot.id, wood=2, iron=1)

    assert putrefy.zone == ZoneType.HAND
    assert zombie_card.zone == ZoneType.BATTLEFIELD
    assert own.zone == ZoneType.BATTLEFIELD
    assert game.state.players[bot.id].mc_materials["iron"] == 1


# ---------------------------------------------------------------------------
# A play takes its target with it, and a wrong one is refused
# ---------------------------------------------------------------------------

def _play(game, player_id, name, **kwargs):
    card = _object(game, player_id, name, ZoneType.HAND)
    return card, mc.play_card(game, player_id, card.id, **kwargs)


def _materials(game, player_id):
    return dict(game.state.players[player_id].mc_materials)


def _execute(game, player_id, action):
    import asyncio

    ok, message, _ = asyncio.run(game.turn_manager.execute_action(player_id, action))
    return ok, message


def test_putrefy_destroys_a_chosen_mob():
    game, me, them = _new_game()
    zombie = _object(game, them.id, "Zombie")

    _, (ok, msg, _) = _play(game, me.id, "Putrefy", target_id=zombie.id)

    assert ok, msg
    assert zombie.zone == ZoneType.GRAVEYARD


def test_putrefy_aimed_at_a_bed_or_an_avatar_is_refused_and_spends_nothing():
    game, me, them = _new_game()
    bed = _on_grid(game, them.id, "Bed", 1, 2)
    _object(game, them.id, "Zombie")
    before = _materials(game, me.id)

    card, answer = _play(game, me.id, "Putrefy", target_id=bed.id)
    assert answer == (False, "Putrefy cannot target Bed", [])
    assert mc.play_card(game, me.id, card.id, target_id=them.id) == (False, "Putrefy cannot target D", [])

    assert bed.zone == ZoneType.BATTLEFIELD
    assert card.zone == ZoneType.HAND
    assert _materials(game, me.id) == before


def test_a_play_with_no_legal_target_is_refused_with_a_reason():
    game, me, _ = _new_game()
    before = _materials(game, me.id)

    card, answer = _play(game, me.id, "Putrefy")

    assert answer == (False, "No legal target for Putrefy", [])
    assert card.zone == ZoneType.HAND
    assert _materials(game, me.id) == before


def test_fog_roll_grants_only_to_your_own_mob():
    game, me, them = _new_game()
    theirs = _object(game, them.id, "Zombie")
    mine = _object(game, me.id, "Zombie")

    card, answer = _play(game, me.id, "Fog Roll", target_id=theirs.id)
    assert answer == (False, "Fog Roll cannot target Zombie", [])
    assert "climb" not in mc.mc_keywords_of(theirs)

    ok, msg, _ = mc.play_card(game, me.id, card.id, target_id=mine.id)
    assert ok, msg
    assert "climb" in mc.mc_keywords_of(mine)


def test_disfigure_targets_a_mob_as_printed():
    game, me, them = _new_game()
    zombie = _object(game, them.id, "Zombie")
    wall = _on_grid(game, them.id, "Cobblestone Wall", 0, 2)

    card, answer = _play(game, me.id, "Disfigure", target_id=wall.id)
    assert answer == (False, "Disfigure cannot target Cobblestone Wall", [])
    assert wall.state.damage == 0

    ok, msg, _ = mc.play_card(game, me.id, card.id, target_id=zombie.id)
    assert ok, msg
    assert zombie.state.damage == 3


def test_a_deal_n_card_may_hit_an_enemy_mob_and_nothing_on_its_own_side():
    b = _board()
    game, me = b["game"], b["me"]
    assert b["z_enemy"] in _choices(b, "TNT Blast")

    _, (ok, msg, _) = _play(game, me, "TNT Blast", target_id=b["z_enemy"])
    assert ok, msg
    assert game.state.objects[b["z_enemy"]].zone == ZoneType.GRAVEYARD

    _, answer = _play(game, me, "TNT Blast", target_id=b["z_mine"])
    assert answer == (False, "TNT Blast cannot target Zombie", [])
    assert game.state.objects[b["z_mine"]].state.damage == 0


def test_a_play_that_needs_a_target_and_names_none_is_refused_and_opens_no_prompt():
    game, me, them = _new_game()
    game.set_ai_player(them.id)
    _on_grid(game, them.id, "Cobblestone Wall", 0, 2)
    card = _object(game, me.id, "TNT Blast", ZoneType.HAND)

    answer = _execute(game, me.id, {"action_type": "MC_PLAY_CARD", "card_id": card.id})

    assert answer == (False, "Pick a target for TNT Blast")
    assert game.state.pending_choice is None
    assert card.zone == ZoneType.HAND


def test_a_target_named_for_a_card_that_takes_none_is_refused():
    game, me, them = _new_game()
    theirs = _object(game, them.id, "Zombie")

    card, answer = _play(game, me.id, "Zombie", target_id=theirs.id)

    assert answer == (False, "Zombie takes no target", [])
    assert card.zone == ZoneType.HAND


def test_a_mob_with_no_legal_target_is_played_without_one():
    game, me, _ = _new_game()

    card, (ok, msg, events) = _play(game, me.id, "Skinwalker, Wearer of Faces")

    assert ok, msg
    assert card.zone == ZoneType.BATTLEFIELD
    assert not [e for e in events if e.type == EventType.GRANT_ABILITY]
    assert card.characteristics.subtypes == MINECRAFT_CARDS["Skinwalker, Wearer of Faces"].characteristics.subtypes


def test_drag_to_the_dark_cannot_target_a_mob_with_more_than_3_hp_left():
    game, me, them = _new_game()
    golem = _object(game, them.id, "Iron Golem")
    _object(game, them.id, "Zombie")  # 2 HP left: a legal target

    card, answer = _play(game, me.id, "Drag to the Dark", target_id=golem.id)

    assert answer == (False, "Drag to the Dark cannot target Iron Golem", [])
    assert golem.zone == ZoneType.BATTLEFIELD
    assert card.zone == ZoneType.HAND


def test_a_play_carries_no_column():
    game, me, them = _new_game()
    game.set_ai_player(them.id)
    _object(game, them.id, "Zombie")
    wall = _on_grid(game, them.id, "Cobblestone Wall", 1, 2)
    card = _object(game, me.id, "Disfigure", ZoneType.HAND)

    answer = _execute(game, me.id, {"action_type": "MC_PLAY_CARD", "card_id": card.id, "target_column": 1})

    assert answer == (False, "Pick a target for Disfigure")
    assert wall.state.damage == 0
    assert card.zone == ZoneType.HAND


# ---------------------------------------------------------------------------
# Scout New Biome writes its explore once
# ---------------------------------------------------------------------------

def test_scout_new_biome_emits_one_explore_event():
    game, me, _ = _new_game()
    logged_from = len(game.state.event_log)

    _, (ok, msg, _) = _play(game, me.id, "Scout New Biome")

    assert ok, msg
    logged = [e.type for e in game.state.event_log[logged_from:]]
    assert logged.count(EventType.MC_EXPLORE_BIOME) == 1
    assert game.state.minecraft_biomes[me.id][0]["name"] == "Old Growth Forest"
    assert game.state.players[me.id].mc_avatar_action_used


# ---------------------------------------------------------------------------
# The server tells the client each hand card's targets, and a person's play
# carries its target
# ---------------------------------------------------------------------------

def _on_human_turn(check):
    """Run ``check(session, human, bot)`` on the human's first turn of a match
    made by the match route (as tests/test_minecraft_server_answers.py does)."""
    import asyncio

    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    async def run():
        session, human, bot = await new_match("minecraft")

        async def push(_pid, _dump):
            return None

        session.on_state_change = push

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, human, loop_task)
            for material in mc.MATERIALS:
                session.game.state.players[human].mc_materials[material] = 9
            await check(session, human, bot)
        finally:
            loop_task.cancel()

    asyncio.run(run())


def _put(session, pid, name, zone=ZoneType.BATTLEFIELD):
    return _object(session.game, pid, name, zone)


def _clear_column(session, pid, x):
    for y in range(mc.GRID_SIZE):
        session.game.state.minecraft_grid[pid][y][x] = None


def _place(session, pid, name, x, y):
    obj = _put(session, pid, name)
    obj.state.mc_grid_x, obj.state.mc_grid_y = x, y
    session.game.state.minecraft_grid[pid][y][x] = obj.id
    return obj


def _play_request(human, card, target=None):
    from src.server.models import PlayerActionRequest

    return PlayerActionRequest(action_type="MC_PLAY_CARD", player_id=human, card_id=card.id,
                               targets=[[target]] if target else None)


def test_the_client_is_told_each_hand_cards_targets():
    async def check(session, human, bot):
        putrefy = _put(session, human, "Putrefy", ZoneType.HAND)
        tnt = _put(session, human, "TNT Blast", ZoneType.HAND)
        zombie_card = _put(session, human, "Zombie", ZoneType.HAND)
        zombie = _put(session, bot, "Zombie")
        _clear_column(session, bot, 1)
        wall = _place(session, bot, "Cobblestone Wall", 1, 2)

        targets = session.get_client_state(human).mode_state["targets"]

        assert zombie.id in targets[putrefy.id]
        assert wall.id not in targets[putrefy.id] and bot not in targets[putrefy.id]
        assert {zombie.id, wall.id, bot} <= set(targets[tnt.id]) and targets[tnt.id][-1] == bot
        assert human not in targets[tnt.id]
        assert zombie_card.id not in targets
        shown_to_bot = session.get_client_state(bot).mode_state["targets"]
        assert not set(shown_to_bot) & {putrefy.id, tnt.id, zombie_card.id}

    _on_human_turn(check)


def test_a_persons_putrefy_with_a_named_target_destroys_it():
    async def check(session, human, bot):
        putrefy = _put(session, human, "Putrefy", ZoneType.HAND)
        zombie = _put(session, bot, "Zombie")

        assert await session.handle_action(_play_request(human, putrefy, zombie.id)) == (True, "Action resolved")
        assert zombie.zone == ZoneType.GRAVEYARD

    _on_human_turn(check)


def test_a_persons_putrefy_at_the_bed_is_refused_with_its_reason_and_logs_nothing():
    async def check(session, human, bot):
        putrefy = _put(session, human, "Putrefy", ZoneType.HAND)
        _put(session, bot, "Zombie")
        _clear_column(session, bot, 0)
        bed = _place(session, bot, "Bed", 0, 2)
        materials = dict(session.game.state.players[human].mc_materials)
        log_at = len(session._game_log)

        answer = await session.handle_action(_play_request(human, putrefy, bed.id))

        assert answer == (False, "Putrefy cannot target Bed")
        assert putrefy.zone == ZoneType.HAND and bed.zone == ZoneType.BATTLEFIELD
        assert dict(session.game.state.players[human].mc_materials) == materials
        assert session._game_log[log_at:] == []

    _on_human_turn(check)
