"""A person is asked the choices their cards give them (FIN-7 step 4).

Information Ratio Enforcer: "Counter target Order or Strategy unless its
controller pays {2}." Dark Pool Architect: "you may play a Dark Pool Order
from your hand at no cost." Dark Flow Aggregator: "place a Dark Pool Order
from your hand into the Dark Pool zone." The Black-Scholes Model: "you may pay
1 Liquidity to remove 1 Leverage counter from any Trader you control."

The engine used to answer each for the person. Each session test plays a real
match made by the match route (``tests/test_finance_human_prompts.py``'s
helpers) and answers through ``GameSession.handle_choice``. A bot seat is
answered at once with what the card always did.
"""
from __future__ import annotations

import asyncio

from src.cards.finance.fina import FINA_CARDS
from src.engine.finance import get_dark_pool, setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.game import Game
from src.engine.types import CardType, ZoneType
from tests.test_finance_human_prompts import (
    Scripted,
    _act,
    _card,
    _choosing,
    _my_turn_prompt,
    _play,
    _put,
    _trader,
    _until,
)

ASK_S = 10.0


async def _asked_a_choice(session, human, loop_task):
    """Wait until the engine asks ``human`` a choice; fail after ``ASK_S``."""
    loop = asyncio.get_running_loop()
    deadline = loop.time() + ASK_S
    while not _choosing(session, human):
        if loop_task.done():
            loop_task.result()
            raise AssertionError("the game loop ended before the human was asked")
        assert loop.time() < deadline, "the human was never asked"
        await asyncio.sleep(0.005)
    return session.get_client_state(human).pending_choice


def _labels(choice) -> list[str]:
    return [o["label"] for o in choice.options]


# --- Information Ratio Enforcer --------------------------------------------


class Enforcing(Scripted):
    """A bot seat that answers the human's first Order or Strategy with its Information Ratio Enforcer."""

    def __init__(self, enforcer_id: str):
        super().__init__()
        self.enforcer_id = enforcer_id

    def choose_response_action(self, state, player_id, top):
        if self.enforcer_id is None or top is None or top.controller == player_id:
            return None
        card, self.enforcer_id = self.enforcer_id, None
        return {"action_type": "FIN_PLAY_RESPONSE", "card_id": card, "targets": [[top.card_id]]}


def _enforced(answer):
    """The human plays an Order with 3 Liquidity; the bot's Enforcer counters it unless the human pays;
    ``answer(choice)`` gives the human's selection. Returns what resolved and the human's Liquidity."""
    seen: dict = {"resolved": []}

    def setup(session, human, bot):
        enforcer = _put(session, bot, FINA_CARDS["Information Ratio Enforcer"], ZoneType.HAND)
        session.game.turn_manager.set_ai_handler(bot, Enforcing(enforcer.id))
        session.game.state.players[bot].mana_crystals_available = 2
        seen["order"] = _put(session, human, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                                   resolve=lambda e, s: seen["resolved"].append("Quick Order") or []),
                             ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 3
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=seen["order"].id) == (True, "")
        tm = session.game.turn_manager
        await _until(loop_task, lambda: tm.fin_turn_state.pending_response_player == human
                     and len(tm.fin_stack.items) == 2, "the human was asked to respond to the Enforcer")
        assert await _act(session, human, "FIN_PASS_RESPONSE") == (True, "")
        choice = await _asked_a_choice(session, human, loop_task)
        seen["labels"] = _labels(choice)
        assert seen["resolved"] == [], "the Order resolved before the human answered"
        ok, message, _ = await session.handle_choice(choice.id, human, answer(choice))
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn again")
        seen["liquidity"] = session.game.state.players[human].mana_crystals_available
        seen["graveyard"] = list(session.game.state.zones[f"graveyard_{human}"].objects)

    _play(setup, body)
    return seen


def test_the_person_pays_two_for_the_enforcer_and_the_order_resolves():
    seen = _enforced(lambda choice: ["pay"])
    assert seen["labels"] == ["Pay 2", "Don't pay"]
    assert seen["resolved"] == ["Quick Order"]
    assert seen["liquidity"] == 1


def test_the_person_declines_and_the_order_is_countered():
    seen = _enforced(lambda choice: ["decline"])
    assert seen["resolved"] == []
    assert seen["liquidity"] == 3
    assert seen["order"].id in seen["graveyard"]


