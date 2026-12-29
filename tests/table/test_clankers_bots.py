"""Clankers: the opponent plays what lies open on the floor, and a visiting AI is told what is so. The positions come from matches."""
from __future__ import annotations

import itertools
import random
import time
from dataclasses import replace
from types import SimpleNamespace

import pytest

from src.ai.clankers.bot import HARD, JUDGE, QUICKEST, REGULAR, Bot, Level
from src.ai.clankers.port import HAND, PORT, ClankersGame, new_game
from src.ai.clankers.win import Danger, in_sight
from src.engine import clankers_core as C
from src.table import telling, thinking
from src.table.game import Setup
from src.table.games.clankers import GAME
from src.table.guest import Guest, Seat
from src.table.match import Match
from tests.table.clankers_floor import floor, give, names, piece, stand


def laid(turn: int, decks: tuple[str, str], purse: int, lives: tuple[int, int], hands: tuple[str, str], *robots: tuple) -> C.State:
    """A position out of a match. A robot: its seat, "Chassis: part, part", and "tired" or the damage it has."""
    s = floor(turn, *decks, compute=purse)
    for seat, life, hand in zip((0, 1), lives, hands):
        s.seats[seat].life = life
        for name in filter(None, hand.split(", ")):
            give(s, seat, name)
    for seat, said, *how in robots:
        chassis, _, parts = said.partition(": ")
        r = stand(s, seat, chassis, *filter(None, parts.split(", ")))
        r.ready = "tired" not in how
        r.dmg = next((h for h in how if isinstance(h, int)), 0)
    return s


def turn_of(s: C.State, *bots: Bot) -> C.State:
    """This turn to its end, each side as its bot plays it."""
    turn = s.turn
    while s.phase != "over" and s.turn == turn:
        C.do(s, bots[C.to_move(s)[0]].move(s))
    return s


def seated(s: C.State, *decks: str) -> tuple[Match, Seat]:
    """A visiting AI at this floor, with the move."""
    match = Match("1" * 16, Setup("clankers", decks, 1, "regular", 1, {}, 0))
    match.game.state = s
    match.now = replace(match.now, moves=HAND.legal(match.game, HAND.decision(match.game)), mover="p1")
    return match, Seat(match, Guest("CODE-2345"))


def mirth_wins() -> C.State:
    """Two drones climb down from robots that attack anyway, and a Joybomb makes all eight stronger."""
    return laid(7, ("mirth", "forge"), 5, (14, 27), ("Affection Module, Hum-Swarm Alpha, Joybomb, Mass-Production Line, Whirring Initiate, Affection-Bot", ""),
                (0, "Sparkbot: Joybuzzer"), (0, "Linked Crawler: Joybuzzer"), (0, "Whirring Initiate"), (0, "Affection Module"), (0, "Tinkerling"),
                (1, "Smelter Frame: Forge-Cannon, Lugnut Cradle, Modular Railgun", "tired"), (1, "Salvager-7"))


def test_a_win_that_no_block_can_stop_is_taken_and_told(monkeypatch):
    """Hard spent this turn on a machine and an attack that left the workshop standing; for a guest, the line that wins read "WINS 0%" (22)."""
    for seed in range(2):
        s, bot = mirth_wins(), Bot("p1", HARD, random.Random(seed))
        while C.to_move(s) == (0, "main"):
            C.do(s, bot.move(s))
        assert s.phase == "block"
        for block in [None, *(m for m in C.moves(s) if m[0] == "block")]:
            met = C.clone(s)
            if block:
                C.do(met, block)
            C.do(met, ("hold",))
            assert met.winner == 0
    match, chair = seated(mirth_wins(), "mirth", "forge")
    monkeypatch.setattr(thinking, "time", SimpleNamespace(monotonic=time.process_time))  # its seconds, however crowded the machine
    said = thinking.think(chair, 2.0)
    assert "1. WINS THIS TURN whatever they hold or answer" in said and "\n2." not in said
    end = tuple(m for m in match.legal("p1") if m.kind == "end")
    thinking.think(chair, 2.0, [end])
    assert "the best one this turn for sure" in thinking.doubt(chair, end)


