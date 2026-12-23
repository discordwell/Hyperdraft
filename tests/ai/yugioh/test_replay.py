"""One seed gives one Yu-Gi-Oh! game (PLAN §1.10's first tests, §5's id row).

The deal and the coin flip draw from the game's own RNG (``state.rng_seed``), never the global ``random``. A
seeded random-legal game and a seeded game between two legacy bots give one digest of their event logs, once
ids are renumbered by first appearance: twice in one process, and in two interpreters with different
``PYTHONHASHSEED`` values and ``uuid4`` left as shipped (so every id differs). A difference means some line
orders by a raw id or by a set's order.
"""
from __future__ import annotations

import os
import random
import subprocess
import sys
from pathlib import Path

from tests.ai.yugioh.deal import deal, dealt

REPO = Path(__file__).resolve().parents[3]

CHILD = r'''
import asyncio, hashlib, json, random, sys
from enum import Enum
from src.ai.core.fork import game_ids, renumber
from src.engine import yugioh_legal_actions as L
from tests.ai.yugioh.deal import deal, pairing, random_legal

def plain(v):
    if isinstance(v, Enum):
        return v.name
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    if isinstance(v, dict):
        return {str(plain(k)): plain(x) for k, x in v.items()}
    return type(v).__name__

def play(kind, seed):
    random.seed(seed)
    game = deal(seed, *pairing(seed))
    if kind == "random":
        L.start(game)
        random_legal(game, random.Random(seed))
    else:
        from src.ai.yugioh_adapter import YugiohAIAdapter
        from src.cards.yugioh.decks import YGO_DECKS
        from src.server.modes.ygo import SeatAdapters
        tm = game.turn_manager
        adapters = {}
        for pid, key in zip(game.state.players, pairing(seed)):
            adapters[pid] = YugiohAIAdapter(difficulty="hard")
            adapters[pid].strategy = YGO_DECKS[key].strategy
        tm.ai_players = set(adapters)
        tm.set_ai_handler(SeatAdapters(adapters))
        while not game.is_game_over() and tm.turn_number < 60:
            asyncio.run(tm.run_turn())
    log = [[e.type.name, plain(e.payload)] for e in game.state.event_log]
    text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"), ensure_ascii=True)
    return f"{len(log)} {game.state.turn_number} {hashlib.sha256(text.encode()).hexdigest()}"

if __name__ == "__main__":
    print(play(sys.argv[1], int(sys.argv[2])))
'''


def _digest(kind: str, seed: int, hash_seed: str) -> str:
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
    proc = subprocess.run([sys.executable, "-c", CHILD, kind, str(seed)], cwd=REPO, env=env,
                          capture_output=True, text=True, timeout=600)
    assert proc.returncode == 0, proc.stderr[-3000:]
    return proc.stdout.strip().splitlines()[-1]


def test_one_seed_deals_one_game_whatever_the_global_random_holds():
    """Two deals with ``state.rng_seed = 7``, the global ``random`` seeded 1 and then 2, give the same hands,
    libraries and first player."""
    runs = []
    for global_seed in (1, 2):
        random.seed(global_seed)
        runs.append(dealt(deal(7)))
    assert runs[0] == runs[1]


def test_the_same_seed_gives_the_same_game_twice_in_one_process():
    namespace: dict = {"__name__": "replay_child"}
    exec(compile(CHILD, "replay_child", "exec"), namespace)
    for kind in ("random", "legacy"):
        assert namespace["play"](kind, 41) == namespace["play"](kind, 41)


def test_a_random_legal_game_replays_under_two_hash_seeds():
    assert _digest("random", 41, "1") == _digest("random", 41, "2")


def test_a_legacy_game_replays_under_two_hash_seeds():
    assert _digest("legacy", 42, "1") == _digest("legacy", 42, "2")
