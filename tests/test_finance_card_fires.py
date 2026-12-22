"""Finance cards do what they print, through the real turn loop.

Every game here is two bot seats on ``FinanceTurnManager.run_turn``, the
table of ``tests/test_finance_dark_pool_orders.py``: the owner's seat plays the
listed cards from ``choose_play_action``, attacks with the listed Traders, and
records the board at each play decision. Each test names its card and the
sentence of its text it proves.
"""

from __future__ import annotations

import pytest

from src.cards.finance import FINANCE_CARDS
from src.cards.finance.fina import FINA_CARDS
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


def test_a_bots_rebalancing_halt_with_no_opposing_trader_taps_its_own_weakest():
    """With no opposing Trader, the target must be one of the bot's own: it taps
    its weakest and keeps its strongest ready, and draws. (FIN-6's verifier: the
    bot tapped its own strongest untapped Trader.)"""
    t, halt, floors = _table(order="Rebalancing Halt", owner_floor=("Nanosecond Assassin", "Market Maker"))
    assassin, maker = floors[t.owner.id]
    hand = len(t.zone_ids("hand", t.owner))

    t.turn(t.owner)

    assert t.state.pending_choice is None and halt.zone == ZoneType.GRAVEYARD
    assert maker.state.tapped and not assassin.state.tapped
    assert len(t.zone_ids("hand", t.owner)) == hand + 1


def test_a_bots_rebalancing_halt_with_no_opposing_trader_picks_its_own_tapped_trader():
    """A Trader that is already tapped loses nothing to the tap, so a bot with
    no opposing Trader to aim at picks its own tapped one first."""
    from src.cards.finance.fina.quant import REBALANCING_HALT

    t, _halt, floors = _table(order="Rebalancing Halt", owner_floor=("Market Maker", "Nanosecond Assassin"))
    maker, assassin = floors[t.owner.id]
    assassin.state.tapped = True
    t.tm.set_ai_player(t.owner.id)
    cast = Event(type=EventType.FIN_PLAY_CARD, payload={"controller": t.owner.id, "source_id": "halt"},
                 source="halt", controller=t.owner.id)
    taps = [e.payload["object_id"] for e in REBALANCING_HALT.resolve(cast, t.state) if e.type == EventType.TAP]
    assert taps == [assassin.id]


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


def test_exposure_manager_gains_a_liquidity_above_the_maximum_when_a_leverage_counter_leaves():
    """Exposure Manager: "When any Leverage counter is removed from a Trader you
    control, gain 1 Liquidity." Theta Decay Trader sheds one at the start of the
    Pre-Market, after the refill to 5 of 5: the gain goes to 6."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Exposure Manager", "Theta Decay Trader"))
    _, theta = floors[t.owner.id]
    theta.state.counters["leverage"] = 2

    t.turn(t.owner)

    first = t.owner_seat.seen[0]
    assert (first["liquidity"][t.owner.id], first["max_liquidity"][t.owner.id]) == (6, 5)


def test_signal_processing_rigs_arbitrage_gains_a_liquidity_above_the_maximum_and_heals_its_host():
    """Signal Processing Rig: "Attach to a Trader: it gains Arbitrage 1. When
    Arbitrage triggers, remove 1 damage from it." Leading in Traders at the start
    of the Pre-Market, after the refill to 5 of 5, the gain goes to 6, and the
    host loses 1 damage."""
    t, _, floors = _table(order="Tick Sniper",
                          owner_floor=("Signal Processing Rig", "Statistical Arb Clerk", "Risk Manager"))
    rig, clerk, _ = floors[t.owner.id]
    rig.state.attached_to = clerk.id
    clerk.state.damage = 1

    t.turn(t.owner)

    first = t.owner_seat.seen[0]
    assert (first["liquidity"][t.owner.id], first["max_liquidity"][t.owner.id]) == (6, 5)
    assert clerk.state.damage == 0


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


# ---------------------------------------------------------------------------
# Unblocked damage to Capital Reserve, and Bandwidth Predator's freeze
# ---------------------------------------------------------------------------

def _hand(t, player) -> int:
    return len(t.zone_ids("hand", player))


@pytest.mark.parametrize("blocked", [False, True], ids=["unblocked", "blocked"])
def test_front_running_algo_draws_on_an_unblocked_hit(blocked):
    """Front-Running Algo: "When this deals unblocked damage to Capital
    Reserve, draw a card." """
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Front-Running Algo",),
                          opp_floor=("Order Router",))
    algo, router = floors[t.owner.id][0], floors[t.opp.id][0]
    _seat(t, t.owner, attack=[algo.id])
    _seat(t, t.opp, block={algo.id: router.id} if blocked else None)
    hand = _hand(t, t.owner)

    t.turn(t.owner)

    # Research draws 1 and the seat plays nothing; the hit draws 1 more.
    assert _hand(t, t.owner) == hand + 1 + (0 if blocked else 1)


