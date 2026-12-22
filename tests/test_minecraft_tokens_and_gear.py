"""A Minecraft card does what it prints.

Before: Hex Parasite destroyed the mob it printed 2 damage to; a token lost
its printed keywords and deathrattle; a weapon's Siege and Infect and an
armor's Aerial and Climb did nothing on the avatar's attack; Alex's Scout
could not mine the turn she was played; Wardens Warning destroyed a mob that
was never hit; a Ravager's Siege took two Blocks a swing; and thirteen cards
that may hit a mob, a front card or the avatar printed "Deal N." or a
placeholder.
"""

from __future__ import annotations

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.types import EventType, ZoneType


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


def _object(game, player, name, zone=ZoneType.BATTLEFIELD):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(
        name=card.name, owner_id=player.id, zone=zone,
        characteristics=card.characteristics, card_def=card,
    )
    obj.controller = player.id
    obj.state.summoning_sickness = False
    return obj


def _play(game, player, name, target=None):
    card = _object(game, player, name, ZoneType.HAND)
    result = mc.play_card(game, player.id, card.id, target_id=target)
    return card, result[:2]


def _on_grid(game, player, name, x, y):
    """``name`` played onto ``player``'s grid; y 2 is the front row."""
    card = _object(game, player, name, ZoneType.HAND)
    ok, msg, _ = mc.play_card(game, player.id, card.id, cell={"x": x, "y": y})
    assert ok, msg
    return card


# ---------------------------------------------------------------------------
# Hex Parasite
# ---------------------------------------------------------------------------

def test_hex_parasite_deals_2_to_a_3_toughness_mob_which_lives():
    game, me, them = _new_game()
    mason = _object(game, them, "Villager Mason")  # 1/3

    _, result = _play(game, me, "Hex Parasite", target=mason.id)

    assert result == (True, "Card played")
    assert mason.zone == ZoneType.BATTLEFIELD
    assert mason.state.damage == 2


# ---------------------------------------------------------------------------
# A card that may hit a mob, a front card or the avatar says "to a target"
# ---------------------------------------------------------------------------

# Each of the thirteen, with the N its play hook deals.
DEALS_TO_A_TARGET = {
    "Redstone Spark": 2, "Copper Oxidation": 3, "Chain Reaction": 5, "Sonic Boom": 5,
    "Lava Bucket": 4, "Ender Pearl Toss": 3, "Dragon Breath": 6,
    "Breeze": 2, "Ominous Captain": 2, "Chamber Champion": 3,
    "Echo Warden": 5, "Ancient City Warden": 5, "Wither Raider": 2,
}


def test_each_enemy_target_card_names_its_target():
    for name, amount in DEALS_TO_A_TARGET.items():
        assert f"deal {amount} to a target" in MINECRAFT_CARDS[name].text.lower(), name
        game, me, them = _new_game()
        _, result = _play(game, me, name, target=them.id)
        assert result[0], (name, result)
        assert them.life == 20 - amount, name


def test_every_card_that_may_hit_an_enemy_target_says_so():
    # Ominous Bottle's text is MC-8's (its trial may be off).
    silent = [
        name for name, card in MINECRAFT_CARDS.items()
        if getattr(card, "mc_target", None) == mc.ENEMY_TARGET
        and "to a target" not in card.text.lower() and "to target" not in card.text.lower()
    ]
    assert silent == ["Ominous Bottle"]


# ---------------------------------------------------------------------------
# Wardens Warning destroys only a wounded mob
# ---------------------------------------------------------------------------

def test_wardens_warning_lists_only_a_wounded_mob():
    game, me, them = _new_game()
    helper = _object(game, them, "Steve's Helper")  # 1/2, never hit
    zombie = _object(game, them, "Zombie")          # 2/2, hit once
    zombie.state.damage = 1
    warning = _object(game, me, "Wardens Warning", ZoneType.HAND)
    redstone = me.mc_materials["redstone"]

    assert mc.target_choices(game.state, me.id, warning) == [zombie.id]
    assert mc.play_card(game, me.id, warning.id, target_id=helper.id) == (
        False, "Wardens Warning cannot target Steve's Helper", [])
    assert helper.zone == ZoneType.BATTLEFIELD
    assert warning.zone == ZoneType.HAND
    assert me.mc_materials["redstone"] == redstone

    assert mc.play_card(game, me.id, warning.id, target_id=zombie.id)[:2] == (True, "Action resolved")
    assert zombie.zone == ZoneType.GRAVEYARD


