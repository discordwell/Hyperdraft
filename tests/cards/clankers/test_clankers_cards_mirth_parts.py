"""The MIRTH weapons and add-ons, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, labels, seat, zone

MIRTH = "src.cards.clankers.CLAN.data.mirth"
SELF_MOBILE_SHA = "52a03dc3944a9419c71f83fe8e2b40c9f1722deb2ae23d7905465ba1a7fd952b"
DRAW_WITH_3_SHA = "51226b492b5f1760bb45a10270200c5815941270122da15efad63a7c72b9a3cf"


def stats(state: core.State, oid: str) -> tuple[int, int]:
    return core.effective_power(state, oid), core.effective_integrity(state, oid)


def attack(pos, attacker: str, blocker: str | None = None) -> core.Result:
    """p1 attacks with `attacker`; p2 blocks with `blocker` or not. The result of the step that deals the damage."""
    s = pos.state
    do(s, "declare_attacker", pos[attacker])
    result = do(s, "confirm_attack")
    if core.pending(s) is not None and core.pending(s).kind == "block":
        if blocker:
            do(s, "declare_blocker", pos[blocker], targets=(pos[attacker],))
        result = do(s, "confirm_blocks")
    return result


def solo_and_attached(name: str) -> tuple[tuple[int, int], tuple[int, int], int]:
    """A solo `name` and one on a Workshop Prototype (a 2/3): the solo numbers, the host's, and what the solo part
    dealt when it attacked unblocked (exhausted by then)."""
    pos = build(seat(floor=[name, {"card": "Workshop Prototype", "parts": [name]}]), seat(), turn=5,
                phase=core.ATTACK)
    s = pos.state
    numbers = stats(s, pos[name]), stats(s, pos["Workshop Prototype"])
    with play(Probe(s)):
        result = attack(pos, name)
    assert s.objects[pos[name]].exhausted
    return numbers[0], numbers[1], sum(e["amount"] for e in result.events if e["kind"] == "damage")


# ── Self-Mobile parts ────────────────────────────────────────────────────────


@card_test(MIRTH, "Scout Drone", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_scout_drone_is_a_3_2_solo_and_gives_2_power_attached():
    assert solo_and_attached("Scout Drone") == ((3, 2), (4, 3), 3)  # a weapon gives its host no integrity


@card_test(MIRTH, "Joybuzzer", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_joybuzzer_is_a_2_1_solo():
    assert solo_and_attached("Joybuzzer") == ((2, 1), (3, 3), 2)


@card_test(MIRTH, "Stinger Pack", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_stinger_pack_is_a_2_1_solo():
    assert solo_and_attached("Stinger Pack") == ((2, 1), (3, 3), 2)


@card_test(MIRTH, "Magenta Coil", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_magenta_coil_is_a_4_2_solo():
    assert solo_and_attached("Magenta Coil") == ((4, 2), (5, 3), 4)


@card_test(MIRTH, "Spark Whip", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_spark_whip_is_a_3_1_solo():
    assert solo_and_attached("Spark Whip") == ((3, 1), (4, 3), 3)


@card_test(MIRTH, "Tickle-Saw", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_tickle_saw_is_a_4_1_solo():
    assert solo_and_attached("Tickle-Saw") == ((4, 1), (5, 3), 4)


@card_test(MIRTH, "Affection Module", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_affection_module_is_a_2_2_solo_and_gives_1_1_attached():
    assert solo_and_attached("Affection Module") == ((2, 2), (3, 4), 2)


def test_affection_module_is_named_like_no_card_of_the_old_set():
    """Row 50: the old engine names this add-on and a Core "Affection.exe"; the core keys cards by name."""
    from src.cards.clankers.CLAN import CLAN_CARDS  # the old set's names, read here only

    assert "Affection Module" not in {c.name for c in CLAN_CARDS.values()}
    assert core.card_named("Affection.exe").kind == core.CORE and core.card_named("Affection Module").kind == core.ADD_ON


@card_test(MIRTH, "Joybuzzer Sleeve", text_sha=SELF_MOBILE_SHA)
@covers("Self-Mobile.")
def test_joybuzzer_sleeve_attacks_solo_and_deals_2_though_exhausted():
    """Row 40: an attacker is exhausted before it deals damage; a solo Self-Mobile add-on keeps its bonuses."""
    assert solo_and_attached("Joybuzzer Sleeve") == ((2, 1), (3, 3), 2)


@card_test(MIRTH, "Curiosity Routine", text_sha="95c5a3237d1148f328c837961cef42d9eeb78eca3158cb4aa4256b4d221f32e4")
@covers("Self-Mobile.", "Whenever this is attached to a chassis, you may attach another solo part of yours to a "
                        "chassis of yours with room for it.")
def test_curiosity_routine_attached_asks_to_attach_another_solo_part():
    pos = build(seat("MIRTHBOT-1", hand=["Curiosity Routine"], floor=["Joyful Walker", "Crowd Marcher", "Joybuzzer"]),
                seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Curiosity Routine"], placement=pos["Joyful Walker"])
        assert labels(s) == ["Attach nothing", "Attach Joybuzzer to Joyful Walker", "Attach Joybuzzer to Crowd Marcher"]
        choose(s, "Attach Joybuzzer to Crowd Marcher")
    assert s.objects[pos["Joybuzzer"]].host == pos["Crowd Marcher"] and s.seats["p1"].scrap == 2  # two attaches
    solo = build(seat(floor=["Curiosity Routine"]), seat())
    assert stats(solo.state, solo["Curiosity Routine"]) == (1, 2)


# ── Parts with an attach trigger ─────────────────────────────────────────────


@card_test(MIRTH, "Tinkerblade", text_sha="e481d180563838f91376ba80db996d379a22d76bb37f24f03526342b0453b44a")
@covers("Whenever this is attached to a chassis, gain 1 scrap.")
def test_tinkerblade_gains_1_scrap_when_attached_not_when_played_solo():
    pos = build(seat(hand=["Tinkerblade", "Tinkerblade"], floor=["Joyful Walker", "Sparkbot"]), seat())
    s = pos.state
    solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Tinkerblade (2) solo")
    assert core.apply(s, solo).ok and s.seats["p1"].scrap == 0
    with play(Probe(s)):
        do(s, "play", pos["Tinkerblade#2"], placement=pos["Joyful Walker"])
        do(s, "attach", pos["Tinkerblade"], placement=pos["Sparkbot"])
    assert s.seats["p1"].scrap == 2 and core.effective_power(s, pos["Joyful Walker"]) == 4


@card_test(MIRTH, "Wired Toolkit", text_sha="f51ce78ea20ee5daa89e40aae097fc5aec07f1d1006a5e74f0340716df08861a")
@covers("Whenever this is attached to a chassis, draw a card.")
def test_wired_toolkit_draws_a_card_when_attached():
    """Open item 5: on the old engine its draw was returned and never applied."""
    pos = build(seat(hand=["Wired Toolkit"], floor=["Joyful Walker"], library=["Joybuzzer", "Sparkbot"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Wired Toolkit"], placement=pos["Joyful Walker"])
    assert [s.objects[o].card for o in s.seats["p1"].hand] == ["Joybuzzer"]
    assert stats(s, pos["Joyful Walker"]) == (2, 3)


@card_test(MIRTH, "Affection Spike", text_sha=DRAW_WITH_3_SHA)
@covers("Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card.")
def test_affection_spike_draws_with_3_chassis_and_not_with_2():
    pos = build(seat(hand=["Affection Spike"], floor=["Sparkbot", "Joyful Walker", "Crowd Marcher"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Affection Spike"], placement=pos["Sparkbot"])
    assert len(s.seats["p1"].hand) == 1
    two = build(seat(hand=["Affection Spike"], floor=["Sparkbot", "Joyful Walker", "Joybuzzer"]), seat())
    do(two.state, "play", two["Affection Spike"], placement=two["Sparkbot"])
    assert two.state.seats["p1"].hand == []  # a solo part is not a chassis


@card_test(MIRTH, "Speedlink", text_sha=DRAW_WITH_3_SHA)
@covers("Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card.")
def test_speedlink_draws_when_attached_from_solo_with_3_chassis():
    pos = build(seat(floor=["Linked Crawler", "Joyful Walker", "Crowd Marcher", "Speedlink"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "attach", pos["Speedlink"], placement=pos["Linked Crawler"])
    assert len(s.seats["p1"].hand) == 1


@card_test(MIRTH, "Helping Claw", text_sha="dd7d6b55c3507f48ef5c030919b03560e068fe419f050a49a172c52d8cffffd2")
@covers("Whenever a chassis enters your floor, this gets +1 power until end of turn.")
def test_helping_claw_gives_its_host_1_power_per_chassis_entering_and_itself_solo():
    pos = build(seat(hand=["Sparkbot"], floor=[{"card": "Workshop Prototype", "parts": ["Helping Claw"]},
                                               "Helping Claw"]), seat())
    s, host, solo = pos.state, pos["Workshop Prototype"], pos["Helping Claw#2"]
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (3, 1)
    with play(Probe(s)):
        do(s, "play", pos["Sparkbot"])
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (4, 2)
    while s.turn == 3:
        end_phases(s)
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (3, 1)


@card_test(MIRTH, "Charm Module", text_sha="321f8bba6e4c8ecc81d6697faac84a31e20436443f74de569b1857cba9c57491")
@covers("Whenever its host attacks and isn't blocked, gain 1 scrap.")
def test_charm_module_gains_1_scrap_when_its_host_is_not_blocked():
    def charmed(blocker):
        pos = build(seat(floor=[{"card": "Linked Crawler", "parts": ["Charm Module"]}]),
                    seat(floor=["Workshop Prototype"] if blocker else []), turn=5, phase=core.ATTACK)
        with play(Probe(pos.state)):
            attack(pos, "Linked Crawler", blocker)
        return pos.state

    assert charmed(None).seats["p1"].scrap == 1
    assert charmed("Workshop Prototype").seats["p1"].scrap == 0


# ── Bonuses to a host or to yours ────────────────────────────────────────────


@card_test(MIRTH, "Hum-Lance", text_sha="e205082de9242cc74e4bc827d2f014b69c961ab23a2f6602c6c50fb8aee14edb")
@covers("While its host has Synchronize, its host has +1 power.")
def test_hum_lance_gives_a_synchronize_host_3_power_another_2_and_is_a_1_1_solo():
    pos = build(seat(hand=["Hum-Lance", "Hum-Lance"], floor=["Magenta Buzzer", "Sparkbot", "Hum-Lance"], compute=6),
                seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Hum-Lance#2"], placement=pos["Magenta Buzzer"])  # the floor's is "Hum-Lance"
        do(s, "play", pos["Hum-Lance#3"], placement=pos["Sparkbot"])
    assert [core.effective_power(s, pos[n]) for n in ("Magenta Buzzer", "Sparkbot", "Hum-Lance")] == [3 + 3, 2 + 2, 1]


@card_test(MIRTH, "Tinker's Frame", text_sha="dd8dbc62309a0e9189e140f617a673f287acc1b8473d7dff999a081ff6ce92c1")
@covers("While its host has Synchronize, its host has +1 integrity.")
def test_tinkers_frame_gives_a_synchronize_host_1_2_and_another_1_1():
    pos = build(seat(hand=["Tinker's Frame", "Tinker's Frame"], floor=["Linked Crawler", "Workshop Prototype"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Tinker's Frame"], placement=pos["Linked Crawler"])
        do(s, "play", pos["Tinker's Frame#2"], placement=pos["Workshop Prototype"])
    assert [stats(s, pos["Linked Crawler"]), stats(s, pos["Workshop Prototype"])] == [(1 + 1, 2 + 2), (2 + 1, 3 + 1)]


@card_test(MIRTH, "Affinity Coil", text_sha="76a3f4ec31e187410b690d1a0b4c2742e2aceda326d556e4f3d07fd7965dec93")
@covers("While you control 2 or 3 chassis with Synchronize, your chassis with Synchronize have +1 power.")
def test_affinity_coil_gives_synchronize_chassis_1_power_solo_ready_and_in_the_window_only():
    pos = build(seat(hand=["Affinity Coil", "Magenta Buzzer", "Crowd Marcher"],
                     floor=["Linked Crawler", "Joyful Walker", "Sparkbot"], compute=10), seat(), turn=5)
    s = pos.state
    sync = [pos["Linked Crawler"], pos["Joyful Walker"]]
    with play(Probe(s)):
        solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Affinity Coil (4) solo")
        assert core.apply(s, solo).ok
    assert [core.effective_power(s, o) for o in sync + [pos["Sparkbot"]]] == [3, 4, 2]  # Synchronize and the Coil
    do(s, "end_phase")
    attack(pos, "Affinity Coil")  # the solo Coil attacked: exhausted, it still gives its +1 (rows 39, 51)
    assert [core.effective_power(s, o) for o in sync] == [3, 4]
    attached = build(seat(hand=["Magenta Buzzer"], floor=[{"card": "Linked Crawler", "parts": ["Affinity Coil"]},
                                                          "Joyful Walker", "Crowd Marcher"]), seat())
    s = attached.state
    assert [core.effective_power(s, attached[n]) for n in ("Linked Crawler", "Joyful Walker")] == [1 + 1 + 1 + 1, 4]
    do(s, "play", attached["Magenta Buzzer"])  # a fourth: the window is shut
    assert [core.effective_power(s, attached[n]) for n in ("Linked Crawler", "Joyful Walker", "Magenta Buzzer")] == [
        2, 2, 3]


@card_test(MIRTH, "Glee Plating", text_sha="45c4739b2a66614d9ecd002cb3a99224eaff0239ea386b833430b7db3bec2247")
@covers("Reclaim 1.")
def test_glee_plating_reclaims_1_when_destroyed_with_its_host():
    pos = build(seat(floor=[{"card": "Linked Crawler", "parts": ["Glee Plating"]}]), seat(floor=["Apex Hulk"]),
                turn=5, phase=core.ATTACK)
    s = pos.state
    assert stats(s, pos["Linked Crawler"]) == (1, 4)
    with play(Probe(s)):
        attack(pos, "Linked Crawler", "Apex Hulk")
    assert zone(s, pos["Glee Plating"]) == core.SCRAP_HEAP and s.seats["p1"].scrap == 1