@pytest.mark.parametrize("alone", [True, False], ids=["alone", "with another"])
def test_latency_arbitrageur_deals_one_more_attacking_alone(alone):
    """Latency Arbitrageur (3/2): "When this attacks alone and deals unblocked
    damage, it deals 1 additional damage." Alone: 3 + 3 + 1. With Tick Sniper:
    3, plus the Sniper's 2."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Latency Arbitrageur", "Tick Sniper"))
    arb, sniper = floors[t.owner.id]
    _seat(t, t.owner, attack=[arb.id] if alone else [arb.id, sniper.id])
    life = t.opp.life

    t.turn(t.owner)

    assert life - t.opp.life == (7 if alone else 3 + 2)


@pytest.mark.parametrize("alone", [True, False], ids=["alone", "with another"])
def test_fill_or_kill_executor_gains_two_liquidity_alone_and_unblocked(alone):
    """Fill-or-Kill Executor: "When this attacks alone and is not blocked,
    gain 2 Liquidity this turn." The owner has 5 of 5 at the attack."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Fill-or-Kill Executor", "Tick Sniper"))
    executor, sniper = floors[t.owner.id]
    seat = _seat(t, t.owner, attack=[executor.id] if alone else [executor.id, sniper.id])

    t.turn(t.owner)

    settlement = seat.seen[-1]  # the first play decision after combat
    assert settlement["liquidity"][t.owner.id] == 5 + (2 if alone else 0)


def test_a_trader_bandwidth_predator_damaged_stays_tapped_through_one_pre_market():
    """Bandwidth Predator: "When this deals damage to a Trader, that Trader does
    not untap next Pre-Market." It attacks with Tick Sniper, Risk Manager
    blocks it and takes damage, and is tapped (as if it had attacked): it stays
    tapped at its controller's next Pre-Market and untaps at the one after."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Bandwidth Predator", "Tick Sniper"),
                          opp_floor=("Risk Manager",))
    predator, sniper = floors[t.owner.id]
    manager = floors[t.opp.id][0]
    _seat(t, t.owner, attack=[predator.id, sniper.id])
    _seat(t, t.opp, block={predator.id: manager.id})

    t.turn(t.owner)
    assert manager.state.damage == 1  # 2 power, Risk Manager prevents 1 as it blocks
    manager.state.tapped = True

    t.turn(t.opp)
    assert manager.state.tapped
    _seat(t, t.owner)
    t.turn(t.owner)
    t.turn(t.opp)
    assert not manager.state.tapped


def test_co_location_master_cycle_draws_when_it_hits_alone():
    """Co-Location Master Cycle: "When this attacks alone and damages a Capital
    Reserve, draw a card." (No served deck holds it; it shares the trigger.)"""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Co-Location Master Cycle",))
    cycle = floors[t.owner.id][0]
    _seat(t, t.owner, attack=[cycle.id])
    hand = _hand(t, t.owner)

    t.turn(t.owner)

    assert _hand(t, t.owner) == hand + 1 + 1


