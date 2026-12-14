"""SCP rules API (src/engine/scp_actions.py) and the engine fixes under it.

Positions are built the way scripts/play/scp_tournament.py sets up a game: the global random
seeded, then setup_scp_game with rng=random.Random(seed). Games driven through the API set
state.rng_seed, so every random choice comes from state._rng.
"""
from __future__ import annotations

import ast
import asyncio
import dataclasses
import json
import os
import random
import subprocess
import sys
import time
from collections import Counter
from copy import deepcopy
from pathlib import Path
from typing import NamedTuple

from src.ai.core.fork import fork, game_ids, redeal_pools, state_digest
from src.ai.scp.port import PORT
from src.ai.scp_adapter import DispatchSCPAIAdapter, SCPAIAdapter
from src.cards.scp import decks as D
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.game import Game
from src.engine.scp_actions import SCPAction
from src.engine.types import CardType, EventType, ZoneType

ROOT = Path(__file__).resolve().parents[1]
PAIRINGS = [(f, i) for f in D.SCP_FOUNDATION_DECKS for i in D.SCP_INSURGENCY_DECKS]


# --------------------------------------------------------------------------- building games
def new_game(fl="SCP_site19_containment", il="SCP_black_queen_cell", seed=4, rng_seed=None, rng=True):
    """A game set up as scp_tournament.py does. ``rng=False`` passes no rng to setup, so the
    deck shuffle comes from game_rng (the state's RNG when ``rng_seed`` is set)."""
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
                       rng=random.Random(seed) if rng else None)
    return g, f.id, i.id


def rec(g, pid):
    return scp.ensure_scp_state(g.state, pid)


def give(g, pid, cd):
    """A new copy of ``cd`` in ``pid``'s hand."""
    return g.create_object(name=cd.name, owner_id=pid, zone=ZoneType.HAND,
                           characteristics=cd.characteristics, card_def=cd)


def find_card(g, pid, pred):
    """The first card of ``pid``'s hand, then deck, that ``pred`` accepts, moved to hand."""
    for oid in scp.hand_ids(g.state, pid) + scp.deck_ids(g.state, pid):
        obj = g.state.objects[oid]
        if pred(obj):
            if obj.zone != ZoneType.HAND:
                scp._relocate(g, obj, ZoneType.HAND)
            return obj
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


def run_position(layers, operatives=(), *, rezzed=(), f_credits=10, i_credits=10, target="cell"):
    """The Foundation holds Sentient Lockbox in cell 1 with ``layers`` (CardDefinitions, in install
    order) on that cell, or on HQ with ``target="hq"``; the layers at the indexes in ``rezzed`` are
    already rezzed. The Insurgency has ``operatives`` installed and begins its turn through the
    turn manager. Credits are set last."""
    g, fid, iid = new_game()
    fr, ir = rec(g, fid), rec(g, iid)
    fr.update(ap=50, credits=50)
    anomaly = give(g, fid, F.SENTIENT_LOCKBOX)
    assert scp.play_card(g, fid, anomaly.id)[0]
    cell = anomaly.state.scp_cell
    layer_objs = []
    for k, cd in enumerate(layers):
        layer = give(g, fid, cd)
        if target == "hq":
            assert scp.play_card(g, fid, layer.id, target=("central", "hq"))[0]
        else:
            assert scp.play_card(g, fid, layer.id, cell_id=cell)[0]
        if k in rezzed:
            layer.state.scp_rezzed, layer.state.scp_facedown = True, False
        layer_objs.append(layer)
    ir.update(ap=50, credits=50)
    ops = []
    for cd in operatives:
        op = give(g, iid, cd)
        assert scp.play_card(g, iid, op.id)[0]
        ops.append(op)
    g.turn_manager.begin_turn(iid)
    fr["credits"], ir["credits"] = f_credits, i_credits
    run_target = ("central", "hq") if target == "hq" else ("cell", cell)
    return g, fid, iid, run_target, anomaly, layer_objs, ops


def act(g, seat, kind, card=None, place=None):
    ok, reason, events = A.apply(g, SCPAction(seat, kind, card, place))
    assert ok, (kind, reason)
    return events


