"""One seed gives one game (PLAN §1.10's first tests, §5's id row).

A seeded random-legal game and a seeded game between two legacy bots, each
played in two interpreters with different ``PYTHONHASHSEED`` values and
``uuid4`` left as shipped (so every id differs), give the same digest of
their event logs once ids are renumbered by first appearance. A difference
means some line orders by a raw id or by a set's order.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]

CHILD = r'''
import hashlib, json, random, sys
from enum import Enum
from src.ai.core.fork import game_ids, renumber
from src.engine import finance_actions as A
from tests.test_finance_actions import deal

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

kind, seed = sys.argv[1], int(sys.argv[2])
game = deal("FINA_derivatives", "FINA_dark_arbitrage", seed)
if kind == "random":
    A.start(game)
    rng = random.Random(seed)
    while (d := A.decision(game)) is not None and game.state.turn_number <= 60:
        enabled = [a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]
        assert A.apply(game, rng.choice(enabled)).ok
else:
    import asyncio
    from src.ai.finance_adapter import FinanceAIAdapter
    tm = game.turn_manager
    for k, pid in enumerate(tm.turn_order):
        tm.set_ai_handler(pid, FinanceAIAdapter("hard", rng=random.Random(seed + k)))
    while not game.is_game_over() and tm.turn_number < 60:
        asyncio.run(tm.run_turn())
log = [[e.type.name, plain(e.payload)] for e in game.state.event_log]
text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"), ensure_ascii=True)
print(len(log), game.state.turn_number, hashlib.sha256(text.encode()).hexdigest())
'''


def _digest(kind: str, seed: int, hash_seed: str) -> str:
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
    proc = subprocess.run([sys.executable, "-c", CHILD, kind, str(seed)], cwd=REPO, env=env,
                          capture_output=True, text=True, timeout=600)
    assert proc.returncode == 0, proc.stderr[-3000:]
    return proc.stdout.strip().splitlines()[-1]


def test_a_random_legal_game_replays_under_two_hash_seeds():
    assert _digest("random", 41, "1") == _digest("random", 41, "2")


def test_a_legacy_game_replays_under_two_hash_seeds():
    assert _digest("legacy", 42, "1") == _digest("legacy", 42, "2")
