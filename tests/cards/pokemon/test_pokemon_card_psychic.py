"""The Psychic Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves. An attack
with no text beyond its damage is proved by its printed damage after Weakness
and Resistance.
"""

from __future__ import annotations

import asyncio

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


def _gardevoir_table(psychic_in_discard: int = 2):
    table = Table()
    table.card("Charizard ex", ZoneType.ACTIVE_SPOT, owner=table.them)
    gardevoir = table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT)
    ralts = table.card("Ralts", ZoneType.BENCH)
    table.card("Pidgey", ZoneType.BENCH)  # not Psychic
    table.card("Fire Energy", ZoneType.GRAVEYARD)
    energy = [table.card("Psychic Energy", ZoneType.GRAVEYARD) for _ in range(psychic_in_discard)]
    return table, gardevoir, ralts, energy


def test_gardevoir_ex_psychic_embrace_attaches_from_the_discard_with_2_counters_as_often_as_you_like():
    """Psychic Embrace: "As often as you like during your turn, you may attach a Basic
    Psychic Energy from your discard pile to 1 of your Psychic Pokemon. If you
    attached Energy this way, put 2 damage counters on that Pokemon." """
    table, gardevoir, ralts, energy = _gardevoir_table()
    assert "Use Gardevoir ex's Psychic Embrace" in [action["label"] for action in table.legal()]

    table.act(**_use(gardevoir))
    assert table.choice_kind() == "psychic_embrace"
    assert table.options() == [gardevoir.id, ralts.id]
    table.answer([gardevoir.id])
    table.act(**_use(gardevoir))
    table.answer([gardevoir.id])

    assert gardevoir.state.attached_energy == [energy[0].id, energy[1].id]
    assert gardevoir.state.damage_counters == 4
    assert table.names("graveyard") == ["Fire Energy"]
    assert [e.payload for e in table.logged(EventType.PKM_ATTACH_ENERGY)] == [
        {"player": table.me, "energy_id": card.id, "target_id": gardevoir.id, "energy_type": "P"} for card in energy]
    assert not table.state.players[table.me].energy_attached_this_turn  # the turn's attachment is not used up
    assert table.refusal(**_use(gardevoir)) == "There is no Basic Psychic Energy in your discard pile."


def test_gardevoir_ex_psychic_embrace_knockout_is_checked_before_the_next_move():
    table, gardevoir, ralts, energy = _gardevoir_table(psychic_in_discard=1)
    ralts.state.damage_counters = 4  # 20 HP left
    table.card("Psychic Energy", ZoneType.LIBRARY)  # the turn's draw
    seen = []
    actions = iter([_use(gardevoir), {"action_type": "PKM_END_TURN"}])

    async def act(pid, state):
        seen.append(ralts.zone)
        return next(actions, None)

    async def choose(pid, state):
        table.answer([ralts.id], player=pid)

    table.turns.human_action_handler = act
    table.turns.human_choice_handler = choose
    asyncio.run(table.turns.run_turn(table.me))

    assert seen == [ZoneType.BENCH, ZoneType.GRAVEYARD]
    assert table.state.players[table.them].prizes_remaining == 5
    assert set(table.names("graveyard")) == {"Fire Energy", "Ralts", "Psychic Energy"}
