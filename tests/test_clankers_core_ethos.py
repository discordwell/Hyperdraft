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


# ── Rows 24 to 35, on test-only cards with the shapes the ETHOS cards use ────

E, C = core.Effect, core.Condition
UNTIL_EOT = core.UNTIL_END_OF_TURN
COUNTER = core.Card("Test Counter", core.STRUCTURE, "test", cost=1,
                    effects=(E(core.PLAY_TRANSIENT, core.GAIN_SCRAP, 1),))
SPIKE = core.Card("Test Spike", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1,
                  effects=(E(core.PLAY_TRANSIENT, core.DRAW, 1),))
LOOP = core.Card("Test Loop", core.TRANSIENT, "test", cost=2, effects=(
    E(core.RESOLVES, core.DRAW, 2, check=core.Check(core.IF_IN_HEAP, core.TRANSIENT, 3), instead=3),))
TRICKLE = core.Card("Test Trickle", core.STRUCTURE, "test", cost=1,
                    effects=(E(core.START_OF_BOOT, core.GAIN_COMPUTE, 1),))
ENGINE = core.Card("Test Engine", core.CHASSIS, "test", cost=1, power=1, integrity=5, weapon_slots=1, add_on_slots=1,
                   effects=(E(core.START_OF_REASSEMBLE, core.DRAW, 1, check=core.Check(core.IF_PLAYED, core.TRANSIENT)),))
WATCHER = core.Card("Test Watcher", core.STRUCTURE, "test", cost=1, keywords=(core.Keyword(core.RETICULATE),))
ROTOR = core.Card("Test Rotor", core.WEAPON, "test", cost=1, power_bonus=3, slot_cost=1,
                  keywords=(core.Keyword(core.SELF_MOBILE),))
SHELL = core.Card("Test Shell", core.ADD_ON, "test", cost=1, power_bonus=1, integrity_bonus=2,
                  keywords=(core.Keyword(core.SELF_MOBILE),))
LAYER = core.Card("Test Layer", core.ADD_ON, "test", cost=1, integrity_bonus=1,
                  effects=(E(core.PLAY_TRANSIENT, core.DRAW, 1, once_each_turn=True),))
DECODER = core.Card("Test Decoder", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1, effects=(
    E(core.PLAY_TRANSIENT, core.DRAW, 1, condition=C(kind=core.TRANSIENT, first_each_turn=True)),))
FIRST_CORE = core.Card("Test First Core", core.CORE, "test", core_integrity=22, effects=(
    E(core.PRICE, core.DISCOUNT, 1, applies=core.YOURS, condition=C(kind=core.TRANSIENT, first_each_turn=True)),))
LANCE = core.Card("Test Lance", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1,
                  effects=(E(core.PLAY_TRANSIENT, core.POWER, 1, applies=core.SELF, duration=UNTIL_EOT),))
DAMPER = core.Card("Test Damper", core.ADD_ON, "test", cost=1,
                   effects=(E(core.PLAY_TRANSIENT, core.INTEGRITY, 1, applies=core.HOST, duration=UNTIL_EOT),))
LOCK = core.Card("Test Lock", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1,
                 effects=(E(core.HOST_ATTACKS, core.LOCK_ADD_ONS),))
HARNESS = core.Card("Test Harness", core.ADD_ON, "test", cost=1, integrity_bonus=1,
                    effects=(E(core.START_OF_BOOT, core.READY_ADD_ON),))
CASCADE = core.Card("Test Cascade", core.TRANSIENT, "test", cost=1, effects=(
    E(core.RESOLVES, core.DRAW, 1), E(core.RESOLVES, core.NEXT_DISCOUNT, 2, condition=C(kind=core.TRANSIENT))))
SALVO = core.Card("Test Salvo", core.TRANSIENT, "test", cost=2, effects=(
    E(core.PRICE, core.SCRAP_COST, 3),
    E(core.RESOLVES, core.DEAL_DAMAGE, 3, targets=(core.Target((core.CHASSIS, core.CORE), whose="any"),))))
