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

_HP3 = mc.TargetRule(("mob",), side="either", max_hp=3)
_ENEMY_HP2 = mc.TargetRule(("mob",), max_hp=2)
_COMPLEATED_IN_GRAVEYARD = mc.TargetRule(("graveyard",), side="own", card_type=CardType.MC_MOB, subtype="Compleated")
_UNTARGETED_ACTION_IN_GRAVEYARD = mc.TargetRule(("graveyard",), side="own", card_type=CardType.MC_ACTION, untargeted=True)
_ENEMY_FRONT_BLOCK = mc.TargetRule(("front",), card_type=CardType.MC_BLOCK)

RULES = {
    **{name: mc.ENEMY_TARGET for name in [
        "TNT Blast", "Voltage Surge", "Wither Skull", "Breeze Charge", "Wind Burst", "Ominous Bottle",
        "Trial Cleave", "Breeze Knockback", "Redstone Spark", "Copper Oxidation", "Chain Reaction",
        "Sonic Boom", "Lava Bucket", "Raid the Bed", "Ender Pearl Toss", "Dragon Breath",
        "Breeze", "Ominous Captain", "Chamber Champion", "Echo Warden", "Ancient City Warden", "Wither Raider",
    ]},
    **{name: mc.ANY_MOB for name in ["Disfigure", "Putrefy", "Herobrine, World's Eye", "Hex Parasite"]},
    **{name: _HP3 for name in ["Drag to the Dark", "Wardens Warning"]},
    **{name: mc.ENEMY_MOB for name in ["Skinwalker, Wearer of Faces", "The Mimicer"]},
    **{name: _ENEMY_HP2 for name in ["Glistening Oil", "Possession"]},
    **{name: mc.OWN_MOB for name in ["Fog Roll", "Bloodmoon Ritual", "Compleat", "Inkmoth Surge"]},
    "Reanimate": _COMPLEATED_IN_GRAVEYARD,
    "Yawgmoth's Will": _UNTARGETED_ACTION_IN_GRAVEYARD,
    "Piston Push": _ENEMY_FRONT_BLOCK,
}


def test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does():
    assert len(RULES) == 39
    declared = {name: card.mc_target for name, card in MINECRAFT_CARDS.items() if getattr(card, "mc_target", None)}
    assert declared == RULES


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
