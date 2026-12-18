"""Magic's bot (``src/ai/mtg/bot.py``; MTG-11 step 8): one view, one choice; a game against random-legal with
no error; the same seed, the same game, under two hash seeds; a plan that reaches main 2."""
from __future__ import annotations

import collections
import copy
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.fork import state_digest
from src.ai.core.seeds import bot_rng
from src.ai.mtg.bot import BUDGETS, Bot
from src.ai.mtg.port import PORT
from src.ai.mtg.registry import deal
from tests.ai.mtg.puzzle_setup import build, load_positions, seat_view
from tests.ai.mtg.test_bot_puzzles import _labelled, port_to_loader
from tests.time_bounds import Meter as TimeMeter

REPO = Path(__file__).resolve().parents[3]
CAPS = Caps(turns=12, decisions=600)
PAIRING = ("mono_red_netdeck", "azorius_simulacrum_netdeck")


def _position(pid):
    return next(p for p in load_positions() if p["id"] == pid)


def _choice(position, seed=5):
    built = build(position)
    PORT.adopt(built.game, built.decision)
    deck = position["setup"]["players"][position["seat"]]["deck"]
    action = Bot(built.seat, "hard", bot_rng(seed), deck=deck).decide(built.game, PORT.decision(built.game), PORT)
    return built, _labelled(built, port_to_loader(built, action))


def test_the_same_view_gives_the_same_choice_at_a_main_decision():
    """``mtg-curves-out`` dealt from two seeds: Azorius' hand and both libraries differ, Mono-Red's view does not."""
    first = _position("mtg-curves-out")
    second = copy.deepcopy(first)
    second["setup"]["seed"] = first["setup"]["seed"] + 1
    built = [build(p) for p in (first, second)]
    assert seat_view(built[0]) == seat_view(built[1])
    assert (sorted(built[0].game.state.objects[o].name for o in built[0].game.state.zones[f"hand_{built[0].seats['p2']}"].objects)
            != sorted(built[1].game.state.objects[o].name for o in built[1].game.state.zones[f"hand_{built[1].seats['p2']}"].objects))
    assert _choice(first)[1] == _choice(second)[1]


def test_the_same_view_gives_the_same_choice_at_a_respond_decision():
    """The one-drop twins: Mono-Red's hand differs, Azorius' view of the Hired Claw on the stack does not."""
    twins = [p for p in load_positions() if p.get("twin") == "one-drop"]
    assert len({repr(_choice(p)[1]) for p in twins}) == 1


def test_the_wrapped_bot_plans_without_changing_the_true_game():
    built = build(_position("mtg-curves-out"))
    game = built.game
    PORT.adopt(game, built.decision)
    before = state_digest(game, PORT.facts(game))
    Bot(built.seat, "hard", bot_rng(3), deck="mono_red_netdeck").decide(game, PORT.decision(game), PORT)
    assert state_digest(game, PORT.facts(game)) == before


def test_a_plan_reaches_main_2_past_the_attack_and_the_opponents_blocks():
    """``mtg-creature-after-combat``: the plan's line attacks and then acts again in the same turn."""
    position = _position("mtg-creature-after-combat")
    built = build(position)
    PORT.adopt(built.game, built.decision)
    bot = Bot(built.seat, "hard", bot_rng(5), deck="mono_red_netdeck")
    bot.decide(built.game, PORT.decision(built.game), PORT)
    line = bot.record[0][2].line
    attack = next(i for i, a in enumerate(line) if a.kind == "attack")
    assert attack < len(line) - 1, [a.label for a in line]


