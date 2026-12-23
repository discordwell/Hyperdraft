"""The SCP verbs refuse what the rules API does not offer, before they spend anything.

Each move here is one ``scp_actions.legal_actions`` never lists. The verb refuses it with the
reason ``scp_actions.apply`` gives for the same action, and changes nothing: no AP, no credits, no
event, no card moved (the SCP digest of ``tests/test_scp_actions.py`` covers the records, the zones
and every object's ``scp_*`` state).
"""
from __future__ import annotations

import pytest

from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.scp_actions import SCPAction
from src.engine.types import ZoneType
from tests.test_scp_actions import give, new_game, rec, scp_digest


def _position():
    """The Foundation's turn: Sentient Lockbox alone in cell 1, Blast Door guarding an empty cell 2,
    and in hand another Lockbox, a Blast Door, Site Director (an asset), a copy of its identity card,
    and Ghost in the Machine for the Insurgency. Both seats hold 50 AP and 50 credits."""
    g, fid, iid = new_game(rng_seed=1)
    A.start(g)
    rec(g, fid).update(ap=50, credits=50)
    rec(g, iid).update(ap=50, credits=50)
    lockbox = give(g, fid, F.SENTIENT_LOCKBOX)
    assert scp.play_card(g, fid, lockbox.id)[0]
    rec(g, fid)["cells"].append({"id": 2, "anomaly": None, "layers": []})
    rec(g, fid)["next_cell_id"] = 3
    door = give(g, fid, F.BLAST_DOOR)
    assert scp.play_card(g, fid, door.id, cell_id=2)[0]
    ident = g.state.objects[rec(g, fid)["identity"]]
    hand = {
        "anomaly": give(g, fid, F.SENTIENT_LOCKBOX),
        "layer": give(g, fid, F.BLAST_DOOR),
        "asset": give(g, fid, F.SITE_DIRECTOR),
        "identity": g.create_object(name=ident.name, owner_id=fid, zone=ZoneType.HAND,
                                    characteristics=ident.card_def.characteristics, card_def=ident.card_def),
    }
    assert [c["id"] for c in rec(g, fid)["cells"]] == [1, 2]
    assert rec(g, fid)["cells"][0]["anomaly"] == lockbox.id
    return g, fid, iid, hand


# (name, seat, hand card, verb keywords, the equivalent SCPAction's place, the reason)
PLAYS = [
    ("unplayable kind", "f", "identity", {}, None, "Cannot play this card"),
    ("anomaly to an occupied cell", "f", "anomaly", {"cell_id": 1}, ("cell", 1), "Cell already holds an anomaly"),
    ("anomaly to an occupied cell by target", "f", "anomaly", {"target": ("cell", 1)}, ("cell", 1),
     "Cell already holds an anomaly"),
    ("anomaly to a missing cell", "f", "anomaly", {"cell_id": 999}, ("cell", 999), "No such cell"),
    ("anomaly to a central", "f", "anomaly", {"target": ("central", "hq")}, ("central", "hq"),
     "Anomalies go in cells"),
    ("layer with no place", "f", "layer", {}, None, "Choose where it goes"),
    ("layer to a missing cell", "f", "layer", {"cell_id": 999}, ("cell", 999), "No such cell"),
    ("layer to a missing cell by target", "f", "layer", {"target": ("cell", 999)}, ("cell", 999), "No such cell"),
    ("layer to a missing central", "f", "layer", {"target": ("central", "vault")}, ("central", "vault"),
     "No such central"),
    ("asset given a cell", "f", "asset", {"cell_id": 1}, ("cell", 1), "This card takes no place"),
    ("asset given a central", "f", "asset", {"target": ("central", "hq")}, ("central", "hq"),
     "This card takes no place"),
]


@pytest.mark.parametrize("name,seat,card,kwargs,place,reason", PLAYS, ids=[p[0] for p in PLAYS])
def test_play_card_refuses_what_is_not_offered_and_spends_nothing(name, seat, card, kwargs, place, reason):
    g, fid, _iid, hand = _position()
    obj = hand[card]
    before, events = scp_digest(g), len(g.state.event_log)
    assert scp.play_card(g, fid, obj.id, **kwargs) == (False, reason, [])
    assert scp_digest(g) == before and len(g.state.event_log) == events
    assert obj.zone == ZoneType.HAND
    # The rules API gives the same reason for the same action.
    assert A.apply(g, SCPAction(fid, "play", obj.id, place)) == (False, reason, [])
    assert scp_digest(g) == before


# (name, runner, target, the reason)
RUNS = [
    ("the Foundation runs its own cell", "f", ("cell", 1), "Only the Insurgency runs"),
    ("the Foundation runs a central", "f", ("central", "hq"), "Only the Insurgency runs"),
    ("a run on a missing cell", "i", ("cell", 999), "No such cell"),
    ("a run on a missing central", "i", ("central", "vault"), "No such central"),
    ("a run on something that is no target", "i", ("hand", 1), "Bad target"),  # refused at the base too
]


@pytest.mark.parametrize("verb", ["begin_run", "infiltrate"])
@pytest.mark.parametrize("name,runner,target,reason", RUNS, ids=[r[0] for r in RUNS])
def test_a_run_that_is_not_offered_is_refused_and_spends_nothing(verb, name, runner, target, reason):
    g, fid, iid, _hand = _position()
    seat = fid if runner == "f" else iid
    if seat == iid:
        g.turn_manager.begin_turn(iid)
        rec(g, iid).update(ap=50, credits=50)
    before, events = scp_digest(g), len(g.state.event_log)
    assert getattr(scp, verb)(g, seat, target) == (False, reason, [])
    assert scp_digest(g) == before and len(g.state.event_log) == events
    assert A.apply(g, SCPAction(seat, "infiltrate", place=target)) == (False, reason, [])
    assert scp_digest(g) == before


