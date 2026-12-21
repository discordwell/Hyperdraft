"""The rules CLK-5 adds to the Clankers core (src/engine/clankers_core.py), rows 37 to 49 of its brief.

Every effect happens through `apply` or the automatic steps, on positions built with
tests/cards/clankers/core_setup.py. The cards here are test-only, put in the catalog for the length of a test,
with the shapes the MIRTH cards use; the MIRTH cards' own tests are tests/cards/clankers/test_clankers_cards_mirth_*.
"""
from __future__ import annotations

import pytest

from src.engine import clankers_core as core
from tests.cards.clankers.core_setup import build, do, end_phases, find, seat, zone

PLAIN = "Plain Core"
E, C = core.Effect, core.Condition
EOT = core.UNTIL_END_OF_TURN
SYNC = (core.Keyword(core.SYNCHRONIZE),)
MOBILE = (core.Keyword(core.SELF_MOBILE),)
SYNC_CHASSIS = C(kind=core.CHASSIS, keyword=core.SYNCHRONIZE)
WINDOW = core.SYNCHRONIZE_WINDOW


def _chassis(name, power, integrity, *effects, cost=2, w=1, a=1, keywords=()):
    return core.Card(name, core.CHASSIS, "test", cost=cost, power=power, integrity=integrity, weapon_slots=w,
                     add_on_slots=a, keywords=keywords, effects=effects)


# Test-only cards with the shapes the MIRTH cards use.
CRAWLER = _chassis("Test Crawler", 1, 3, keywords=SYNC)  # Synchronize, a 1/3 so damage tests leave it alive
BUZZ = _chassis("Test Buzz", 3, 1, keywords=SYNC, a=0)  # Synchronize, a 3/1
COIL = core.Card("Test Coil", core.ADD_ON, "test", cost=1, power_bonus=1, integrity_bonus=2, effects=(
    E(core.STATIC, core.POWER, 1, applies=core.YOURS, condition=SYNC_CHASSIS, check=WINDOW),))
CLUSTER = core.Card("Test Cluster", core.STRUCTURE, "test", cost=1, effects=(
    E(core.STATIC, core.INTEGRITY, 1, applies=core.YOURS, condition=SYNC_CHASSIS, check=WINDOW),))
ALPHA = _chassis("Test Alpha", 3, 3, E(core.STATIC, core.INTEGRITY, 1, applies=core.YOURS, check=WINDOW,
                                       condition=C(kind=core.CHASSIS, keyword=core.SYNCHRONIZE, other=True)),
                 keywords=SYNC)
LANCE = core.Card("Test Lance", core.WEAPON, "test", cost=1, power_bonus=2, slot_cost=1, effects=(
    E(core.STATIC, core.POWER, 1, applies=core.HOST, check=core.Check(core.IF_HOST_HAS, keyword=core.SYNCHRONIZE)),))
SURGE = core.Card("Test Surge", core.TRANSIENT, "test", cost=1, effects=(
    E(core.RESOLVES, core.POWER_AND_INTEGRITY, 1, applies=core.YOURS, duration=EOT, condition=SYNC_CHASSIS),))
BOMB = core.Card("Test Bomb", core.TRANSIENT, "test", cost=1, effects=(
    E(core.RESOLVES, core.POWER, 1, applies=core.YOURS, duration=EOT, condition=C(kind=core.CHASSIS)),))
SLEEVE = core.Card("Test Sleeve", core.ADD_ON, "test", cost=1, power_bonus=1, keywords=MOBILE)
INITIATE = _chassis("Test Initiate", 1, 2, E(core.ENTERS, core.DRAW, 1,
                                             check=core.Check(core.IF_CONTROL, core.CHASSIS, n=1, other=True)),
                    cost=1, w=0, a=2)
SPIKE = core.Card("Test Spike", core.WEAPON, "test", cost=1, power_bonus=1, slot_cost=1, effects=(
    E(core.THIS_ATTACHED, core.DRAW, 1, check=core.Check(core.IF_CONTROL, core.CHASSIS, n=3)),))
