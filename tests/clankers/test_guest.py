"""What a visiting AI is told at Clankers."""
from __future__ import annotations

import random
from dataclasses import replace

from src.ai.clankers.bot import HARD, Bot
from src.ai.clankers.port import HAND, PORT, SEATS, ClankersGame, new_game
from src.engine import clankers_core as C
from src.table import telling, thinking
from src.table.game import Setup
from src.table.games.clankers import GAME, Clankers
from src.table.guest import Guest, Seat
from src.table.match import Match
from tests.clankers.test_rules import give, stand
from tests.clankers.test_win import floor


def opening(seed: int, name: str) -> ClankersGame:
    """An opening hand that holds two of ``name``, the first seat to move."""
    game = new_game(seed, "forge", "bulwark")
    s = game.state
    hand, lib = s.seats[0].hand, s.seats[0].lib
    for x in [x for x in [*hand, *lib] if s.names[x].name == name][:2]:
        if x in lib:
            other = next(y for y in hand if s.names[y].name != name)
            lib[lib.index(x)], hand[hand.index(other)] = other, x
    return game


def test_an_opening_hand_with_two_alike_to_put_back_is_one_whole_line():
    """The line broke off at the second of two cards alike, and the hand was weighed as if nothing more went back (2026-12-22)."""
    game = opening(3, "Big Swing")
    s = game.state
    assert [s.names[x].name for x in s.seats[0].hand].count("Big Swing") == 2
    lines = GAME.lines(game, "p1", "forge", 1.0, 1)
    twice = [line for line in lines if sum("Big Swing" in m.label for m in line) == 2]
    assert twice and all(line[-1].kind == "keep" for line in lines)


def seated(seed: int) -> tuple[Match, Seat]:
    match = Match("1" * 16, Setup("clankers", ("forge", "mirth"), 1, "regular", seed, {}, 0))
    return match, Seat(match, Guest("CODE-2345"))


def played(match: Match, until) -> None:
    rng = random.Random(4)
    for _ in range(400):
        if match.ended is not None or until(match):
            return
        able = [a for a in match.legal(match.mover) if not a.disabled_reason]
        ahead = [a for a in able if a.kind in ("build", "weld", "send", "fight", "hold", "keep", "yard")]
        match.act(rng.choice(ahead or able).id, match.mover)


def test_the_other_side_hears_whose_robot_is_meant():
    """"They: Block their Salvager-7": it was the reader's own (2026-12-22)."""
    match, chair = seated(5)
    met = 0
    for _ in range(60):
        played(match, lambda m: any("their " in a.label for a in m.legal(m.mover) if not a.disabled_reason))
        if match.ended is not None:
            break
        mover = match.mover
        move = next(a for a in match.legal(mover) if not a.disabled_reason and "their " in a.label)
        reader = next(s for s in match.seats if s != mover)
        assert match.act(move.id, mover) is None
        heard = next(s for s in reversed(match.seen[reader]) if s.by == "foe" and s.kind == move.kind).label
        assert "their " not in heard and heard == move.label.replace("their ", "your ").replace("theirs", "yours"), heard
        met += 1
    assert met


def test_a_weld_there_is_no_compute_for_says_so():
    """It said only that this is no move there, and the AI asked for it again (2026-12-22)."""
    match, chair = seated(7)
    refused = lambda m: m.mover == "p1" and next((a for a in m.legal("p1") if a.kind == "weld" and "Costs" in (a.disabled_reason or "")), None)
    played(match, refused)
    move = refused(match)
    ids, why = chair.meant([f"{move.id} c99"])
    assert not ids and move.disabled_reason in why


def test_a_part_that_is_welded_on_is_told_as_being_there():
    """It was told as gone "out of sight", among what follows from it: its price on every robot, who may still attack (2026-12-22)."""
    match, chair = seated(9)
    weld = lambda m: m.mover == "p1" and next((a for a in m.legal("p1") if a.kind == "weld" and not a.disabled_reason), None)
    played(match, weld)
    move = weld(match)
    told = chair.attempt([move.id])
    assert f"[{telling.short(move.source)}]" in told and f"-> on [{telling.short(move.targets[0])}]" in told
    assert "cost on" not in told and "out of sight" not in told


def test_a_poor_opening_hand_is_not_told_as_good_as_a_new_one():
    """Both lines read "WINS 49%", played on for four turns, and the AI kept hands that thousands of matches call 27 and 34
    points worse (2026-12-22)."""
    game = opening(3, "Big Swing")
    lines = GAME.lines(game, "p1", "forge", 1.0, 1)
    new, same = next(x for x in lines if len(x) > 1), next(x for x in lines if len(x) == 1)
    won = [sum(GAME.try_line(game, "p1", line, seed) for seed in range(6)) / 6 for line in (new, same)]
    assert won[0] > won[1] + 0.1


