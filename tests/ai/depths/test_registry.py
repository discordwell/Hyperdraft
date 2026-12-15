"""Depths' ladder registry: a run replays, the same seed's legacy game gives one digest under any hash
seed (the registry seeds each legacy adapter), each rung finishes a pair against legacy, and a mixed
game asks the legacy seat through ``depths_actions.legacy_answer``."""
from __future__ import annotations

import json
import os
import subprocess
import sys

import pytest

from src.ai.core import bench
from src.ai.depths import registry as R
from src.engine import depths_actions as A


def _without_timing(result: dict) -> dict:
    return {k: v for k, v in result.items() if k != "timing"}


def test_a_run_against_random_replays():
    first = bench.run(bench.load("depths"), "legacy", "random", 2)
    second = bench.run(bench.load("depths"), "legacy", "random", 2)

    assert first["outcomes"]["error"] == 0, [g["error"] for g in first["games"]]
    assert json.dumps(_without_timing(first), sort_keys=True) == json.dumps(_without_timing(second), sort_keys=True)


_LEGACY_PAIR = """
import json
from src.ai.core import bench
from src.ai.depths import registry as R
result = bench.run(R, "legacy", "legacy-easy", 1, run_seed=7)
print(json.dumps([g["digest"] for g in result["games"]] + [result["outcomes"]["error"]]))
"""


def test_the_same_seeds_legacy_games_give_one_digest_under_two_hash_seeds():
    """Two ladder games against legacy with one seed, in two processes under PYTHONHASHSEED 1 and 2."""
    from tests.test_depths_event_log_unchanged import _code_root

    children = [subprocess.Popen([sys.executable, "-c", _LEGACY_PAIR], stdout=subprocess.PIPE, text=True,
                                 env=dict(os.environ, PYTHONHASHSEED=str(h), PYTHONPATH=_code_root()))
                for h in (1, 2)]
    one, two = (json.loads(child.communicate(timeout=600)[0].strip().splitlines()[-1]) for child in children)

    assert one == two
    assert one[-1] == 0 and one[0] != one[1]


@pytest.mark.parametrize("rung", sorted(R.BOTS))
def test_each_rung_plays_a_pair_against_legacy(rung):
    result = bench.run(R, rung, "legacy", 1)

    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
    first, second = result["games"]
    assert first["bots"] == [rung, "legacy"] and second["bots"] == ["legacy", rung]
    assert all(sum(g["calls"]) > 0 and g["cause"] for g in result["games"])


def test_a_mixed_game_asks_the_legacy_seat_through_legacy_answer(monkeypatch):
    asked = []
    real = A.legacy_answer

    def spy(game, adapter, d):
        asked.append((d.seat, d.kind))
        return real(game, adapter, d)

    monkeypatch.setattr(A, "legacy_answer", spy)
    seed = 11
    match = R.build_match(seed, "SUBS_wolfpack", "SUBS_carrier", R.BOTS["random"](1, "SUBS_wolfpack"),
                          R.BOTS["legacy"](2, "SUBS_carrier"))
    legacy_seat = list(match.game.state.players)[1]
    played = R.play(match, R.CAPS, bench.Meter(["random", "legacy"], {"random": [], "legacy": []}))

    assert {seat for seat, _kind in asked} == {legacy_seat}
    assert {A.MAIN, A.ATTACK, A.DETECT, A.INTERCEPT} <= {kind for _seat, kind in asked}
    assert played.calls[1] == len(asked)
