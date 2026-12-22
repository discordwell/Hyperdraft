"""
Beyond Ravnica — full 10-guild smoke test.

Validates that the package aggregator exposes all 10 guilds, that every guild
registry holds 15 cards, every deck builder yields 60 cards, and that each
guild plays one AI-vs-AI match without crashing.

Run: pytest tests/test_beyond_ravnica_full.py
"""

import asyncio
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest

from src.engine.game import Game
from src.cards.pokemon.beyond.ravnica import (
    BEYOND_RAVNICA_CARDS,
    GUILD_REGISTRIES,
    GUILD_DECK_BUILDERS,
)


EXPECTED_GUILDS = {
    "azorius", "boros", "dimir", "golgari", "gruul",
    "izzet", "orzhov", "rakdos", "selesnya", "simic",
}
GUILD_LIST = sorted(EXPECTED_GUILDS)

# d9a49eb47 expanded every guild to 15 cards (150 in all) and these checks pin
# that size. Later passes added cards to six guilds (measured 2026-12-12:
# azorius 18, dimir 18, golgari 16, izzet 16, orzhov 17, simic 16; 161 in all).
SET_GREW = "stale check: the set grew past the 15-per-guild, 150-card size it pins"
GREWN_GUILDS = {"azorius", "dimir", "golgari", "izzet", "orzhov", "simic"}


def check(name, condition, detail=""):
    assert condition, f"{name} — {detail}" if detail else name


def run(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


def test_aggregator_exposes_ten_guilds():
    check("GUILD_REGISTRIES has 10 entries",
          set(GUILD_REGISTRIES.keys()) == EXPECTED_GUILDS,
          f"got {sorted(GUILD_REGISTRIES.keys())}")
    check("GUILD_DECK_BUILDERS has 10 entries",
          set(GUILD_DECK_BUILDERS.keys()) == EXPECTED_GUILDS)


@pytest.mark.parametrize("guild", [
    pytest.param(g, marks=pytest.mark.xfail(strict=True, reason=SET_GREW))
    if g in GREWN_GUILDS else g
    for g in GUILD_LIST
])
def test_guild_registry_has_15_cards(guild):
    registry = GUILD_REGISTRIES[guild]
    check(f"{guild} registry has 15 cards",
          len(registry) == 15, f"got {len(registry)}")


@pytest.mark.parametrize("guild", GUILD_LIST)
def test_guild_deck_builds_to_60(guild):
    deck = GUILD_DECK_BUILDERS[guild]()
    check(f"{guild} deck = 60", len(deck) == 60, f"got {len(deck)}")


@pytest.mark.xfail(strict=True, reason=SET_GREW)
def test_aggregate_registry_has_150_cards():
    check("BEYOND_RAVNICA_CARDS has 150 entries",
          len(BEYOND_RAVNICA_CARDS) == 150,
          f"got {len(BEYOND_RAVNICA_CARDS)}")


async def run_one_match(guild_a, guild_b):
    from src.ai.pokemon_adapter import PokemonAIAdapter
    g = Game(mode="pokemon")
    g.state.rng_seed = 42
    p1 = g.add_player(guild_a)
    p2 = g.add_player(guild_b)
    g.setup_pokemon_player(p1, GUILD_DECK_BUILDERS[guild_a]())
    g.setup_pokemon_player(p2, GUILD_DECK_BUILDERS[guild_b]())
    ai = PokemonAIAdapter(difficulty="medium")
    g.turn_manager.set_ai_handler(ai)
    g.turn_manager.set_ai_player(p1.id)
    g.turn_manager.set_ai_player(p2.id)
    g.turn_manager.turn_order = [p1.id, p2.id]
    await g.turn_manager.setup_game()
    for _ in range(80):
        if g.is_game_over():
            break
        await g.turn_manager.run_turn()


# Every guild plays at least once: pair guild i with guild (i+1) mod 10.
@pytest.mark.parametrize("guild_a, guild_b", [
    (a, GUILD_LIST[(i + 1) % len(GUILD_LIST)]) for i, a in enumerate(GUILD_LIST)
], ids=lambda g: g)
def test_ai_vs_ai_match_runs_without_crashing(guild_a, guild_b):
    random.seed(42)
    run(run_one_match(guild_a, guild_b))


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-q"]))