def scp_digest(g) -> str:
    """The digest the planner merges SCP positions by: the shared state with SCP's facts, one walk."""
    return state_digest(g, PORT.facts(g))


def enabled(g, seat):
    return [a for a in A.legal_actions(g, seat) if not a.disabled_reason]


def pick(actions, rng):
    """A random enabled action, contains and advances weighted up so games reach their locks."""
    weights = [20 if a.kind == "contain" else 4 if a.kind == "advance" else 1 for a in actions]
    return rng.choices(actions, weights)[0]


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


# --------------------------------------------------------------------------- 2b each decision
def test_rez_accepted_rezzes_the_layer_and_pays():
    g, fid, iid, target, anomaly, (door,), _ = run_position([F.BLAST_DOOR], f_credits=10)
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(fid, "rez")
    assert [a.kind for a in A.legal_actions(g, fid)] == ["rez", "decline"]
    assert A.legal_actions(g, iid) == []
    act(g, fid, "rez", door.id)
    assert door.state.scp_rezzed and rec(g, fid)["credits"] == 10 - F.BLAST_DOOR.scp_rez
    # no breaker: the barrier fires and ends the run; the anomaly stays
    assert anomaly.zone == ZoneType.BATTLEFIELD
    assert A.decision(g) == A.SCPDecision(iid, "main")


def test_rez_declined_lets_the_layer_pass():
    g, fid, iid, target, anomaly, (door,), _ = run_position([F.BLAST_DOOR], f_credits=10)
    act(g, iid, "infiltrate", place=target)
    act(g, fid, "decline", door.id)
    assert not door.state.scp_rezzed and rec(g, fid)["credits"] == 10
    assert anomaly.zone == ZoneType.GRAVEYARD  # freed
    assert rec(g, iid)["liberation_points"] > 0
    assert A.decision(g) == A.SCPDecision(iid, "main")


def test_an_unaffordable_layer_passes_without_a_rez_stop():
    g, fid, iid, target, anomaly, (door,), _ = run_position([F.BLAST_DOOR], f_credits=3)
    events = act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(iid, "main")
    assert not door.state.scp_rezzed and anomaly.zone == ZoneType.GRAVEYARD
    encounter = [e.payload for e in events if e.type == EventType.SCP_LAYER_ENCOUNTER]
    assert encounter == [{"player": iid, "layer_id": door.id, "rezzed": False, "broken": False}]


def test_break_accepted_pays_cells_and_the_run_goes_on():
    g, fid, iid, target, anomaly, (field,), (op,) = run_position(
        [F.CONTAINMENT_FIELD], [I.INFILTRATOR], rezzed={0}, i_credits=5)
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(iid, "break")
    labels = {a.kind: a.label for a in A.legal_actions(g, iid)}
    assert labels == {"break": "Break Containment Field: 1 Cells", "decline": "Let Containment Field fire"}
    act(g, iid, "break", field.id)
    assert rec(g, iid)["credits"] == 4  # strength 3 - power 2, 1 Cell per point
    assert anomaly.zone == ZoneType.GRAVEYARD  # the run reached access
    assert A.decision(g) == A.SCPDecision(iid, "main")


def test_break_declined_fires_the_subroutine():
    g, fid, iid, target, anomaly, (field,), _ = run_position(
        [F.CONTAINMENT_FIELD], [I.INFILTRATOR], rezzed={0}, i_credits=5)
    act(g, iid, "infiltrate", place=target)
    events = act(g, iid, "decline", field.id)
    assert rec(g, iid)["credits"] == 5
    assert anomaly.zone == ZoneType.BATTLEFIELD  # end the run: no access
    assert not any(e.type == EventType.SCP_ACCESS for e in events)


def test_an_unbreakable_layer_fires_without_a_break_stop():
    g, fid, iid, target, anomaly, _, _ = run_position(
        [F.CONTAINMENT_FIELD], [I.INFILTRATOR], rezzed={0}, i_credits=0)
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(iid, "main")
    assert anomaly.zone == ZoneType.BATTLEFIELD


