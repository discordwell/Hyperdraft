"""The rules CLK-4 adds to the Clankers core (src/engine/clankers_core.py), rows 23 to 36 of its brief.

Every effect happens through `apply` or the automatic steps, on positions built with
tests/cards/clankers/core_setup.py. Where no ETHOS card has the shape a rule needs, a test-only card is put in
the catalog for the length of the test.
"""
from __future__ import annotations

import pickle

import pytest

from src.engine import clankers_core as core
from tests.cards.clankers.core_setup import build, do, end_phases, find, seat, zone
from tests.test_clankers_core import _mutables

PLAIN = "Plain Core"


@pytest.fixture(autouse=True)
def plain_core(monkeypatch):
    monkeypatch.setitem(core.catalog(), PLAIN, core.Card(PLAIN, core.CORE, "test", core_integrity=25))


def plain(**kw) -> dict:
    return seat(PLAIN, **kw)


def test_only(monkeypatch, *cards: core.Card) -> None:
    for card in cards:
        monkeypatch.setitem(core.catalog(), card.name, card)


def labels(state: core.State) -> list[str]:
    p = core.pending(state)
    return [a.label for a in core.legal_actions(state, p.seat)]


def choose(state: core.State, label: str) -> core.Result:
    p = core.pending(state)
    action = next(a for a in core.legal_actions(state, p.seat) if a.label == label)
    result = core.apply(state, action)
    assert result.ok, result.reason
    return result


def effects(result: core.Result) -> list[tuple[str, str]]:
    return [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]


# Test-only cards with the shapes row 23 needs.
SCRAPPER = core.Card("Test Scrapper", core.CHASSIS, "test", cost=1, power=1, integrity=3, weapon_slots=1,
                     add_on_slots=1, effects=(
                         core.Effect(core.ENTERS, core.SCRAP_FROM_HAND, then=core.DRAW, then_n=1),
                         core.Effect(core.ENTERS, core.GAIN_SCRAP, 1)))
HOOK = core.Card("Test Hook", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1, effects=(
    core.Effect(core.DESTROYED, core.RETURN_TO_HAND, condition=core.Condition(kind=core.TRANSIENT)),))


# ── Row 23: a choice asked while an effect resolves ─────────────────────────


def test_a_choice_stops_the_queue_and_answering_it_resolves_the_waiting_trigger_next(monkeypatch):
    test_only(monkeypatch, SCRAPPER)
    pos = build(plain(hand=[SCRAPPER.name, "Forge Stoke", "Apex Hulk"], floor=["Reinforced Bay"],
                      library=["Sparkbot", "Workshop Prototype"]), plain())
    s, scrapper = pos.state, pos[SCRAPPER.name]
    result = do(s, "play", scrapper)
    # The Bay (lower id) shields first; the Scrapper's choice stops the game with its second trigger waiting.
    assert effects(result) == [("Reinforced Bay", "shield")]
    assert [e for e in result.events if e["kind"] == "choice"] == [
        {"kind": "choice", "seat": "p1", "card": SCRAPPER.name, "source": scrapper, "do": "scrap_from_hand",
         "options": 3}]
    assert core.pending(s) == core.Pending("p1", "choice")
    assert s.waiting == [{"source": scrapper, "effect": 1, "info": {}}]
    assert labels(s) == ["Keep your hand", "Scrap Forge Stoke from your hand", "Scrap Apex Hulk from your hand"]
    assert core.legal_actions(s, "p2") == []
    assert core.apply(s, core.Action("end_phase", "End Assemble", "end_phase")) == core.Result(
        False, "Not a legal action now")
    result = choose(s, "Scrap Forge Stoke from your hand")
    assert effects(result) == [(SCRAPPER.name, "scrap_from_hand"), (SCRAPPER.name, "gain_scrap")]
    assert zone(s, pos["Forge Stoke"]) == core.SCRAP_HEAP and s.seats["p1"].scrap == 1
    assert [s.objects[o].card for o in s.seats["p1"].hand] == ["Apex Hulk", "Sparkbot"]
    assert s.waiting == [] and s.choice is None and core.pending(s) == core.Pending("p1", "main")


