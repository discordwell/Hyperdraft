"""The same seed plays the same Pokémon game twice (PLAN §1.10, §2.5): through the registry, in two processes under
``PYTHONHASHSEED`` 1 and 2, and again with the id stream disturbed (a few more ``new_id()`` draws between moves),
the event log's id-free digest is one. Engine ids are ``uuid4`` (``src/engine/types.py``), new in every process, so
a line that orders by raw id changes the game between processes."""
from __future__ import annotations

import functools
import os
import random
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.pokemon import registry as R
from src.engine.types import new_id

ROOT = Path(__file__).resolve().parents[3]
GAMES = {
    "random": (5, "fire", "water", ("random", "random")),
    "legacy": (6, "water", "fire", ("legacy", "legacy-medium")),
}


def play_digest(kind: str, disturb: int) -> str:
    """One seeded game of ``kind`` played to its end through the registry; with ``disturb``, that many extra
    ``new_id()`` draws (from a fixed stream) after every move."""
    seed, deck_a, deck_b, (bot_a, bot_b) = GAMES[kind]
    match = R.build_match(seed, deck_a, deck_b, R.BOTS[bot_a](seed + 1, deck_a), R.BOTS[bot_b](seed + 2, deck_b))
    extra = random.Random(disturb)
    caps = R.CAPS
    while R.PORT.decision(match.game) is not None and match.game.state.turn_number <= caps.turns \
            and sum(match.calls) < caps.decisions:
        R.step(match)
        for _ in range(extra.randrange(disturb + 1) if disturb else 0):
            new_id()
    assert R.PORT.outcome(match.game) is not None, "the game hit a cap"
    return R.digest(match)


_RUNNER = (
    "import sys\n"
    "from tests.ai.pokemon.test_replay import play_digest\n"
    "print(play_digest(sys.argv[1], int(sys.argv[2])))\n"
)


@functools.lru_cache(maxsize=None)
def _digest(kind: str, hash_seed: int, disturb: int) -> str:
    env = {**os.environ, "PYTHONPATH": str(ROOT), "PYTHONHASHSEED": str(hash_seed)}
    out = subprocess.run([sys.executable, "-c", _RUNNER, kind, str(disturb)], cwd=ROOT, env=env,
                         capture_output=True, text=True, check=True, timeout=600).stdout
    return out.strip().splitlines()[-1]  # importing src prints set-loading lines; the digest is the last line


@pytest.mark.parametrize("kind", sorted(GAMES))
def test_a_seeded_game_replays_in_two_processes(kind):
    assert _digest(kind, 1, 0) == _digest(kind, 2, 0)


@pytest.mark.parametrize("kind", sorted(GAMES))
def test_a_seeded_game_replays_with_the_id_stream_disturbed(kind):
    assert _digest(kind, 1, 0) == _digest(kind, 2, 3) == _digest(kind, 1, 7)
