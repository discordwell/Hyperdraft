"""The rules CLK-6 adds to the Clankers core (src/engine/clankers_core.py), rows 51 to 70 of its brief.

Every effect happens through `apply` or the automatic steps, on positions built with
tests/cards/clankers/core_setup.py. The cards here are test-only, put in the catalog for the length of a test,
with the shapes the BULWARK cards use; the BULWARK cards' own tests are tests/cards/clankers/test_clankers_cards_bulwark_*.
"""
from __future__ import annotations

import pytest

from src.engine import clankers_core as core
from tests.cards.clankers.core_setup import build, do, end_phases, find, seat, zone

PLAIN = "Plain Core"
E, C, K = core.Effect, core.Condition, core.Keyword
EOT = core.UNTIL_END_OF_TURN
ARMOR_2 = (K(core.ARMOR_KEYWORD, 2),)
EXHAUSTED = lambda n: core.Check(core.IF_CONTROL, core.ADD_ON, n=n, exhausted=True)  # noqa: E731


def _chassis(name, power, integrity, *effects, cost=2, w=1, a=2):
    return core.Card(name, core.CHASSIS, "test", cost=cost, power=power, integrity=integrity, weapon_slots=w,
                     add_on_slots=a, effects=effects)


def _weapon(name, power_bonus, *effects, cost=1):
    return core.Card(name, core.WEAPON, "test", cost=cost, power_bonus=power_bonus, slot_cost=1, effects=effects)


def _add_on(name, integrity_bonus, *effects, cost=1, keywords=()):
    return core.Card(name, core.ADD_ON, "test", cost=cost, integrity_bonus=integrity_bonus, keywords=keywords,
                     effects=effects)


def _other(name, kind, *effects, cost=1):
    return core.Card(name, kind, "test", cost=cost, effects=effects)


# Test-only cards with the shapes the BULWARK cards use.
WALL_CORE = core.Card("Test Wall Core", core.CORE, "test", core_integrity=27, effects=(
    E(core.END_OF_YOUR_TURN, core.GAIN_SCRAP, 1, check=EXHAUSTED(3), then=core.CORE_INTEGRITY, then_n=1),))
SERGEANT = _chassis("Test Sergeant", 2, 5, E(core.END_OF_YOUR_TURN, core.CORE_INTEGRITY, 1, check=EXHAUSTED(2)))
PLATE = _add_on("Test Plate", 1)  # a plain add-on
LINING = _add_on("Test Lining", 3, E(core.STATIC, core.POWER, 1, applies=core.HOST,
                                     check=core.Check(core.IF_HOST_PARTS, core.ADD_ON, n=3, exhausted=True)),
                 keywords=ARMOR_2)
HIDE = _add_on("Test Hide", 3, keywords=ARMOR_2)
BATON = _weapon("Test Baton", 2, E(core.HOST_BLOCKS, core.POWER, 1, applies=core.SELF, duration=EOT))
RIG = _add_on("Test Rig", 2, E(core.HOST_BLOCKS, core.DRAW, 1))
SLEEVE = _add_on("Test Sleeve", 2, E(core.HOST_BLOCKS, core.HOST_SHIELD, 1))
WATCHPOST = _weapon("Test Watchpost", 2, E(core.STATIC, core.CANT_ATTACK, applies=core.HOST),
                    E(core.HOST_BLOCKS, core.HOST_SHIELD, 2))
STUNNER = _weapon("Test Stunner", 1, E(core.ACTIVATED, core.CANT_ATTACK, cost=core.Cost(compute=1, exhaust_host=True),
                                       targets=(core.Target((core.CHASSIS,), whose=core.THEIRS),)))
WRENCH = _weapon("Test Wrench", 1, E(core.ACTIVATED, core.READY_ADD_ON, cost=core.Cost(compute=1, exhaust_host=True)))
BAFFLE = _other("Test Baffle", core.STRUCTURE, E(core.STATIC, core.ATTACK_TAX, 1,
                                                 condition=C(kind=core.CHASSIS, min_power=4)))
LIEUTENANT = _chassis("Test Lieutenant", 4, 4, E(core.UNBLOCKED, core.DAMAGE_CORE, 1))
MORTAR = _weapon("Test Mortar", 3, E(core.HOST_UNBLOCKED, core.DAMAGE_CORE, 2))
CANNON = _weapon("Test Cannon", 4, E(core.HOST_UNBLOCKED, core.SCRAP_THEIR_TOP, 1))
PROTOCOL = _other("Test Protocol", core.TRANSIENT, E(core.PRICE, core.PLAY_ONLY_IF, check=core.Check(core.IF_DEATHCLOCK)),
                  E(core.RESOLVES, core.EXTRA_TICK, 1))