def test_covered_call_gains_one_when_its_trader_hits_unblocked():
    """Covered Call: "Attach to a Trader: it gets +1/+0 and, when it attacks
    unblocked, gain 1 Liquidity." (No served deck holds it.) Played this turn,
    it attaches to Market Maker, which then attacks."""
    t, call, floors = _table(order="Covered Call", owner_floor=("Market Maker",))
    maker = floors[t.owner.id][0]
    seat = _seat(t, t.owner, plays=[call.id], attack=[maker.id])

    t.turn(t.owner)

    assert call.state.attached_to == maker.id
    before, after = seat.seen[1], seat.seen[-1]  # after the play; the first decision after combat
    assert after["liquidity"][t.owner.id] == before["liquidity"][t.owner.id] + 1


# ---------------------------------------------------------------------------
# FINM All-In, and an entry trigger that readies a Trader
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("liquidity,dealt", [(2, 2 + 2), (5, 0)], ids=["no Liquidity left", "Liquidity left"])
def test_all_in_trader_entering_with_no_liquidity_left_attacks_that_turn_with_its_bonus(liquidity, dealt):
    """All-In Specialist ({2}, 2 power): "All-In 2. When this enters with no
    Liquidity remaining, it gets +2/+0 until Market Close and can attack this
    turn." With 2 Liquidity it empties the pool and hits for 4; with 5 it
    cannot attack and gets nothing."""
    t, _, _ = _table(order="Tick Sniper", owner_hand=("All-In Specialist",))
    specialist = t.state.objects[t.owner_seat.plays[0]]
    t.owner.mana_crystals = liquidity - 1  # the refill adds 1
    _seat(t, t.owner, plays=[specialist.id], attack=[specialist.id])
    life = t.opp.life

    events = t.turn(t.owner)

    assert specialist.zone == ZoneType.BATTLEFIELD
    declared = [e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED]
    assert declared == ([specialist.id] if dealt else [])
    assert life - t.opp.life == dealt
    pumped = [e for e in events if e.type == EventType.PT_MODIFICATION and e.payload.get("_tag") == "finm_all_in"]
    assert len(pumped) == (1 if dealt else 0)


def test_colocation_server_attacks_the_turn_it_enters():
    """Colocation Server: "Summoning sickness does not apply to this Trader."
    (No served deck holds it.) Its entry trigger readies it; the turn manager
    no longer marks it sick again after its entry."""
    t, server, _ = _table(order="Colocation Server")
    _seat(t, t.owner, plays=[server.id], attack=[server.id])
    life = t.opp.life

    t.turn(t.owner)

    assert life - t.opp.life == 2 + 3


# ---------------------------------------------------------------------------
# Cards no served deck holds (FIN-6 step 9): fixed by a rule a served card
# also needs, or retexted to what they do
# ---------------------------------------------------------------------------

class _RespondOnce(_Seat):
    """Answers the first Order or Strategy cast at it with ``card``, targeting the stack."""

    def __init__(self, record, card):
        super().__init__(record)
        self.card = card

    def choose_response_action(self, state, player_id, top):
        if self.card.zone != ZoneType.HAND:
            return None
        return {"action_type": "FIN_PLAY_RESPONSE", "card_id": self.card.id, "targets": [[top.card_id]]}


def _respond(t, player, name: str, liquidity: int = 5):
    card = t.card(player, name, ZoneType.HAND)
    player.mana_crystals_available = liquidity
    seat = _RespondOnce(t.board, card)
    t.tm.set_ai_handler(player.id, seat)
    return card


def test_sub_penny_intercept_shrinks_an_opposing_trader_until_market_close():
    """Sub-Penny Intercept: "Target Trader gets -2/-0 until Market Close."
    (Retexted: it once named an attacking Trader, and none attacks while an
    Order can be cast.)"""
    t, intercept, floors = _table(order="Sub-Penny Intercept", opp_floor=("Tick Sniper", "Speed Advantage Desk"))
    sniper, desk = floors[t.opp.id]

    t.turn(t.owner)

    after = t.owner_seat.seen[1]["power"]
    assert (after[sniper.id], after[desk.id]) == (2, 3 - 2)
    assert FINA_CARDS["Sub-Penny Intercept"].text == "Target Trader gets -2/-0 until Market Close."


