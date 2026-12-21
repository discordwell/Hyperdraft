"""The BULWARK weapons and add-ons with an ability, and the neutral Workshop Wrench, played on the core."""
from __future__ import annotations

import pytest

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, find, labels, seat, zone

BULWARK = "src.cards.clankers.CLAN.data.bulwark"
ARMOR_2 = "When damage would be dealt to its host while this is ready, prevent up to 2 of it and exhaust this."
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


def names(state: core.State, ids) -> list[str]:
    return [state.objects[o].card for o in ids]


def blocked(attacker: str, blocker: dict, **p2) -> tuple:
    """p1 attacks with `attacker` on turn 5 and p2 blocks with `blocker`; the block's confirm is the play window."""
    pos = build(seat(floor=[attacker]), seat(floor=[blocker], **p2), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos[attacker])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos[blocker.get("label", blocker["card"])], targets=(pos[attacker],))
    with play(Probe(s)):
        result = do(s, "confirm_blocks")
    return pos, result


def prevented(result: core.Result) -> list[tuple[str, str, int]]:
    return [(e["by"], e.get("card", ""), e["amount"]) for e in result.events if e["kind"] == "prevent"]


# ── Weapons ──────────────────────────────────────────────────────────────────


@card_test(BULWARK, "Riot Baton", text_sha="1c45f5c00c321e319a71a8284cb6e3e9ff7ee088e5fc6457946d2458d7149525")
@covers("Whenever its host blocks, this gets +1 power until end of turn.")
def test_riot_baton_hits_1_harder_when_its_host_blocks_this_turn():
    pos, result = blocked("Heavy Assembly", {"card": "Vault Chassis", "parts": ["Riot Baton"]})
    s, vault = pos.state, pos["Vault Chassis"]
    hits = [e["amount"] for e in result.events if e["kind"] == "damage" and e["target"] == pos["Heavy Assembly"]]
    assert hits == [2 + 2 + 1] and core.effective_power(s, vault) == 5
    end_phases(s)  # p1's turn ends
    assert core.effective_power(s, vault) == 4


@card_test(BULWARK, "Containment Whip", text_sha="6cac9ad4b575cd9f700622fc0c09cecb7e68c97a0f4dc21f83ec419a42df3e5e")
@covers("Whenever its host attacks, you may exhaust a ready add-on of yours.",
        "If you do, its host deals +1 combat damage this combat.")
def test_containment_whip_exhausts_an_add_on_for_1_more_combat_damage():
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": ["Containment Whip", "Reactive Shielding"]},
                            {"card": "Vault Bracer", "label": "solo"}]), seat(integrity=20), turn=5,
                phase=core.ATTACK)
    s, proto = pos.state, pos["Workshop Prototype"]
    with play(Probe(s)):
        do(s, "declare_attacker", proto)
        do(s, "confirm_attack")
        assert labels(s) == ["Exhaust nothing", "Exhaust Reactive Shielding on Workshop Prototype",
                             "Exhaust Vault Bracer (solo)"]
        choose(s, "Exhaust Reactive Shielding on Workshop Prototype")
    assert s.seats["p2"].integrity == 20 - (2 + 2 + 1)
    assert s.objects[pos["Reactive Shielding"]].exhausted and stats(s, proto) == (4, 5)  # it keeps its +2 (row 51)


@card_test(BULWARK, "Containment Whip", text_sha="6cac9ad4b575cd9f700622fc0c09cecb7e68c97a0f4dc21f83ec419a42df3e5e")
@covers("Whenever its host attacks, you may exhaust a ready add-on of yours.")
def test_containment_whip_may_exhaust_nothing_and_asks_nothing_with_no_ready_add_on():
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": ["Containment Whip", "Reactive Shielding"]}]),
                seat(integrity=20), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        do(s, "declare_attacker", pos["Workshop Prototype"])
        do(s, "confirm_attack")
        choose(s, "Exhaust nothing")
    assert s.seats["p2"].integrity == 16 and not s.objects[pos["Reactive Shielding"]].exhausted
    bare = build(seat(floor=[{"card": "Workshop Prototype", "parts": ["Containment Whip"]}]), seat(integrity=20),
                 turn=5, phase=core.ATTACK)
    do(bare.state, "declare_attacker", bare["Workshop Prototype"])
    do(bare.state, "confirm_attack")  # no ready add-on: nothing to ask
    assert core.pending(bare.state).kind == "main" and bare.state.seats["p2"].integrity == 16