# ---------------------------------------------------------------------------
# Siege, Infect and armor keywords: one rule for a mob and for the avatar
# ---------------------------------------------------------------------------

def test_a_ravagers_siege_destroys_only_the_block_it_hit():
    game, me, them = _new_game()
    ravager = _object(game, me, "Ravager")                  # 4 ATK, Siege
    wall = _on_grid(game, them, "Cobblestone Wall", 0, 1)   # 6, behind
    planks = _on_grid(game, them, "Oak Planks", 0, 2)       # 3, in front

    ok, msg, _ = mc.declare_attackers(game, me.id, [{"attacker_id": ravager.id, "target_column": 0}], auto_block=False)
    assert ok, msg
    assert mc.declare_blockers(game, them.id, [])[:2] == (True, "Combat resolved")

    assert planks.zone == ZoneType.GRAVEYARD
    assert wall.zone == ZoneType.BATTLEFIELD
    assert wall.state.damage == 0
    assert ravager.state.counters.get("+1/+1") == 1  # one Block destroyed


def test_the_avatars_siege_destroys_the_block_it_hit_and_only_that_one():
    # Each Block survives the weapon's damage; Siege then destroys it.
    for weapon, block in (("Piston Hammer", "Cobblestone Wall"), ("Netherite Axe", "Obsidian Block")):
        game, me, them = _new_game()
        _play(game, me, weapon)
        hit = _on_grid(game, them, block, 1, 2)
        assert mc.avatar_attack(game, me.id, target_column=1)[:2] == (True, "Avatar attacked")
        assert hit.zone == ZoneType.GRAVEYARD, weapon

    # A Block the hit kills is the one layer: the Block behind it stands.
    game, me, them = _new_game()
    _play(game, me, "Netherite Axe")
    wall = _on_grid(game, them, "Cobblestone Wall", 1, 1)
    planks = _on_grid(game, them, "Oak Planks", 1, 2)
    assert mc.avatar_attack(game, me.id, target_column=1)[:2] == (True, "Avatar attacked")
    assert planks.zone == ZoneType.GRAVEYARD
    assert wall.zone == ZoneType.BATTLEFIELD
    assert wall.state.damage == 0


def test_the_avatars_infect_puts_oil_counters_on_the_defender_before_armor():
    for armor in (None, "Diamond Armor"):
        game, me, them = _new_game()
        _play(game, me, "Phyrexian Sword")  # 5, Infect
        if armor:
            _play(game, them, armor)        # takes 4 less
        assert mc.avatar_attack(game, me.id, target_column=1)[:2] == (True, "Avatar attacked")
        assert them.mc_oil_counters == 5, armor
        assert them.has_lost, armor


def _avatar_hit(gear):
    """The avatar attacks column 0, a Cobblestone Wall (6) in front of a
    Crafting Table (3), with ``gear`` equipped."""
    game, me, them = _new_game()
    for name in gear:
        _play(game, me, name)
    table = _on_grid(game, them, "Crafting Table", 0, 1)
    wall = _on_grid(game, them, "Cobblestone Wall", 0, 2)
    ok, msg, events = mc.avatar_attack(game, me.id, target_column=0)
    assert ok, msg
    hit = next(e.payload["target"] for e in events if e.type == EventType.MC_AVATAR_ACTION)
    return {table.id: "table", wall.id: "wall"}[hit], table, wall


def test_armor_gives_the_avatars_attack_aerial_or_climb():
    for armor in ("Elytra", "Glistening Cloak", "Wraith Cloak", "Elytra Wings", "Skin of the Mimicer"):
        hit, table, wall = _avatar_hit(["Iron Sword", armor])   # Iron Sword deals 4
        assert hit == "table", armor
        assert table.zone == ZoneType.GRAVEYARD, armor
        assert wall.state.damage == 0, armor
    hit, table, wall = _avatar_hit(["Iron Sword"])
    assert hit == "wall"
    assert wall.state.damage == 4
    assert table.state.damage == 0


