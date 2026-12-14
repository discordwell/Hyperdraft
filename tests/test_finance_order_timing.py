"""The Order timing and the one price (PLAN §3.6).

An Order is played in its controller's Trading Session or Settlement, or cast
in response to the Order or Strategy on top of the stack. A play and a
response cost the same (``FinanceTurnManager._price``). A counter needs a card
of the kind it counters on top of the stack. Spoofing Algo and OTC Behemoth,
attacking alone, stop the opponent's Orders for the rest of the turn.
Lit-Market Decoy makes one Dark Pool Order free to stage that turn.

The bot games are two bot seats on ``run_turn`` (the table of
``tests/test_finance_dark_pool_orders.py``); the person's games are real
matches made by the match route (``tests/test_finance_human_prompts.py``).
"""

from __future__ import annotations

from src.cards.finance import FINANCE_CARDS
from src.engine.finance import get_dark_pool
from src.engine.finance_turn import FinancePhase
from src.engine.types import (
    CardType,
    EventType,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    ZoneType,
    new_id,
)
from tests.test_finance_dark_pool_orders import _Seat, _table
from tests.test_finance_human_prompts import (
    Scripted,
    _act,
    _asked,
    _card,
    _my_turn_prompt,
    _play,
    _put,
    _trader,
    _until,
)


class _Responder(_Seat):
    """A bot seat that answers the first Order or Strategy cast at it with ``card``."""

    def __init__(self, record, card=None):
        super().__init__(record)
        self.card = card
        self.asked = 0

    def choose_response_action(self, state, player_id, top):
        self.asked += 1
        if self.card is None or self.card.zone != ZoneType.HAND:
            return None
        return {"action_type": "FIN_PLAY_RESPONSE", "card_id": self.card.id,
                "targets": [[top.card_id]]}


class _Attacker(_Seat):
    """A bot seat that attacks with ``attack``, then plays ``plays`` in Settlement."""

    def __init__(self, record, tm, plays=(), attack=()):
        super().__init__(record, plays)
        self.tm = tm
        self.attack = list(attack)

    def choose_play_action(self, state, player_id):
        self.seen.append(self.record())
        if self.plays and self.tm.fin_turn_state.phase == FinancePhase.SETTLEMENT:
            return {"type": "play_card", "card_id": self.plays.pop(0)}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return list(self.attack)


def _respond_with(t, name: str, liquidity: int = 5) -> tuple:
    card = t.card(t.opp, name, ZoneType.HAND)
    t.opp.mana_crystals_available = liquidity
    t.opp_seat = _Responder(t.board, card)
    t.tm.set_ai_handler(t.opp.id, t.opp_seat)
    return card, t.opp_seat


# ---------------------------------------------------------------------------
# One price for a play and a response
# ---------------------------------------------------------------------------

def _orders_cost_one_less(game, controller: str) -> None:
    """A QUERY_COST reduction: Orders ``controller`` casts cost {1} less."""
    def _filter(event, state):
        card = event.payload.get("card")
        return (event.type == EventType.QUERY_COST
                and event.payload.get("player_id") == controller
                and card is not None and CardType.FIN_ORDER in card.characteristics.types)

    def _handler(event, state):
        new = event.copy()
        new.payload["reduction"] = new.payload.get("reduction", 0) + 1
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new)

    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller=controller, priority=InterceptorPriority.QUERY,
        filter=_filter, handler=_handler, duration="forever",
    ))


def test_a_response_costs_what_a_play_costs_with_a_cost_reduction():
    """The plan's proof: a response's cost reads a cost reduction (it once
    skipped the QUERY_COST reduction a play took)."""
    t, cast, _ = _table(order="Capital Skim")  # the owner's Order, at the opponent
    bomb, seat = _respond_with(t, "Volatility Bomb", liquidity=2)  # {2}: 3 damage
    _orders_cost_one_less(t.game, t.opp.id)
    assert t.tm._play_cost(t.opp.id, bomb.id) == (1, None)

    t.turn(t.owner)

    assert seat.asked == 1
    assert bomb.zone == ZoneType.GRAVEYARD
    assert t.opp.mana_crystals_available == 1


# ---------------------------------------------------------------------------
# A counter needs something of its kind to counter
# ---------------------------------------------------------------------------