@card_test(BULWARK, "Riot Mortar", text_sha="2bd21bf44cecc55bbe1bdf6bfc45098d33941a5b5294fca5af7cda6d5e3e1eea")
@covers("Whenever its host attacks and isn't blocked, deal 2 damage to your opponent's Core.")
def test_riot_mortar_deals_2_to_the_core_on_top_of_its_hosts_hit(prompt):
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": [PROMPT.name, "Riot Mortar"]}]),
                seat(integrity=20), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    do(s, "confirm_attack")  # 2 + 3 land; the Prompt (lower id) asks, the Mortar's trigger waits
    assert s.seats["p2"].integrity == 15 and core.pending(s) == core.Pending("p1", "choice")
    with play(Probe(s)):
        result = choose(s, "Keep your top card")
    assert s.seats["p2"].integrity == 13
    assert [(e["card"], e["amount"], e["cause"]) for e in result.events if e["kind"] == "damage"] == [
        ("Riot Mortar", 2, "Riot Mortar")]


def test_riot_mortars_host_hits_for_4_or_more_so_a_replacement_by_2_would_only_lower_it():
    """Row 60's arithmetic: the printed 'deal 2 workshop damage instead of host's effective power' could only lower
    the hit, since every chassis prints power 1 or more and the Mortar adds 3."""
    assert core.card_named("Riot Mortar").power_bonus == 3
    assert min(c.power for c in core.catalog().values() if c.kind == core.CHASSIS) >= 1


@card_test(BULWARK, "Stunner Arm", text_sha="df74bca0a6ee2451cc1578abbdbc3636f7bd1558bb5dea64e5a8be7f205a0a88")
@covers("Pay 1 compute, exhaust its host: a target chassis of your opponent's can't attack until the end of your "
        "opponent's next turn.")
def test_stunner_arm_stops_a_chassis_attacking_through_its_controllers_next_turn():
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": ["Stunner Arm"]}]),
                seat(floor=["Apex Hulk", "Sparkbot"]), turn=5)
    s, hulk = pos.state, pos["Apex Hulk"]
    assert [a.targets for a in core.legal_actions(s, "p1") if a.kind == "activate"] == [(hulk,), (pos["Sparkbot"],)]
    with play(Probe(s)):
        do(s, "activate", pos["Stunner Arm"], targets=(hulk,))
    assert s.objects[pos["Workshop Prototype"]].exhausted and s.seats["p1"].compute == 7
    while core.pending(s).kind != "attack":
        end_phases(s)
    assert s.turn == 6 and find(s, "declare_attacker", hulk).disabled_reason == "Can't attack this turn: Stunner Arm"
    while not (s.turn == 8 and core.pending(s).kind == "attack"):
        end_phases(s)
    assert find(s, "declare_attacker", hulk).disabled_reason is None


@card_test(BULWARK, "Sentinel Cannon", text_sha="0bfbf20fc8fbbfdc2679d7ed62770b86525cfd810ea84fdaff662bed921792d1")
@covers("Whenever its host destroys a chassis, your Core gains 1 integrity (up to its printed integrity).")
def test_sentinel_cannon_heals_its_core_1_when_its_host_destroys_a_chassis():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Sentinel Cannon"]}], integrity=20),
                seat(floor=["Workshop Prototype"]), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Workshop Prototype"], targets=(pos["Heavy Assembly"],))
    with play(Probe(s)):
        do(s, "confirm_blocks")
    assert zone(s, pos["Workshop Prototype"]) == core.SCRAP_HEAP and s.seats["p1"].integrity == 21


@card_test(BULWARK, "Heavy Watchpost", text_sha="9a214023cb85fd7708a3c0d03b4bfb933a8dad88cc095e5651af3801f1c02022")
@covers("Its host can't attack.",
        "Whenever its host blocks, prevent the next 2 damage that would be dealt to its host this combat.")
def test_heavy_watchpost_keeps_its_host_home_and_shields_it_2_when_it_blocks():
    home = build(seat(floor=[{"card": "Vault Chassis", "parts": ["Heavy Watchpost"]}, "Workshop Prototype"]), seat(),
                 turn=5, phase=core.ATTACK)
    assert find(home.state, "declare_attacker", home["Vault Chassis"]).disabled_reason == "Can't attack: Heavy Watchpost"
    pos, result = blocked("Apex Hulk", {"card": "Vault Chassis", "parts": ["Heavy Watchpost"]})
    s, vault = pos.state, pos["Vault Chassis"]
    assert prevented(result) == [("host_shield", "Heavy Watchpost", 2)]
    assert s.objects[vault].damage == 5 and s.objects[pos["Apex Hulk"]].damage == 4
    assert [t for t in s.temps if t.stat == core.HOST_SHIELD] == []  # used up, and gone with the combat


@card_test(BULWARK, "Burnout Cannon", text_sha="b3818f654b2cb0af687556d7262bcd0aa22dea1ae02675dac1ea9c28fed9f03c")
@covers("Whenever its host attacks and isn't blocked, put the top card of your opponent's library into their "
        "scrap heap.")