def test_a_choice_is_asked_of_the_defending_seat_during_combat_damage(monkeypatch):
    test_only(monkeypatch, HOOK)
    pos = build(plain(floor=["Apex Hulk"]),
                plain(floor=[{"card": "Workshop Prototype", "parts": [HOOK.name, "Brace Plate"]}],
                      scrap_heap=["Forge Stoke", "Hammer-On", "Apex Hulk"]),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Apex Hulk"],))
    result = do(s, "confirm_blocks")
    assert s.active == "p1" and core.pending(s) == core.Pending("p2", "choice")
    assert core.legal_actions(s, "p1") == []
    assert labels(s) == ["Return Forge Stoke to your hand", "Return Hammer-On to your hand"]
    assert s.waiting == [{"source": pos["Brace Plate"], "effect": 0, "info": {}}]  # its Reclaim waits
    assert "game_over" not in [e["kind"] for e in result.events]
    result = choose(s, "Return Hammer-On to your hand")
    assert effects(result) == [(HOOK.name, "return_to_hand"), ("Brace Plate", "gain_scrap")]
    assert zone(s, pos["Hammer-On"]) == core.HAND and s.seats["p2"].scrap == 2
    assert core.pending(s) == core.Pending("p1", "main") and s.phase == core.REASSEMBLE


def test_a_choice_with_one_option_is_made_without_asking_and_one_with_none_does_nothing(monkeypatch):
    test_only(monkeypatch, HOOK)

    def destroy_hook(heap):
        pos = build(plain(floor=["Apex Hulk"]), plain(floor=[{"card": "Workshop Prototype", "parts": [HOOK.name]}],
                                                      scrap_heap=heap), turn=5, phase=core.ATTACK)
        do(pos.state, "declare_attacker", pos["Apex Hulk"])
        do(pos.state, "confirm_attack")
        do(pos.state, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Apex Hulk"],))
        return pos, do(pos.state, "confirm_blocks")

    pos, result = destroy_hook(["Forge Stoke", "Apex Hulk", "Forge Stoke"])  # one name: no question
    assert core.pending(pos.state) == core.Pending("p1", "main")
    assert "choice" not in [e["kind"] for e in result.events]
    assert effects(result) == [(HOOK.name, "return_to_hand")]
    assert zone(pos.state, pos["Forge Stoke"]) == core.HAND and zone(pos.state, pos["Forge Stoke#2"]) == core.SCRAP_HEAP
    pos, result = destroy_hook(["Apex Hulk"])  # none: nothing happens, and no effect is written
    assert core.pending(pos.state) == core.Pending("p1", "main") and effects(result) == []
    assert pos.state.seats["p2"].hand == []


def test_options_for_cards_in_a_hand_are_one_per_name(monkeypatch):
    test_only(monkeypatch, SCRAPPER)
    pos = build(plain(hand=[SCRAPPER.name, "Forge Stoke", "Hammer-On", "Forge Stoke"]), plain())
    s = pos.state
    do(s, "play", pos[SCRAPPER.name])
    acts = core.legal_actions(s, "p1")
    assert [(a.label, a.targets) for a in acts] == [
        ("Keep your hand", ()), ("Scrap Forge Stoke from your hand", (pos["Forge Stoke"],)),
        ("Scrap Hammer-On from your hand", (pos["Hammer-On"],))]
    assert [a.id for a in acts] == [f"choose {pos[SCRAPPER.name]}", f"choose {pos[SCRAPPER.name]} >{pos['Forge Stoke']}",
                                    f"choose {pos[SCRAPPER.name]} >{pos['Hammer-On']}"]
    result = choose(s, "Keep your hand")  # declining a "may" changes nothing and writes no effect (row 35)
    assert effects(result) == [(SCRAPPER.name, "gain_scrap")] and len(s.seats["p1"].hand) == 3


def test_a_choice_that_stops_a_transient_finishes_the_play_after_the_answer(monkeypatch):
    recall = core.Card("Test Recall", core.TRANSIENT, "test", cost=1, effects=(
        core.Effect(core.RESOLVES, core.RETURN_TO_HAND, condition=core.Condition(kind=core.TRANSIENT)),
        core.Effect(core.RESOLVES, core.GAIN_SCRAP, 1)))
    test_only(monkeypatch, recall)
    pos = build(plain(hand=[recall.name], scrap_heap=["Forge Stoke", "Hammer-On"]), plain())
    s, card = pos.state, pos[recall.name]
    do(s, "play", card)
    assert core.pending(s) == core.Pending("p1", "choice") and zone(s, card) == core.RESOLVING
    assert s.choice["play"] == {"next": 1, "targets": []}
    result = choose(s, "Return Forge Stoke to your hand")
    assert effects(result) == [(recall.name, "return_to_hand"), (recall.name, "gain_scrap")]
    assert s.seats["p1"].scrap_heap == [pos["Hammer-On"], card] and s.seats["p1"].scrap == 1


# ── Row 36: a game that ends clears what waits ───────────────────────────────


def test_a_game_that_ends_while_a_trigger_waits_clears_the_waiting_triggers():
    pos = build(plain(floor=["Apex Hulk", "Heavy Assembly"]),
                plain(floor=[{"card": "Workshop Prototype", "parts": ["Brace Plate"]}], integrity=5),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Heavy Assembly"],))
    result = do(s, "confirm_blocks")  # the blocker dies (its Reclaim would wait) and the Core falls together
    assert core.outcome(s) == core.Outcome("p1", "combat", 5) and core.pending(s) is None
    assert "destroyed" in [e["kind"] for e in result.events] and effects(result) == []
    assert s.waiting == [] and s.choice is None and s.seats["p2"].scrap == 0


def test_a_game_that_ends_while_a_choice_waits_clears_the_choice(monkeypatch):
    blast = core.Card("Test Blast", core.TRANSIENT, "test", cost=1, effects=(
        core.Effect(core.RESOLVES, core.DEAL_DAMAGE, 5, targets=(core.Target((core.CORE,), whose="any"),)),
        core.Effect(core.RESOLVES, core.RETURN_TO_HAND, condition=core.Condition(kind=core.TRANSIENT))))
    test_only(monkeypatch, blast)
    pos = build(plain(hand=[blast.name], scrap_heap=["Forge Stoke", "Hammer-On"]), plain(integrity=5))
    s = pos.state
    result = do(s, "play", pos[blast.name], targets=(s.seats["p2"].core,))
    assert [e["kind"] for e in result.events][-2:] == ["choice", "game_over"]
    assert core.outcome(s) == core.Outcome("p1", "Test Blast", 3) and core.pending(s) is None
    assert s.choice is None and s.waiting == [] and zone(s, pos[blast.name]) == core.SCRAP_HEAP


# ── The waiting choice in clone, to_json and digest ──────────────────────────


def test_clone_of_a_state_with_a_waiting_choice_is_independent_and_pickles(monkeypatch):
    test_only(monkeypatch, SCRAPPER)
    pos = build(plain(hand=[SCRAPPER.name, "Forge Stoke", "Apex Hulk"], floor=["Reinforced Bay"]), plain())
    s = pos.state
    do(s, "play", pos[SCRAPPER.name])
    original = core.digest(s)
    copy = core.clone(s)
    assert core.digest(copy) == original and core.to_json(copy) == core.to_json(s)
    assert _mutables(copy).isdisjoint(_mutables(s))
    assert core.to_json(s)["choice"]["source"] == pos[SCRAPPER.name] and core.to_json(s)["waiting"] == s.waiting
    choose(copy, "Scrap Apex Hulk from your hand")
    assert core.digest(copy) != original and core.digest(s) == original and core.pending(s).kind == "choice"
    assert core.digest(pickle.loads(pickle.dumps(s))) == original
    other = core.clone(s)
    other.waiting = []
    assert core.digest(other) != original  # the waiting triggers are part of the digest
    other = core.clone(s)
    other.choice = None
    assert core.digest(other) != original  # and so is the waiting choice


def test_end_phases_answers_a_choice_with_its_first_option(monkeypatch):
    test_only(monkeypatch, SCRAPPER)
    pos = build(plain(hand=[SCRAPPER.name, "Forge Stoke"]), plain())
    s = pos.state
    do(s, "play", pos[SCRAPPER.name])
    end_phases(s)
    assert zone(s, pos["Forge Stoke"]) == core.HAND and core.pending(s) == core.Pending("p1", "main")
    assert find(s, "end_phase").label == "End Assemble"