def bulwark_nearly_dead() -> C.State:
    """Four robots at home and a mortar take the last six of a workshop at the end of their turn, without an attack; a hit on one that has
    no damage keeps it from firing."""
    return laid(16, ("bulwark", "bulwark"), 9, (22, 6), ("", "Containment Lining, Bunker Cradle, Sentinel Crane, Reactive Shielding, Repair Subroutine, Riot Mortar"),
                (0, "Embankment"), (0, "Embankment"), (0, "Bastion Frame: Reactive Shielding"), (0, "Counterweight Walker: Riot Mortar, Coolant Cradle, Vault Bracer, Containment Lining", "tired"),
                (1, "Containment Sergeant"), (1, "Embankment"), (1, "Mortar Lieutenant: Riot Mortar", 4))


def test_no_turn_ends_dead_to_what_stands_across():
    """Hard hit the one robot that was exhausted anyway, and was dead; a line told to a guest left the other side the same win (22)."""
    bots = [Bot(seat, HARD, random.Random(1)) for seat in C.SEATS]
    s = turn_of(bulwark_nearly_dead(), *bots)
    C.do(s, ("end",))
    assert s.phase != "over"
    for line in GAME.lines(ClankersGame(bulwark_nearly_dead()), "p2", "bulwark", 1.0, 1)[:3]:
        game = ClankersGame(bulwark_nearly_dead())
        for move in line:
            assert HAND.apply(game, move).ok
        s = turn_of(game.state, *bots) if game.state.turn == 16 else game.state
        C.do(s, ("end",))
        assert s.phase != "over", [m.label for m in line]


def test_somebody_stays_at_home_when_the_blow_can_come_out_of_their_hand():
    """Mirth's seven robots take 9 and Forge has 30 left: it sent all three of its own, and what Mirth added out of its hand was the end in 22 of 100
    matches played on from there, in 1 where one of the three stayed to block (2026-12-29)."""
    s = laid(7, ("forge", "mirth"), 5, (30, 28), ("Carbon-Steel Drudge, Apex Coilgun, Heavy Assembly, Ironclad Foreman, Big Swing, BUZZSAW MK-III",
                                                  "Crowd Marcher, Skitterswarm, Skitterswarm, Joyful Walker"),
             (0, "Salvager-7: Modular Railgun", 2), (0, "Smelter Frame: Sacrificial Plating, Buzzsaw Arm", 3), (1, "Sparkbot", "tired", 1), (1, "Whirring Initiate"),
             (1, "Affection-Bot", "tired"), (1, "Tinkerling", "tired"), (1, "Tinkerling"), (1, "Affection-Bot: Scout Drone"), (1, "Affection Module"))
    s.seats[1].machines.append(piece(s, "Mass-Production Line"))
    bot = Bot("p1", HARD, random.Random(0))
    while s.phase == "main" and s.active == 0:
        C.do(s, bot.move(s))
    assert s.sent and any(r.ready for r in s.seats[0].floor)


def test_a_line_that_won_on_one_floor_may_lose_on_another():
    """Loop Engine runs Subroutine Cascade again, the Tinkerlings break, and Ethos walks in. Where a Joyful Walker stands, each of them
    costs its workshop 1 and it is Ethos that falls: Hard, which tries what won before first, broke down there (22)."""
    def after_mirths_turn(*more: str) -> C.State:
        s = laid(11, ("mirth", "ethos"), 10, (9, 1), ("", ""), *[(0, "Tinkerling")] * 8, *[(1, n) for n in (*["Subroutine Core"] * 3, "Loop Engine")])
        s.seats[1].spent.append(give(s, 1, "Subroutine Cascade"))
        s.seats[1].hand.clear()
        for name in more:  # last: the others go by the same ids on both floors
            stand(s, 0, name)
        C.do(s, ("end",))
        return in_sight(s, 0)

    danger = Danger(1, HARD.sure, lambda: False)
    assert danger.wins(after_mirths_turn()) and not danger.wins(after_mirths_turn("Joyful Walker"))


