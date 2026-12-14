"""The Foundation's evaluation and threat (src/ai/scp/features.py): the threat frees a naked staged anomaly,
not one behind a barrier the rig cannot break, and counts the hand cards an open HQ loses."""
from __future__ import annotations

from src.ai.core.evaluate import LinearEval
from src.ai.scp import features as FT
from src.ai.scp.bot import EVALUATION
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from tests.test_scp_actions import give, new_game, rec


def insurgency_to_move(rig=(I.SABOTEUR,)):
    """A started game at the start of the Insurgency's first turn, with ``rig`` installed."""
    g, fid, iid = new_game("SCP_site19_containment", "SCP_black_queen_cell", seed=9, rng_seed=9, rng=False)
    A.start(g)
    A.apply(g, A.SCPAction(fid, "end_turn"))
    while A.decision(g).seat == fid:
        A.apply(g, A.legal_actions(g, fid)[0])
    ir = rec(g, iid)
    ap, credits = ir["ap"], ir["credits"]
    for cd in rig:
        ir["ap"], ir["credits"] = 1, 10
        assert scp.play_card(g, iid, give(g, iid, cd).id)[0]
    ir["ap"], ir["credits"] = ap, credits
    return g, fid, iid


def staged_lockbox(g, fid, layers=()):
    lockbox = give(g, fid, F.SENTIENT_LOCKBOX)
    scp._install_anomaly(g, fid, lockbox, None)
    fr = rec(g, fid)
    funding, fr["ap"], fr["credits"] = fr["credits"], 9, 99
    for cd in layers:
        assert scp.play_card(g, fid, give(g, fid, cd).id, target=("cell", lockbox.state.scp_cell))[0]
    fr["ap"], fr["credits"] = 0, max(funding, 6)
    return lockbox


def test_a_naked_staged_anomaly_is_freed_by_the_best_reply():
    g, fid, _iid = insurgency_to_move()
    lockbox = staged_lockbox(g, fid)
    snap = FT.snapshot(g, fid)

    assert EVALUATION.threat(g, fid) > 0
    worst = min(FT.replies(snap), key=lambda s: FT.score(s, EVALUATION.weights))
    assert lockbox.state.scp_cell not in [a.cell for a in worst.anomalies]
    assert worst.liberation == snap.liberation + 1 + snap.free_bonus


def test_a_barrier_the_rig_cannot_break_keeps_its_anomaly_in_every_reply():
    g, fid, _iid = insurgency_to_move()
    lockbox = staged_lockbox(g, fid, layers=(F.BLAST_DOOR,))
    snap = FT.snapshot(g, fid)
    assert snap.funding >= F.BLAST_DOOR.scp_rez

    assert all(lockbox.state.scp_cell in [a.cell for a in after.anomalies] for after in FT.replies(snap))
    assert all(after.liberation == snap.liberation for after in FT.replies(snap))


def test_an_open_hq_loses_a_hand_card_to_each_run_the_rig_can_make():
    g, fid, _iid = insurgency_to_move()
    hand = len(scp.hand_ids(g.state, fid))
    snap = FT.snapshot(g, fid)
    assert not snap.stacks["hq"] and hand > snap.i_ap

    assert min(after.hand for after in FT.replies(snap)) == hand - snap.i_ap
    assert EVALUATION.threat(g, fid) >= snap.i_ap * EVALUATION.weights["hand"] + snap.i_ap * EVALUATION.weights["open_hq"]


def test_the_evaluation_is_the_linear_sum_of_its_features():
    g, fid, _iid = insurgency_to_move()
    staged_lockbox(g, fid, layers=(F.CONTAINMENT_FIELD,))
    linear = LinearEval.load(FT.WEIGHTS, FT.FEATURES)

    assert abs(EVALUATION(g, fid) - linear(g, fid)) < 1e-9


def test_a_lost_position_still_ranks_by_its_evaluation():
    """When every reply wins the game for the Insurgency, the lines still differ by what they leave."""
    g, fid, _iid = insurgency_to_move()
    snap = FT.snapshot(g, fid)
    poorer = FT.replace(snap, funding=0, insurgency_won=True)
    richer = FT.replace(snap, funding=10, insurgency_won=True)

    assert FT.score(poorer, EVALUATION.weights) < FT.score(richer, EVALUATION.weights) < -FT.DECIDED / 2
