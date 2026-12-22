"""A Hearthstone card or Hero Power takes the target, option and place the move names.

Regression tests (each failed at ce560a848): Fireblast and Lesser Heal ignored
the target they were sent; Slam, Cruel Taskmaster and the other cards that
named a target hit one of their own choosing, at random or by their own rule;
every Choose One card picked its own option; a minion always landed at the
right end of the board; Cinder Lance, Ice Shackle and Zoltraak Bolt opened a
dialog where their text names the highest-Attack enemy minion.
"""

from __future__ import annotations

import asyncio

import pytest

from src.cards.hearthstone import basic, classic, druid, frierenrift, riftclash, warlock
from src.engine.hearthstone_legal_actions import apply_hearthstone_action
from src.engine.hearthstone_play import use_hero_power
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import Event, EventType, ZoneType

from tests.hearthstone.test_hs7_census import served_cards
from tests.test_hearthstone_play import _game, _make, _set_mana


# --- R6. Fireblast and Lesser Heal ------------------------------------------------------------

def test_fireblast_and_lesser_heal_take_their_target():
    game, a, b = _game(("Mage", "Priest"))
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    _set_mana(a, 2)

    assert use_hero_power(game, a.id, yeti.id).ok
    assert yeti.state.damage == 1
    assert b.life == 30

    game, a, b = _game(("Priest", "Mage"))
    hurt = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    hurt.state.damage = 3
    a.life = 20
    _set_mana(a, 2)

    assert use_hero_power(game, a.id, hurt.id).ok
    assert hurt.state.damage == 1
    assert a.life == 20



# --- R2. Each card hits the target the move names ------------------------------------------

# Seat A (the player): a damaged Ogre, a Wisp, two Beasts, two Demons; seat B: a
# damaged Yeti, a damaged Ogre, two Wisps. Each card names a target its old rule
# would not take (a friendly minion for harm, an enemy one for a buff or a heal,
# not the first of a friendly pool), with its option where it has one.
BOARD = {"a": [("fo", classic.BOULDERFIST_OGRE, 1), ("fw", classic.WISP, 0),
               ("fb1", basic.RIVER_CROCOLISK, 0), ("fb2", basic.RIVER_CROCOLISK, 0),
               ("fd1", warlock.VOIDWALKER, 0), ("fd2", warlock.VOIDWALKER, 0)],
         "b": [("ey", classic.CHILLWIND_YETI, 1), ("eo", classic.BOULDERFIST_OGRE, 1),
               ("ew1", classic.WISP, 0), ("ew2", classic.WISP, 0)]}

NAMED = {
    # The seven that took their target at the base (guards).
    "Arcane Shot": "fw", "Backstab": "fw", "Fireball": "fb1", "Frostbolt": "fb1", "Kill Command": "fb1",
    "Mind Control": "ew1", "Polymorph": "fb1",
    # Spells that drew their target from the RNG.
    "Blessing of Kings": "ew1", "Blessing of Might": "ew1", "Cold Blood": "ew1", "Divine Spirit": "ew1",
    "Earth Shock": "fb1", "Holy Fire": "fb1", "Holy Smite": "fb1", "Inner Rage": "fb1", "Lava Burst": "fb1",
    "Lightning Bolt": "fb1", "Mark of Nature": ("ew1", 0), "Mortal Coil": "fb1", "Mortal Strike": "fb1",
    "Power Overwhelming": "fb1", "Power Word: Shield": "ew1", "Silence": "fd2", "Slam": "fb1",
    "Soulfire": "fb1", "Starfire": "fb1", "Wrath": ("fb1", 0),
    # Battlecries that drew their target from the RNG.
    "Aldor Peacekeeper": "ey", "Cruel Taskmaster": "fb1", "Dark Iron Dwarf": "ew1", "Fire Elemental": "fb1",
    "Houndmaster": "fb2", "Keeper of the Grove": ("fb1", 0), "Shattered Sun Cleric": "fw",
    "SI:7 Agent": "fb1", "Temple Enforcer": "fw",
    # The dialog spells, at a target their dialog honoured when it was sent (guards).
    "Ancestral Healing": "ey", "Assassinate": "ew1", "Eviscerate": "fb1", "Execute": "ey", "Hex": "ew1",
    "Sap": "ew1", "Shadow Word: Death": "eo", "Shadow Word: Pain": "ew1",
    # The dialog Battlecry, and the cards that picked by their own rule.
    "Cabal Shadow Priest": "ew1", "Lay on Hands": "ey", "Earthen Ring Farseer": "ey",
    "Stark, Vanguard Guardian": "fw", "Fearsome Battalion": "fd2", "Ancient of Lore": ("ey", 1),
}


def _position(seed):
    game, a, b = _game()
    game.state.rng_seed = seed
    game.state._rng = None
    _set_mana(a, 10)
    a.cards_played_this_turn = 1                    # Combo is on
    a.variant_resources = {"azure": 9, "ember": 9, "verdant": 9}
    roles = {}
    for seat, player in (("a", a), ("b", b)):
        for role, card_def, damage in BOARD[seat]:
            obj = _make(game, card_def, player.id, ZoneType.BATTLEFIELD)
            obj.state.summoning_sickness = False
            obj.state.damage = damage
            roles[role] = obj
    return game, a, b, roles


def _look(obj, state):
    return (obj.zone, obj.controller, obj.name, obj.state.damage, get_power(obj, state), get_toughness(obj, state),
            bool(obj.state.frozen), bool(obj.state.divine_shield), has_ability(obj, "taunt", state),
            len(obj.characteristics.abilities))


