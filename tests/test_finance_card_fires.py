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
from src.engine.finance import get_dark_pool
from src.engine.types import CardDefinition, CardType, Characteristics, Event, EventType, ZoneType
from tests.test_finance_dark_pool_orders import _Seat, _table
from tests.test_finance_human_prompts import (
    Scripted,
    _act,
    _asked,
    _card,
    _choosing,
    _end_my_turn,
    _my_turn_prompt,
    _play,
    _put,
    _trader,
    _until,
)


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


# ---------------------------------------------------------------------------
# Combat fights the attackers the combat manager took
# ---------------------------------------------------------------------------

def test_a_bot_attacker_that_cannot_attack_or_is_named_twice_deals_its_damage_at_most_once():
    """A bot names a tapped Trader of its own, and another Trader twice: the
    tapped one deals nothing, the other deals its damage once."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Order Router", "Speed Advantage Desk"))
    tapped, twice = floors[t.owner.id]  # 2/4 and 3/3
    seat = _seat(t, t.owner, attack=[tapped.id, twice.id, twice.id])
    seat.record = lambda: setattr(tapped.state, "tapped", True) or t.board()  # tapped after Pre-Market
    life = t.opp.life

    events = t.turn(t.owner)

    declared = [e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED]
    assert declared == [twice.id]
    # Alone, so Speed Advantage Desk ("Alpha Strike.") hits for 3 + 3.
    assert life - t.opp.life == 6
    assert seat.attack == [tapped.id, twice.id, twice.id]


def test_crossed_markets_target_cannot_block_and_the_person_is_told_why():
    """Crossed Market: "target Trader cannot attack or block this turn." """
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Tick Sniper",), opp_floor=("Order Router",))
    raider, wall = floors[t.owner.id][0], floors[t.opp.id][0]
    t.state.turn_data[f"fin_cant_block_{wall.id}"] = True
    t.state.turn_data[f"fin_cant_attack_{raider.id}"] = True

    cm = t.tm.finance_combat_manager
    assert wall.id not in cm.get_legal_blockers(t.opp.id, [raider.id])
    assert raider.id not in cm.get_legal_attackers(t.owner.id)
    t.tm.fin_turn_state.phase = t.tm.fin_turn_state.phase.TRADING_SESSION
    assert t.tm._attack_refusal(t.owner.id, [raider.id]) == "Tick Sniper cannot attack this turn"
    assert t.tm._trader_refusal(wall.id, t.opp.id, attacking=False) == "Order Router cannot block this turn"


# ---------------------------------------------------------------------------
# Momentum Ignition
# ---------------------------------------------------------------------------

def test_momentum_ignition_makes_every_able_trader_attack_and_pumps_only_alpha_strike():
    """Momentum Ignition: "Each of your Traders attacks this turn if able.
    Traders with Alpha Strike get +2/+0 until Market Close." The bot declares
    no attack; Tick Sniper (Alpha Strike) and Market Maker (none) attack."""
    t, ignition, floors = _table(order="Momentum Ignition", owner_floor=("Tick Sniper", "Market Maker"))
    sniper, maker = floors[t.owner.id]
    life = t.opp.life

    events = t.turn(t.owner)

    declared = [e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED]
    assert sorted(declared) == sorted([sniper.id, maker.id])
    pumped = [e.payload["object_id"] for e in events
              if e.type == EventType.PT_MODIFICATION and e.payload.get("power_mod") == 2]
    assert pumped == [sniper.id]
    # Two attackers, so no Alpha Strike bonus: Tick Sniper 2 + 2, Market Maker 2.
    assert life - t.opp.life == 6


# ---------------------------------------------------------------------------
# Rebalancing Halt: "Tap target Trader. Draw a card."
# ---------------------------------------------------------------------------

def test_a_bots_rebalancing_halt_taps_the_opponents_strongest_untapped_trader():
    """A bot is asked nothing: it taps its heuristic pick, the opponent's
    untapped Trader with the highest power, and draws."""
    t, halt, floors = _table(order="Rebalancing Halt", owner_floor=("Market Maker",),
                             opp_floor=("Tick Sniper", "Speed Advantage Desk", "Nanosecond Assassin"))
    sniper, desk, assassin = floors[t.opp.id]
    assassin.state.tapped = True  # 5 power, but already tapped
    hand = len(t.zone_ids("hand", t.owner))

    t.turn(t.owner)

    assert t.state.pending_choice is None
    assert desk.state.tapped and not sniper.state.tapped
    assert halt.zone == ZoneType.GRAVEYARD
    # Research drew Halt and it was played; Halt drew one more.
    assert len(t.zone_ids("hand", t.owner)) == hand + 1


def test_rebalancing_halts_target_cannot_attack_that_turn():
    """The plan's proof, through a person's session. The bot casts an Order;
    the person responds with Rebalancing Halt; the choice lists the Traders;
    the person picks the bot's Raider; the bot's attack naming it deals no
    damage from it; the person drew 1."""
    board: dict = {}

    def setup(session, human, bot):
        raider = _put(session, bot, _trader("Raider", 4, 5))
        order = _put(session, bot, _card("Quick Order", CardType.FIN_ORDER, "{0}", resolve=lambda e, s: []),
                     ZoneType.HAND)
        board.update(raider=raider, order=order)
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[order.id], attack=[raider.id]))

    async def body(session, human, bot, loop_task):
        state = session.game.state
        raider, order = board["raider"], board["order"]
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to respond")
        halt = _put(session, human, FINA_CARDS["Rebalancing Halt"], ZoneType.HAND)
        state.players[human].mana_crystals_available = 2
        hand = len(state.zones[f"hand_{human}"].objects)
        life = state.players[human].life

        answer = await _act(session, human, "FIN_PLAY_RESPONSE", card_id=halt.id, targets=[[order.id]])
        assert answer == (True, "")
        await _until(loop_task, lambda: _choosing(session, human), "the human was asked for Halt's target")
        choice = session.get_client_state(human).pending_choice
        assert [o["id"] for o in choice.options] == [raider.id]
        ok, message, _ = await session.handle_choice(choice.id, human, [raider.id])
        assert ok, message

        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's next turn")
        assert halt.zone == ZoneType.GRAVEYARD
        assert state.players[human].life == life
        attacks = [e for e in state.event_log
                   if e.type == EventType.ATTACK_DECLARED and e.payload.get("attacker_id") == raider.id]
        assert attacks == []
        # Halt left the hand and drew 1; this turn's Research drew 1 more.
        assert len(state.zones[f"hand_{human}"].objects) == hand - 1 + 1 + 1

    _play(setup, body)


# ---------------------------------------------------------------------------
# "Gain N Liquidity this turn" goes above the maximum
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("asset,gain", [
    ("Sharpe Ratio Monitor", 1), ("Systematic Alpha Engine", 2), ("Quant Lab", 2),
])
def test_a_pre_market_liquidity_asset_gives_its_liquidity_after_the_refill(asset, gain):
    """"At the start of your Pre-Market, if you control more Traders than your
    opponent, gain N Liquidity this turn." The refill comes first; the gain
    was once capped at the maximum it had just reached."""
    t, _, _ = _table(order="Tick Sniper", owner_floor=(asset, "Statistical Arb Clerk", "Risk Manager"))

    t.turn(t.owner)

    first = t.owner_seat.seen[0]
    assert (first["liquidity"][t.owner.id], first["max_liquidity"][t.owner.id]) == (5 + gain, 5)


def test_dark_pool_architect_sends_the_order_it_pushes_out_to_its_owners_graveyard():
    """Dark Pool Architect: "When this enters, you may play a Dark Pool Order
    from your hand at no cost." The staged Order it replaces in the one slot
    goes to its owner's graveyard through a ZONE_CHANGE."""
    t, architect, _ = _table(order="Dark Pool Architect", owner_hand=("Iceberg Order", "Dark Pool Flash Order"))
    iceberg, flash = (t.state.objects[i] for i in t.owner_seat.plays[:2])
    t.owner_seat.plays = [iceberg.id, architect.id]
    t.owner.mana_crystals = 9  # 10 Liquidity: Iceberg {1}, Architect {5}

    events = t.turn(t.owner)

    assert get_dark_pool(t.state) == flash.id
    assert iceberg.id in t.zone_ids("graveyard", t.owner) and iceberg.zone == ZoneType.GRAVEYARD
    moved = [e for e in events if e.type == EventType.ZONE_CHANGE and e.payload["object_id"] == iceberg.id]
    assert [e.payload["reason"] for e in moved] == ["dark_pool_pushed_out"]
    assert t.state.turn_data[f"fin_dp_played_{t.owner.id}"] == 2