SWEEP = core.Card("Test Sweep", core.TRANSIENT, "test", cost=1, effects=(E(core.RESOLVES, core.SCRY, 3),))
FRAME = core.Card("Test Frame", core.ADD_ON, "test", cost=1, integrity_bonus=4, effects=(
    E(core.STATIC, core.POWER, 2, applies=core.HOST, check=core.Check(core.IF_HOST_DAMAGE, n=4)),))
PATCHER = core.Card("Test Patcher", core.TRANSIENT, "test", cost=1,
                    effects=(E(core.RESOLVES, core.REMOVE_DAMAGE, targets=(core.Target((core.CHASSIS,)),)),))
REROUTE = core.Card("Test Reroute", core.TRANSIENT, "test", cost=1, effects=(
    E(core.RESOLVES, core.DEAL_WEAPON_DAMAGE,
      targets=(core.Target((core.CHASSIS,)), core.Target((core.CHASSIS, core.CORE), whose="any"))),))
ALL = (COUNTER, SPIKE, LOOP, TRICKLE, ENGINE, WATCHER, ROTOR, SHELL, LAYER, DECODER, FIRST_CORE, LANCE, DAMPER,
       LOCK, HARNESS, CASCADE, SALVO, SWEEP, FRAME, PATCHER, REROUTE)


@pytest.fixture
def cards(monkeypatch):
    test_only(monkeypatch, *ALL)


def hand_names(state: core.State, seat_id: str = "p1") -> list[str]:
    return [state.objects[o].card for o in state.seats[seat_id].hand]


def test_row_24_play_a_transient_triggers_after_it_resolves_and_reaches_the_scrap_heap(cards):
    pos = build(plain(hand=[LOOP.name, LOOP.name], scrap_heap=["Forge Stoke", "Hammer-On"], floor=[
        COUNTER.name, {"card": "Workshop Prototype", "parts": [SPIKE.name]}, SPIKE.name], compute=10),
        plain(floor=[COUNTER.name, SPIKE.name]))
    s = pos.state
    before = len(s.seats["p1"].library)
    result = do(s, "play", pos[LOOP.name])
    # The Loop draws first, and does not count itself among the 2 transients in the heap; then the moment's
    # triggers of p1's floor (attached and solo, by object id), and none of p2's.
    assert effects(result) == [(LOOP.name, "draw"), (COUNTER.name, "gain_scrap"), (SPIKE.name, "draw"),
                               (SPIKE.name, "draw")]
    assert [e["drew"] for e in result.events if e["kind"] == "draw"] == [2, 1, 1]
    assert s.seats["p1"].scrap_heap[-1] == pos[LOOP.name] and s.seats["p2"].scrap == 0
    result = do(s, "play", pos[f"{LOOP.name}#2"])  # now 3 transients in the heap: 3 instead
    assert [e["drew"] for e in result.events if e["kind"] == "draw"] == [3, 1, 1]
    assert len(s.seats["p1"].library) == before - 9


def test_row_25_start_of_boot_comes_after_the_ready_and_the_compute_and_runs_only_the_active_seat(cards):
    pos = build(plain(floor=[TRICKLE.name]), plain(floor=[TRICKLE.name]), turn=4, phase=core.REASSEMBLE)
    s = pos.state  # p2's turn 4 ends; p1's turn 5 boots with 3 + 5 compute, then the Trickle adds 1 above it
    result = do(s, "end_phase")
    kinds = [e["kind"] for e in result.events]
    assert kinds.index("turn") < kinds.index("effect") and effects(result) == [(TRICKLE.name, "gain_compute")]
    assert s.seats["p1"].compute == 9 and s.turn == 5
    late = build(plain(floor=[TRICKLE.name]), plain(), turn=8, phase=core.REASSEMBLE)
    do(late.state, "end_phase")  # Boot caps compute at 10; the Trickle's 1 goes above it
    assert late.state.active == "p1" and late.state.seats["p1"].compute == 11


