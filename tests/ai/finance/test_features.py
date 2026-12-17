"""Finance's evaluation (``src/ai/finance/features.py``): each feature on a hand-built position, two true states the
seat cannot tell apart score alike, and the evaluation stays far below the planner's ``WIN``."""
from __future__ import annotations

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.planner import WIN
from src.ai.core.seeds import bot_rng
from src.ai.finance import features as F
from src.ai.finance import registry as R
from src.ai.finance.bot import EVALUATION, evaluate
from src.ai.finance.port import ENGINE_PORT, PORT
from src.cards.finance import FINANCE_CARDS
from src.engine import finance
from src.engine.types import ZoneType
from tests.test_finance_actions import started


def _put(game, seat, name, zone=ZoneType.BATTLEFIELD):
    cd = FINANCE_CARDS[name]
    obj = game.create_object(name=name, owner_id=seat, zone=zone, characteristics=cd.characteristics, card_def=cd)
    obj.state.summoning_sickness = False
    return obj


@pytest.fixture
def bare():
    game = started("FINA_quant", "FINA_high_frequency", 3)
    me, them = game.turn_manager.turn_order
    return game, me, them


def values(game, seat):
    return F.feature_values(F.snap_of(game, seat))


def test_capital_is_dearer_near_zero(bare):
    game, me, them = bare
    game.state.players[them].life = 20
    at_20 = values(game, me)["capital"]
    game.state.players[them].life = 19
    one_at_20 = values(game, me)["capital"] - at_20
    game.state.players[them].life = 2
    at_2 = values(game, me)["capital"]
    game.state.players[them].life = 1
    assert values(game, me)["capital"] - at_2 > 3 * one_at_20 > 0


def test_a_trader_counts_on_the_board_and_a_hurt_one_less(bare):
    game, me, them = bare
    before = values(game, me)["board"]
    wall = _put(game, me, "Risk Manager")
    whole = values(game, me)["board"] - before
    wall.state.damage = 2
    assert 0 < values(game, me)["board"] - before < whole


def test_leverage_and_the_clock_count_both_ticks(bare):
    game, me, them = bare
    trader = _put(game, them, "Underlying Asset Runner")
    base = values(game, me)
    trader.state.counters["leverage"] = 3
    after = values(game, me)
    assert after["leverage"] == base["leverage"] + 3
    assert after["clock"] != base["clock"]


def test_income_hand_staged_structures_and_portfolio(bare):
    game, me, them = bare
    base = values(game, me)
    game.state.players[me].mana_crystals += 2
    assert values(game, me)["income"] == base["income"] + 2
    _put(game, me, "Forced Liquidation", ZoneType.HAND)
    assert values(game, me)["hand"] > base["hand"]
    order = _put(game, me, "Block Trade Sweep", ZoneType.HAND)
    game.state.zones[f"hand_{me}"].objects.remove(order.id)
    order.zone = ZoneType.EXILE
    finance.set_dark_pool(game.state, order.id)
    assert values(game, me)["staged"] == pytest.approx(F.card_value("Block Trade Sweep"))
    assert values(game, them)["staged"] == pytest.approx(-F.mean_order_value())
    finance.inc_structure_count(game.state, me)
    assert values(game, me)["structures"] == base["structures"] + 1
    _put(game, me, "Monopoly Position").state.counters["portfolio_value"] = 10
    assert values(game, me)["portfolio"] == pytest.approx(0.25)


def test_two_true_states_with_one_view_score_alike():
    """The opponent's hand swapped with its library: the static evaluation and the threat-free features match;
    worlds dealt from each with one rng score alike (the threat reads the world's hand)."""
    match = R.build_match(31, "FINA_quant", "FINA_dark_arbitrage", R.BOTS["random"](1, ""), R.BOTS["random"](2, ""))
    game, bots = match.game, match.bots
    while not (game.state.turn_number >= 6 and ENGINE_PORT.decision(game).kind == "main"):
        d = ENGINE_PORT.decision(game)
        assert ENGINE_PORT.apply(game, bots[d.seat].decide(game, d, ENGINE_PORT)).ok
    seat = ENGINE_PORT.decision(game).seat
    opp = next(pid for pid in game.state.players if pid != seat)
    other = fork(game)
    hand = other.state.zones[f"hand_{opp}"].objects
    library = other.state.zones[f"library_{opp}"].objects
    hand[0], library[0] = library[0], hand[0]
    other.state.objects[hand[0]].zone, other.state.objects[library[0]].zone = ZoneType.HAND, ZoneType.LIBRARY
    assert PORT.view(game, seat) == PORT.view(other, seat)
    assert EVALUATION.static(game, seat) == EVALUATION.static(other, seat)
    for s in range(3):
        a, b = fork_for_seat(game, seat, PORT, bot_rng(s)), fork_for_seat(other, seat, PORT, bot_rng(s))
        assert evaluate(a, seat) == evaluate(b, seat)


def test_the_evaluation_stays_far_below_win():
    """A crack-back that would end the game costs ``combat.LOSE`` (1e6), a thousandth of ``WIN``: a mean over worlds
    stays a number and a won line still outranks every evaluated one."""
    match = R.build_match(41, "FINM_risk_hedge", "FINA_high_frequency", R.BOTS["random"](1, ""), R.BOTS["random"](2, ""))
    game, bots = match.game, match.bots
    most = 0.0
    while (d := ENGINE_PORT.decision(game)) is not None and game.state.turn_number < 40:
        for seat in game.state.players:
            most = max(most, abs(EVALUATION.static(game, seat) - EVALUATION.threat(game, seat)))
        assert ENGINE_PORT.apply(game, bots[d.seat].decide(game, d, ENGINE_PORT)).ok
    assert 0 < most < WIN / 100, most


def test_a_line_that_attacks_scores_at_the_block_as_after_the_opponents_worst_listed_blocks():
    """The leaf at the opponent's block decision is the position after the worst for the seat of the blocks the
    port lists, combat resolved, so an attack and a turn that runs on are scored on one footing; the combat
    model's best blocks are among them."""
    match = R.build_match(52, "FINA_high_frequency", "FINA_quant", R.BOTS["random"](1, ""), R.BOTS["random"](2, ""))
    game, bots = match.game, match.bots
    met = 0
    while (d := ENGINE_PORT.decision(game)) is not None and game.state.turn_number < 30 and met < 5:
        if d.kind == "block":
            seat = game.turn_manager.fin_turn_state.active_player_id
            world = fork_for_seat(game, seat, PORT, bot_rng(met))
            at_block = evaluate(world, seat)
            after = []
            for answer in PORT.legal(world, PORT.decision(world)):
                copy = fork(world)
                assert PORT.apply(copy, answer).ok
                after.append(EVALUATION.static(copy, seat) - EVALUATION.threat(copy, seat))
            solved = fork(world)
            assert PORT.apply(solved, F.block_answer(solved, d.seat)).ok
            assert at_block == pytest.approx(min(after))
            assert at_block <= EVALUATION.static(solved, seat) - EVALUATION.threat(solved, seat) + 1e-9
            met += 1
        assert ENGINE_PORT.apply(game, bots[d.seat].decide(game, d, ENGINE_PORT)).ok
    assert met >= 3
