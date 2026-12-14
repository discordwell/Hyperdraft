"""Cats on the ladder: the registry the bench loads by name plays seeded, paired games with no errors."""
from __future__ import annotations

import random

from src.ai.cats import registry
from src.ai.core import bench
from src.cards.cats.CATS.decks import CATS_DECKS


def test_the_bench_loads_the_cats_registry():
    assert bench.load("cats") is registry
    assert registry.GAME == "cats"
    assert set(registry.BOTS) == {"random", "regular", "hard", "legacy", "legacy-medium", "legacy-easy"}


def test_pairings_are_the_36_ordered_pairs_of_the_served_decks():
    pairs = registry.pairings()
    assert len(pairs) == 36 == len(set(pairs)) and ("Snack Rush", "Snack Rush") in pairs
    assert {d for p in pairs for d in p} == set(CATS_DECKS)
    for deck in CATS_DECKS:
        assert registry.deck_list(deck) == [cd.name for cd in CATS_DECKS[deck][1]] and len(registry.deck_list(deck)) == 30


def _without_timing(result: dict) -> dict:
    return {k: v for k, v in result.items() if k != "timing"}


def test_ten_pairs_of_regular_against_random_have_no_error_and_replay_exactly():
    first = bench.run(registry, "regular", "random", 10)
    assert first["outcomes"]["error"] == 0, [g["error"] for g in first["games"] if g["error"]]
    assert first["share"]["pairs"] == 10 and len(first["games"]) == 20
    assert all(g["turns"] == 9 and sum(g["calls"]) <= registry.CAPS.decisions for g in first["games"])
    assert all(g["casts"] and g["in_play"] and len(g["digest"]) == 64 for g in first["games"])
    second = bench.run(registry, "regular", "random", 10)
    assert _without_timing(first) == _without_timing(second)


def test_a_run_against_legacy_easy_replays_whatever_the_global_random_holds():
    random.seed(1)
    first = bench.run(registry, "regular", "legacy-easy", 5, run_seed=3)
    random.seed(2)
    random.random()
    second = bench.run(registry, "regular", "legacy-easy", 5, run_seed=3)
    assert first["outcomes"]["error"] == 0
    assert _without_timing(first) == _without_timing(second)


def test_one_pair_of_each_legacy_rung_against_regular_has_no_error():
    for rung in ("legacy", "legacy-medium", "legacy-easy"):
        result = bench.run(registry, rung, "regular", 1)
        assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"] if g["error"]]
        assert all(g["turns"] == 9 for g in result["games"])
