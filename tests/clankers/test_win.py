"""Hard and what lies open on the floor: a win this turn, and one of the other side's in its next. The positions come from
matches of Hard against itself, the last cut down to the robots that matter."""
from __future__ import annotations

import random

import pytest

from src.ai.clankers.bot import HARD, Bot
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
