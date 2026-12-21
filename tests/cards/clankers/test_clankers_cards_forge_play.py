"""The FORGE transients and structures, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, do, end_phases, seat, zone

FORGE = "src.cards.clankers.CLAN.data.forge"


@card_test(FORGE, "Forge Stoke", text_sha="a08e580e1811e2873d12f0bb17bcd416547bbd31b03a19a2d0aa5fc0e60de040")
@covers("Gain 2 scrap.")
def test_forge_stoke_gains_2_scrap():
    pos = build(seat(hand=["Forge Stoke"], compute=1, scrap=3), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert s.seats["p1"].scrap == 5 and zone(s, pos["Forge Stoke"]) == core.SCRAP_HEAP


@card_test(FORGE, "Hammer-On", text_sha="81fb919029de22b3d7730c243fdf8fac7e074c0bd8d3a77f264d934b85e73f4a")
@covers("A target chassis of yours gets +3 power until end of turn.")
def test_hammer_on_gives_a_chassis_of_yours_3_power_until_end_of_turn():
    pos = build(seat(hand=["Hammer-On"], floor=["Workshop Prototype"]), seat(floor=["Sparkbot"]))
    s, proto = pos.state, pos["Workshop Prototype"]
    assert [a.targets for a in core.legal_actions(s, "p1") if a.kind == "play"] == [(proto,)]
    with play(Probe(s)):
        do(s, "play", pos["Hammer-On"], targets=(proto,))
    assert core.effective_power(s, proto) == 5
    while s.turn == 3:
        end_phases(s)  # end Assemble, no attack, end the turn
    assert core.effective_power(s, proto) == 2


@card_test(FORGE, "Iron Audit", text_sha="5a345614339ec8a04c612bca317db5b11cc7220992e09ed0656a3c70d28b0a15")
@covers("Put a target chassis card from your hand onto your floor, exhausted.")
def test_iron_audit_puts_a_chassis_from_hand_onto_the_floor_exhausted():
    pos = build(seat(hand=["Iron Audit", "Apex Hulk", "Bolt-Driver Mk-II", "Ironclad Foreman"], compute=3), seat())
    s, hulk = pos.state, pos["Apex Hulk"]
    assert [a.targets for a in core.legal_actions(s, "p1") if a.kind == "play" and a.source == pos["Iron Audit"]] \
        == [(hulk,), (pos["Ironclad Foreman"],)]
    with play(Probe(s)):
        do(s, "play", pos["Iron Audit"], targets=(hulk,))
    assert (zone(s, hulk), s.objects[hulk].exhausted, s.seats["p1"].compute) == (core.FLOOR, True, 0)


@card_test(FORGE, "Big Swing", text_sha="f32e2ad4169a95a61412589fbb41177e1fadece8fcf8bf5919ae47ca2668e941")
@covers("A target chassis of yours deals damage equal to its effective power to a target chassis or Core.")
def test_big_swing_deals_a_chassis_effective_power_to_a_chassis():
    pos = build(seat(hand=["Big Swing"], floor=[{"card": "Workshop Prototype", "parts": ["Riveter Mk-I"]}]),
                seat(floor=["Sentinel Crane"]))
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Big Swing"], targets=(pos["Workshop Prototype"], pos["Sentinel Crane"]))
    assert s.objects[pos["Sentinel Crane"]].damage == 4 and s.objects[pos["Workshop Prototype"]].damage == 0


@card_test(FORGE, "Big Swing", text_sha="f32e2ad4169a95a61412589fbb41177e1fadece8fcf8bf5919ae47ca2668e941")
@covers("A target chassis of yours deals damage equal to its effective power to a target chassis or Core.")
def test_big_swing_can_hit_the_opposing_core():
    pos = build(seat(hand=["Big Swing"], floor=["Apex Hulk"]), seat(integrity=7))
    s = pos.state
    with play(Probe(s)):
        result = do(s, "play", pos["Big Swing"], targets=(pos["Apex Hulk"], s.seats["p2"].core))
    assert core.outcome(s) == core.Outcome("p1", "Big Swing", 3)
    assert [e["kind"] for e in result.events][-1] == "game_over"


@card_test(FORGE, "Compounding Buttress",
           text_sha="32336ea52ace8c66c45b1903bf093a1ce692bac8c3749fac95b88ffbf0141842")
@covers("Your chassis with printed integrity 5 or more have +1 power.")
def test_compounding_buttress_gives_heavy_chassis_1_power():
    pos = build(seat(hand=["Compounding Buttress"], floor=["Heavy Assembly", "Workshop Prototype"]),
                seat(floor=["Apex Hulk"]))
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Compounding Buttress"])
    assert [core.effective_power(s, pos[n]) for n in ("Heavy Assembly", "Workshop Prototype", "Apex Hulk")] == \
        [6, 2, 7]  # yours, printed 5 or more only


@card_test(FORGE, "Reinforced Bay", text_sha="7bcb8d5b4c1c009d5aa30353b0716c17bd6845f2ed6e7a991825e2aa3d162c15")
@covers("Whenever a chassis enters your floor, prevent the next 1 damage that would be dealt to it.")
def test_reinforced_bay_shields_each_chassis_that_enters_from_its_next_1_damage():
    pos = build(seat(hand=["Bulwark Frame"], compute=10, floor=[
        "Reinforced Bay", {"card": "Heavy Assembly", "parts": ["Recoil Mount", "Recoil Mount"]}]), seat())
    s, frame = pos.state, pos["Bulwark Frame"]
    with play(Probe(s)):
        do(s, "play", frame)
    assert s.objects[frame].counters == {"shield": 1}
    assert s.objects[pos["Heavy Assembly"]].counters == {}  # it was on the floor before
    do(s, "activate", pos["Recoil Mount"], targets=(frame,))
    assert s.objects[frame].damage == 0 and s.objects[frame].counters == {}
    do(s, "activate", pos["Recoil Mount#2"], targets=(frame,))
    assert s.objects[frame].damage == 1


@card_test(FORGE, "Heavy Forge", text_sha="c4267ace7a7b872e94495cea94c19dfc13c51c444ec32c86a53449b871c798a0")
@covers("Your weapons cost 1 less (min 1).")
def test_heavy_forge_takes_1_off_your_weapons_down_to_1():
    pos = build(seat(hand=["Heavy Forge", "Modular Railgun", "Buzzsaw Arm", "Reinforced Plating"], compute=7),
                seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Heavy Forge"])
    prices = [core.price(s, "p1", pos[n]) for n in ("Modular Railgun", "Buzzsaw Arm", "Reinforced Plating")]
    assert prices == [3, 1, 2]
    do(s, "play", pos["Modular Railgun"], placement=None)
    assert s.seats["p1"].compute == 0
