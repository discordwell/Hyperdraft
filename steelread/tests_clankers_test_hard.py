"""What Hard does in positions of matches that were played at the table, with its time and with none."""
from __future__ import annotations

import itertools
import random

import pytest

from src.ai.clankers.bot import HARD, JUDGE, QUICKEST, REGULAR, Bot, Level, attacks
from src.engine import clankers_core as C
from tests.clankers.test_rules import give, stand
from tests.clankers.test_win import floor


def ethos_at_a_wall() -> C.State:
    """Ethos in turn 15 of a match on Hard (2026-12-24): a stripped frame, two more, and nine compute."""
    s = floor(15, "ethos", "bulwark")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 9, 16, 26
    for name in ("Recursive Sentinel", "Subroutine Cascade", "Diagnostic Sweep", "Heuristic Lance", "Garbage Collector", "Subroutine Cascade"):
        give(s, 0, name)
    for name in ("Sentinel Crane", "Reactive Shielding", "Counterweight Walker", "Embankment"):
        give(s, 1, name)
    stand(s, 0, "Bulwark Frame").dmg = 4
    stand(s, 0, "Subroutine Core")
    stand(s, 0, "Containment Scribe")
    stand(s, 1, "Embankment", "Cipher Rotor", "Logic Buffer")
    stand(s, 1, "Mortar Lieutenant", "Containment Lining", "Riot Mortar").ready = False
    stand(s, 1, "Containment Sergeant", "Logic Lance")
    stand(s, 1, "Containment Sergeant", "Riot Mortar", "Logic Lance")
    stand(s, 1, "Vault Chassis")
    s.yard = [C.Piece(C.new_id(s), C.card(x)) for x in ("Soft-Cycle Ridge", "Riot Baton")]
    return s


def ethos_early() -> C.State:
    s = floor(9, "ethos", "bulwark")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 6, 34, 35
    for name in ("Containment Scribe", "Logic Lance", "Cipher Rotor", "Recursive Sentinel", "Soft-Cycle Ridge", "Subroutine Cascade"):
        give(s, 0, name)
    stand(s, 0, "Bulwark Frame", "Logic Buffer", "Riot Baton")
    stand(s, 1, "Embankment")
    stand(s, 1, "Mortar Lieutenant", "Containment Lining", "Riot Mortar").ready = False
    return s


def mirth_with_a_crowd() -> C.State:
    s = floor(7, "mirth", "forge")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 5, 23, 32
    for name in ("Joybomb", "Affection-Bot", "Crowd Marcher", "Swarm Surge", "Joybuzzer", "Sparkbot"):
        give(s, 0, name)
    for name in ("Sparkbot", "Linked Crawler", "Tinkerling", "Hum-Swarm Alpha", "Tinkerling"):
        stand(s, 0, name)
    stand(s, 1, "Salvager-7", "Buzzsaw Arm", "Buzzsaw Arm").ready = False
    stand(s, 1, "Foundryman", "Forge-Cannon", "Joybuzzer").ready = False
    return s


def turn(s: C.State, level: Level, seed: int, tick: float) -> tuple[C.State, list[str]]:
    """The first seat's turn, and what it did; each look at the clock takes ``tick`` seconds of the level's."""
    bot, foe, clock, did = Bot(C.SEATS[0], level, random.Random(seed)), Bot(C.SEATS[1], QUICKEST, random.Random(seed), sees=True), itertools.count(), []
    bot.clock = lambda: next(clock) * tick
    while s.phase != "over" and s.active == 0:
        if C.to_move(s)[0]:
            C.do(s, foe.move(s))
        else:
            m = bot.move(s)
            did.append(C.label(s, m))
            C.do(s, m)
    return s, did


@pytest.mark.parametrize("tick", [0.001, 0.02, 9.0])
@pytest.mark.parametrize("seed", range(2))
def test_no_stripped_robot_goes_alone_at_a_wall_that_the_programs_in_hand_would_open(seed, tick):
    """The frame of 2 and 2 went alone at three that were ready, broke on one that hits for 9, and then both Cascades were run (2026-12-24)."""
    did = turn(ethos_at_a_wall(), HARD, seed, tick)[1]
    fight = next((i for i, x in enumerate(did) if x.startswith("Attack with")), len(did))
    assert "Attack with Bulwark Frame" not in did
    assert not [x for x in did[fight:] if x.startswith("Run Subroutine Cascade")], did


def test_an_attack_that_brings_nothing_is_none():
    """Whoever stands in the way of the frame is too large for it, and only loses paint."""
    s = floor(9, "ethos", "bulwark")
    lone, wall = stand(s, 0, "Bulwark Frame"), stand(s, 1, "Counterweight Walker")
    lone.dmg = 4
    assert [sent for _, sent, _ in attacks(s, JUDGE, 3, 0.0)] == [[]]
    wall.ready = False  # and now nobody stands there
    assert attacks(s, JUDGE, 3, 0.0)[0][1] == [lone.id]


@pytest.mark.parametrize("position", [ethos_at_a_wall, ethos_early, mirth_with_a_crowd])
def test_with_no_time_at_all_hard_still_plays_its_turn_as_regular_would(position):
    """A clock that had run out ended the search halfway, and with it the turn: compute unspent, or one robot sent for want of anything better."""
    (late, did), (regular, _) = turn(position(), HARD, 1, 1e6), turn(position(), REGULAR, 1, 0.0)
    assert len(did) > 1
    assert late.phase == "over" and late.winner == 0 or JUDGE.worth(late, 0) > JUDGE.worth(regular, 0) - 12, did