def test_efficient_frontier_prevents_all_damage_to_its_trader_this_turn():
    """Efficient Frontier: "Prevent all damage to target Trader you control
    this turn." Its Market Maker attacks into a 3-power blocker and takes 0."""
    t, frontier, floors = _table(order="Efficient Frontier", owner_floor=("Market Maker",),
                                 opp_floor=("Speed Advantage Desk",))
    maker, desk = floors[t.owner.id][0], floors[t.opp.id][0]
    _seat(t, t.owner, plays=[frontier.id], attack=[maker.id])
    _seat(t, t.opp, block={maker.id: desk.id})

    t.turn(t.owner)

    assert maker.zone == ZoneType.BATTLEFIELD and maker.state.damage == 0
    assert desk.state.damage == 2


def test_cancel_order_cast_in_response_keeps_a_trader_from_attacking():
    """Cancel Order: "Target Trader cannot attack this turn." Cast in response
    to the opponent's Order in their Trading Session, it stops their Desk."""
    t, order, floors = _table(order="Capital Skim", owner_floor=("Speed Advantage Desk",))
    desk = floors[t.owner.id][0]
    _seat(t, t.owner, plays=[order.id], attack=[desk.id])
    cancel = _respond(t, t.opp, "Cancel Order")
    life = t.opp.life

    events = t.turn(t.owner)

    assert cancel.zone == ZoneType.GRAVEYARD
    assert [e for e in events if e.type == EventType.ATTACK_DECLARED] == []
    assert t.opp.life == life - 1  # Capital Skim's 1 only


def test_pre_market_raid_is_cast_only_in_response_in_the_opponents_trading_session():
    """Pre-Market Raid: "During opponent's Trading Session only: deal 1 damage
    to target Trader." Refused as a play; cast in response to the opponent's
    Order in their Trading Session, it deals 1."""
    t, order, floors = _table(order="Capital Skim", owner_floor=("Order Router",))
    router = floors[t.owner.id][0]
    raid = _respond(t, t.opp, "Pre-Market Raid")
    assert t.tm._play_cost(t.opp.id, raid.id) == (None, "Pre-Market Raid is cast in the opponent's Trading Session")

    t.turn(t.owner)

    assert raid.zone == ZoneType.GRAVEYARD
    assert router.state.damage == 1


def test_capital_structure_arb_places_three_leverage_counters():
    """Capital Structure Arb: "Place 3 Leverage counters on target Trader you
    control." (Retexted without "It also gets Arbitrage 2 until Market Close.":
    Arbitrage acts only as a Trader enters.)"""
    t, arb, floors = _table(order="Capital Structure Arb", owner_floor=("Market Maker",))
    maker = floors[t.owner.id][0]

    t.turn(t.owner)

    assert maker.state.counters.get("leverage") == 3
    assert FINANCE_CARDS["Capital Structure Arb"].text == "Place 3 Leverage counters on target Trader you control."


def test_machine_learning_optimizer_draws_for_each_arbitrage_trigger_this_game():
    """Machine Learning Optimizer: "Arbitrage 3. When this enters, draw cards
    equal to your Arbitrage triggers this game (maximum 4)." A Clerk's
    Arbitrage paid on an earlier turn, and its own pays as it enters: 2."""
    t, optimizer, _ = _table(order="Machine Learning Optimizer", owner_hand=("Statistical Arb Clerk",))
    clerk = t.state.objects[t.owner_seat.plays[0]]
    _seat(t, t.owner, plays=[clerk.id])
    t.turn(t.owner)
    t.turn(t.opp)
    t.owner.mana_crystals = 9
    _seat(t, t.owner, plays=[optimizer.id])
    hand = _hand(t, t.owner)

    t.turn(t.owner)

    # Research drew 1, the Optimizer left the hand, its trigger drew 2.
    assert optimizer.zone == ZoneType.BATTLEFIELD
    assert _hand(t, t.owner) == hand + 1 - 1 + 2