def test_information_ratio_enforcer_is_not_played_with_nothing_to_counter():
    """"Counter target Order or Strategy ...": refused on its owner's turn
    with the stack empty, and it stays in hand."""
    t, enforcer, _ = _table(order="Information Ratio Enforcer")

    t.turn(t.owner)

    assert enforcer.zone == ZoneType.HAND
    assert t.tm._play_cost(t.owner.id, enforcer.id) == (None, "Nothing to counter")


def test_information_ratio_enforcer_counters_a_strategy_cast_at_it():
    """"Counter target Order or Strategy unless its controller pays {2}.":
    its controller cannot pay, so the Strategy is countered."""
    t, strategy, floors = _table(order="Momentum Ignition", owner_floor=("Tick Sniper",))
    t.owner.mana_crystals = 2  # 3 Liquidity: Momentum Ignition {3} leaves 0
    enforcer, seat = _respond_with(t, "Information Ratio Enforcer")
    sniper = floors[t.owner.id][0]

    events = t.turn(t.owner)

    assert enforcer.zone == ZoneType.GRAVEYARD
    countered = [e.payload["card_id"] for e in events if e.type == EventType.FIN_CARD_COUNTERED]
    assert countered == [strategy.id]
    assert not [e for e in events if e.type == EventType.PT_MODIFICATION
                and e.payload.get("object_id") == sniper.id and e.payload.get("power_mod") == 2]


def test_regime_change_detection_is_refused_as_a_response_to_an_order():
    """"Counter target Strategy.": an Order on top is not a Strategy."""
    t, order, _ = _table(order="Capital Skim")
    detection, seat = _respond_with(t, "Regime Change Detection")

    events = t.turn(t.owner)

    assert seat.asked == 1
    assert detection.zone == ZoneType.HAND
    assert t.opp.mana_crystals_available == 5
    assert order.id in [e.payload["card_id"] for e in events if e.type == EventType.FIN_CARD_RESOLVED]


def test_a_counter_refusal_names_the_kind_it_counters():
    t, order, _ = _table(order="Capital Skim")
    detection = t.card(t.opp, "Regime Change Detection", ZoneType.HAND)
    glitch = t.card(t.opp, "Execution Glitch", ZoneType.HAND)
    strategy = t.card(t.owner, "Momentum Ignition", ZoneType.HAND)
    t.opp.mana_crystals_available = 5
    from src.engine.finance_stack import FinanceStackItem

    t.tm.fin_stack.push(FinanceStackItem(card_id=order.id, controller=t.owner.id))
    assert t.tm._response_cost(t.opp.id, detection.id) == (None, "Regime Change Detection counters a Strategy")
    assert t.tm._response_cost(t.opp.id, glitch.id) == (2, None)
    t.tm.fin_stack.push(FinanceStackItem(card_id=strategy.id, controller=t.owner.id))
    assert t.tm._response_cost(t.opp.id, glitch.id) == (None, "Execution Glitch counters an Order")
    assert t.tm._response_cost(t.opp.id, detection.id) == (2, None)


# ---------------------------------------------------------------------------
# "Opponent cannot play Orders": Spoofing Algo and OTC Behemoth
# ---------------------------------------------------------------------------

def test_otc_behemoth_attacking_alone_stops_the_opponents_orders_this_turn():
    """OTC Behemoth: "When this attacks alone, opponent cannot play Orders this turn." """
    t, order, floors = _table(order="Capital Skim", owner_floor=("OTC Behemoth",))
    behemoth = floors[t.owner.id][0]
    t.owner_seat = _Attacker(t.board, t.tm, plays=[order.id], attack=[behemoth.id])
    t.tm.set_ai_handler(t.owner.id, t.owner_seat)
    bomb, seat = _respond_with(t, "Volatility Bomb")

    t.turn(t.owner)

    assert order.zone == ZoneType.GRAVEYARD  # the Order was cast after the attack
    assert seat.asked == 1
    assert bomb.zone == ZoneType.HAND
    assert t.opp.mana_crystals_available == 5
    assert t.state.turn_data.get(f"fin_orders_locked_{t.opp.id}") is None  # a turn flag, gone at turn end