def test_neutralize_with_two_breakers_trashes_the_chosen_one():
    g, fid, iid, target, anomaly, _, (old, new) = run_position(
        [F.RESPONSE_TEAM], [I.INFILTRATOR, I.GHOST], rezzed={0})
    act(g, iid, "infiltrate", place=target)
    assert scp.NEUTRALIZE_CHOOSER == scp.FOUNDATION
    assert A.decision(g) == A.SCPDecision(fid, "neutralize")
    assert [a.card for a in A.legal_actions(g, fid)] == [old.id, new.id]
    act(g, fid, "neutralize", new.id)
    assert new.zone == ZoneType.GRAVEYARD and new.id not in rec(g, iid)["rig"]
    assert old.zone == ZoneType.BATTLEFIELD and rec(g, iid)["rig"] == [old.id]
    assert A.decision(g) == A.SCPDecision(iid, "main")


def test_neutralize_with_one_breaker_trashes_it_without_a_stop():
    g, fid, iid, target, anomaly, _, (op,) = run_position([F.RESPONSE_TEAM], [I.INFILTRATOR], rezzed={0})
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(iid, "main")
    assert op.zone == ZoneType.GRAVEYARD and rec(g, iid)["rig"] == []


def test_neutralize_with_no_breaker_deals_one_damage():
    g, fid, iid, target, anomaly, _, _ = run_position([F.RESPONSE_TEAM], rezzed={0})
    hand = len(scp.hand_ids(g.state, iid))
    events = act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(iid, "main")
    assert len(scp.hand_ids(g.state, iid)) == hand - 1
    assert [e.payload["amount"] for e in events if e.type == EventType.SCP_DAMAGE] == [1]


def _hand_to(g, pid, n):
    while len(scp.hand_ids(g.state, pid)) < n:
        give(g, pid, F.BLAST_DOOR if scp.faction_of(g.state, pid) == scp.FOUNDATION else I.GHOST)
    while len(scp.hand_ids(g.state, pid)) > n:
        scp.discard_card(g, pid, scp.hand_ids(g.state, pid)[-1])


def test_discard_asks_for_each_card_over_the_limit_then_the_other_seat_moves():
    g, fid, iid = new_game(rng_seed=1)
    g.turn_manager.begin_turn(iid)
    assert scp.hand_limit(g.state, iid) == 5
    _hand_to(g, iid, 7)
    f_hand = len(scp.hand_ids(g.state, fid))
    act(g, iid, "end_turn")
    for _ in range(2):
        d = A.decision(g)
        assert d == A.SCPDecision(iid, "discard")
        choices = A.legal_actions(g, iid)
        assert [a.card for a in choices] == scp.hand_ids(g.state, iid)
        victim = choices[len(choices) // 2].card
        act(g, iid, "discard", victim)
        assert g.state.objects[victim].zone == ZoneType.GRAVEYARD
    assert len(scp.hand_ids(g.state, iid)) == 5
    assert A.decision(g) == A.SCPDecision(fid, "main")
    assert rec(g, fid)["ap"] == scp.AP_PER_TURN
    assert len(scp.hand_ids(g.state, fid)) == f_hand + 1


def test_site19_command_keeps_six():
    g, fid, iid = new_game(rng_seed=1)
    A.start(g)
    assert scp.hand_limit(g.state, fid) == 6
    _hand_to(g, fid, 7)
    act(g, fid, "end_turn")
    assert A.decision(g) == A.SCPDecision(fid, "discard")
    act(g, fid, "discard", scp.hand_ids(g.state, fid)[0])
    assert A.decision(g) == A.SCPDecision(iid, "main")


def test_end_turn_within_the_limit_passes_the_turn_at_once():
    g, fid, iid = new_game(rng_seed=1)
    A.start(g)
    _hand_to(g, fid, 6)
    act(g, fid, "end_turn")
    assert A.decision(g) == A.SCPDecision(iid, "main")
    assert "ending_turn" not in rec(g, fid)


def test_end_turn_is_refused_while_a_run_is_pending():
    g, fid, iid, target, *_ = run_position([F.CONTAINMENT_FIELD], [I.INFILTRATOR], rezzed={0}, i_credits=5)
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g).kind == "break"
    before = scp_digest(g)
    assert A.apply(g, SCPAction(iid, "end_turn")) == (False, "A run is in progress", [])
    assert scp_digest(g) == before