def test_a_sure_win_is_told_as_one():
    """Played on by a quick player who did not see it through, the line that wins read "WINS 0%" (2026-12-22)."""
    s = floor(7, "mirth", "forge")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 5, 14, 27
    stand(s, 0, "Sparkbot", "Joybuzzer"), stand(s, 0, "Linked Crawler", "Joybuzzer")
    for name in ("Whirring Initiate", "Affection Module", "Tinkerling"):
        stand(s, 0, name)
    stand(s, 1, "Smelter Frame", "Forge-Cannon", "Lugnut Cradle", "Modular Railgun").ready = False
    stand(s, 1, "Salvager-7")
    for name in ("Affection Module", "Hum-Swarm Alpha", "Joybomb", "Mass-Production Line", "Whirring Initiate", "Affection-Bot"):
        give(s, 0, name)
    match = Match("1" * 16, Setup("clankers", ("mirth", "forge"), 1, "regular", 1, {}, 0))
    match.game.state = s
    match.now = replace(match.now, moves=HAND.legal(match.game, HAND.decision(match.game)), mover="p1")
    chair = Seat(match, Guest("CODE-2345"))
    told = thinking.think(chair, 2.0)
    assert "1. WINS THIS TURN whatever they hold or answer" in told and "\n2." not in told
    end = tuple(m for m in match.legal("p1") if m.kind == "end")
    thinking.think(chair, 2.0, [end])
    assert "the best one this turn for sure" in thinking.doubt(chair, end)
    other = Bot("p2", HARD, random.Random(1))
    while s.phase != "over" and s.turn == 7:
        if C.to_move(s)[0] == 1:
            C.do(s, other.move(s))
        else:
            for move in GAME.sure(match.game, "p1", 1.0, 1):
                assert HAND.apply(match.game, move).ok
    assert s.winner == 0


def test_who_plays_a_line_on_takes_a_win_within_reach():
    """Blocks read "WINS 100%", and then a part welded after the fight and Big Swing took the last 24 of the workshop (2026-12-22)."""
    s = floor(9, "forge", "mirth")
    s.seats[0].compute, s.seats[0].life, s.seats[1].life = 6, 20, 10
    stand(s, 0, "Smelter Frame", "Anvil Drone", "Lugnut Cradle").ready = False
    stand(s, 1, "Sparkbot"), stand(s, 1, "Linked Crawler", "Joybuzzer"), stand(s, 1, "Whirring Initiate")
    for name in ("Big Swing", "Ironclad Foreman", "Tungsten Walker", "Lugnut Cradle", "Modular Railgun"):
        give(s, 0, name)
    assert [GAME.play_out(ClankersGame(C.clone(s)), "p2", seed) for seed in range(6)] == [0.0] * 6


def test_no_line_told_leaves_the_other_side_its_win():
    """Four robots at home and a mortar take the last six of a workshop at the end of their turn; a hit on one that has no
    damage keeps it from firing."""
    s = floor(16, "bulwark", "bulwark")
    s.seats[1].compute, s.seats[1].life, s.seats[0].life = 9, 6, 22
    stand(s, 0, "Embankment"), stand(s, 0, "Embankment"), stand(s, 0, "Bastion Frame", "Reactive Shielding")
    stand(s, 0, "Counterweight Walker", "Riot Mortar", "Coolant Cradle", "Vault Bracer", "Containment Lining").ready = False
    stand(s, 1, "Containment Sergeant"), stand(s, 1, "Embankment")
    stand(s, 1, "Mortar Lieutenant", "Riot Mortar").dmg = 4
    for name in ("Containment Lining", "Bunker Cradle", "Sentinel Crane", "Reactive Shielding", "Repair Subroutine", "Riot Mortar"):
        give(s, 1, name)
    for line in GAME.lines(ClankersGame(s), "p2", "bulwark", 1.0, 1):
        game = ClankersGame(C.clone(s))
        for move in line:
            assert HAND.apply(game, move).ok
        then, bots = game.state, [Bot(seat, HARD, random.Random(1)) for seat in SEATS]
        while then.turn == 16:
            C.do(then, bots[C.to_move(then)[0]].move(then))
        C.do(then, ("end",))
        assert then.phase != "over", [m.label for m in line]


def test_what_a_guest_is_told_to_keep_hangs_on_the_deck_across():
    """A Workshop Sprinkler wins the match against Mirth's crowd and does nothing against a wall."""
    kept = {}
    for foe in ("mirth", "bulwark"):
        s = C.new_game(3, "bulwark", foe)
        s.seats[0].hand.clear()
        for name in ("Bastion Frame", "Workshop Sprinkler", "Coolant Cradle", "Bunker Cradle", "Sentinel Crane", "Burnout Protocol"):
            give(s, 0, name)
        line = GAME.lines(ClankersGame(s), "p1", "bulwark", 1.0, 1)[0]
        kept[foe] = not any("Workshop Sprinkler" in m.label for m in line)
    assert kept == {"mirth": True, "bulwark": False}
