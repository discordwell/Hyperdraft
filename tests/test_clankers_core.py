"""The Clankers core (src/engine/clankers_core.py): its rules, the regression tests for what the old
engine got wrong, and its structure. Every effect under test happens through `apply` or the automatic
steps; a position may be built from data with tests/cards/clankers/core_setup.py.
"""
from __future__ import annotations

import ast
import dataclasses
import importlib
import json
import os
import pickle
import random
import statistics
import subprocess
import sys
import time
from collections import Counter
from pathlib import Path
from types import SimpleNamespace

import pytest

from src.cards.clankers.CLAN.data import common
from src.engine import clankers_core as core
from src.wiki.checks import census_faults, split_sentences
from src.wiki.schema import CardKey, text_sha
from src.wiki.testing import collect
from tests.cards.clankers.core_setup import build, do, end_phases, find, seat, zone

PLAIN = "Plain Core"  # a test-only Core with no ability, so prices are printed prices


@pytest.fixture(autouse=True)
def plain_core(monkeypatch):
    monkeypatch.setitem(core.catalog(), PLAIN, core.Card(PLAIN, core.CORE, "test", core_integrity=25))


def plain_game(seed: int = 1, deck: tuple = ("Workshop Prototype",) * 60, ids=("p1", "p2")) -> core.State:
    return core.new_game(seed, [core.SeatSpec(ids[0], PLAIN, deck), core.SeatSpec(ids[1], PLAIN, deck)])


def plain(**kw) -> dict:
    return seat(PLAIN, **kw)


# ── The turn ─────────────────────────────────────────────────────────────────


def test_each_workshop_starts_at_its_cores_printed_integrity():
    state = plain_game()
    assert [state.seats[s].integrity for s in state.order] == [25, 25]
    assert core.pending(state) == core.Pending("p1", "main") and state.turn == 1


def test_compute_per_turn_for_both_seats():
    state = plain_game()
    seen = {"p1": [], "p2": []}
    while state.turn <= 8:
        p = core.pending(state)
        if p.kind == "main" and state.phase == core.ASSEMBLE:
            seen[p.seat].append(state.seats[p.seat].compute)
        end_phases(state)
    assert seen == {"p1": [4, 6, 8, 10], "p2": [5, 7, 9, 10]}


def test_the_refill_is_a_decision_and_declining_it_draws_nothing():
    state = plain_game()
    do(state, "play", state.seats["p1"].hand[0])  # Workshop Prototype, 2
    do(state, "play", state.seats["p1"].hand[0])
    end_phases(state, 4)  # p1's Assemble and Reassemble (no Combat on turn 1), p2's turn
    assert core.pending(state) == core.Pending("p1", "refill") and len(state.seats["p1"].hand) == 5
    declined = core.clone(state)
    library = len(state.seats["p1"].library)
    do(state, "take_refill")
    assert len(state.seats["p1"].hand) == 7 and len(state.seats["p1"].library) == library - 2
    do(declined, "decline_refill")
    assert len(declined.seats["p1"].hand) == 5 and len(declined.seats["p1"].library) == library
    assert core.pending(declined) == core.Pending("p1", "main")


def test_combat_is_skipped_on_each_seats_first_turn():
    state = plain_game()
    for turn in (1, 2):
        do(state, "play", state.seats[state.active].hand[0])
        result = do(state, "end_phase")
        assert [e["kind"] for e in result.events][-1] == "combat_skipped"
        assert state.turn == turn and state.phase == core.REASSEMBLE
        end_phases(state)
    end_phases(state, 2)  # turn 3: p1 takes the refill, then ends Assemble with a ready Workshop Prototype
    assert core.pending(state) == core.Pending("p1", "attack")


def test_combat_is_skipped_with_no_unit_that_can_attack():
    pos = build(plain(floor=[{"card": "Apex Hulk", "exhausted": True}]), plain(), turn=5)
    do(pos.state, "end_phase")
    assert pos.state.phase == core.REASSEMBLE


def test_attackers_and_blockers_are_declared_one_at_a_time():
    pos = build(plain(floor=["Apex Hulk", "Workshop Prototype", {"card": "Heavy Assembly", "exhausted": True}]),
                plain(floor=["Bulwark Frame", "Sparkbot"]), turn=5, phase=core.ATTACK)
    s, hulk, proto = pos.state, pos["Apex Hulk"], pos["Workshop Prototype"]
    assert {a.source for a in core.legal_actions(s, "p1") if a.kind == "declare_attacker"} == {hulk, proto}
    assert find(s, "confirm_attack").label == "No attack"
    do(s, "declare_attacker", hulk)
    assert [a.source for a in core.legal_actions(s, "p1") if a.kind == "declare_attacker"] == [proto]
    do(s, "declare_attacker", proto)
    do(s, "confirm_attack")
    assert s.objects[hulk].exhausted and s.objects[proto].exhausted
    assert core.pending(s) == core.Pending("p2", "block") and core.legal_actions(s, "p1") == []
    blocks = {(a.source, a.targets) for a in core.legal_actions(s, "p2") if a.kind == "declare_blocker"}
    assert blocks == {(pos[b], (a,)) for b in ("Bulwark Frame", "Sparkbot") for a in (hulk, proto)}
    do(s, "declare_blocker", pos["Bulwark Frame"], targets=(proto,))
    left = {(a.source, a.targets) for a in core.legal_actions(s, "p2") if a.kind == "declare_blocker"}
    assert left == {(pos["Sparkbot"], (hulk,))}  # each attacker one blocker, each unit blocks once