def test_burnout_cannon_puts_the_defenders_top_card_into_its_scrap_heap():
    pos = build(seat(floor=[{"card": "Workshop Prototype", "parts": ["Burnout Cannon"]}]),
                seat(library=["Apex Hulk", "Sparkbot"]), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    with play(Probe(s)):
        do(s, "confirm_attack")
    assert names(s, s.seats["p2"].scrap_heap) == ["Apex Hulk"] and names(s, s.seats["p2"].library) == ["Sparkbot"]
    assert s.seats["p2"].integrity == 25 - 6


@card_test(BULWARK, "Containment Pike", text_sha="33e3a12a319392a48dc7e088dd9d46ae902c92ef7cfb0c9fd59735dd5011d696")
@covers("Reclaim 2.")
def test_containment_pike_reclaims_2_when_destroyed_with_its_host():
    pos, _ = blocked("Apex Hulk", {"card": "Workshop Prototype", "parts": ["Containment Pike"]})
    s = pos.state
    assert zone(s, pos["Containment Pike"]) == core.SCRAP_HEAP and s.seats["p2"].scrap == 2


@card_test(BULWARK, "Workshop Wrench", text_sha="b1e192967a58f0848d54dc973fc74610c41a74ed832a9118bf0cbe11a553eb46")
@covers("Pay 1 compute, exhaust its host: ready an exhausted add-on of yours.")
def test_workshop_wrench_exhausts_its_host_to_ready_an_add_on():
    pos = build(seat(floor=[{"card": "Vault Chassis", "parts": ["Workshop Wrench", {"card": "Bunker Cradle",
                                                                                     "exhausted": True}]}]), seat())
    s, vault = pos.state, pos["Vault Chassis"]
    with play(Probe(s)):
        do(s, "activate", pos["Workshop Wrench"])
    assert not s.objects[pos["Bunker Cradle"]].exhausted and s.objects[vault].exhausted and s.seats["p1"].compute == 5
    again = find(s, "activate", pos["Workshop Wrench"])
    assert again.disabled_reason == "Its host is exhausted"
    none = build(seat(floor=[{"card": "Vault Chassis", "parts": ["Workshop Wrench", "Bunker Cradle"]}]), seat())
    assert find(none.state, "activate", none["Workshop Wrench"]).disabled_reason == "No exhausted add-on of yours"


# ── Add-ons ──────────────────────────────────────────────────────────────────


@card_test(BULWARK, "Reactive Shielding", text_sha="b17f0203ea938e366529e0e8fc8242920c380a12464de7f6957671b3e711beef")
@covers("Armor 3.")
def test_reactive_shielding_prevents_3_and_its_host_keeps_its_numbers():
    pos, result = blocked("Heavy Assembly", {"card": "Vault Chassis", "parts": ["Reactive Shielding"]})
    s, vault = pos.state, pos["Vault Chassis"]
    assert prevented(result) == [("armor", "Reactive Shielding", 3)]
    assert s.objects[vault].damage == 2 and s.objects[pos["Reactive Shielding"]].exhausted and stats(s, vault) == (2, 9)
    assert core.reminder_text(core.card_named("Reactive Shielding")) == ARMOR_2.replace("up to 2", "up to 3")


@card_test(BULWARK, "Riot Plating", text_sha="910520df72a8c913cf83ea62249a73588701e204e5b5f77403b630ed1c247098")
@covers("Armor 2.", "Whenever this prevents damage, deal 1 damage to the unit that dealt it.")
def test_riot_plating_deals_1_back_to_the_unit_whose_damage_it_prevented():
    pos = build(seat(hand=["Big Swing"], floor=["Apex Hulk"]), seat(floor=[{"card": "Embankment",
                                                                           "parts": ["Riot Plating"]}]), turn=5)
    s, hulk, bank = pos.state, pos["Apex Hulk"], pos["Embankment"]
    with play(Probe(s)):
        result = do(s, "play", pos["Big Swing"], targets=(hulk, bank))  # the Hulk deals its 7 to the Embankment
    assert prevented(result) == [("armor", "Riot Plating", 2)]
    assert s.objects[bank].damage == 5 and s.objects[hulk].damage == 1


@card_test(BULWARK, "Riot Plating", text_sha="910520df72a8c913cf83ea62249a73588701e204e5b5f77403b630ed1c247098")
@covers("Whenever this prevents damage, deal 1 damage to the unit that dealt it.")
def test_riot_plating_deals_nothing_back_to_a_transient():
    pos = build(seat(hand=["Scrap Salvo"], scrap=3), seat(floor=[{"card": "Embankment", "parts": ["Riot Plating"]}]))
    s = pos.state
    with play(Probe(s)):
        result = do(s, "play", pos["Scrap Salvo"], targets=(pos["Embankment"],))
    assert prevented(result) == [("armor", "Riot Plating", 2)] and s.objects[pos["Embankment"]].damage == 1
    assert [e for e in result.events if e["kind"] == "damage"][-1]["target"] == pos["Embankment"]


@card_test(BULWARK, "Bunker Cradle", text_sha="a979796706ff138c06b7bb9e2e73b5609b5304107d833a1c033283e48f06453f")
@covers("Armor 4.")
def test_bunker_cradle_prevents_a_small_hit_and_its_damaged_host_lives():
    """The brief's third case: a Vault Chassis with 8 damage and the Cradle (2/11) blocks a Sparkbot."""
    pos, result = blocked("Sparkbot", {"card": "Vault Chassis", "damage": 8, "parts": ["Bunker Cradle"]})
    s, vault = pos.state, pos["Vault Chassis"]
    assert prevented(result) == [("armor", "Bunker Cradle", 2)]
    assert zone(s, vault) == core.FLOOR and s.objects[vault].damage == 8 and stats(s, vault) == (2, 11)


@card_test(BULWARK, "Counterweight Sleeve", text_sha="3e9984484d1e0a4fa5436cc2c6405e6c30bab5091c5ce7bf359ed5d2ca643e26")
@covers("Whenever its host blocks, prevent the next 1 damage that would be dealt to its host this combat.")
def test_counterweight_sleeve_prevents_1_of_the_blocked_hit_before_armor():
    pos, result = blocked("Heavy Assembly", {"card": "Vault Chassis", "parts": ["Counterweight Sleeve",
                                                                                 "Reactive Shielding"]})
    s, vault = pos.state, pos["Vault Chassis"]
    assert prevented(result) == [("host_shield", "Counterweight Sleeve", 1), ("armor", "Reactive Shielding", 3)]
    assert s.objects[vault].damage == 1


@card_test(BULWARK, "Coolant Cradle", text_sha="9efbc429578ad8c3c48ba650148f301e7508263a46b44549b2ecfb192da02853")
@covers("Reassemble, pay 1 scrap: ready this.")
def test_coolant_cradle_readies_itself_for_1_scrap_in_reassemble_only_while_exhausted():
    pos = build(seat(floor=[{"card": "Vault Chassis", "parts": [{"card": "Coolant Cradle", "exhausted": True}]}],
                     scrap=1), seat(), phase=core.REASSEMBLE)
    s, cradle = pos.state, pos["Coolant Cradle"]
    with play(Probe(s)):
        do(s, "activate", cradle)
    assert not s.objects[cradle].exhausted and s.seats["p1"].scrap == 0
    assert find(s, "activate", cradle).disabled_reason == "Already ready"
    early = build(seat(floor=[{"card": "Coolant Cradle", "exhausted": True}], scrap=1), seat())
    assert find(early.state, "activate", early["Coolant Cradle"]).disabled_reason == "Only in Reassemble"


@card_test(BULWARK, "Containment Lining", text_sha="46cdbb7bc92aae69d7d9baba3f40face2b54969fd3e1197013294a0c7ff571d8")
@covers("Armor 2.", "While 3 or more add-ons attached to its host are exhausted, its host has +1 power.")
def test_containment_lining_its_own_armor_meets_its_condition():
    pos, result = blocked("Sparkbot", {"card": "Vault Chassis", "parts": [
        "Containment Lining", {"card": "Vault Bracer", "exhausted": True}, {"card": "Vault Bracer", "exhausted": True}]})
    s, vault = pos.state, pos["Vault Chassis"]
    assert prevented(result) == [("armor", "Containment Lining", 2)]
    assert s.objects[pos["Containment Lining"]].exhausted and stats(s, vault) == (3, 7 + 3 + 3 + 3)
    two = build(seat(floor=[{"card": "Vault Chassis", "parts": [{"card": "Containment Lining", "exhausted": True},
                                                                {"card": "Vault Bracer", "exhausted": True}]},
                            {"card": "Vault Bracer", "exhausted": True}]), seat())
    assert stats(two.state, two["Vault Chassis"]) == (2, 13)  # 2 on its host: the solo Bracer is not


@card_test(BULWARK, "Spotter Rig", text_sha="389a968a0dba010084d2b5a17920686588a253d18b2e963450c3ce02e7e04530")
@covers("Whenever its host blocks, draw a card.")
def test_spotter_rig_draws_when_its_host_blocks_and_not_when_it_blocks_solo():
    pos, _ = blocked("Sparkbot", {"card": "Vault Chassis", "parts": ["Spotter Rig"]})
    assert len(pos.state.seats["p2"].hand) == 1
    solo, _ = blocked("Sparkbot", {"card": "Spotter Rig"})
    assert len(solo.state.seats["p2"].hand) == 0
