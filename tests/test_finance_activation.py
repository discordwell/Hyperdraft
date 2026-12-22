"""Finance's activated abilities have one path: a person's FIN_ACTIVATE_ABILITY and a bot's
``activate`` both go through ``finance_actions.apply`` (FIN-7 step 5).

It refuses with a reason a person is given; otherwise it taps the source if
the cost says so, pays the Liquidity and resolves at once (no stack, no
response window). Capital Skimmer, High-Speed Network, Order Matching Engine,
Backtesting Engine and Greeks Dashboard register costs the parser reads.
"""
from __future__ import annotations

import random

from src.cards.finance import FINANCE_CARDS
from src.engine import finance_actions as A
from src.engine.finance_turn import FinancePhase
from src.engine.queries import get_power
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest
from tests.test_finance_actions import digest, started
from tests.test_finance_human_prompts import Scripted, _my_turn_prompt, _play, _put, _until


def _on_board(game, seat, name, *, ready=True):
    cd = FINANCE_CARDS[name]
    obj = game.create_object(name=cd.name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                             characteristics=cd.characteristics, card_def=cd)
    if ready:
        obj.state.summoning_sickness = False
    return obj


def _seats(game):
    return game.turn_manager.turn_order


def test_a_persons_capital_skimmer_hits_the_opponent_once_a_turn():
    """"{T}: Deal 1 damage to target Trader or opponent.\""""
    board: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        skimmer = _put(session, human, FINANCE_CARDS["Capital Skimmer"])
        board["skimmer"] = skimmer

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        skimmer = board["skimmer"]
        capital = session.game.state.players[bot].life
        request = PlayerActionRequest(action_type="FIN_ACTIVATE_ABILITY", player_id=human,
                                      source_id=skimmer.id, targets=[[bot]])
        assert await session.handle_action(request) == (True, "")
        assert skimmer.state.tapped
        assert session.game.state.players[bot].life == capital - 1
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        assert await session.handle_action(request) == (False, "Capital Skimmer is tapped")
        assert session.game.state.players[bot].life == capital - 1

    _play(setup, body)


def test_order_matching_engine_gives_a_trader_two_until_market_close():
    """"Tap: target Trader you control gets +2/+0 until Market Close.\""""
    game = started()
    me, them = _seats(game)
    engine = _on_board(game, me, "Order Matching Engine")
    trader = _on_board(game, me, "Tick Sniper")
    before = get_power(trader, game.state)
    result = A.apply(game, A.FinAction("activate", me, card=engine.id, targets=(trader.id,)))
    assert result.ok, result.reason
    assert engine.state.tapped
    assert get_power(trader, game.state) == before + 2
    assert A.apply(game, A.FinAction("end", me)).ok
    assert A.apply(game, A.FinAction("attack", me)).ok
    assert A.apply(game, A.FinAction("end", me)).ok  # Settlement, Market Close, the opponent's turn
    assert get_power(trader, game.state) == before


def test_greeks_dashboard_needs_two_liquidity_and_places_one_counter():
    """"Activated: {2}, tap — add 1 Leverage counter to target Trader you control.\""""
    game = started()
    me, them = _seats(game)
    dashboard = _on_board(game, me, "Greeks Dashboard")
    trader = _on_board(game, me, "Tick Sniper")
    player = game.state.players[me]
    player.mana_crystals_available = 1
    use = A.FinAction("activate", me, card=dashboard.id, targets=(trader.id,))
    assert A.apply(game, use) == A.FinResult(False, "Need 2 Liquidity, you have 1", ())
    player.mana_crystals_available = 2
    assert A.apply(game, use).ok
    assert trader.state.counters.get("leverage", 0) == 1
    assert (player.mana_crystals_available, dashboard.state.tapped) == (0, True)


def test_high_speed_network_grants_alpha_strike_this_turn():
    """"Activated: {2}, tap — give target Trader Alpha Strike until Market Close.\""""
    from src.cards.finance.fina.rules import has_alpha_strike

    game = started()
    me, them = _seats(game)
    network = _on_board(game, me, "High-Speed Network")
    trader = _on_board(game, them, "Statistical Arb Clerk")
    game.state.players[me].mana_crystals_available = 2
    assert not has_alpha_strike(trader, game.state)
    assert A.apply(game, A.FinAction("activate", me, card=network.id, targets=(trader.id,))).ok
    assert has_alpha_strike(trader, game.state)


