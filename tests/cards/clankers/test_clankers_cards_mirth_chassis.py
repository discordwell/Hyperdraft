"""The MIRTH chassis, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, labels, seat, zone

MIRTH = "src.cards.clankers.CLAN.data.mirth"
SYNCHRONIZE_SHA = "25ebd990c3aa2115c91d42668444a76a930197debf5aa3cd4fee051218f1caa6"


def powers(state: core.State, ids) -> list[int]:
    return [core.effective_power(state, o) for o in ids]


def effects(result: core.Result) -> list[tuple[str, str]]:
    return [(e["card"], e["do"]) for e in result.events if e["kind"] == "effect"]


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


# ── Synchronize ──────────────────────────────────────────────────────────────


def puzzle_board():
    """The position of the puzzle clankers-mirth-keeps-three-synchronize (tests/ai/clankers/puzzles.yaml)."""
    return build(seat("MIRTHBOT-1", hand=["Magenta Buzzer", "Sparkbot", "Joybuzzer", "Swarm Surge", "Affinity Coil",
                                          "Hum-Swarm Alpha", "Iron Cluster"],
                      floor=["Linked Crawler", "Joyful Walker", "Crowd Marcher"], compute=2, integrity=20),
                 seat("FORGE-Δ", floor=["Heavy Assembly"], integrity=20), turn=5)


@card_test(MIRTH, "Linked Crawler", text_sha=SYNCHRONIZE_SHA)
@covers("Synchronize.")
def test_linked_crawler_three_synchronize_chassis_make_9_power_and_a_fourth_adds_nothing():
    """The row's proof, on the puzzle's board: the bonus switches off at 4."""
    pos = puzzle_board()
    s = pos.state
    three = [pos["Linked Crawler"], pos["Joyful Walker"], pos["Crowd Marcher"]]
    assert powers(s, three) == [2, 3, 4] and sum(powers(s, three)) == 9
    with play(Probe(s)):
        do(s, "play", pos["Magenta Buzzer"])
    four = three + [pos["Magenta Buzzer"]]
    assert powers(s, four) == [1, 2, 3, 3] and sum(powers(s, four)) == 9


@card_test(MIRTH, "Joyful Walker", text_sha=SYNCHRONIZE_SHA)
@covers("Synchronize.")
def test_joyful_walker_gets_1_power_once_a_second_synchronize_chassis_enters():
    pos = build(seat(hand=["Linked Crawler"], floor=["Joyful Walker", "Sparkbot"]), seat())
    s = pos.state
    assert core.effective_power(s, pos["Joyful Walker"]) == 2  # alone: printed
    with play(Probe(s)):
        do(s, "play", pos["Linked Crawler"])
    assert powers(s, [pos["Joyful Walker"], pos["Linked Crawler"], pos["Sparkbot"]]) == [3, 2, 2]


@card_test(MIRTH, "Magenta Buzzer", text_sha=SYNCHRONIZE_SHA)
@covers("Synchronize.")
def test_magenta_buzzer_hits_for_4_beside_a_second_synchronize_chassis():
    pos = build(seat(floor=["Magenta Buzzer", "Linked Crawler"]), seat(), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        result = attack(pos, "Magenta Buzzer")
    hit = [e for e in result.events if e["kind"] == "damage"]
    assert [(e["amount"], e["power_from"]) for e in hit] == [(4, ["Magenta Buzzer"])] and s.seats["p2"].integrity == 21


@card_test(MIRTH, "Crowd Marcher", text_sha=SYNCHRONIZE_SHA)
@covers("Synchronize.")
def test_crowd_marcher_gets_its_bonus_back_when_the_fourth_synchronize_chassis_dies():
    pos = build(seat(floor=["Crowd Marcher", "Linked Crawler", "Joyful Walker", "Magenta Buzzer"]),
                seat(floor=["Sparkbot"]), turn=5, phase=core.ATTACK)
    s = pos.state
    assert core.effective_power(s, pos["Crowd Marcher"]) == 3  # four: off
    with play(Probe(s)):
        attack(pos, "Magenta Buzzer", "Sparkbot")  # 3 into a 2/1, 2 back into a 3/1: both die
    assert zone(s, pos["Magenta Buzzer"]) == core.SCRAP_HEAP
    assert powers(s, [pos["Crowd Marcher"], pos["Linked Crawler"], pos["Joyful Walker"]]) == [4, 2, 3]


@card_test(MIRTH, "Hum-Swarm Alpha", text_sha="ab8024879869b9534b0b2a58600bbb5235c146a7b0292c49b37eabd429bf0a49")
@covers("Synchronize.",
        "While you control 2 or 3 chassis with Synchronize, your other chassis with Synchronize have +1 integrity.")
def test_hum_swarm_alpha_gives_the_others_1_integrity_with_2_or_3_and_nothing_at_4():
    pos = build(seat(hand=["Joyful Walker", "Crowd Marcher"], floor=["Hum-Swarm Alpha", "Linked Crawler", "Sparkbot"]),
                seat())
    s = pos.state
    alpha, crawler = pos["Hum-Swarm Alpha"], pos["Linked Crawler"]

    def stats(o):
        return core.effective_power(s, o), core.effective_integrity(s, o)

    assert [stats(alpha), stats(crawler), stats(pos["Sparkbot"])] == [(4, 3), (2, 3), (2, 1)]  # not the Alpha itself
    with play(Probe(s)):
        do(s, "play", pos["Joyful Walker"])
    assert [stats(alpha), stats(crawler), stats(pos["Joyful Walker"])] == [(4, 3), (2, 3), (3, 3)]
    with play(Probe(s)):
        do(s, "play", pos["Crowd Marcher"])  # the fourth: every bonus off
    assert [stats(o) for o in (alpha, crawler, pos["Joyful Walker"], pos["Crowd Marcher"])] == [
        (3, 3), (1, 2), (2, 2), (3, 3)]


# ── The other chassis ────────────────────────────────────────────────────────


@card_test(MIRTH, "Skitterswarm", text_sha="296f3d7e836f9eba2d62ffb776070b6c64ab5dbd173e42f9978f6ce9a0704d7f")
@covers("Whenever a part is attached to this, this gets +1/+1 until end of turn.")
def test_skitterswarm_grows_1_1_for_each_part_attached_until_end_of_turn():
    pos = build(seat(hand=["Joybuzzer", "Glee Plating"], floor=["Skitterswarm"]), seat())
    s, skitter = pos.state, pos["Skitterswarm"]
    with play(Probe(s)):
        do(s, "play", pos["Joybuzzer"], placement=skitter)
        do(s, "play", pos["Glee Plating"], placement=skitter)
    assert (core.effective_power(s, skitter), core.effective_integrity(s, skitter)) == (1 + 1 + 2, 1 + 2 + 2)
    while s.turn == 3:
        end_phases(s)
    assert (core.effective_power(s, skitter), core.effective_integrity(s, skitter)) == (2, 3)


@card_test(MIRTH, "Whirring Initiate", text_sha="ebabfc666970ba03ce828de42d35f5f9ce68cfa44b4051e642570e52874926fc")
@covers("When this enters your floor, if you control another chassis, draw a card.")
def test_whirring_initiate_draws_with_another_chassis_and_not_alone():
    """Open item 5: on the old engine the draw never happened."""
    pos = build(seat(hand=["Whirring Initiate"], floor=["Sparkbot"], library=["Joybuzzer"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Whirring Initiate"])
    assert [s.objects[o].card for o in s.seats["p1"].hand] == ["Joybuzzer"]
    alone = build(seat(hand=["Whirring Initiate"], floor=["Joybuzzer"], library=["Sparkbot"]), seat(floor=["Sparkbot"]))
    result = do(alone.state, "play", alone["Whirring Initiate"])  # a solo part is not a chassis
    assert effects(result) == [] and alone.state.seats["p1"].hand == []


@card_test(MIRTH, "Affection-Bot", text_sha="b3c7454e78ca8981ec96cc85eeb99b100ad88775830c25461fa291b8c4597728")
@covers("Whenever a part is attached to this, gain 1 scrap.")
def test_affection_bot_gains_1_scrap_for_any_part_attached():
    pos = build(seat(hand=["Joybuzzer"], floor=["Affection-Bot", "Charm Module"]), seat())
    s, bot = pos.state, pos["Affection-Bot"]
    with play(Probe(s)):
        do(s, "play", pos["Joybuzzer"], placement=bot)
        do(s, "attach", pos["Charm Module"], placement=bot)
    assert s.seats["p1"].scrap == 2


@card_test(MIRTH, "Tinkerling", text_sha="65014f7e5b8d6e08491dce76702d718e117fa48f6f6db21cb5fd0f5a5bd3929a")
@covers("When this enters your floor, you may attach a solo part of yours to a chassis of yours with room for it.")
def test_tinkerling_asks_which_solo_part_to_attach_where():
    """Open item 5: on the old engine Tinkerling attached nothing."""
    pos = build(seat(hand=["Tinkerling"], floor=["Joyful Walker", "Joybuzzer"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Tinkerling"])
        assert core.pending(s) == core.Pending("p1", "choice")
        assert labels(s) == ["Attach nothing", "Attach Joybuzzer to Joyful Walker", "Attach Joybuzzer to Tinkerling"]
        choose(s, "Attach Joybuzzer to Joyful Walker")
    assert s.objects[pos["Joybuzzer"]].host == pos["Joyful Walker"]
    assert core.effective_power(s, pos["Joyful Walker"]) == 2 + 1


@card_test(MIRTH, "Tinkerling", text_sha="65014f7e5b8d6e08491dce76702d718e117fa48f6f6db21cb5fd0f5a5bd3929a")
@covers("When this enters your floor, you may attach a solo part of yours to a chassis of yours with room for it.")
def test_tinkerling_may_attach_nothing_and_asks_nothing_with_no_solo_part():
    pos = build(seat(hand=["Tinkerling"], floor=["Joyful Walker", "Wired Toolkit"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Tinkerling"])
        choose(s, "Attach nothing")
    assert s.objects[pos["Wired Toolkit"]].host is None and s.seats["p1"].hand == []
    bare = build(seat(hand=["Tinkerling"], floor=[{"card": "Joyful Walker", "parts": ["Joybuzzer"]}]), seat())
    result = do(bare.state, "play", bare["Tinkerling"])
    assert "choice" not in [e["kind"] for e in result.events] and core.pending(bare.state).kind == "main"


@card_test(MIRTH, "Quickforge Drudge", text_sha="7b37c89db81337a2d79424fd0453906dc5cc6a9fe8b20e295ec9eed7157ec714")
@covers("When this enters your floor, attach a solo weapon of yours to a chassis of yours with room for it, "
        "if you can.")
def test_quickforge_drudge_attaches_the_one_weapon_it_can_without_asking():
    pos = build(seat(hand=["Quickforge Drudge"], floor=["Joybuzzer", "Wired Toolkit"]), seat())
    s, drudge = pos.state, pos["Quickforge Drudge"]
    with play(Probe(s)):
        result = do(s, "play", drudge)
    assert "choice" not in [e["kind"] for e in result.events]
    assert s.objects[pos["Joybuzzer"]].host == drudge and s.objects[pos["Wired Toolkit"]].host is None
    assert core.effective_power(s, drudge) == 2 + 1


@card_test(MIRTH, "Quickforge Drudge", text_sha="7b37c89db81337a2d79424fd0453906dc5cc6a9fe8b20e295ec9eed7157ec714")
@covers("When this enters your floor, attach a solo weapon of yours to a chassis of yours with room for it, "
        "if you can.")
def test_quickforge_drudge_asks_with_several_pairs_and_offers_no_nothing():
    pos = build(seat(hand=["Quickforge Drudge"], floor=["Linked Crawler", "Joybuzzer", "Stinger Pack"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Quickforge Drudge"])
        assert labels(s) == ["Attach Joybuzzer to Linked Crawler", "Attach Joybuzzer to Quickforge Drudge",
                             "Attach Stinger Pack to Linked Crawler", "Attach Stinger Pack to Quickforge Drudge"]
        choose(s, "Attach Stinger Pack to Linked Crawler")
    assert s.objects[pos["Stinger Pack"]].host == pos["Linked Crawler"]


@card_test(MIRTH, "Conga Constructor", text_sha="7c65d518bdccc39195166e07350b1b2360e3652c706859fe1959d01d81ff5e76")
@covers("Whenever a chassis enters your floor, this gets +1 integrity until end of turn.")
def test_conga_constructor_gets_1_integrity_per_chassis_entering_itself_included():
    pos = build(seat(hand=["Conga Constructor", "Sparkbot"]), seat())
    s, conga = pos.state, pos["Conga Constructor"]
    with play(Probe(s)):
        do(s, "play", conga)
    assert core.effective_integrity(s, conga) == 3 + 1
    with play(Probe(s)):
        do(s, "play", pos["Sparkbot"])
    assert core.effective_integrity(s, conga) == 3 + 2
    while s.turn == 3:
        end_phases(s)
    assert core.effective_integrity(s, conga) == 3