# Each gear card whose keyword the avatar's attack has, with its keyword.
GEAR_KEYWORDS = {
    "Piston Hammer": "Siege", "Netherite Axe": "Siege", "Phyrexian Sword": "Infect",
    "Elytra": "Aerial", "Glistening Cloak": "Aerial", "Wraith Cloak": "Aerial",
    "Elytra Wings": "Aerial", "Skin of the Mimicer": "Climb",
}


def test_each_gear_card_states_its_keyword_and_its_number():
    for name, keyword in GEAR_KEYWORDS.items():
        card = MINECRAFT_CARDS[name]
        assert keyword.lower() in card.mc_keywords, name
        if card.mc_tool_slot == "weapon":
            assert card.text == f"Avatar attack deals {card.mc_attack}. {keyword}.", name
        else:
            assert card.text == f"Avatar takes {card.mc_armor} less damage. Avatar attack has {keyword}.", name


# ---------------------------------------------------------------------------
# Tokens carry their printed keywords and deathrattle
# ---------------------------------------------------------------------------

def _tokens(game, player):
    battlefield = game.state.zones["battlefield"].objects
    objects = (game.state.objects[oid] for oid in battlefield)
    return [obj for obj in objects if obj.controller == player.id and obj.state.is_token]


def test_creeper_ambushs_token_deals_3_to_its_column_when_it_dies():
    game, me, them = _new_game()
    _, result = _play(game, me, "Creeper Ambush")
    assert result == (True, "Action resolved")
    [creeper] = _tokens(game, me)
    creeper.state.summoning_sickness = False
    wall = _on_grid(game, them, "Cobblestone Wall", 0, 2)
    golem = _object(game, them, "Iron Golem")  # 3/4: kills the 4/1 token

    ok, msg, _ = mc.declare_attackers(game, me.id, [{"attacker_id": creeper.id, "target_column": 0}], auto_block=False)
    assert ok, msg
    assert mc.declare_blockers(game, them.id, [{"attacker_id": creeper.id, "blocker_id": golem.id}])[0]

    assert creeper.zone != ZoneType.BATTLEFIELD
    assert wall.state.damage == 3


def test_evokers_vex_and_phantom_flocks_phantoms_are_aerial_and_the_cave_crawler_climbs():
    for card, token, keyword, count in (
        ("Evoker", "Vex", "aerial", 1),
        ("Phantom Flock", "Phantom", "aerial", 2),
        ("The Cave Calls", "Cave Crawler", "climb", 1),
    ):
        game, me, _ = _new_game()
        _, result = _play(game, me, card)
        assert result[0], (card, result)
        made = _tokens(game, me)
        assert [t.name for t in made] == [token] * count, card
        assert all(mc.mc_keywords_of(t) == {keyword} for t in made), card


def test_an_aerial_token_is_blocked_only_by_aerial_or_reach():
    game, me, them = _new_game()
    _play(game, me, "Phantom Flock")
    phantom = _tokens(game, me)[0]
    phantom.state.summoning_sickness = False
    zombie = _object(game, them, "Zombie")

    ok, msg, _ = mc.declare_attackers(game, me.id, [{"attacker_id": phantom.id, "target_column": 0}], auto_block=False)
    assert ok, msg
    assert mc.declare_blockers(game, them.id, [{"attacker_id": phantom.id, "blocker_id": zombie.id}])[:2] == (
        False, "Only Aerial or Reach can block Phantom")


# ---------------------------------------------------------------------------
# Alex's Scout has Haste: she mines the turn she is played
# ---------------------------------------------------------------------------

def test_alexs_scout_played_this_turn_mines():
    game, me, _ = _new_game()
    scout, result = _play(game, me, "Alex's Scout")
    assert result == (True, "Card played")
    assert scout.state.summoning_sickness

    assert mc.mine_biome(game, me.id, 0, actor_id=scout.id)[:2] == (True, "Mined biome")
    assert scout.state.tapped
