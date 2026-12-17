"""The BULWARK chassis with an ability, played on the core."""
from __future__ import annotations

import pytest

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, find, labels, seat, zone

BULWARK = "src.cards.clankers.CLAN.data.bulwark"
# A test-only weapon whose "attacks and isn't blocked" trigger asks a choice: with it on a lower object id, the game
# waits between the combat damage and the triggers after it, so a play window can hold the trigger alone.
PROMPT = core.Card("Test Prompt", core.WEAPON, "test", cost=1, slot_cost=1, effects=(
    core.Effect(core.HOST_UNBLOCKED, core.MAY_SCRAP_TOP, condition=core.Condition(kind=core.TRANSIENT),
                then=core.DRAW, then_n=1),))


@pytest.fixture
def prompt(monkeypatch):
    monkeypatch.setitem(core.catalog(), PROMPT.name, PROMPT)


def stats(state: core.State, oid: str) -> tuple[int, int]:
    return core.effective_power(state, oid), core.effective_integrity(state, oid)


def effects(result: core.Result) -> list[tuple[str, str]]:
    return [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]


def to_end_of_turn(state: core.State) -> core.Result:
    """From the active seat's Assemble with a ready chassis: no attack, then the end of the turn."""
    do(state, "end_phase")
    do(state, "confirm_attack")
    return do(state, "end_phase")


@card_test(BULWARK, "Bastion Frame", text_sha="74788882182480016f333a19404a22d958722448175dd007e37064a4579b169b")
@covers("Pay 1 scrap: ready an exhausted add-on attached to this.")
def test_bastion_frame_readies_an_add_on_attached_to_it_for_1_scrap():
    pos = build(seat(floor=[{"card": "Bastion Frame", "parts": [{"card": "Reactive Shielding", "exhausted": True},
                                                                {"card": "Bunker Cradle", "exhausted": True}]},
                            {"card": "Vault Bracer", "exhausted": True}], scrap=2), seat())
    s, frame = pos.state, pos["Bastion Frame"]
    with play(Probe(s)):
        do(s, "activate", frame)
        assert labels(s) == ["Ready Reactive Shielding on Bastion Frame", "Ready Bunker Cradle on Bastion Frame"]
        choose(s, "Ready Bunker Cradle on Bastion Frame")
    assert not s.objects[pos["Bunker Cradle"]].exhausted and s.seats["p1"].scrap == 1
    assert s.objects[pos["Vault Bracer"]].exhausted  # not attached to the Frame
    do(s, "activate", frame)  # one left: no question
    assert not s.objects[pos["Reactive Shielding"]].exhausted and s.seats["p1"].scrap == 0
    ready = build(seat(floor=[{"card": "Bastion Frame", "parts": ["Reactive Shielding"]},
                              {"card": "Vault Bracer", "exhausted": True}], scrap=1), seat())
    act = find(ready.state, "activate", ready["Bastion Frame"])
    assert act.disabled_reason == "No exhausted add-on attached to this"  # so its scrap is never spent for nothing


@card_test(BULWARK, "Containment Sergeant", text_sha="48f79c0d8b8e791232654f42b34a7b22acbda44e981c13cda403cebb41d8b001")
@covers("At the end of your turn, if you control 2 or more exhausted add-ons, your Core gains 1 integrity "
        "(up to its printed integrity).")
def test_containment_sergeant_heals_the_core_1_with_2_exhausted_add_ons_up_to_its_printed_integrity():
    pos = build(seat("BULWARK-9", floor=["Containment Sergeant", {"card": "Vault Bracer", "exhausted": True},
                                         {"card": "Vault Chassis", "parts": [{"card": "Vault Bracer",
                                                                              "exhausted": True}]}],
                     integrity=26), seat())
    s = pos.state
    do(s, "end_phase")
    do(s, "confirm_attack")
    with play(Probe(s)):
        result = do(s, "end_phase")
    assert s.seats["p1"].integrity == 27 and effects(result) == [("Containment Sergeant", "core_integrity")]
    one = build(seat(floor=["Containment Sergeant", {"card": "Vault Bracer", "exhausted": True}], integrity=20),
                seat())
    with play(Probe(one.state)):
        result = to_end_of_turn(one.state)
    assert one.state.seats["p1"].integrity == 20 and effects(result) == []
    capped = build(seat(floor=["Containment Sergeant"] + [{"card": "Vault Bracer", "exhausted": True}] * 2),
                   seat())  # FORGE-Δ starts at its printed 25
    with play(Probe(capped.state)):
        result = to_end_of_turn(capped.state)
    assert capped.state.seats["p1"].integrity == 25 and effects(result) == []