BEACON = core.Card("Test Beacon", core.STRUCTURE, "test", cost=1, effects=(
    E(core.STATIC, core.POWER, 1, applies=core.YOURS, condition=C(kind=core.CHASSIS),
      check=core.Check(core.IF_CONTROL, core.CHASSIS, n=3)),))
MIRTH_CORE = core.Card("Test Mirth Core", core.CORE, "test", core_integrity=23,
                       effects=(E(core.PART_ATTACHED, core.GAIN_SCRAP, 1),))
SKITTER = _chassis("Test Skitter", 1, 1, E(core.ATTACHED_TO_THIS, core.POWER_AND_INTEGRITY, 1, applies=core.SELF,
                                           duration=EOT), cost=1)
CHARM = core.Card("Test Charm", core.ADD_ON, "test", cost=1, integrity_bonus=1,
                  effects=(E(core.HOST_UNBLOCKED, core.GAIN_SCRAP, 1),))
FIRST_CORE = core.Card("Test First Core", core.CORE, "test", core_integrity=25, effects=(
    E(core.PLAY_CHASSIS, core.ADD_COUNTER, 1, applies=core.ENTERED, counter=core.COUNTER_INTEGRITY,
      condition=C(kind=core.CHASSIS, first_each_turn=True)),))
TINKER = _chassis("Test Tinker", 1, 1, E(core.ENTERS, core.ATTACH_PART, may=True), cost=1)
DRUDGE = _chassis("Test Drudge", 2, 2, E(core.ENTERS, core.ATTACH_PART, condition=C(kind=core.WEAPON)))
ROUTINE = core.Card("Test Routine", core.ADD_ON, "test", cost=1, integrity_bonus=1, keywords=MOBILE, effects=(
    E(core.THIS_ATTACHED, core.ATTACH_PART, may=True, condition=C(other=True)),))
KIT = core.Card("Test Kit", core.ADD_ON, "test", cost=1, integrity_bonus=1, effects=(E(core.THIS_ATTACHED, core.DRAW, 1),))
RECALL = core.Card("Test Recall", core.TRANSIENT, "test", cost=1, effects=(
    E(core.RESOLVES, core.RETURN_TO_HAND, targets=(core.Target((core.CHASSIS,)),)),))
LINE = core.Card("Test Line", core.STRUCTURE, "test", cost=1, effects=(
    E(core.CHASSIS_ENTERS, core.POWER, 1, applies=core.ENTERED, duration=EOT,
      condition=C(kind=core.CHASSIS, max_printed_cost=2)),))
ALL = (CRAWLER, BUZZ, COIL, CLUSTER, ALPHA, LANCE, SURGE, BOMB, SLEEVE, INITIATE, SPIKE, BEACON, MIRTH_CORE, SKITTER,
       CHARM, FIRST_CORE, TINKER, DRUDGE, ROUTINE, KIT, RECALL, LINE)


@pytest.fixture(autouse=True)
def cards(monkeypatch):
    monkeypatch.setitem(core.catalog(), PLAIN, core.Card(PLAIN, core.CORE, "test", core_integrity=25))
    for card in ALL:
        monkeypatch.setitem(core.catalog(), card.name, card)


def plain(**kw) -> dict:
    return seat(PLAIN, **kw)


def labels(state: core.State) -> list[str]:
    p = core.pending(state)
    return [a.label for a in core.legal_actions(state, p.seat)]


def choose(state: core.State, label: str) -> core.Result:
    p = core.pending(state)
    found = [a for a in core.legal_actions(state, p.seat) if a.label == label]
    assert len(found) == 1, labels(state)
    result = core.apply(state, found[0])
    assert result.ok, result.reason
    return result


def effects(result: core.Result) -> list[tuple[str, str]]:
    return [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]


def powers(state: core.State, ids) -> list[int]:
    return [core.effective_power(state, o) for o in ids]


