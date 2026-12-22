"""Seeded MTG and Hearthstone games, each played 8 turns by the legacy bots.

The tables are session-wide and never stepped: tests fork them. Fork cost is
recorded at turns 4 and 8 while they are played.
"""
from __future__ import annotations

import asyncio
import random
import statistics
import time
from dataclasses import dataclass, field

import pytest

from src.ai.core.fork import _dumps, fork, redeal_pools

SEED = 7
TURNS = 8
TIMED_TURNS = (4, 8)


def pools_for(game, seat: str) -> list[list[str]]:
    """What is hidden from ``seat``: its own library's order, and the opponent's hand with its library."""
    opponent = next(pid for pid in game.state.players if pid != seat)
    return [[f"library_{seat}"], [f"hand_{opponent}", f"library_{opponent}"]]


class PoolPort:
    """The one port method the core's tests need."""

    def redeal(self, world, seat: str, rng: random.Random) -> None:
        redeal_pools(world, seat, rng, pools_for(world, seat))


@dataclass
class Table:
    name: str
    game: object
    seats: tuple[str, str]
    cost: dict[int, dict[str, float]] = field(default_factory=dict)


def _median_ms(step, n: int = 5) -> float:
    times = []
    for _ in range(n):
        start = time.perf_counter()
        step()
        times.append(time.perf_counter() - start)
    return statistics.median(times) * 1000


def _measure(game, seat: str) -> dict[str, float]:
    port = PoolPort()
    forks = iter([fork(game) for _ in range(5)])
    rngs = iter([random.Random(i) for i in range(5)])
    return {
        "fork_ms": _median_ms(lambda: fork(game)),
        "redeal_ms": _median_ms(lambda: port.redeal(next(forks), seat, next(rngs))),
        "blob_kb": len(_dumps(game)[0]) / 1024,
    }


async def _play(table: Table) -> Table:
    for turn in range(1, TURNS + 1):
        if table.game.is_game_over():
            break
        await table.game.turn_manager.run_turn()
        if turn in TIMED_TURNS:
            table.cost[turn] = _measure(table.game, table.seats[0])
    return table


async def _mtg() -> Table:
    from src.ai import AIEngine
    from src.ai.strategies import MidrangeStrategy
    from src.cards import ALL_CARDS
    from src.decks.served import ALL_DECKS
    from src.decks.deck import load_deck
    from src.engine.game import Game

    game = Game()
    p1, p2 = game.add_player("P1"), game.add_player("P2")
    for card in load_deck(ALL_CARDS, ALL_DECKS["mono_red_netdeck"]):
        game.add_card_to_library(p1.id, card)
    for card in load_deck(ALL_CARDS, ALL_DECKS["sc64_2026_02_02_7th_ub_netdeck"]):
        game.add_card_to_library(p2.id, card)
    game.state.rng_seed = SEED
    game.shuffle_library(p1.id)
    game.shuffle_library(p2.id)
    game.set_ai_player(p1.id)
    game.set_ai_player(p2.id)
    bots = {p1.id: AIEngine(MidrangeStrategy(), "hard"), p2.id: AIEngine(MidrangeStrategy(), "hard")}

    async def act(pid, state, legal):
        return bots[pid].get_action(pid, state, legal)

    game.set_ai_action_handler(act)
    game.set_attack_handler(lambda pid, legal: bots[pid].get_attack_declarations(pid, game.state, legal))
    game.set_block_handler(lambda pid, attacks, legal: bots[pid].get_block_declarations(pid, game.state, attacks, legal))
    game.set_mulligan_handler(lambda pid, hand, count: True)
    await game.start_game()
    return await _play(Table("mtg", game, (p1.id, p2.id)))


async def _hearthstone() -> Table:
    from src.ai.hearthstone_adapter import HearthstoneAIAdapter
    from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES
    from src.engine.game import Game

    game = Game(mode="hearthstone")
    game.state.rng_seed = SEED
    p1, p2 = game.add_player("P1", life=30), game.add_player("P2", life=30)
    game.setup_hearthstone_player(p1, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(p2, HEROES["Warrior"], HERO_POWERS["Warrior"])
    for card in HEARTHSTONE_DECKS["Mage"]:
        game.add_card_to_library(p1.id, card)
    for card in HEARTHSTONE_DECKS["Warrior"]:
        game.add_card_to_library(p2.id, card)
    game.shuffle_library(p1.id)
    game.shuffle_library(p2.id)
    game.turn_manager.hearthstone_ai_handler = HearthstoneAIAdapter(difficulty="hard")
    game.turn_manager.ai_players = {p1.id, p2.id}
    game.get_mulligan_decision = lambda pid, hand, count: True
    await game.start_game()
    if not game.state.active_player:
        game.state.active_player = p1.id
    return await _play(Table("hearthstone", game, (p1.id, p2.id)))


def build(make) -> Table:
    """Play one seeded table on its own event loop, leaving the global random as it was."""
    saved = random.getstate()
    random.seed(SEED)
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(make())
    finally:
        loop.close()
        random.setstate(saved)


@pytest.fixture(scope="session")
def mtg_table() -> Table:
    return build(_mtg)


@pytest.fixture(scope="session")
def hearthstone_table() -> Table:
    return build(_hearthstone)


@pytest.fixture(params=["mtg", "hearthstone"])
def table(request) -> Table:
    return request.getfixturevalue(f"{request.param}_table")


@pytest.fixture
def replayed_table(table) -> Table:
    """``table`` played again from the same seeds: the same position under new ids."""
    return build({"mtg": _mtg, "hearthstone": _hearthstone}[table.name])


@pytest.fixture
def port() -> PoolPort:
    return PoolPort()


@pytest.fixture(autouse=True)
def _keep_global_random():
    """Forks stepped by the legacy bots draw from the global random; give it back unchanged."""
    saved = random.getstate()
    yield
    random.setstate(saved)
