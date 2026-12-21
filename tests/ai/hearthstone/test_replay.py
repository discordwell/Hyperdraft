"""A seeded Hearthstone game replays the same in any process (HS-9 step 4; PLAN §2.1).

One seeded game, a bot on both seats (random-legal to the end, and the new bot at Regular to turn 10), played
through the port in two processes under ``PYTHONHASHSEED`` 1 and 2, gives the same id-free ``state_digest`` (with
the port's facts) after every half-turn. In one process, the same
deal and the same bot seeds give the same choices: each action's label and the digest after it.

Run as a module, this file plays the game and writes what it saw:
    python3 -m tests.ai.hearthstone.test_replay <out.json> <bot>
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import state_digest
from src.ai.core.seeds import bot_rng
from src.ai.hearthstone.port import PORT
from src.ai.hearthstone.registry import deal

REPO = Path(__file__).resolve().parents[3]
SEED = 41
DECKS = ("Hunter", "Priest")
BOTS = {"random": (lambda seat, rng: RandomLegal(seat, rng), 60), "regular": (lambda seat, rng: _bot(seat, rng), 10)}


def _bot(seat, rng):
    from src.ai.hearthstone.bot import Bot
    return Bot(seat, "regular", rng)


def play(bot: str) -> dict[str, list]:
    """The game's per-half-turn digests and each action's label with the digest after it."""
    make, cap = BOTS[bot]
    game = deal(SEED, *DECKS)
    PORT.start(game)
    bots = {pid: make(pid, bot_rng(SEED * 10 + k)) for k, pid in enumerate(game.state.players)}
    halves, choices = [], []
    while (d := PORT.decision(game)) is not None and game.state.turn_number <= cap:
        action = bots[d.seat].decide(game, d, PORT)
        assert PORT.apply(game, action).ok
        after = state_digest(game, PORT.facts(game))
        choices.append([action.label, after])
        if action.kind == "end_turn" or PORT.decision(game) is None:
            halves.append(after)
    return {"halves": halves, "choices": choices}


@pytest.mark.parametrize("bot", sorted(BOTS))
def test_one_game_replays_the_same_in_two_processes(bot, tmp_path):
    procs = {
        hash_seed: subprocess.Popen(
            [sys.executable, "-m", "tests.ai.hearthstone.test_replay", str(tmp_path / f"{hash_seed}.json"), bot],
            cwd=REPO, env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed},
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        for hash_seed in ("1", "2")
    }
    for hash_seed, proc in procs.items():
        _, err = proc.communicate(timeout=900)
        assert proc.returncode == 0, f"PYTHONHASHSEED={hash_seed} failed:\n{err[-3000:]}"
    one, two = (json.loads((tmp_path / f"{h}.json").read_text()) for h in ("1", "2"))
    assert len(one["halves"]) >= 9
    assert one["halves"] == two["halves"]


@pytest.mark.parametrize("bot", sorted(BOTS))
def test_the_same_seeds_give_the_same_choices(bot):
    first, second = play(bot), play(bot)
    assert len(first["choices"]) > 15
    assert first["choices"] == second["choices"]


if __name__ == "__main__":
    Path(sys.argv[1]).write_text(json.dumps(play(sys.argv[2])))
