"""The Fighting and Colorless Pokémon of the Scarlet & Violet pool do what they print.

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
    ("Riolu", 0, "Pikachu"),      # Jab, against Weakness
    ("Riolu", 0, "Ralts"),        # Jab, against Resistance: 30 - 30
    ("Pidgey", 0, "Charmander"),  # Gust
], ids=["riolu_jab_weakness", "riolu_jab_resistance", "pidgey_gust"])
def test_printed_damage_after_weakness_and_resistance(attacker, index, defender):
    placed, printed = printed_attack(attacker, index, defender)
    assert placed == printed


def _lucario_table():
    table = Table()
    lucario = table.card("Lucario", ZoneType.ACTIVE_SPOT)
    table.power(lucario, 0)
    active = table.card("Charizard ex", ZoneType.ACTIVE_SPOT, owner=table.them)  # neutral to Fighting
    lapras = table.card("Lapras", ZoneType.BENCH, owner=table.them)           # 130 HP left
    pidgey = table.card("Pidgey", ZoneType.BENCH, owner=table.them, damage=3)  # 30 HP left
    return table, lucario, active, lapras, pidgey


def test_lucario_aura_sphere_also_does_30_to_a_benched_pokemon_the_player_picks():
    """Aura Sphere: "This attack also does 30 damage to 1 of your opponent's Benched Pokemon." """
    table, lucario, active, lapras, pidgey = _lucario_table()

    table.attack(0)

    assert active.state.damage_counters == 5
    assert table.choice_kind() == "aura_sphere"
    assert table.options() == [lapras.id, pidgey.id]
    assert table.state.pending_choice.callback_data["heuristic_pick"] == [pidgey.id]  # the one 30 knocks out

    table.answer([lapras.id])

    assert lapras.state.damage_counters == 3  # no Weakness or Resistance on the Bench
    assert pidgey.state.damage_counters == 3
    assert table.state.pending_choice is None


def test_lucario_aura_sphere_for_a_bot_takes_the_one_30_knocks_out():
    table, lucario, active, lapras, pidgey = _lucario_table()
    table.bot(table.me)

    table.attack(0)

    assert table.state.pending_choice is None
    assert pidgey.zone == ZoneType.GRAVEYARD
    assert table.state.players[table.me].prizes_remaining == 5


def test_lucario_aura_sphere_knockout_is_found_after_the_persons_answer():
    """A person answers after the attack; the turn's knockout check finds the Benched Pokémon."""
    table, lucario, active, lapras, pidgey = _lucario_table()
    table.card("Fighting Energy", ZoneType.LIBRARY)  # the turn's draw
    actions = iter([{"action_type": "PKM_ATTACK", "attack_index": 0, "targets": []}])

    async def act(pid, state):
        return next(actions, None)

    async def choose(pid, state):
        table.answer([pidgey.id], player=pid)

    table.turns.human_action_handler = act
    table.turns.human_choice_handler = choose

    asyncio.run(table.turns.run_turn(table.me))

    assert pidgey.zone == ZoneType.GRAVEYARD
    assert table.state.players[table.me].prizes_remaining == 5
    assert [e.payload["pokemon_id"] for e in table.logged(EventType.PKM_KNOCKOUT)] == [pidgey.id]


def test_lucario_aura_sphere_with_no_benched_pokemon_does_only_its_damage():
    table = Table()
    lucario = table.card("Lucario", ZoneType.ACTIVE_SPOT)
    table.power(lucario, 0)
    active = table.card("Charizard ex", ZoneType.ACTIVE_SPOT, owner=table.them)  # neutral to Fighting

    table.attack(0)

    assert active.state.damage_counters == 5
    assert table.state.pending_choice is None