WALKER = _chassis("Test Walker", 3, 6, E(core.CHASSIS_DESTROYED, core.ADD_COUNTER, 2, counter=core.COUNTER_INTEGRITY,
                                        condition=C(other=True)))
TELEMETRY = _other("Test Telemetry", core.STRUCTURE, E(core.END_OF_YOUR_TURN, core.BOOT_COMPUTE, 1,
                                                       check=core.Check(core.IF_PLAYED_NONE, core.TRANSIENT)))
BUS = _other("Test Bus", core.STRUCTURE, E(core.PRICE, core.DISCOUNT, 1, applies=core.YOURS, floor=0,
                                           condition=C(kind=core.PART, first_each_turn=True)))
REPAIR = _other("Test Repair", core.TRANSIENT, E(core.RESOLVES, core.READY_ADD_ON, 2))
BASTION = _chassis("Test Bastion", 1, 6, E(core.ACTIVATED, core.READY_ADD_ON, cost=core.Cost(scrap=1),
                                          condition=C(on_this=True)), a=4)
BENCH = _other("Test Bench", core.STRUCTURE, E(core.ACTIVATED, core.ATTACH_PART,
                                               cost=core.Cost(scrap=1, phase=core.REASSEMBLE)))
RECALL = _other("Test Recall", core.TRANSIENT, E(core.RESOLVES, core.PUT_ONTO_FLOOR, exhausted=True,
                                                 targets=(core.Target((core.ADD_ON,), zone=core.SCRAP_HEAP),)))
PLATING = _add_on("Test Plating", 2, E(core.ABSORBS, core.DAMAGE_SOURCE, 1), keywords=ARMOR_2)
WHIP = _weapon("Test Whip", 2, E(core.HOST_ATTACKS, core.MAY_EXHAUST, then=core.COMBAT_DAMAGE, then_n=1))
ALL = (WALL_CORE, SERGEANT, PLATE, LINING, HIDE, BATON, RIG, SLEEVE, WATCHPOST, STUNNER, WRENCH, BAFFLE, LIEUTENANT,
       MORTAR, CANNON, PROTOCOL, WALKER, TELEMETRY, BUS, REPAIR, BASTION, BENCH, RECALL, PLATING, WHIP)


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


def stats(state: core.State, oid: str) -> tuple[int, int]:
    return core.effective_power(state, oid), core.effective_integrity(state, oid)


def attack(pos, attackers, blocks=None) -> core.Result:
    """p1 attacks with `attackers` (labels); p2 blocks as `blocks` says ({attacker: blocker}). The last result."""
    s = pos.state
    for label in attackers:
        do(s, "declare_attacker", pos[label])
    result = do(s, "confirm_attack")
    if core.pending(s) is not None and core.pending(s).kind == "block":
        for a, b in (blocks or {}).items():
            do(s, "declare_blocker", pos[b], targets=(pos[a],))
        result = do(s, "confirm_blocks")
    return result


def to_turn(state: core.State, turn: int) -> None:
    while state.turn < turn:
        end_phases(state)


def to_main(state: core.State, turn: int) -> None:
    """On to the first main decision of `turn`: past its Boot, its refill and its deathclock step."""
    while not (state.turn == turn and core.pending(state).kind == "main"):
        end_phases(state)


def end_of_turn(state: core.State) -> core.Result:
    """Answer the active seat's decisions plainly until its turn has ended; the events of every step, as one."""
    active, events = state.active, []
    while state.active == active and state.result is None:
        p = core.pending(state)
        plain_kind = {"main": "end_phase", "refill": "take_refill", "attack": "confirm_attack",
                      "block": "confirm_blocks"}
        result = (core.apply(state, core.legal_actions(state, p.seat)[0]) if p.kind == "choice"
                  else do(state, plain_kind[p.kind]))
        events += result.events
    return core.Result(True, "", tuple(events))


# ── Row 51: exhausted add-ons keep their bonuses ─────────────────────────────


def test_row_51_armor_never_leaves_its_host_weaker_than_without_it():
    """The brief's four cases: armor that fires leaves its host at its full numbers, and alive."""
    pos = build(plain(floor=["Heavy Assembly"]), plain(floor=[{"card": "Workshop Prototype", "parts": [HIDE.name]}]),
                turn=5, phase=core.ATTACK)
    attack(pos, ["Heavy Assembly"], {"Heavy Assembly": "Workshop Prototype"})
    s, proto = pos.state, pos["Workshop Prototype"]
    assert zone(s, proto) == core.FLOOR and s.objects[pos[HIDE.name]].exhausted
    assert s.objects[proto].damage == 3 and stats(s, proto) == (2, 6)
    pos = build(plain(floor=["Sparkbot"]), plain(floor=[{"card": "Vault Chassis", "damage": 8, "parts": [LINING.name]}]),
                turn=5, phase=core.ATTACK)
    attack(pos, ["Sparkbot"], {"Sparkbot": "Vault Chassis"})
    s, vault = pos.state, pos["Vault Chassis"]
    assert zone(s, vault) == core.FLOOR and s.objects[vault].damage == 8 and stats(s, vault) == (2, 10)