def test_start_refuses_a_started_game():
    g, fid, _iid = new_game(rng_seed=1)
    assert A.decision(g) is None
    assert A.start(g)[0]
    assert A.decision(g) == A.SCPDecision(fid, "main")
    assert A.start(g) == (False, "Game already started", [])


# --------------------------------------------------------------------------- 2c legacy parity
def _parity_positions():
    """Three positions, each with the policy answers it meets."""
    sabotage = run_position(
        [F.BLAST_DOOR, F.RESPONSE_TEAM, F.SURVEILLANCE_GRID], [I.INFILTRATOR, I.GHOST],
        rezzed={1}, f_credits=10, i_credits=6)
    hq = run_position([F.TRIPWIRE, F.CONTAINMENT_FIELD], [I.INFILTRATOR], target="hq",
                      f_credits=10, i_credits=0)
    burn = run_position([F.KILL_ON_SIGHT, F.AMNESTIC_MIST], [I.SABOTEUR], rezzed={0},
                        f_credits=10, i_credits=10)
    burn[0].state.rng_seed = 11  # its subroutines discard at random
    return [
        (sabotage, {"Blast Door": True, "Surveillance Grid": True}, {"Blast Door": True, "Surveillance Grid": False}),
        (hq, {"Tripwire Sensor": False, "Containment Field": True}, {}),
        (burn, {"Amnestic Mist": True}, {"Kill-on-Sight Order": False}),
    ]


def _events(events):
    return [(e.type, e.payload, e.source, e.controller) for e in events]


def test_infiltrate_with_policies_equals_begin_run_answered_by_hand():
    met = Counter()
    for (g, fid, iid, target, *_), rez_answers, break_answers in _parity_positions():
        legacy, by_hand = fork(g), fork(g)
        answers = []

        def rez_policy(frec, layer):
            answers.append(rez_answers[layer.name])
            return answers[-1]

        def break_policy(irec, layer, can, cost):
            answers.append(break_answers[layer.name])
            return answers[-1]

        ok, reason, legacy_events = scp.infiltrate(legacy, iid, target, rez_policy=rez_policy,
                                                   break_policy=break_policy)
        assert ok, reason
        ok, reason, events = scp.begin_run(by_hand, iid, target)
        assert ok, reason
        queue = list(answers)
        while (stop := scp.run_decision(by_hand.state)) is not None:
            met[stop[1]] += 1
            if stop[1] == scp.NEUTRALIZE:
                choice = scp._operatives(by_hand.state, rec(by_hand, iid))[0]
            else:
                choice = queue.pop(0)
            events.extend(scp.answer_run(by_hand, choice))
        assert queue == []
        assert _events(events) == _events(legacy_events)
        assert A.state_facts(by_hand) == A.state_facts(legacy)
        assert "run" not in rec(by_hand, iid)
    assert met == {"rez": 5, "break": 3, "neutralize": 1}


