"""SCP's ladder registry: the new rungs play the legacy bot, a mixed game asks each seat through its own
interface, and a random-legal pair replays under any hash seed."""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core import bench
from src.ai.core.bench import Caps, Meter
from src.ai.scp import registry as R
from src.ai.scp.bot import Bot
from src.ai.scp_adapter import SCPAIAdapter
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from tests.test_scp_actions import give, rec

ROOT = Path(__file__).resolve().parents[3]
SHORT = Caps(turns=10, decisions=R.CAPS.decisions)


@pytest.mark.parametrize("rung", ["random", "regular", "hard"])
def test_each_new_rung_plays_a_pair_against_legacy(monkeypatch, rung):
    monkeypatch.setattr(R, "CAPS", SHORT)  # ten half-turns: the pair is about the driver, not the result
    result = bench.run(R, rung, "legacy", 1)

    assert result["outcomes"]["error"] == 0, [g["error"] for g in result["games"]]
    first, second = result["games"]
    assert first["bots"] == [rung, "legacy"] and second["bots"] == ["legacy", rung]
    assert all(sum(g["calls"]) > 0 for g in result["games"])


def test_a_hard_foundation_answers_every_rez_stop_of_the_legacy_insurgencys_runs(monkeypatch):
    seed = 41
    match = R.build_match(seed, "SCP_site19_containment", "SCP_black_queen_cell",
                          R.BOTS["hard"](seed, "SCP_site19_containment"), R.BOTS["legacy"](seed, "SCP_black_queen_cell"))
    game = match.game
    fid, iid = list(game.state.players)
    assert isinstance(match.bots[fid], Bot) and isinstance(match.bots[iid], SCPAIAdapter)
    A.start(game)
    A.apply(game, A.SCPAction(fid, "end_turn"))
    while A.decision(game).seat == fid:
        A.apply(game, A.legal_actions(game, fid)[0])
    # A Keter Horror at heat 2 behind a face-down Blast Door the Foundation can pay to rez, and a rig of three
    # breakers with Cells to spare: legacy hard strikes it.
    fr, ir = rec(game, fid), rec(game, iid)
    fr["credits"] = 50
    horror = give(game, fid, F.KETER_HORROR)
    scp._install_anomaly(game, fid, horror, None)
    assert scp.play_card(game, fid, give(game, fid, F.BLAST_DOOR).id, target=("cell", horror.state.scp_cell))[0]
    horror.state.scp_advancement = 2
    ap = ir["ap"]
    ir["credits"] = 50
    for cd in (I.INFILTRATOR, I.SABOTEUR, I.GHOST):
        ir["ap"] += 1
        assert scp.play_card(game, iid, give(game, iid, cd).id)[0]
    fr["credits"], ir["credits"], ir["ap"] = 12, 12, ap

    asked, stops = [], []
    real_decide, real_answer = Bot.decide, scp.answer_run

    def decide(self, g, decision, port):
        asked.append(decision.kind)
        return real_decide(self, g, decision, port)

    def answer_run(g, choice):
        if g is game:  # the bot's own search answers stops on its copies too
            stops.append(scp.run_decision(g.state)[1])
        return real_answer(g, choice)

    monkeypatch.setattr(Bot, "decide", decide)
    monkeypatch.setattr(scp, "answer_run", answer_run)
    driver = R._Driver(match, R.CAPS, Meter(["hard", "legacy"], {"hard": [], "legacy": []}))
    driver._legacy_turn(iid)

    assert driver.calls[1] > 0
    assert stops.count("rez") >= 1, stops
    assert asked.count("rez") == stops.count("rez") == driver.calls[0], (asked, stops, driver.calls)


def _random_pair_digests(hash_seed: int) -> list[str]:
    code = ("import json; from src.ai.core import bench; "
            "r = bench.run(bench.load('scp'), 'random', 'random', 1); "
            "print(json.dumps([g['digest'] for g in r['games']] + [g['error'] or '' for g in r['games']]))")
    env = {**os.environ, "PYTHONHASHSEED": str(hash_seed), "PYTHONPATH": str(ROOT)}
    proc = subprocess.run([sys.executable, "-c", code], cwd=ROOT, env=env, capture_output=True, text=True, timeout=300)
    assert proc.returncode == 0, proc.stderr[-2000:]
    return json.loads(proc.stdout.strip().splitlines()[-1])


def test_a_random_pair_replays_under_two_hash_seeds():
    first, second = _random_pair_digests(1), _random_pair_digests(2)
    assert first[2:] == ["", ""]
    assert first == second
    assert first[0] != first[1]