def integrities(state: core.State, ids) -> list[int]:
    return [core.effective_integrity(state, o) for o in ids]


# ── Rows 37 and 38: Synchronize and its window ───────────────────────────────


def test_row_37_synchronize_gives_1_power_with_2_or_3_synchronize_chassis_and_none_with_1_or_4():
    for n, bonus in ((1, 0), (2, 1), (3, 1), (4, 0)):
        pos = build(plain(floor=[CRAWLER.name] * n + ["Workshop Prototype", "Buzzsaw Arm"]), plain())
        crawlers = [pos[CRAWLER.name]] + [pos[f"{CRAWLER.name}#{i}"] for i in range(2, n + 1)]
        assert powers(pos.state, crawlers) == [1 + bonus] * n, n
        assert core.effective_power(pos.state, pos["Workshop Prototype"]) == 2  # no Synchronize: no bonus
    assert core.SYNCHRONIZE_MIN == 2 and core.SYNCHRONIZE_MAX == 3
    assert core.reminder_text(CRAWLER) == "While you control 2 or 3 chassis with Synchronize, this has +1 power."


def test_row_37_a_solo_part_and_the_other_seats_chassis_do_not_count():
    pos = build(plain(floor=[CRAWLER.name, "Buzzsaw Arm"]), plain(floor=[CRAWLER.name]))
    assert core.effective_power(pos.state, pos[CRAWLER.name]) == 1


def test_row_37_a_destroyed_fourth_synchronize_chassis_switches_the_bonus_back_on():
    pos = build(plain(floor=[CRAWLER.name] * 3 + [BUZZ.name, "Recoil Mount"]), plain())
    s = pos.state
    crawlers = [pos[CRAWLER.name], pos[f"{CRAWLER.name}#2"], pos[f"{CRAWLER.name}#3"]]
    assert powers(s, crawlers + [pos[BUZZ.name]]) == [1, 1, 1, 3]
    do(s, "activate", pos["Recoil Mount"], targets=(pos[BUZZ.name],))
    assert zone(s, pos[BUZZ.name]) == core.SCRAP_HEAP and powers(s, crawlers) == [2, 2, 2]


def test_row_38_the_window_gates_the_synchronize_statics_but_not_host_bonuses_or_a_surge(monkeypatch):
    def board(n):
        return build(plain(hand=[SURGE.name], floor=[
            {"card": CRAWLER.name, "label": "lanced", "parts": [LANCE.name]}, ALPHA.name, COIL.name, CLUSTER.name]
            + [CRAWLER.name] * (n - 2)), plain())

    on = board(3)  # three Synchronize chassis: the Crawler, the Alpha and one more
    s, lanced, alpha = on.state, on["lanced"], on[ALPHA.name]
    # the Crawler: 1 + Synchronize 1 + Coil 1 + Lance 2 + 1; integrity 3 + Cluster 1 + Alpha 1
    assert (core.effective_power(s, lanced), core.effective_integrity(s, lanced)) == (6, 5)
    assert (core.effective_power(s, alpha), core.effective_integrity(s, alpha)) == (5, 4)  # not the Alpha's own +1
    off = board(4)
    s, lanced, alpha = off.state, off["lanced"], off[ALPHA.name]
    assert (core.effective_power(s, lanced), core.effective_integrity(s, lanced)) == (4, 3)  # the Lance's 3 stays
    assert (core.effective_power(s, alpha), core.effective_integrity(s, alpha)) == (3, 3)
    do(s, "play", off[SURGE.name])  # the Surge reaches each Synchronize chassis, with the window off too
    assert (core.effective_power(s, lanced), core.effective_integrity(s, lanced)) == (5, 4)
    assert core.effective_power(s, off["Test Crawler#2"]) == 2


