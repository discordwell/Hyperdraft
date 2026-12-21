"""The 19 CLAN cards with no ability: each one's numbers, in play on the core. Their rules text is
empty, so each test covers no sentence; each is still registered for the wiki's census."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, play
from tests.cards.clankers.core_setup import Probe, build, do, seat, zone

COMMON = "src.cards.clankers.CLAN.data.common"
EMPTY = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"  # sha256 of ""


def chassis_in_play(name: str) -> tuple[int, int]:
    """Play the chassis from hand; return its effective power and integrity on the floor."""
    pos = build(seat(hand=[name], compute=10), seat())
    s, oid = pos.state, pos[name]
    with play(Probe(s)):
        do(s, "play", oid)
    assert zone(s, oid) == core.FLOOR
    return core.effective_power(s, oid), core.effective_integrity(s, oid)


def part_on_heavy_assembly(name: str) -> tuple[int, int]:
    """Play the part onto a Heavy Assembly (5/6); return the host's effective power and integrity."""
    pos = build(seat(hand=[name], floor=["Heavy Assembly"], compute=10), seat())
    s, oid, host = pos.state, pos[name], pos["Heavy Assembly"]
    with play(Probe(s)):
        do(s, "play", oid, placement=host)
    assert s.objects[oid].host == host
    return core.effective_power(s, host), core.effective_integrity(s, host)


@card_test(COMMON, "Heavy Assembly", text_sha=EMPTY)
def test_heavy_assembly_is_a_5_6():
    assert chassis_in_play("Heavy Assembly") == (5, 6)


@card_test(COMMON, "Carbon-Steel Drudge", text_sha=EMPTY)
def test_carbon_steel_drudge_is_a_2_6():
    assert chassis_in_play("Carbon-Steel Drudge") == (2, 6)


@card_test(COMMON, "Apex Hulk", text_sha=EMPTY)
def test_apex_hulk_is_a_7_7():
    assert chassis_in_play("Apex Hulk") == (7, 7)


@card_test(COMMON, "Bulwark Frame", text_sha=EMPTY)
def test_bulwark_frame_is_a_3_6():
    assert chassis_in_play("Bulwark Frame") == (3, 6)


@card_test(COMMON, "Endurance Frame", text_sha=EMPTY)
def test_endurance_frame_is_a_4_7():
    assert chassis_in_play("Endurance Frame") == (4, 7)


@card_test(COMMON, "Sparkbot", text_sha=EMPTY)
def test_sparkbot_is_a_2_1():
    assert chassis_in_play("Sparkbot") == (2, 1)


@card_test(COMMON, "Vault Chassis", text_sha=EMPTY)
def test_vault_chassis_is_a_2_7():
    assert chassis_in_play("Vault Chassis") == (2, 7)


@card_test(COMMON, "Sentinel Crane", text_sha=EMPTY)
def test_sentinel_crane_is_a_3_8():
    assert chassis_in_play("Sentinel Crane") == (3, 8)


@card_test(COMMON, "Embankment", text_sha=EMPTY)
def test_embankment_is_a_1_5_with_no_weapon_slot():
    assert chassis_in_play("Embankment") == (1, 5)
    pos = build(seat(hand=["Riveter Mk-I"], floor=["Embankment"], compute=10), seat())
    play_on = [a for a in core.legal_actions(pos.state, "p1") if a.placement == pos["Embankment"]]
    assert [a.label for a in play_on] == ["Play Riveter Mk-I (2) on Embankment: lands solo, no room"]


@card_test(COMMON, "Workshop Prototype", text_sha=EMPTY)
def test_workshop_prototype_is_a_2_3():
    assert chassis_in_play("Workshop Prototype") == (2, 3)


@card_test(COMMON, "Buzzsaw Arm", text_sha=EMPTY)
def test_buzzsaw_arm_gives_2_power():
    assert part_on_heavy_assembly("Buzzsaw Arm") == (7, 6)


@card_test(COMMON, "BUZZSAW MK-III", text_sha=EMPTY)
def test_buzzsaw_mk_iii_gives_4_power():
    assert part_on_heavy_assembly("BUZZSAW MK-III") == (9, 6)


@card_test(COMMON, "Bolt-Driver Mk-II", text_sha=EMPTY)
def test_bolt_driver_mk_ii_gives_3_power():
    assert part_on_heavy_assembly("Bolt-Driver Mk-II") == (8, 6)


@card_test(COMMON, "Standard Issue Blaster", text_sha=EMPTY)
def test_standard_issue_blaster_gives_1_power():
    assert part_on_heavy_assembly("Standard Issue Blaster") == (6, 6)


@card_test(COMMON, "Riveter Mk-I", text_sha=EMPTY)
def test_riveter_mk_i_gives_2_power():
    assert part_on_heavy_assembly("Riveter Mk-I") == (7, 6)


@card_test(COMMON, "Spare Coilgun", text_sha=EMPTY)
def test_spare_coilgun_gives_3_power():
    assert part_on_heavy_assembly("Spare Coilgun") == (8, 6)


@card_test(COMMON, "Reinforced Plating", text_sha=EMPTY)
def test_reinforced_plating_gives_2_integrity():
    assert part_on_heavy_assembly("Reinforced Plating") == (5, 8)


@card_test(COMMON, "Bulwark Brace", text_sha=EMPTY)
def test_bulwark_brace_gives_4_integrity():
    assert part_on_heavy_assembly("Bulwark Brace") == (5, 10)


@card_test(COMMON, "Vault Bracer", text_sha=EMPTY)
def test_vault_bracer_gives_3_integrity():
    assert part_on_heavy_assembly("Vault Bracer") == (5, 9)