def test_dark_liquidity_surge_counts_dark_pool_triggers_from_earlier_turns():
    """Dark Liquidity Surge: "Gain 2 Liquidity for each Dark Pool Order that
    has triggered this game (maximum 6)." The count once was wiped each turn.
    Payment for Order Flow fires on its owner's third turn; two turns later the
    Surge gives 2."""
    t, payment, _ = _table(order="Payment for Order Flow", owner_hand=("Dark Liquidity Surge",))
    surge = t.state.objects[t.owner_seat.plays[0]]
    _seat(t, t.owner, plays=[payment.id])
    t.turn(t.owner)
    t.turn(t.opp)
    _seat(t, t.owner)
    t.turn(t.owner)  # Payment for Order Flow fires here
    t.turn(t.opp)
    seat = _seat(t, t.owner, plays=[surge.id])

    t.turn(t.owner)

    before, after = seat.seen[0]["liquidity"][t.owner.id], seat.seen[1]["liquidity"][t.owner.id]
    assert after == before - 4 + 2


def test_rho_leverage_amplifier_grows_the_trader_it_is_attached_to():
    """Rho Leverage Amplifier: "Attach to a Trader: it gets +1/+1 for each Dark
    Pool Order that has triggered this game (maximum +4/+4)." It read its host
    from a turn_data key nothing wrote."""
    t, rho, floors = _table(order="Rho Leverage Amplifier", owner_floor=("Market Maker",))
    maker = floors[t.owner.id][0]
    t.state.turn_data[f"fin_dp_triggered_{t.owner.id}"] = 2
    seat = _seat(t, t.owner, plays=[rho.id])

    t.turn(t.owner)

    assert rho.state.attached_to == maker.id
    assert seat.seen[1]["power"][maker.id] == 2 + 2


@pytest.mark.parametrize("name", ["Hedge Scenario Library", "Restructure Distress Screen"])
def test_a_finm_draw_asset_draws_when_it_enters(name):
    """"When this enters, draw a card." (Its text was "Draw a card.", a resolve
    an Asset never runs.)"""
    t, asset, _ = _table(order=name)
    t.owner.mana_crystals = 4
    hand = _hand(t, t.owner)

    t.turn(t.owner)

    assert asset.zone == ZoneType.BATTLEFIELD
    assert _hand(t, t.owner) == hand + 1 - 1 + 1


def test_acceleration_protocol_gives_traders_with_alpha_strike_one_more():
    """Acceleration Protocol: "Your Traders get +2/+0 until Market Close. Each
    Trader with Alpha Strike gets +1/+0 additionally." """
    t, protocol, floors = _table(order="Acceleration Protocol", owner_floor=("Market Maker", "Tick Sniper"))
    maker, sniper = floors[t.owner.id]
    seat = _seat(t, t.owner, plays=[protocol.id])

    t.turn(t.owner)

    after = seat.seen[1]["power"]
    assert (after[maker.id], after[sniper.id]) == (2 + 2, 2 + 3)


def test_quote_stuffing_burst_grants_alpha_strike_for_the_turn():
    """Quote Stuffing Burst: "Target Trader you control gets +3/+0 and Alpha
    Strike until Market Close." HFT Feed Colocation ("your Traders with Alpha
    Strike get +1/+0") sees the grant on Market Maker, until the turn ends."""
    t, burst, floors = _table(order="Quote Stuffing Burst", owner_floor=("HFT Feed Colocation", "Market Maker"))
    maker = floors[t.owner.id][1]
    seat = _seat(t, t.owner, plays=[burst.id])

    t.turn(t.owner)
    assert [s["power"][maker.id] for s in seat.seen[:2]] == [2, 2 + 3 + 1]

    t.turn(t.opp)
    assert t.opp_seat.seen[0]["power"][maker.id] == 2