def test_combat_damage_is_simultaneous_and_all_of_it_lands():
    pos = build(plain(floor=["Apex Hulk", "Heavy Assembly"]), plain(floor=["Sparkbot"], integrity=3),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    result = do(s, "declare_blocker", pos["Sparkbot"], targets=(pos["Heavy Assembly"],))
    result = do(s, "confirm_blocks")
    # The unblocked Hulk breaches the Core, and the blocked pair still trades.
    assert s.seats["p2"].integrity == -4
    assert zone(s, pos["Sparkbot"]) == core.SCRAP_HEAP and s.objects[pos["Heavy Assembly"]].damage == 2
    assert core.outcome(s) == core.Outcome("p1", "combat", 5) and core.pending(s) is None
    assert [e["kind"] for e in result.events][-1] == "game_over"


def test_damage_marked_on_a_unit_stays():
    pos = build(plain(floor=["Workshop Prototype"]), plain(floor=["Bulwark Frame"]), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Bulwark Frame"], targets=(pos["Workshop Prototype"],))
    do(s, "confirm_blocks")
    assert zone(s, pos["Workshop Prototype"]) == core.SCRAP_HEAP  # 3 damage on 3 integrity
    while s.turn < 9:
        end_phases(s)
    assert s.objects[pos["Bulwark Frame"]].damage == 2


def test_a_destroyed_chassis_takes_its_parts_to_the_scrap_heap():
    pos = build(plain(floor=["Apex Hulk"]),
                plain(floor=[{"card": "Workshop Prototype", "parts": ["Riveter Mk-I", "Vault Bracer"]}]),
                turn=5, phase=core.ATTACK)
    s, proto = pos.state, pos["Workshop Prototype"]
    assert (core.effective_power(s, proto), core.effective_integrity(s, proto)) == (4, 6)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", proto, targets=(pos["Apex Hulk"],))
    result = do(s, "confirm_blocks")
    heap = [proto, pos["Riveter Mk-I"], pos["Vault Bracer"]]
    assert all(zone(s, o) == core.SCRAP_HEAP for o in heap) and sorted(s.seats["p2"].scrap_heap) == sorted(heap)
    destroyed = {e["obj"]: e["cascade_from"] for e in result.events if e["kind"] == "destroyed"}
    assert destroyed == {proto: None, pos["Riveter Mk-I"]: proto, pos["Vault Bracer"]: proto}
    assert s.objects[pos["Apex Hulk"]].damage == 4


def test_the_deathclock_starts_without_damage_then_ticks_on_both_seats_allocates():
    pos = build(plain(library=["Sparkbot"] * 5, hand=["Sparkbot"] * 7), plain(hand=["Sparkbot"] * 7),
                turn=3, phase=core.REASSEMBLE)
    s = pos.state
    seen = []
    while s.turn < 8:
        before = s.turn
        end_phases(s)
        if s.turn != before:
            seen.append((s.turn, s.deathclock, s.seats["p1"].integrity, s.seats["p2"].integrity))
    assert seen == [(4, 0, 25, 25), (5, 1, 23, 23), (6, 2, 19, 19), (7, 3, 11, 11), (8, 4, -5, -5)]
    assert core.outcome(s) == core.Outcome(None, "deathclock", 8)


def test_a_draw_when_both_cores_reach_0_on_one_tick():
    pos = build(plain(integrity=2, hand=["Sparkbot"] * 7), plain(integrity=2, hand=["Sparkbot"] * 7), turn=3,
                phase=core.REASSEMBLE, deathclock=0)
    result = do(pos.state, "end_phase")
    assert core.outcome(pos.state) == core.Outcome(None, "deathclock", 4)
    assert [e for e in result.events if e["kind"] == "game_over"] == [
        {"kind": "game_over", "winner": None, "cause": "deathclock", "turn": 4}]


def test_one_core_at_0_from_the_deathclock_loses():
    pos = build(plain(integrity=2, hand=["Sparkbot"] * 7), plain(integrity=5, hand=["Sparkbot"] * 7), turn=3,
                phase=core.REASSEMBLE, deathclock=0)
    do(pos.state, "end_phase")
    assert core.outcome(pos.state) == core.Outcome("p2", "deathclock", 4)


# ── Regression tests for what the old engine gets wrong (PLAN §4.9) ──────────


def test_item_77_a_solo_part_dealt_lethal_combat_damage_goes_to_the_scrap_heap():
    """Old engine: _apply_lethal_check moves no part, so a chump-blocking solo part stays on the floor."""
    pos = build(plain(floor=["Apex Hulk"]), plain(floor=["Bolt-Driver Mk-II"]), turn=5, phase=core.ATTACK)
    s, part = pos.state, pos["Bolt-Driver Mk-II"]
    assert (core.effective_power(s, part), core.effective_integrity(s, part)) == (1, 1)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", part, targets=(pos["Apex Hulk"],))
    do(s, "confirm_blocks")
    assert zone(s, part) == core.SCRAP_HEAP and s.seats["p2"].scrap_heap == [part]
    assert s.seats["p2"].integrity == 25 and s.objects[pos["Apex Hulk"]].damage == 1


def test_item_80_one_seed_deals_the_same_game_whatever_the_seat_ids():
    """Old engine: the shuffle is keyed on rng_seed + hash(player_id), and a seat id is a fresh uuid."""
    deck = tuple(["Workshop Prototype", "Sparkbot", "Apex Hulk", "Bolt-Driver Mk-II", "Vault Bracer",
                  "Heavy Assembly"] * 10)

    def dealt(state):
        return [[state.objects[o].card for o in state.seats[s].hand + state.seats[s].library] for s in state.order]

    one, two = plain_game(7, deck, ("a1", "b1")), plain_game(7, deck, ("f00d-uuid", "beef-uuid"))
    assert dealt(one) == dealt(two)
    assert [one.seats[s].hand for s in one.order] == [two.seats[s].hand for s in two.order]
    assert dealt(plain_game(8, deck, ("a1", "b1"))) != dealt(one)


def test_item_81_a_part_played_onto_a_chassis_without_room_lands_solo_and_says_so():
    """Old engine: the part lands solo and the server answers "Action accepted" with no word."""
    pos = build(plain(hand=["Bolt-Driver Mk-II"], floor=["Embankment", "Workshop Prototype"], compute=5))
    s, part, bank = pos.state, pos["Bolt-Driver Mk-II"], pos["Embankment"]
    action = find(s, "play", part, placement=bank)
    assert action.label == "Play Bolt-Driver Mk-II (2) on Embankment: lands solo, no room"
    assert action.disabled_reason is None
    result = core.apply(s, action)
    assert result.ok and result.notes == (
        "Bolt-Driver Mk-II landed solo: Embankment has 0 free weapon slots, Bolt-Driver Mk-II needs 1",)
    assert zone(s, part) == core.FLOOR and s.objects[part].host is None and s.seats["p1"].compute == 3
    full = find(s, "attach", part, placement=bank)
    assert full.disabled_reason == "No room: Embankment has 0 free weapon slots, Bolt-Driver Mk-II needs 1"
    assert core.apply(s, full) == core.Result(False, full.disabled_reason)
    do(s, "attach", part, placement=pos["Workshop Prototype"])
    assert s.objects[part].host == pos["Workshop Prototype"]
    assert core.effective_power(s, pos["Workshop Prototype"]) == 5


# ── apply refuses, and legal_actions changes nothing ─────────────────────────


def test_apply_refuses_what_is_not_legal_and_changes_nothing():
    pos = build(plain(hand=["Apex Hulk", "Workshop Prototype"], compute=4))
    s = pos.state
    before = core.digest(s)
    hulk = find(s, "play", pos["Apex Hulk"])
    assert hulk.disabled_reason == "Costs 7 compute, you have 4"
    assert core.apply(s, hulk) == core.Result(False, "Costs 7 compute, you have 4")
    made_up = core.Action("play o999", "Play nothing", "play", "o999")
    assert core.apply(s, made_up) == core.Result(False, "Not a legal action now")
    assert core.legal_actions(s, "p2") == []
    assert core.digest(s) == before


# ── Prices (row 14) ──────────────────────────────────────────────────────────


def test_item_76_forge_delta_plays_ironclad_foreman_with_3_compute():
    """Old engine: a play is checked against the printed cost (4) before FORGE-Δ's discount."""
    pos = build(seat(hand=["Ironclad Foreman"], compute=3), seat())
    s, foreman = pos.state, pos["Ironclad Foreman"]
    before = core.digest(s)
    assert core.price(s, "p1", foreman) == 3 and core.digest(s) == before
    play = find(s, "play", foreman)
    assert (play.label, play.disabled_reason) == ("Play Ironclad Foreman (3)", None)
    result = core.apply(s, play)
    assert result.ok and s.seats["p1"].compute == 0 and zone(s, foreman) == core.FLOOR
    assert [e for e in result.events if e["kind"] == "play"][0]["discounts"] == ["FORGE-Δ"]
    short = build(seat(hand=["Ironclad Foreman"], compute=2), seat())
    refused = find(short.state, "play", short["Ironclad Foreman"])
    assert refused.disabled_reason == "Costs 3 compute, you have 2"
    assert core.apply(short.state, refused) == core.Result(False, "Costs 3 compute, you have 2")


def test_item_76_heavy_forge_and_tungsten_walker_discounts():
    pos = build(seat(hand=["BUZZSAW MK-III", "Tungsten Walker", "Buzzsaw Arm"], floor=["Heavy Forge"], scrap=5,
                     compute=1), seat())
    s = pos.state
    assert core.price(s, "p1", pos["BUZZSAW MK-III"]) == 2  # Heavy Forge, min 1
    assert core.price(s, "p1", pos["Buzzsaw Arm"]) == 1  # printed 1: min 1, never below
    assert core.price(s, "p1", pos["Tungsten Walker"]) == 1  # 7 less 5 scrap, then FORGE-Δ's 1
    do(s, "play", pos["Tungsten Walker"])
    assert s.seats["p1"].compute == 0 and s.seats["p1"].scrap == 5  # the scrap is not spent
    rich = build(seat(hand=["Tungsten Walker"], scrap=7), seat())
    assert core.price(rich.state, "p1", rich["Tungsten Walker"]) == 0  # its own min 0; FORGE-Δ never raises it


def test_a_core_discount_reads_printed_integrity():
    pos = build(seat(hand=["Smelter Frame", "Workshop Prototype", "Salvager-7"]), seat())
    s = pos.state
    prices = [core.price(s, "p1", pos[n]) for n in ("Smelter Frame", "Workshop Prototype", "Salvager-7")]
    assert prices == [2, 2, 2]  # 3/5 printed 5 takes 1 off; 2/3 and 1/4 do not


def test_the_first_transient_each_turn_discount_is_spent_by_the_play_not_by_asking():
    """ETHOS-7's shape on a test-only Core; CLK-4 ports the real card."""
    loop = core.Card("Test Loop Core", core.CORE, "test", core_integrity=22, effects=(
        core.Effect(core.PRICE, core.DISCOUNT, 1, applies=core.YOURS,
                    condition=core.Condition(kind=core.TRANSIENT, first_each_turn=True), floor=0),))
    spark = core.Card("Test Spark", core.TRANSIENT, "test", cost=2,
                      effects=(core.Effect(core.RESOLVES, core.GAIN_SCRAP, 1),))
    assert core.rules_text(loop) == "The first transient you play each turn costs 1 less (min 0)."
    with pytest.MonkeyPatch.context() as mp:
        mp.setitem(core.catalog(), loop.name, loop)
        mp.setitem(core.catalog(), spark.name, spark)
        pos = build(seat(loop.name, hand=[spark.name, spark.name], compute=1), seat(loop.name))
        s, first, second = pos.state, pos["Test Spark"], pos["Test Spark#2"]
        before = core.digest(s)
        for _ in range(5):
            labels = {a.source: (a.label, a.disabled_reason) for a in core.legal_actions(s, "p1") if a.kind == "play"}
        assert core.digest(s) == before
        assert labels == {first: ("Play Test Spark (1)", None), second: ("Play Test Spark (1)", None)}
        do(s, "play", first)
        assert s.seats["p1"].compute == 0 and s.seats["p1"].scrap == 1
        again = find(s, "play", second)
        assert (again.label, again.disabled_reason) == ("Play Test Spark (2)", "Costs 2 compute, you have 0")
        while not (s.turn == 5 and core.pending(s).kind == "main"):
            end_phases(s)
        assert core.price(s, "p1", second) == 1  # p1's next turn: the first transient is discounted again


# ── Activated abilities (row 15) ─────────────────────────────────────────────


def test_item_78_salvager_7_checks_its_whole_cost_before_it_acts():
    """Old engine: Salvager-7 is accepted with 0 scrap and in Assemble (its cost sits inside its effect)."""
    def salvager(phase, scrap, heap):
        pos = build(seat(floor=["Salvager-7"], scrap_heap=heap, scrap=scrap), seat(), phase=phase)
        return pos, [a for a in core.legal_actions(pos.state, "p1") if a.kind == "activate"]

    for phase, scrap, heap, reason in [
        (core.ASSEMBLE, 5, ["Apex Hulk"], "Only in Reassemble"),
        (core.REASSEMBLE, 1, ["Apex Hulk"], "Costs 2 scrap, you have 1"),
        (core.REASSEMBLE, 2, ["Bolt-Driver Mk-II"], "No chassis card in your scrap heap"),
    ]:
        pos, acts = salvager(phase, scrap, heap)
        before = core.digest(pos.state)
        assert [a.disabled_reason for a in acts] == [reason]
        assert core.apply(pos.state, acts[0]) == core.Result(False, reason) and core.digest(pos.state) == before
    pos, acts = salvager(core.REASSEMBLE, 2, ["Apex Hulk", "Bolt-Driver Mk-II", "Heavy Assembly"])
    assert [(a.targets, a.disabled_reason) for a in acts] == [((pos["Apex Hulk"],), None),
                                                             ((pos["Heavy Assembly"],), None)]
    do(pos.state, "activate", pos["Salvager-7"], targets=(pos["Heavy Assembly"],))
    heavy = pos.state.objects[pos["Heavy Assembly"]]
    assert (heavy.zone, heavy.exhausted, heavy.damage, pos.state.seats["p1"].scrap) == (core.FLOOR, True, 0, 0)


def test_an_exhausted_source_cannot_pay_exhaust_this():
    pos = build(seat(floor=["Recoil Mount", "Apex Hulk"]), seat(floor=["Sparkbot"]))
    s, mount = pos.state, pos["Recoil Mount"]
    targets = [a.targets for a in core.legal_actions(s, "p1") if a.kind == "activate"]
    assert targets == [(pos["Apex Hulk"],), (pos["Sparkbot"],)]  # every chassis, either floor
    do(s, "activate", mount, targets=(pos["Apex Hulk"],))
    assert s.objects[mount].exhausted and s.seats["p1"].compute == 5 and s.objects[pos["Apex Hulk"]].damage == 1
    assert [a.disabled_reason for a in core.legal_actions(s, "p1") if a.kind == "activate"] == ["Already exhausted"]


def test_modular_moves_a_weapon_in_reassemble_to_a_chassis_with_room():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Modular Railgun"]}, "Carbon-Steel Drudge",
                            "Foundryman"]), seat(), phase=core.REASSEMBLE, turn=5)
    s, gun = pos.state, pos["Modular Railgun"]
    acts = [a for a in core.legal_actions(s, "p1") if a.kind == "activate"]
    assert [a.targets for a in acts] == [(pos["Foundryman"],)]  # the Drudge has 1 weapon slot; the gun needs 2
    do(s, "activate", gun, targets=(pos["Foundryman"],))
    assert s.objects[gun].host == pos["Foundryman"] and s.seats["p1"].compute == 7
    assert core.effective_power(s, pos["Foundryman"]) == 4 + 4 + 1
    early = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Modular Railgun"]}, "Foundryman"]), seat())
    assert [a.disabled_reason for a in core.legal_actions(early.state, "p1") if a.kind == "activate"] == [
        "Only in Reassemble"]


# ── Structures and transients (rows 17, 18) ──────────────────────────────────


def test_a_fourth_structure_names_the_one_it_replaces():
    pos = build(seat(hand=["Heavy Forge"], floor=["Reinforced Bay", "Compounding Buttress", "Heavy Forge"],
                     compute=10), seat())
    s, new = pos.state, pos["Heavy Forge#2"]
    plays = [a for a in core.legal_actions(s, "p1") if a.kind == "play"]
    assert [a.placement for a in plays] == [pos["Reinforced Bay"], pos["Compounding Buttress"], pos["Heavy Forge"]]
    do(s, "play", new, placement=pos["Compounding Buttress"])
    assert zone(s, pos["Compounding Buttress"]) == core.SCRAP_HEAP and zone(s, new) == core.FLOOR
    assert len([o for o in s.seats["p1"].floor if core.card_named(s.objects[o].card).kind == core.STRUCTURE]) == 3


def test_a_targeted_transient_is_offered_per_target_and_disabled_with_none():
    pos = build(seat(hand=["Hammer-On", "Big Swing", "Forge Stoke"], compute=10), seat(floor=["Sparkbot"]))
    s = pos.state
    hammer = find(s, "play", pos["Hammer-On"])
    assert hammer.disabled_reason == "No chassis of yours on the floor"
    big = find(s, "play", pos["Big Swing"])
    assert big.disabled_reason == "No chassis of yours on the floor"
    do(s, "play", pos["Forge Stoke"])
    assert zone(s, pos["Forge Stoke"]) == core.SCRAP_HEAP and s.seats["p1"].scrap == 2
    pos = build(seat(hand=["Big Swing"], floor=["Apex Hulk", "Sparkbot"], compute=10), seat(floor=["Embankment"]))
    pairs = [a.targets for a in core.legal_actions(pos.state, "p1") if a.kind == "play"]
    hulk, spark, bank = pos["Apex Hulk"], pos["Sparkbot"], pos["Embankment"]
    cores = [pos.state.seats["p1"].core, pos.state.seats["p2"].core]
    assert pairs == [(hulk, spark), (hulk, bank), (hulk, *cores[:1]), (hulk, cores[1]),
                     (spark, hulk), (spark, bank), (spark, cores[0]), (spark, cores[1])]