def test_hard_keeps_what_it_can_build_with():
    """Fourteen power came at the one Foreman, he stood in the way, and Hard passed its next two turns with six dear cards and nothing to
    weld them on; it put the only cheap robot of its first hand back (24)."""
    s = laid(6, ("forge", "ethos"), 1, (29, C.WORKSHOP), ("Anvil Drone, Tungsten Walker, Hammer-On, Forge Stoke, Forge-Cannon", "Loop Engine, Loop Engine, Logic Buffer, Recursive Sentinel, Recursive Sentinel"),
             (0, "Ironclad Foreman"), (1, "Subroutine Core: Decoder Spike, Heuristic Lance"))
    core = s.seats[1].floor[0]
    core.turn = 14 - C.powers(s, 1)[0]
    C.do(s, ("send", core.id)), C.do(s, ("fight",))
    assert all(Bot("p1", HARD, random.Random(seed)).move(s) == ("hold",) for seed in range(2))
    s = C.new_game(1, "ethos", "forge")
    for x, name in zip(s.seats[0].hand, ("Garbage Collector", "Scrap Salvo", "Heuristic Lance", "Heuristic Sentry", "Diagnostic Sweep", "Recursive Sentinel")):
        s.names[x] = C.card(name)
    bot = Bot("p1", HARD, random.Random(1))
    while C.to_move(s) == (0, "mulligan"):
        C.do(s, bot.move(s))
    assert "Heuristic Sentry" in [c.name for _, c in C.in_hand(s, 0)]


def test_hard_lays_its_sprinkler_while_small_robots_stand_across():
    """It held Workshop Sprinkler from its first hand until turn 10, against a deck whose robots have 1 body (24)."""
    s = laid(8, ("mirth", "bulwark"), 3, (34, 33), ("", "Workshop Sprinkler, Containment Lining, Riot Mortar, Reactive Shielding"),
             *[(0, n) for n in ("Tinkerling", "Skitterswarm", "Whirring Initiate", "Tinkerling", "Magenta Buzzer", "Tinkerling", "Linked Crawler")],
             (1, "Embankment"), (1, "Mortar Lieutenant"), (1, "Bastion Frame", 2))
    bot = Bot("p2", HARD, random.Random(1))
    while C.to_move(s) == (1, "main"):
        C.do(s, bot.move(s))
    assert names(s.seats[1].machines) == ["Workshop Sprinkler"]


@pytest.mark.parametrize("level", (REGULAR, HARD))
def test_a_robot_the_sprinkler_has_hit_is_still_blocked(level):
    """Who weighed its blocks let the attack set out once more: the Sprinkler hit it a second time there, and it was held to be gone before
    it came (24)."""
    s = laid(9, ("mirth", "bulwark"), 10, (C.WORKSHOP, 2), ("", ""), (0, "Quickforge Drudge"), (1, "Embankment"))
    big = s.seats[0].floor[0]
    big.dmg = C.body(big) - 2
    s.seats[1].machines.append(piece(s, "Workshop Sprinkler"))
    C.do(s, ("send", big.id)), C.do(s, ("fight",))
    bot = Bot("p2", level, random.Random(1))
    while s.phase == "block":
        C.do(s, bot.move(s))
    assert s.phase != "over"


def ethos_at_a_wall() -> C.State:
    """A stripped frame, two more, and nine compute."""
    s = laid(15, ("ethos", "bulwark"), 9, (16, 26), ("Recursive Sentinel, Subroutine Cascade, Diagnostic Sweep, Heuristic Lance, Garbage Collector, Subroutine Cascade",
                                                       "Sentinel Crane, Reactive Shielding, Counterweight Walker, Embankment"),
             (0, "Maintenance Frame", 4), (0, "Subroutine Core"), (0, "Containment Scribe"), (1, "Embankment: Cipher Rotor, Logic Buffer"),
             (1, "Mortar Lieutenant: Containment Lining, Riot Mortar", "tired"), (1, "Containment Sergeant: Logic Lance"),
             (1, "Containment Sergeant: Riot Mortar, Logic Lance"), (1, "Vault Chassis"))
    s.yard = [piece(s, x) for x in ("Soft-Cycle Ridge", "Riot Baton")]
    return s


