"""Hard and what lies open on the floor: a win this turn, and one of the other side's in its next. The positions come from
matches of Hard against itself, the last cut down to the robots that matter."""
from __future__ import annotations

import random

import pytest

from src.ai.clankers.bot import HARD, JUDGE, QUICKEST, REGULAR, Bot
from src.ai.clankers.win import Danger, in_sight
from src.engine import clankers_core as C
from tests.clankers.test_rules import begun, give, stand


def floor(turn: int, *decks: str) -> C.State:
    """A turn of the match that has just begun, with nothing on either floor and nobody holding a card."""
    s = begun(1, *decks)
    for seat in s.seats:
        seat.hand.clear()
    s.turn, s.active = turn, (turn - 1) % 2
    return s


@pytest.mark.parametrize("seed", range(3))
def test_hard_takes_a_win_that_no_block_can_stop(seed):
    """Two drones climb down from robots that attack anyway, and a Joybomb makes all eight stronger: Hard spent this turn on a
    machine and an attack that left the workshop standing."""
    s = floor(7, "mirth", "forge")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 5, 14, 27
    stand(s, 0, "Sparkbot", "Joybuzzer"), stand(s, 0, "Linked Crawler", "Joybuzzer")
    for name in ("Whirring Initiate", "Affection Module", "Tinkerling"):
        stand(s, 0, name)
    stand(s, 1, "Smelter Frame", "Forge-Cannon", "Lugnut Cradle", "Modular Railgun").ready = False
    stand(s, 1, "Salvager-7")
    for name in ("Affection Module", "Hum-Swarm Alpha", "Joybomb", "Mass-Production Line", "Whirring Initiate", "Affection-Bot"):
        give(s, 0, name)
    bot = Bot("p1", HARD, random.Random(seed))
    while C.to_move(s) == (0, "main"):
        C.do(s, bot.move(s))
    assert s.phase == "block"
    for block in [None, *(m for m in C.moves(s) if m[0] == "block")]:
        met = C.clone(s)
        if block:
            C.do(met, block)
        C.do(met, ("hold",))
        assert met.winner == 0


@pytest.mark.parametrize("seed", range(3))
def test_hard_does_not_end_its_turn_dead_to_what_stands_across(seed):
    """Four robots at home and a mortar take the last six of a workshop at the end of their turn, without an attack. Hard hit
    the one robot that was exhausted anyway; a hit on one that has no damage keeps it from firing."""
    s = floor(16, "bulwark", "bulwark")
    s.seats[1].compute, s.seats[1].life, s.seats[0].life = 9, 6, 22
    stand(s, 0, "Embankment"), stand(s, 0, "Embankment"), stand(s, 0, "Bastion Frame", "Reactive Shielding")
    stand(s, 0, "Counterweight Walker", "Riot Mortar", "Coolant Cradle", "Vault Bracer", "Containment Lining").ready = False
    stand(s, 1, "Containment Sergeant"), stand(s, 1, "Embankment")
    stand(s, 1, "Mortar Lieutenant", "Riot Mortar").dmg = 4
    for name in ("Containment Lining", "Bunker Cradle", "Sentinel Crane", "Reactive Shielding", "Repair Subroutine", "Riot Mortar"):
        give(s, 1, name)
    bots = [Bot(seat, HARD, random.Random(seed)) for seat in C.SEATS]
    while s.turn == 16:
        i = C.to_move(s)[0]
        C.do(s, bots[i].move(s))
    C.do(s, ("end",))
    assert s.phase != "over"


def test_a_turn_that_won_on_one_floor_may_end_the_match_on_another():
    """Loop Engine runs Subroutine Cascade again, the Tinkerlings break, and Ethos walks in. Where a Joyful Walker stands, each
    of them costs its workshop 1 and it is Ethos that falls: Hard, which tries what won before first, broke down there."""
    def after_mirths_turn(*more: str) -> C.State:
        s = floor(11, "mirth", "ethos")
        s.seats[0].life, s.seats[1].life = 9, 1
        for _ in range(8):
            stand(s, 0, "Tinkerling")
        for name in (*["Subroutine Core"] * 3, "Loop Engine"):
            stand(s, 1, name)
        s.seats[1].spent.append(give(s, 1, "Subroutine Cascade"))
        s.seats[1].hand.clear()
        for name in more:  # last: the others go by the same ids on both floors
            stand(s, 0, name)
        C.do(s, ("end",))
        return in_sight(s, 0)

    danger = Danger(1, HARD.sure, lambda: False)
    assert danger.wins(after_mirths_turn())
    assert danger.lines[0][0][0] == "act"
    assert not danger.wins(after_mirths_turn("Joyful Walker"))