def test_until_end_of_turn_and_end_of_combat_bonuses_end():
    pos = build(seat(hand=["Hammer-On"], floor=[{"card": "Heavy Assembly", "parts": ["Foundry Bracer"]}]),
                seat(), turn=5)
    s, heavy = pos.state, pos["Heavy Assembly"]
    do(s, "play", pos["Hammer-On"], targets=(heavy,))
    assert core.effective_power(s, heavy) == 5 + 1 + 3
    do(s, "end_phase")
    do(s, "declare_attacker", heavy)
    do(s, "confirm_attack")  # no blocker: damage lands at once
    assert s.seats["p2"].integrity == 25 - (5 + 1 + 3 + 1)  # Foundry Bracer's +1 this combat
    assert s.phase == core.REASSEMBLE and core.effective_power(s, heavy) == 9
    do(s, "end_phase")
    assert core.effective_power(s, heavy) == 6


# ── Armor and printed integrity (rows 21, 22) ────────────────────────────────


def test_armor_prevents_and_exhausts_and_readies_at_its_controllers_boot():
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Heavy Assembly", "parts": ["Tungsten Carapace"]}]), turn=5, phase=core.ATTACK)
    s, heavy, shell = pos.state, pos["Heavy Assembly"], pos["Tungsten Carapace"]
    assert (core.effective_power(s, heavy), core.effective_integrity(s, heavy)) == (6, 10)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", heavy, targets=(pos["Apex Hulk"],))
    result = do(s, "confirm_blocks")
    assert s.objects[heavy].damage == 4 and s.objects[shell].exhausted
    assert (core.effective_power(s, heavy), core.effective_integrity(s, heavy)) == (6, 10)  # row 51
    assert [e for e in result.events if e["kind"] == "prevent"] == [
        {"kind": "prevent", "target": heavy, "amount": 3, "by": "armor", "obj": shell, "card": "Tungsten Carapace"}]
    end_phases(s, 2)  # p1's Reassemble; p2's turn begins and readies its floor
    assert not s.objects[shell].exhausted and core.effective_integrity(s, heavy) == 10