# ---------------------------------------------------------------------------
# "With Alpha Strike": HFT Feed Colocation, Low-Latency Strike, Ticker Tape
# Derivative, Direct Market Access
# ---------------------------------------------------------------------------

def test_hft_feed_colocation_boosts_only_traders_with_alpha_strike():
    """HFT Feed Colocation: "Static: your Traders with Alpha Strike get +1/+0." """
    t, _, floors = _table(order="Tick Sniper",
                          owner_floor=("HFT Feed Colocation", "Market Maker", "Retail Flow Chaser"))
    _, maker, chaser = floors[t.owner.id]

    t.turn(t.owner)

    first = t.owner_seat.seen[0]["power"]
    assert (first[maker.id], first[chaser.id]) == (2, 1 + 1)


def test_low_latency_strike_readies_only_traders_with_alpha_strike():
    """Low-Latency Strike: "Each of your Traders with Alpha Strike may attack
    this turn even if they have summoning sickness." Both enter this turn."""
    t, strike, _ = _table(order="Low-Latency Strike", owner_hand=("Retail Flow Chaser", "Market Maker"))
    chaser, maker = (t.state.objects[i] for i in t.owner_seat.plays[:2])
    _seat(t, t.owner, plays=[chaser.id, maker.id, strike.id], attack=[chaser.id, maker.id])

    events = t.turn(t.owner)

    declared = [e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED]
    assert declared == [chaser.id]