def test_row_51_an_exhausted_add_on_keeps_its_statics_but_gives_no_armor(monkeypatch):
    shell = _add_on("Test Shell", 2, E(core.STATIC, core.POWER, 1, applies=core.HOST))
    monkeypatch.setitem(core.catalog(), shell.name, shell)
    pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [{"card": shell.name, "exhausted": True},
                                                                      {"card": HIDE.name, "exhausted": True}]}]),
                plain(floor=["Recoil Mount"]), turn=4)
    s, proto = pos.state, pos["Workshop Prototype"]
    assert stats(s, proto) == (2 + 1, 3 + 2 + 3)  # the exhausted Shell's +1 power and +2, the exhausted Hide's +3
    result = do(s, "activate", pos["Recoil Mount"], targets=(proto,))  # p2's turn
    assert [e for e in result.events if e["kind"] == "prevent"] == []  # exhausted: no armor
    assert s.objects[proto].damage == 1


# ── Row 52: counting exhausted add-ons ───────────────────────────────────────


def test_row_52_exhausted_add_ons_are_counted_solo_and_attached_at_the_end_of_the_turn():
    def end_turn(floor):
        pos = build(plain(floor=[SERGEANT.name] + floor, integrity=20), plain())
        return pos.state, end_of_turn(pos.state)

    one = [{"card": PLATE.name, "exhausted": True}]
    two_solo_and_attached = [{"card": PLATE.name, "exhausted": True},
                             {"card": "Workshop Prototype", "parts": [{"card": PLATE.name, "exhausted": True}]}]
    s, result = end_turn(one)
    assert s.seats["p1"].integrity == 20 and effects(result) == []
    s, result = end_turn(two_solo_and_attached)
    assert s.seats["p1"].integrity == 21 and effects(result) == [(SERGEANT.name, "core_integrity")]


def test_row_52_its_host_count_includes_the_lining_itself():
    def lined(exhausted):
        parts = [{"card": LINING.name, "exhausted": exhausted[0]}, {"card": PLATE.name, "exhausted": exhausted[1]},
                 {"card": PLATE.name, "exhausted": exhausted[2]}]
        pos = build(plain(floor=[{"card": "Vault Chassis", "parts": parts}, {"card": PLATE.name, "exhausted": True}]),
                    plain())
        return core.effective_power(pos.state, pos["Vault Chassis"])

    assert lined((False, True, True)) == 2  # 2 of its host's 3 exhausted; the solo exhausted Plate is not on its host
    assert lined((True, True, True)) == 3  # the Lining's own armor fired: it counts itself
    pos = build(plain(floor=["Sparkbot"]), plain(floor=[{"card": "Vault Chassis", "parts": [
        LINING.name, {"card": PLATE.name, "exhausted": True}, {"card": PLATE.name, "exhausted": True}]}]),
        turn=5, phase=core.ATTACK)
    attack(pos, ["Sparkbot"], {"Sparkbot": "Vault Chassis"})
    assert core.effective_power(pos.state, pos["Vault Chassis"]) == 3  # its own armor met its condition


def test_row_52_and_53_the_core_gains_scrap_and_integrity_with_3_exhausted():
    pos = build(seat(WALL_CORE.name, floor=[{"card": PLATE.name, "exhausted": True}] * 3, integrity=20), plain())
    s = pos.state
    result = end_of_turn(s)
    assert (s.seats["p1"].scrap, s.seats["p1"].integrity) == (1, 21)
    assert [e for e in result.events if e["kind"] == "integrity"] == [
        {"kind": "integrity", "seat": "p1", "gained": 1, "card": WALL_CORE.name}]


# ── Row 53: the Core's integrity has its printed cap ─────────────────────────


def test_row_53_integrity_at_the_cores_printed_value_does_not_rise_and_writes_no_event():
    pos = build(seat(WALL_CORE.name, floor=[SERGEANT.name] + [{"card": PLATE.name, "exhausted": True}] * 3), plain())
    s = pos.state
    assert s.seats["p1"].integrity == 27
    result = end_of_turn(s)
    assert s.seats["p1"].integrity == 27 and s.seats["p1"].scrap == 1
    assert effects(result) == [(WALL_CORE.name, "gain_scrap")]  # the Sergeant writes nothing
    assert [e for e in result.events if e["kind"] == "integrity"] == []
    under_plain = build(plain(floor=[SERGEANT.name] + [{"card": PLATE.name, "exhausted": True}] * 2, integrity=25),
                        plain())
    end_of_turn(under_plain.state)
    assert under_plain.state.seats["p1"].integrity == 25  # a Sergeant under another Core stops at that Core's