# --------------------------------------------------------------------------- 2d property
def _near_misses(g, d, listed):
    """Actions that are not listed: each must be refused with a reason and no change."""
    state, seat = g.state, d.seat
    other = scp.opponent_of(state, seat)
    fid = scp.foundation_id(state)
    fr = rec(g, fid)
    own_hand, opp_hand = scp.hand_ids(state, seat), scp.hand_ids(state, other)
    hand_of_kind = lambda kind: [o for o in own_hand if state.objects[o].card_def.scp_kind == kind]
    layer = next((l for c in fr["cells"] for l in c["layers"]), None) or next(
        (l for s in fr["centrals"].values() for l in s), None)
    rig = [o for o in rec(g, scp.insurgency_id(state))["rig"]]
    gone = [o for o in scp.discard_ids(state, fid) if state.objects[o].card_def.scp_kind == CardType.SCP_ANOMALY]
    contained = [o for o, obj in state.objects.items() if getattr(obj.state, "scp_status", None) == "contained"]
    occupied = [c["id"] for c in fr["cells"] if c["anomaly"]]
    cands = [dataclasses.replace(a, seat=other, disabled_reason=None) for a in listed]
    cands += [SCPAction(seat, "play", o) for o in opp_hand[:2]]
    cands += [SCPAction(seat, "play", o) for o in scp.deck_ids(state, seat)[-1:]]
    cands += [SCPAction(seat, "discard", o) for o in opp_hand[:1] + own_hand[:1]]
    for o in hand_of_kind(CardType.SCP_ANOMALY)[:1]:
        cands += [SCPAction(seat, "play", o, ("cell", c)) for c in occupied[:1]]
        cands += [SCPAction(seat, "play", o, ("cell", 999)), SCPAction(seat, "play", o, ("central", "hq"))]
    for o in hand_of_kind(CardType.SCP_LAYER)[:1]:
        cands += [SCPAction(seat, "play", o, ("cell", 999)), SCPAction(seat, "play", o, ("central", "vault"))]
    for o in own_hand[:1]:
        if state.objects[o].card_def.scp_kind not in (CardType.SCP_ANOMALY, CardType.SCP_LAYER):
            cands.append(SCPAction(seat, "play", o, ("new",)))
    cands += [SCPAction(seat, "infiltrate", place=("cell", 999)), SCPAction(seat, "infiltrate", place=("central", "vault"))]
    for o in contained[:1] + gone[:1] + rig[:1] + opp_hand[:1]:
        cands += [SCPAction(seat, "advance", o), SCPAction(seat, "contain", o)]
    cands += [SCPAction(seat, "activate", o) for o in rig[:1] + own_hand[:1]]
    for o in [layer] if layer else []:
        cands += [SCPAction(seat, k, o) for k in ("rez", "break", "decline")]
    cands += [SCPAction(seat, "neutralize", o) for o in rig[:1] + opp_hand[:1]]
    cands += [SCPAction(seat, k) for k in ("end_turn", "gain", "draw")]
    listed_ids = {(a.seat, a.id) for a in listed}
    return [c for c in cands if (c.seat, c.id) not in listed_ids]


def _sample_by_kind(cands, n, rng):
    """Up to ``n`` candidates, taken round-robin across kinds so rare kinds are tried."""
    by_kind = {}
    for c in cands:
        by_kind.setdefault(c.kind, []).append(c)
    for group in by_kind.values():
        rng.shuffle(group)
    out = []
    while len(out) < n and any(by_kind.values()):
        for kind in sorted(by_kind):
            if by_kind[kind] and len(out) < n:
                out.append(by_kind[kind].pop())
    return out


def _ids_in(text, ids):
    return [i for i in ids if i and i in text]