@card_test(BULWARK, "Ready-Up Engineer", text_sha="81ab54a6d46685d77830b0b5228a11bc3cb7753d0ade28f1c457e391fa960e7d")
@covers("At the start of your Boot, ready an exhausted add-on of yours.")
def test_ready_up_engineer_readies_an_add_on_a_lock_kept_exhausted():
    pos = build(seat("ETHOS-7", floor=[{"card": "Heavy Assembly", "parts": ["Containment Lance"]}]),
                seat(floor=[{"card": "Ready-Up Engineer", "parts": [{"card": "Reactive Shielding", "exhausted": True}]},
                            {"card": "Bunker Cradle", "exhausted": True}]), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    do(s, "confirm_blocks")  # the Lance locks p2's add-ons at its next Boot
    with play(Probe(s)):
        do(s, "end_phase")
        assert labels(s) == ["Ready Reactive Shielding on Ready-Up Engineer", "Ready Bunker Cradle (solo)"]
        choose(s, "Ready Bunker Cradle (solo)")
    assert not s.objects[pos["Bunker Cradle"]].exhausted and s.objects[pos["Reactive Shielding"]].exhausted


@card_test(BULWARK, "Counterweight Walker", text_sha="d48714afe54275a00542fd18896fc30a0669738fda3e5833967c91020d5afdf4")
@covers("Whenever another chassis of yours is destroyed, put two +1 integrity counters on this.")
def test_counterweight_walker_grows_2_for_each_other_chassis_of_yours_destroyed():
    pos = build(seat(floor=["Apex Hulk"]), seat(floor=["Counterweight Walker", "Workshop Prototype"]), turn=5,
                phase=core.ATTACK)
    s, walker = pos.state, pos["Counterweight Walker"]
    assert stats(s, walker) == (3, 6)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Apex Hulk"],))
    with play(Probe(s)):
        do(s, "confirm_blocks")
    assert zone(s, pos["Workshop Prototype"]) == core.SCRAP_HEAP
    assert s.objects[walker].counters == {core.COUNTER_INTEGRITY: 2} and stats(s, walker) == (3, 8)
    theirs = build(seat(floor=["Counterweight Walker", "Recoil Mount"]), seat(floor=["Sparkbot"]))
    do(theirs.state, "activate", theirs["Recoil Mount"], targets=(theirs["Sparkbot"],))  # not a chassis of yours
    assert theirs.state.objects[theirs["Counterweight Walker"]].counters == {}


@card_test(BULWARK, "Mortar Lieutenant", text_sha="beeaab8c9bf041eb69556250bcac114091cfe8637a366479d59e327a2f2ffc25")
@covers("Whenever this attacks and isn't blocked, deal 1 damage to your opponent's Core.")
def test_mortar_lieutenant_deals_1_more_to_the_core_after_its_unblocked_hit(prompt):
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": [PROMPT.name]}, "Mortar Lieutenant"]),
                seat(integrity=20), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    do(s, "declare_attacker", pos["Mortar Lieutenant"])
    do(s, "confirm_attack")  # no blocker: 2 + 4 land; the Prompt (lower id) asks, the Lieutenant's trigger waits
    assert s.seats["p2"].integrity == 14 and core.pending(s) == core.Pending("p1", "choice")
    with play(Probe(s)):
        result = choose(s, "Keep your top card")
    assert s.seats["p2"].integrity == 13
    assert [(e["card"], e["amount"], e["cause"]) for e in result.events if e["kind"] == "damage"] == [
        ("Mortar Lieutenant", 1, "Mortar Lieutenant")]
    blocked = build(seat(floor=["Mortar Lieutenant"]), seat(floor=["Vault Chassis"], integrity=20), turn=5,
                    phase=core.ATTACK)
    do(blocked.state, "declare_attacker", blocked["Mortar Lieutenant"])
    do(blocked.state, "confirm_attack")
    do(blocked.state, "declare_blocker", blocked["Vault Chassis"], targets=(blocked["Mortar Lieutenant"],))
    do(blocked.state, "confirm_blocks")
    assert blocked.state.seats["p2"].integrity == 20


@card_test(BULWARK, "Foreman's Watch", text_sha="af15459cc4b4195831cea602200a2e8e2fd014cb8a48fe206925bee98e524a5a")
@covers("At the end of your turn, if you control 3 or more exhausted add-ons, draw a card.")
def test_foremans_watch_draws_with_3_exhausted_add_ons_and_not_with_2():
    def watch(n):
        pos = build(seat(floor=[{"card": "Foreman's Watch", "parts": [{"card": "Vault Bracer", "exhausted": True}] * n}]),
                    seat())
        s = pos.state
        do(s, "end_phase")
        do(s, "confirm_attack")
        with play(Probe(s)):
            do(s, "end_phase")
        return len(s.seats["p1"].hand)

    assert watch(3) == 1 and watch(2) == 0
