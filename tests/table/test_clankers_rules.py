"""The rules of Clankers as the wiki tells them (`src/wiki/clankers.py`), each played on a small floor. Every section of its manual names its test here."""
from __future__ import annotations

import json
import random
import re

import pytest

from src.ai.clankers.port import HAND, ClankersGame, deal_hidden, position
from src.engine import clankers_core as C
from src.wiki import clankers as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.table.clankers_floor import attack, begun, floor, give, names, piece, stand


# 22: a rule that nobody plays may be wrong for months, and the page's own words had other numbers than the rules.
def test_the_wiki_names_a_test_for_every_chapter_and_the_page_says_its_words():
    assert proof_faults(wiki.build()) == []
    assert json.loads(client_source("games/clankers/said.json")) == wiki.said(), "python -m src.wiki.clankers > said.json"


def test_a_robot_rests_the_turn_it_is_built_and_a_part_works_at_once():
    s = floor()
    old, new, gun = stand(s, 0, "Carbon-Steel Drudge"), give(s, 0, "Heavy Assembly"), give(s, 0, "Buzzsaw Arm")
    C.do(s, ("build", new))
    C.do(s, ("weld", gun, old.id))
    assert ("send", new) not in C.moves(s)
    attack(s, old)
    assert s.seats[1].life == C.WORKSHOP - old.card.power - C.card("Buzzsaw Arm").power


def test_a_hit_goes_from_the_outside_in_and_the_rest_goes_on_into_the_workshop():
    s = floor()
    big, wall = stand(s, 0, "Carbon-Steel Drudge", "Riot Mortar", "Riot Mortar", "Bunker Cradle"), stand(s, 1, "Bastion Frame", "Vault Bracer", "Buzzsaw Arm")
    hit, chassis, parts = C.power(s, 0, big), wall.body, sum(p.body for p in wall.parts)
    assert parts < hit < C.body(wall)
    attack(s, big, block=(wall, big))
    assert wall.parts == [] and wall.body == chassis - (hit - parts) and s.seats[1].life == C.WORKSHOP
    assert {"Buzzsaw Arm", "Vault Bracer"} <= set(names(s.yard))
    big.ready, s.fought, s.active = True, False, 0
    left = C.power(s, 0, big) - wall.body
    attack(s, big, block=(wall, big))
    assert not C.has(s, wall.id) and s.seats[1].life == C.WORKSHOP - left


def test_what_comes_off_lies_in_the_yard_whole_and_either_side_may_weld_it():
    s = floor()
    taker, owner = stand(s, 0, "Heavy Assembly", "Bunker Cradle"), stand(s, 1, "Embankment", "Riot Baton")
    attack(s, taker, block=(owner, taker))
    arm, theirs = s.yard[0], C.clone(s)
    assert (arm.card.name, arm.dmg) == ("Riot Baton", 0)
    C.do(theirs, ("end",))
    assert ("yard", arm.id, owner.id) in C.moves(theirs)
    had = s.seats[0].compute
    C.do(s, ("yard", arm.id, taker.id))
    assert names(taker.parts)[-1] == "Riot Baton" and s.seats[0].compute == had - C.YARD_PRICE and not s.yard


def test_a_robot_blocks_one_attacker_and_only_when_it_is_ready():
    s = floor()
    a, b, guard, tired = (stand(s, seat, "Sparkbot") for seat in (0, 0, 1, 1))
    tired.ready = False
    C.do(s, ("send", a.id)), C.do(s, ("back", a.id))
    assert a.ready
    C.do(s, ("send", a.id)), C.do(s, ("send", b.id)), C.do(s, ("fight",))
    assert set(C.moves(s)) == {("block", guard.id, a.id), ("block", guard.id, b.id), ("hold",)}
    C.do(s, ("block", guard.id, b.id))
    assert C.moves(s) == [("hold",)]
    C.do(s, ("hold",))
    assert s.seats[1].life == C.WORKSHOP - C.card("Sparkbot").power and not any(m[0] == "send" for m in C.moves(s)), "one attack a turn"


def test_a_turn_as_the_wiki_tells_it():
    s = C.new_game(1, "forge", "bulwark")
    first, second = s.seats[0].hand[:2]
    C.do(s, ("back under", first)), C.do(s, ("back under", second)), C.do(s, ("keep",))
    assert len(s.seats[0].hand) == C.HAND and not {first, second} & set(s.seats[0].hand) and C.to_move(s) == (1, "mulligan")
    s = begun(4, "forge", "ethos")
    given = [s.seats[0].compute]
    while s.turn < 7:
        s.seats[s.active].hand[:] = s.seats[s.active].hand[:2]
        C.do(s, ("end",))
        given.append(s.seats[s.active].compute)
        assert len(s.seats[s.active].hand) == (C.HAND + 1 if s.turn == 2 else C.HAND)  # who held six already draws one
    first = C.compute_on(1)
    assert given == [first, first + 1, first + 1, first + 2, first + 2, first + 2, first + 3]  # the second one is a turn ahead, twice
    s.seats[s.active].hand.clear(), s.seats[s.active].lib.clear()
    left = s.seats[s.active].life
    C.do(s, ("end",)), C.do(s, ("end",))
    assert s.seats[s.active].life == left and not s.seats[s.active].hand  # an empty deck costs nothing