def test_spoofing_algo_stops_the_persons_response_until_market_close():
    """Spoofing Algo: "When this attacks alone, opponent cannot play Orders
    until Market Close." The bot's Spoofing Algo attacks alone, the bot casts
    an Order in Settlement, and the person's response is refused with the
    reason. On the bot's next turn the person responds again."""
    board: dict = {}

    def setup(session, human, bot):
        tm = session.game.turn_manager
        algo = _put(session, bot, FINANCE_CARDS["Spoofing Algo"])
        first = _put(session, bot, _card("First Order", CardType.FIN_ORDER, "{0}", resolve=lambda e, s: []),
                     ZoneType.HAND)
        second = _put(session, bot, _card("Second Order", CardType.FIN_ORDER, "{0}", resolve=lambda e, s: []),
                      ZoneType.HAND)
        board.update(algo=algo, first=first, second=second)
        seat = _SettlementBot(tm, plays=[first.id], attack=[algo.id])
        board["seat"] = seat
        tm.set_ai_handler(bot, seat)

    async def body(session, human, bot, loop_task):
        state = session.game.state
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        ok, message = await _act(session, human, "FIN_END_TURN")
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
        assert (await _act(session, human, "FIN_END_TURN"))[0]

        # The bot's turn: Spoofing Algo attacks alone; the person takes the hit.
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block")
        # Added now, so the person's own hand limit at Market Close is not in play.
        skims = [_put(session, human, FINANCE_CARDS["Capital Skim"], ZoneType.HAND) for _ in range(2)]
        assert await _act(session, human, "FIN_DECLARE_BLOCKERS") == (True, "")
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to respond")
        assert session.game.turn_manager.fin_stack.peek().card_id == board["first"].id
        state.players[human].mana_crystals_available = 5
        answer = await _act(session, human, "FIN_PLAY_RESPONSE", card_id=skims[0].id,
                            targets=[[board["first"].id]])
        assert answer == (False, "Spoofing Algo stops your Orders until Market Close")
        assert skims[0].zone == ZoneType.HAND

        # The person's own turn, then the bot's next: no lock now.
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's next turn")
        # Back to 7 cards, so no discard is asked at the person's Market Close.
        hand, library = state.zones[f"hand_{human}"], state.zones[f"library_{human}"]
        for cid in [c for c in hand.objects if c not in {k.id for k in skims}][: len(hand.objects) - 7]:
            hand.objects.remove(cid)
            library.objects.append(cid)
            state.objects[cid].zone = ZoneType.LIBRARY
        board["seat"].plays = [board["second"].id]
        board["seat"].attack = []
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to respond again")
        state.players[human].mana_crystals_available = 5
        answer = await _act(session, human, "FIN_PLAY_RESPONSE", card_id=skims[1].id,
                            targets=[[board["second"].id]])
        assert answer == (True, "")
        assert skims[1].zone == ZoneType.GRAVEYARD

    _play(setup, body)


class _SettlementBot(Scripted):
    """Scripted, but plays its cards only in Settlement, after its attack."""

    def __init__(self, tm, plays=(), attack=()):
        super().__init__(plays=plays, attack=attack)
        self.tm = tm

    def choose_play_action(self, state, player_id):
        self._called("choose_play_action")
        if self.plays and self.tm.fin_turn_state.phase == FinancePhase.SETTLEMENT:
            return {"type": "play_card", "card_id": self.plays.pop(0), "targets": []}
        return {"type": "end_phase"}


# ---------------------------------------------------------------------------
# Lit-Market Decoy
# ---------------------------------------------------------------------------

def test_lit_market_decoy_makes_one_dark_pool_order_free_that_turn():
    """Lit-Market Decoy: "Draw a card. You may play a Dark Pool Order from your
    hand this turn without paying its cost." The first Dark Pool Flash Order
    staged after it costs 0, the second costs 1."""
    t, drawn, _ = _table(order="Tick Sniper", owner_hand=("Lit-Market Decoy",
                                                            "Dark Pool Flash Order",
                                                            "Dark Pool Flash Order"))
    decoy, first, second = (t.state.objects[i] for i in t.owner_seat.plays[:3])
    t.owner_seat.plays = [decoy.id, first.id, second.id]

    t.turn(t.owner)

    liquidity = [s["liquidity"][t.owner.id] for s in t.owner_seat.seen]
    assert liquidity[:4] == [5, 4, 4, 3]  # Decoy {1}, the first Order free, the second {1}
    assert get_dark_pool(t.state) == second.id
    assert decoy.zone == ZoneType.GRAVEYARD