# ── Row 54: "whenever its host blocks" ───────────────────────────────────────


def test_row_54_a_block_trigger_resolves_before_the_damage_and_a_solo_blockers_parts_trigger_nothing():
    pos = build(plain(floor=["Heavy Assembly"]),
                plain(floor=[{"card": "Workshop Prototype", "parts": [BATON.name, RIG.name]}]), turn=5,
                phase=core.ATTACK)
    s = pos.state
    hand = len(s.seats["p2"].hand)
    result = attack(pos, ["Heavy Assembly"], {"Heavy Assembly": "Workshop Prototype"})
    kinds = [e["kind"] for e in result.events]
    assert effects(result) == [(BATON.name, "power"), (RIG.name, "draw")]
    assert kinds.index("effect") < kinds.index("damage")
    damage = [e for e in result.events if e["kind"] == "damage" and e["target"] == pos["Heavy Assembly"]]
    assert damage[0]["amount"] == 2 + 2 + 1 and len(s.seats["p2"].hand) == hand + 1  # the Baton's +1 is in the hit
    solo = build(plain(floor=["Sparkbot"]), plain(floor=[RIG.name]), turn=5, phase=core.ATTACK)
    result = attack(solo, ["Sparkbot"], {"Sparkbot": RIG.name})
    assert effects(result) == []


# ── Row 55: a prevention for this combat ─────────────────────────────────────


def test_row_55_shields_first_then_the_combat_prevention_then_armor_and_it_ends_with_the_combat():
    pos = build(plain(floor=["Apex Hulk"]),
                plain(floor=[{"card": "Vault Chassis", "counters": {core.COUNTER_SHIELD: 1},
                              "parts": [WATCHPOST.name, HIDE.name]}]), turn=5, phase=core.ATTACK)
    s = pos.state
    result = attack(pos, ["Apex Hulk"], {"Apex Hulk": "Vault Chassis"})
    prevents = [(e["by"], e["amount"]) for e in result.events if e["kind"] == "prevent"]
    assert prevents == [("shield", 1), ("host_shield", 2), ("armor", 2)]
    assert s.objects[pos["Vault Chassis"]].damage == 7 - 1 - 2 - 2
    assert [t for t in s.temps if t.stat == core.HOST_SHIELD] == []  # used up, and the combat is over
    left = build(plain(floor=["Sparkbot"]), plain(floor=[{"card": "Vault Chassis", "parts": [WATCHPOST.name]}]),
                 turn=5, phase=core.ATTACK)
    attack(left, ["Sparkbot"], {"Sparkbot": "Vault Chassis"})  # 2 of the 2 prevented, none left over
    assert left.state.objects[left["Vault Chassis"]].damage == 0
    assert [t for t in left.state.temps if t.stat == core.HOST_SHIELD] == []


# ── Row 56: can't attack ─────────────────────────────────────────────────────


def test_row_56_a_unit_that_cant_attack_is_offered_disabled_and_a_seat_with_only_it_skips_combat():
    pos = build(plain(floor=[{"card": "Heavy Assembly", "parts": [WATCHPOST.name]}, "Workshop Prototype"]), plain(),
                turn=5, phase=core.ATTACK)
    act = find(pos.state, "declare_attacker", pos["Heavy Assembly"])
    assert act.disabled_reason == f"Can't attack: {WATCHPOST.name}"
    assert core.apply(pos.state, act) == core.Result(False, act.disabled_reason)
    assert find(pos.state, "declare_attacker", pos["Workshop Prototype"]).disabled_reason is None
    only = build(plain(floor=[{"card": "Heavy Assembly", "parts": [WATCHPOST.name]}]), plain(), turn=5)
    result = do(only.state, "end_phase")
    assert [e["kind"] for e in result.events][-1] == "combat_skipped" and only.state.phase == core.REASSEMBLE