def test_armor_never_leaves_its_host_weaker_than_without_it():
    """Row 51 (CLK-6), replacing CLK-3's pinned case: Thick Hide's exhausting kept its +3 integrity, so its host is
    never weaker for the armor. At the base the 2/6 Workshop Prototype took 3 and was then a 2/3: destroyed."""
    def block_heavy(part):
        pos = build(seat(floor=["Heavy Assembly"]), seat(floor=[{"card": "Workshop Prototype", "parts": [part]}]),
                    turn=5, phase=core.ATTACK)
        do(pos.state, "declare_attacker", pos["Heavy Assembly"])
        do(pos.state, "confirm_attack")
        do(pos.state, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Heavy Assembly"],))
        do(pos.state, "confirm_blocks")
        proto = pos["Workshop Prototype"]
        return (zone(pos.state, proto), pos.state.objects[proto].damage,
                (core.effective_power(pos.state, proto), core.effective_integrity(pos.state, proto)))

    assert block_heavy("Vault Bracer") == (core.FLOOR, 5, (2, 6))  # 2/6, takes 5
    assert block_heavy("Thick Hide") == (core.FLOOR, 3, (2, 6))  # 2/6, the Hide prevents 2, takes 3, still 2/6


def test_printed_integrity_is_what_compounding_buttress_reads():
    pos = build(seat(floor=["Compounding Buttress", "Smelter Frame",
                            {"card": "Workshop Prototype", "parts": ["Vault Bracer"]}]), seat())
    s = pos.state
    assert core.effective_power(s, pos["Smelter Frame"]) == 4
    assert (core.effective_power(s, pos["Workshop Prototype"]),
            core.effective_integrity(s, pos["Workshop Prototype"])) == (2, 6)


# ── Triggers (row 20) ────────────────────────────────────────────────────────


def test_triggers_resolve_by_object_id_and_what_they_cause_triggers_in_turn():
    pos = build(seat(hand=["Iron Spire"], floor=["Plant Foreman", "Reinforced Bay"],
                     library=["Forge Stoke", "Ironclad Foreman", "Sparkbot"], compute=10), seat())
    s = pos.state
    s.seats["p1"].floor.reverse()  # floor order is not id order
    result = do(s, "play", pos["Iron Spire"], modes=(1,))
    effects = [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]
    # Iron Spire enters: Plant Foreman (id below the Bay) draws Forge Stoke, the Bay shields, Iron Spire's own
    # enters trigger (highest id) keeps Ironclad Foreman, whose entering triggers then resolve in the same order.
    assert effects == [("Plant Foreman", "draw"), ("Reinforced Bay", "shield"), ("Iron Spire", "scrap_top"),
                       ("Plant Foreman", "draw"), ("Reinforced Bay", "shield"), ("Ironclad Foreman", "gain_scrap")]
    assert s.seats["p1"].scrap == 2 and len(s.seats["p1"].hand) == 2


def test_item_81_modular_railgun_on_carbon_steel_drudge_lands_solo_and_says_so():
    pos = build(seat(hand=["Modular Railgun"], floor=["Carbon-Steel Drudge"], compute=6), seat())
    s, gun, drudge = pos.state, pos["Modular Railgun"], pos["Carbon-Steel Drudge"]
    play = find(s, "play", gun, placement=drudge)
    assert (play.label, play.disabled_reason) == (
        "Play Modular Railgun (4) on Carbon-Steel Drudge: lands solo, no room", None)
    result = core.apply(s, play)
    room = "Carbon-Steel Drudge has 1 free weapon slot, Modular Railgun needs 2"
    assert result.ok and result.notes == (f"Modular Railgun landed solo: {room}",)
    assert zone(s, gun) == core.FLOOR and s.objects[gun].host is None and s.seats["p1"].compute == 2
    assert find(s, "attach", gun, placement=drudge).disabled_reason == f"No room: {room}"


# ── Rules text, rendered from the effects (one check per verb, trigger and keyword) ──

_T = core.Target((core.CHASSIS,))
RENDERED = [
    (core.Effect(core.STATIC, core.POWER, 1, applies=core.SELF, per=core.PER_ATTACHED_WEAPON),
     "This has +1 power for each weapon attached to it."),
    (core.Effect(core.STATIC, core.INTEGRITY, 1, applies=core.HOST), "Its host has +1 integrity."),
    (core.Effect(core.STATIC, core.POWER, 1, applies=core.YOURS,
                 condition=core.Condition(kind=core.CHASSIS, min_printed_integrity=5)),
     "Your chassis with printed integrity 5 or more have +1 power."),
    (core.Effect(core.PRICE, core.DISCOUNT, 1, applies=core.SELF, per=core.PER_SCRAP, floor=0),
     "This costs 1 less for each scrap in your pool (min 0)."),
    (core.Effect(core.PRICE, core.DISCOUNT, 1, applies=core.YOURS, condition=core.Condition(kind=core.WEAPON),
                 floor=1), "Your weapons cost 1 less (min 1)."),
    (core.Effect(core.ENTERS, core.GAIN_SCRAP, 2), "When this enters your floor, gain 2 scrap."),
    (core.Effect(core.CHASSIS_ENTERS, core.DRAW, 1, condition=core.Condition(kind=core.CHASSIS,
                                                                          min_printed_integrity=5)),
     "Whenever a chassis with printed integrity 5 or more enters your floor, draw a card."),
    (core.Effect(core.RESOLVES, core.DRAW, 2), "Draw 2 cards."),
    (core.Effect(core.ATTACHED_TO_THIS, core.ADD_COUNTER, 1, condition=core.Condition(kind=core.WEAPON),
                 counter=core.COUNTER_INTEGRITY),
     "Whenever a weapon is attached to this, put a +1 integrity counter on this."),
    (core.Effect(core.HOST_ATTACKS, core.COMBAT_DAMAGE, 1, applies=core.HOST),
     "Whenever its host attacks, its host deals +1 combat damage this combat."),
    (core.Effect(core.HOST_ATTACKS, core.POWER, 1, applies=core.HOST, duration=core.UNTIL_END_OF_COMBAT),
     "Whenever its host attacks, its host gets +1 power until end of combat."),
    (core.Effect(core.DESTROYED, core.GAIN_SCRAP, 3), "When this is destroyed, gain 3 scrap."),
    (core.Effect(core.HOST_DESTROYS, core.GAIN_SCRAP, 2), "Whenever its host destroys a chassis, gain 2 scrap."),
    (core.Effect(core.ACTIVATED, core.PUT_ONTO_FLOOR, cost=core.Cost(scrap=2, phase=core.REASSEMBLE),
                 exhausted=True, targets=(core.Target((core.CHASSIS,), zone=core.SCRAP_HEAP),)),
     "Reassemble, pay 2 scrap: put a target chassis card from your scrap heap onto your floor, exhausted."),
    (core.Effect(core.ACTIVATED, core.DEAL_DAMAGE, 1, cost=core.Cost(compute=1, exhaust_self=True),
                 targets=(core.Target((core.CHASSIS,), whose="any"),)),
     "Pay 1 compute, exhaust this: deal 1 damage to a target chassis."),
    (core.Effect(core.ACTIVATED, core.READY_SELF, cost=core.Cost(scrap=2, phase=core.REASSEMBLE)),
     "Reassemble, pay 2 scrap: ready this."),
    (core.Effect(core.ACTIVATED, core.MOVE_SELF, cost=core.Cost(compute=1, phase=core.REASSEMBLE),
                 targets=(core.Target((core.CHASSIS,), room_for_source=True),)),
     "Reassemble, pay 1 compute: move this from its chassis to another target chassis of yours with room for it."),
    (core.Effect(core.RESOLVES, core.POWER, 3, applies=core.TARGET, duration=core.UNTIL_END_OF_TURN, targets=(_T,)),
     "A target chassis of yours gets +3 power until end of turn."),
    (core.Effect(core.RESOLVES, core.PUT_ONTO_FLOOR, exhausted=True,
                 targets=(core.Target((core.CHASSIS,), zone=core.HAND),)),
     "Put a target chassis card from your hand onto your floor, exhausted."),
    (core.Effect(core.RESOLVES, core.DEAL_POWER_DAMAGE,
                 targets=(_T, core.Target((core.CHASSIS, core.CORE), whose="any"))),
     "A target chassis of yours deals damage equal to its effective power to a target chassis or Core."),
    (core.Effect(core.ENTERS, core.SCRAP_TOP), "When this enters your floor, put the top card of your library "
                                                "into your scrap heap."),
    (core.Effect(core.ENTERS, core.SCRAP_TOP, condition=core.Condition(kind=core.CHASSIS), may=True),
     "When this enters your floor, put the top card of your library into your scrap heap. "
     "If it is a chassis, you may put it onto your floor instead."),
    (core.Effect(core.CHASSIS_ENTERS, core.SHIELD, 1, condition=core.Condition(kind=core.CHASSIS)),
     "Whenever a chassis enters your floor, prevent the next 1 damage that would be dealt to it."),
    (core.Effect(core.HOST_DAMAGED, core.ARMOR, 2),
     "When damage would be dealt to its host while this is ready, prevent up to 2 of it and exhaust this."),
    # CLK-4
    (core.Effect(core.DESTROYED, core.RETURN_TO_HAND, condition=core.Condition(kind=core.TRANSIENT)),
     "When this is destroyed, return a transient card from your scrap heap to your hand."),
    (core.Effect(core.ENTERS, core.SCRAP_FROM_HAND, then=core.DRAW, then_n=1),
     "When this enters your floor, you may put a card from your hand into your scrap heap. "
     "If you do, draw a card."),
    (core.Effect(core.START_OF_REASSEMBLE, core.SCRAP_FROM_HAND, then=core.GAIN_COMPUTE, then_n=2),
     "At the start of your Reassemble, you may put a card from your hand into your scrap heap. "
     "If you do, gain 2 compute."),
    (core.Effect(core.START_OF_REASSEMBLE, core.DRAW, 1, check=core.Check(core.IF_PLAYED, core.TRANSIENT)),
     "At the start of your Reassemble, if you played a transient this turn, draw a card."),
    (core.Effect(core.END_OF_YOUR_TURN, core.DRAW, 1, check=core.Check(core.IF_PLAYED_NONE, core.TRANSIENT)),
     "At the end of your turn, if you played no transients this turn, draw a card."),
    (core.Effect(core.RESOLVES, core.DRAW, 2, check=core.Check(core.IF_IN_HEAP, core.TRANSIENT, 3), instead=3),
     "Draw 2 cards. If 3 or more transients are in your scrap heap, draw 3 cards instead."),
    (core.Effect(core.STATIC, core.POWER, 2, applies=core.HOST, check=core.Check(core.IF_HOST_DAMAGE, n=4)),
     "While its host has 4 or more damage, its host has +2 power."),
    (core.Effect(core.PLAY_TRANSIENT, core.POWER, 1, applies=core.SELF, duration=core.UNTIL_END_OF_TURN),
     "Whenever you play a transient, this gets +1 power until end of turn."),
    (core.Effect(core.PLAY_TRANSIENT, core.INTEGRITY, 1, applies=core.HOST, duration=core.UNTIL_END_OF_TURN),
     "Whenever you play a transient, its host gets +1 integrity until end of turn."),
    (core.Effect(core.PLAY_TRANSIENT, core.DRAW, 1, condition=core.Condition(kind=core.TRANSIENT,
                                                                          first_each_turn=True)),
     "Whenever you play your first transient each turn, draw a card."),
    (core.Effect(core.PLAY_TRANSIENT, core.DRAW, 1, once_each_turn=True),
     "Once each turn, when you play a transient, draw a card."),
    (core.Effect(core.PLAY_TRANSIENT, core.SCRY, 1), "Whenever you play a transient, scry 1."),
    (core.Effect(core.THIS_ATTACHED, core.SCRY, 1), "Whenever this is attached to a chassis, scry 1."),
    (core.Effect(core.RESOLVES, core.SCRY, 3), "Scry 3."),
    (core.Effect(core.HOST_ATTACKS, core.MAY_SCRAP_TOP, condition=core.Condition(kind=core.TRANSIENT),
                 then=core.DRAW, then_n=1),
     "Whenever its host attacks, you may put the top card of your library into your scrap heap. "
     "If it is a transient, draw a card."),
    (core.Effect(core.HOST_ATTACKS, core.LOCK_ADD_ONS),
     "Whenever its host attacks, your opponent's add-ons don't ready at their next Boot."),
    (core.Effect(core.START_OF_BOOT, core.READY_ADD_ON), "At the start of your Boot, ready an exhausted add-on of yours."),
    (core.Effect(core.START_OF_BOOT, core.GAIN_COMPUTE, 1), "At the start of your Boot, gain 1 compute."),
    (core.Effect(core.ABSORBS, core.DRAW, 1), "Whenever this prevents damage, draw a card."),
    (core.Effect(core.ACTIVATED, core.RETURN_TO_HAND, cost=core.Cost(compute=2, exhaust_self=True),
                 targets=(core.Target((core.TRANSIENT,), zone=core.SCRAP_HEAP),)),
     "Pay 2 compute, exhaust this: return a target transient card from your scrap heap to your hand."),
    (core.Effect(core.RESOLVES, core.REMOVE_DAMAGE, targets=(_T,)), "Remove all damage from a target chassis of yours."),
    (core.Effect(core.RESOLVES, core.DEAL_WEAPON_DAMAGE, targets=(_T, core.Target((core.CHASSIS, core.CORE),
                                                                                  whose="any"))),
     "A target chassis of yours deals damage equal to the number of weapons attached to it to a target chassis "
     "or Core."),
    (core.Effect(core.RESOLVES, core.NEXT_DISCOUNT, 2, condition=core.Condition(kind=core.TRANSIENT)),
     "The next transient you play this turn costs 2 less (min 0)."),
    (core.Effect(core.PRICE, core.SCRAP_COST, 3), "As you play this, pay 3 scrap."),
    (core.Effect(core.STATIC, core.OWN_BONUSES), "While this is solo, it is a 1/1 plus its own bonuses."),
]
_SYNC_CHASSIS = core.Condition(kind=core.CHASSIS, keyword=core.SYNCHRONIZE)
# CLK-5: each row is named, since several share a when and a do with an earlier row, and a repeated id would
# rename the earlier rows' ids.
RENDERED_MIRTH = {
    "attached_to_this-a-part": (core.Effect(core.ATTACHED_TO_THIS, core.GAIN_SCRAP, 1),
                                "Whenever a part is attached to this, gain 1 scrap."),
    "attached_to_this-power_and_integrity": (
        core.Effect(core.ATTACHED_TO_THIS, core.POWER_AND_INTEGRITY, 1, applies=core.SELF,
                    duration=core.UNTIL_END_OF_TURN),
        "Whenever a part is attached to this, this gets +1/+1 until end of turn."),
    "part_attached-gain_scrap": (core.Effect(core.PART_ATTACHED, core.GAIN_SCRAP, 1),
                                 "Whenever a part is attached to one of your chassis, gain 1 scrap."),
    "host_unblocked-gain_scrap": (core.Effect(core.HOST_UNBLOCKED, core.GAIN_SCRAP, 1),
                                  "Whenever its host attacks and isn't blocked, gain 1 scrap."),
    "play_chassis-add_counter-it": (
        core.Effect(core.PLAY_CHASSIS, core.ADD_COUNTER, 1, applies=core.ENTERED, counter=core.COUNTER_INTEGRITY,
                    condition=core.Condition(kind=core.CHASSIS, first_each_turn=True)),
        "Whenever you play your first chassis each turn, put a +1 integrity counter on it."),
    "play_chassis-draw": (core.Effect(core.PLAY_CHASSIS, core.DRAW, 1), "Whenever you play a chassis, draw a card."),
    "enters-attach_part-may": (core.Effect(core.ENTERS, core.ATTACH_PART, may=True),
                               "When this enters your floor, you may attach a solo part of yours to a chassis of "
                               "yours with room for it."),
    "enters-attach_part-if-you-can": (
        core.Effect(core.ENTERS, core.ATTACH_PART, condition=core.Condition(kind=core.WEAPON)),
        "When this enters your floor, attach a solo weapon of yours to a chassis of yours with room for it, "
        "if you can."),
    "this_attached-attach_part-another": (
        core.Effect(core.THIS_ATTACHED, core.ATTACH_PART, may=True, condition=core.Condition(other=True)),
        "Whenever this is attached to a chassis, you may attach another solo part of yours to a chassis of yours "
        "with room for it."),
    "enters-draw-if-another": (
        core.Effect(core.ENTERS, core.DRAW, 1, check=core.Check(core.IF_CONTROL, core.CHASSIS, n=1, other=True)),
        "When this enters your floor, if you control another chassis, draw a card."),
    "this_attached-draw-if-3": (
        core.Effect(core.THIS_ATTACHED, core.DRAW, 1, check=core.Check(core.IF_CONTROL, core.CHASSIS, n=3)),
        "Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card."),
    "static-power-yours-window": (
        core.Effect(core.STATIC, core.POWER, 1, applies=core.YOURS, condition=_SYNC_CHASSIS,
                    check=core.SYNCHRONIZE_WINDOW),
        "While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 power."),
    "static-integrity-yours-other-window": (
        core.Effect(core.STATIC, core.INTEGRITY, 1, applies=core.YOURS, check=core.SYNCHRONIZE_WINDOW,
                    condition=core.Condition(kind=core.CHASSIS, keyword=core.SYNCHRONIZE, other=True)),
        "While you control 2 or 3 chassis with Synchronize, your other chassis with Synchronize have +1 integrity."),
    "static-power-yours-if-3": (
        core.Effect(core.STATIC, core.POWER, 1, applies=core.YOURS, condition=core.Condition(kind=core.CHASSIS),
                    check=core.Check(core.IF_CONTROL, core.CHASSIS, n=3)),
        "While you control 3 or more chassis, your chassis have +1 power."),
    "static-power-host-has": (
        core.Effect(core.STATIC, core.POWER, 1, applies=core.HOST,
                    check=core.Check(core.IF_HOST_HAS, keyword=core.SYNCHRONIZE)),
        "While its host has Synchronize, its host has +1 power."),
    "static-integrity-if-2-to-4": (
        core.Effect(core.STATIC, core.INTEGRITY, 1, applies=core.SELF,
                    check=core.Check(core.IF_CONTROL, core.CHASSIS, n=2, most=4, other=True)),
        "While you control 2 to 4 other chassis, this has +1 integrity."),
    "chassis_enters-power-it": (
        core.Effect(core.CHASSIS_ENTERS, core.POWER, 1, applies=core.ENTERED, duration=core.UNTIL_END_OF_TURN,
                    condition=core.Condition(kind=core.CHASSIS, max_printed_cost=2)),
        "Whenever a chassis with printed cost 2 or less enters your floor, it gets +1 power until end of turn."),
    "resolves-power-yours": (
        core.Effect(core.RESOLVES, core.POWER, 1, applies=core.YOURS, duration=core.UNTIL_END_OF_TURN,
                    condition=core.Condition(kind=core.CHASSIS)),
        "Your chassis get +1 power until end of turn."),
    "resolves-power_and_integrity-yours": (
        core.Effect(core.RESOLVES, core.POWER_AND_INTEGRITY, 1, applies=core.YOURS, duration=core.UNTIL_END_OF_TURN,
                    condition=_SYNC_CHASSIS),
        "Your chassis with Synchronize get +1/+1 until end of turn."),
    "resolves-return_to_hand-floor": (
        core.Effect(core.RESOLVES, core.RETURN_TO_HAND, targets=(_T,)), "Return a target chassis of yours to your hand."),
}
_EXHAUSTED_3 = core.Check(core.IF_CONTROL, core.ADD_ON, n=3, exhausted=True)
_THEIRS = core.Target((core.CHASSIS,), whose=core.THEIRS)
# CLK-6: named rows, as CLK-5's are.
RENDERED_BULWARK = {
    "end_of_your_turn-gain_scrap-then-core_integrity": (
        core.Effect(core.END_OF_YOUR_TURN, core.GAIN_SCRAP, 1, check=_EXHAUSTED_3, then=core.CORE_INTEGRITY,
                    then_n=1),
        "At the end of your turn, if you control 3 or more exhausted add-ons, gain 1 scrap and your Core gains 1 "
        "integrity (up to its printed integrity)."),
    "end_of_your_turn-core_integrity-if-2-exhausted": (
        core.Effect(core.END_OF_YOUR_TURN, core.CORE_INTEGRITY, 1,
                    check=core.Check(core.IF_CONTROL, core.ADD_ON, n=2, exhausted=True)),
        "At the end of your turn, if you control 2 or more exhausted add-ons, your Core gains 1 integrity "
        "(up to its printed integrity)."),
    "host_destroys-core_integrity": (core.Effect(core.HOST_DESTROYS, core.CORE_INTEGRITY, 1),
                                     "Whenever its host destroys a chassis, your Core gains 1 integrity "
                                     "(up to its printed integrity)."),
    "end_of_your_turn-draw-if-3-exhausted": (
        core.Effect(core.END_OF_YOUR_TURN, core.DRAW, 1, check=_EXHAUSTED_3),
        "At the end of your turn, if you control 3 or more exhausted add-ons, draw a card."),
    "static-power-host-if-host-parts-exhausted": (
        core.Effect(core.STATIC, core.POWER, 1, applies=core.HOST,
                    check=core.Check(core.IF_HOST_PARTS, core.ADD_ON, n=3, exhausted=True)),
        "While 3 or more add-ons attached to its host are exhausted, its host has +1 power."),
    "host_blocks-power-self": (
        core.Effect(core.HOST_BLOCKS, core.POWER, 1, applies=core.SELF, duration=core.UNTIL_END_OF_TURN),
        "Whenever its host blocks, this gets +1 power until end of turn."),
    "host_blocks-draw": (core.Effect(core.HOST_BLOCKS, core.DRAW, 1), "Whenever its host blocks, draw a card."),
    "host_blocks-host_shield": (core.Effect(core.HOST_BLOCKS, core.HOST_SHIELD, 2),
                                "Whenever its host blocks, prevent the next 2 damage that would be dealt to its host "
                                "this combat."),
    "static-cant_attack-host": (core.Effect(core.STATIC, core.CANT_ATTACK, applies=core.HOST),
                                "Its host can't attack."),
    "activated-cant_attack-theirs-exhaust_host": (
        core.Effect(core.ACTIVATED, core.CANT_ATTACK, cost=core.Cost(compute=1, exhaust_host=True),
                    targets=(_THEIRS,)),
        "Pay 1 compute, exhaust its host: a target chassis of your opponent's can't attack until the end of your "
        "opponent's next turn."),
    "activated-ready_add_on-exhaust_host": (
        core.Effect(core.ACTIVATED, core.READY_ADD_ON, cost=core.Cost(compute=1, exhaust_host=True)),
        "Pay 1 compute, exhaust its host: ready an exhausted add-on of yours."),
    "activated-ready_add_on-on_this": (
        core.Effect(core.ACTIVATED, core.READY_ADD_ON, cost=core.Cost(scrap=1), condition=core.Condition(on_this=True)),
        "Pay 1 scrap: ready an exhausted add-on attached to this."),
    "resolves-ready_add_on-up-to-2": (core.Effect(core.RESOLVES, core.READY_ADD_ON, 2),
                                      "Ready up to 2 exhausted add-ons of yours."),
    "static-attack_tax": (
        core.Effect(core.STATIC, core.ATTACK_TAX, 1, condition=core.Condition(kind=core.CHASSIS, min_power=4)),
        "Your opponent pays 1 compute for each chassis with 4 or more power they attack with."),
    "unblocked-damage_core": (core.Effect(core.UNBLOCKED, core.DAMAGE_CORE, 1),
                              "Whenever this attacks and isn't blocked, deal 1 damage to your opponent's Core."),
    "host_unblocked-damage_core": (core.Effect(core.HOST_UNBLOCKED, core.DAMAGE_CORE, 2),
                                   "Whenever its host attacks and isn't blocked, deal 2 damage to your opponent's "
                                   "Core."),
    "host_unblocked-scrap_their_top": (
        core.Effect(core.HOST_UNBLOCKED, core.SCRAP_THEIR_TOP, 1),
        "Whenever its host attacks and isn't blocked, put the top card of your opponent's library into their "
        "scrap heap."),
    "price-play_only_if-deathclock": (
        core.Effect(core.PRICE, core.PLAY_ONLY_IF, check=core.Check(core.IF_DEATHCLOCK)),
        "Play this only if the deathclock has started."),
    "resolves-extra_tick": (core.Effect(core.RESOLVES, core.EXTRA_TICK, 1),
                            "The next deathclock tick deals its damage to your opponent's Core once more."),
    "chassis_destroyed-add_counter-another": (
        core.Effect(core.CHASSIS_DESTROYED, core.ADD_COUNTER, 2, counter=core.COUNTER_INTEGRITY,
                    condition=core.Condition(other=True)),
        "Whenever another chassis of yours is destroyed, put two +1 integrity counters on this."),
    "end_of_your_turn-boot_compute-if": (
        core.Effect(core.END_OF_YOUR_TURN, core.BOOT_COMPUTE, 1,
                    check=core.Check(core.IF_PLAYED_NONE, core.TRANSIENT)),
        "At the end of your turn, if you played no transients this turn, gain 1 compute at your next Boot."),
    "price-discount-first-part": (
        core.Effect(core.PRICE, core.DISCOUNT, 1, applies=core.YOURS, floor=0,
                    condition=core.Condition(kind=core.PART, first_each_turn=True)),
        "The first part you play each turn costs 1 less (min 0)."),
    "activated-attach_part": (
        core.Effect(core.ACTIVATED, core.ATTACH_PART, cost=core.Cost(scrap=1, phase=core.REASSEMBLE)),
        "Reassemble, pay 1 scrap: attach a solo part of yours to a chassis of yours with room for it."),
    "resolves-put_onto_floor-add-on": (
        core.Effect(core.RESOLVES, core.PUT_ONTO_FLOOR, exhausted=True,
                    targets=(core.Target((core.ADD_ON,), zone=core.SCRAP_HEAP),)),
        "Put a target add-on card from your scrap heap onto your floor, exhausted."),
    "absorbs-damage_source": (core.Effect(core.ABSORBS, core.DAMAGE_SOURCE, 1),
                              "Whenever this prevents damage, deal 1 damage to the unit that dealt it."),
    "host_attacks-may_exhaust": (
        core.Effect(core.HOST_ATTACKS, core.MAY_EXHAUST, then=core.COMBAT_DAMAGE, then_n=1),
        "Whenever its host attacks, you may exhaust a ready add-on of yours. If you do, its host deals +1 combat "
        "damage this combat."),
}
ALL_RENDERED = RENDERED + list(RENDERED_MIRTH.values()) + list(RENDERED_BULWARK.values())


@pytest.mark.parametrize("effect, text", ALL_RENDERED,  # "-if" keeps CLK-3's ids as they were
                         ids=[f"{e.when}-{e.do}" + ("-if" if e.check else "") for e, _ in RENDERED] + list(RENDERED_MIRTH)
                         + list(RENDERED_BULWARK))
def test_an_effect_renders_as_its_rules_text(effect, text):
    assert core.effect_text(effect) == text


def test_every_verb_and_trigger_has_a_rendering_check():
    assert {e.do for e, _ in ALL_RENDERED} == set(core.DOS)
    assert {e.when for e, _ in ALL_RENDERED} == set(core.WHENS)


@pytest.mark.parametrize("keyword, text, reminder", [
    (core.Keyword(core.RECLAIM, 2), "Reclaim 2.", "When this is destroyed, gain 2 scrap."),
    (core.Keyword(core.MODULAR), "Modular.",
     "Reassemble, pay 1 compute: move this from its chassis to another target chassis of yours with room for it."),
    (core.Keyword(core.ARMOR_KEYWORD, 3), "Armor 3.",
     "When damage would be dealt to its host while this is ready, prevent up to 3 of it and exhaust this."),
    (core.Keyword(core.RETICULATE), "Reticulate.",
     "At the end of your turn, if you played no transients this turn, draw a card."),
    (core.Keyword(core.SELF_MOBILE), "Self-Mobile.", "While this is solo, it is a 1/1 plus its own bonuses."),
    (core.Keyword(core.SYNCHRONIZE), "Synchronize.",
     "While you control 2 or 3 chassis with Synchronize, this has +1 power."),
])
def test_a_keyword_renders_as_its_name_and_its_reminder_from_its_effects(keyword, text, reminder):
    card = core.Card("Test Part", core.WEAPON, "test", keywords=(keyword,))
    assert (core.rules_text(card), core.reminder_text(card)) == (text, reminder)


def test_a_card_with_no_ability_has_no_rules_text():
    assert [c.name for c in core.catalog().values() if c.kind != core.CORE and core.rules_text(c) == ""] == [
        c.name for c in common.CARDS]


# ── Every ported card has a behavior test for its current text (step 3) ─────

CARD_TESTS = Path(__file__).parent / "cards" / "clankers"


def ported_cards() -> list[tuple[str, core.Card]]:
    return [(m, c) for m in core.DATA_MODULES for c in importlib.import_module(m).CARDS]


def ported_payload() -> SimpleNamespace:
    """What census_faults reads of a wiki payload: each card's key, rules text and text_sha."""
    return SimpleNamespace(cards=[
        SimpleNamespace(key=CardKey(module=m, name=c.name), rules_text=core.rules_text(c),
                        text_sha=text_sha(core.rules_text(c)))
        for m, c in ported_cards()])


def test_every_ported_card_has_a_behavior_test_for_its_text_and_every_sentence_is_covered():
    payload = ported_payload()
    assert len(payload.cards) == 151
    registrations = collect(CARD_TESTS)
    assert {r.key.name for r in registrations} == {c.key.name for c in payload.cards}
    assert census_faults(payload, registrations) == []


# ── Structure (proof 8) ──────────────────────────────────────────────────────

FORBIDDEN_IMPORTS = ("uuid", "src.ai", "src.server", "src.wiki", "src.engine.clankers", "src.engine.clankers_turn",
                     "src.engine.clankers_combat")


def _values(value):
    yield value
    if dataclasses.is_dataclass(value) and not isinstance(value, type):
        for f in dataclasses.fields(value):
            yield from _values(getattr(value, f.name))
    elif isinstance(value, (tuple, list, set, frozenset)):
        for v in value:
            yield from _values(v)
    elif isinstance(value, dict):
        for k, v in value.items():
            yield from _values(k)
            yield from _values(v)


def callable_faults(card) -> list[str]:
    return [f"{card.name}: holds a callable {v!r}" for v in _values(card) if callable(v)]


def text_field_faults(card) -> list[str]:
    """A card record holds no rules text: no field named for text, and no string that reads like a sentence."""
    faults = [f"{card.name}: field {f.name!r}" for f in dataclasses.fields(card) if "text" in f.name.lower()]
    sentences = set(split_sentences(core.rules_text(card))) if not callable_faults(card) else set()
    for v in _values(card):
        if isinstance(v, str) and (v in sentences or len(v.split()) > 4):
            faults.append(f"{card.name}: holds the string {v!r}")
    return faults


def import_faults(source: str, where: str) -> list[str]:
    """`random` only for random.Random; nothing of uuid, the bot, the server, the wiki or the old engine."""
    faults = []
    tree = ast.parse(source)
    random_names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names = [(a.name, a.asname or a.name) for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            if node.module == "random":
                faults += [f"{where}: from random import {a.name}" for a in node.names if a.name != "Random"]
            names = [(f"{node.module}.{a.name}", a.asname or a.name) for a in node.names] + [(node.module or "", "")]
        else:
            continue
        for module, alias in names:
            if module == "random":
                random_names.add(alias)
            if any(module == f or module.startswith(f + ".") for f in FORBIDDEN_IMPORTS) or \
                    module.rsplit(".", 1)[-1].startswith("clan_"):
                faults.append(f"{where}: imports {module}")
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id in random_names \
                and node.attr != "Random":
            faults.append(f"{where}: uses random.{node.attr}")
    return faults


def duplicate_names(cards: list[tuple[str, object]]) -> list[str]:
    seen: dict[str, str] = {}
    faults = []
    for module, card in cards:
        if card.name in seen:
            faults.append(f"{card.name!r} is in {seen[card.name]} and {module}")
        seen.setdefault(card.name, module)
    return faults


def test_card_records_hold_no_callable_and_no_rules_text():
    cards = [c for _, c in ported_cards()]
    assert [f for c in cards for f in callable_faults(c) + text_field_faults(c)] == []


def test_the_core_and_the_data_import_nothing_they_must_not():
    files = [Path(core.__file__)] + [Path(importlib.import_module(m).__file__) for m in core.DATA_MODULES]
    assert [f for p in files for f in import_faults(p.read_text(), p.name)] == []
    assert [m for m in core.DATA_MODULES if import_faults(f"import {m}", "DATA_MODULES")] == []


def test_no_two_ported_cards_share_a_name():
    assert duplicate_names(ported_cards()) == []


# ── The fuzz, the fire census, the clone and determinism (step 4) ───────────


def starter_deck(name: str) -> tuple[str, ...]:
    from src.cards.clankers.CLAN.decks import CLAN_STARTER_DECKS  # the deck lists, read here only

    _, deck = CLAN_STARTER_DECKS[name]()
    return tuple(c.name for c in deck)


def forge_deck() -> tuple[str, ...]:
    return starter_deck("CLAN_forge")


def ethos_deck() -> tuple[str, ...]:
    return starter_deck("CLAN_ethos")


CLK3_MODULES = ("src.cards.clankers.CLAN.data.common", "src.cards.clankers.CLAN.data.forge")


def every_card_deck() -> tuple[str, ...]:
    """Each of the 47 cards CLK-3 ported (common and FORGE) that is not a Core, once, and 13 chassis to carry the
    parts. CLK-4's ETHOS every-card deck is `ethos_every_card_deck`."""
    every = [c.name for m, c in ported_cards() if m in CLK3_MODULES and c.kind != core.CORE]
    extra = ["Heavy Assembly", "Ironclad Foreman", "Smelter Frame", "Plant Foreman", "Workshop Prototype",
             "Foundryman", "Iron Spire", "Salvager-7", "Bulwark Frame", "Vault Chassis", "Apex Hulk",
             "Tungsten Walker", "Carbon-Steel Drudge"]
    assert len(every) == 47
    return tuple(every + extra)


ETHOS_MODULE = "src.cards.clankers.CLAN.data.ethos"


def ethos_every_card_deck() -> tuple[str, ...]:
    """Each of the 32 ETHOS cards on the core that is not a Core, once; 14 chassis to carry the parts and 14
    transients to feed the play-a-transient cards (Forge Stoke's scrap feeds Scrap Salvo)."""
    every = [c.name for m, c in ported_cards() if m == ETHOS_MODULE and c.kind != core.CORE]
    carry = ["Bulwark Frame"] * 4 + ["Endurance Frame"] * 2 + ["Workshop Prototype"] * 2 + ["Heavy Assembly"] * 2 + [
        "Loop Engine", "Long-Memory Husk", "Recursive Sentinel", "Recursive Sentinel"]
    feed = ["Heuristic Loop"] * 3 + ["Forge Stoke"] * 3 + ["Patch"] * 2 + ["Reroute Power"] * 2 + [
        "Diagnostic Sweep", "Garbage Collector", "Scrap Salvo", "Subroutine Cascade"]
    assert (len(every), len(carry), len(feed)) == (32, 14, 14)
    return tuple(every + carry + feed)


def invariant_faults(s: core.State) -> list[str]:
    faults = []
    seen: Counter = Counter()
    for sid, st in s.seats.items():
        seen[st.core] += 1
        for zone_name, ids in ((core.LIBRARY, st.library), (core.HAND, st.hand), (core.FLOOR, st.floor),
                               (core.SCRAP_HEAP, st.scrap_heap)):
            for oid in ids:
                seen[oid] += 1
                if (s.objects[oid].zone, s.objects[oid].owner) != (zone_name, sid):
                    faults.append(f"{oid} is listed in {sid}'s {zone_name} but says {s.objects[oid].zone}")
        if st.compute < 0 or not 0 <= st.scrap <= core.SCRAP_CAP:
            faults.append(f"{sid}: compute {st.compute}, scrap {st.scrap}")
        if sum(core.card_named(s.objects[o].card).kind == core.STRUCTURE for o in st.floor) > core.MAX_STRUCTURES:
            faults.append(f"{sid}: more than {core.MAX_STRUCTURES} Structures")
        for oid in st.floor:
            obj, card = s.objects[oid], core.card_named(s.objects[oid].card)
            if obj.host is not None:
                host = s.objects[obj.host]
                if (host.zone, host.owner, core.card_named(host.card).kind) != (core.FLOOR, sid, core.CHASSIS) \
                        or oid not in host.parts:
                    faults.append(f"{oid}'s host {obj.host} is not a chassis of {sid}'s floor holding it")
            if card.kind == core.CHASSIS:
                parts = [core.card_named(s.objects[p].card) for p in obj.parts]
                if sum(p.slot_cost for p in parts if p.kind == core.WEAPON) > card.weapon_slots or \
                        sum(p.kind == core.ADD_ON for p in parts) > card.add_on_slots:
                    faults.append(f"{oid} ({card.name}) carries parts over its slots")
                faults += [f"{p} is in {oid}'s parts but its host is {s.objects[p].host}"
                           for p in obj.parts if s.objects[p].host != oid]
            if core.is_unit(s, oid) and obj.damage >= core.effective_integrity(s, oid):
                faults.append(f"{oid} ({card.name}) has {obj.damage} damage on {core.effective_integrity(s, oid)}")
    if s.choice is not None and s.choice["play"] is not None:  # a Transient a choice stopped mid-play
        if s.objects[s.choice["source"]].zone == core.RESOLVING:
            seen[s.choice["source"]] += 1
        else:
            faults.append(f"{s.choice['source']} is stopped mid-play but not resolving")
    if set(seen) != set(s.objects) or any(n != 1 for n in seen.values()):
        faults.append("an object is in no zone or in two")
    faults += [f"waiting trigger {t} names no object" for t in s.waiting if t["source"] not in s.objects]
    if s.choice is not None:
        enabled = [a for a in core.legal_actions(s, s.choice["seat"]) if a.kind == "choose" and not a.disabled_reason]
        if s.choice["source"] not in s.objects or not enabled:
            faults.append(f"the waiting choice {s.choice} has no enabled choose action")
    return faults


def fired_cards(events) -> list[str]:
    """The cards whose effects happened, from the events `apply` returned."""
    names = []
    for e in events:
        if e["kind"] in ("effect", "extra_tick") or (e["kind"] == "prevent" and "card" in e):
            names.append(e["card"])
        elif e["kind"] == "play":
            names += e["discounts"]
        elif e["kind"] == "damage":
            names += e["power_from"] + e["integrity_from"]
        elif e["kind"] == "attack_tax":
            names += e["cards"]
    return names


def play_random(seed: int, deck_a, deck_b, *, check: bool = True, fired: Counter | None = None,
                times: list | None = None, policy=None, cores=("FORGE-Δ", "FORGE-Δ"),
                tally=None, watch=None, offered=None) -> tuple[core.State, int]:
    """One game, both seats taking a uniformly random enabled action from random.Random(seed). `tally`, if given,
    is called with each accepted action's events, `watch` with the state after it, and `offered` with the actions
    offered before it."""
    s = core.new_game(seed, [("a", cores[0], deck_a), ("b", cores[1], deck_b)])
    rng = random.Random(seed)
    n = 0
    while (p := core.pending(s)) is not None:
        before = core.digest(s) if check else ""
        acts = core.legal_actions(s, p.seat)
        if check:
            assert core.digest(s) == before, f"seed {seed}: legal_actions changed the state"
            for a in [a for a in acts if a.disabled_reason][:3]:
                assert core.apply(s, a) == core.Result(False, a.disabled_reason), f"seed {seed}: {a}"
            assert core.digest(s) == before, f"seed {seed}: a refused action changed the state"
        if offered is not None:
            offered(acts)
        enabled = [a for a in acts if a.disabled_reason is None]
        action = (policy or rng.choice)(enabled)
        start = time.perf_counter()
        result = core.apply(s, action)
        if times is not None:
            times.append(time.perf_counter() - start)
        assert result.ok, f"seed {seed}: {action} refused: {result.reason}"
        if fired is not None:
            fired.update(fired_cards(result.events))
        if tally is not None:
            tally(result.events)
        if watch is not None:
            watch(s)
        if check:
            assert invariant_faults(s) == [], f"seed {seed} after {action.id}: {invariant_faults(s)}"
        n += 1
        assert n <= 5000, f"seed {seed} did not end within 5,000 actions"
    return s, n


def fuzz(games: int) -> tuple[Counter, list[int], list[int], int]:
    fired: Counter = Counter()
    turns, actions, draws = [], [], 0
    for deck in (forge_deck(), every_card_deck()):
        for seed in range(games):
            s, n = play_random(seed, deck, deck, fired=fired)
            turns.append(s.turn)
            actions.append(n)
            draws += core.outcome(s).winner is None
    return fired, turns, actions, draws


# Cards with an effect that random play may never fire, with the reason (none: every one fires).
NEVER_FIRES: dict[str, str] = {}


@pytest.mark.slow
def test_fuzz_400_random_games_hold_the_invariants_and_every_effect_fires():
    fired, turns, actions, draws = fuzz(200)
    assert len(turns) == 400
    with_effects = {c.name for m, c in ported_cards() if m in CLK3_MODULES and core.all_effects(c)}
    assert {n for n in with_effects if fired[n] == 0} == set(NEVER_FIRES)


def test_fuzz_20_random_games_hold_the_invariants():
    _, turns, _, _ = fuzz(10)
    assert len(turns) == 20


# ── ETHOS on the core (CLK-4 step 5): the fuzz, the draw census, the clone, determinism ──

ETHOS_PAIRS = (("ethos mirror", ethos_deck, ethos_deck, ("ETHOS-7", "ETHOS-7")),
               ("ethos v forge", ethos_deck, forge_deck, ("ETHOS-7", "FORGE-Δ")),
               ("ethos every card", ethos_every_card_deck, ethos_every_card_deck, ("SUBROUTINE-α", "ETHOS-7")))
# The ETHOS cards that draw: CLK-4's proof that the draw engine works is that each drew cards in random play.
DRAW_CARDS = ("Heuristic Loop", "Subroutine Cascade", "Decoder Spike", "Heuristic Layer", "Loop Engine",
              "Recursive Observatory", "Heuristic Sentry", "Memory Blade", "Recursive Tape", "Soft-Cycle Ridge")
# ETHOS cards with an effect that random play may never fire, with the reason (none: every one fires).
ETHOS_NEVER_FIRES: dict[str, str] = {}


def ethos_fuzz(games: int) -> SimpleNamespace:
    """`games` random games of each ETHOS deck pair, every check on; what fired, what each card drew, the choices
    asked by verb, and each pair's turns and actions."""
    out = SimpleNamespace(fired=Counter(), drawn=Counter(), choices=Counter(), turns={}, actions={})

    def tally(events):
        for e in events:
            if e["kind"] == "draw":
                out.drawn[e["card"]] += e["drew"]
            elif e["kind"] == "choice":
                out.choices[e["do"]] += 1

    for label, deck_a, deck_b, cores in ETHOS_PAIRS:
        a, b = deck_a(), deck_b()
        out.turns[label], out.actions[label] = [], []
        for seed in range(games):
            s, n = play_random(seed, a, b, fired=out.fired, cores=cores, tally=tally)
            out.turns[label].append(s.turn)
            out.actions[label].append(n)
    return out


def test_ethos_fuzz_600_random_games_hold_the_invariants_every_effect_fires_and_the_draw_cards_draw():
    found = ethos_fuzz(200)
    assert [len(v) for v in found.turns.values()] == [200, 200, 200]
    ethos = [c for m, c in ported_cards() if m == ETHOS_MODULE]
    assert {c.name for c in ethos if core.all_effects(c) and found.fired[c.name] == 0} == set(ETHOS_NEVER_FIRES)
    assert {name: found.drawn[name] for name in DRAW_CARDS if found.drawn[name] == 0} == {}
    assert set(found.choices) == {core.SCRY, core.SCRAP_FROM_HAND, core.MAY_SCRAP_TOP, core.RETURN_TO_HAND,
                                  core.READY_ADD_ON}
    print("cards drawn per draw card:", {n: found.drawn[n] for n in DRAW_CARDS})
    print("choices asked by verb:", dict(found.choices))


def test_ethos_fuzz_30_random_games_hold_the_invariants():
    found = ethos_fuzz(10)
    assert [len(v) for v in found.turns.values()] == [10, 10, 10]
    assert sum(found.drawn[name] for name in DRAW_CARDS) > 0


# ── MIRTH on the core (CLK-5 step 4): the fuzz, the fire and window census ───

MIRTH_MODULE = "src.cards.clankers.CLAN.data.mirth"


def mirth_deck() -> tuple[str, ...]:
    return starter_deck("CLAN_mirth")


def mirth_every_card_deck() -> tuple[str, ...]:
    """Each of the 37 MIRTH cards on the core that is not a Core (the 36 of mirth.py and Sparkbot), once; 16 chassis
    to carry the parts and fill Synchronize's window and pass it, and 7 parts and transients to feed the attach and
    Synchronize cards."""
    every = [c.name for m, c in ported_cards() if m == MIRTH_MODULE and c.kind != core.CORE] + ["Sparkbot"]
    carry = ["Linked Crawler"] * 3 + ["Joyful Walker"] * 3 + ["Magenta Buzzer"] * 2 + ["Crowd Marcher"] * 2 + [
        "Hum-Swarm Alpha", "Workshop Prototype", "Workshop Prototype", "Workshop Prototype", "Bulwark Frame",
        "Bulwark Frame"]
    feed = ["Joybuzzer"] * 2 + ["Wired Toolkit"] * 2 + ["Stinger Pack", "Joybomb", "Swarm Surge"]
    assert (len(every), len(carry), len(feed)) == (37, 16, 7)
    return tuple(every + carry + feed)


MIRTH_PAIRS = (("mirth mirror", mirth_deck, mirth_deck, ("MIRTHBOT-1", "MIRTHBOT-1")),
               ("mirth v forge", mirth_deck, forge_deck, ("MIRTHBOT-1", "FORGE-Δ")),
               ("mirth v ethos", mirth_deck, ethos_deck, ("MIRTHBOT-1", "ETHOS-7")),
               ("mirth every card", mirth_every_card_deck, mirth_every_card_deck, ("Affection.exe", "MIRTHBOT-1")))
# MIRTH cards with an effect that random play may never fire, with the reason (none: every one fires).
MIRTH_NEVER_FIRES: dict[str, str] = {}


def synchronize_chassis(s: core.State, seat_id: str) -> int:
    return sum(1 for o in s.seats[seat_id].floor if core.card_named(s.objects[o].card).kind == core.CHASSIS
               and core.has_keyword(core.card_named(s.objects[o].card), core.SYNCHRONIZE))


def mirth_fuzz(games: int, times: list | None = None) -> SimpleNamespace:
    """`games` random games of each MIRTH deck pair, every check on; what fired, the choices asked by verb, the
    attaches made by effects, and how often a seat stood with Synchronize chassis in and past the window (once per
    seat per apply)."""
    out = SimpleNamespace(fired=Counter(), choices=Counter(), attached=Counter(), window=Counter(), turns={},
                          actions={}, draws={})

    def tally(events):
        for e in events:
            if e["kind"] == "choice":
                out.choices[e["do"]] += 1
            elif e["kind"] == "effect" and e["do"] == core.ATTACH_PART:
                out.attached[e["card"]] += 1

    def watch(s):
        for seat_id in s.order:
            n = synchronize_chassis(s, seat_id)
            if n:
                out.window["on" if core.SYNCHRONIZE_MIN <= n <= core.SYNCHRONIZE_MAX else
                           "off, 4 or more" if n > core.SYNCHRONIZE_MAX else "off, 1"] += 1

    for label, deck_a, deck_b, cores in MIRTH_PAIRS:
        a, b = deck_a(), deck_b()
        out.turns[label], out.actions[label], out.draws[label] = [], [], 0
        for seed in range(games):
            s, n = play_random(seed, a, b, fired=out.fired, cores=cores, tally=tally, watch=watch, times=times)
            out.turns[label].append(s.turn)
            out.actions[label].append(n)
            out.draws[label] += core.outcome(s).winner is None
    return out


@pytest.mark.slow
def test_mirth_fuzz_800_random_games_hold_the_invariants_every_effect_fires_and_the_window_shuts_at_4():
    found = mirth_fuzz(200)
    assert [len(v) for v in found.turns.values()] == [200, 200, 200, 200]
    mirth = [c for m, c in ported_cards() if m == MIRTH_MODULE]
    assert {c.name for c in mirth if core.all_effects(c) and found.fired[c.name] == 0} == set(MIRTH_NEVER_FIRES)
    assert set(found.attached) == {"Tinkerling", "Quickforge Drudge", "Curiosity Routine"}
    assert found.choices[core.ATTACH_PART] > 0 and found.window["off, 4 or more"] > 0
    print("choices asked by verb:", dict(found.choices))
    print("attaches made by effects:", dict(found.attached))
    print("seat-applies by Synchronize count:", dict(found.window))


def test_mirth_fuzz_40_random_games_hold_the_invariants():
    found = mirth_fuzz(10)
    assert [len(v) for v in found.turns.values()] == [10, 10, 10, 10]
    assert found.fired["MIRTHBOT-1"] > 0 and found.window["on"] > 0


# ── BULWARK on the core (CLK-6 step 4): the fuzz, the fire census, armor never weakens its host ──

BULWARK_MODULE = "src.cards.clankers.CLAN.data.bulwark"
# The BULWARK cards CLK-3 and CLK-4 ported: the vanilla eight in common.py, and Scrap Salvo in ethos.py.
BULWARK_ELSEWHERE = ("Vault Chassis", "Sentinel Crane", "Embankment", "Workshop Prototype", "Standard Issue Blaster",
                     "Riveter Mk-I", "Spare Coilgun", "Vault Bracer", "Scrap Salvo")


def bulwark_deck() -> tuple[str, ...]:
    return starter_deck("CLAN_bulwark")


def bulwark_every_card_deck() -> tuple[str, ...]:
    """Each of the 39 BULWARK cards on the core that is not a Core (the 30 of bulwark.py and the nine ported before),
    once; 11 chassis to carry the parts and fill the floor, and 10 armor add-ons, transients and scrap to feed the
    exhausted-add-on cards and the scrap costs."""
    every = [c.name for m, c in ported_cards() if m == BULWARK_MODULE and c.kind != core.CORE] + list(BULWARK_ELSEWHERE)
    carry = ["Vault Chassis"] * 3 + ["Bastion Frame"] * 2 + ["Heavy Assembly"] * 2 + ["Workshop Prototype"] * 2 + [
        "Foreman's Watch", "Containment Sergeant"]
    feed = ["Reactive Shielding"] * 2 + ["Bunker Cradle"] * 2 + ["Containment Lining", "Riot Plating",
                                                                 "Repair Subroutine"] + ["Forge Stoke"] * 3
    assert (len(every), len(carry), len(feed)) == (39, 11, 10)
    return tuple(every + carry + feed)


BULWARK_PAIRS = (("bulwark mirror", bulwark_deck, bulwark_deck, ("BULWARK-9", "BULWARK-9")),
                 ("bulwark v forge", bulwark_deck, forge_deck, ("BULWARK-9", "FORGE-Δ")),
                 ("bulwark v ethos", bulwark_deck, ethos_deck, ("BULWARK-9", "ETHOS-7")),
                 ("bulwark v mirth", bulwark_deck, mirth_deck, ("BULWARK-9", "MIRTHBOT-1")),
                 ("bulwark every card", bulwark_every_card_deck, bulwark_every_card_deck, ("BULWARK-9", "BULWARK-9")))
# BULWARK cards with an effect that random play may never fire, with the reason (none: every one fires).
BULWARK_NEVER_FIRES: dict[str, str] = {}
ARMOR_CARDS = tuple(c.name for c in core.catalog().values() if core.has_keyword(c, core.ARMOR_KEYWORD))


def weakened_by_exhausting(s: core.State) -> list[str]:
    """Row 51's invariant: on a clone, exhausting any ready add-on lowers no unit's effective power or integrity. An
    add-on's numbers reach only its own seat's units (its host, "yours", its seat's counts), so those are read."""
    copy = core.clone(s)
    faults = []
    for seat_id in copy.order:
        floor = copy.seats[seat_id].floor
        ready = [o for o in floor if not copy.objects[o].exhausted
                 and core.card_named(copy.objects[o].card).kind == core.ADD_ON]
        units = [o for o in floor if core.is_unit(copy, o)] if ready else []
        before = {u: core._stats(copy, u) for u in units}  # power and integrity in one read
        for oid in ready:
            copy.objects[oid].exhausted = True
            for u in units:
                now = core._stats(copy, u)
                if now.power < before[u].power or now.integrity < before[u].integrity:
                    faults.append(f"exhausting {copy.objects[oid].card} ({oid}) lowers {u}")
            copy.objects[oid].exhausted = False
    return faults


def exhausted_add_ons(s: core.State, seat_id: str) -> int:
    return sum(1 for o in s.seats[seat_id].floor
               if s.objects[o].exhausted and core.card_named(s.objects[o].card).kind == core.ADD_ON)


def bulwark_fuzz(games: int, times: list | None = None) -> SimpleNamespace:
    """`games` random games of each BULWARK deck pair, every check on and row 51's invariant after every apply; what
    fired, the armor each armor card prevented, the choices asked by verb, the attacks offered disabled by reason,
    the compute the attack tax took, the extra deathclock ticks, and how often a seat ended its turn with 3 or more
    exhausted add-ons."""
    out = SimpleNamespace(fired=Counter(), armor=Counter(), armor_prevented=Counter(), choices=Counter(),
                          disabled=Counter(), tax=0, extra_ticks=0, turn_ends=0, three_exhausted=0, faults=[],
                          turns={}, actions={}, draws={})

    def tally(events):
        for e in events:
            if e["kind"] == "choice":
                out.choices[e["do"]] += 1
            elif e["kind"] == "prevent" and e["by"] == core.ARMOR:
                out.armor[e["card"]] += 1
                out.armor_prevented[e["card"]] += e["amount"]
            elif e["kind"] == "attack_tax":
                out.tax += e["paid"]
            elif e["kind"] == "extra_tick":
                out.extra_ticks += 1

    def offered(acts):
        for a in acts:
            if a.kind == "declare_attacker" and a.disabled_reason:
                out.disabled[a.disabled_reason.split(":")[0].split(" (")[0]] += 1

    for label, deck_a, deck_b, cores in BULWARK_PAIRS:
        a, b = deck_a(), deck_b()
        out.turns[label], out.actions[label], out.draws[label] = [], [], 0
        for seed in range(games):
            seen = {"turn": 1}

            def watch(s, seen=seen):
                out.faults += weakened_by_exhausting(s)
                for turn in range(seen["turn"], s.turn):  # each turn that ended: its active seat's exhausted add-ons
                    out.turn_ends += 1
                    out.three_exhausted += exhausted_add_ons(s, s.order[(turn - 1) % 2]) >= 3
                seen["turn"] = s.turn

            s, n = play_random(seed, a, b, fired=out.fired, cores=cores, times=times, offered=offered, tally=tally,
                               watch=watch)
            out.turns[label].append(s.turn)
            out.actions[label].append(n)
            out.draws[label] += core.outcome(s).winner is None
    return out


def test_bulwark_is_dealt_on_the_core_against_every_deck():
    """Open item 5: at the base, new_game raised "'BULWARK-9' is not a Core" and 50 of the deck's 60 cards were not in
    the catalog."""
    for other, other_core in ((bulwark_deck, "BULWARK-9"), (forge_deck, "FORGE-Δ"), (ethos_deck, "ETHOS-7"),
                              (mirth_deck, "MIRTHBOT-1")):
        s = core.new_game(1, [("a", "BULWARK-9", bulwark_deck()), ("b", other_core, other())])
        assert s.seats["a"].integrity == 27 and core.pending(s) == core.Pending("a", "main")
    assert all(name in core.catalog() for name in bulwark_deck())
    from src.ai.clankers import registry  # it takes every starter deck the core can deal: 9 pairings at the base

    assert len(registry.pairings()) == 16 and ("CLAN_bulwark", "CLAN_mirth") in registry.pairings()


@pytest.mark.slow
def test_bulwark_fuzz_1000_random_games_hold_the_invariants_every_effect_fires_and_armor_never_weakens():
    """Marked slow: 386.5 s in the whole-suite run on the suite box at f0392d6fa, over §4.2's five minutes."""
    times: list = []
    found = bulwark_fuzz(200, times)
    assert [len(v) for v in found.turns.values()] == [200] * 5 and found.faults == []
    bulwark = [c for m, c in ported_cards() if m == BULWARK_MODULE]
    assert {c.name for c in bulwark if core.all_effects(c) and found.fired[c.name] == 0} == set(BULWARK_NEVER_FIRES)
    dealt = {name for _, deck_a, deck_b, _ in BULWARK_PAIRS for name in deck_a() + deck_b()}
    assert all(found.armor[name] > 0 for name in ARMOR_CARDS if name in dealt), dict(found.armor)
    assert found.tax > 0 and found.extra_ticks > 0 and found.disabled and found.three_exhausted > 0
    print("turns:", {k: (statistics.median(v), max(v)) for k, v in found.turns.items()})
    print("actions:", {k: (statistics.median(v), max(v)) for k, v in found.actions.items()}, "draws:", found.draws)
    print("fired:", {c.name: found.fired[c.name] for c in bulwark})
    print("armor preventions:", dict(found.armor), "damage prevented:", dict(found.armor_prevented))
    print("choices asked by verb:", dict(found.choices), "attacks disabled by reason:", dict(found.disabled))
    print("tax paid:", found.tax, "extra ticks:", found.extra_ticks,
          "turn ends with 3+ exhausted add-ons:", found.three_exhausted, "of", found.turn_ends)
    print("apply ms mean, p95:", statistics.mean(times) * 1000, sorted(times)[int(len(times) * 0.95)] * 1000)


def test_bulwark_fuzz_50_random_games_hold_the_invariants():
    found = bulwark_fuzz(10)
    assert [len(v) for v in found.turns.values()] == [10] * 5 and found.faults == []
    assert found.fired["BULWARK-9"] > 0 and sum(found.armor.values()) > 0


def _mutables(root) -> set[int]:
    """The ids of every list, dict, set, Random and mutable record reachable from `root`."""
    found: set[int] = set()
    stack = [root]
    while stack:
        v = stack.pop()
        if isinstance(v, (list, dict, set, random.Random)) or (
                dataclasses.is_dataclass(v) and not isinstance(v, type) and not v.__dataclass_params__.frozen):
            if id(v) in found:
                continue
            found.add(id(v))
        if dataclasses.is_dataclass(v) and not isinstance(v, type):
            stack += [getattr(v, f.name) for f in dataclasses.fields(v)]
        elif isinstance(v, dict):
            stack += list(v.keys()) + list(v.values())
        elif isinstance(v, (list, tuple, set, frozenset)):
            stack += list(v)
    return found


def step_without_attacking(s: core.State, rng: random.Random) -> None:
    """One random enabled action that is not an attack, so a seeded game lasts past turn 12."""
    enabled = [a for a in core.legal_actions(s, core.pending(s).seat) if a.disabled_reason is None]
    assert core.apply(s, rng.choice([a for a in enabled if a.kind != "declare_attacker"])).ok


def test_clone_is_a_full_independent_copy_and_fast():
    rng = random.Random(5)
    s = core.new_game(5, [("a", "FORGE-Δ", forge_deck()), ("b", "FORGE-Δ", forge_deck())])
    timings = {}
    for turn in (4, 8, 12):
        while not (s.turn == turn and core.pending(s).kind == "main"):
            step_without_attacking(s, rng)
        original = core.digest(s)
        copy = core.clone(s)
        assert core.digest(copy) == original
        assert _mutables(copy).isdisjoint(_mutables(s))
        crng = random.Random(turn)
        while copy.turn < turn + 2:
            step_without_attacking(copy, crng)
        assert core.digest(copy) != original and core.digest(s) == original
        assert core.digest(pickle.loads(pickle.dumps(s))) == original
        samples = []
        for _ in range(20):
            start = time.perf_counter()
            core.clone(s)
            samples.append(time.perf_counter() - start)
        timings[turn] = statistics.median(samples)
    print("clone median seconds by turn:", timings)
    assert timings[8] < 0.015


_REPLAY = """
import hashlib, json, random, sys
from src.engine import clankers_core as core
from tests.test_clankers_core import bulwark_deck, ethos_deck, forge_deck, mirth_deck
deck, core_name = {"forge": (forge_deck, "FORGE-Δ"), "ethos": (ethos_deck, "ETHOS-7"),
                   "mirth": (mirth_deck, "MIRTHBOT-1"), "bulwark": (bulwark_deck, "BULWARK-9")}[sys.argv[1]]
s = core.new_game(11, [("a", core_name, deck()), ("b", core_name, deck())])
rng = random.Random(11)
log = []
while (p := core.pending(s)) is not None:
    a = rng.choice([a for a in core.legal_actions(s, p.seat) if a.disabled_reason is None])
    r = core.apply(s, a)
    log.append([a.id, [e["kind"] for e in r.events]])
print(json.dumps({"log": hashlib.sha256(json.dumps(log).encode()).hexdigest(), "actions": len(log),
                  "digest": core.digest(s)}))
"""


def replays(deck: str) -> list[dict]:
    root = Path(__file__).resolve().parents[1]
    runs = []
    for hash_seed in ("1", "2"):
        env = {**os.environ, "PYTHONHASHSEED": hash_seed, "PYTHONPATH": str(root)}
        out = subprocess.run([sys.executable, "-c", _REPLAY, deck], cwd=root, env=env, capture_output=True,
                             text=True, check=True)
        runs.append(json.loads(out.stdout.strip().splitlines()[-1]))
    print("replays:", runs)
    return runs


def test_one_seed_plays_the_same_game_under_any_hash_seed():
    runs = replays("forge")
    assert runs[0] == runs[1] and runs[0]["actions"] > 0


def test_one_seed_plays_the_same_ethos_game_under_any_hash_seed():
    runs = replays("ethos")
    assert runs[0] == runs[1] and runs[0]["actions"] > 0


def test_one_seed_plays_the_same_mirth_game_under_any_hash_seed():
    runs = replays("mirth")
    assert runs[0] == runs[1] and runs[0]["actions"] > 0


def test_one_seed_plays_the_same_bulwark_game_under_any_hash_seed():
    runs = replays("bulwark")
    assert runs[0] == runs[1] and runs[0]["actions"] > 0


def test_a_game_never_calls_the_global_random(monkeypatch):
    def refuse(*args, **kwargs):
        raise AssertionError("the global random was called")

    for name in ("random", "randint", "randrange", "choice", "choices", "shuffle", "sample", "uniform",
                 "getrandbits", "seed", "gauss"):
        monkeypatch.setattr(random, name, refuse)
    s, n = play_random(3, forge_deck(), forge_deck(), check=False)
    assert core.outcome(s) is not None and n > 0
    s, n = play_random(3, ethos_deck(), ethos_deck(), check=False, cores=("ETHOS-7", "ETHOS-7"))
    assert core.outcome(s) is not None and n > 0
    s, n = play_random(3, mirth_deck(), mirth_deck(), check=False, cores=("MIRTHBOT-1", "MIRTHBOT-1"))
    assert core.outcome(s) is not None and n > 0
    s, n = play_random(3, bulwark_deck(), bulwark_deck(), check=False, cores=("BULWARK-9", "BULWARK-9"))
    assert core.outcome(s) is not None and n > 0


def clone_checks(s: core.State, crng: random.Random) -> float:
    """CLK-3's four clone checks on `s`; the median seconds of 20 clones."""
    original = core.digest(s)
    copy = core.clone(s)
    assert core.digest(copy) == original
    assert _mutables(copy).isdisjoint(_mutables(s))
    start_turn = copy.turn
    while copy.turn < start_turn + 2 and core.pending(copy) is not None:
        step_without_attacking(copy, crng)
    assert core.digest(copy) != original and core.digest(s) == original
    assert core.digest(pickle.loads(pickle.dumps(s))) == original
    samples = []
    for _ in range(20):
        start = time.perf_counter()
        core.clone(s)
        samples.append(time.perf_counter() - start)
    return statistics.median(samples)


def test_clone_of_an_ethos_game_is_a_full_independent_copy_and_fast():
    rng = random.Random(5)
    s = core.new_game(5, [("a", "ETHOS-7", ethos_deck()), ("b", "ETHOS-7", ethos_deck())])
    timings = {}
    for turn in (4, 8, 12):
        while not (s.turn == turn and core.pending(s).kind == "main"):
            step_without_attacking(s, rng)
        timings[turn] = clone_checks(s, random.Random(turn))
    while core.pending(s).kind != "choice":
        step_without_attacking(s, rng)
    timings["choice"] = clone_checks(s, random.Random(99))
    print("ethos clone median seconds:", timings, "at turn", s.turn, "choice of", s.choice["source"])
    assert timings[8] < 0.015


def test_clone_of_a_mirth_game_is_a_full_independent_copy_and_fast():
    """CLAN_mirth asks no choice, so the waiting attach choice comes from the MIRTH every-card mirror."""
    rng = random.Random(5)
    s = core.new_game(5, [("a", "MIRTHBOT-1", mirth_deck()), ("b", "MIRTHBOT-1", mirth_deck())])
    timings = {}
    for turn in (4, 8, 12):
        while not (s.turn == turn and core.pending(s).kind == "main"):
            step_without_attacking(s, rng)
        timings[turn] = clone_checks(s, random.Random(turn))
    rng = random.Random(7)
    s = core.new_game(7, [("a", "Affection.exe", mirth_every_card_deck()), ("b", "MIRTHBOT-1", mirth_every_card_deck())])
    while not (core.pending(s).kind == "choice" and core.card_named(s.objects[s.choice["source"]].card).name in (
            "Tinkerling", "Quickforge Drudge", "Curiosity Routine")):
        step_without_attacking(s, rng)
    timings["attach choice"] = clone_checks(s, random.Random(99))
    print("mirth clone median seconds:", timings, "at turn", s.turn, "choice of", s.objects[s.choice["source"]].card)
    assert timings[8] < 0.015


def test_clone_of_a_bulwark_game_is_a_full_independent_copy_and_fast():
    rng = random.Random(5)
    s = core.new_game(5, [("a", "BULWARK-9", bulwark_deck()), ("b", "BULWARK-9", bulwark_deck())])
    timings = {}
    for turn in (4, 8, 12):
        while not (s.turn == turn and core.pending(s).kind == "main"):
            step_without_attacking(s, rng)
        timings[turn] = clone_checks(s, random.Random(turn))
    for seed in range(7, 107):  # the first seeded mirror, played at random, that stops at one of the two choices
        s = core.new_game(seed, [("a", "BULWARK-9", bulwark_deck()), ("b", "BULWARK-9", bulwark_deck())])
        rng = random.Random(seed)
        while (p := core.pending(s)) is not None and not (
                p.kind == "choice" and s.objects[s.choice["source"]].card in ("Repair Subroutine", "Containment Whip")):
            assert core.apply(s, rng.choice([a for a in core.legal_actions(s, p.seat) if a.disabled_reason is None])).ok
        if p is not None:
            break
    timings["choice"] = clone_checks(s, random.Random(99))
    print("bulwark clone median seconds:", timings, "at turn", s.turn, "choice of", s.objects[s.choice["source"]].card)
    assert timings[8] < 0.015


def test_the_triggers_of_one_actions_steps_resolve_in_the_order_of_the_steps(monkeypatch):
    """A part played onto a chassis enters, then attaches: its own enter trigger resolves before the chassis's
    attach trigger, though the chassis has the lower id."""
    hook = core.Card("Test Hook", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1,
                     effects=(core.Effect(core.ENTERS, core.GAIN_SCRAP, 1),))
    monkeypatch.setitem(core.catalog(), hook.name, hook)
    pos = build(seat(hand=[hook.name], floor=["Smelter Frame"]), seat())
    result = do(pos.state, "play", pos[hook.name], placement=pos["Smelter Frame"])
    assert [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"] == [
        ("Test Hook", "gain_scrap"), ("Smelter Frame", "add_counter")]


def test_to_json_is_json_values_and_digest_also_reads_the_rng():
    s, _ = play_random(4, forge_deck(), forge_deck(), check=False)

    def kinds(v):
        if isinstance(v, dict):
            assert all(isinstance(k, str) for k in v)
            for x in v.values():
                yield from kinds(x)
        elif isinstance(v, list):
            for x in v:
                yield from kinds(x)
        else:
            yield type(v)

    data = core.to_json(s)
    assert set(kinds(data)) <= {str, int, bool, type(None)}
    assert json.loads(json.dumps(data)) == data
    copy = core.clone(s)
    copy.rng.random()
    assert core.to_json(copy) == data and core.digest(copy) != core.digest(s)