def test_the_foundations_refused_run_frees_nothing_onto_its_own_record():
    g, fid, _iid, _hand = _position()
    lockbox = g.state.objects[rec(g, fid)["cells"][0]["anomaly"]]
    ok, reason, _ = scp.infiltrate(g, fid, ("cell", 1))
    assert (ok, reason) == (False, "Only the Insurgency runs")
    assert rec(g, fid)["liberation_points"] == 0 and rec(g, fid)["total_breach"] == 0
    assert lockbox.zone == ZoneType.BATTLEFIELD and rec(g, fid)["cells"][0]["anomaly"] == lockbox.id


# Guards: every placement the engine took before and the rules API offers still lands where it says.
def test_each_offered_placement_lands_where_it_says():
    g, fid, _iid, hand = _position()
    ok, _r, _e = scp.play_card(g, fid, hand["anomaly"].id, cell_id=2)  # the empty walled cell
    assert ok and rec(g, fid)["cells"][1]["anomaly"] == hand["anomaly"].id
    ok, _r, _e = scp.play_card(g, fid, hand["layer"].id, target=("central", "research"))
    assert ok and rec(g, fid)["centrals"]["research"] == [hand["layer"].id]
    for kwargs in ({"target": ("cell", 1)}, {"cell_id": 1}):
        layer = give(g, fid, F.BLAST_DOOR)
        ok, _r, _e = scp.play_card(g, fid, layer.id, **kwargs)
        assert ok and layer.state.scp_guard == ("cell", 1)
    anomaly = give(g, fid, F.SENTIENT_LOCKBOX)
    ok, _r, _e = scp.play_card(g, fid, anomaly.id)  # no place: a new cell
    assert ok and anomaly.state.scp_cell == 3 and rec(g, fid)["cells"][-1]["anomaly"] == anomaly.id
    ok, _r, _e = scp.play_card(g, fid, hand["asset"].id)
    assert ok and hand["asset"].id in rec(g, fid)["assets"]


def test_a_new_cell_is_a_place_for_an_anomaly_and_for_a_layer():
    """``("new",)``, the place ``legal_actions`` offers both kinds, is a target ``play_card`` takes."""
    g, fid, _iid, hand = _position()
    ok, reason, _ = scp.play_card(g, fid, hand["layer"].id, target=("new",))
    assert ok, reason
    assert hand["layer"].state.scp_guard == ("cell", 3) and rec(g, fid)["cells"][-1]["layers"] == [hand["layer"].id]
    ok, reason, _ = scp.play_card(g, fid, hand["anomaly"].id, target=("new",))
    assert ok, reason
    assert hand["anomaly"].state.scp_cell == 4


def test_a_run_the_insurgency_may_make_still_runs():
    g, fid, iid, _hand = _position()
    g.turn_manager.begin_turn(iid)
    op = give(g, iid, I.GHOST)
    assert scp.play_card(g, iid, op.id)[0]
    for target in (("cell", 2), ("central", "archives")):
        ap = rec(g, iid)["ap"]
        ok, reason, events = scp.infiltrate(g, iid, target)
        assert ok, reason
        assert rec(g, iid)["ap"] == ap - 1
        assert events[0].type.name == "SCP_INFILTRATE"


def test_a_refusal_for_money_names_the_seats_money():
    """Regression (PLAN §4.14 item 10): every refusal for money named credits, a word the board never shows. The
    Foundation's reads "Not enough Funding" and the Insurgency's "Not enough Cells", offered or refused."""
    g, fid, iid, hand = _position()
    director = hand["asset"]
    assert director.card_def.scp_cost > 0
    rec(g, fid)["credits"] = 0
    offered = {a.id: a.disabled_reason for a in A.legal_actions(g, fid)}
    cell_one = scp.ensure_scp_state(g.state, fid)["cells"][0]["anomaly"]
    assert offered[f"advance:{cell_one}"] == "Not enough Funding"
    assert offered[f"play:{director.id}"] == "Not enough Funding"
    assert A.apply(g, SCPAction(fid, "advance", cell_one))[:2] == (False, "Not enough Funding")
    assert scp.advance(g, fid, cell_one)[:2] == (False, "Not enough Funding")
    assert scp.play_card(g, fid, director.id)[:2] == (False, "Not enough Funding")
    rec(g, fid)["credits"] = 50
    assert scp.play_card(g, fid, director.id)[0]
    rec(g, fid)["credits"] = 0
    assert scp.activate_ability(g, fid, director.id)[:2] == (False, "Not enough Funding")

    g.turn_manager.begin_turn(iid)
    infiltrator = give(g, iid, I.INFILTRATOR)
    rec(g, iid)["credits"] = 0
    assert {a.id: a.disabled_reason for a in A.legal_actions(g, iid)}[f"play:{infiltrator.id}"] == "Not enough Cells"
    assert scp.play_card(g, iid, infiltrator.id)[:2] == (False, "Not enough Cells")


def test_no_reason_in_the_scp_engine_says_credits():
    """No refusal string of the SCP engine names credits (a reason is a capitalized phrase in quotes)."""
    import re
    from pathlib import Path
    for path in Path("src/engine").glob("scp*.py"):
        assert not re.findall(r'"[A-Z][^"]*\bcredits\b[^"]*"', path.read_text()), path