def test_row_56_the_stunner_mark_lasts_through_the_opponents_next_turn_and_no_longer():
    pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [STUNNER.name]}]),
                plain(floor=["Heavy Assembly", "Sparkbot"]), turn=5)
    s, heavy = pos.state, pos["Heavy Assembly"]
    result = do(s, "activate", pos[STUNNER.name], targets=(heavy,))
    assert effects(result) == [(STUNNER.name, "cant_attack")] and s.objects[pos["Workshop Prototype"]].exhausted
    assert s.seats["p1"].compute == 8 - 1
    to_turn(s, 6)
    while core.pending(s).kind != "attack":
        end_phases(s)
    assert s.active == "p2"
    assert find(s, "declare_attacker", heavy).disabled_reason == f"Can't attack this turn: {STUNNER.name}"
    assert find(s, "declare_attacker", pos["Sparkbot"]).disabled_reason is None
    to_turn(s, 8)
    while core.pending(s).kind != "attack":
        end_phases(s)
    assert find(s, "declare_attacker", heavy).disabled_reason is None
    assert [t for t in s.temps if t.stat == core.CANT_ATTACK] == []


def test_row_56_the_mark_resets_when_the_unit_leaves_the_floor(monkeypatch):
    bounce = _other("Test Bounce", core.TRANSIENT, E(core.RESOLVES, core.RETURN_TO_HAND,
                                                     targets=(core.Target((core.CHASSIS,)),)))
    monkeypatch.setitem(core.catalog(), bounce.name, bounce)
    pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [STUNNER.name]}]),
                plain(hand=[bounce.name], floor=["Heavy Assembly"]), turn=5)
    s, heavy = pos.state, pos["Heavy Assembly"]
    do(s, "activate", pos[STUNNER.name], targets=(heavy,))
    assert [t.obj for t in s.temps if t.stat == core.CANT_ATTACK] == [heavy]
    to_main(s, 6)
    do(s, "play", pos[bounce.name], targets=(heavy,))
    assert zone(s, heavy) == core.HAND and [t for t in s.temps if t.obj == heavy] == []


# ── Row 57: "exhaust its host" as a cost ─────────────────────────────────────


def test_row_57_exhaust_its_host_is_refused_solo_and_with_the_host_exhausted():
    pos = build(plain(floor=[STUNNER.name, {"card": "Workshop Prototype", "exhausted": True, "parts": [STUNNER.name]},
                             {"card": "Sparkbot", "parts": [{"card": PLATE.name, "exhausted": True}]},
                             {"card": "Embankment", "parts": [WRENCH.name]}]),
                plain(floor=["Heavy Assembly"]))
    s = pos.state
    assert find(s, "activate", pos[STUNNER.name]).disabled_reason == "Not attached to a chassis"
    assert find(s, "activate", pos[f"{STUNNER.name}#2"]).disabled_reason == "Its host is exhausted"
    poor = build(plain(floor=[{"card": "Workshop Prototype", "parts": [STUNNER.name]}], compute=0),
                 plain(floor=["Heavy Assembly"]))
    act = find(poor.state, "activate", poor[STUNNER.name])
    assert act.disabled_reason == "Costs 1 compute, you have 0" and not poor.state.objects[poor["Workshop Prototype"]].exhausted


# ── Row 58: the attack tax ───────────────────────────────────────────────────


def test_row_58_one_and_two_baffles_tax_a_big_attacker_and_a_small_one_and_a_solo_part_pay_nothing():
    def taxed(baffles, compute=8):
        pos = build(plain(floor=["Heavy Assembly", "Bulwark Frame", "Buzzsaw Arm"], compute=compute),
                    plain(floor=[BAFFLE.name] * baffles), turn=5, phase=core.ATTACK)
        return pos

    one = taxed(1)
    s = one.state
    act = find(s, "declare_attacker", one["Heavy Assembly"])
    assert (act.label, act.disabled_reason) == ("Attack with Heavy Assembly, paying 1 compute", None)
    result = do(s, "declare_attacker", one["Heavy Assembly"])
    assert s.seats["p1"].compute == 7
    assert [e for e in result.events if e["kind"] == "attack_tax"] == [
        {"kind": "attack_tax", "seat": "p1", "obj": one["Heavy Assembly"], "paid": 1, "cards": [BAFFLE.name]}]
    do(s, "declare_attacker", one["Bulwark Frame"])  # 3 power: no tax
    do(s, "declare_attacker", one["Buzzsaw Arm"])  # a solo part: no tax
    assert s.seats["p1"].compute == 7
    two = taxed(2)
    do(two.state, "declare_attacker", two["Heavy Assembly"])
    assert two.state.seats["p1"].compute == 6


def test_row_58_a_declaration_is_disabled_for_want_of_compute_and_combat_skips_if_none_can_attack():
    pos = build(plain(floor=["Heavy Assembly"], compute=1), plain(floor=[BAFFLE.name, BAFFLE.name]), turn=5,
                phase=core.ATTACK)
    act = find(pos.state, "declare_attacker", pos["Heavy Assembly"])
    assert act.disabled_reason == f"Costs 2 compute to attack ({BAFFLE.name}), you have 1"
    skip = build(plain(floor=["Heavy Assembly"], compute=0), plain(floor=[BAFFLE.name]), turn=5)
    result = do(skip.state, "end_phase")
    assert [e["kind"] for e in result.events][-1] == "combat_skipped"


