"""A Leverage counter changes only through its event (FIN-7 step 1).

The COUNTER_ADDED and COUNTER_REMOVED handlers change ``state.counters``. A
card that also wrote the count changed it twice: Theta Decay Trader, Theta
Decay Collar and The Black-Scholes Model shed two counters where they print
one, Basis Trade Analyst moved two, and Leveraged Buyout and Greeks Dashboard
placed twice what they print. Signal Processing Rig's gain is Arbitrage, and
Liquidity Provision draws from the game's RNG.

The Pre-Market cards are played through ``run_turn`` with two bot seats.
"""
from __future__ import annotations

import asyncio
import random

from src.cards.finance import FINANCE_CARDS
from src.cards.finance.fina.derivatives import _leveraged_buyout_resolve
from src.cards.finance.fina.quant import _liquidity_provision_resolve
from src.engine.finance import setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.game import Game
from src.engine.types import Event, EventType, ZoneType

FILLER = "Tick Sniper"


class Seat:
    """A bot seat that plays ``plays`` (card ids, in order), never attacks and never blocks."""

    def __init__(self, plays=()):
        self.plays = list(plays)

    def choose_play_action(self, state, player_id):
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0)}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return []

    def choose_blockers(self, state, attackers, player_id):
        return {}

    def choose_discard(self, state, player_id, hand):
        return hand[-1]

    def choose_response_action(self, state, player_id, top):
        return None


def table():
    game = Game(mode="finance")
    owner, opp = game.add_player("Owner"), game.add_player("Opponent")
    for p in (owner, opp):
        setup_finance_player(game, p)
        for _ in range(5):
            card(game, p, FILLER, ZoneType.LIBRARY)
    tm = game.turn_manager
    tm.pipeline = game.pipeline
    tm.set_turn_order([owner.id, opp.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    tm.set_ai_handler(owner.id, Seat())
    tm.set_ai_handler(opp.id, Seat())
    return game, owner, opp


def card(game, player, name, zone):
    cd = FINANCE_CARDS[name]
    return game.create_object(name=cd.name, owner_id=player.id, zone=zone,
                              characteristics=cd.characteristics, card_def=cd)


def leverage(obj) -> int:
    return obj.state.counters.get("leverage", 0)


def pre_market(game, player) -> None:
    asyncio.run(game.turn_manager.run_turn(player.id))


def test_theta_decay_trader_sheds_one_counter_at_its_pre_market():
    """"At the start of your Pre-Market, remove 1 Leverage counter from this.\""""
    game, owner, opp = table()
    trader = card(game, owner, "Theta Decay Trader", ZoneType.HAND)
    game.turn_manager.finance_ai_handlers[owner.id].plays.append(trader.id)
    owner.mana_crystals = 2  # the refill makes 3
    pre_market(game, owner)
    assert (trader.zone, leverage(trader)) == (ZoneType.BATTLEFIELD, 2)  # "Leverage 2", placed as it enters
    pre_market(game, opp)
    pre_market(game, owner)
    assert leverage(trader) == 1


def test_theta_decay_collar_sheds_one_counter_from_its_host():
    """"it ... loses 1 Leverage counter at the end of each Pre-Market.\""""
    game, owner, _opp = table()
    host = card(game, owner, FILLER, ZoneType.BATTLEFIELD)
    host.state.counters["leverage"] = 2
    collar = card(game, owner, "Theta Decay Collar", ZoneType.BATTLEFIELD)
    collar.state.attached_to = host.id
    pre_market(game, owner)
    assert leverage(host) == 1


def test_the_black_scholes_model_removes_one_counter_for_one_liquidity():
    """"you may pay 1 Liquidity to remove 1 Leverage counter from any Trader you control.\""""
    game, owner, _opp = table()
    host = card(game, owner, FILLER, ZoneType.BATTLEFIELD)
    host.state.counters["leverage"] = 2
    card(game, owner, "The Black-Scholes Model", ZoneType.BATTLEFIELD)
    pre_market(game, owner)
    assert (leverage(host), owner.mana_crystals_available, owner.mana_crystals) == (1, 0, 1)


def test_basis_trade_analyst_moves_one_counter():
    """"you may move 1 Leverage counter from it to another Trader you control.\""""
    game, owner, _opp = table()
    analyst = card(game, owner, "Basis Trade Analyst", ZoneType.BATTLEFIELD)
    other = card(game, owner, FILLER, ZoneType.BATTLEFIELD)
    analyst.state.counters["leverage"] = 2
    analyst.state.summoning_sickness = False
    asyncio.run(game.turn_manager.finance_combat_manager.declare_attackers(owner.id, [analyst.id]))
    assert (leverage(analyst), leverage(other)) == (1, 1)


def test_leveraged_buyout_places_counters_equal_to_defense_rating():
    """"Place Leverage counters on it equal to its Defense Rating.\""""
    game, owner, opp = table()
    target = card(game, opp, "Off-Exchange Operative", ZoneType.BATTLEFIELD)
    target.state.counters.pop("leverage", None)
    assert target.characteristics.toughness == 4
    resolving = Event(type=EventType.FIN_PLAY_CARD, payload={"targets": [[target.id]]},
                      source="leveraged-buyout", controller=owner.id)
    for event in _leveraged_buyout_resolve(resolving, game.state):
        game.pipeline.emit(event)
    assert leverage(target) == 4
    assert target.controller == owner.id


def test_signal_processing_rigs_gain_is_arbitrage():
    """"it gains Arbitrage 1. When Arbitrage triggers, remove 1 damage from it." The trigger
    counts in ``fin_arb_triggers_<controller>``, which Machine Learning Optimizer reads."""
    game, owner, _opp = table()
    host = card(game, owner, FILLER, ZoneType.BATTLEFIELD)
    card(game, owner, FILLER, ZoneType.BATTLEFIELD)
    host.state.damage = 1
    rig = card(game, owner, "Signal Processing Rig", ZoneType.BATTLEFIELD)
    rig.state.attached_to = host.id
    key = f"fin_arb_triggers_{owner.id}"
    before = game.state.turn_data.get(key, 0)
    game.pipeline.emit(Event(type=EventType.PHASE_START, payload={"phase": "pre_market", "player": owner.id}))
    assert game.state.turn_data.get(key, 0) == before + 1
    assert host.state.damage == 0


def _provision_amount(rng_seed, global_seed) -> int:
    game, owner, _opp = table()
    game.state.rng_seed = rng_seed
    owner.mana_crystals = 10
    random.seed(global_seed)
    _liquidity_provision_resolve(Event(type=EventType.FIN_PLAY_CARD, payload={"controller": owner.id}),
                                 game.state)
    return owner.mana_crystals_available


def test_liquidity_provision_reads_the_games_rng():
    """Two games with one ``rng_seed`` give one amount, whatever the global ``random`` holds."""
    for rng_seed in range(8):
        assert _provision_amount(rng_seed, 1) == _provision_amount(rng_seed, 2)


def test_liquidity_provision_never_draws_from_the_global_random(monkeypatch):
    """With no ``rng_seed``, the game's RNG is seeded once and the global ``random.random`` is not read."""
    def global_draw():
        raise AssertionError("Liquidity Provision read the global random")

    monkeypatch.setattr(random, "random", global_draw)
    game, owner, _opp = table()
    owner.mana_crystals = 10
    _liquidity_provision_resolve(Event(type=EventType.FIN_PLAY_CARD, payload={"controller": owner.id}),
                                 game.state)
    assert owner.mana_crystals_available in (2, 3)
