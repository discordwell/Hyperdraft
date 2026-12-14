"""Finance cards do what they print, through the real turn loop.

Every game here is two bot seats on ``FinanceTurnManager.run_turn``, the
table of ``tests/test_finance_dark_pool_orders.py``: the owner's seat plays the
listed cards from ``choose_play_action``, attacks with the listed Traders, and
records the board at each play decision. Each test names its card and the
sentence of its text it proves.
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
from src.engine.types import CardDefinition, CardType, Characteristics, EventType, ZoneType
from tests.test_finance_dark_pool_orders import _Seat, _table


class _Attacker(_Seat):
    """A bot seat that plays ``plays`` and attacks with ``attack``."""

    def __init__(self, record, plays=(), attack=(), block=None):
        super().__init__(record, plays)
        self.attack = list(attack)
        self.block = dict(block or {})

    def choose_attackers(self, state, player_id):
        return list(self.attack)

    def choose_blockers(self, state, attackers, player_id):
        return {a: b for a, b in self.block.items() if a in attackers}


def _seat(t, player, *, plays=(), attack=(), block=None) -> _Attacker:
    seat = _Attacker(t.board, plays, attack, block)
    t.tm.set_ai_handler(player.id, seat)
    if player is t.owner:
        t.owner_seat = seat
    else:
        t.opp_seat = seat
    return seat


# ---------------------------------------------------------------------------
# A card that raises is seen
# ---------------------------------------------------------------------------

def _raises(event, state):
    raise RuntimeError("the card's resolve raised")


def test_an_order_whose_resolve_raises_reaches_the_caller_of_run_turn():
    """The turn manager once wrapped a card's resolve in ``except Exception:
    pass``, so a broken card resolved as if it did nothing."""
    boom = CardDefinition(
        name="Boom Order", mana_cost="{0}",
        characteristics=Characteristics(types={CardType.FIN_ORDER}, mana_cost="{0}"),
        domain="FINA", text="", resolve=_raises,
    )
    t, _, _ = _table(order="Tick Sniper")
    order = t.game.create_object(name=boom.name, owner_id=t.owner.id, zone=ZoneType.HAND,
                                 characteristics=boom.characteristics, card_def=boom)
    t.owner_seat.plays = [order.id]

    with pytest.raises(RuntimeError, match="the card's resolve raised"):
        t.turn(t.owner)


# ---------------------------------------------------------------------------
# The two card rules: "gain N Liquidity this turn" and "with Alpha Strike"
# ---------------------------------------------------------------------------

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