def mirth_with_a_crowd() -> C.State:
    return laid(7, ("mirth", "forge"), 5, (23, 32), ("Joybomb, Affection-Bot, Crowd Marcher, Swarm Surge, Joybuzzer, Sparkbot", ""),
                *[(0, n) for n in ("Sparkbot", "Linked Crawler", "Tinkerling", "Hum-Swarm Alpha", "Tinkerling")],
                (1, "Salvager-7: Buzzsaw Arm, Buzzsaw Arm", "tired"), (1, "Foundryman: Forge-Cannon, Joybuzzer", "tired"))


def first_turn(s: C.State, level: Level, tick: float) -> tuple[C.State, list[str]]:
    """The first seat's turn, and what it did; each look at the clock takes ``tick`` seconds of the level's."""
    bot, foe, clock, did = Bot("p1", level, random.Random(1)), Bot("p2", QUICKEST, random.Random(1), sees=True), itertools.count(), []
    bot.clock = lambda: next(clock) * tick
    while s.phase != "over" and s.active == 0:
        m = (foe if C.to_move(s)[0] else bot).move(s)
        if not C.to_move(s)[0]:
            did.append(C.label(s, m))
        C.do(s, m)
    return s, did


@pytest.mark.parametrize("tick", [0.001, 9.0])
def test_no_stripped_robot_goes_alone_at_a_wall(tick):
    """The frame of 2 and 2 went alone at three that were ready, broke on one that hits for 9, and then both Cascades were run (24)."""
    did = first_turn(ethos_at_a_wall(), HARD, tick)[1]
    fight = next((i for i, x in enumerate(did) if x.startswith("Attack with")), len(did))
    assert "Attack with Maintenance Frame" not in did and not [x for x in did[fight:] if x.startswith("Run Subroutine Cascade")], did


@pytest.mark.parametrize("position", [ethos_at_a_wall, mirth_with_a_crowd])
def test_with_no_time_at_all_hard_still_plays_its_turn(position):
    """A clock that had run out ended the search halfway, and with it the turn: compute unspent, or one robot sent for want of anything better (24)."""
    (late, did), (regular, _) = first_turn(position(), HARD, 1e6), first_turn(position(), REGULAR, 0.0)
    assert len(did) > 1
    assert late.phase == "over" and late.winner == 0 or JUDGE.worth(late, 0) > JUDGE.worth(regular, 0) - 12, did


def two_swings() -> ClankersGame:
    """An opening hand that holds two of Big Swing, the first seat to move."""
    game = new_game(3, "forge", "bulwark")
    s = game.state
    hand, lib = s.seats[0].hand, s.seats[0].lib
    for x in [x for x in [*hand, *lib] if s.names[x].name == "Big Swing"][:2]:
        if x in lib:
            other = next(y for y in hand if s.names[y].name != "Big Swing")
            lib[lib.index(x)], hand[hand.index(other)] = other, x
    return game


def test_a_first_hand_with_two_cards_alike():
    """A bot putting back the second of two alike asked for a move the table lists once, and the match stopped; a guest's line broke off
    there (22)."""
    for seed in range(20):
        for decks in (("ethos", "mirth"), ("forge", "bulwark")):
            game = ClankersGame(C.new_game(seed, *decks))
            while (d := PORT.decision(game)) and d.kind == "mulligan":
                assert PORT.apply(game, Bot(d.seat, (HARD, REGULAR)[seed % 2], random.Random(seed)).decide(game, d, PORT)).ok
    lines = GAME.lines(two_swings(), "p1", "forge", 1.0, 1)
    assert any(sum("Big Swing" in m.label for m in line) == 2 for line in lines) and all(line[-1].kind == "keep" for line in lines)