# ── Rows 59 and 60: unblocked attacks and damage to the Core ─────────────────


def test_row_59_and_60_unblocked_damage_to_the_core_comes_after_the_hit_and_names_its_card():
    pos = build(plain(floor=[LIEUTENANT.name, {"card": "Workshop Prototype", "parts": [MORTAR.name]}]),
                plain(integrity=20), turn=5, phase=core.ATTACK)
    s = pos.state
    result = attack(pos, [LIEUTENANT.name, "Workshop Prototype"])
    damage = [(e["card"], e["amount"], e["cause"]) for e in result.events if e["kind"] == "damage"]
    assert damage == [(LIEUTENANT.name, 4, "combat"), ("Workshop Prototype", 5, "combat"),
                      (LIEUTENANT.name, 1, LIEUTENANT.name), (MORTAR.name, 2, MORTAR.name)]
    assert s.seats["p2"].integrity == 20 - 4 - 5 - 1 - 2
    blocked = build(plain(floor=[LIEUTENANT.name]), plain(floor=["Vault Chassis"]), turn=5, phase=core.ATTACK)
    result = attack(blocked, [LIEUTENANT.name], {LIEUTENANT.name: "Vault Chassis"})
    assert effects(result) == []
    lethal = build(plain(floor=[LIEUTENANT.name]), plain(integrity=5), turn=5, phase=core.ATTACK)
    attack(lethal, [LIEUTENANT.name])
    assert core.outcome(lethal.state) == core.Outcome("p1", LIEUTENANT.name, 5)


# ── Row 61: your opponent's top card to their scrap heap ─────────────────────


def test_row_61_the_top_card_goes_and_an_emptied_library_starts_the_deathclock_at_its_next_step():
    pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [CANNON.name]}]),
                plain(library=["Sparkbot"] * 6), turn=5, phase=core.ATTACK)
    s = pos.state
    result = attack(pos, ["Workshop Prototype"])
    assert effects(result) == [(CANNON.name, "scrap_their_top")]
    assert len(s.seats["p2"].library) == 5 and [s.objects[o].card for o in s.seats["p2"].scrap_heap] == ["Sparkbot"]
    assert s.deathclock is None
    result = do(s, "end_phase")  # p2's turn: Boot, then the refill decision
    do(s, "take_refill") if core.pending(s).kind == "refill" else None
    assert s.deathclock == 0


# ── Row 62: Burnout ──────────────────────────────────────────────────────────


def test_row_62_disabled_before_the_deathclock_then_the_next_tick_doubles_on_the_opponent_only():
    early = build(plain(hand=[PROTOCOL.name]), plain())
    assert find(early.state, "play", early[PROTOCOL.name]).disabled_reason == "Only if the deathclock has started"
    pos = build(plain(hand=[PROTOCOL.name]), plain(), deathclock=1)
    s = pos.state
    do(s, "play", pos[PROTOCOL.name])
    marks = [t for t in s.temps if t.stat == core.EXTRA_TICK]
    assert [(t.obj, t.n, t.source) for t in marks] == [(s.seats["p2"].core, 1, PROTOCOL.name)]
    p1, p2 = s.seats["p1"].integrity, s.seats["p2"].integrity
    to_main(s, 4)  # p2's turn: the tick deals 4 to each Core, and 4 once more to p2's
    assert (s.seats["p1"].integrity, s.seats["p2"].integrity) == (p1 - 4, p2 - 8)
    assert [t for t in s.temps if t.stat == core.EXTRA_TICK] == []
    to_main(s, 5)
    assert (s.seats["p1"].integrity, s.seats["p2"].integrity) == (p1 - 12, p2 - 16)  # then single again


def test_row_62_two_protocols_before_a_tick_add_one_each():
    pos = build(plain(hand=[PROTOCOL.name, PROTOCOL.name], integrity=30), plain(integrity=30), deathclock=0)
    s = pos.state
    do(s, "play", pos[PROTOCOL.name])
    do(s, "play", pos[f"{PROTOCOL.name}#2"])
    to_main(s, 4)
    assert (s.seats["p1"].integrity, s.seats["p2"].integrity) == (30 - 2, 30 - 6)


# ── Row 63: whenever another chassis of yours is destroyed ───────────────────