def test_row_38_a_unit_kept_alive_only_by_a_gated_bonus_dies_in_the_same_state_check():
    pos = build(plain(floor=[{"card": CRAWLER.name, "damage": 3}, {"card": BUZZ.name, "damage": 1}, CLUSTER.name,
                             "Recoil Mount"]), plain())
    s, crawler, buzz = pos.state, pos[CRAWLER.name], pos[BUZZ.name]
    assert integrities(s, [crawler, buzz]) == [4, 2]  # the Cluster's +1 keeps both alive
    result = do(s, "activate", pos["Recoil Mount"], targets=(buzz,))  # 2 damage on the Buzz's 1 + 1
    destroyed = [e["obj"] for e in result.events if e["kind"] == "destroyed"]
    assert destroyed == [buzz, crawler]  # the Buzz first; then, one Synchronize chassis left, the Crawler's 3 on 3
    assert zone(s, crawler) == core.SCRAP_HEAP


# ── Rows 39 and 40: exhausted add-ons ────────────────────────────────────────


def test_row_39_an_exhausted_add_on_gives_its_static_to_yours():
    """Restated by CLK-6's row 51: at the base the exhausted Coil gave nothing (power 2, then 2)."""
    pos = build(plain(floor=[CRAWLER.name, CRAWLER.name, COIL.name]), plain(), turn=5, phase=core.ATTACK)
    s, crawler, coil = pos.state, pos[CRAWLER.name], pos[COIL.name]
    assert core.effective_power(s, crawler) == 1 + 1 + 1  # Synchronize and the ready Coil
    do(s, "declare_attacker", coil)
    do(s, "confirm_attack")  # the solo Coil attacked: exhausted, it still gives its +1
    assert s.objects[coil].exhausted and core.effective_power(s, crawler) == 3
    attached = build(plain(floor=[{"card": CRAWLER.name, "parts": [{"card": COIL.name, "exhausted": True}]},
                                  CRAWLER.name]), plain())
    assert core.effective_power(attached.state, attached[f"{CRAWLER.name}#2"]) == 3


def test_row_40_a_solo_self_mobile_add_on_keeps_its_own_bonuses_when_exhausted():
    pos = build(plain(floor=[SLEEVE.name]), plain(), turn=5, phase=core.ATTACK)
    s, sleeve = pos.state, pos[SLEEVE.name]
    assert (core.effective_power(s, sleeve), core.effective_integrity(s, sleeve)) == (2, 1)
    do(s, "declare_attacker", sleeve)
    result = do(s, "confirm_attack")
    assert s.objects[sleeve].exhausted and core.effective_power(s, sleeve) == 2
    assert [e["amount"] for e in result.events if e["kind"] == "damage"] == [2] and s.seats["p2"].integrity == 23


# ── Row 41: counts of chassis ────────────────────────────────────────────────


def test_row_41_another_chassis_does_not_count_the_card_itself_or_a_solo_part():
    alone = build(plain(hand=[INITIATE.name], floor=["Buzzsaw Arm"]), plain(floor=["Workshop Prototype"]))
    result = do(alone.state, "play", alone[INITIATE.name])
    assert effects(result) == [] and alone.state.seats["p1"].hand == []
    pos = build(plain(hand=[INITIATE.name], floor=["Workshop Prototype"], library=["Sparkbot"]), plain())
    result = do(pos.state, "play", pos[INITIATE.name])
    assert effects(result) == [(INITIATE.name, "draw")] and len(pos.state.seats["p1"].hand) == 1


