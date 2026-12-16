"""The target spec, the option spec and the play record (``hearthstone_targets``).

Each reason the one rule gives for a target, an option or a place, with nothing
changed; the census both ways (every served card the text rule flags has a
spec, and every spec'd card is flagged or listed with a reason); and the play
record empty after every move, a refused one included.
"""

from __future__ import annotations

import pytest

from src.cards.hearthstone import (basic, classic, druid, frierenrift, hero_powers, hunter, mage, paladin, priest,
                                   riftclash, rogue, shaman, stormrift, warlock, warrior)
from src.engine import hearthstone_targets
from src.engine.hearthstone_play import play_card, use_hero_power
from src.engine.hearthstone_targets import spec_of
from src.engine.types import ZoneType

from tests.hearthstone.test_hs7_census import FLAGGED, names_a_choice, served_cards, served_hero_powers
from tests.test_hearthstone_play import _game, _make, _set_mana

# --- Each reason, with nothing changed -----------------------------------------------------


def _position():
    game, a, b = _game(("Mage", "Druid"))
    _set_mana(a, 10)
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    wisp = _make(game, classic.WISP, a.id, ZoneType.BATTLEFIELD)
    return game, a, b, yeti, wisp


def _in_hand(game, a, card_def):
    return _make(game, card_def, a.id, ZoneType.HAND)


CASES = {
    "Choose an option": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, druid.WRATH).id, [y.id]),
    "Choose an option ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, druid.WRATH).id, [y.id], 2),
    "Choose an option  ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.FIREBALL).id, [y.id], 0),
    "No legal target": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, warrior.EXECUTE).id, [y.id]),
    "Choose a target": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.FIREBALL).id),
    "Choose a minion or hero in play": lambda g, a, b, y, w: play_card(
        g, a.id, _in_hand(g, a, classic.FIREBALL).id, [_in_hand(g, b, classic.WISP).id]),
    "Not a legal target": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.MIND_CONTROL).id, [w.id]),
    "Not a legal target ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.FIREBALL).id, [y.id, w.id]),
    "Not a legal target  ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.ARCANE_INTELLECT).id, [y.id]),
    "Not a legal target   ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.CHILLWIND_YETI).id, [y.id]),
    "Choose a place on your board": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.CHILLWIND_YETI).id, (), None, 3),
    "Choose a place on your board ": lambda g, a, b, y, w: play_card(g, a.id, _in_hand(g, a, classic.FIREBALL).id, [y.id], None, 0),
    "Choose a target (Hero Power)": lambda g, a, b, y, w: use_hero_power(g, a.id),
    "Not a legal target (Hero Power)": lambda g, a, b, y, w: use_hero_power(g, a.id, _stealthed(g, b).id),
}


def _stealthed(game, owner):
    panther = _make(game, classic.JUNGLE_PANTHER, owner.id, ZoneType.BATTLEFIELD)
    panther.state.stealth = True
    return panther


@pytest.mark.parametrize("case", sorted(CASES))
def test_each_reason_changes_nothing(case):
    game, a, b, yeti, wisp = _position()
    hand = set(game.state.zones[f"hand_{a.id}"].objects)

    answer = CASES[case](game, a, b, yeti, wisp)

    assert (answer.ok, answer.reason) == (False, case.split(" (")[0].strip())
    assert hand <= set(game.state.zones[f"hand_{a.id}"].objects)
    assert a.mana_crystals_available == 10 and not a.hero_power_used and a.cards_played_this_turn == 0
    assert yeti.zone == ZoneType.BATTLEFIELD and yeti.state.damage == 0 and yeti.controller == b.id
    assert wisp.zone == ZoneType.BATTLEFIELD and wisp.state.damage == 0
    assert b.life == 30
    assert game.state.pending_choice is None
    assert hearthstone_targets._RECORD not in game.state.turn_data


# --- The census both ways ------------------------------------------------------------------

MODULES = (basic, classic, druid, frierenrift, hero_powers, hunter, mage, paladin, priest, riftclash, rogue,
           shaman, stormrift, warlock, warrior)

# Spec'd cards the text rule does not flag, each with its reason.
UNFLAGGED = {
    "Shadowflame": "its \"all\" names the splash; the friendly minion it destroys is chosen",
    "Swipe": "its \"all other enemies\" is the splash; the enemy that takes 4 is chosen",
    "Blessing of Wisdom": "\"Choose a minion\" names the target with a verb the rule does not list",
    "Corruption": "\"Choose an enemy minion\" names the target with a verb the rule does not list",
    "Betrayal": "\"An enemy minion deals its damage\": the target is the sentence's subject",
    "Shadow Madness": "\"Gain control of an enemy minion\" names the target with a verb the rule does not list",
    "Mind Spike": "a Hero Power of Shadowform, in no served deck",
    "Mind Shatter": "a Hero Power of Shadowform, in no served deck",
}


def _definitions() -> dict[str, object]:
    out = {}
    for module in MODULES:
        for value in vars(module).values():
            if getattr(value, "domain", "") == "HEARTHSTONE" and getattr(value, "name", None):
                out.setdefault(value.name, value)
    return out


def test_every_flagged_served_card_has_a_spec():
    every = {**served_cards(), **served_hero_powers()}
    missing = [name for name in FLAGGED if hearthstone_targets._SPECS.get(every[name].name) is None]
    assert missing == []


def test_every_specd_card_is_flagged_or_listed_with_a_reason():
    definitions = _definitions()
    unexplained = sorted(name for name in hearthstone_targets._SPECS
                         if name in definitions and not names_a_choice(definitions[name].text or "")
                         and name not in UNFLAGGED)
    assert unexplained == []
    assert set(UNFLAGGED) <= set(hearthstone_targets._SPECS)


def test_spec_of_reads_the_card_name():
    game, a, b, yeti, wisp = _position()
    assert spec_of(_in_hand(game, a, classic.FIREBALL)).target.heroes
    assert spec_of(wisp) is None


# --- The play record -----------------------------------------------------------------------

def test_the_play_record_is_empty_after_every_move():
    game, a, b, yeti, wisp = _position()
    moves = [
        lambda: play_card(game, a.id, _in_hand(game, a, classic.FIREBALL).id, [yeti.id]),
        lambda: play_card(game, a.id, _in_hand(game, a, classic.FIREBALL).id),                      # refused
        lambda: play_card(game, a.id, _in_hand(game, a, warrior.CRUEL_TASKMASTER).id, [wisp.id]),
        lambda: play_card(game, a.id, _in_hand(game, a, druid.DRUID_OF_THE_CLAW).id, (), 1, 0),
        lambda: use_hero_power(game, a.id, b.hero_id),
        lambda: use_hero_power(game, a.id, b.hero_id),                                              # refused
    ]
    answers = []
    for move in moves:
        _set_mana(a, 10)
        answers.append(move().ok)
        assert hearthstone_targets._RECORD not in game.state.turn_data
    assert answers == [True, False, True, True, True, False]