def _bot_table():
    game = Game(mode="finance")
    a, b = game.add_player("A"), game.add_player("B")
    for p in (a, b):
        setup_finance_player(game, p)
        for _ in range(5):
            _card_in(game, p, FINA_CARDS["Tick Sniper"], ZoneType.LIBRARY)
    tm = game.turn_manager
    tm.pipeline = game.pipeline
    tm.set_turn_order([a.id, b.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    return game, tm, a, b


def _card_in(game, player, card_def, zone):
    return game.create_object(name=card_def.name, owner_id=player.id, zone=zone,
                              characteristics=card_def.characteristics, card_def=card_def)


def test_a_bot_pays_two_for_the_enforcer_as_it_always_has():
    """A guard: a bot seat's answer is the card's old one, so bot games do not change."""
    resolved = []
    game, tm, a, b = _bot_table()
    order = _card_in(game, a, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                    resolve=lambda e, s: resolved.append(1) or []), ZoneType.HAND)
    enforcer = _card_in(game, b, FINA_CARDS["Information Ratio Enforcer"], ZoneType.HAND)
    tm.set_ai_handler(a.id, Scripted(plays=[order.id]))
    tm.set_ai_handler(b.id, Enforcing(enforcer.id))
    a.mana_crystals = 2  # the refill makes 3
    b.mana_crystals_available = 2
    asyncio.run(tm.run_turn(a.id))
    assert resolved == [1]
    assert enforcer.id in game.state.zones[f"graveyard_{b.id}"].objects
    assert game.state.pending_choice is None


def test_a_bots_library_search_is_answered_at_once():
    """Dark Inventory Position: "When this enters, search your Book for a Dark Pool Order and put it into
    your hand." The engine's search leaves its choice pending; a bot seat answers it before the game goes
    on, so the bot gets its Order (FIN-8's break: it stayed pending through the person's turns)."""
    game, tm, a, b = _bot_table()
    dip = _card_in(game, a, FINA_CARDS["Dark Inventory Position"], ZoneType.HAND)
    order = _card_in(game, a, FINA_CARDS["Dark Pool Flash Order"], ZoneType.LIBRARY)
    tm.set_ai_handler(a.id, Scripted(plays=[dip.id]))
    tm.set_ai_handler(b.id, Scripted())
    a.mana_crystals = 2  # the refill makes 3
    asyncio.run(tm.run_turn(a.id))
    assert dip.id in game.state.zones["battlefield"].objects
    assert game.state.pending_choice is None
    assert order.id in game.state.zones[f"hand_{a.id}"].objects


def test_a_person_with_less_than_two_liquidity_is_not_asked():
    """A guard (it passes at the base too): with 1 Liquidity there is nothing to choose."""
    resolved = []
    game, tm, a, b = _bot_table()
    order = _card_in(game, a, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                    resolve=lambda e, s: resolved.append(1) or []), ZoneType.HAND)
    enforcer = _card_in(game, b, FINA_CARDS["Information Ratio Enforcer"], ZoneType.HAND)
    tm.set_ai_handler(b.id, Enforcing(enforcer.id))
    b.mana_crystals_available = 2
    asked = []

    async def person(player_id, state):
        asked.append(player_id)
        return {"action_type": "FIN_PASS_RESPONSE"}

    async def choosing(player_id, state):
        asked.append(("choice", player_id))

    tm.human_action_handler = person
    tm.human_choice_handler = choosing
    a.mana_crystals_available = 1
    asyncio.run(tm._play_card_action(a.id, order.id, []))
    assert resolved == []
    assert ("choice", a.id) not in asked


def test_an_unpaid_enforcer_counters_its_target():
    """A person who leaves the payment unanswered (no handler to ask) has not paid."""
    resolved = []
    game, tm, a, b = _bot_table()
    order = _card_in(game, a, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                    resolve=lambda e, s: resolved.append(1) or []), ZoneType.HAND)
    enforcer = _card_in(game, b, FINA_CARDS["Information Ratio Enforcer"], ZoneType.HAND)
    tm.set_ai_handler(b.id, Enforcing(enforcer.id))
    b.mana_crystals_available = 2
    a.mana_crystals_available = 3
    asyncio.run(tm._play_card_action(a.id, order.id, []))
    assert resolved == []
    assert a.mana_crystals_available == 3


