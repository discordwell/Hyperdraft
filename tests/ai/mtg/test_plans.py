"""Magic's scripted lines and the search port (``src/ai/mtg/plans.py``; MTG-11 step 7)."""
from __future__ import annotations

import random

from src.ai.core.fork import fork_for_seat
from src.ai.mtg import plans
from src.ai.mtg.features import Evaluation
from src.ai.mtg.port import PORT
from src.cards import ALL_CARDS
from src.engine.game import Game
from src.engine.types import ZoneType
from tests.ai.mtg.puzzle_setup import build, load_positions, resolve

AZORIUS = "azorius_simulacrum_netdeck"
RED = "mono_red_netdeck"


def _hand(*names):
    game = Game()
    seat = game.add_player("P1").id
    return [game.create_object(name=n, owner_id=seat, zone=ZoneType.HAND, characteristics=ALL_CARDS[n].characteristics,
                               card_def=ALL_CARDS[n]) for n in names]


def _built(pid):
    return build(next(p for p in load_positions() if p["id"] == pid))


def test_the_mulligan_rule_keeps_a_good_seven_and_throws_back_a_bad_one():
    good = _hand("Island", "Plains", "Hallowed Fountain", "No More Lies", "Seam Rip", "Get Lost", "Three Steps Ahead")
    assert plans.keeps(good, AZORIUS, 0)                                                   # mtg-keeps-a-good-seven
    one_land = _hand("Island", "No More Lies", "Seam Rip", "Get Lost", "Three Steps Ahead", "Day of Judgment",
                     "Quantum Riddler")
    flood = _hand("Island", "Plains", "Island", "Plains", "Hallowed Fountain", "Meticulous Archive", "Seam Rip")
    no_blue = _hand("Plains", "Plains", "Plains", "No More Lies", "Get Lost", "Three Steps Ahead", "Quantum Riddler")
    nothing_by_three = _hand("Mountain", "Mountain", "Mountain", "Nova Hellkite", "Nova Hellkite", "Sunspine Lynx",
                             "Sunspine Lynx")
    for hand, deck in ((one_land, AZORIUS), (flood, AZORIUS), (no_blue, AZORIUS), (nothing_by_three, RED)):
        assert not plans.keeps(hand, deck, 0), [c.name for c in hand]
    assert plans.keeps(one_land[:6], AZORIUS, 2)                                           # never below five


def test_the_bottom_cards_are_the_lands_past_the_ideal_count_then_the_costliest_spells():
    flood = _hand("Island", "Plains", "Island", "Plains", "Hallowed Fountain", "Seam Rip", "No More Lies")
    assert [c.name for c in plans.bottom(flood, AZORIUS, 2)] == ["Hallowed Fountain", "Plains"]
    spells = _hand("Mountain", "Mountain", "Nova Hellkite", "Shock", "Hired Claw", "Sunspine Lynx", "Burst Lightning")
    assert [c.name for c in plans.bottom(spells, RED, 2)] == ["Nova Hellkite", "Sunspine Lynx"]


def _world(built, deck):
    PORT.adopt(built.game, built.decision)
    port = plans.SearchPort(PORT, built.seat, Evaluation("beatdown").combat)
    return port, fork_for_seat(built.game, built.seat, port, random.Random(7))


def test_the_lynx_waits_in_a_world_and_is_offered_in_the_true_game():
    built = _built("mtg-lynx-waits-for-nonbasics")
    port, world = _world(built, RED)
    lynx = resolve(built, "lynx")
    listed = [a for a in port.legal(world, port.decision(world)) if a.source == lynx]
    assert listed and all(a.disabled_reason == plans.LYNX_WAITS for a in listed)
    true = [a for a in port.legal(built.game, PORT.decision(built.game)) if a.source == lynx]
    assert true and all(a.disabled_reason is None for a in true)


def test_a_wrath_waits_for_two_creatures_in_a_world():
    built = _built("mtg-no-wrath-for-one")
    port, world = _world(built, AZORIUS)
    doj = resolve(built, "doj")
    listed = [a for a in port.legal(world, port.decision(world)) if a.source == doj]
    assert listed and all(a.disabled_reason == plans.WRATH_WAITS for a in listed)


def test_in_a_world_a_cast_is_answered_to_the_seats_next_decision_and_lands_come_first():
    built = _built("mtg-curves-out")
    port, world = _world(built, RED)
    legal = port.legal(world, port.decision(world))
    assert [a.kind for a in legal][:1] in (["land"], ["pass"])
    cast = next(a for a in legal if a.source == resolve(built, "squelcher"))
    assert port.apply(world, cast).ok
    d = port.decision(world)
    assert d.seat == built.seat and world.stack.is_empty()


def test_in_a_world_the_seats_attack_lists_the_best_attack_and_no_attack():
    built = _built("mtg-attacks-when-free")
    port, world = _world(built, RED)
    listed = port.legal(world, port.decision(world))
    assert [a.id for a in listed][-1] == "attack:" and len(listed) == 2
    assert listed[0].attackers == (resolve(built, "lynx"),)