def test_what_a_guest_is_told_of_a_first_hand():
    """A poor hand and a new one both read "WINS 49%", and the AI kept hands that thousands of matches call 27 and 34 points worse (22). What
    to keep hangs on the deck across: a Sprinkler wins against Mirth's crowd and does nothing against a wall."""
    game = two_swings()
    lines = GAME.lines(game, "p1", "forge", 1.0, 1)
    new, same = next(x for x in lines if len(x) > 1), next(x for x in lines if len(x) == 1)
    won = [sum(GAME.try_line(game, "p1", line, seed) for seed in range(6)) / 6 for line in (new, same)]
    assert won[0] > won[1] + 0.1
    kept = []
    for foe in ("mirth", "bulwark"):
        s = C.new_game(3, "bulwark", foe)
        s.seats[0].hand.clear()
        for name in ("Bastion Frame", "Workshop Sprinkler", "Coolant Cradle", "Bunker Cradle", "Sentinel Crane", "Burnout Protocol"):
            give(s, 0, name)
        kept.append(not any("Workshop Sprinkler" in m.label for m in GAME.lines(ClankersGame(s), "p1", "bulwark", 1.0, 1)[0]))
    assert kept == [True, False]


def test_who_plays_a_line_on_takes_a_win_within_reach():
    """Blocks read "WINS 100%", and then a part welded after the fight and Big Swing took the last 24 of the workshop (22)."""
    s = laid(9, ("forge", "mirth"), 6, (20, 10), ("Big Swing, Ironclad Foreman, Tungsten Walker, Lugnut Cradle, Modular Railgun", ""),
             (0, "Smelter Frame: Anvil Drone, Lugnut Cradle", "tired"), (1, "Sparkbot"), (1, "Linked Crawler: Joybuzzer"), (1, "Whirring Initiate"))
    assert [GAME.play_out(ClankersGame(C.clone(s)), "p2", seed) for seed in range(6)] == [0.0] * 6


def test_a_guest_has_lines_from_an_attack_half_sent():
    """They were empty once a robot had been sent (22)."""
    s = laid(5, ("forge", "bulwark"), 10, (C.WORKSHOP,) * 2, ("", ""), (0, "Heavy Assembly: Forge-Cannon"), (0, "Sparkbot"))
    C.do(s, ("send", s.seats[0].floor[0].id))
    lines = GAME.lines(ClankersGame(s), "p1", "forge", 1.0, 1)
    assert lines and any(m.kind == "fight" for line in lines for m in line)


def test_what_a_guest_reads_of_a_move():
    """"They: Block their Salvager-7", and it was the reader's own; a weld there is no compute for was only "no move there", and the AI asked for
    it again; a part welded on was told as gone "out of sight" (22)."""
    s = laid(5, ("forge", "bulwark"), 1, (C.WORKSHOP,) * 2, (f"Buzzsaw Arm, Forge-Cannon", ""), (0, "Smelter Frame"), (1, "Salvager-7"))
    match, chair = seated(s, "forge", "bulwark")
    welds = {C.card(s.names[m.source].name).cost: m for m in match.legal("p1") if m.kind == "weld"}
    poor, able = welds[4], welds[1]
    ids, why = chair.meant([f"{poor.id} c99"])
    assert not ids and "Costs" in poor.disabled_reason and poor.disabled_reason in why
    said = chair.attempt([able.id])
    assert f"-> on [{telling.short(able.targets[0])}]" in said and "cost on" not in said and "out of sight" not in said
    C.do(s, ("send", s.seats[0].floor[0].id)), C.do(s, ("fight",))
    block = next(m for m in HAND.legal(match.game, HAND.decision(match.game)) if m.kind == "block")
    assert "their Smelter Frame" in block.label and "your Smelter Frame" in GAME.heard(match.game, block) and "their " not in GAME.heard(match.game, block)
