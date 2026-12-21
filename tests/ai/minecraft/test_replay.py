"""One seed gives one Minecraft game, whatever ids the engine draws (PLAN §1.10's first tests, §5's id row).

Engine ids come from ``uuid4`` (``src/engine/types.py``) and no seed reaches them. A seeded game
between two legacy bots, played twice in this process with ``uuid4`` drawing from two different
seeded streams, gives one event digest once ids are renumbered by first appearance. A difference
means a line orders by an id's value: the legacy bot broke a tie between two cards of equal score
by object id (``_choose_card_to_play``), so of two copies of one card it played the one whose
random id sorted last. The three games are ones that tie diverged at the cut (MC-9, step 0).
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import random
import uuid
from enum import Enum

import pytest

import src.engine.types as engine_types
from src.ai.core.fork import game_ids, renumber
from src.ai.minecraft_adapter import MinecraftAIAdapter
from src.cards.minecraft import MINECRAFT_STARTER_DECKS
from src.engine.game import Game

MAX_TURNS = 60


def _plain(value):
    if isinstance(value, Enum):
        return value.name
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {str(_plain(k)): _plain(v) for k, v in value.items()}
    return type(value).__name__


def _legacy_game_digest(seed: int, deck_a: str, deck_b: str) -> str:
    game = Game(mode="minecraft")
    game.state.rng_seed = seed
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_minecraft_player(a, MINECRAFT_STARTER_DECKS[deck_a]())
    game.setup_minecraft_player(b, MINECRAFT_STARTER_DECKS[deck_b]())
    game.shuffle_library(a.id)
    game.shuffle_library(b.id)
    game.set_ai_player(a.id)
    game.set_ai_player(b.id)
    game.turn_manager.set_ai_handler(MinecraftAIAdapter())

    async def play():
        await game.start_game()
        while not game.is_game_over() and game.state.turn_number < MAX_TURNS:
            await game.turn_manager.run_turn()

    asyncio.run(play())
    log = [[e.type.name, _plain(e.payload)] for e in game.state.event_log]
    text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"))
    return hashlib.sha256(text.encode()).hexdigest()


def _id_stream(seed: int):
    rng = random.Random(seed)
    return lambda: uuid.UUID(int=rng.getrandbits(128), version=4)


@pytest.mark.parametrize("seed, deck_a, deck_b", [
    (1001, "miner", "raider"),
    (1004, "box_of_horrors", "trial_chambers"),
    (1008, "deep_dark_echo", "bastion_raid"),
])
def test_a_seeded_legacy_game_gives_one_digest_under_two_id_streams(monkeypatch, seed, deck_a, deck_b):
    digests = []
    for ids_seed in (11, 22):
        monkeypatch.setattr(engine_types, "uuid4", _id_stream(ids_seed))
        digests.append(_legacy_game_digest(seed, deck_a, deck_b))

    assert digests[0] == digests[1]
