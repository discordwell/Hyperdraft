"""The Foundation's evaluation and threat (src/ai/scp/features.py): the threat frees a naked staged anomaly,
not one behind a barrier the rig cannot break, counts the hand cards an open HQ loses, and plays the events in
the Insurgency's hand."""
from __future__ import annotations

import pytest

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


def _insurgency_holding(insurgency_deck: str, cards, *, ap: int, cells: int):
    """The Insurgency to move against Site-19 Containment with exactly ``cards`` in hand, ``ap`` actions and ``cells``."""
    g, fid, iid = new_game("SCP_site19_containment", insurgency_deck, seed=9, rng_seed=9, rng=False)
    A.start(g)
    A.apply(g, A.SCPAction(fid, "end_turn"))
    while A.decision(g).seat == fid:
        A.apply(g, A.legal_actions(g, fid)[0])
    for oid in scp.hand_ids(g.state, iid):
        scp._relocate(g, g.state.objects[oid], scp.ZoneType.LIBRARY)
    for cd in cards:
        give(g, iid, cd)
    ir = rec(g, iid)
    ir["ap"], ir["credits"] = ap, cells
    return g, fid, iid


def test_a_sarkic_hand_of_wetwork_and_leak_is_a_total_breach_win():
    """The regression test (PLAN 4.12 item 16): Sarkic Cult adds 1 to each breach event, so Wetwork and Leak to
    the Press take Total Breach from 18 to 25 for 3 Cells and 2 actions. At ce560a848 the threat read no event."""
    g, fid, _iid = _insurgency_holding("SCP_containment_breach", (I.WETWORK, I.LEAK_TO_THE_PRESS), ap=2, cells=3)
    rec(g, fid)["total_breach"] = 18
    snap = FT.snapshot(g, fid)

    assert any(after.insurgency_won and after.breach == 25 for after in FT.replies(snap))
    assert EVALUATION.threat(g, fid) > FT.DECIDED / 2


def test_a_black_lodge_hand_of_sabotage_and_data_heist_mills_in_the_best_reply():
    """Research walled by a Reinforced Bulkhead the rig cannot break, so only the events mill: Sabotage 3 and Data
    Heist 2, each +1 under Black Lodge Cell, take 7 cards' expected anomaly Value off reachable Containment."""
    g, fid, _iid = _insurgency_holding("SCP_black_lodge_cell", (I.SABOTAGE, I.DATA_HEIST), ap=2, cells=2)
    fr = rec(g, fid)
    funding, fr["ap"], fr["credits"] = fr["credits"], 9, 99
    assert scp.play_card(g, fid, give(g, fid, F.REINFORCED_BULKHEAD).id, target=("central", "research"))[0]
    fr["ap"], fr["credits"] = 0, max(funding, 6)
    for oid in scp.hand_ids(g.state, fid) + scp.deck_ids(g.state, fid):  # reach 10, so the collapse feature
        obj = g.state.objects[oid]                                        # feels each point
        if obj.card_def.scp_kind == scp.CardType.SCP_ANOMALY and scp._foundation_reachable_containment(g.state, fid) > 10:
            scp._relocate(g, obj, scp.ZoneType.GRAVEYARD)
    snap = FT.snapshot(g, fid)
    assert snap.reach <= 10
    expected = snap.library_value * 7 / snap.library

    worst = min(FT.replies(snap), key=lambda s: FT.score(s, EVALUATION.weights))
    assert worst.reach == pytest.approx(snap.reach - expected)
    blank = FT.replace(snap, events=())
    assert EVALUATION.threat(g, fid) > max(0.0, FT.score(blank, EVALUATION.weights)
                                           - min(FT.score(s, EVALUATION.weights) for s in FT.replies(blank)))
