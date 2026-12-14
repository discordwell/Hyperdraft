"""The Psychic Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves. An attack
with no text beyond its damage is proved by its printed damage after Weakness
and Resistance.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table, printed_attack
from src.engine.types import EventType, ZoneType


@pytest.mark.parametrize("attacker,index,defender", [
    ("Ralts", 0, "Riolu"),         # Smack
    ("Kirlia", 0, "Riolu"),        # Psychic Shot
    ("Gardevoir ex", 0, "Riolu"),  # Miracle Force
], ids=["ralts_smack", "kirlia_psychic_shot", "gardevoir_ex_miracle_force"])
def test_printed_damage_after_weakness_and_resistance(attacker, index, defender):
    placed, printed = printed_attack(attacker, index, defender)
    assert placed == printed


def _use(pokemon) -> dict:
    return {"action_type": "PKM_USE_ABILITY", "pokemon_id": pokemon.id}


def _kirlia_table():
    table = Table()
    table.card("Charizard ex", ZoneType.ACTIVE_SPOT, owner=table.them)
    kirlia = table.card("Kirlia", ZoneType.ACTIVE_SPOT)
    for _ in range(4):
        table.card("Psychic Energy", ZoneType.LIBRARY)
    return table, kirlia


def test_kirlia_refinement_discards_a_card_and_draws_2():
    """Refinement: "Once during your turn, you may discard a card from your hand.
    If you do, draw 2 cards." """
    table, kirlia = _kirlia_table()
    potion, switch = table.card("Potion", ZoneType.HAND), table.card("Switch", ZoneType.HAND)
    assert "Use Kirlia's Refinement" in [action["label"] for action in table.legal()]

    table.act(**_use(kirlia))

    assert table.choice_kind() == "refinement"
    assert table.options() == [potion.id, switch.id]
    table.answer([switch.id])

    assert table.zone("graveyard") == [switch.id]
    assert len(table.zone("hand")) == 3 and potion.id in table.zone("hand")
    assert [e.payload["count"] for e in table.logged(EventType.DRAW)] == [2]
    assert table.logged(EventType.PKM_USE_ABILITY, pokemon_id=kirlia.id, ability_name="Refinement")


def test_kirlia_refinement_once_during_your_turn():
    table, kirlia = _kirlia_table()
    table.card("Potion", ZoneType.HAND)

    table.act(**_use(kirlia))  # one card: it is the pick

    assert table.refusal(**_use(kirlia)) == "Kirlia already used Refinement this turn."
    assert "Use Kirlia's Refinement" not in [action["label"] for action in table.legal()]
    table.turns._reset_turn_flags(table.me)
    assert table.refusal(**_use(kirlia)) is None


def test_kirlia_refinement_needs_a_card_in_the_hand():
    table, kirlia = _kirlia_table()

    assert table.refusal(**_use(kirlia)) == "You have no card in your hand to discard."


def test_kirlia_refinement_for_a_bot_discards_what_ultra_ball_would_discard_first():
    table, kirlia = _kirlia_table()
    table.card("Psychic Energy", ZoneType.HAND)
    pidgey = table.card("Pidgey", ZoneType.HAND)  # a Pokémon, and Pidgey is not in play
    potion = table.card("Potion", ZoneType.HAND)  # a Trainer: kept below a Pokémon's HP
    table.bot(table.me)

    table.act(**_use(kirlia))

    assert table.zone("graveyard") == [potion.id]
    assert pidgey.id in table.zone("hand")
