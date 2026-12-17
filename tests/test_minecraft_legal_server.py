"""A person's Minecraft moves go through the legal-action list's one rules path.

``MinecraftTurnManager.execute_action`` is ``minecraft_legal_actions.apply`` of the move, so the moves a
person is offered and the rules a person meets are one. A person's attack declaration waits for the
defender's block: a bot defender answers at once, and a defender that is not a bot is asked. Before, the
engine blocked for every defender with the bot's choice, so an Ultra seat or a second person attacked by a
person was never asked (MC-4's brief writer; PLAN §4.7, MC-11's row).
"""
from __future__ import annotations

import asyncio

from src.ai.minecraft_adapter import MinecraftAIAdapter
from src.cards.minecraft import MINECRAFT_CARDS
from src.engine.game import Game
from src.engine.types import ZoneType


def _duel(*, bot_defends: bool):
    game = Game(mode="minecraft")
    a, d = game.add_player("A"), game.add_player("D")
    game.setup_minecraft_player(a, [])
    game.setup_minecraft_player(d, [])
    game.turn_manager.set_turn_order([a.id, d.id])
    game.state.active_player = a.id
    if bot_defends:
        game.set_ai_player(d.id)
        game.turn_manager.set_ai_handler(MinecraftAIAdapter())
    return game, a, d


def _put(game, owner, name):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(name=card.name, owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
                             characteristics=card.characteristics, card_def=card)
    obj.controller = owner.id
    obj.state.summoning_sickness = False
    return obj


def _scripted(tm, answers):
    """A person's prompt for each seat: answers ``answers[seat]`` in order and records who was asked and the
    answer the engine stored for the move before."""
    asked = []

    async def ask(pid, state):
        asked.append((pid, tm.human_action_result))
        return answers[pid].pop(0)

    tm.human_action_handler = ask
    return asked


def _attack(zombie):
    return {"action_type": "MC_DECLARE_ATTACKERS", "attackers": [{"attacker_id": zombie.id, "target_column": 0}]}


def test_a_persons_attack_asks_a_defender_that_is_not_a_bot_to_block():
    game, a, d = _duel(bot_defends=False)
    zombie, golem = _put(game, a, "Zombie"), _put(game, d, "Iron Golem")
    tm = game.turn_manager
    asked = _scripted(tm, {
        a.id: [_attack(zombie), {"action_type": "MC_END_TURN"}],
        d.id: [{"action_type": "MC_DECLARE_BLOCKERS",
                "blockers": [{"attacker_id": zombie.id, "blocker_id": golem.id}]}],
    })

    asyncio.run(tm._run_human_turn(a.id))

    assert [pid for pid, _ in asked] == [a.id, d.id, a.id]
    assert asked[1][1] == (True, "Awaiting blockers")
    assert game.state.minecraft_combat["blockers"] == [{"attacker_id": zombie.id, "blocker_id": golem.id}]
    assert d.life == 20


def test_a_persons_attack_on_a_bot_is_blocked_by_the_bot_and_answered_with_the_combat():
    game, a, d = _duel(bot_defends=True)
    zombie = _put(game, a, "Zombie")
    tm = game.turn_manager
    asked = _scripted(tm, {a.id: [_attack(zombie), {"action_type": "MC_END_TURN"}]})

    asyncio.run(tm._run_human_turn(a.id))

    assert [pid for pid, _ in asked] == [a.id, a.id]
    assert asked[1][1] == (True, "Combat resolved")
    assert game.state.minecraft_combat["phase"] == "complete"
    assert d.life == 18