def test_property_every_listed_action_applies_and_everything_else_is_refused():
    t0 = time.perf_counter()
    rng = random.Random(20261213)  # the moves and the refusals tried
    extra_rng = random.Random(20261214)  # the enabled actions tried beyond each kind's first 3
    points = applied = refused = forks = digests = 0
    met_enabled, met_refused = Counter(), Counter()
    games = 0
    for n, (fl, il) in enumerate(PAIRINGS[k] for k in range(0, 24, 3)):  # 8 games, every 3rd pairing
        g, _fid, _iid = new_game(fl, il, seed=100 + n, rng_seed=100 + n, rng=False)
        A.start(g)
        games += 1
        tried = Counter()  # this game's enabled actions applied to a fork, by kind
        for _ in range(60):
            d = A.decision(g)
            if d is None:
                break
            points += 1
            lists = {pid: A.legal_actions(g, pid) for pid in g.state.players}
            assert [pid for pid, acts in lists.items() if acts] == [d.seat]
            listed = lists[d.seat]
            assert {a.kind for a in listed} <= set(A.ACTION_KINDS[d.kind])
            on = [a for a in listed if not a.disabled_reason]
            assert on, f"{d} has no enabled action"
            ids = game_ids(g)
            for a in listed:
                assert a.label and len(a.label.split()) <= A.MAX_LABEL_WORDS, a
                assert not _ids_in(a.label, ids), a
            # Each enabled action of a kind this game has applied fewer than 3 times, and at most 2 more.
            fresh, rest = [], []
            for a in on:
                (fresh if tried[a.kind] < 3 else rest).append(a)
                tried[a.kind] += a in fresh
            for a in fresh + extra_rng.sample(rest, min(2, len(rest))):
                tried[a.kind] += a in rest
                ok, reason, _ = A.apply(fork(g), a)
                forks += 1
                assert ok, (a, reason)
                applied += 1
                met_enabled[a.kind] += 1
            misses = [a for a in listed if a.disabled_reason]
            misses += _sample_by_kind(_near_misses(g, d, listed), 20, rng)
            before = scp_digest(g)
            for a in misses:
                result = A.apply(g, a)
                assert result[0] is False and result[1] and result[2] == [], (a, result)
                if a.disabled_reason:
                    assert result[1] == a.disabled_reason
                refused += 1
                met_refused[a.kind] += 1
            digests += 2
            assert scp_digest(g) == before, ("a refusal here changed the game", d, misses)
            ok, reason, _ = A.apply(g, pick(on, rng))
            assert ok, reason
    seconds = time.perf_counter() - t0
    print(f"\nSCP property: {games} games, {points} decision points, {applied} enabled actions applied "
          f"to {forks} forks, {refused} refusals, {digests} digests, {seconds:.1f} s")
    print("  enabled met:", dict(sorted(met_enabled.items())))
    print("  refused met:", dict(sorted(met_refused.items())))
    every_kind = {k for kinds in A.ACTION_KINDS.values() for k in kinds}
    assert games >= 8 and points >= 300
    assert set(met_enabled) == every_kind, every_kind - set(met_enabled)
    assert set(met_refused) == every_kind, every_kind - set(met_refused)
    # The run time is printed, not asserted: a wall-clock bound fails on a loaded machine.


# --------------------------------------------------------------------------- 2e replay
def replay_digests(rng_seed: int, policy_seed: int, games: int = 10, cap: int = 400) -> list[list[str]]:
    """Per-decision SCP digests of ``games`` games played through ``apply`` by a seeded
    random-legal policy, rotating through the pairings. Called in a subprocess by the replay test."""
    rng = random.Random(policy_seed)
    out = []
    for n in range(games):
        fl, il = PAIRINGS[(n * 5) % len(PAIRINGS)]
        g, _fid, _iid = new_game(fl, il, seed=random.randrange(10 ** 6), rng_seed=rng_seed + n, rng=False)
        A.start(g)
        digests = []
        while (d := A.decision(g)) is not None and len(digests) < cap:
            digests.append(scp_digest(g))
            ok, reason, _ = A.apply(g, pick(enabled(g, d.seat), rng))
            assert ok, reason
        digests.append(scp_digest(g))
        out.append(digests)
    return out


def _replay_in_subprocess(hash_seed: int, global_seed: int, rng_seed: int, games: int) -> list:
    code = ("import json, random, sys; random.seed(%d); "
            "from tests.test_scp_actions import replay_digests; "
            "print(json.dumps(replay_digests(%d, 7, games=%d)))") % (global_seed, rng_seed, games)
    env = {**os.environ, "PYTHONHASHSEED": str(hash_seed), "PYTHONPATH": str(ROOT)}
    proc = subprocess.run([sys.executable, "-c", code], cwd=ROOT, env=env, capture_output=True,
                          text=True, timeout=300)
    assert proc.returncode == 0, proc.stderr[-2000:]
    return json.loads(proc.stdout.strip().splitlines()[-1])


