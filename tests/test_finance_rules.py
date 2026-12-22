"""The FINA card rules: "gain N Liquidity this turn" and "a Trader with Alpha Strike".

``src/cards/finance/fina/rules.py`` answers both for every card. The cards
that ask them are tested through the turn loop in
``tests/test_finance_card_fires.py``.
"""

from __future__ import annotations

import asyncio

import pytest

from src.cards.finance.fina import FINA_CARDS
from src.cards.finance.fina.rules import (
    alpha_strike_granted_key,
    gain_liquidity_this_turn,
    has_alpha_strike,
    prints_alpha_strike,
)
from src.engine.types import CardType, EventType, ZoneType
from tests.test_finance_dark_pool_orders import _table



FINA_TRADERS = sorted(n for n, cd in FINA_CARDS.items() if CardType.FIN_TRADER in cd.characteristics.types)


@pytest.mark.parametrize("name", FINA_TRADERS)
def test_a_trader_prints_alpha_strike_exactly_when_attacking_alone_gives_its_bonus(name):
    """The printed half of has_alpha_strike, read from the card's text once,
    agrees with what the card does: alone on the battlefield and declared
    attacking alone, it gets a PT_MODIFICATION tagged ``alpha_strike``."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=(name,))
    trader = floors[t.owner.id][0]
    start = len(t.state.event_log)

    asyncio.run(t.tm.finance_combat_manager.declare_attackers(t.owner.id, [trader.id]))

    bonus = [e for e in t.state.event_log[start:]
             if e.type == EventType.PT_MODIFICATION and e.payload.get("_tag") == "alpha_strike"
             and e.payload.get("object_id") == trader.id]
    assert bool(bonus) == prints_alpha_strike(trader) == has_alpha_strike(trader, t.state)


def test_off_exchange_finisher_has_alpha_strike_by_its_bonus_sentence():
    """"Alpha Strike bonus is +4/+0 for this Trader." gives it Alpha Strike."""
    assert FINA_CARDS["Off-Exchange Finisher"]._alpha_strike is True
    assert FINA_CARDS["Market Maker"]._alpha_strike is False


def test_has_alpha_strike_counts_an_attached_ticker_tape_derivative_and_a_grant():
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Market Maker", "Market Maker"))
    held, granted = floors[t.owner.id]
    assert not has_alpha_strike(held, t.state) and not has_alpha_strike(granted, t.state)

    derivative = t.card(t.owner, "Ticker Tape Derivative", ZoneType.BATTLEFIELD)
    derivative.state.attached_to = held.id
    t.state.turn_data[alpha_strike_granted_key(granted.id)] = True

    assert has_alpha_strike(held, t.state)
    assert has_alpha_strike(granted, t.state)
    assert not prints_alpha_strike(held)


def test_gain_liquidity_this_turn_goes_above_the_maximum_until_the_next_refill():
    t, _, _ = _table(order="Tick Sniper")
    t.owner.mana_crystals = t.owner.mana_crystals_available = 5

    gain_liquidity_this_turn(t.state, t.owner.id, 2)

    assert (t.owner.mana_crystals_available, t.owner.mana_crystals) == (7, 5)
