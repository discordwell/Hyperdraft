"""The FORGE weapons and add-ons with an ability, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, do, find, seat, zone

FORGE = "src.cards.clankers.CLAN.data.forge"


def fight(attacker: dict, blocker: dict | None = None, *, p1_scrap: int = 0, p2_scrap: int = 0):
    """Turn 5, p1 attacks with `attacker`; p2 blocks with `blocker` (or not). The combat is the play window."""
    p2_floor = [blocker] if blocker else []
    pos = build(seat(floor=[attacker], scrap=p1_scrap), seat(floor=p2_floor, scrap=p2_scrap), turn=5,
                phase=core.ATTACK)
    s = pos.state
    a = pos[attacker["label"]]
    do(s, "declare_attacker", a)
    with play(Probe(s)):
        do(s, "confirm_attack")
        if blocker:
            do(s, "declare_blocker", pos[blocker["label"]], targets=(a,))
            do(s, "confirm_blocks")
    return pos


@card_test(FORGE, "Modular Railgun", text_sha="2bfa420f683a11e453df8dd205dbfcc3e54f5c0174c5f9d8c8a853189825ce32")
@covers("Modular.")
def test_modular_railgun_moves_to_another_chassis_in_reassemble():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Modular Railgun"]}, "Foundryman"], compute=3),
                seat(), phase=core.REASSEMBLE)
    s, gun = pos.state, pos["Modular Railgun"]
    with play(Probe(s)):
        do(s, "activate", gun, targets=(pos["Foundryman"],))
    assert s.objects[gun].host == pos["Foundryman"] and s.seats["p1"].compute == 2
    assert (core.effective_power(s, pos["Heavy Assembly"]), core.effective_power(s, pos["Foundryman"])) == (5, 9)


@card_test(FORGE, "Apex Coilgun", text_sha="2bfa420f683a11e453df8dd205dbfcc3e54f5c0174c5f9d8c8a853189825ce32")
@covers("Modular.")
def test_apex_coilgun_moves_to_another_chassis_and_counts_as_attached_there():
    pos = build(seat(floor=[{"card": "Apex Hulk", "parts": ["Apex Coilgun"]}, "Smelter Frame",
                            "Carbon-Steel Drudge"], compute=1), seat(), phase=core.REASSEMBLE)
    s, gun = pos.state, pos["Apex Coilgun"]
    assert [a.targets for a in core.legal_actions(s, "p1") if a.kind == "activate"] == [(pos["Smelter Frame"],)]
    with play(Probe(s)):
        do(s, "activate", gun, targets=(pos["Smelter Frame"],))
    assert s.objects[gun].host == pos["Smelter Frame"] and s.objects[pos["Smelter Frame"]].counters == {"integrity": 1}


@card_test(FORGE, "Forge-Cannon", text_sha="653138e3ea51bbd5ec2399ed05c0b863df66649e6d3f35be80da25be59b36015")
@covers("Its host has +1 integrity.")
def test_forge_cannon_gives_its_host_1_integrity():
    pos = build(seat(hand=["Forge-Cannon"], floor=["Heavy Assembly"], compute=5), seat())
    s, host = pos.state, pos["Heavy Assembly"]
    with play(Probe(s)):
        do(s, "play", pos["Forge-Cannon"], placement=host)
    assert (core.effective_power(s, host), core.effective_integrity(s, host)) == (10, 7)


@card_test(FORGE, "Heavy Spike", text_sha="33e3a12a319392a48dc7e088dd9d46ae902c92ef7cfb0c9fd59735dd5011d696")
@covers("Reclaim 2.")
def test_heavy_spike_reclaims_2_when_destroyed_solo():
    pos = fight({"card": "Apex Hulk", "label": "hulk"}, {"card": "Heavy Spike", "label": "spike"}, p2_scrap=1)
    assert zone(pos.state, pos["spike"]) == core.SCRAP_HEAP and pos.state.seats["p2"].scrap == 3


@card_test(FORGE, "Heavy Spike", text_sha="33e3a12a319392a48dc7e088dd9d46ae902c92ef7cfb0c9fd59735dd5011d696")
@covers("Reclaim 2.")
def test_heavy_spike_reclaims_2_in_its_hosts_cascade():
    pos = fight({"card": "Apex Hulk", "label": "hulk"},
                {"card": "Workshop Prototype", "label": "proto", "parts": ["Heavy Spike"]})
    assert zone(pos.state, pos["Heavy Spike"]) == core.SCRAP_HEAP and pos.state.seats["p2"].scrap == 2


@card_test(FORGE, "Anvil Drone", text_sha="273c7402ee77b147766361120ab294e38779c3c57eb9cdd298cf12d5fdfdb431")
@covers("Whenever its host attacks, its host deals +1 combat damage this combat.")
def test_anvil_drone_adds_1_combat_damage_to_the_core():
    pos = fight({"card": "Heavy Assembly", "label": "heavy", "parts": ["Anvil Drone"]})
    assert pos.state.seats["p2"].integrity == 25 - (5 + 3 + 1)
    assert core.effective_power(pos.state, pos["heavy"]) == 8  # the bonus ended with the combat


@card_test(FORGE, "Anvil Drone", text_sha="273c7402ee77b147766361120ab294e38779c3c57eb9cdd298cf12d5fdfdb431")
@covers("Whenever its host attacks, its host deals +1 combat damage this combat.")
def test_anvil_drone_adds_1_combat_damage_to_the_blocker():
    pos = fight({"card": "Heavy Assembly", "label": "heavy", "parts": ["Anvil Drone"]},
                {"card": "Sentinel Crane", "label": "crane", "parts": ["Vault Bracer"]})
    assert pos.state.objects[pos["crane"]].damage == 5 + 3 + 1


@card_test(FORGE, "Recoil Mount", text_sha="574fa5d27d5d7ff030c133a2efe98351b7bc5a2232000c0cf97d4afacf05c462")
@covers("Pay 1 compute, exhaust this: deal 1 damage to a target chassis.")
def test_recoil_mount_deals_1_damage_to_a_chassis():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Recoil Mount"]}], compute=1),
                seat(floor=["Bulwark Frame"]))
    s, mount, frame = pos.state, pos["Recoil Mount"], pos["Bulwark Frame"]
    with play(Probe(s)):
        do(s, "activate", mount, targets=(frame,))
    assert s.objects[frame].damage == 1 and s.objects[mount].exhausted and s.seats["p1"].compute == 0
    assert core.effective_power(s, pos["Heavy Assembly"]) == 7  # an exhausted weapon keeps its bonus


@card_test(FORGE, "Salvage Cleaver", text_sha="446bd983dadeb99d799462eabfe8c331dfa8c301cbcec055e587107757e59db9")
@covers("Whenever its host destroys a chassis, gain 2 scrap.")
def test_salvage_cleaver_gains_2_scrap_when_its_host_destroys_a_blocking_chassis():
    pos = fight({"card": "Heavy Assembly", "label": "heavy", "parts": ["Salvage Cleaver"]},
                {"card": "Bulwark Frame", "label": "frame"})
    assert zone(pos.state, pos["frame"]) == core.SCRAP_HEAP and pos.state.seats["p1"].scrap == 2


@card_test(FORGE, "Salvage Cleaver", text_sha="446bd983dadeb99d799462eabfe8c331dfa8c301cbcec055e587107757e59db9")
@covers("Whenever its host destroys a chassis, gain 2 scrap.")
def test_salvage_cleaver_counts_a_big_swing_kill_and_not_a_solo_part():
    pos = build(seat(hand=["Big Swing"], floor=[{"card": "Heavy Assembly", "parts": ["Salvage Cleaver"]}],
                     compute=4), seat(floor=["Bulwark Frame"]))
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Big Swing"], targets=(pos["Heavy Assembly"], pos["Bulwark Frame"]))
    assert zone(s, pos["Bulwark Frame"]) == core.SCRAP_HEAP and s.seats["p1"].scrap == 2
    solo = fight({"card": "Heavy Assembly", "label": "heavy", "parts": ["Salvage Cleaver"]},
                 {"card": "Buzzsaw Arm", "label": "arm"})
    assert zone(solo.state, solo["arm"]) == core.SCRAP_HEAP and solo.state.seats["p1"].scrap == 0


@card_test(FORGE, "Sacrificial Plating",
           text_sha="27a3f8bfde7b7675581315a5616faccd8474a57e903c889d684a6fcc574b95ab")
@covers("Reclaim 3.")
def test_sacrificial_plating_reclaims_3_in_its_hosts_cascade():
    pos = fight({"card": "Apex Hulk", "label": "hulk"},
                {"card": "Workshop Prototype", "label": "proto", "parts": ["Sacrificial Plating"]})
    s = pos.state
    assert zone(s, pos["Sacrificial Plating"]) == core.SCRAP_HEAP and s.seats["p2"].scrap == 3


@card_test(FORGE, "Brace Plate", text_sha="33e3a12a319392a48dc7e088dd9d46ae902c92ef7cfb0c9fd59735dd5011d696")
@covers("Reclaim 2.")
def test_brace_plate_reclaims_2_in_its_hosts_cascade():
    pos = fight({"card": "Apex Hulk", "label": "hulk"},
                {"card": "Workshop Prototype", "label": "proto", "parts": ["Brace Plate"]}, p2_scrap=9)
    s = pos.state
    assert zone(s, pos["Brace Plate"]) == core.SCRAP_HEAP and s.seats["p2"].scrap == 10  # scrap stops at 10


@card_test(FORGE, "Thick Hide", text_sha="ce972f6b8bb2b3d55b4e54029a15c3dd218c8a71bbf738ca944a04ef524b9dfe")
@covers("Armor 2.")
def test_thick_hide_prevents_2_and_exhausts():
    pos = fight({"card": "Apex Hulk", "label": "hulk"},
                {"card": "Heavy Assembly", "label": "heavy", "parts": ["Thick Hide"]})
    s, heavy = pos.state, pos["heavy"]
    assert s.objects[heavy].damage == 5 and s.objects[pos["Thick Hide"]].exhausted
    assert core.effective_integrity(s, heavy) == 9 and zone(s, heavy) == core.FLOOR  # row 51: it keeps its +3


@card_test(FORGE, "Tungsten Carapace", text_sha="b17f0203ea938e366529e0e8fc8242920c380a12464de7f6957671b3e711beef")
@covers("Armor 3.")
def test_tungsten_carapace_prevents_3_and_exhausts():
    pos = fight({"card": "Apex Hulk", "label": "hulk"},
                {"card": "Heavy Assembly", "label": "heavy", "parts": ["Tungsten Carapace"]})
    s, heavy = pos.state, pos["heavy"]
    assert s.objects[heavy].damage == 4 and s.objects[pos["Tungsten Carapace"]].exhausted
    assert s.objects[pos["hulk"]].damage == 6  # the Carapace's +1 power counted before it exhausted


@card_test(FORGE, "Lugnut Cradle", text_sha="e104bcc313c1a46b6b14a9a49f9c7f1794525ed7a4cc83104aca7cc23b8688b5")
@covers("Its host has +1 integrity for each weapon attached to it.")
def test_lugnut_cradle_gives_1_integrity_per_weapon_on_its_host():
    pos = build(seat(hand=["Lugnut Cradle"],
                     floor=[{"card": "Heavy Assembly", "parts": ["Bolt-Driver Mk-II", "Buzzsaw Arm"]}]), seat())
    s, host = pos.state, pos["Heavy Assembly"]
    with play(Probe(s)):
        do(s, "play", pos["Lugnut Cradle"], placement=host)
    assert core.effective_integrity(s, host) == 6 + 1 + 2


@card_test(FORGE, "Foundry Bracer", text_sha="bdb309fafb0d236edb7de73393c6149d70b6e0c2ba080712a82dfe3d62dbd5bc")
@covers("Whenever its host attacks, its host gets +1 power until end of combat.")
def test_foundry_bracer_gives_its_attacking_host_1_power_this_combat():
    pos = fight({"card": "Heavy Assembly", "label": "heavy", "parts": ["Foundry Bracer"]},
                {"card": "Sentinel Crane", "label": "crane"})
    s = pos.state
    assert s.objects[pos["crane"]].damage == 7  # 5 + 1 printed bonus + 1 this combat
    assert core.effective_power(s, pos["heavy"]) == 6


@card_test(FORGE, "Reactor Shell", text_sha="4bef661af7730d11e259c7f1a0edd78868adbca0efdfae97744bbb9a95303f87")
@covers("Reassemble, pay 2 scrap: ready this.")
def test_reactor_shell_readies_itself_after_it_attacked_solo():
    pos = build(seat(floor=["Reactor Shell"], scrap=3), seat(), turn=5, phase=core.ATTACK)
    s, shell = pos.state, pos["Reactor Shell"]
    do(s, "declare_attacker", shell)
    do(s, "confirm_attack")
    assert s.phase == core.REASSEMBLE and s.objects[shell].exhausted and s.seats["p2"].integrity == 24
    with play(Probe(s)):
        do(s, "activate", shell)
    assert not s.objects[shell].exhausted and s.seats["p1"].scrap == 1
    assert find(s, "activate", shell).disabled_reason == "Already ready"