def _many_options_in_their_end_step():
    """``mtg-iceberg-in-their-end-step`` with Azorius (out of ``ai_players``) holding eight lands untapped, a Quantum
    Riddler, and a hand of 22: Aang's Iceberg, three Three Steps Ahead, Get Lost and 17 lands. Its response lists
    15 options (Pass, the Iceberg, Get Lost at each of four creatures, each Three Steps Ahead's modes 2, 3 and
    both), as the slowest responses of the ladder did, and each cast with mode 3 meets a discard of one card from
    a hand of 23 on its way."""
    position = copy.deepcopy(_position("mtg-iceberg-in-their-end-step"))
    players = position["setup"]["players"]
    players["p2"]["human"] = True    # out of ai_players, as a ladder seat of this bot is: the port asks its choices
    players["p1"]["battlefield"] += ["Hired Claw", "Burnout Bashtronaut"]
    players["p2"]["battlefield"] = ["Plains"] * 3 + ["Island"] * 3 + ["Hallowed Fountain"] * 2 + ["Quantum Riddler"]
    players["p2"]["hand"] += (["Three Steps Ahead"] * 3 + ["Get Lost"] + ["Island"] * 2 + ["Meticulous Archive"] * 4
                              + ["Floodfarm Verge"] * 4 + ["Demolition Field"] * 4 + ["Restless Anchorage"] * 3)
    return position


def test_a_response_of_many_options_meeting_a_large_discard_answers_within_a_second():
    """PLAN 1.4: every Hard decision other than a whole turn within 1 s at p95 on the reference machine. Over 4
    pairs against legacy (run seed 101) it read 1.04 s: the tail was responses of 12 to 18 options in the
    opponent's turn, each option played out and each choice met on the way (Three Steps Ahead's discard) answered
    one ply deep, a copy per card in hand. The median of three decisions, read through ``tests.time_bounds``."""
    built = build(_many_options_in_their_end_step())
    game = built.game
    PORT.adopt(game, built.decision)
    decision = PORT.decision(game)
    assert decision.kind == "respond"
    assert len([a for a in PORT.legal(game, decision) if a.disabled_reason is None]) == 15
    times = []
    for _ in range(3):
        bot = Bot(built.seat, "hard", bot_rng(5), deck="azorius_simulacrum_netdeck")
        meter = TimeMeter()
        with meter.part():
            bot.decide(game, decision, PORT)
        times.append(meter.reference_ms)
    assert sorted(times)[1] < 1000.0, [round(t) for t in times]


def _game(seed, hard_seat):
    game = deal(seed, *PAIRING)
    seats = list(game.state.players)
    bots = {s: (Bot(s, "hard", bot_rng(seed), deck=PAIRING[i]) if i == hard_seat else RandomLegal(s, bot_rng(seed + 9)))
            for i, s in enumerate(seats)}
    PORT.start(game)
    played = play_port(game, PORT, bots, CAPS, Meter(["a", "b"], collections.defaultdict(list)))
    return game, played


def test_a_seeded_hard_game_against_random_legal_plays_through_play_port():
    game, played = _game(21, 0)
    assert played.cause in ("life", "empty library", "turn cap", "decision cap")
    assert played.calls[0] > 10


REPLAY = """
import json, sys
from tests.ai.mtg.test_bot import _game
from src.ai.mtg.registry import Match, digest
game, played = _game(int(sys.argv[1]), 1)
print(json.dumps([digest(Match(game, {})), played.cause, played.turns]))
"""


def _replay(seed, hash_seed):
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
    done = subprocess.run([sys.executable, "-c", REPLAY, str(seed)], cwd=REPO, env=env, capture_output=True,
                          text=True, timeout=900)
    assert done.returncode == 0, done.stderr[-2000:]
    return json.loads(done.stdout.strip().splitlines()[-1])


def test_the_same_seed_plays_the_same_game_twice_and_under_two_hash_seeds():
    runs = [_replay(33, "1"), _replay(33, "1"), _replay(33, "2")]
    assert runs[0] == runs[1] == runs[2]


@pytest.mark.parametrize("tier", sorted(BUDGETS))
def test_each_tier_plans_under_regulars_search_nodes_so_the_turn_cap_binds(tier):
    """CORE-5: a budget under 96 search nodes keeps a turn's plans within twice a plan's copies."""
    assert BUDGETS[tier].search_nodes < 96
