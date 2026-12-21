"""Magic's ladder registry (MTG-9, step 9): every rung plays a pair against legacy, a legacy seat
in a port game is asked through its own interface, and a random-legal pair replays under any
hash seed."""
from __future__ import annotations

import collections
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.core.bench import Caps, Meter
from src.ai.mtg import registry as R

ROOT = Path(__file__).resolve().parents[3]
SHORT = Caps(turns=8, decisions=R.CAPS.decisions)


def test_the_pairings_are_every_pair_of_the_served_decks():
    from src.decks.served import ALL_DECKS

    decks = list(ALL_DECKS)
    pairs = R.pairings()
    assert len(pairs) == 36 and len(set(pairs)) == 36
    assert all(decks.index(a) <= decks.index(b) for a, b in pairs)
    assert all(len(R.deck_list(d)) == 60 for d in decks)


@pytest.mark.parametrize("rung", ["legacy", "legacy-medium", "random"])
def test_each_rung_plays_a_pair_against_legacy(monkeypatch, rung):
    monkeypatch.setattr(R, "CAPS", SHORT)  # eight turns: the pair is about the driver, not the result
    result = bench.run(R, rung, "legacy", 1)

    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
    first, second = result["games"]
    assert first["bots"] == [rung, "legacy"] and second["bots"] == ["legacy", rung]
    assert all(sum(g["calls"]) > 0 for g in result["games"])
    assert all(sum(sum(c.values()) for c in g["casts"]) > 0 for g in result["games"])


def test_a_legacy_seat_in_a_port_game_is_asked_through_its_own_interface(monkeypatch):
    """Random in seat 0, legacy in seat 1: the legacy seat is in ai_players (the engine answers its
    choices) and its AIEngine is asked at its priority, attack and block decisions."""
    from src.ai import AIEngine

    seed = 5
    x, y = R.pairings()[3]
    match = R.build_match(seed, x, y, R.BOTS["random"](seed, x), R.BOTS["legacy"](seed, y))
    random_seat, legacy_seat = list(match.game.state.players)
    assert isinstance(match.bots[legacy_seat], AIEngine)
    assert match.game.priority_system.ai_players == {legacy_seat}
    asked = collections.Counter()
    for name in ("get_action", "get_attack_declarations", "get_block_declarations"):
        real = getattr(AIEngine, name)

        def counted(self, *args, real=real, name=name):
            asked[name] += 1
            return real(self, *args)
        monkeypatch.setattr(AIEngine, name, counted)
    played = R.play(match, Caps(turns=12, decisions=R.CAPS.decisions), Meter(["random", "legacy"],
                                                                                 collections.defaultdict(list)))
    assert played.calls[1] == sum(asked.values()) + 1  # + the legacy seat's mulligan
    assert asked["get_action"] > 0


def _random_pair_digests(hash_seed: int) -> list[str]:
    code = ("import json; from src.ai.core import bench; from src.ai.core.bench import Caps; "
            "from src.ai.mtg import registry as R; R.CAPS = Caps(turns=12, decisions=R.CAPS.decisions); "
            "r = bench.run(R, 'random', 'random', 1); "
            "print(json.dumps([g['digest'] for g in r['games']] + [g['error'] or '' for g in r['games']]))")
    env = {**os.environ, "PYTHONHASHSEED": str(hash_seed), "PYTHONPATH": str(ROOT)}
    proc = subprocess.run([sys.executable, "-c", code], cwd=ROOT, env=env, capture_output=True, text=True, timeout=600)
    assert proc.returncode == 0, proc.stderr[-2000:]
    return json.loads(proc.stdout.strip().splitlines()[-1])


def test_a_random_pair_replays_under_two_hash_seeds():
    first, second = _random_pair_digests(1), _random_pair_digests(2)
    assert first[2:] == ["", ""]
    assert first == second
    assert first[0] != first[1]


def test_a_legacy_answer_the_engine_refuses_is_asked_again_as_the_priority_loop_does():
    """The ladder's random-against-legacy run met "Bitter Triumph: nothing happened" from the
    legacy seat and stopped the game with an error; run_turn's loop refuses such an answer and asks
    the seat again. Here the legacy bot's first priority answer names a card it cannot cast."""
    from src.ai import AIEngine
    from src.ai.strategies import MidrangeStrategy
    from src.engine.priority import ActionType, PlayerAction

    class Stubborn(AIEngine):
        refused = 0

        def get_action(self, player_id, state, legal):
            if not self.refused:
                self.refused = 1
                library = state.zones[f"library_{player_id}"].objects
                return PlayerAction(type=ActionType.CAST_SPELL, player_id=player_id, card_id=library[0])
            return super().get_action(player_id, state, legal)

    seed = 5
    x, y = R.pairings()[3]
    legacy = Stubborn(MidrangeStrategy(), "hard")
    match = R.build_match(seed, x, y, R.BOTS["random"](seed, x), legacy)
    played = R.play(match, Caps(turns=10, decisions=R.CAPS.decisions), Meter(["random", "legacy"],
                                                                                 collections.defaultdict(list)))
    assert legacy.refused == 1 and played.calls[1] > 1


@pytest.mark.parametrize("a,b", [("hard", "legacy"), ("regular", "random")])
def test_the_new_bots_rungs_play_a_pair_and_each_record_names_its_bots_by_seat(monkeypatch, a, b):
    """MTG-11: a pair of hard against legacy and one of regular against random finish with no error, eight turns
    each (the pair is about the rungs, not the result); a's calls are timed with their kind and turn."""
    monkeypatch.setattr(R, "CAPS", SHORT)
    result = bench.run(R, a, b, 1)
    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
    first, second = result["games"]
    assert first["bots"] == [a, b] and second["bots"] == [b, a]
    assert result["timing"]["labels"][a]["turns"] > 0