def test_execution_glitch_counters_an_order_cast_at_it():
    """Execution Glitch: "Counter target Order." """
    t, order, _ = _table(order="Capital Skim")
    glitch = _respond(t, t.opp, "Execution Glitch")
    life = t.opp.life

    events = t.turn(t.owner)

    assert glitch.zone == ZoneType.GRAVEYARD
    assert [e.payload["card_id"] for e in events if e.type == EventType.FIN_CARD_COUNTERED] == [order.id]
    assert t.opp.life == life


def test_momentum_igniter_gives_the_others_alpha_strike_this_turn():
    """Momentum Igniter: "When this enters, each other Trader you control gains
    Alpha Strike until Market Close." HFT Feed Colocation sees it on Market Maker."""
    t, igniter, floors = _table(order="Momentum Igniter", owner_floor=("HFT Feed Colocation", "Market Maker"))
    maker = floors[t.owner.id][1]
    seat = _seat(t, t.owner, plays=[igniter.id])

    t.turn(t.owner)

    assert [s["power"][maker.id] for s in seat.seen[:2]] == [2, 2 + 1]


def test_low_latency_exchange_pumps_only_traders_with_alpha_strike():
    """Low-Latency Exchange: "At the start of your Trading Session, each of your
    Traders with Alpha Strike gets +1/+0 until Market Close." """
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Low-Latency Exchange", "Market Maker", "Tick Sniper"))
    _, maker, sniper = floors[t.owner.id]

    t.turn(t.owner)

    first = t.owner_seat.seen[0]["power"]
    assert (first[maker.id], first[sniper.id]) == (2, 2 + 1)


def test_spoof_bot_flotilla_pumps_only_traders_with_alpha_strike():
    """Spoof Bot Flotilla: "When this enters, your Traders with Alpha Strike get
    +1/+0 until Market Close. ..." """
    t, flotilla, floors = _table(order="Spoof Bot Flotilla", owner_floor=("Market Maker", "Tick Sniper"))
    maker, sniper = floors[t.owner.id]

    t.turn(t.owner)

    after = t.owner_seat.seen[1]["power"]
    assert (after[maker.id], after[sniper.id]) == (2, 2 + 1)


# ---------------------------------------------------------------------------
# Served gains that can now pass the maximum ("this turn" Liquidity)
# ---------------------------------------------------------------------------

def test_pairs_trader_attacking_with_full_liquidity_gains_one_above_the_maximum():
    """Pairs Trader: "When this attacks, if you lead in Traders, gain 1
    Liquidity this turn." Its owner has 5 of 5 when it attacks."""
    t, _, floors = _table(order="Tick Sniper", owner_floor=("Pairs Trader", "Statistical Arb Clerk"))
    pairs = floors[t.owner.id][0]
    seat = _seat(t, t.owner, attack=[pairs.id])

    t.turn(t.owner)

    assert seat.seen[-1]["liquidity"][t.owner.id] == 5 + 1


def test_carry_trade_gains_one_per_leverage_counter_above_the_maximum():
    """Carry Trade ({3}): "Gain 1 Liquidity for each Leverage counter across
    all Traders you control (maximum 5)." Six counters: 5 - 3 + 5."""
    t, carry, floors = _table(order="Carry Trade", owner_floor=("Vega Amplifier",))
    floors[t.owner.id][0].state.counters["leverage"] = 6
    seat = _seat(t, t.owner, plays=[carry.id])

    t.turn(t.owner)

    assert seat.seen[1]["liquidity"][t.owner.id] == 5 - 3 + 5


def test_liquidity_event_gains_one_per_dark_pool_order_played_this_game():
    """Liquidity Event ({4}): "Gain Liquidity equal to the number of Dark Pool
    Orders you have played this game (maximum 5)." Five played: 5 - 4 + 5."""
    t, event, _ = _table(order="Liquidity Event")
    t.state.turn_data[f"fin_dp_played_{t.owner.id}"] = 5
    seat = _seat(t, t.owner, plays=[event.id])

    t.turn(t.owner)

    assert seat.seen[1]["liquidity"][t.owner.id] == 5 - 4 + 5
