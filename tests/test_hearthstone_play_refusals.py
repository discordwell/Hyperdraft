"""Each refusal of ``src/engine/hearthstone_play.py``: its reason, and that a
refused move changes nothing and emits nothing.

These are guards of the new module, not regression tests: the module does
not exist at 360f486bf.
"""

from __future__ import annotations

import copy

import pytest

from src.cards.hearthstone import classic
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.game import Game
from src.engine.hearthstone_play import attack, play_card, use_hero_power
from src.engine.types import (
    CardType, EventType, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, ZoneType, new_id,
)


def _game(classes=("Mage", "Warrior")):
    game = Game(mode="hearthstone")
    game.state.rng_seed = 0
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_hearthstone_player(a, HEROES[classes[0]], HERO_POWERS[classes[0]])
    game.setup_hearthstone_player(b, HEROES[classes[1]], HERO_POWERS[classes[1]])
    game.turn_manager.set_turn_order([a.id, b.id])
    game.state.active_player = a.id
    game.turn_manager.hs_turn_state.active_player_id = a.id
    a.mana_crystals = a.mana_crystals_available = 10
    return game, a, b


def _make(game, card_def, owner_id, zone):
    return game.create_object(
        name=card_def.name, owner_id=owner_id, zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _fill_board(game, pid):
    for _ in range(7):
        _make(game, classic.CHILLWIND_YETI, pid, ZoneType.BATTLEFIELD)


def _snapshot(game, with_log=True):
    state = game.state
    players = {
        pid: (p.mana_crystals_available, p.life, p.armor, p.hero_power_used, p.cards_played_this_turn,
              len(p.cost_modifiers))
        for pid, p in state.players.items()
    }
    zones = {key: list(zone.objects) for key, zone in state.zones.items()}
    damage = {oid: obj.state.damage for oid, obj in state.objects.items()}
    return players, zones, damage, (len(state.event_log) if with_log else None)


def _not_in_hand(game, a, b):
    card = _make(game, classic.FIREBALL, a.id, ZoneType.LIBRARY)
    return lambda: play_card(game, a.id, card.id, [b.hero_id])


def _too_dear(game, a, b):
    card = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.HAND)
    a.mana_crystals_available = 3
    return lambda: play_card(game, a.id, card.id)


def _board_full(game, a, b):
    _fill_board(game, a.id)
    card = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.HAND)
    return lambda: play_card(game, a.id, card.id)


def _no_target(game, a, b):
    card = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    return lambda: play_card(game, a.id, card.id)


def _target_not_in_play(game, a, b):
    card = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    elsewhere = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.HAND)
    return lambda: play_card(game, a.id, card.id, [elsewhere.id])


def _target_not_a_character(game, a, b):
    card = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    return lambda: play_card(game, a.id, card.id, [b.hero_power_id])


def _no_hero_power(game, a, b):
    a.hero_power_id = None
    return lambda: use_hero_power(game, a.id)


def _hero_power_used(game, a, b):
    a.hero_power_used = True
    return lambda: use_hero_power(game, a.id)


def _hero_power_too_dear(game, a, b):
    a.mana_crystals_available = 1
    return lambda: use_hero_power(game, a.id)


def _summon_onto_a_full_board(game, a, b):
    _fill_board(game, a.id)
    return lambda: use_hero_power(game, a.id)


def _ready(game, card_def, owner):
    minion = _make(game, card_def, owner, ZoneType.BATTLEFIELD)
    minion.state.summoning_sickness = False
    return minion


def _attack_case(change=None, card_def=classic.CHILLWIND_YETI, target="hero", player="a"):
    """An attack by A's ready ``card_def`` at B's hero (or ``target`` of
    "minion", "own minion", "hand"), after ``change(game, attacker, a, b)``."""
    def setup(game, a, b):
        attacker = _ready(game, card_def, a.id)
        if target == "hero":
            target_id = b.hero_id
        elif target == "minion":
            target_id = _ready(game, classic.CHILLWIND_YETI, b.id).id
        elif target == "own minion":
            target_id = _ready(game, classic.CHILLWIND_YETI, a.id).id
        else:
            target_id = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.HAND).id
        if change:
            target_id = change(game, attacker, a, b) or target_id
        who = a.id if player == "a" else b.id
        return lambda: attack(game, who, attacker.id, target_id)
    return setup


def _move_to_hand(game, attacker, a, b):
    game.state.zones["battlefield"].objects.remove(attacker.id)
    game.state.zones[f"hand_{a.id}"].objects.append(attacker.id)
    attacker.zone = ZoneType.HAND


def _not_your_turn(game, attacker, a, b):
    game.state.active_player = b.id


def _frozen(game, attacker, a, b):
    attacker.state.frozen = True


def _attacked(game, attacker, a, b):
    attacker.state.attacks_this_turn = 1


def _sick(game, attacker, a, b):
    attacker.state.summoning_sickness = True


def _stealthed_target(game, attacker, a, b):
    hidden = _ready(game, classic.CHILLWIND_YETI, b.id)
    hidden.state.stealth = True
    return hidden.id


