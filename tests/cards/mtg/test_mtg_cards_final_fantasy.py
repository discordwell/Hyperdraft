"""Final Fantasy cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power
from src.wiki.testing import card_test, covers, play

FIN = "src.cards.final_fantasy"


def _can_attack(t, creature):
    return t.game.combat_manager._can_attack(creature.id, t.you.id)


@card_test(FIN, "Demon Wall", text_sha="0bd9253d0cfb76d951777e6070f0a8ad7d652a7c7a4585bd882de6ab10bd1c91")
@covers("Defender", "As long as this creature has a counter on it, it can attack as though it didn't have defender.",
        "{5}{B}: Put two +1/+1 counters on this creature.")
def test_demon_wall_attacks_once_it_has_a_counter():
    t = Table()
    wall = t.card(FIN, "Demon Wall")
    t.lands("Swamp", 6)
    assert not _can_attack(t, wall)
    with play(t.game):
        t.activate(wall, "{5}{B}")
        t.resolve()
    assert wall.state.counters.get("+1/+1") == 2 and get_power(wall, t.state) == 5
    assert _can_attack(t, wall)