def test_a_drone_climbs_down_and_stands_guard_after_its_robot_attacked():
    s = floor()
    saw, host = give(s, 0, "Tickle-Saw"), stand(s, 0, "Sparkbot")
    C.do(s, ("build", saw))
    assert ("send", saw) in C.moves(s), "a drone may attack at once"
    C.do(s, ("climb", saw, host.id))
    assert names(host.parts) == ["Tickle-Saw"] and len(s.seats[0].floor) == 1
    C.do(s, ("end",)), C.do(s, ("end",))
    attack(s, host)
    C.do(s, ("down", saw))
    drone = C.find(s, saw)[1]
    assert host.parts == [] and not host.ready and drone.ready and not any(m[0] in ("climb", "down") for m in C.moves(s)), "once a turn"
    theirs = stand(s, 1, "Sparkbot")
    C.do(s, ("end",)), C.do(s, ("send", theirs.id)), C.do(s, ("fight",))
    assert ("block", saw, theirs.id) in C.moves(s)
    C.do(s, ("block", saw, theirs.id)), C.do(s, ("hold",))
    assert "Tickle-Saw" in names(s.yard), "it is a part again when it breaks"


def test_a_program_and_a_machine_as_the_wiki_tells_it():
    s = floor()
    theirs, salvo, baffle = stand(s, 1, "Tinkerling", "Vault Bracer"), give(s, 0, "Scrap Salvo"), give(s, 0, "Containment Baffle")
    C.do(s, ("run", salvo, theirs.id))
    assert not C.has(s, theirs.id) and s.seats[1].life == C.WORKSHOP  # past the plate and the chassis, and no further
    C.do(s, ("set up", baffle))
    assert names(s.seats[0].machines) == ["Containment Baffle"] and not any(baffle in m[1:] for m in C.moves(s))


def test_the_clock_ends_a_match_nobody_wins():
    s = C.new_game(3, "bulwark", "bulwark")
    while C.to_move(s) is not None:
        C.do(s, ("end",) if ("end",) in C.moves(s) else C.moves(s)[0])
    assert s.cause == "overtime"
    s = floor()
    s.seats[0].life = s.seats[1].life = 0
    C.settle(s)
    assert s.phase == "over" and s.winner is None, "both at once: nobody wins"


def test_the_signs_as_the_wiki_tells_it():
    """No sign the table can draw is missing in the wiki, and none that is explained there is cut in two by a word that is (24)."""
    page, does = client_source("games/clankers/does.tsx"), json.loads(client_source("games/clankers/does.json"))

    def drawn(where: str) -> set[str]:
        return set(re.findall(r"^  (\w+): (?:[<(]|PATHS)", re.search(rf"^const {where}\b.*?^}}", page, re.M | re.S)[0], re.M))

    told = re.findall(r"\[(\w+)( [^\]]+)?\] \S", " ".join(p for id, _, paragraphs, *_ in wiki.MANUAL if id == "signs" for p in paragraphs))
    names = {name for name, _ in told}
    assert names == drawn("PATHS") | drawn("BARE") and not names & {word.lower() for word, *_ in wiki.WORDS}
    signs = {told.rpartition(":")[2] for group in does.values() for told in group.values()}
    assert {t.split()[0] for t in signs if " " in t} <= {name for name, n in told if n}, "with a number where it has one"
    assert {n.strip() for name, n in told if name == "at"} == drawn("WHEN") | {"{N3}"}


@pytest.mark.parametrize("seat", (0, 1))
def test_six_parts_and_no_robot_is_no_end(seat):
    """Whoever held six parts and no robot drew nothing any more: from their third turn on they could only end the turn (24, the match
    d640ca0db784415a). Every turn brings a card."""
    s = begun(3, "forge", "forge")
    me = s.seats[seat]
    while s.active != seat:
        C.do(s, ("end",))
    parts = [x for x in me.hand + me.lib if s.names[x].kind in C.PARTS and not s.names[x].drone][:C.HAND]
    robot = next(x for x in me.hand + me.lib if s.names[x].name == "Foundryman")
    me.hand, me.lib, me.compute = parts[:], [x for x in me.lib if x not in (*parts, robot)] + [robot], 1
    assert C.moves(s) == [("end",)]
    C.do(s, ("end",)), C.do(s, ("end",))
    assert me.hand == [*parts, robot] and ("build", robot) in C.moves(s)


