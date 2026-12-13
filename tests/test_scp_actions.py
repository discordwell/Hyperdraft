"""SCP rules API (scp_actions) and the engine fixes under it.

Positions are built the way scripts/play/scp_tournament.py sets up a game: the global random
seeded, then setup_scp_game with rng=random.Random(seed).
"""
from __future__ import annotations

import random

import pytest

from src.cards.scp import decks as D
from src.engine import scp
from src.engine.game import Game
from src.engine.types import CardType, ZoneType

PAIRINGS = [(f, i) for f in D.SCP_FOUNDATION_DECKS for i in D.SCP_INSURGENCY_DECKS]


def new_game(fl="SCP_site19_containment", il="SCP_black_queen_cell", seed=4, rng_seed=None):
    random.seed(seed)
    g = Game(mode="scp")
    f = g.add_player("Foundation")
    i = g.add_player("Insurgency")
    if rng_seed is not None:
        g.state.rng_seed = rng_seed
    fident, fbuild = D.SCP_FOUNDATION_DECKS[fl]
    iident, ibuild = D.SCP_INSURGENCY_DECKS[il]
    scp.setup_scp_game(g, f, i, foundation_deck=fbuild(), insurgency_deck=ibuild(),
                       foundation_identity=fident, insurgency_identity=iident,
                       rng=random.Random(seed))
    return g, f.id, i.id


def rec(g, pid):
    return scp.ensure_scp_state(g.state, pid)


def to_hand(g, obj):
    if obj.zone != ZoneType.HAND:
        scp._relocate(g, obj, ZoneType.HAND)
    return obj


def find_card(g, pid, pred):
    """The first card of ``pid``'s hand, then deck, that ``pred`` accepts, moved to hand."""
    for oid in scp.hand_ids(g.state, pid) + scp.deck_ids(g.state, pid):
        obj = g.state.objects[oid]
        if pred(obj):
            return to_hand(g, obj)
    raise AssertionError("no such card")


def is_real_anomaly(obj):
    return getattr(obj.card_def, "scp_kind", None) == CardType.SCP_ANOMALY and not obj.card_def.scp_trap


def staged_anomaly():
    """Brief step 2's probe position: the Foundation with 50 AP and 50 Funding, the Insurgency
    with 5 AP, and a real anomaly played from hand into a new cell."""
    g, fid, iid = new_game()
    rec(g, fid).update(ap=50, credits=50)
    rec(g, iid)["ap"] = 5
    a = find_card(g, fid, is_real_anomaly)
    ok, msg, _ = scp.play_card(g, fid, a.id)
    assert ok, msg
    return g, fid, iid, a


def advance_to_threshold(g, fid, a):
    for _ in range(a.card_def.scp_threshold):
        ok, msg, _ = scp.advance(g, fid, a.id)
        assert ok, msg


# --------------------------------------------------------------------------- 2a regressions
def test_a_second_contain_is_refused():
    g, fid, _iid, a = staged_anomaly()
    advance_to_threshold(g, fid, a)
    assert scp.contain(g, fid, a.id)[0]
    points = rec(g, fid)["containment_points"]
    assert points == a.card_def.scp_value
    ok, reason, events = scp.contain(g, fid, a.id)
    assert (ok, reason, events) == (False, "Anomaly is not in a cell", [])
    assert rec(g, fid)["containment_points"] == points


def test_contain_of_a_freed_anomaly_is_refused():
    g, fid, iid, a = staged_anomaly()
    advance_to_threshold(g, fid, a)
    ok, _msg, _ = scp.infiltrate(g, iid, ("cell", a.state.scp_cell))
    assert ok and a.zone == ZoneType.GRAVEYARD
    ap = rec(g, fid)["ap"]
    ok, reason, _ = scp.contain(g, fid, a.id)
    assert (ok, reason) == (False, "Anomaly is not in a cell")
    assert rec(g, fid)["containment_points"] == 0
    assert rec(g, fid)["ap"] == ap


def test_advance_of_a_freed_anomaly_is_refused():
    g, fid, iid, a = staged_anomaly()
    ok, _msg, _ = scp.infiltrate(g, iid, ("cell", a.state.scp_cell))
    assert ok and a.zone == ZoneType.GRAVEYARD
    credits, ap = rec(g, fid)["credits"], rec(g, fid)["ap"]
    ok, reason, _ = scp.advance(g, fid, a.id)
    assert (ok, reason) == (False, "Anomaly is not in a cell")
    assert (rec(g, fid)["credits"], rec(g, fid)["ap"]) == (credits, ap)
    assert a.state.scp_advancement == 0
