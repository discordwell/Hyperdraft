"""The ladder harness: replay, determinism, no clock, the bar, Holm, the balance shape and the port loop.

SCP's legacy bots are the real path (``src/ai/scp/registry.py``); a take-1-or-2
pile game written here drives ``play_port``.
"""
from __future__ import annotations

import ast
import importlib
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
from src.ai.core.calibration import REFERENCE_CALIBRATION_MS
from src.ai.core.port import Action, Decision, Outcome, Result
from src.ai.core.seeds import bot_rng
from src.ai.scp_adapter import SCPAIAdapter

REPO = Path(__file__).resolve().parents[3]
SCP = bench.load("scp")
SCP_DECKS = list(dict.fromkeys(d for p in SCP.pairings() for d in p))
ladder_cli = importlib.import_module("scripts.ladder")


def _games(result: dict[str, Any]) -> list[tuple]:
    return [(tuple(g["pairing"]), g["index"], g["game"], g["outcome"], g["cause"], g["turns"], g["digest"])
            for g in result["games"]]


def _flagged(result: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {d: row for d, row in result["decks"].items() if row["flagged"]}


# ---------------------------------------------------------------- Proof 1: replay
PROBE = (
    "from src.ai.core import bench\n"
    "r = bench.run(bench.load('scp'), 'legacy', 'legacy-easy', 20)\n"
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
    first, second = (bench.run(SCP, "legacy", "legacy-medium", 12) for _ in range(2))
    strip = [json.dumps({k: v for k, v in r.items() if k != "timing"}) for r in (first, second)]

    assert strip[0] == strip[1], _first_game_that_differs(first, second)
    assert first["outcomes"]["error"] == 0 and len(first["games"]) == 24


# ---------------------------------------------------------------- Proof 3: no clock in the path
def test_clocks_jumping_an_hour_per_call_change_no_game(monkeypatch):
    plain = bench.run(SCP, "legacy", "legacy-easy", 5)
    for name in ("perf_counter", "time", "monotonic", "thread_time"):
        hours = itertools.count(0.0, 3600.0)
        monkeypatch.setattr(time, name, lambda hours=hours: next(hours))
    jumped = bench.run(SCP, "legacy", "legacy-easy", 5)

    assert _games(jumped) == _games(plain)
    # The meter did read the jumping thread clock: a call and the calibration before it each read one hour.
    assert jumped["timing"]["labels"]["legacy"]["p50_ms"] == pytest.approx(REFERENCE_CALIBRATION_MS)


# ---------------------------------------------------------------- Proof 4: a planted inversion fails
def test_easy_relabelled_as_new_hard_fails_criterion_one(tmp_path):
    result = bench.run(SCP, ("new-hard", SCP.BOTS["legacy-easy"]), "legacy", 200)
    verdicts = {v.criterion: v for v in bench.bar(result)}
    path = tmp_path / "vs_legacy.json"
    path.write_text(json.dumps(result))

    assert result["share"]["pairs"] == 200 and result["share"]["share"] < 0.5
    assert verdicts["1 against legacy"].status == "fail"
    assert ladder_cli.main(["bar", "--vs-legacy", str(path)]) == 1


def test_ladder_fails_on_easy_placed_on_top_and_passes_in_order(tmp_path, capsys):
    out = tmp_path / "ladder.json"
    assert ladder_cli.main(["ladder", "--game", "scp", "--rungs", "legacy-medium,legacy,legacy-easy",
                            "--pairs", "48", "--out", str(out)]) == 1
    printed = capsys.readouterr().out
    steps = json.loads(out.read_text())["steps"]

    assert [(s["upper"], s["lower"], s["inverted"]) for s in steps] == [
        ("legacy", "legacy-medium", False), ("legacy-easy", "legacy", True)]
    assert "INVERTED  legacy-easy over legacy" in printed

    assert ladder_cli.main(["ladder", "--game", "scp", "--rungs", "legacy-easy", "legacy-medium", "legacy",
                            "--pairs", "48", "--out", str(out)]) == 0
    assert not any(s["inverted"] for s in json.loads(out.read_text())["steps"])


def _result(share: Optional[float], low: float, high: float, pairs: int, *, a: str = "new", b: str = "legacy",
            flagged: tuple[str, ...] = (), errors: int = 0) -> dict[str, Any]:
    return {"game": "toy", "bots": {"a": a, "b": b},
            "share": {"share": share, "low": low, "high": high, "pairs": pairs},
            "outcomes": {"win": 0, "loss": 0, "draw": 0, "error": errors},
            "decks": {d: {"score": 0.2, "pairs": 10, "up": 0, "down": 9, "p": 0.002, "flagged": d in flagged}
                      for d in ("X", "Y", *flagged)},
            "timing": {"labels": {a: {"calls": 3, "p50_ms": 1.0, "p95_ms": 2.0}}}}


def test_the_bar_reads_each_criterion():
    def statuses(*runs):
        return {v.criterion: v.status for v in bench.bar(*runs)}

    good = _result(0.62, 0.56, 0.68, 200)
    assert statuses(good, _result(0.97, 0.95, 0.99, 200, b="random"), _result(0.57, 0.51, 0.63, 200, b="regular")) == {
        "1 against legacy": "pass", "2 every deck": "pass", "3a against random-legal": "pass",
        "3b against Regular": "pass", "4 puzzles": "not judged", "5 errors": "pass"}
    assert statuses(good)["3a against random-legal"] == "not judged"

    assert statuses(_result(0.62, 0.54, 0.68, 200))["1 against legacy"] == "fail"   # lower bound
    assert statuses(_result(0.62, 0.56, 0.68, 199))["1 against legacy"] == "fail"   # too few pairs
    assert statuses(_result(0.62, 0.56, 0.68, 200, b="legacy-easy"))["1 against legacy"] == "fail"
    band = {v.criterion: v for v in bench.bar(_result(0.59, 0.54, 0.64, 200))}["1 against legacy"]
    assert band.status == "fail" and "extension band" in band.detail
    assert "extension band" not in {v.criterion: v for v in bench.bar(_result(0.59, 0.55, 0.63, 400))}[
        "1 against legacy"].detail

    assert statuses(_result(0.62, 0.56, 0.68, 200, flagged=("Z",)))["2 every deck"] == "fail"
    assert statuses(good, _result(0.94, 0.9, 0.97, 200, b="random"))["3a against random-legal"] == "fail"
    assert statuses(good, None, _result(0.56, 0.50, 0.62, 200, b="regular"))["3b against Regular"] == "fail"
    assert statuses(good, None, _result(0.57, 0.51, 0.63, 200, b="regular", errors=1))["5 errors"] == "fail"


# ---------------------------------------------------------------- Proof 5: criterion 2's Holm test
def test_a_deck_whose_pairs_all_score_zero_is_flagged():
    scored = [(("X", "Z"), 0.0)] * 6 + [(("Y", "Z"), 1.0)] * 4
    table = bench.deck_table(scored, ["X", "Y", "Z"])

    assert {d: (row["score"], row["up"], row["down"], row["p"], row["flagged"]) for d, row in table.items()} == {
        "X": (0.0, 0, 6, 1 / 64, True),           # 1/64 <= 0.05/3
        "Y": (1.0, 4, 0, 1.0, False),
        "Z": (0.4, 4, 6, 386 / 1024, False),     # 386/1024 > 0.05/2: the walk stops here
    }


def test_decks_near_one_half_flag_none():
    scored = [(("X", "Y"), s) for s in (0.25, 0.75, 0.5, 0.25, 0.75)] + [(("Y", "Z"), 0.5)] * 3
    table = bench.deck_table(scored, ["X", "Y", "Z"])

    assert {d: (row["score"], row["p"], row["flagged"]) for d, row in table.items()} == {
        "X": (0.5, 11 / 16, False), "Y": (0.5, 11 / 16, False), "Z": (0.5, 1.0, False)}


def test_holm_stops_at_the_first_deck_it_keeps():
    assert bench.holm({"a": 0.01, "b": 0.03, "c": 0.04}) == {"a"}   # 0.04 <= 0.05, but the walk stopped at b
    assert bench.holm({"a": 0.01, "b": 0.02, "c": 0.04}) == {"a", "b", "c"}
    assert bench.sign_p(0, 0) == 1.0 and bench.sign_p(1, 3) == 5 / 16


@pytest.fixture(scope="module")
def mirror() -> dict[str, Any]:
    return bench.run(SCP, "legacy", "legacy", 200)


def test_the_scp_mirror_flags_no_deck(mirror):
    games = mirror["games"]

    assert _flagged(mirror) == {}
    assert mirror["outcomes"]["error"] == 0
    # One bot on both seats and one deal, and the legacy SCP bots draw nothing on their seed:
    # both games of a pair are one game, though bot seeds now go by slot.
    assert all(g0["digest"] == g1["digest"] for g0, g1 in zip(games[::2], games[1::2]))
    assert mirror["share"] == {"share": 0.5, "low": 0.5, "high": 0.5, "pairs": 200}


class _Idle:
    async def take_turn(self, player_id, state, game) -> list:
        return []


PLANTED = "SCP_discordwell_gambit"


def _idle_with_the_gambit(seed: int, deck: str):
    """Plays legacy, except that it takes no action while piloting Discordwell's Gambit.

    An Insurgency deck, because legacy's Foundation loses most games to legacy's
    Insurgency (41 of 240 won, seeds 1000-1009): idling with a Foundation deck
    such as Dr. Light's gives up so little that the sign test cannot see it.
    """
    return _Idle() if deck == PLANTED else SCPAIAdapter("hard")


def test_a_pilot_that_idles_with_one_deck_gets_that_deck_flagged():
    result = bench.run(SCP, ("idle-with-the-gambit", _idle_with_the_gambit), "legacy", 200)
    flagged = _flagged(result)

    assert PLANTED in flagged
    assert result["decks"][PLANTED]["score"] < 0.1
    assert min(result["decks"].values(), key=lambda row: row["p"]) is result["decks"][PLANTED]


# ---------------------------------------------------------------- Proof 6: the balance-loop shape
def test_the_balance_loop_reads_a_balance_mode_run(mirror):
    from scripts.new_set.balance_loop import analyze_round

    report = analyze_round(mirror, set_label="SCP", archetypes=SCP_DECKS, cycle=1)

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


def test_a_refused_action_is_an_error_and_fails_the_run(monkeypatch, capsys):
    result = bench.run(PileRegistry, "take-three", "random", 2)

    assert result["outcomes"] == {"win": 0, "loss": 0, "draw": 0, "error": 4}
    assert result["share"]["share"] is None
    assert all("take3 (take 3); refused: cannot take 3" in g["error"] for g in result["games"])

    monkeypatch.setattr(bench, "load", lambda game: PileRegistry)
    assert ladder_cli.main(["run", "--game", "pile", "--a", "take-three", "--b", "random", "--pairs", "1"]) == 1
    assert ladder_cli.main(["run", "--game", "pile", "--a", "random", "--b", "random", "--pairs", "1"]) == 0
    capsys.readouterr()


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
    assert [m for m in modules if m.startswith("src.") and not m.startswith("src.ai.core.")] == []


# ---------------------------------------------------------------- Proof 10: the CLI's help
@pytest.mark.parametrize("command", ["run", "bar", "ladder"])
def test_each_subcommand_has_help(command, capsys):
    with pytest.raises(SystemExit) as stop:
        ladder_cli.main([command, "--help"])
    assert stop.value.code == 0
    assert "--" in capsys.readouterr().out


def test_the_script_runs_from_the_repository_root_without_pythonpath():
    env = {k: v for k, v in os.environ.items() if k != "PYTHONPATH"}
    run = subprocess.run([sys.executable, "scripts/ladder.py", "--help"], cwd=REPO, capture_output=True, text=True,
                         env=env)
    assert run.returncode == 0, run.stderr
    assert "ladder" in run.stdout