def test_ticker_tape_derivative_does_not_double_alpha_strike():
    """Ticker Tape Derivative: "Attach to a Trader: it gains Alpha Strike."
    Flash Crash Bot (2/1, Alpha Strike) carrying it attacks alone for 2 + 3."""
    t, derivative, floors = _table(order="Ticker Tape Derivative", owner_floor=("Flash Crash Bot",))
    bot = floors[t.owner.id][0]
    _seat(t, t.owner, plays=[derivative.id], attack=[bot.id])
    life = t.opp.life

    t.turn(t.owner)

    assert derivative.state.attached_to == bot.id
    assert life - t.opp.life == 5


def test_ticker_tape_derivative_gives_a_trader_without_alpha_strike_its_bonus():
    """On Market Maker (2/2, no Alpha Strike) it gains Alpha Strike: 2 + 3 alone."""
    t, derivative, floors = _table(order="Ticker Tape Derivative", owner_floor=("Market Maker",))
    maker = floors[t.owner.id][0]
    _seat(t, t.owner, plays=[derivative.id], attack=[maker.id])
    life = t.opp.life

    t.turn(t.owner)

    assert derivative.state.attached_to == maker.id
    assert has_alpha_strike(maker, t.state)
    assert life - t.opp.life == 5


def test_direct_market_access_lasts_while_it_is_in_play():
    """Direct Market Access: "Static: your Alpha Strike bonus is +4/+0 instead
    of +3/+0." The turn after it entered, Retail Flow Chaser (1/2) alone deals
    1 + 4; after it left, 1 + 3."""
    t, access, floors = _table(order="Direct Market Access", owner_floor=("Retail Flow Chaser",))
    chaser = floors[t.owner.id][0]
    t.turn(t.owner)
    t.turn(t.opp)
    assert access.zone == ZoneType.BATTLEFIELD
    _seat(t, t.owner, attack=[chaser.id])

    life = t.opp.life
    t.turn(t.owner)
    assert life - t.opp.life == 5

    t.turn(t.opp)
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": access.id}))
    assert access.zone == ZoneType.GRAVEYARD
    life = t.opp.life
    t.turn(t.owner)
    assert life - t.opp.life == 4