def test_row_41_three_or_more_chassis_is_read_when_the_effect_resolves_and_while_a_static_applies():
    pos = build(plain(hand=[SPIKE.name], floor=["Workshop Prototype", "Bulwark Frame", BEACON.name, "Buzzsaw Arm"]),
                plain())
    s = pos.state
    assert core.effective_power(s, pos["Workshop Prototype"]) == 2 and core.effective_power(s, pos["Buzzsaw Arm"]) == 1
    result = do(s, "play", pos[SPIKE.name], placement=pos["Workshop Prototype"])
    assert effects(result) == [] and s.seats["p1"].hand == []  # two chassis: no draw, no Beacon
    three = build(plain(hand=[SPIKE.name], floor=["Workshop Prototype", "Bulwark Frame", "Sparkbot", BEACON.name,
                                                   "Buzzsaw Arm"]), plain())
    s = three.state
    assert powers(s, [three["Workshop Prototype"], three["Sparkbot"]]) == [3, 3]  # the Beacon: 3 chassis
    assert core.effective_power(s, three["Buzzsaw Arm"]) == 1  # a solo part is not a chassis: no Beacon
    result = do(s, "play", three[SPIKE.name], placement=three["Sparkbot"])
    assert effects(result) == [(SPIKE.name, "draw")] and len(s.seats["p1"].hand) == 1


# ── Row 42: the moments ──────────────────────────────────────────────────────


def test_row_42a_a_part_attached_to_one_of_your_chassis_any_way_triggers_your_core():
    pos = build(seat(MIRTH_CORE.name, hand=["Buzzsaw Arm", "Buzzsaw Arm", KIT.name, DRUDGE.name],
                     floor=["Workshop Prototype", "Heavy Assembly", {"card": "Bulwark Frame",
                                                                     "parts": ["Modular Railgun"]},
                            "Standard Issue Blaster"], compute=10),
                seat(MIRTH_CORE.name, hand=["Buzzsaw Arm"], floor=["Workshop Prototype"]))
    s = pos.state
    solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Buzzsaw Arm (1) solo")
    result = core.apply(s, solo)
    assert effects(result) == [] and s.seats["p1"].scrap == 0  # played solo: nothing attached
    result = do(s, "play", pos["Buzzsaw Arm#2"], placement=pos["Workshop Prototype"])  # played onto a chassis
    assert effects(result) == [(MIRTH_CORE.name, "gain_scrap")] and s.seats["p1"].scrap == 1
    result = do(s, "attach", pos["Standard Issue Blaster"], placement=pos["Heavy Assembly"])  # attached from solo
    assert effects(result) == [(MIRTH_CORE.name, "gain_scrap")] and s.seats["p1"].scrap == 2
    result = do(s, "play", pos[KIT.name], placement=pos["Heavy Assembly"])  # the Core and the Kit, by object id
    assert effects(result) == [(MIRTH_CORE.name, "gain_scrap"), (KIT.name, "draw")]
    do(s, "play", pos[DRUDGE.name])  # attached by an effect: the solo Buzzsaw Arm, to the Drudge itself
    assert labels(s) == ["Attach Buzzsaw Arm to Heavy Assembly", f"Attach Buzzsaw Arm to {DRUDGE.name}"]
    result = choose(s, f"Attach Buzzsaw Arm to {DRUDGE.name}")
    assert effects(result) == [(DRUDGE.name, "attach_part"), (MIRTH_CORE.name, "gain_scrap")]
    assert s.objects[pos["Buzzsaw Arm"]].host == pos[DRUDGE.name] and s.seats["p1"].scrap == 4
    while not (s.phase == core.REASSEMBLE and s.active == "p1"):
        end_phases(s)
    result = do(s, "activate", pos["Modular Railgun"], targets=(pos["Heavy Assembly"],))  # moved by Modular
    assert effects(result)[-1] == (MIRTH_CORE.name, "gain_scrap") and s.seats["p1"].scrap == 5
    assert s.seats["p2"].scrap == 0  # the other seat's Core saw none of it


def test_row_42b_whenever_a_part_is_attached_to_this_takes_any_part():
    pos = build(plain(hand=["Buzzsaw Arm", "Vault Bracer"], floor=[SKITTER.name], compute=10), plain())
    s, skitter = pos.state, pos[SKITTER.name]
    do(s, "play", pos["Buzzsaw Arm"], placement=skitter)
    do(s, "play", pos["Vault Bracer"], placement=skitter)
    assert (core.effective_power(s, skitter), core.effective_integrity(s, skitter)) == (1 + 2 + 2, 1 + 3 + 2)
    while s.turn == 3:
        end_phases(s)
    assert (core.effective_power(s, skitter), core.effective_integrity(s, skitter)) == (3, 4)
    assert core.effect_text(SKITTER.effects[0]) == "Whenever a part is attached to this, this gets +1/+1 until end of turn."


