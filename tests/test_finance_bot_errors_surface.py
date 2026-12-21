"""An error inside a Finance bot call or a combat-manager call reaches the
caller of ``FinanceTurnManager.run_turn``.

The turn manager once called the bot through ``_call_ai``, which retried a
call that raised ``TypeError`` with two arguments and then turned any error
into ``None``, and the combat manager through ``_invoke_combat``, which turned
any error into ``[]``. ``_poll_response`` turned a bot's response error into a
pass. So a broken bot played on as if it had passed: the swapped
``choose_blockers`` arguments hid that way from every difficulty until FIN-1.

Each case plays one real turn in which every call site is reached (the
``none`` case checks that), with one stub method raising ``TypeError``.
"""

from __future__ import annotations

import asyncio

import pytest

from src.engine.finance import setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.finance_turn import FinanceTurnManager
from src.engine.game import Game
from src.engine.types import (
    CardDefinition, CardType, Characteristics, EventType, ZoneType,
)

BOT_SITES = [
    "choose_play_action",
    "choose_attackers",
    "choose_blockers",
    "choose_discard",
    "choose_response_action",
]


def _card(name: str, card_type: CardType, cost: str, power=None, toughness=None, **extra):
    return CardDefinition(
        name=name,
        mana_cost=cost,
        characteristics=Characteristics(
            types={card_type}, power=power, toughness=toughness, mana_cost=cost,
        ),
        domain="FINA",
        text="",
        **extra,
    )


class StubBot:
    """Plays its listed cards, attacks and blocks as told; raises at one site."""

    def __init__(self, raises: str, plays=(), attack=(), block=None):
        self.raises = raises
        self.plays = list(plays)
        self.attack = list(attack)
        self.block = dict(block or {})
        self.calls: list[str] = []

    def _enter(self, site: str) -> None:
        self.calls.append(site)
        if site == self.raises:
            raise TypeError(f"boom from {site}")

    def choose_play_action(self, state, player_id):
        self._enter("choose_play_action")
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0), "targets": []}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        self._enter("choose_attackers")
        return list(self.attack)

    def choose_blockers(self, state, attacker_ids, player_id):
        self._enter("choose_blockers")
        return dict(self.block)

    def choose_discard(self, state, player_id, hand):
        self._enter("choose_discard")
        return hand[-1]

    def choose_response_action(self, state, player_id, top_of_stack):
        self._enter("choose_response_action")
        return None


class RaisingCombatManager(FinanceCombatManager):
    async def declare_blockers(self, player_id, blocks):
        raise TypeError("boom from declare_blockers")


def _turn(raises: str):
    """One turn for bot A: it casts an Order (B may respond), attacks with a
    3/3 into B's 1/6 wall (B blocks), and ends Market Close with 8 cards."""
    game = Game(mode="finance")
    a = game.add_player("A")
    b = game.add_player("B")
    setup_finance_player(game, a)
    setup_finance_player(game, b)
    tm = FinanceTurnManager(game.state)
    game.turn_manager = tm
    tm.set_turn_order([a.id, b.id])
    manager = RaisingCombatManager if raises == "declare_blockers" else FinanceCombatManager
    tm.finance_combat_manager = manager(game.state, game.pipeline)

    def place(owner, card_def, zone):
        obj = game.create_object(
            name=card_def.name, owner_id=owner.id, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.summoning_sickness = False
        return obj

    raider = place(a, _card("Raider", CardType.FIN_TRADER, "{3}", 3, 3), ZoneType.BATTLEFIELD)
    wall = place(b, _card("Wall", CardType.FIN_TRADER, "{3}", 1, 6), ZoneType.BATTLEFIELD)
    order = place(a, _card("Quick Order", CardType.FIN_ORDER, "{0}", resolve=lambda event, state: []),
                  ZoneType.HAND)
    for i in range(8):
        place(a, _card(f"Filler {i}", CardType.FIN_TRADER, "{9}", 1, 1), ZoneType.HAND)

    bot_a = StubBot(raises, plays=[order.id], attack=[raider.id])
    bot_b = StubBot(raises, block={raider.id: wall.id})
    tm.set_ai_handler(a.id, bot_a)
    tm.set_ai_handler(b.id, bot_b)
    return game, tm, a, bot_a, bot_b


@pytest.mark.parametrize("site", BOT_SITES + ["declare_blockers"])
def test_type_error_reaches_the_caller_of_run_turn(site: str) -> None:
    game, tm, a, _, _ = _turn(raises=site)
    with pytest.raises(TypeError, match=f"boom from {site}"):
        asyncio.run(tm.run_turn(a.id))


def test_none_case_reaches_every_call_site() -> None:
    game, tm, a, bot_a, bot_b = _turn(raises="none")
    asyncio.run(tm.run_turn(a.id))

    assert set(bot_a.calls + bot_b.calls) == set(BOT_SITES)
    types = [e.type for e in game.state.event_log]
    assert EventType.FIN_CARD_RESOLVED in types
    assert EventType.BLOCK_DECLARED in types
    assert EventType.DISCARD in types
