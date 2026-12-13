"""
Beyond Kamigawa — full 5-archetype smoke test.

Validates that the package aggregator exposes all 5 archetypes, every archetype
registry holds enough cards, every deck builder yields a legal 40-Main deck
with a ≤15-card Extra Deck, and that one mirror match per archetype runs
without crashing the YGO engine.

Run: pytest tests/test_beyond_kamigawa_full.py
"""

import asyncio
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest

from src.engine.game import Game
from src.cards.yugioh.beyond.kamigawa import (
    BEYOND_KAMIGAWA_CARDS,
    BEYOND_KAMIGAWA_STAPLES,
    ARCHETYPE_REGISTRIES,
    ARCHETYPE_DECK_BUILDERS,
)


EXPECTED_ARCHETYPES = {
    "samurai", "ninja", "spirit_dragons", "moonfolk", "modified",
}
ARCHETYPE_LIST = sorted(EXPECTED_ARCHETYPES)

HONDEN_NAMES = [
    "Honden of Cleansing Fire", "Honden of Night's Reach",
    "Honden of Infinite Rage", "Honden of Life's Web",
    "Honden of Seeing Winds",
]


def check(name, condition, detail=""):
    assert condition, f"{name} - {detail}" if detail else name


def run(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


def test_aggregator_exposes_five_archetypes():
    check("ARCHETYPE_REGISTRIES has 5 entries",
          set(ARCHETYPE_REGISTRIES.keys()) == EXPECTED_ARCHETYPES,
          f"got {sorted(ARCHETYPE_REGISTRIES.keys())}")
    check("ARCHETYPE_DECK_BUILDERS has 5 entries",
          set(ARCHETYPE_DECK_BUILDERS.keys()) == EXPECTED_ARCHETYPES)


@pytest.mark.parametrize("name", ARCHETYPE_LIST)
def test_archetype_registry_has_at_least_30_cards(name):
    registry = ARCHETYPE_REGISTRIES[name]
    check(f"{name} registry has >= 30 cards",
          len(registry) >= 30, f"got {len(registry)}")


@pytest.mark.parametrize("name", ARCHETYPE_LIST)
def test_archetype_deck_is_legal(name):
    """40-card Main, ≤15-card Extra, no card more than 3 times in either."""
    main, extra = ARCHETYPE_DECK_BUILDERS[name]()
    check(f"{name} main deck = 40", len(main) == 40, f"got {len(main)}")
    check(f"{name} extra deck <= 15", len(extra) <= 15, f"got {len(extra)}")
    counts = Counter(c.name for c in main)
    violations = [(n, k) for n, k in counts.items() if k > 3]
    check(f"{name} main has no >3 copies", not violations,
          f"violations: {violations}")
    extra_counts = Counter(c.name for c in extra)
    extra_violations = [(n, k) for n, k in extra_counts.items() if k > 3]
    check(f"{name} extra has no >3 copies", not extra_violations,
          f"violations: {extra_violations}")


def test_aggregate_set_size():
    check(f"BEYOND_KAMIGAWA_CARDS has >= 200 entries (has {len(BEYOND_KAMIGAWA_CARDS)})",
          len(BEYOND_KAMIGAWA_CARDS) >= 200,
          f"got {len(BEYOND_KAMIGAWA_CARDS)}")
    check(f"BEYOND_KAMIGAWA_STAPLES has >= 30 entries (has {len(BEYOND_KAMIGAWA_STAPLES)})",
          len(BEYOND_KAMIGAWA_STAPLES) >= 30,
          f"got {len(BEYOND_KAMIGAWA_STAPLES)}")


@pytest.mark.parametrize("honden", HONDEN_NAMES)
def test_honden_cycle_card_is_a_staple(honden):
    check(f"{honden} exists in staples", honden in BEYOND_KAMIGAWA_STAPLES)


async def run_one_match(name, builder, max_turns=25):
    from src.ai.yugioh_adapter import YugiohAIAdapter
    g = Game(mode="yugioh")
    p1 = g.add_player(f"{name} A")
    p2 = g.add_player(f"{name} B")
    main_a, extra_a = builder()
    main_b, extra_b = builder()
    g.setup_yugioh_player(p1, main_a, extra_a)
    g.setup_yugioh_player(p2, main_b, extra_b)
    ai = YugiohAIAdapter(difficulty="medium")
    g.turn_manager.set_ai_handler(ai)
    g.turn_manager.ai_players.add(p1.id)
    g.turn_manager.ai_players.add(p2.id)
    await g.turn_manager.setup_game()
    turns = 0
    while turns < max_turns:
        if g.is_game_over():
            break
        await g.turn_manager.run_turn()
        turns += 1
    return turns


@pytest.mark.parametrize("name", ARCHETYPE_LIST)
def test_archetype_mirror_match_runs_without_crashing(name):
    run(run_one_match(name, ARCHETYPE_DECK_BUILDERS[name], max_turns=20))


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-q"]))
