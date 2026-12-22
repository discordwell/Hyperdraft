"""Measured matches: replay, determinism, no clock, the balance shape and the port loop.

SCP's quick bots are the real path (``src/ai/scp/registry.py``); a take-1-or-2
pile game written here drives ``play_port``.
"""
from __future__ import annotations

import ast
import itertools
import json
import os
import subprocess
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import pytest

from src.ai.core import bench
from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, RandomLegal
from src.ai.core.port import Action, Decision, Outcome, Result
from src.ai.core.seeds import bot_rng

REPO = Path(__file__).resolve().parents[3]
SCP = bench.load("scp")
SCP_DECKS = list(dict.fromkeys(d for p in SCP.pairings() for d in p))


def _games(result: dict[str, Any]) -> list[tuple]:
    return [(tuple(g["pairing"]), g["index"], g["game"], g["outcome"], g["cause"], g["turns"], g["digest"])
            for g in result["games"]]


# ---------------------------------------------------------------- Proof 1: replay
PROBE = (
    "from src.ai.core import bench\n"
    "r = bench.run(bench.load('scp'), 'quick', 'random', 20)\n"
    "for g in r['games']:\n"
    "    print('GAME', *g['pairing'], g['index'], g['game'], g['outcome'], g['cause'], g['turns'], g['digest'])\n"
)


def test_twenty_pairs_replay_identically_under_two_hash_seeds():
    procs = [subprocess.Popen([sys.executable, "-c", PROBE], cwd=REPO, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                              text=True, env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed})
             for hash_seed in ("1", "2")]
    outs = [p.communicate(timeout=600) for p in procs]
    assert [p.returncode for p in procs] == [0, 0], outs[0][1][-3000:]
    lines = [[line for line in out.splitlines() if line.startswith("GAME ")] for out, _ in outs]

    assert len(lines[0]) == 40
    assert lines[0] == lines[1]
    assert len({line.split()[-1] for line in lines[0]}) >= 20  # 20 deals, 20 different games at least


# ---------------------------------------------------------------- Proof 2: same run, same JSON
def _first_game_that_differs(first: dict[str, Any], second: dict[str, Any]) -> str:
    for g1, g2 in zip(first["games"], second["games"]):
        if g1 != g2:
            key = next(k for k in g1 if g1[k] != g2.get(k))
            return (f"game {g1['pairing']} index {g1['index']} game {g1['game']}: "
                    f"{key} {g1[key]!r} != {g2[key]!r}")
    return "every game is equal; a summary field differs"


def test_the_same_run_twice_gives_the_same_json_but_for_timing():
    first, second = (bench.run(SCP, "quick", "random", 12) for _ in range(2))
    strip = [json.dumps({k: v for k, v in r.items() if k != "ms"}) for r in (first, second)]

    assert strip[0] == strip[1], _first_game_that_differs(first, second)
    assert first["outcomes"]["error"] == 0 and len(first["games"]) == 24


# ---------------------------------------------------------------- Proof 3: no clock in the path
def test_clocks_jumping_an_hour_per_call_change_no_game(monkeypatch):
    plain = bench.run(SCP, "quick", "random", 5)
    for name in ("perf_counter", "time", "monotonic", "thread_time"):
        hours = itertools.count(0.0, 3600.0)
        monkeypatch.setattr(time, name, lambda hours=hours: next(hours))
    jumped = bench.run(SCP, "quick", "random", 5)

    assert _games(jumped) == _games(plain)
    assert jumped["ms"]["quick"]["p50"] == pytest.approx(3_600_000)  # the meter did read the jumping clock


@pytest.fixture(scope="module")
def mirror() -> dict[str, Any]:
    return bench.run(SCP, "quick", "quick", 200)


# ---------------------------------------------------------------- Proof 6: the balance-loop shape
def test_the_balance_loop_reads_a_balance_mode_run(mirror):
    from scripts.new_set.balance_loop import analyze_round

    report = analyze_round(mirror, set_label=SCP_DECKS[0], archetypes=SCP_DECKS[:1], cycle=1)

    assert report.error is None
    assert report.cards_analyzed > 0
    assert set(mirror["set_summary"]) == set(SCP_DECKS)


# ---------------------------------------------------------------- Proof 7: the port path, on a toy game
SEATS = ("north", "south")


@dataclass
class Pile:
    """Take 1 or 2 stones in turn; whoever takes the last stone wins."""

    stones: int
    bots: dict[str, Any]
    moves: list[int] = field(default_factory=list)
    to_move: int = 0
    winner: Optional[str] = None


class PilePort:
    def decision(self, g: Pile) -> Optional[Decision]:
        return None if g.stones == 0 else Decision(SEATS[g.to_move], "main")

    def legal(self, g: Pile, d: Decision) -> list[Action]:
        return [Action(f"take{n}", f"take {n}", "take", x=n,
                       disabled_reason=None if n <= g.stones else "the pile is smaller") for n in (1, 2)]

    def apply(self, g: Pile, a: Action) -> Result:
        if a.x not in (1, 2) or a.x > g.stones:
            return Result(False, f"cannot take {a.x} from {g.stones}")
        g.stones -= a.x
        g.moves.append(a.x)
        if g.stones == 0:
            g.winner = SEATS[g.to_move]
        g.to_move ^= 1
        return Result(True)

    def outcome(self, g: Pile) -> Optional[Outcome]:
        return Outcome(g.winner, "last stone", len(g.moves)) if g.stones == 0 else None