def test_row_25_start_of_reassemble_after_combat_or_its_skip_with_a_condition(cards):
    pos = build(plain(hand=["Forge Stoke"], floor=[ENGINE.name]), plain(), turn=3)
    s = pos.state
    do(s, "end_phase")
    assert core.pending(s) == core.Pending("p1", "attack")
    result = do(s, "confirm_attack")  # after combat, Reassemble; no transient played: nothing, and no event
    assert s.phase == core.REASSEMBLE and effects(result) == []
    pos = build(plain(hand=["Forge Stoke"], floor=[ENGINE.name]), plain(), turn=1)
    s = pos.state
    do(s, "play", pos["Forge Stoke"])
    before = len(s.seats["p1"].hand)
    result = do(s, "end_phase")  # turn 1: combat skipped; on entering Reassemble the Engine draws
    assert [e["kind"] for e in result.events][:2] == ["end_phase", "combat_skipped"]
    assert effects(result) == [(ENGINE.name, "draw")] and len(s.seats["p1"].hand) == before + 1


def test_row_25_the_end_of_turn_reads_this_turns_plays_before_cleanup_resets_them(cards):
    pos = build(plain(hand=["Forge Stoke"], floor=[WATCHER.name, WATCHER.name]), plain(), phase=core.REASSEMBLE)
    s = pos.state
    quiet = core.clone(s)
    result = do(quiet, "end_phase")  # no transient this turn: each Reticulate card draws one
    assert effects(result) == [(WATCHER.name, "draw"), (WATCHER.name, "draw")]
    assert [e["kind"] for e in result.events][:2] == ["end_phase", "effect"] and quiet.turn == 4
    do(s, "play", pos["Forge Stoke"])
    result = do(s, "end_phase")  # a transient this turn: none draws, though Cleanup has since reset the count
    assert effects(result) == [] and s.seats["p1"].played == {} and s.turn == 4


def test_row_26_a_solo_self_mobile_part_is_a_1_1_plus_its_bonuses(cards):
    pos = build(plain(floor=[ROTOR.name, SHELL.name, {"card": "Workshop Prototype", "parts": [f"{ROTOR.name}"]}]),
                plain(), turn=5, phase=core.ATTACK)
    s = pos.state
    solo, shell, host = pos[ROTOR.name], pos[SHELL.name], pos["Workshop Prototype"]
    assert [(core.effective_power(s, o), core.effective_integrity(s, o)) for o in (solo, shell, host)] == [
        (4, 1), (2, 3), (5, 3)]
    do(s, "declare_attacker", solo)
    do(s, "confirm_attack")  # it attacked: exhausted, and still a 4/1
    assert s.seats["p2"].integrity == 21


def test_row_27_once_each_turn_per_object_resets_at_cleanup(cards):
    pos = build(plain(hand=["Forge Stoke"] * 4, floor=[{"card": "Bulwark Frame", "parts": [LAYER.name, LAYER.name]}],
                      compute=10), plain())
    s = pos.state
    result = do(s, "play", pos["Forge Stoke"])
    assert effects(result) == [("Forge Stoke", "gain_scrap"), (LAYER.name, "draw"), (LAYER.name, "draw")]
    result = do(s, "play", pos["Forge Stoke#2"])
    assert effects(result) == [("Forge Stoke", "gain_scrap")]
    while not (s.turn == 5 and core.pending(s).kind == "main"):
        end_phases(s)
    result = do(s, "play", pos["Forge Stoke#3"])
    assert [c for c, _ in effects(result)].count(LAYER.name) == 2