def test_row_63_the_walker_grows_when_another_dies_and_gets_nothing_when_it_dies_in_the_same_step():
    pos = build(plain(floor=[WALKER.name, {"card": "Sparkbot", "label": "spark"}, "Recoil Mount"]), plain())
    s = pos.state
    result = do(s, "activate", pos["Recoil Mount"], targets=(pos["spark"],))
    assert effects(result)[-1] == (WALKER.name, "add_counter")
    assert s.objects[pos[WALKER.name]].counters == {core.COUNTER_INTEGRITY: 2} and stats(s, pos[WALKER.name]) == (3, 8)
    both = build(plain(floor=["Apex Hulk", "Heavy Assembly"]),
                 plain(floor=[{"card": WALKER.name, "damage": 5}, {"card": "Sparkbot", "label": "spark"}]),
                 turn=5, phase=core.ATTACK)
    result = attack(both, ["Apex Hulk", "Heavy Assembly"], {"Apex Hulk": WALKER.name, "Heavy Assembly": "spark"})
    assert zone(both.state, both[WALKER.name]) == core.SCRAP_HEAP
    assert [e for e in result.events if e["kind"] == "effect" and e["card"] == WALKER.name] == []  # nor an event


# ── Row 64: compute at your next Boot ────────────────────────────────────────


def test_row_64_telemetry_gives_compute_at_the_next_boot_above_the_cap_and_not_after_a_transient():
    pos = build(plain(floor=[TELEMETRY.name]), plain(), turn=13)
    s = pos.state
    to_turn(s, 15)
    assert s.active == "p1" and s.seats["p1"].compute == core.COMPUTE_CAP + 1
    assert [t for t in s.temps if t.stat == core.BOOT_COMPUTE] == []
    played = build(plain(hand=["Forge Stoke"], floor=[TELEMETRY.name]), plain(), turn=13)
    do(played.state, "play", played["Forge Stoke"])
    to_turn(played.state, 15)
    assert played.state.seats["p1"].compute == core.COMPUTE_CAP


# ── Row 65: the first part each turn ─────────────────────────────────────────


def test_row_65_the_first_part_each_turn_weapon_or_add_on_costs_less():
    pos = build(plain(hand=["Bolt-Driver Mk-II", "Reinforced Plating", "Workshop Prototype"], floor=[BUS.name],
                      compute=10), plain())
    s = pos.state
    assert [core.price(s, "p1", pos[n]) for n in ("Bolt-Driver Mk-II", "Reinforced Plating", "Workshop Prototype")] \
        == [1, 1, 2]
    result = do(s, "play", pos["Reinforced Plating"])
    assert [e for e in result.events if e["kind"] == "play"][0]["discounts"] == [BUS.name]
    assert core.price(s, "p1", pos["Bolt-Driver Mk-II"]) == 2  # an add-on was the first part


# ── Row 66: ready up to 2 ────────────────────────────────────────────────────


def test_row_66_ready_up_to_2_with_1_2_and_3_exhausted_add_ons():
    def repair(n):
        pos = build(plain(hand=[REPAIR.name], floor=[{"card": "Vault Chassis", "parts": [
            {"card": PLATE.name, "exhausted": True}] * n}]), plain())
        return pos, do(pos.state, "play", pos[REPAIR.name])

    for n in (1, 2):
        pos, result = repair(n)
        assert core.pending(pos.state).kind == "main"  # asked nothing
        assert [e["readied"] for e in result.events if e["kind"] == "effect"] == [PLATE.name] * n
        assert not any(pos.state.objects[p].exhausted for p in pos.state.objects[pos["Vault Chassis"]].parts)
    pos, _ = repair(3)
    s = pos.state
    assert core.pending(s).kind == "choice"
    plates = [pos[PLATE.name], pos[f"{PLATE.name}#2"], pos[f"{PLATE.name}#3"]]
    acts = core.legal_actions(s, "p1")
    assert [a.targets for a in acts] == [(plates[0], plates[1]), (plates[0], plates[2]), (plates[1], plates[2])]
    assert acts[0].label == f"Ready {PLATE.name} on Vault Chassis and {PLATE.name} on Vault Chassis"
    core.apply(s, acts[2])
    assert [s.objects[p].exhausted for p in plates] == [True, False, False]


# ── Rows 67 and 68: readying and attaching as abilities ──────────────────────


def test_row_67_ready_an_add_on_attached_to_this_and_disabled_with_none():
    pos = build(plain(floor=[{"card": BASTION.name, "parts": [{"card": PLATE.name, "exhausted": True}, PLATE.name]},
                             {"card": PLATE.name, "label": "solo", "exhausted": True}], scrap=1), plain())
    s = pos.state
    result = do(s, "activate", pos[BASTION.name])
    assert effects(result) == [(BASTION.name, "ready_add_on")] and not s.objects[pos[PLATE.name]].exhausted
    assert s.seats["p1"].scrap == 0 and s.objects[pos["solo"]].exhausted
    s.seats["p1"].scrap = 1
    assert find(s, "activate", pos[BASTION.name]).disabled_reason == "No exhausted add-on attached to this"