def test_one_rng_seed_replays_the_same_games_under_any_hash_seed_and_global_random():
    first = _replay_in_subprocess(hash_seed=1, global_seed=1, rng_seed=500, games=10)
    second = _replay_in_subprocess(hash_seed=2, global_seed=2, rng_seed=500, games=10)
    other = _replay_in_subprocess(hash_seed=1, global_seed=1, rng_seed=900, games=2)
    print(f"\nreplay: {sum(map(len, first))} decisions over {len(first)} games")
    assert len(first) == 10 and all(len(digests) > 1 for digests in first)
    assert first == second
    assert other != first[:2]


# --------------------------------------------------------------------------- 2f fork
def test_scp_digest_tells_which_seat_is_active():
    """A fork that differs only in the active seat digests differently: the facts' player ids are
    renumbered in the same walk as the players', so each keeps its seat."""
    g, _fid, iid = new_game(rng_seed=3)
    A.start(g)
    other = fork(g)
    other.state.active_player = iid

    assert g.state.active_player != iid
    assert scp_digest(g) != scp_digest(other)


def _object_ids(g):
    s = g.state
    return ({id(o) for o in s.objects.values()} | {id(z) for z in s.zones.values()}
            | {id(r) for r in s.scp_state.values()} | {id(p) for p in s.players.values()})


def _play_until(g, rng, done):
    while (d := A.decision(g)) is not None and not done(g, d):
        ok, reason, _ = A.apply(g, pick(enabled(g, d.seat), rng))
        assert ok, reason


FORK_LIMIT_MS = 15
"""PLAN §5: a game whose fork takes over 15 ms at turn 8 gets its own fork before its bot."""


class ForkCost(NamedTuple):
    """The best of n timings, in ms."""
    fork_ms: float
    deep_copy_ms: float
    fork_cpu_ms: float


def fork_cost(g, n: int = 7) -> ForkCost:
    """The best of ``n`` timings of a fork of ``g`` and of a deep copy of the same
    game, taken in turn so load on the machine slows both alike, and the fork's CPU
    time in this thread, which the time the machine gives other work leaves out."""
    forks, copies, cpu = [], [], []
    for _ in range(n):
        t, c = time.perf_counter(), time.thread_time()
        fork(g)
        cpu.append((time.thread_time() - c) * 1000)
        forks.append((time.perf_counter() - t) * 1000)
        t = time.perf_counter()
        deepcopy(g)
        copies.append((time.perf_counter() - t) * 1000)
    return ForkCost(min(forks), min(copies), min(cpu))


def assert_fork_is_cheap(cost: ForkCost) -> None:
    """No slower than a deep copy of the same game, and within PLAN §5's 15 ms in CPU time."""
    assert cost.fork_ms <= cost.deep_copy_ms, cost
    assert cost.fork_cpu_ms <= FORK_LIMIT_MS, cost


def test_fork_is_independent_and_cheap():
    """Cheap at turn 8: no slower than a deep copy of the same game timed beside it,
    and at most 15 ms of CPU time (PLAN §5). A wall-clock bound failed on a loaded machine."""
    g, _fid, _iid = new_game("SCP_sentry_aggro", "SCP_discordwell_gambit", seed=8, rng_seed=8, rng=False)
    A.start(g)
    rng = random.Random(8)
    times = {}
    for turn in (4, 8, 12):
        _play_until(g, rng, lambda g_, d: g_.state.turn_number >= turn and d.kind == "main")
        assert A.decision(g) is not None, f"game ended before turn {turn}"
        times[turn] = fork_cost(g)
        copy = fork(g)
        assert not (_object_ids(copy) & _object_ids(g))
        original = scp_digest(g)
        assert scp_digest(copy) == original
        start_turn = copy.state.turn_number
        _play_until(copy, random.Random(turn), lambda g_, d: g_.state.turn_number >= start_turn + 2)
        assert scp_digest(g) == original
        assert scp_digest(copy) != original
    print("\nSCP fork, deep copy and fork CPU, ms (best of 7):",
          {t: tuple(round(ms, 2) for ms in cost) for t, cost in times.items()})
    assert_fork_is_cheap(times[8])


