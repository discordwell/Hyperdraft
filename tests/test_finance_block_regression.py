"""The Finance bot blocks.

``FinanceTurnManager._run_combat`` once called
``choose_blockers(state, opponent_id, attackers)`` while the adapter takes
``(state, attacker_ids, player_id)``. Medium raised TypeError (swallowed by
``_call_ai``), hard returned ``{}``, and easy "blocked" attacker ids made of
the player id's characters. No AI defender ever blocked an attacker.

Each test plays the attacker's turn through ``run_turn`` with the real turn
manager, combat manager and pipeline: a person declares a 3/3 attacker in
the Trading Session and swings into an AI defender holding a 1/6 wall.
"""

from __future__ import annotations

import asyncio

import pytest

from src.ai.finance_adapter import FinanceAIAdapter
from src.engine.finance import setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.finance_turn import FinanceTurnManager
from src.engine.game import Game
from src.engine.types import (
    CardDefinition, CardType, Characteristics, EventType, ZoneType,
)


def _trader(name: str, power: int, toughness: int) -> CardDefinition:
    return CardDefinition(
        name=name,
        mana_cost="{3}",
        characteristics=Characteristics(
            types={CardType.FIN_TRADER},
            power=power,
            toughness=toughness,
            mana_cost="{3}",
        ),
        domain="FINA",
        text="",
    )


def _on_battlefield(game: Game, player_id: str, card_def: CardDefinition):
    obj = game.create_object(
        name=card_def.name,
        owner_id=player_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    obj.state.summoning_sickness = False
    obj.state.tapped = False
    return obj


@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_ai_defender_blocks_with_its_wall(difficulty: str) -> None:
    game = Game(mode="finance")
    attacker_player = game.add_player("Attacker")
    defender = game.add_player("Bot")
    setup_finance_player(game, attacker_player)
    setup_finance_player(game, defender)

    tm = FinanceTurnManager(game.state)
    game.turn_manager = tm
    tm.set_turn_order([attacker_player.id, defender.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    tm.set_ai_handler(defender.id, FinanceAIAdapter(difficulty=difficulty))

    attacker = _on_battlefield(game, attacker_player.id, _trader("Raider", 3, 3))
    wall = _on_battlefield(game, defender.id, _trader("Wall", 1, 6))
    capital_before = game.state.players[defender.id].life

    # A person declares in the Trading Session's main step, then ends it and the turn.
    moves = [{"action_type": "FIN_DECLARE_ATTACKERS", "attackers": [attacker.id]}]

    async def person(player_id, state):
        return moves.pop(0) if moves else {"action_type": "FIN_END_TURN"}

    tm.human_action_handler = person
    events = asyncio.run(tm.run_turn(attacker_player.id))

    blocks = [
        (e.payload["attacker_id"], e.payload["blocker_id"])
        for e in events if e.type == EventType.BLOCK_DECLARED
    ]
    assert blocks == [(attacker.id, wall.id)]
    assert wall.state.damage == 3
    assert attacker.state.damage == 1
    assert wall.zone == ZoneType.BATTLEFIELD
    assert game.state.players[defender.id].life == capital_before