def test_row_68_an_attach_with_no_pair_is_disabled_so_no_scrap_is_paid():
    pos = build(plain(floor=[BENCH.name, "Embankment", "Buzzsaw Arm"], scrap=2), plain(), phase=core.REASSEMBLE)
    s = pos.state
    act = find(s, "activate", pos[BENCH.name])
    assert act.disabled_reason == "No solo part of yours has a chassis of yours with room"
    assert core.apply(s, act) == core.Result(False, act.disabled_reason) and s.seats["p1"].scrap == 2
    room = build(plain(floor=[BENCH.name, "Workshop Prototype", "Buzzsaw Arm"], scrap=2), plain(),
                 phase=core.REASSEMBLE)
    do(room.state, "activate", room[BENCH.name])
    assert room.state.objects[room["Buzzsaw Arm"]].host == room["Workshop Prototype"]
    assert room.state.seats["p1"].scrap == 1


# ── Row 69: an add-on from the scrap heap ────────────────────────────────────


def test_row_69_an_add_on_card_from_the_scrap_heap_enters_solo_and_exhausted():
    pos = build(plain(hand=[RECALL.name], scrap_heap=[HIDE.name, "Sparkbot"]), plain())
    s = pos.state
    play = find(s, "play", pos[RECALL.name])
    assert play.targets == (pos[HIDE.name],)
    do(s, "play", pos[RECALL.name], targets=(pos[HIDE.name],))
    hide = s.objects[pos[HIDE.name]]
    assert (hide.zone, hide.host, hide.exhausted) == (core.FLOOR, None, True)
    none = build(plain(hand=[RECALL.name], scrap_heap=["Sparkbot"]), plain())
    assert find(none.state, "play", none[RECALL.name]).disabled_reason == "No add-on card in your scrap heap"


# ── Row 70: the unit that dealt it ───────────────────────────────────────────


def test_row_70_riot_plating_hits_the_attacker_and_nothing_when_a_transient_dealt_the_damage():
    pos = build(plain(floor=["Apex Hulk"]), plain(floor=[{"card": "Embankment", "parts": [PLATING.name]}]), turn=5,
                phase=core.ATTACK)
    s = pos.state
    result = attack(pos, ["Apex Hulk"], {"Apex Hulk": "Embankment"})
    assert effects(result) == [(PLATING.name, "damage_source")]
    assert s.objects[pos["Apex Hulk"]].damage == 1 + 1  # the Embankment's 1 and the Plating's 1
    burn = build(plain(hand=["Scrap Salvo"], scrap=3), plain(floor=[{"card": "Embankment", "parts": [PLATING.name]}]))
    result = do(burn.state, "play", burn["Scrap Salvo"], targets=(burn["Embankment"],))
    assert [e["kind"] for e in result.events].count("prevent") == 1
    assert effects(result) == [("Scrap Salvo", "deal_damage")]  # the Plating's trigger does nothing, and says nothing


# ── Containment Whip's choice ────────────────────────────────────────────────


def test_a_may_exhaust_asks_nothing_first_then_each_ready_add_on_and_adds_combat_damage():
    pos = build(plain(floor=[{"card": "Workshop Prototype", "parts": [WHIP.name, PLATE.name]},
                             {"card": PLATE.name, "label": "solo"}]), plain(integrity=20), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    do(s, "confirm_attack")
    assert core.pending(s) == core.Pending("p1", "choice")
    assert labels(s) == ["Exhaust nothing", f"Exhaust {PLATE.name} on Workshop Prototype", f"Exhaust {PLATE.name} (solo)"]
    result = choose(s, f"Exhaust {PLATE.name} (solo)")
    assert s.objects[pos["solo"]].exhausted and s.seats["p2"].integrity == 20 - (2 + 2 + 1)
    assert effects(result)[0] == (WHIP.name, "may_exhaust")
    nothing = build(plain(floor=[{"card": "Workshop Prototype", "parts": [WHIP.name, PLATE.name]}]),
                    plain(integrity=20), turn=5, phase=core.ATTACK)
    do(nothing.state, "declare_attacker", nothing["Workshop Prototype"])
    do(nothing.state, "confirm_attack")
    choose(nothing.state, "Exhaust nothing")
    assert nothing.state.seats["p2"].integrity == 20 - 4 and not nothing.state.objects[nothing[PLATE.name]].exhausted
