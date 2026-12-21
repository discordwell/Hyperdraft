"""Finance on the ladder (``src/ai/finance/registry.py``): one seed gives one result, every rung plays, and
a legacy seat is asked by the calls ``run_turn`` makes."""
from __future__ import annotations

from src.ai.core import bench
from src.ai.core.bench import Caps, Meter
from src.ai.finance import registry as R
from src.engine import finance_actions as A

FINANCE = bench.load("finance")


def _without_timing(result: dict) -> dict:
    return {k: v for k, v in result.items() if k != "timing"}


def _meter() -> Meter:
    return Meter(["a", "b"], {"a": [], "b": []})


def test_the_registry_is_finances():
    assert FINANCE is R and R.GAME == "finance"
    assert len(R.pairings()) == 121 and len(set(R.pairings())) == 121
    assert R.CAPS == Caps(turns=128, decisions=504)
    assert sorted(R.BOTS) == ["hard", "legacy", "legacy-easy", "legacy-medium", "random", "regular"]


def test_one_seed_gives_one_result():
    first = bench.run(FINANCE, "random", "legacy", 2)
    second = bench.run(FINANCE, "random", "legacy", 2)
    assert _without_timing(first) == _without_timing(second)
    assert first["outcomes"]["error"] == 0


def test_every_rung_plays_a_pair_against_legacy():
    for rung in R.BOTS:
        result = bench.run(FINANCE, rung, "legacy", 1)
        assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
        assert all(g["cause"] == "bankruptcy" for g in result["games"]), result["games"]


def test_each_new_rung_plays_a_pair_against_random():
    for rung in ("regular", "hard"):
        result = bench.run(FINANCE, rung, "random", 1)
        assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]


def test_one_seed_gives_one_result_with_the_new_bot():
    first = bench.run(FINANCE, "hard", "legacy", 1, run_seed=7)
    second = bench.run(FINANCE, "hard", "legacy", 1, run_seed=7)
    assert _without_timing(first) == _without_timing(second)
    assert first["outcomes"]["error"] == 0


def test_a_hard_game_asks_the_legacy_seat_by_legacy_answer(monkeypatch):
    asked = []
    real = A.legacy_answer

    def spy(game, adapter, d):
        asked.append((d.seat, d.kind))
        return real(game, adapter, d)

    monkeypatch.setattr(A, "legacy_answer", spy)
    match = R.build_match(6, "FINA_quant", "FINA_high_frequency", R.BOTS["hard"](1, ""), R.BOTS["legacy"](2, ""))
    hard_seat, legacy_seat = list(match.game.state.players)
    played = R.play(match, R.CAPS, _meter())
    assert played.cause == "bankruptcy"
    assert {seat for seat, _ in asked} == {legacy_seat}
    assert {"main", "attack"} <= {kind for _, kind in asked}


def test_a_mixed_game_asks_the_legacy_seat_by_legacy_answer(monkeypatch):
    asked = []
    real = A.legacy_answer

    def spy(game, adapter, d):
        asked.append((d.seat, d.kind))
        return real(game, adapter, d)

    monkeypatch.setattr(A, "legacy_answer", spy)
    match = R.build_match(5, "FINA_quant", "FINA_high_frequency", R.BOTS["random"](1, ""), R.BOTS["legacy"](2, ""))
    random_seat, legacy_seat = list(match.game.state.players)
    played = R.play(match, R.CAPS, _meter())
    assert played.cause == "bankruptcy"
    assert {seat for seat, _ in asked} == {legacy_seat}
    assert {"main", "attack"} <= {kind for _, kind in asked}


def test_the_decision_loop_plays_a_legacy_game_as_run_turn_does():
    """The driver for a game with a port bot, given two legacy bots, plays the game ``run_turn`` plays."""
    results = []
    for drive in (R.play, R._drive):
        match = R.build_match(11, "FINA_quant", "FINA_derivatives", R.BOTS["legacy"](12, ""),
                              R.BOTS["legacy-medium"](13, ""))
        results.append((drive(match, R.CAPS, _meter()), R.digest(match)))
    assert results[0] == results[1]