class TakeThree:
    def decide(self, game: Pile, decision: Decision, port: PilePort) -> Action:
        return Action("take3", "take 3", "take", x=3)


class PileRegistry:
    GAME = "pile"
    CAPS = Caps(turns=100, decisions=100)
    BOTS = {"random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
            "take-three": lambda seed, deck: lambda seat: TakeThree()}

    @staticmethod
    def pairings() -> list[tuple[str, str]]:
        return [("p4", "p5"), ("p6", "p7")]

    @staticmethod
    def deck_list(deck: str) -> list[str]:
        return ["stone"]

    @staticmethod
    def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Pile:
        return Pile(int(deck_a[1:]) + int(deck_b[1:]), {SEATS[0]: bot_a(SEATS[0]), SEATS[1]: bot_b(SEATS[1])})

    @staticmethod
    def play(game: Pile, caps: Caps, meter: bench.Meter) -> bench.Played:
        return bench.play_port(game, PilePort(), game.bots, caps, meter, turn=lambda g: len(g.moves) + 1)

    @staticmethod
    def casts(game: Pile) -> list[dict[str, int]]:
        return [{"stone": len(game.moves[seat::2])} for seat in (0, 1)]

    @staticmethod
    def in_play(game: Pile) -> list[list[str]]:
        return [[], []]

    @staticmethod
    def digest(game: Pile) -> str:
        return ",".join(map(str, game.moves))


def _capped(turns: int, decisions: int) -> type:
    return type("CappedPile", (PileRegistry,), {"CAPS": Caps(turns, decisions)})


def test_random_legal_bots_end_every_pile_game_and_each_call_is_counted():
    result = bench.run(PileRegistry, "random", "random", 10)

    assert result["outcomes"]["error"] == result["outcomes"]["draw"] == 0
    for g in result["games"]:
        moves = g["digest"].split(",")
        assert sum(g["calls"]) == g["turns"] == len(moves)
        assert g["cause"] == "last stone"
    assert len({g["digest"] for g in result["games"]}) > 1  # the bots' seeds vary the games


def test_a_random_legal_floor_run_has_an_interval_of_nonzero_width():
    result = bench.run(PileRegistry, "random", "random", 30)
    games = result["games"]

    assert result["outcomes"]["error"] == 0
    assert result["share"]["high"] - result["share"]["low"] > 0
    assert any(g0["digest"] != g1["digest"] for g0, g1 in zip(games[::2], games[1::2]))
    assert all(g0["bot_seeds"] == g1["bot_seeds"][::-1] for g0, g1 in zip(games[::2], games[1::2]))


def test_the_caps_end_a_game_as_a_draw_naming_the_cap():
    by_decisions = bench.run(_capped(100, 3), "random", "random", 4)
    by_turns = bench.run(_capped(2, 100), "random", "random", 4)

    assert {(g["outcome"], g["cause"], sum(g["calls"])) for g in by_decisions["games"]} == {("draw", DECISION_CAP, 3)}
    assert {(g["outcome"], g["cause"], g["turns"], sum(g["calls"])) for g in by_turns["games"]} == {
        ("draw", TURN_CAP, 2, 2)}
    assert by_decisions["share"]["share"] == 0.5


def test_a_refused_action_is_an_error_and_is_not_scored():
    result = bench.run(PileRegistry, "take-three", "random", 2)

    assert result["outcomes"] == {"win": 0, "loss": 0, "draw": 0, "error": 4}
    assert result["share"]["share"] is None
    assert all("take3 (take 3); refused: cannot take 3" in g["error"] for g in result["games"])


# ---------------------------------------------------------------- Proof 8: the core's rules hold for bench.py
def test_bench_imports_no_server_code():
    probe = "import sys, src.ai.core.bench; print(sorted(m for m in sys.modules if m.startswith('src.server')))"
    run = subprocess.run([sys.executable, "-c", probe], cwd=REPO, capture_output=True, text=True,
                         env={**os.environ, "PYTHONPATH": str(REPO)})
    assert (run.returncode, run.stdout.splitlines()[-1:]) == (0, ["[]"]), run.stderr


def test_bench_imports_no_game():
    tree = ast.parse((REPO / "src/ai/core/bench.py").read_text())
    modules = [a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names]
    modules += [n.module for n in ast.walk(tree) if isinstance(n, ast.ImportFrom)]
    shared = ("src.ai.core.", "src.engine.faults")
    assert [m for m in modules if m.startswith("src.") and not m.startswith(shared)] == []


# ---------------------------------------------------------------- the yardstick
def test_the_yardstick_prints_the_same_share_whoever_plays_the_matches(tmp_path):
    """Two workers or one, a run of the same matches gives the same results, and it runs from the root as it is."""
    env = {k: v for k, v in os.environ.items() if k != "PYTHONPATH"}
    summaries = []
    for cores in ("1", "2"):
        out = tmp_path / f"{cores}.json"
        run = subprocess.run([sys.executable, "scripts/yardstick.py", "scp", "quick", "random", "--games", "8",
                              "--cores", cores, "--json", str(out)], cwd=REPO, capture_output=True, text=True, env=env)
        assert run.returncode == 0, run.stdout + run.stderr
        assert "quick beats random" in run.stdout
        summaries.append(json.loads(out.read_text())["summary"])
    assert summaries[0]["pairs"] == 4
    assert [summaries[0][k] == summaries[1][k] for k in ("share", "first", "turns", "never_played")] == [True] * 4
