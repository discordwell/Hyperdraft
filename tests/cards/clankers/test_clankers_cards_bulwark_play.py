"""The BULWARK transients and structures, and the neutral structures of the BULWARK file, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, find, labels, seat, zone

BULWARK = "src.cards.clankers.CLAN.data.bulwark"


def to_main(state: core.State, turn: int) -> None:
    """On to the first main decision of `turn`: past its Boot, its refill and its deathclock step."""
    while not (state.turn == turn and core.pending(state).kind == "main"):
        end_phases(state)


# ── Transients ───────────────────────────────────────────────────────────────


@card_test(BULWARK, "Burnout Protocol", text_sha="4f246a77205691416d0da549a091d7bb1442a7b4c031e9fa714907b7cfa570e1")
@covers("Play this only if the deathclock has started.",
        "The next deathclock tick deals its damage to your opponent's Core once more.")
def test_burnout_protocol_doubles_the_next_tick_on_the_opponent_only_once_the_deathclock_runs():
    early = build(seat(hand=["Burnout Protocol"], compute=10), seat())
    assert find(early.state, "play", early["Burnout Protocol"]).disabled_reason == "Only if the deathclock has started"
    pos = build(seat(hand=["Burnout Protocol"]), seat(), deathclock=1)
    s = pos.state
    do(s, "play", pos["Burnout Protocol"])
    with play(Probe(s)):
        to_main(s, 4)  # p2's turn: the tick deals 4 to each Core, and 4 once more to p2's
    assert (s.seats["p1"].integrity, s.seats["p2"].integrity) == (25 - 4, 25 - 8)
    to_main(s, 5)  # the next tick, 8, is single again
    assert (s.seats["p1"].integrity, s.seats["p2"].integrity) == (25 - 12, 25 - 16)


@card_test(BULWARK, "Repair Subroutine", text_sha="bb751c33d8da831fde3522191893f0ef90615029cdeaebef6f6dfef95895fd39")
@covers("Ready up to 2 exhausted add-ons of yours.")
def test_repair_subroutine_readies_2_and_asks_which_2_of_3():
    two = build(seat(hand=["Repair Subroutine"], floor=[
        {"card": "Vault Chassis", "parts": [{"card": "Bunker Cradle", "exhausted": True}]},
        {"card": "Reactive Shielding", "exhausted": True}]), seat())
    with play(Probe(two.state)):
        do(two.state, "play", two["Repair Subroutine"])
    assert not two.state.objects[two["Bunker Cradle"]].exhausted
    assert not two.state.objects[two["Reactive Shielding"]].exhausted
    pos = build(seat(hand=["Repair Subroutine"], floor=[
        {"card": "Vault Chassis", "parts": [{"card": "Bunker Cradle", "exhausted": True},
                                            {"card": "Riot Plating", "exhausted": True}]},
        {"card": "Reactive Shielding", "exhausted": True}]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Repair Subroutine"])
        assert labels(s) == ["Ready Bunker Cradle on Vault Chassis and Riot Plating on Vault Chassis",
                             "Ready Bunker Cradle on Vault Chassis and Reactive Shielding (solo)",
                             "Ready Riot Plating on Vault Chassis and Reactive Shielding (solo)"]
        choose(s, "Ready Bunker Cradle on Vault Chassis and Reactive Shielding (solo)")
    assert [s.objects[pos[n]].exhausted for n in ("Bunker Cradle", "Riot Plating", "Reactive Shielding")] == [
        False, True, False]


@card_test(BULWARK, "Containment Recall", text_sha="ac78a494a90e5ede33692e9951df5a415fd7d4cf7273db78f2181a09947cfd48")
@covers("Put a target add-on card from your scrap heap onto your floor, exhausted.")
def test_containment_recall_puts_an_add_on_from_the_scrap_heap_onto_the_floor_solo_and_exhausted():
    pos = build(seat(hand=["Containment Recall"], scrap_heap=["Bunker Cradle", "Apex Hulk", "Riot Plating"]), seat())
    s = pos.state
    plays = [a.targets for a in core.legal_actions(s, "p1") if a.kind == "play"]
    assert plays == [(pos["Bunker Cradle"],), (pos["Riot Plating"],)]
    with play(Probe(s)):
        do(s, "play", pos["Containment Recall"], targets=(pos["Bunker Cradle"],))
    cradle = s.objects[pos["Bunker Cradle"]]
    assert (cradle.zone, cradle.host, cradle.exhausted) == (core.FLOOR, None, True)
    none = build(seat(hand=["Containment Recall"], scrap_heap=["Apex Hulk"]), seat())
    assert find(none.state, "play", none["Containment Recall"]).disabled_reason == "No add-on card in your scrap heap"


# ── Structures ───────────────────────────────────────────────────────────────


@card_test(BULWARK, "Containment Baffle", text_sha="adaa8414f0c5e5a174a36ae0cd59be1f2cdf969f01130e41123eaeaad3739197")
@covers("Your opponent pays 1 compute for each chassis with 4 or more power they attack with.")
def test_containment_baffle_taxes_an_attacker_with_4_or_more_power_and_stops_one_it_cannot_pay():
    pos = build(seat(floor=["Heavy Assembly", "Workshop Prototype"], compute=1),
                seat(floor=["Containment Baffle"]), turn=5, phase=core.ATTACK)
    s = pos.state
    assert find(s, "declare_attacker", pos["Heavy Assembly"]).label == "Attack with Heavy Assembly, paying 1 compute"
    with play(Probe(s)):
        do(s, "declare_attacker", pos["Heavy Assembly"])
    assert s.seats["p1"].compute == 0
    assert find(s, "declare_attacker", pos["Workshop Prototype"]).disabled_reason is None  # 2 power: no tax
    poor = build(seat(floor=["Heavy Assembly"], compute=0), seat(floor=["Containment Baffle"]), turn=5,
                 phase=core.ATTACK)
    assert find(poor.state, "declare_attacker", poor["Heavy Assembly"]).disabled_reason == (
        "Costs 1 compute to attack (Containment Baffle), you have 0")


@card_test(BULWARK, "Workshop Sprinkler", text_sha="324466e035310eded60a653b0665c58e8d7d198eab543b0e9520c7b04d99a96a")
@covers("At the end of your turn, ready an exhausted add-on of yours.")
def test_workshop_sprinkler_readies_an_add_on_at_the_end_of_the_turn():
    pos = build(seat(floor=["Workshop Sprinkler", {"card": "Bunker Cradle", "exhausted": True}]), seat())
    s = pos.state
    do(s, "end_phase")  # no ready unit: Combat is skipped
    with play(Probe(s)):
        do(s, "end_phase")
    assert not s.objects[pos["Bunker Cradle"]].exhausted and s.active == "p2"


@card_test(BULWARK, "Shared Bus", text_sha="78e8f5295d7488e46639738e43bc34d2123a18222ec627fdb9ce9819f2e853c3")
@covers("The first part you play each turn costs 1 less (min 0).")
def test_shared_bus_takes_1_off_the_first_part_each_turn_weapon_or_add_on():
    pos = build(seat(hand=["Riveter Mk-I", "Vault Bracer", "Standard Issue Blaster", "Workshop Prototype"],
                     floor=["Shared Bus"], compute=10), seat())
    s = pos.state
    prices = [core.price(s, "p1", pos[n]) for n in ("Riveter Mk-I", "Vault Bracer", "Standard Issue Blaster",
                                                    "Workshop Prototype")]
    assert prices == [1, 1, 0, 2]
    solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Vault Bracer (1) solo")
    with play(Probe(s)):
        result = core.apply(s, solo)
    assert result.ok and [e for e in result.events if e["kind"] == "play"][0]["discounts"] == ["Shared Bus"]
    assert s.seats["p1"].compute == 9 and core.price(s, "p1", pos["Riveter Mk-I"]) == 2


@card_test(BULWARK, "Public Telemetry", text_sha="5cb0d1711cbc7c6cc24ebb4a7f8022646c9ed277f69ae30aadadec17b3febf8d")
@covers("At the end of your turn, if you played no transients this turn, gain 1 compute at your next Boot.")
def test_public_telemetry_gives_1_compute_at_the_next_boot_above_the_cap():
    pos = build(seat(floor=["Public Telemetry"]), seat(), turn=13)
    s = pos.state
    with play(Probe(s)):
        to_main(s, 15)
    assert s.seats["p1"].compute == core.COMPUTE_CAP + 1
    played = build(seat(hand=["Forge Stoke"], floor=["Public Telemetry"]), seat(), turn=13)
    do(played.state, "play", played["Forge Stoke"])
    to_main(played.state, 15)
    assert played.state.seats["p1"].compute == core.COMPUTE_CAP


@card_test(BULWARK, "Auxiliary Bench", text_sha="c17dec1df0566ffb3f5a1672e8694cf89603934250b530e1e028f281a550435f")
@covers("Reassemble, pay 1 scrap: attach a solo part of yours to a chassis of yours with room for it.")
def test_auxiliary_bench_attaches_a_solo_part_for_1_scrap_and_refuses_with_no_pair():
    pos = build(seat(floor=["Auxiliary Bench", "Vault Chassis", "Embankment", "Riveter Mk-I"], scrap=2), seat(),
                phase=core.REASSEMBLE)
    s = pos.state
    with play(Probe(s)):
        do(s, "activate", pos["Auxiliary Bench"])  # one pair: the Embankment has no weapon slot
    assert s.objects[pos["Riveter Mk-I"]].host == pos["Vault Chassis"] and s.seats["p1"].scrap == 1
    none = build(seat(floor=["Auxiliary Bench", "Embankment", "Riveter Mk-I"], scrap=2), seat(), phase=core.REASSEMBLE)
    act = find(none.state, "activate", none["Auxiliary Bench"])
    assert act.disabled_reason == "No solo part of yours has a chassis of yours with room"
    assert core.apply(none.state, act) == core.Result(False, act.disabled_reason)
    assert none.state.seats["p1"].scrap == 2 and zone(none.state, none["Riveter Mk-I"]) == core.FLOOR
