"""Minecraft's ladder registry: a run replays, one seed's legacy game gives one digest under two hash
seeds, the registry plays the served game (an all-legacy game's digest is ``run_turn``'s for the same
deal), each rung finishes a pair against legacy, and a mixed game asks the legacy seat through its
dispatcher."""
from __future__ import annotations

import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.minecraft import registry as R
from src.ai.minecraft_adapter import MinecraftAIAdapter
from src.cards.minecraft import MINECRAFT_STARTER_DECKS
from src.engine.game import Game
from src.engine.minecraft_turn import run_sync

REPO = Path(__file__).resolve().parents[3]


def _without_timing(result: dict) -> dict:
    return {k: v for k, v in result.items() if k != "timing"}


def test_a_run_against_random_replays():
    first = bench.run(bench.load("minecraft"), "legacy", "random", 2)
    second = bench.run(bench.load("minecraft"), "legacy", "random", 2)

    assert first["outcomes"]["error"] == 0, [g["error"] for g in first["games"]]
    assert json.dumps(_without_timing(first), sort_keys=True) == json.dumps(_without_timing(second), sort_keys=True)


_LEGACY_PAIR = """
import json
from src.ai.core import bench
from src.ai.minecraft import registry as R
result = bench.run(R, "legacy", "legacy", 1, run_seed=7)
print(json.dumps([g["digest"] for g in result["games"]] + [result["outcomes"]["error"]]))
"""


def test_the_same_seeds_legacy_games_give_one_digest_under_two_hash_seeds():
    """A ladder pair of legacy games with one seed, in two processes under PYTHONHASHSEED 1 and 2."""
    children = [subprocess.Popen([sys.executable, "-c", _LEGACY_PAIR], stdout=subprocess.PIPE, text=True, cwd=REPO,
                                 env=dict(os.environ, PYTHONHASHSEED=str(h), PYTHONPATH=str(REPO)))
                for h in (1, 2)]
    one, two = (json.loads(child.communicate(timeout=600)[0].strip().splitlines()[-1]) for child in children)

    assert one == two
    assert one[-1] == 0


@pytest.mark.parametrize("seed, deck_a, deck_b", [(11, "builder", "raider"), (12, "deep_dark_echo", "bastion_raid")])
def test_an_all_legacy_game_through_the_registry_is_the_game_run_turn_plays(seed, deck_a, deck_b):
    match = R.build_match(seed, deck_a, deck_b, R.BOTS["legacy"](1, deck_a), R.BOTS["legacy"](2, deck_b))
    played = R.play(match, R.CAPS, bench.Meter(["legacy", "legacy"], {"legacy": []}))

    game = Game(mode="minecraft")
    game.state.rng_seed = seed
    players = [game.add_player("Player"), game.add_player("AI Opponent")]
    for player, deck in zip(players, (deck_a, deck_b)):
        game.setup_minecraft_player(player, MINECRAFT_STARTER_DECKS[deck]())
        game.shuffle_library(player.id)
    for player in players:
        game.set_ai_player(player.id)
    game.turn_manager.set_ai_handler(MinecraftAIAdapter())
    game.state.turn_data["mc_human_players"] = []
    run_sync(game.start_game())

    async def served():
        while not game.is_game_over() and game.state.turn_number < R.CAPS.turns:
            await game.turn_manager.run_turn()

    asyncio.run(served())

    assert played.cause != bench.TURN_CAP and game.is_game_over()
    assert R.digest(match) == R.digest(R.Match(game, {}))


@pytest.mark.parametrize("rung", sorted(R.BOTS))
def test_each_rung_plays_a_pair_against_legacy(rung):
    result = bench.run(R, rung, "legacy", 1)

    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
    first, second = result["games"]
    assert first["bots"] == [rung, "legacy"] and second["bots"] == ["legacy", rung]
    assert all(sum(g["calls"]) > 0 and g["cause"] for g in result["games"])


def test_a_mixed_game_asks_the_legacy_seat_through_its_dispatcher(monkeypatch):
    asked = []
    take_turn, choose_blockers = R._Dispatch.take_turn, R._Dispatch.choose_blockers

    async def spy_turn(self, player_id, state, game):
        asked.append((player_id, "main"))
        return await take_turn(self, player_id, state, game)

    def spy_block(self, state, defender_id, attackers):
        asked.append((defender_id, "block"))
        return choose_blockers(self, state, defender_id, attackers)

    monkeypatch.setattr(R._Dispatch, "take_turn", spy_turn)
    monkeypatch.setattr(R._Dispatch, "choose_blockers", spy_block)
    match = R.build_match(11, "raider", "builder", R.BOTS["random"](1, "raider"), R.BOTS["legacy"](2, "builder"))
    legacy_seat = list(match.game.state.players)[1]
    played = R.play(match, R.CAPS, bench.Meter(["random", "legacy"], {"random": [], "legacy": []}))

    assert {seat for seat, _kind in asked} == {legacy_seat}
    assert {"main", "block"} <= {kind for _seat, kind in asked}
    assert played.calls[1] == len(asked)