def test_a_broken_robot_leaves_the_attack_it_was_sent_on():
    """A robot sent to attack broke before the attack, and the match stopped (22)."""
    s = floor()
    mine, other = stand(s, 0, "Sparkbot"), stand(s, 0, "Heavy Assembly")
    C.do(s, ("send", mine.id)), C.do(s, ("send", other.id))
    C.do(s, ("run", give(s, 0, "Scrap Salvo"), mine.id))
    assert s.sent == [other.id]
    C.do(s, ("fight",))
    assert s.seats[1].life < C.WORKSHOP


def test_any_moves_at_all_keep_the_match_whole():
    """Random play over the four decks (22): every card is in one place, no two moves read alike, and a seat's own copy of the match is
    the match as it sees it."""
    ids = list(C.decks())
    for seed in range(8):
        s, rng = C.new_game(seed, ids[seed % 4], ids[(seed * 3 + 1) % 4]), random.Random(seed)
        game = ClankersGame(s)
        while (d := HAND.decision(game)) is not None:
            acts = HAND.legal(game, d)
            able = [a for a in acts if not a.disabled_reason]
            assert able and len({a.label for a in acts}) == len(acts) and all(x.compute >= 0 for x in s.seats)
            places = [x for seat in s.seats for x in (*seat.hand, *seat.lib, *seat.spent, *(m.id for m in seat.machines),
                                                      *(p for r in seat.floor for p in (r.id, *(q.id for q in r.parts))))] + [p.id for p in s.yard]
            assert len(set(places)) == len(places)
            me, dealt = C.to_move(s)[0], game.copied()
            deal_hidden(dealt.state, me, random.Random(1))
            assert position(dealt.state, me) == position(s, me)
            assert HAND.apply(game, rng.choice(able)).ok


def test_what_cannot_be_done_says_why():
    """A robot that may not block (22), a gun that takes two mounts, a program, a robot or a part that finds nothing (24) gave no reason,
    or "Nothing to do it to"."""
    s = floor()
    held, tired, armed = stand(s, 1, "Smelter Frame", "Containment Lattice"), stand(s, 1, "Smelter Frame"), stand(s, 1, "Smelter Frame", "Riot Baton")
    tired.ready, buzzer = False, stand(s, 0, "Magenta Buzzer")
    stand(s, 1, "Smelter Frame")
    C.do(s, ("send", buzzer.id)), C.do(s, ("fight",))
    why = dict(C.refused(s))
    assert [why[m] for m in (("block", held.id), ("block", tired.id), ("block", armed.id, buzzer.id))] == [
        "Containment Lattice is on it", "Exhausted", "Only a robot with no parts can block it"]
    assert not set(why) & set(C.moves(s)) and all(C.label(s, m) for m in why)

    s = floor()
    full, nearly, empty = stand(s, 0, "Foundryman", "Modular Railgun", "Joybuzzer", "Joybuzzer"), stand(s, 0, "Foundryman", "Modular Railgun", "Joybuzzer"), stand(s, 0, "Heavy Assembly")
    lone, gun = stand(s, 0, "Tickle-Saw"), give(s, 0, "Apex Coilgun")
    s.yard.append(piece(s, "Modular Railgun"))
    why, can = dict(C.refused(s)), C.moves(s)
    assert why[("weld", gun, full.id)] == why[("yard", s.yard[0].id, full.id)] == why[("climb", lone.id, full.id)] == "No mount free"
    assert why[("weld", gun, nearly.id)] == "It takes 2 mounts, and 1 is free" and why[("weld", gun, lone.id)] == "Nothing can be welded on a drone"
    assert ("weld", gun, empty.id) in can and {m[2] for m in (*why, *can) if m[:2] == ("weld", gun) and len(m) > 2} == {r.id for r in s.seats[0].floor}

    s = floor()
    held = {c.name: give(s, 0, c.name) for c in C.catalog().values() if c.kind == C.PROGRAM and c.needs}
    why = {name: dict(C.refused(s)).get(("run", x)) for name, x in held.items()}
    assert all(why.values()) and why["Forge Stoke"] == "No part lies in the yard" and why["Hammer-On"] == "No robot of yours has a part"
    loop, shot = stand(s, 0, "Loop Engine"), stand(s, 0, "Mortar Lieutenant")
    why = dict(C.refused(s))
    assert (why[("act", loop.id, "0")], why[("act", shot.id, "0")]) == ("You have run no program in this match", "They have no robot")
