"""The MIRTH Cores, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, seat

MIRTH = "src.cards.clankers.CLAN.data.mirth"


def effects(result: core.Result) -> list[tuple[str, str]]:
    return [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]


@card_test(MIRTH, "MIRTHBOT-1", text_sha="d75a2dd64774f5d670e56b15987810c596d827014262e9d52f90f98502dfd548")
@covers("Whenever a part is attached to one of your chassis, gain 1 scrap.")
def test_mirthbot_1_gains_1_scrap_for_each_part_attached_to_one_of_its_chassis_without_asking():
    pos = build(seat("MIRTHBOT-1", hand=["Joybuzzer", "Joybuzzer", "Tinkerling"],
                     floor=["Joyful Walker", "Crowd Marcher", "Stinger Pack", "Scout Drone"], compute=10),
                seat("MIRTHBOT-1", floor=["Linked Crawler"]))
    s = pos.state
    with play(Probe(s)):
        result = do(s, "play", pos["Joybuzzer"], placement=pos["Joyful Walker"])  # played onto a chassis
    assert effects(result) == [("MIRTHBOT-1", "gain_scrap")] and s.seats["p1"].scrap == 1
    assert "choice" not in [e["kind"] for e in result.events] and core.pending(s).kind == "main"
    do(s, "attach", pos["Stinger Pack"], placement=pos["Crowd Marcher"])  # attached from solo
    assert s.seats["p1"].scrap == 2
    solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Joybuzzer (1) solo")
    assert core.apply(s, solo).ok and s.seats["p1"].scrap == 2  # played solo: nothing attached
    do(s, "play", pos["Tinkerling"])  # attached by an effect
    choose(s, "Attach Scout Drone to Tinkerling")
    assert s.objects[pos["Scout Drone"]].host == pos["Tinkerling"] and s.seats["p1"].scrap == 3
    assert s.seats["p2"].scrap == 0


@card_test(MIRTH, "MIRTHBOT-1", text_sha="d75a2dd64774f5d670e56b15987810c596d827014262e9d52f90f98502dfd548")
@covers("Whenever a part is attached to one of your chassis, gain 1 scrap.")
def test_mirthbot_1_stops_at_the_scrap_cap():
    pos = build(seat("MIRTHBOT-1", hand=["Wired Toolkit"], floor=["Joyful Walker"], scrap=10), seat())
    s = pos.state
    with play(Probe(s)):
        result = do(s, "play", pos["Wired Toolkit"], placement=pos["Joyful Walker"])
    assert [e["gained"] for e in result.events if e["kind"] == "scrap"] == [0] and s.seats["p1"].scrap == 10


@card_test(MIRTH, "Affection.exe", text_sha="e2df7f71605d42f6521305d4ba05ee7b9d3bdbb0187d036f4deeea1f07d901e0")
@covers("Whenever you play your first chassis each turn, put a +1 integrity counter on it.")
def test_affection_exe_puts_a_counter_on_the_first_chassis_played_each_turn():
    pos = build(seat("Affection.exe", hand=["Linked Crawler", "Joyful Walker", "Sparkbot"], compute=10),
                seat("Affection.exe"))
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Linked Crawler"])
    crawler = s.objects[pos["Linked Crawler"]]
    assert crawler.counters == {core.COUNTER_INTEGRITY: 1} and core.effective_integrity(s, crawler.id) == 3
    result = do(s, "play", pos["Joyful Walker"])  # the second chassis this turn: no counter
    assert effects(result) == [] and s.objects[pos["Joyful Walker"]].counters == {}
    while not (s.turn == 5 and core.pending(s).kind == "main"):
        end_phases(s)
    with play(Probe(s)):
        do(s, "play", pos["Sparkbot"])  # the next turn's first chassis gets one again
    assert core.effective_integrity(s, pos["Sparkbot"]) == 2 and crawler.counters == {core.COUNTER_INTEGRITY: 1}
