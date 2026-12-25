"""The mulligan rule (``src/ai/mtg/opening.py``)."""
from __future__ import annotations

from src.ai.mtg.opening import bottom, keeps
from src.cards import ALL_CARDS
from src.engine.game import Game
from src.engine.types import ZoneType

AZORIUS = "azorius_simulacrum_netdeck"
RED = "mono_red_netdeck"


def _hand(*names):
    game = Game()
    seat = game.add_player("P1").id
    return [game.create_object(name=n, owner_id=seat, zone=ZoneType.HAND, characteristics=ALL_CARDS[n].characteristics,
                               card_def=ALL_CARDS[n]) for n in names]


def test_the_mulligan_rule_keeps_a_good_seven_and_throws_back_a_bad_one():
    good = _hand("Island", "Plains", "Hallowed Fountain", "No More Lies", "Seam Rip", "Get Lost", "Three Steps Ahead")
    assert keeps(good, AZORIUS, 0)                                                   # mtg-keeps-a-good-seven
    one_land = _hand("Island", "No More Lies", "Seam Rip", "Get Lost", "Three Steps Ahead", "Day of Judgment",
                     "Quantum Riddler")
    flood = _hand("Island", "Plains", "Island", "Plains", "Hallowed Fountain", "Meticulous Archive", "Seam Rip")
    no_blue = _hand("Plains", "Plains", "Plains", "No More Lies", "Get Lost", "Three Steps Ahead", "Quantum Riddler")
    nothing_by_three = _hand("Mountain", "Mountain", "Mountain", "Nova Hellkite", "Nova Hellkite", "Sunspine Lynx",
                             "Sunspine Lynx")
    for hand, deck in ((one_land, AZORIUS), (flood, AZORIUS), (no_blue, AZORIUS), (nothing_by_three, RED)):
        assert not keeps(hand, deck, 0), [c.name for c in hand]
    assert keeps(one_land[:6], AZORIUS, 2)                                           # never below five


def test_the_bottom_cards_are_the_lands_past_the_ideal_count_then_the_costliest_spells():
    flood = _hand("Island", "Plains", "Island", "Plains", "Hallowed Fountain", "Seam Rip", "No More Lies")
    assert [c.name for c in bottom(flood, AZORIUS, 2)] == ["Hallowed Fountain", "Plains"]
    spells = _hand("Mountain", "Mountain", "Nova Hellkite", "Shock", "Hired Claw", "Sunspine Lynx", "Burst Lightning")
    assert [c.name for c in bottom(spells, RED, 2)] == ["Nova Hellkite", "Sunspine Lynx"]