def test_backtesting_engine_keeps_one_of_five_and_bottoms_the_rest():
    """"Activated: {1}, tap — look at the top 5 cards of your Book; put one into your hand and the rest
    on the bottom." Its controller picks, through a choice decision."""
    game = started()
    me, them = _seats(game)
    engine = _on_board(game, me, "Backtesting Engine")
    library = game.state.zones[f"library_{me}"].objects
    top5, rest = list(library[:5]), list(library[5:])
    game.state.players[me].mana_crystals_available = 1
    assert A.apply(game, A.FinAction("activate", me, card=engine.id)).ok
    assert A.decision(game) == A.FinDecision(me, "choice", 1)
    assert [a.picks for a in A.legal_actions(game, me)] == [(c,) for c in top5]
    assert A.apply(game, A.FinAction("choose", me, picks=(top5[2],))).ok
    assert top5[2] in game.state.zones[f"hand_{me}"].objects
    assert list(game.state.zones[f"library_{me}"].objects) == rest + [c for c in top5 if c != top5[2]]
    assert A.decision(game) == A.FinDecision(me, "main", 1)


def test_each_refusal_has_its_reason_and_changes_nothing():
    game = started()
    me, them = _seats(game)
    skimmer = _on_board(game, me, "Capital Skimmer")
    sick = _on_board(game, me, "Capital Skimmer", ready=False)
    theirs = _on_board(game, them, "Capital Skimmer")
    engine = _on_board(game, me, "Order Matching Engine")
    fresh_asset = _on_board(game, me, "Backtesting Engine", ready=False)
    their_trader = _on_board(game, them, "Tick Sniper")
    game.state.players[me].mana_crystals_available = 0
    before = digest(game)
    cases = [
        (A.FinAction("activate", me, card=theirs.id, targets=(them,)), "Capital Skimmer is not yours"),
        (A.FinAction("activate", me, card=skimmer.id, index=1, targets=(them,)), "Capital Skimmer has no such ability"),
        (A.FinAction("activate", me, card=sick.id, targets=(them,)), "Capital Skimmer entered this turn"),
        (A.FinAction("activate", me, card=fresh_asset.id), "Need 1 Liquidity, you have 0"),
        (A.FinAction("activate", me, card=engine.id, targets=(their_trader.id,)), "Choose a Trader you control"),
        (A.FinAction("activate", me, card=engine.id), "Choose a Trader you control"),
        (A.FinAction("activate", them, card=theirs.id, targets=(me,)), "Not your turn"),
    ]
    for action, reason in cases:
        assert A.apply(game, action) == A.FinResult(False, reason, ()), action
    assert digest(game) == before
    skimmer.state.tapped = True
    assert A.apply(game, A.FinAction("activate", me, card=skimmer.id, targets=(them,))).reason == \
        "Capital Skimmer is tapped"
    skimmer.state.tapped = False
    assert A.apply(game, A.FinAction("end", me)).ok
    assert A.apply(game, A.FinAction("activate", me, card=skimmer.id, targets=(them,))).reason == \
        "Abilities are used in your Trading Session or Settlement"
    assert game.turn_manager.fin_turn_state.phase == FinancePhase.TRADING_SESSION


def test_legal_actions_list_capital_skimmers_ability_once_per_target():
    game = started()
    me, them = _seats(game)
    skimmer = _on_board(game, me, "Capital Skimmer")
    traders = [_on_board(game, them, "Tick Sniper"), _on_board(game, me, "Statistical Arb Clerk")]
    uses = [a for a in A.legal_actions(game, me) if a.kind == "activate" and a.card == skimmer.id]
    # The opponent, then every Trader by name: Capital Skimmer itself, Statistical Arb Clerk, Tick Sniper.
    assert [a.targets for a in uses] == [(them,), (skimmer.id,), (traders[1].id,), (traders[0].id,)]
    assert all(a.disabled_reason is None for a in uses)
    assert uses[0].label == "Use Capital Skimmer on opponent"


def test_a_random_legal_seats_activation_goes_through_apply():
    game = started()
    me, them = _seats(game)
    skimmer = _on_board(game, me, "Capital Skimmer")
    capital = game.state.players[them].life
    uses = [a for a in A.legal_actions(game, me) if a.kind == "activate" and a.targets == (them,)]
    action = random.Random(3).choice(uses)
    assert A.apply(game, action).ok
    assert skimmer.state.tapped and game.state.players[them].life == capital - 1
    again = [a for a in A.legal_actions(game, me) if a.kind == "activate" and a.card == skimmer.id]
    assert [(a.targets, a.disabled_reason) for a in again] == [((), "Capital Skimmer is tapped")]
