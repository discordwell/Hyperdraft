"""A person attacks with several Traders in one Trading Session.

The board sends one FIN_DECLARE_ATTACKERS naming the whole attack each time
the player marks or unmarks a Trader; the engine keeps the latest one and
runs combat with it when the Trading Session ends. Each test plays one real
turn through ``run_turn`` with a scripted ``human_action_handler``, against a
bot defender with no Trader to block with. The Traders carry no static
effects, so their power is their printed power.
"""

from __future__ import annotations

import asyncio

from src.engine.finance import setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.finance_turn import FinanceTurnManager
from src.engine.game import Game
from src.engine.queries import get_power
from src.engine.types import (
    CardDefinition, CardType, Characteristics, EventType, ZoneType,
)

END_TURN = {"action_type": "FIN_END_TURN"}


class PassBot:
    def choose_play_action(self, state, player_id):
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return []

    def choose_blockers(self, state, attacker_ids, player_id):
        return {}

    def choose_discard(self, state, player_id, hand):
        return hand[-1]


def _trader(name: str, power: int, toughness: int) -> CardDefinition:
    return CardDefinition(
        name=name,
        mana_cost="{2}",
        characteristics=Characteristics(
            types={CardType.FIN_TRADER}, power=power, toughness=toughness, mana_cost="{2}",
        ),
        domain="FINA",
        text="",
    )


def _play_turn(declarations: list[list[int]]):
    """Run the human's turn: each declaration names Traders by index, then
    CLOSE MARKET twice (ends the Trading Session, then Settlement).

    Returns (game, traders, defender, attacked ids in ATTACK_DECLARED order,
    power by Trader id read when the Trading Session ended).
    """
    game = Game(mode="finance")
    human = game.add_player("Human")
    defender = game.add_player("Bot")
    setup_finance_player(game, human)
    setup_finance_player(game, defender)
    tm = FinanceTurnManager(game.state)
    game.turn_manager = tm
    tm.set_turn_order([human.id, defender.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    tm.set_ai_handler(defender.id, PassBot())

    traders = []
    for name, power in (("North", 2), ("East", 3), ("West", 4)):
        card_def = _trader(name, power, 5)
        obj = game.create_object(
            name=name, owner_id=human.id, zone=ZoneType.BATTLEFIELD,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.summoning_sickness = False
        traders.append(obj)

    script = [
        {"action_type": "FIN_DECLARE_ATTACKERS",
         "attackers": [{"attacker_id": traders[i].id} for i in names]}
        for names in declarations
    ]
    powers: dict[str, int] = {}

    async def human_action(player_id, state):
        if script:
            return script.pop(0)
        if not powers:
            powers.update({t.id: get_power(t, state) for t in traders})
        return END_TURN

    tm.human_action_handler = human_action
    start = len(game.state.event_log)
    asyncio.run(tm.run_turn(human.id))
    attacked = [
        e.payload["attacker_id"] for e in game.state.event_log[start:]
        if e.type == EventType.ATTACK_DECLARED
    ]
    return game, traders, defender, attacked, powers


def test_one_declaration_of_three_traders_attacks_with_all_three() -> None:
    game, traders, defender, attacked, powers = _play_turn([[0, 1, 2]])

    assert attacked == [t.id for t in traders]
    assert defender.life == 30 - sum(powers[t.id] for t in traders)


def test_a_later_declaration_replaces_the_earlier_one() -> None:
    game, traders, defender, attacked, powers = _play_turn([[0, 1, 2], [1, 2]])

    assert attacked == [traders[1].id, traders[2].id]
    assert defender.life == 30 - powers[traders[1].id] - powers[traders[2].id]
    assert not traders[0].state.tapped


def test_a_trader_named_twice_attacks_once() -> None:
    game, traders, defender, attacked, powers = _play_turn([[0, 0]])

    assert attacked == [traders[0].id]
    assert defender.life == 30 - powers[traders[0].id]
