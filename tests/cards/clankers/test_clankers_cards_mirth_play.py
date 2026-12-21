"""The MIRTH transients and structures, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, do, end_phases, find, seat, zone

MIRTH = "src.cards.clankers.CLAN.data.mirth"


def powers(state: core.State, ids) -> list[int]:
    return [core.effective_power(state, o) for o in ids]


def stats(state: core.State, oid: str) -> tuple[int, int]:
    return core.effective_power(state, oid), core.effective_integrity(state, oid)


# ── Transients ───────────────────────────────────────────────────────────────


@card_test(MIRTH, "Joybomb", text_sha="afc1c67f4370780080384a9507b85a424a658b647aeca80685b5841a62513b02")
@covers("Your chassis get +1 power until end of turn.")
def test_joybomb_gives_each_chassis_on_the_floor_1_power_until_end_of_turn():
    pos = build(seat(hand=["Joybomb", "Skitterswarm"], floor=["Sparkbot", "Linked Crawler", "Joybuzzer"]),
                seat(floor=["Workshop Prototype"]))
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Joybomb"])
    ids = [pos["Sparkbot"], pos["Linked Crawler"], pos["Joybuzzer"], pos["Workshop Prototype"]]
    assert powers(s, ids) == [3, 2, 2, 2]  # not a solo part, not the other seat's
    do(s, "play", pos["Skitterswarm"])
    assert core.effective_power(s, pos["Skitterswarm"]) == 1  # it entered later
    while s.turn == 3:
        end_phases(s)
    assert powers(s, ids[:2]) == [2, 1]


@card_test(MIRTH, "Recall to Workshop", text_sha="1b4968f0e2a961507d5f53a83edfd03ebb1c0e977539d2b233aff856eb779221")
@covers("Return a target chassis of yours to your hand.")
def test_recall_to_workshop_returns_a_chassis_fresh_and_leaves_its_parts_solo():
    pos = build(seat("MIRTHBOT-1", hand=["Recall to Workshop"], floor=[
        {"card": "Joyful Walker", "damage": 1, "parts": ["Joybuzzer", {"card": "Wired Toolkit", "exhausted": True}]}],
        library=["Sparkbot", "Sparkbot"], compute=10), seat())
    s, walker = pos.state, pos["Joyful Walker"]
    with play(Probe(s)):
        result = do(s, "play", pos["Recall to Workshop"], targets=(walker,))
    assert "destroyed" not in [e["kind"] for e in result.events]
    assert zone(s, walker) == core.HAND and s.objects[walker].damage == 0
    parts = [s.objects[pos["Joybuzzer"]], s.objects[pos["Wired Toolkit"]]]
    assert [(p.zone, p.host, p.exhausted) for p in parts] == [(core.FLOOR, None, False), (core.FLOOR, None, True)]
    assert stats(s, pos["Joybuzzer"]) == (2, 1)  # solo and Self-Mobile
    do(s, "play", walker)  # back, and the parts attach again: the Toolkit draws, MIRTHBOT-1 gains
    do(s, "attach", pos["Wired Toolkit"], placement=walker)
    assert len(s.seats["p1"].hand) == 1 and s.seats["p1"].scrap == 1


@card_test(MIRTH, "Recall to Workshop", text_sha="1b4968f0e2a961507d5f53a83edfd03ebb1c0e977539d2b233aff856eb779221")
@covers("Return a target chassis of yours to your hand.")
def test_recall_to_workshop_is_offered_per_chassis_of_yours_and_disabled_with_none():
    pos = build(seat(hand=["Recall to Workshop"], floor=["Sparkbot", "Joybuzzer", "Linked Crawler"]),
                seat(floor=["Workshop Prototype"]))
    s = pos.state
    targets = [a.targets for a in core.legal_actions(s, "p1") if a.kind == "play"]
    assert targets == [(pos["Sparkbot"],), (pos["Linked Crawler"],)]
    with play(Probe(s)):
        do(s, "play", pos["Recall to Workshop"], targets=(pos["Sparkbot"],))
    assert zone(s, pos["Sparkbot"]) == core.HAND
    empty = build(seat(hand=["Recall to Workshop"], floor=["Joybuzzer"]), seat(floor=["Sparkbot"]))
    assert find(empty.state, "play", empty["Recall to Workshop"]).disabled_reason == "No chassis of yours on the floor"


@card_test(MIRTH, "Swarm Surge", text_sha="1e0eebd8656605a528fd71ffd0dfc2a7d50e1ad96c0b2be8b85e25cf6105c070")
@covers("Your chassis with Synchronize get +1/+1 until end of turn.")
def test_swarm_surge_gives_each_synchronize_chassis_1_1_even_at_4():
    pos = build(seat(hand=["Swarm Surge"], floor=["Linked Crawler", "Joyful Walker", "Crowd Marcher", "Magenta Buzzer",
                                                  "Sparkbot"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Swarm Surge"])
    names = ("Linked Crawler", "Joyful Walker", "Crowd Marcher", "Magenta Buzzer", "Sparkbot")
    assert [stats(s, pos[n]) for n in names] == [(2, 3), (3, 3), (4, 4), (4, 2), (2, 1)]
    while s.turn == 3:
        end_phases(s)
    assert stats(s, pos["Linked Crawler"]) == (1, 2)


# ── Structures ───────────────────────────────────────────────────────────────


@card_test(MIRTH, "Iron Cluster", text_sha="4dfb71706e29843308a494a1d4f08442208e381b934f91e43c2ec1c5963380ad")
@covers("While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 integrity.")
def test_iron_cluster_gives_synchronize_chassis_1_integrity_in_the_window_only():
    pos = build(seat(hand=["Iron Cluster", "Magenta Buzzer"], floor=["Linked Crawler", "Joyful Walker", "Sparkbot"],
                     compute=10), seat(), turn=5)
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Iron Cluster"])
    names = ("Linked Crawler", "Joyful Walker", "Sparkbot")
    assert [stats(s, pos[n]) for n in names] == [(2, 3), (3, 3), (2, 1)]
    do(s, "play", pos["Magenta Buzzer"])
    assert [stats(s, pos[n]) for n in names] == [(2, 3), (3, 3), (2, 1)]  # three: still on
    assert stats(s, pos["Magenta Buzzer"]) == (4, 2)


@card_test(MIRTH, "Iron Cluster", text_sha="4dfb71706e29843308a494a1d4f08442208e381b934f91e43c2ec1c5963380ad")
@covers("While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 integrity.")
def test_iron_cluster_switching_off_at_4_destroys_a_chassis_it_kept_alive():
    pos = build(seat(hand=["Crowd Marcher"], floor=[{"card": "Linked Crawler", "damage": 2}, "Joyful Walker",
                                                    "Magenta Buzzer", "Iron Cluster"]), seat())
    s = pos.state
    assert stats(s, pos["Linked Crawler"]) == (2, 3)  # 2 damage on 2 + 1
    with play(Probe(s)):
        result = do(s, "play", pos["Crowd Marcher"])  # the fourth: the Cluster's +1 is gone
    assert [e["obj"] for e in result.events if e["kind"] == "destroyed"] == [pos["Linked Crawler"]]
    assert zone(s, pos["Linked Crawler"]) == core.SCRAP_HEAP
    assert stats(s, pos["Joyful Walker"]) == (3, 3)  # three again: on


@card_test(MIRTH, "Mass-Production Line", text_sha="d689738bdf12c07a49f2a3e6a06d6b2050dff13ee5ae1dd68867fa6e9973ad8b")
@covers("Whenever a chassis with printed cost 2 or less enters your floor, it gets +1 power until end of turn.")
def test_mass_production_line_gives_a_cheap_chassis_1_power_as_it_enters():
    pos = build(seat(hand=["Sparkbot", "Affection-Bot", "Conga Constructor"], floor=["Mass-Production Line"],
                     compute=10), seat(), turn=5)
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Sparkbot"])
        do(s, "play", pos["Affection-Bot"])
        do(s, "play", pos["Conga Constructor"])  # printed 3: nothing
    assert powers(s, [pos["Sparkbot"], pos["Affection-Bot"], pos["Conga Constructor"]]) == [3, 3, 2]
    while s.turn == 5:
        end_phases(s)
    assert powers(s, [pos["Sparkbot"], pos["Affection-Bot"]]) == [2, 2]


@card_test(MIRTH, "Swarm Beacon", text_sha="4335054a21b8cccb9e126dacdbe1ce312e9454e4ecdd0ba954a0770765308b19")
@covers("While you control 3 or more chassis, your chassis have +1 power.")
def test_swarm_beacon_gives_chassis_1_power_from_the_third_chassis_and_not_solo_parts():
    pos = build(seat(hand=["Affection-Bot"], floor=["Sparkbot", "Skitterswarm", "Joybuzzer", "Swarm Beacon"]), seat())
    s = pos.state
    assert powers(s, [pos["Sparkbot"], pos["Skitterswarm"]]) == [2, 1]
    with play(Probe(s)):
        do(s, "play", pos["Affection-Bot"])
    assert powers(s, [pos["Sparkbot"], pos["Skitterswarm"], pos["Affection-Bot"], pos["Joybuzzer"]]) == [3, 2, 3, 2]