def test_row_42c_whenever_its_host_attacks_and_isnt_blocked_after_the_damage():
    def attack(blocked: bool):
        pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [CHARM.name]}, "Bulwark Frame", CHARM.name]),
                    plain(floor=["Sparkbot"]), turn=5, phase=core.ATTACK)
        s = pos.state
        do(s, "declare_attacker", pos["Workshop Prototype"])
        do(s, "declare_attacker", pos["Bulwark Frame"])
        do(s, "declare_attacker", pos[f"{CHARM.name}#2"])  # a solo Charm has no host
        do(s, "confirm_attack")
        if blocked:
            do(s, "declare_blocker", pos["Sparkbot"], targets=(pos["Workshop Prototype"],))
        return s, do(s, "confirm_blocks")

    s, result = attack(blocked=False)
    kinds = [e["kind"] for e in result.events]
    assert effects(result) == [(CHARM.name, "gain_scrap")] and s.seats["p1"].scrap == 1
    assert kinds.index("effect") > max(i for i, k in enumerate(kinds) if k == "damage")
    s, result = attack(blocked=True)
    assert effects(result) == [] and s.seats["p1"].scrap == 0


# ── Row 43: the first chassis played each turn ───────────────────────────────


def test_row_43_the_first_chassis_played_each_turn_gets_a_counter_an_effect_put_chassis_does_not():
    pos = build(seat(FIRST_CORE.name, hand=["Iron Audit", "Sparkbot", "Workshop Prototype", "Sparkbot"], compute=10),
                seat(FIRST_CORE.name))
    s = pos.state
    result = do(s, "play", pos["Iron Audit"], targets=(pos["Sparkbot"],))  # put onto the floor, not played
    assert effects(result) == [("Iron Audit", "put_onto_floor")] and s.objects[pos["Sparkbot"]].counters == {}
    result = do(s, "play", pos["Workshop Prototype"])  # the first chassis played this turn
    assert effects(result) == [(FIRST_CORE.name, "add_counter")]
    assert core.effective_integrity(s, pos["Workshop Prototype"]) == 4
    result = do(s, "play", pos["Sparkbot#2"])
    assert effects(result) == [] and s.objects[pos["Sparkbot#2"]].counters == {}
    while s.turn < 5:
        end_phases(s)
    assert s.objects[pos["Workshop Prototype"]].counters == {core.COUNTER_INTEGRITY: 1}  # it stays


# ── Row 44: attach as an effect ──────────────────────────────────────────────


def test_row_44_an_attach_choice_asks_one_option_per_pair_with_attach_nothing_first():
    pos = build(plain(hand=[TINKER.name], floor=["Buzzsaw Arm", "Vault Bracer", BUZZ.name, "Workshop Prototype"]),
                plain())
    s = pos.state
    result = do(s, "play", pos[TINKER.name])
    assert [e for e in result.events if e["kind"] == "choice"][0]["options"] == 6
    # The Buzz has no add-on slot; the Tinker has room for one of each, and so has the Prototype.
    assert labels(s) == ["Attach nothing", "Attach Buzzsaw Arm to Test Buzz",
                         "Attach Buzzsaw Arm to Workshop Prototype", f"Attach Buzzsaw Arm to {TINKER.name}",
                         "Attach Vault Bracer to Workshop Prototype",
                         f"Attach Vault Bracer to {TINKER.name}"]
    before = core.to_json(s)["objects"]
    choose(s, "Attach nothing")
    assert core.to_json(s)["objects"] == before and core.pending(s) == core.Pending("p1", "main")
    again = build(plain(hand=[TINKER.name], floor=["Buzzsaw Arm", "Vault Bracer", "Workshop Prototype"]), plain())
    do(again.state, "play", again[TINKER.name])
    result = choose(again.state, "Attach Vault Bracer to Workshop Prototype")
    assert effects(result) == [(TINKER.name, "attach_part")]
    assert again.state.objects[again["Vault Bracer"]].host == again["Workshop Prototype"]
    assert core.effective_integrity(again.state, again["Workshop Prototype"]) == 6


