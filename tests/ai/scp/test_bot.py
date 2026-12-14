"""The Foundation bot (src/ai/scp/bot.py): its rez and neutralize answers in a run, its determinism, a
seeded game through ``bench.play_port``, and its refusal of the Insurgency's seat (SCP-7's)."""
from __future__ import annotations

import random

import pytest

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.seeds import bot_rng
from src.ai.scp.bot import Bot
from src.ai.scp.port import PORT
from src.ai.scp_adapter import SCPAIAdapter
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from tests.ai.scp.puzzle_setup import build, load_positions
from tests.ai.scp.test_port import normalized
from tests.test_scp_actions import give, new_game, rec, run_position


def _run_to_the_stop(g, iid, target):
    result = PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g))
                                if a.kind == "infiltrate" and a.placement == "/".join(map(str, target))))
    assert result.ok, result
    return PORT.decision(g)


def test_it_rezzes_a_barrier_the_runner_cannot_break_and_the_anomaly_stays():
    g, fid, iid, target, anomaly, (door,), _ops = run_position([F.BLAST_DOOR], [I.SABOTEUR, I.GHOST], f_credits=6,
                                                               i_credits=10)
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (fid, "rez")

    action = Bot(fid, "hard", bot_rng(1)).decide(g, d, PORT)

    assert action.kind == "rez"
    assert PORT.apply(g, action).ok
    assert door.state.scp_rezzed and anomaly.zone == ZoneType.BATTLEFIELD
    assert rec(g, fid)["cells"][0]["anomaly"] == anomaly.id and rec(g, iid)["liberation_points"] == 0


def test_it_trashes_the_only_barrier_breaker_where_the_legacy_bot_takes_the_oldest():
    """Ghost was installed first and Master Infiltrator second; neither breaks the rezzed MTF Response
    Team, so it fires and the Foundation picks the breaker. Its other cell is walled by a Blast Door that
    only Master Infiltrator can break."""
    g, fid, iid, target, _anomaly, _layers, (ghost, master) = run_position(
        [F.RESPONSE_TEAM], [I.GHOST, I.MASTER_INFILTRATOR], rezzed=(0,), f_credits=10, i_credits=10)
    fr = rec(g, fid)
    funding, fr["credits"], fr["ap"] = fr["credits"], 50, 50
    specimen = give(g, fid, F.ANOMALOUS_SPECIMEN)
    assert scp.play_card(g, fid, specimen.id, target=("new",))[0]
    specimen.state.scp_advancement = 3
    wall = give(g, fid, F.BLAST_DOOR)
    assert scp.play_card(g, fid, wall.id, target=("cell", specimen.state.scp_cell))[0]
    wall.state.scp_rezzed, wall.state.scp_facedown = True, False
    fr["credits"] = funding
    d = _run_to_the_stop(g, iid, target)
    assert (d.seat, d.kind) == (fid, "target")

    action = Bot(fid, "hard", bot_rng(2)).decide(g, d, PORT)

    assert (action.kind, action.source) == ("neutralize", master.id)
    assert SCPAIAdapter("hard").neutralize(g, iid) == ghost.id


def test_two_builds_of_one_position_get_the_same_action_from_one_seed():
    position = next(p for p in load_positions() if p["id"] == "scp-hold-sweep-low-breach")
    chosen = []
    for _ in range(2):
        built = build(position)
        d = PORT.decision(built.game)
        action = normalized(Bot(built.seat, "hard", bot_rng(5)).decide(built.game, d, PORT))
        chosen.append({**action, "source": built.game.state.objects[action["source"]].name
                       if action["source"] else None})
    assert chosen[0] == chosen[1]


def test_a_seeded_hard_game_against_random_legal_plays_through_the_port():
    g, fid, iid = new_game("SCP_dr_light", "SCP_black_lodge_cell", seed=17, rng_seed=17, rng=False)
    A.start(g)
    bots = {fid: Bot(fid, "hard", bot_rng(3)), iid: RandomLegal(iid, random.Random(4))}

    played = play_port(g, PORT, bots, Caps(turns=8, decisions=400), Meter(["hard", "random"], {"hard": [], "random": []}))

    assert played.calls[0] > 0 and bots[fid].record
    assert played.cause in ("turn cap", "containment", "burnout", "liberation", "total_breach", "foundation_collapse")


def test_the_insurgencys_seat_raises():
    g, _fid, iid = new_game(rng_seed=6, rng=False)
    A.start(g)
    PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g)) if a.kind == "end_turn"))
    while (d := PORT.decision(g)).seat != iid:
        PORT.apply(g, next(a for a in PORT.legal(g, d) if a.disabled_reason is None))
    with pytest.raises(NotImplementedError, match="SCP-7"):
        Bot(iid, "hard", bot_rng(0)).decide(g, d, PORT)
