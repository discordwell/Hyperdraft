"""Finance cards do what they print, through the real turn loop.

Every game here is two bot seats on ``FinanceTurnManager.run_turn``, the
table of ``tests/test_finance_dark_pool_orders.py``: the owner's seat plays the
listed cards from ``choose_play_action``, attacks with the listed Traders, and
records the board at each play decision. Each test names its card and the
sentence of its text it proves.
"""

from __future__ import annotations

import pytest

from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType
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