@pytest.mark.parametrize("seed", range(3))
def test_hard_does_not_spend_its_last_robot_on_a_block_with_a_hand_it_cannot_build(seed):
    """Fourteen power came at the one Foreman, he stood in the way, and Hard passed its next two turns with six dear cards and
    nothing to weld them on. The quick player it tries its blocks with left Ethos's lance in the yard, where Forge melted it for a
    Tungsten Walker (2026-12-24)."""
    s = floor(6, "forge", "ethos")
    s.seats[0].life, s.seats[1].compute = 29, 1
    stand(s, 0, "Ironclad Foreman")
    core = stand(s, 1, "Subroutine Core", "Decoder Spike", "Heuristic Lance")
    core.turn = 14 - C.powers(s, 1)[0]
    for name in ("Anvil Drone", "Tungsten Walker", "Hammer-On", "Forge Stoke", "Forge-Cannon"):
        give(s, 0, name)
    for name in ("Loop Engine", "Loop Engine", "Logic Buffer", "Recursive Sentinel", "Recursive Sentinel"):
        give(s, 1, name)
    C.do(s, ("send", core.id)), C.do(s, ("fight",))
    assert Bot("p1", HARD, random.Random(seed)).move(s) == ("hold",)


def test_a_part_that_came_off_is_taken_back_by_its_owner():
    """What lies in the yard at the end of a turn the other side picks from first: a quick player counted it as its own and let
    it lie."""
    s = floor(6, "forge", "ethos")
    s.seats[1].compute, s.fought = 1, True
    core = stand(s, 1, "Subroutine Core", "Decoder Spike", "Heuristic Lance")
    core.ready = False
    C.to_yard(s, core.parts.pop())
    assert Bot("p2", QUICKEST, random.Random(1), sees=True).move(s)[0] == "yard"


def test_a_hand_that_builds_nothing_has_its_price():
    def worth(*more: str) -> float:
        s = floor(8, "forge", "ethos")
        stand(s, 1, "Subroutine Core")
        for name in ("Anvil Drone", "Forge-Cannon", "Forge-Cannon", "Hammer-On", *more):
            give(s, 0, name)
        return JUDGE.worth(s, 0)

    cheap, seven, none = (worth("Big Swing", x) for x in ("Smelter Frame", "Tungsten Walker", "Big Swing"))
    assert cheap > seven + 20 > none + 40
    assert worth() > none + 20  # what is not in the hand is drawn


def test_the_only_cheap_robot_stays_in_an_opening_hand():
    """Hard put a Heuristic Sentry back for the card or two it might draw instead, and began with nothing to build
    (2026-12-24)."""
    s = C.new_game(1, "ethos", "forge")
    hand = ("Garbage Collector", "Scrap Salvo", "Heuristic Lance", "Heuristic Sentry", "Diagnostic Sweep", "Recursive Sentinel")
    for x, name in zip(s.seats[0].hand, hand):
        s.names[x] = C.card(name)
    bot = Bot("p1", HARD, random.Random(1))
    while C.to_move(s) == (0, "mulligan"):
        C.do(s, bot.move(s))
    assert "Heuristic Sentry" in [c.name for _, c in C.in_hand(s, 0)]


@pytest.mark.parametrize("seed", range(2))
def test_hard_lays_its_sprinkler_while_small_robots_stand_across(seed):
    """It held Workshop Sprinkler from its first hand and laid it on turn 10, against a deck whose robots have 1 body: played on
    from here 98 of 100 are won with it and 90 without (2026-12-24)."""
    s = floor(6, "mirth", "bulwark")
    s.seats[1].compute, s.seats[1].life, s.seats[0].life = 4, 34, 39
    for robot in (stand(s, 0, "Skitterswarm", "Tickle-Saw"), stand(s, 0, "Tinkerling"), stand(s, 0, "Tinkerling")):
        robot.ready = False
    stand(s, 0, "Magenta Buzzer")
    stand(s, 1, "Containment Sergeant").dmg = 2
    stand(s, 1, "Mortar Lieutenant")
    for name in ("Bastion Frame", "Mortar Lieutenant", "Containment Recall", "Workshop Sprinkler", "Containment Lining", "Riot Mortar"):
        give(s, 1, name)
    bot = Bot("p2", HARD, random.Random(seed))
    while C.to_move(s) == (1, "main"):
        C.do(s, bot.move(s))
    assert [m.card.name for m in s.seats[1].machines] == ["Workshop Sprinkler"]


@pytest.mark.parametrize("level", (REGULAR, HARD))
def test_a_robot_the_sprinkler_has_hit_is_still_blocked(level):
    """Who weighed its blocks let the attack set out once more: the Sprinkler hit it a second time there, and it was held to be
    gone before it came (2026-12-24)."""
    s = floor(9, "mirth", "bulwark")
    s.seats[1].life = 2
    big = stand(s, 0, "Quickforge Drudge")
    big.dmg = C.body(big) - 2
    stand(s, 1, "Embankment")
    s.seats[1].machines.append(C.Piece(C.new_id(s), C.card("Workshop Sprinkler")))
    C.do(s, ("send", big.id))
    C.do(s, ("fight",))
    bot = Bot("p2", level, random.Random(1))
    while s.phase == "block":
        C.do(s, bot.move(s))
    assert s.phase != "over"