def test_row_28_the_first_transient_as_a_trigger_reads_a_count_of_1_and_the_price_a_count_of_0(cards):
    pos = build(seat(FIRST_CORE.name, hand=[LOOP.name, LOOP.name], floor=[DECODER.name], compute=3),
                seat(FIRST_CORE.name))
    s = pos.state
    play = find(s, "play", pos[LOOP.name])
    assert play.label == f"Play {LOOP.name} (1)"
    result = do(s, "play", pos[LOOP.name])  # the same play is the first for the price and for the trigger
    assert [e for e in result.events if e["kind"] == "play"][0]["discounts"] == [FIRST_CORE.name]
    assert effects(result) == [(LOOP.name, "draw"), (DECODER.name, "draw")]
    assert find(s, "play", pos[f"{LOOP.name}#2"]).label == f"Play {LOOP.name} (2)"
    result = do(s, "play", pos[f"{LOOP.name}#2"])
    assert effects(result) == [(LOOP.name, "draw")]


def test_row_29_a_parts_power_this_turn_goes_to_its_host_or_itself_solo(cards):
    pos = build(plain(hand=["Forge Stoke"], floor=[{"card": "Workshop Prototype", "parts": [LANCE.name]},
                                                    LANCE.name]), plain())
    s, host, solo = pos.state, pos["Workshop Prototype"], pos[f"{LANCE.name}#2"]
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (3, 1)
    do(s, "play", pos["Forge Stoke"])
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (4, 2)
    while s.turn == 3:
        end_phases(s)
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (3, 1)


def test_row_29_an_integrity_bonus_that_ends_at_cleanup_destroys_a_host_its_damage_now_reaches(cards):
    pos = build(plain(hand=["Forge Stoke"], floor=[{"card": "Workshop Prototype", "parts": [DAMPER.name],
                                                     "damage": 2}, "Recoil Mount"]), plain())
    s, host = pos.state, pos["Workshop Prototype"]
    do(s, "play", pos["Forge Stoke"])
    assert core.effective_integrity(s, host) == 4
    do(s, "activate", pos["Recoil Mount"], targets=(host,))
    assert s.objects[host].damage == 3 and zone(s, host) == core.FLOOR
    do(s, "end_phase")
    do(s, "confirm_attack")  # no attack
    assert zone(s, host) == core.FLOOR
    result = do(s, "end_phase")  # Cleanup ends the +1: 3 damage on 3 integrity
    destroyed = [e for e in result.events if e["kind"] == "destroyed"]
    assert [d["obj"] for d in destroyed] == [host, pos[DAMPER.name]] and zone(s, host) == core.SCRAP_HEAP


