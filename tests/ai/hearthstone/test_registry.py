"""Hearthstone's ladder entry (HS-9 step 7; CORE-2's registry contract).

- ``bench.load("hearthstone")`` finds the registry, and its pairings, decks and caps are the served ones;
- one pair of each rung against ``legacy`` finishes with no error;
- the deals of one seed are equal under two ``PYTHONHASHSEED``s, ids renumbered.

Run as a module, this file prints the deals' digests:
    python3 -m tests.ai.hearthstone.test_registry
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.core.fork import game_ids, renumber, state_digest
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import PORT, served

REPO = Path(__file__).resolve().parents[3]
DEALT = (("Mage", "Warrior"), ("Riftclash Pyromancer", "Riftclash Cryomancer"), ("Frierenrift Frieren", "Frierenrift Macht"))


def test_bench_loads_the_registry():
    loaded = bench.load("hearthstone")
    assert loaded is registry and loaded.GAME == "hearthstone"
    assert set(loaded.BOTS) == {"random", "legacy", "legacy-medium", "regular", "hard"}
    assert loaded.CAPS.turns >= 42 and loaded.CAPS.decisions > 0
    decks = {d for pairing in loaded.pairings() for d in pairing}
    assert decks == set(served()) and all(len(loaded.deck_list(d)) == 30 for d in decks)


@pytest.mark.parametrize("rung", ["random", "legacy", "legacy-medium", "regular", "hard"])
def test_one_pair_against_legacy_finishes_with_no_error(rung):
    result = bench.run(registry, rung, "legacy", pairs=1, run_seed=101)
    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"] if g["error"]]
    assert all(g["cause"] for g in result["games"])


def deals() -> list[str]:
    """Each deal's started game, digested with its library orders, ids renumbered."""
    out = []
    for deck_a, deck_b in DEALT:
        game = registry.deal(17, deck_a, deck_b)
        PORT.start(game)
        libraries = [[game.state.objects[o].name for o in game.state.zones[f"library_{pid}"].objects]
                     for pid in game.state.players]
        out.append(json.dumps(renumber([state_digest(game, PORT.facts(game)), libraries], game_ids(game))))
    return out


def test_the_deals_of_one_seed_are_equal_under_two_hash_seeds():
    runs = []
    for hash_seed in ("1", "2"):
        proc = subprocess.run([sys.executable, "-m", "tests.ai.hearthstone.test_registry"], cwd=REPO,
                              env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed},
                              capture_output=True, text=True, timeout=600)
        assert proc.returncode == 0, proc.stderr[-3000:]
        runs.append(json.loads(proc.stdout.strip().splitlines()[-1]))
    assert runs[0] == runs[1] and len(runs[0]) == len(DEALT)


if __name__ == "__main__":
    print(json.dumps(deals()))
