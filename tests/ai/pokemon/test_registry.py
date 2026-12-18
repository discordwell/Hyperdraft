"""Pokémon on the ladder (``src.ai.pokemon.registry``): every rung finishes a pair against ``legacy`` with no
error and each record names its bots by seat; a random pair replays under two ``PYTHONHASHSEED``s; a legacy seat
draws on its own stream and leaves the global ``random`` as it found it."""
from __future__ import annotations

import json
import os
import random
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.pokemon import registry as R

ROOT = Path(__file__).resolve().parents[3]


def test_the_registry_meets_the_bench_contract():
    assert R.GAME == "pokemon"
    assert R.pairings() == [("fire", "water"), ("water", "fire")]
    assert sorted(R.BOTS) == ["hard", "legacy", "legacy-easy", "legacy-medium", "random", "regular"]
    for deck in ("fire", "water"):
        names = R.deck_list(deck)
        assert len(names) == 60 and f"{deck.title()} Energy" in names
    assert bench.load("pokemon") is R


@pytest.mark.parametrize("rung", ["random", "regular", "hard", "legacy", "legacy-medium", "legacy-easy"])
def test_one_pair_of_each_rung_against_legacy_finishes_with_no_error(rung):
    out = bench.run(R, rung, "legacy", 1, run_seed=3)
    errors = [g["error"] for g in out["games"] if g["error"]]
    assert not errors, errors[0]
    assert [g["bots"] for g in out["games"]] == [[rung, "legacy"], ["legacy", rung]]
    for g in out["games"]:
        assert g["cause"] in ("prizes", "no_pokemon", "deck_out") and g["turns"] <= R.CAPS.turns
        assert sum(g["calls"]) > 0 and len(g["casts"]) == 2 and g["digest"]


_RUNNER = (
    "import json\n"
    "from src.ai.core import bench\n"
    "from src.ai.pokemon import registry\n"
    "out = bench.run(registry, 'random', 'random', 2, run_seed=4)\n"
    "print(json.dumps([[g['digest'], g['outcome'], g['turns']] for g in out['games']]))\n"
)


def _random_pairs(hash_seed: int) -> list:
    env = {**os.environ, "PYTHONPATH": str(ROOT), "PYTHONHASHSEED": str(hash_seed)}
    out = subprocess.run([sys.executable, "-c", _RUNNER], cwd=ROOT, env=env, capture_output=True, text=True,
                         check=True, timeout=600).stdout
    return json.loads(out.strip().splitlines()[-1])


def test_a_random_pair_replays_under_two_hash_seeds():
    assert _random_pairs(1) == _random_pairs(2)


def test_a_legacy_seat_draws_on_its_own_stream_and_leaves_the_global_random_as_it_was():
    random.seed(2026)
    outside = random.getstate()
    match = R.build_match(11, "water", "fire", R.Legacy("medium", 5), R.Legacy("easy", 6))
    streams = {pid: bot.stream.getstate() for pid, bot in match.bots.items()}
    while R.PORT.decision(match.game) is not None and match.game.state.turn_number < 6:
        R.step(match)
    assert random.getstate() == outside
    assert all(bot.stream.getstate() != streams[pid] for pid, bot in match.bots.items())
