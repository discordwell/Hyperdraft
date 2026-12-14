"""Cats on the ladder: the registry the bench loads by name plays seeded, paired games with no errors."""
from __future__ import annotations

from src.ai.cats import registry
from src.ai.core import bench
from src.cards.cats.CATS.decks import CATS_DECKS


def test_the_bench_loads_the_cats_registry():
    assert bench.load("cats") is registry
    assert registry.GAME == "cats" and set(registry.BOTS) == {"random", "regular"}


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