def test_row_30_the_lock_keeps_add_ons_exhausted_at_the_next_boot_and_readies_the_rest(cards):
    pos = build(plain(floor=[{"card": "Heavy Assembly", "parts": [LOCK.name, LOCK.name]}]),
                plain(floor=[{"card": "Bulwark Frame", "exhausted": True,
                              "parts": [{"card": "Vault Bracer", "exhausted": True}]},
                             {"card": "Vault Bracer", "label": "solo bracer", "exhausted": True}]),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Heavy Assembly"])
    result = do(s, "confirm_attack")
    assert effects(result) == [(LOCK.name, "lock_add_ons")]  # two Lances make one lock: the second changes nothing
    assert s.seats["p2"].add_ons_locked
    result = do(s, "end_phase")  # p1's turn ends; p2 boots
    assert s.active == "p2" and not s.objects[pos["Bulwark Frame"]].exhausted
    assert s.objects[pos["Vault Bracer"]].exhausted and s.objects[pos["solo bracer"]].exhausted
    assert [e for e in result.events if e["kind"] == "locked"] == [
        {"kind": "locked", "seat": "p2", "kept_exhausted": [pos["Vault Bracer"], pos["solo bracer"]]}]
    assert not s.seats["p2"].add_ons_locked  # used up at that Boot
    while s.active == "p2":
        end_phases(s)
    while s.active == "p1":
        end_phases(s)
    assert not s.objects[pos["Vault Bracer"]].exhausted and not s.objects[pos["solo bracer"]].exhausted


def test_row_30_a_start_of_boot_pick_readies_one_locked_add_on_and_asks_when_there_are_several(cards):
    pos = build(plain(floor=[{"card": "Heavy Assembly", "parts": [LOCK.name]}]),
                plain(floor=[{"card": "Bulwark Frame", "parts": [{"card": HARNESS.name, "exhausted": True},
                                                                  {"card": "Vault Bracer", "exhausted": True}]}]),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    do(s, "confirm_blocks")
    do(s, "end_phase")
    assert core.pending(s) == core.Pending("p2", "choice") and s.phase == core.ALLOCATE
    assert labels(s) == [f"Ready {HARNESS.name} on Bulwark Frame", "Ready Vault Bracer on Bulwark Frame"]
    result = choose(s, "Ready Vault Bracer on Bulwark Frame")
    assert effects(result) == [(HARNESS.name, "ready_add_on")] and not s.objects[pos["Vault Bracer"]].exhausted
    assert s.objects[pos[HARNESS.name]].exhausted and core.pending(s) == core.Pending("p2", "refill")


def test_row_31_the_next_transient_discount_shows_in_the_price_is_used_by_the_next_play_and_ends(cards):
    pos = build(plain(hand=[CASCADE.name, LOOP.name, "Forge Stoke", "Workshop Prototype", LOOP.name], compute=10),
                plain())
    s, loop = pos.state, pos[LOOP.name]
    do(s, "play", pos[CASCADE.name])
    before = core.digest(s)
    assert core.price(s, "p1", loop) == 0 and core.price(s, "p1", pos["Forge Stoke"]) == 0
    assert core.price(s, "p1", pos["Workshop Prototype"]) == 2 and core.digest(s) == before
    do(s, "play", pos["Workshop Prototype"])  # not a transient: the discount stays
    result = do(s, "play", pos["Forge Stoke"])  # printed 1: it costs 0 and uses the whole discount up
    assert [e for e in result.events if e["kind"] == "play"][0]["discounts"] == [CASCADE.name]
    assert core.price(s, "p1", loop) == 2 and s.seats["p1"].discounts == []
    unused = build(plain(hand=[CASCADE.name, LOOP.name], compute=10), plain())
    do(unused.state, "play", unused[CASCADE.name])
    while unused.state.turn < 5:
        end_phases(unused.state)
    assert core.price(unused.state, "p1", unused[LOOP.name]) == 2  # gone at Cleanup


def test_row_32_a_plays_scrap_cost_is_checked_with_the_price_and_paid_with_the_compute(cards):
    pos = build(plain(hand=[SALVO.name], scrap=1), plain(floor=["Sparkbot"]))
    play = find(pos.state, "play", pos[SALVO.name])
    assert (play.label, play.disabled_reason) == (f"Play {SALVO.name} (2 + 3 scrap)", "Costs 3 scrap, you have 1")
    poor = build(plain(hand=[SALVO.name], scrap=1, compute=1), plain())
    assert find(poor.state, "play", poor[SALVO.name]).disabled_reason == "Costs 2 compute, you have 1"
    pos = build(plain(hand=[SALVO.name], scrap=4), plain(floor=["Sentinel Crane"]))
    s = pos.state
    result = do(s, "play", pos[SALVO.name], targets=(pos["Sentinel Crane"],))
    assert (s.seats["p1"].scrap, s.seats["p1"].compute, s.objects[pos["Sentinel Crane"]].damage) == (1, 4, 3)
    assert [e["kind"] for e in result.events][:2] == ["play", "pay_scrap"]


def test_row_33_scry_keeps_what_its_player_chooses_in_order_and_scraps_the_rest(cards):
    pos = build(plain(hand=[SWEEP.name, SWEEP.name], library=["Apex Hulk", "Sparkbot", "Forge Stoke", "Embankment"]),
                plain())
    s = pos.state
    do(s, "play", pos[SWEEP.name])
    assert core.pending(s) == core.Pending("p1", "choice") and core.legal_actions(s, "p2") == []
    acts = core.legal_actions(s, "p1")
    assert len(acts) == 16 and acts[0].label == "Keep Apex Hulk, then Sparkbot, then Forge Stoke on top"
    assert acts[-1].label == "Scrap Apex Hulk, Sparkbot and Forge Stoke"
    result = choose(s, "Keep Forge Stoke, then Apex Hulk on top; scrap Sparkbot")
    assert [s.objects[o].card for o in s.seats["p1"].library] == ["Forge Stoke", "Apex Hulk", "Embankment"]
    assert [s.objects[o].card for o in s.seats["p1"].scrap_heap] == ["Sparkbot", SWEEP.name]
    assert [e for e in result.events if e["kind"] == "effect"][0]["scrapped"] == ["Sparkbot"]
    dup = build(plain(hand=[SWEEP.name], library=["Sparkbot", "Sparkbot", "Apex Hulk"]), plain())
    do(dup.state, "play", dup[SWEEP.name])
    assert len(core.legal_actions(dup.state, "p1")) == 9  # orders that read the same by name are one option
    short = build(plain(hand=[SWEEP.name], library=["Sparkbot"]), plain())
    do(short.state, "play", short[SWEEP.name])
    assert labels(short.state) == ["Keep Sparkbot on top", "Scrap Sparkbot"]
    empty = build(plain(hand=[SWEEP.name], library=[]), plain())
    result = do(empty.state, "play", empty[SWEEP.name])
    assert core.pending(empty.state).kind == "main" and effects(result) == []


def test_row_34_an_exhausted_part_triggers_and_an_exhausted_add_on_keeps_its_static(cards):
    """Restated by CLK-6's row 51: at the base the exhausted Frame gave no +2 and no +4 (power 3)."""
    pos = build(plain(hand=["Forge Stoke"], floor=[{"card": "Bulwark Frame", "damage": 4, "parts": [
        {"card": LAYER.name, "exhausted": True}, {"card": FRAME.name, "exhausted": True}]},
        {"card": "Workshop Prototype", "damage": 2, "parts": [FRAME.name]}]), plain())
    s = pos.state
    assert core.effective_power(s, pos["Bulwark Frame"]) == 3 + 2  # exhausted Frame: its +2, as when ready
    assert core.effective_integrity(s, pos["Bulwark Frame"]) == 6 + 1 + 4
    assert core.effective_power(s, pos["Workshop Prototype"]) == 2  # ready Frame, 2 damage: the condition fails
    s.objects[pos["Workshop Prototype"]].damage = 4
    assert core.effective_power(s, pos["Workshop Prototype"]) == 4
    result = do(s, "play", pos["Forge Stoke"])
    assert (LAYER.name, "draw") in effects(result)  # the exhausted Layer still triggers


def test_row_35_a_verb_this_unit_adds_writes_its_effect_only_when_it_changes_the_state(cards):
    pos = build(plain(hand=[PATCHER.name, REROUTE.name, "Forge Stoke"], floor=["Workshop Prototype", ENGINE.name],
                      compute=10), plain())
    s = pos.state
    result = do(s, "play", pos[PATCHER.name], targets=(pos["Workshop Prototype"],))  # nothing to remove
    assert effects(result) == []
    result = do(s, "play", pos[REROUTE.name], targets=(pos["Workshop Prototype"], s.seats["p2"].core))
    assert effects(result) == [] and s.seats["p2"].integrity == 25  # no weapon attached: no damage
    pos2 = build(plain(hand=[PATCHER.name], floor=[{"card": "Workshop Prototype", "damage": 2}]), plain())
    result = do(pos2.state, "play", pos2[PATCHER.name], targets=(pos2["Workshop Prototype"],))
    assert [(e["do"], e["removed"]) for e in result.events if e["kind"] == "effect"] == [("remove_damage", 2)]
    assert pos2.state.objects[pos2["Workshop Prototype"]].damage == 0