def test_a_fork_at_a_pending_rez_is_answered_without_touching_the_original():
    g, fid, iid, target, _anomaly, (door,), _ = run_position([F.BLAST_DOOR], f_credits=10)
    act(g, iid, "infiltrate", place=target)
    assert A.decision(g) == A.SCPDecision(fid, "rez")
    copy = fork(g)
    assert rec(copy, iid)["run"] == rec(g, iid)["run"]
    assert rec(copy, iid)["run"] is not rec(g, iid)["run"]
    assert not (_object_ids(copy) & _object_ids(g))
    before = scp_digest(g)
    act(copy, fid, "rez", door.id)
    assert A.decision(copy) == A.SCPDecision(iid, "main")
    assert scp_digest(g) == before
    assert A.decision(g) == A.SCPDecision(fid, "rez") and not door.state.scp_rezzed


# --------------------------------------------------------------------------- 2g rng
async def _bot_digests(rng_seed, reseed_global=None):
    """A medium-bot game on the legacy path (Site-19 Containment vs Black Queen Cell, seed 4):
    its per-turn SCP digests. ``reseed_global`` reseeds the global random after setup."""
    g, fid, iid = new_game(rng_seed=rng_seed)
    if reseed_global is not None:
        random.seed(reseed_global)
    tm = g.turn_manager
    tm.set_ai_handler(DispatchSCPAIAdapter({fid: SCPAIAdapter("medium"), iid: SCPAIAdapter("medium")}))
    tm.set_ai_player(fid)
    tm.set_ai_player(iid)
    digests = []
    while not g.is_game_over() and len(digests) < 200:
        await tm.run_turn()
        digests.append(scp_digest(g))
    return digests


def test_with_rng_seed_the_global_random_changes_nothing():
    # At the base, global reseed 5 turned this game from Containment 6 / Liberation 6 at turn 19
    # into Containment 8 / Liberation 0 at turn 21, rng_seed or not.
    plain = asyncio.run(_bot_digests(rng_seed=7))
    reseeded = asyncio.run(_bot_digests(rng_seed=7, reseed_global=5))
    assert plain == reseeded


def test_without_rng_seed_one_global_seed_still_replays():
    assert asyncio.run(_bot_digests(rng_seed=None)) == asyncio.run(_bot_digests(rng_seed=None))
    g, _fid, _iid = new_game()
    rng = scp.game_rng(g.state)
    assert isinstance(rng, random.Random) and rng is g.state._rng and scp.game_rng(g.state) is rng


def test_without_rng_seed_the_games_random_steps_ignore_the_global_stream():
    """The game's first random step makes its RNG (from one global draw); no later step reads the
    global stream. At the base, three global reseeds before the same damage gave two different pairs."""
    g, _fid, iid = new_game()
    scp.game_rng(g.state)
    discarded = set()
    for reseed in range(6):
        copy = fork(g)
        random.seed(1000 + reseed)
        hand = set(scp.hand_ids(copy.state, iid))
        scp.deal_damage(copy, iid, 2)
        discarded.add(frozenset(hand - set(scp.hand_ids(copy.state, iid))))
    assert len(discarded) == 1, discarded


def test_game_rng_returns_the_rng_redeal_pools_sets():
    g, fid, iid = new_game(rng_seed=3)
    A.start(g)
    copy = fork(g)
    redeal_pools(copy, iid, random.Random(1), [[f"library_{fid}", f"hand_{fid}"]])
    assert isinstance(copy.state._rng, random.Random)
    assert scp.game_rng(copy.state) is copy.state._rng
    seeded = new_game(rng_seed=3)[0]
    assert scp.game_rng(seeded.state) is seeded.state._rng
    assert scp.game_rng(seeded.state).random() == random.Random(3).random()


# --------------------------------------------------------------------------- 2h imports
def test_the_rules_api_imports_only_the_engine():
    path = ROOT / "src" / "engine" / "scp_actions.py"
    modules = []
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.Import):
            modules += [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom):
            base = "src.engine" if node.level == 1 else ""
            modules.append(".".join(p for p in (base, node.module or "") if p))
    assert modules
    assert not [m for m in modules if m.startswith(("src.ai", "src.server"))], modules