def _taunt_in_the_way(game, attacker, a, b):
    _ready(game, classic.SEN_JIN_SHIELDMASTA, b.id)


def _rush_at_the_hero(game, attacker, a, b):
    attacker.state.summoning_sickness = True
    attacker.characteristics.abilities.append({"keyword": "rush"})


def _hero_as_attacker(game, a, b):
    return lambda: attack(game, a.id, a.hero_id, b.hero_id)


REFUSALS = {
    "a card not in the hand": (_not_in_hand, "That card is not in your hand", ("Mage", "Warrior")),
    "a card that costs more than the mana": (_too_dear, "Needs 4 mana", ("Mage", "Warrior")),
    "a minion onto a full board": (_board_full, "Your board is full", ("Mage", "Warrior")),
    "a targeted spell with no target": (_no_target, "Choose a target", ("Mage", "Warrior")),
    "a target not in play": (_target_not_in_play, "Choose a minion or hero in play", ("Mage", "Warrior")),
    "a target that is not a character": (_target_not_a_character, "Choose a minion or hero in play",
                                         ("Mage", "Warrior")),
    "no Hero Power": (_no_hero_power, "You have no Hero Power", ("Mage", "Warrior")),
    "a Hero Power used this turn": (_hero_power_used, "Hero Power already used this turn", ("Mage", "Warrior")),
    "a Hero Power that costs more than the mana": (_hero_power_too_dear, "Needs 2 mana", ("Mage", "Warrior")),
    "a summoning Hero Power onto a full board": (_summon_onto_a_full_board, "Your board is full",
                                                 ("Paladin", "Warrior")),
    "an enemy attacker": (_attack_case(player="b"), "That attacker is not yours", ("Mage", "Warrior")),
    "an attacker not in play": (_attack_case(_move_to_hand), "That attacker is not in play", ("Mage", "Warrior")),
    "an attack off turn": (_attack_case(_not_your_turn), "Not your turn", ("Mage", "Warrior")),
    "a Frozen attacker": (_attack_case(_frozen), "It is Frozen", ("Mage", "Warrior")),
    "a second attack": (_attack_case(_attacked), "It already attacked this turn", ("Mage", "Warrior")),
    "a 0-Attack attacker": (_attack_case(card_def=classic.SHIELDBEARER), "It has no Attack", ("Mage", "Warrior")),
    "a minion played this turn": (_attack_case(_sick), "It cannot attack the turn it is played", ("Mage", "Warrior")),
    "a hero with no weapon": (_hero_as_attacker, "Your hero has no weapon", ("Mage", "Warrior")),
    "a friendly target": (_attack_case(target="own minion"), "Attack an enemy minion or hero", ("Mage", "Warrior")),
    "a target in the hand": (_attack_case(target="hand"), "Attack an enemy minion or hero", ("Mage", "Warrior")),
    "a Stealthed target": (_attack_case(_stealthed_target), "Stealthed minions cannot be attacked",
                           ("Mage", "Warrior")),
    "Rush at the hero": (_attack_case(_rush_at_the_hero), "Rush attacks only minions this turn", ("Mage", "Warrior")),
    "past a Taunt": (_attack_case(_taunt_in_the_way), "Attack a Taunt minion first", ("Mage", "Warrior")),
}


@pytest.mark.parametrize("case", sorted(REFUSALS))
def test_a_refused_move_says_why_and_changes_nothing(case):
    setup, reason, classes = REFUSALS[case]
    game, a, b = _game(classes)
    move = setup(game, a, b)
    before = _snapshot(game)

    assert move() == (False, reason, [])
    assert _snapshot(game) == before


def test_a_prevented_hero_power_is_refused_and_costs_nothing():
    game, a, b = _game()

    def prevent(event, state):
        return InterceptorResult(action=InterceptorAction.PREVENT)

    game.register_interceptor(Interceptor(
        id=new_id(), source="SYSTEM", controller="SYSTEM", priority=InterceptorPriority.PREVENT,
        filter=lambda event, state: event.type == EventType.HERO_POWER_ACTIVATE,
        handler=prevent, duration="forever"))
    before = _snapshot(game, with_log=False)

    assert use_hero_power(game, a.id, b.hero_id) == (False, "The Hero Power cannot be used now", [])
    assert _snapshot(game, with_log=False) == before


def test_an_accepted_play_pays_and_answers_ok():
    game, a, b = _game()
    fireball = _make(game, classic.FIREBALL, a.id, ZoneType.HAND)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)

    ok, reason, events = play_card(game, a.id, fireball.id, [yeti.id])

    assert (ok, reason) == (True, "")
    assert [e.type for e in events[:2]] == [EventType.ZONE_CHANGE, EventType.SPELL_CAST]
    assert a.mana_crystals_available == 6 and a.cards_played_this_turn == 1
    assert yeti.zone == ZoneType.GRAVEYARD and fireball.zone == ZoneType.GRAVEYARD
    assert CardType.SPELL in fireball.characteristics.types