def test_row_44_a_may_with_one_pair_asks_an_if_you_can_with_one_does_not_and_none_does_nothing():
    pos = build(plain(hand=[TINKER.name], floor=["Buzzsaw Arm"]), plain())
    do(pos.state, "play", pos[TINKER.name])
    assert labels(pos.state) == ["Attach nothing", f"Attach Buzzsaw Arm to {TINKER.name}"]
    pos = build(plain(hand=[DRUDGE.name], floor=["Buzzsaw Arm", "Vault Bracer"]), plain())
    result = do(pos.state, "play", pos[DRUDGE.name])  # weapons only: one pair, no question
    assert "choice" not in [e["kind"] for e in result.events] and core.pending(pos.state).kind == "main"
    assert pos.state.objects[pos["Buzzsaw Arm"]].host == pos[DRUDGE.name]
    assert pos.state.objects[pos["Vault Bracer"]].host is None
    pos = build(plain(hand=[TINKER.name, DRUDGE.name], floor=[{"card": "Workshop Prototype", "parts": ["Buzzsaw Arm"]}],
                      compute=10), plain())
    for name in (TINKER.name, DRUDGE.name):  # no solo part: nothing asked, nothing written
        result = do(pos.state, "play", pos[name])
        assert effects(result) == [] and core.pending(pos.state).kind == "main"


def test_row_44_an_attach_by_an_effect_fires_the_attached_parts_own_trigger_and_asks_again():
    pos = build(plain(hand=[TINKER.name], floor=[ROUTINE.name, "Buzzsaw Arm", "Bulwark Frame"],
                      library=["Sparkbot"]), plain())
    s = pos.state
    do(s, "play", pos[TINKER.name])
    choose(s, f"Attach {ROUTINE.name} to Bulwark Frame")
    # The Routine is attached; its own trigger asks for another solo part. It is not one of its own options.
    assert labels(s) == ["Attach nothing", "Attach Buzzsaw Arm to Bulwark Frame", f"Attach Buzzsaw Arm to {TINKER.name}"]
    result = choose(s, f"Attach Buzzsaw Arm to {TINKER.name}")
    assert effects(result) == [(ROUTINE.name, "attach_part")]
    assert s.objects[pos["Buzzsaw Arm"]].host == pos[TINKER.name] and s.objects[pos[ROUTINE.name]].host == pos[
        "Bulwark Frame"]


# ── Row 45: return a chassis to its owner's hand ─────────────────────────────


def test_row_45_a_returned_chassis_leaves_fresh_and_its_parts_stay_solo_with_nothing_destroyed():
    pos = build(plain(hand=[RECALL.name, BOMB.name], floor=[
        {"card": "Bulwark Frame", "damage": 2, "counters": {core.COUNTER_INTEGRITY: 1},
         "parts": ["Buzzsaw Arm", {"card": "Brace Plate", "exhausted": True}]}], compute=10), plain())
    s, frame = pos.state, pos["Bulwark Frame"]
    do(s, "play", pos[BOMB.name])
    assert core.effective_power(s, frame) == 3 + 2 + 1
    result = do(s, "play", pos[RECALL.name], targets=(frame,))
    assert effects(result) == [(RECALL.name, "return_to_hand")] and "destroyed" not in [e["kind"] for e in result.events]
    obj = s.objects[frame]
    assert (obj.zone, obj.damage, obj.counters, obj.parts, obj.exhausted) == (core.HAND, 0, {}, [], False)
    assert [t for t in s.temps if t.obj == frame] == [] and s.seats["p1"].scrap == 0  # no Reclaim
    assert [(zone(s, p), s.objects[p].host, s.objects[p].exhausted) for p in (pos["Buzzsaw Arm"], pos["Brace Plate"])] == [
        (core.FLOOR, None, False), (core.FLOOR, None, True)]
    assert frame in s.seats["p1"].hand and core.effective_power(s, pos["Buzzsaw Arm"]) == 1
    empty = build(plain(hand=[RECALL.name], floor=["Buzzsaw Arm"]), plain(floor=["Sparkbot"]))
    assert find(empty.state, "play", empty[RECALL.name]).disabled_reason == "No chassis of yours on the floor"