# --- Dark Pool Architect and Dark Flow Aggregator --------------------------


def _staging(name: str, orders: tuple[str, ...], answer=None):
    """The human plays ``name`` holding ``orders``; ``answer(choice)`` answers a question if one is asked."""
    seen: dict = {}

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        state = session.game.state
        state.players[human].mana_crystals_available = 9
        seen["orders"] = [_put(session, human, FINA_CARDS[o], ZoneType.HAND) for o in orders]
        card = _put(session, human, FINA_CARDS[name], ZoneType.HAND)
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=card.id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human) or _choosing(session, human),
                     "the human was asked")
        if _choosing(session, human):
            choice = session.get_client_state(human).pending_choice
            seen["labels"] = _labels(choice)
            ok, message, _ = await session.handle_choice(choice.id, human, answer(choice, seen["orders"]))
            assert ok, message
            await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        staged = get_dark_pool(state)
        seen["staged"] = state.objects[staged].name if staged else None

    _play(lambda session, human, bot: session.game.turn_manager.set_ai_handler(bot, Scripted()), body)
    return seen


def test_dark_pool_architect_asks_which_order_or_none():
    seen = _staging("Dark Pool Architect", ("Dark Pool Flash Order", "Spoofed Bid"), lambda c, orders: ["none"])
    assert seen["labels"] == ["Dark Pool Flash Order", "Spoofed Bid", "None"]
    assert seen["staged"] is None


def test_dark_pool_architect_stages_the_order_picked():
    seen = _staging("Dark Pool Architect", ("Dark Pool Flash Order", "Spoofed Bid"),
                    lambda c, orders: [orders[1].id])
    assert seen["staged"] == "Spoofed Bid"


def test_dark_flow_aggregator_stages_its_only_order_without_asking():
    seen = _staging("Dark Flow Aggregator", ("Spoofed Bid",))
    assert "labels" not in seen
    assert seen["staged"] == "Spoofed Bid"


def test_dark_flow_aggregator_asks_which_of_two_orders():
    seen = _staging("Dark Flow Aggregator", ("Dark Pool Flash Order", "Spoofed Bid"),
                    lambda c, orders: [orders[1].id])
    assert seen["labels"] == ["Dark Pool Flash Order", "Spoofed Bid"]
    assert seen["staged"] == "Spoofed Bid"


# --- The Black-Scholes Model -----------------------------------------------


def _black_scholes(answer):
    """The human controls The Black-Scholes Model and two Traders with 2 Leverage counters each; at the
    human's Pre-Market the card's question is answered with ``answer(traders)``."""
    seen: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        traders = [_put(session, human, _trader(n, 2, 4)) for n in ("Long Desk", "Short Desk")]
        for t in traders:
            t.state.counters["leverage"] = 2
        _put(session, human, FINA_CARDS["The Black-Scholes Model"])
        seen["traders"] = traders

    async def body(session, human, bot, loop_task):
        choice = await _asked_a_choice(session, human, loop_task)
        seen["labels"] = _labels(choice)
        seen["phase"] = session.game.turn_manager.fin_turn_state.phase.name
        ok, message, _ = await session.handle_choice(choice.id, human, answer(seen["traders"]))
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        seen["liquidity"] = session.game.state.players[human].mana_crystals_available
        seen["counters"] = [t.state.counters.get("leverage", 0) for t in seen["traders"]]

    _play(setup, body)
    return seen


def test_the_black_scholes_model_asks_at_pre_market_and_none_spends_nothing():
    seen = _black_scholes(lambda traders: ["none"])
    assert seen["labels"] == ["Long Desk", "Short Desk", "None"]
    assert seen["phase"] == "PRE_MARKET"
    assert seen["liquidity"] == 1
    assert seen["counters"] == [2, 2]


def test_the_black_scholes_model_pays_one_and_removes_one_counter_from_the_trader_picked():
    """The pay branch: the second Trader, not the first leveraged one the card used to take."""
    seen = _black_scholes(lambda traders: [traders[1].id])
    assert seen["liquidity"] == 0
    assert seen["counters"] == [2, 1]