def _hits(game, roles, play):
    """The roles whose minion ``play`` changed."""
    state = game.state
    before = {role: _look(obj, state) for role, obj in roles.items()}
    play()
    return {role for role, obj in roles.items() if _look(obj, state) != before[role]}


@pytest.mark.parametrize("name", sorted(NAMED))
def test_each_card_hits_the_target_the_move_names(name):
    assert name in served_cards(), name
    role, choice = NAMED[name] if isinstance(NAMED[name], tuple) else (NAMED[name], None)
    for seed in range(10):
        game, a, b, roles = _position(seed)
        card = _make(game, served_cards()[name], a.id, ZoneType.HAND)
        payload = {"card_id": card.id, "targets": [roles[role].id]}
        if choice is not None:
            payload["choice"] = choice

        def play():
            ok, reason, _ = asyncio.run(apply_hearthstone_action(game, a.id, {"type": "HS_PLAY_CARD", "payload": payload}))
            assert ok, reason

        changed = _hits(game, roles, play)
        assert changed == {role}, (seed, changed)
        assert game.state.pending_choice is None


@pytest.mark.parametrize("power, role", [("Fireblast", "fw"), ("Lesser Heal", "ey")])
def test_each_hero_power_hits_the_target_the_move_names(power, role):
    hero = {"Fireblast": "Mage", "Lesser Heal": "Priest"}[power]
    for seed in range(10):
        game, a, b, roles = _position(seed)
        game.setup_hearthstone_player(a, HEROES[hero], HERO_POWERS[hero])
        a.life = 20
        _set_mana(a, 10)
        changed = _hits(game, roles, lambda: use_hero_power(game, a.id, roles[role].id))
        assert changed == {role}, (seed, changed)


# --- R7. Choose One ------------------------------------------------------------------------

def _apply(game, pid, payload):
    return asyncio.run(apply_hearthstone_action(game, pid, {"type": "HS_PLAY_CARD", "payload": payload}))


def test_choose_one_takes_the_option_the_move_names():
    game, a, b = _game(("Druid", "Mage"))
    _set_mana(a, 10)
    claw = _make(game, druid.DRUID_OF_THE_CLAW, a.id, ZoneType.HAND)
    assert _apply(game, a.id, {"card_id": claw.id, "targets": [], "choice": 0})[0]
    assert has_ability(claw, "charge", game.state) and not has_ability(claw, "taunt", game.state)

    game, a, b = _game(("Druid", "Mage"))
    _set_mana(a, 10)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    library = len(game.state.zones[f"library_{a.id}"].objects)
    hand = len(game.state.zones[f"hand_{a.id}"].objects)
    wrath = _make(game, druid.WRATH, a.id, ZoneType.HAND)
    assert _apply(game, a.id, {"card_id": wrath.id, "targets": [yeti.id], "choice": 0})[0]
    assert yeti.state.damage == 3
    assert len(game.state.zones[f"hand_{a.id}"].objects) == hand
    assert len(game.state.zones[f"library_{a.id}"].objects) == library

    game, a, b = _game(("Druid", "Mage"))
    _set_mana(a, 10)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    game.pipeline.emit(Event(
        type=EventType.PT_MODIFICATION,
        payload={"object_id": yeti.id, "power_mod": 2, "toughness_mod": 0, "duration": "permanent"}, source=yeti.id))
    assert get_power(yeti, game.state) == 6
    keeper = _make(game, druid.KEEPER_OF_THE_GROVE, a.id, ZoneType.HAND)
    assert _apply(game, a.id, {"card_id": keeper.id, "targets": [yeti.id], "choice": 1})[0]
    assert get_power(yeti, game.state) == 4
    assert yeti.state.damage == 0


# --- R16. The highest-Attack cards ----------------------------------------------------------

@pytest.mark.parametrize("card_def", [riftclash.CINDER_LANCE, riftclash.ICE_SHACKLE, frierenrift.ZOLTRAAK_BOLT],
                         ids=["cinder_lance", "ice_shackle", "zoltraak_bolt"])
def test_the_highest_attack_cards_hit_the_highest_attack_enemy_minion(card_def):
    game, a, b = _game()
    _set_mana(a, 10)
    a.variant_resources = {"azure": 9, "ember": 9, "verdant": 9}
    ogre = _make(game, classic.BOULDERFIST_OGRE, b.id, ZoneType.BATTLEFIELD)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    card = _make(game, card_def, a.id, ZoneType.HAND)

    ok, reason, _ = _apply(game, a.id, {"card_id": card.id, "targets": []})

    assert ok, reason
    assert game.state.pending_choice is None
    assert ogre.state.damage > 0 and yeti.state.damage == 0


# --- R8. The place ---------------------------------------------------------------------------

def test_a_minion_goes_where_the_move_puts_it():
    game, a, b = _game()
    _set_mana(a, 10)
    wisp = _make(game, classic.WISP, a.id, ZoneType.BATTLEFIELD)
    yeti = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    defender = _make(game, classic.DEFENDER_OF_ARGUS, a.id, ZoneType.HAND)

    ok, reason, _ = _apply(game, a.id, {"card_id": defender.id, "targets": [], "slot": 1})

    assert ok, reason
    order = [oid for oid in game.state.zones["battlefield"].objects if game.state.objects[oid].controller == a.id
             and oid in (wisp.id, defender.id, yeti.id)]
    assert order == [wisp.id, defender.id, yeti.id]
    for neighbour, power, health in ((wisp, 2, 2), (yeti, 5, 6)):
        assert has_ability(neighbour, "taunt", game.state)
        assert (get_power(neighbour, game.state), get_toughness(neighbour, game.state)) == (power, health)