# ── Rows 46 and 47: whom a bonus reaches ─────────────────────────────────────


def test_row_46_a_bonus_to_each_chassis_of_yours_reaches_those_on_the_floor_when_it_resolves():
    pos = build(plain(hand=[BOMB.name, "Sparkbot"], floor=["Workshop Prototype", CRAWLER.name, "Buzzsaw Arm"],
                      compute=10), plain(floor=["Bulwark Frame"]))
    s = pos.state
    do(s, "play", pos[BOMB.name])
    assert powers(s, [pos["Workshop Prototype"], pos[CRAWLER.name], pos["Buzzsaw Arm"], pos["Bulwark Frame"]]) == [
        3, 2, 1, 3]
    do(s, "play", pos["Sparkbot"])
    assert core.effective_power(s, pos["Sparkbot"]) == 2  # it entered later: nothing
    while s.turn == 3:
        end_phases(s)
    assert core.effective_power(s, pos["Workshop Prototype"]) == 2


def test_row_47_the_chassis_that_entered_gets_the_bonus_by_its_printed_cost():
    pos = build(seat("FORGE-Δ", hand=["Sparkbot", "Smelter Frame", "Iron Audit", "Workshop Prototype"],
                     floor=[LINE.name], compute=10), seat("FORGE-Δ"))
    s = pos.state
    result = do(s, "play", pos["Sparkbot"])
    assert effects(result) == [(LINE.name, "power")] and core.effective_power(s, pos["Sparkbot"]) == 3
    play = do(s, "play", pos["Smelter Frame"])  # printed 3; FORGE-Δ makes it 2, and the printed cost is read
    assert [e["paid"] for e in play.events if e["kind"] == "play"] == [2] and effects(play) == []
    do(s, "play", pos["Iron Audit"], targets=(pos["Workshop Prototype"],))  # entering by an effect counts
    assert core.effective_power(s, pos["Workshop Prototype"]) == 3
    while s.turn == 3:
        end_phases(s)
    assert core.effective_power(s, pos["Sparkbot"]) == 2


# ── Rows 48 and 49 ───────────────────────────────────────────────────────────


def test_row_48_a_host_bonus_with_a_keyword_condition_reaches_only_a_synchronize_host():
    pos = build(plain(floor=[{"card": CRAWLER.name, "parts": [LANCE.name]},
                             {"card": "Workshop Prototype", "parts": [LANCE.name]}, LANCE.name]), plain())
    s = pos.state
    assert powers(s, [pos[CRAWLER.name], pos["Workshop Prototype"], pos[f"{LANCE.name}#3"]]) == [1 + 3, 2 + 2, 1]


def test_row_49_the_part_attached_core_gains_scrap_without_asking_up_to_the_cap():
    pos = build(seat(MIRTH_CORE.name, hand=["Buzzsaw Arm"], floor=["Workshop Prototype"], scrap=10), seat(PLAIN))
    s = pos.state
    result = do(s, "play", pos["Buzzsaw Arm"], placement=pos["Workshop Prototype"])
    assert "choice" not in [e["kind"] for e in result.events] and core.pending(s).kind == "main"
    assert [e["gained"] for e in result.events if e["kind"] == "scrap"] == [0] and s.seats["p1"].scrap == 10
