"""The rules of Clankers, each played on a small floor."""
from __future__ import annotations

import random

import pytest

from src.ai.clankers.bot import HARD, Bot
from src.ai.clankers.port import HAND, PORT, ClankersGame, deal_hidden, position
from src.engine import clankers_core as C
from src.table.games.clankers import GAME, Clankers


def begun(seed: int, first: str, second: str) -> C.State:
    s = C.new_game(seed, first, second)
    C.do(s, ("keep",))
    C.do(s, ("keep",))
    return s


@pytest.fixture
def s() -> C.State:
    """A match in the first seat's third turn, with nothing on either floor and nobody holding a card."""
    s = begun(1, "forge", "bulwark")
    for seat in s.seats:
        seat.hand.clear()
    s.turn, s.active = 5, 0
    s.seats[0].compute = 10
    return s


def stand(s: C.State, seat: int, chassis: str, *parts: str) -> C.Robot:
    """A robot that has stood there since last turn, its parts from the inside out."""
    r = C.Robot(C.new_id(s), C.card(chassis))
    r.fresh = False
    r.parts = [C.Piece(C.new_id(s), C.card(p)) for p in parts]
    s.seats[seat].floor.append(r)
    return r


def give(s: C.State, seat: int, name: str) -> str:
    x = C.new_id(s)
    s.names[x] = C.card(name)
    s.seats[seat].hand.append(x)
    return x


def attack(s: C.State, robot: C.Robot, blocker: C.Robot | None = None) -> None:
    C.do(s, ("send", robot.id))
    C.do(s, ("fight",))
    if blocker is not None:
        C.do(s, ("block", blocker.id, robot.id))
    if s.phase == "block":
        C.do(s, ("hold",))


def names(pieces) -> list[str]:
    return [p.card.name for p in pieces]


def test_cards_put_back_before_the_first_turn_are_drawn_anew_once():
    s = C.new_game(1, "forge", "bulwark")
    first, second = s.seats[0].hand[:2]
    C.do(s, ("back under", first))
    C.do(s, ("back under", second))
    C.do(s, ("keep",))
    assert len(s.seats[0].hand) == C.HAND and not {first, second} & set(s.seats[0].hand)
    assert C.to_move(s) == (1, "mulligan")
    C.do(s, ("keep",))
    assert C.to_move(s) == (0, "main") and s.turn == 1


@pytest.mark.parametrize("first,second", [("ethos", "mirth"), ("forge", "bulwark")])
def test_the_opponent_changes_a_first_hand_with_two_cards_alike(first, second):
    for seed in range(40):
        game = ClankersGame(C.new_game(seed, first, second))
        while (d := PORT.decision(game)) and d.kind == "mulligan":
            bot = Bot(d.seat, HARD, random.Random(seed))
            assert PORT.apply(game, bot.decide(game, d, PORT)).ok


def test_a_robot_rests_the_turn_it_is_built_and_a_part_works_at_once(s):
    old = stand(s, 0, "Carbon-Steel Drudge")
    new, gun = give(s, 0, "Heavy Assembly"), give(s, 0, "Buzzsaw Arm")
    C.do(s, ("build", new))
    C.do(s, ("weld", gun, old.id))
    assert ("send", new) not in C.moves(s)
    attack(s, old)
    assert s.seats[1].life == C.WORKSHOP - old.card.power - C.card("Buzzsaw Arm").power


def test_a_hit_goes_from_the_outside_in_and_the_rest_goes_on_into_the_workshop(s):
    big = stand(s, 0, "Carbon-Steel Drudge", "Riot Mortar", "Riot Mortar", "Bunker Cradle")
    wall = stand(s, 1, "Bastion Frame", "Vault Bracer", "Buzzsaw Arm")
    hit, had = C.power(s, 0, big), C.body(wall)
    wall_body, bracer, saw = wall.body, wall.parts[0].body, wall.parts[1].body
    assert saw + bracer < hit < had
    attack(s, big, wall)
    assert wall.parts == [] and wall.body == wall_body - (hit - saw - bracer)
    assert {"Buzzsaw Arm", "Vault Bracer"} <= set(names(s.yard))
    assert s.seats[1].life == C.WORKSHOP

    big.ready, s.fought, s.active = True, False, 0
    left = C.power(s, 0, big) - wall.body
    attack(s, big, wall)
    assert not C.has(s, wall.id) and s.seats[1].life == C.WORKSHOP - left


def test_what_comes_off_lies_in_the_yard_whole_and_either_side_may_weld_it(s):
    taker = stand(s, 0, "Heavy Assembly", "Bunker Cradle")
    owner = stand(s, 1, "Embankment", "Riot Baton")
    attack(s, taker, owner)
    arm = s.yard[0]
    assert (arm.card.name, arm.dmg) == ("Riot Baton", 0)
    had = s.seats[0].compute
    C.do(s, ("yard", arm.id, taker.id))
    assert names(taker.parts)[-1] == "Riot Baton" and s.seats[0].compute == had - C.YARD_PRICE and not s.yard


def test_a_needle_goes_past_every_part_to_the_chassis(s):
    lancer = stand(s, 0, "Recursive Sentinel", "Logic Lance")
    tall = stand(s, 1, "Smelter Frame", "Bunker Cradle", "Bunker Cradle")
    attack(s, lancer, tall)
    assert not C.has(s, tall.id) and names(s.yard).count("Bunker Cradle") == 2


def test_a_robot_blocks_one_attacker_and_only_when_it_is_ready(s):
    a, b = stand(s, 0, "Sparkbot"), stand(s, 0, "Sparkbot")
    guard, tired = stand(s, 1, "Sparkbot"), stand(s, 1, "Sparkbot")
    tired.ready = False
    for r in (a, b):
        C.do(s, ("send", r.id))
    C.do(s, ("fight",))
    assert set(C.moves(s)) == {("block", guard.id, a.id), ("block", guard.id, b.id), ("hold",)}
    C.do(s, ("block", guard.id, b.id))
    assert C.moves(s) == [("hold",)]


def test_a_lattice_is_welded_on_their_robot_and_holds_it_until_it_is_covered_or_gone(s):
    theirs = stand(s, 1, "Heavy Assembly")
    lock = give(s, 0, "Containment Lattice")
    assert ("weld", lock, theirs.id) in C.moves(s)
    C.do(s, ("weld", lock, theirs.id))
    C.do(s, ("end",))
    assert ("send", theirs.id) not in C.moves(s)
    s.seats[1].compute = 10
    C.do(s, ("weld", give(s, 1, "Buzzsaw Arm"), theirs.id))
    assert ("send", theirs.id) in C.moves(s)


def test_a_robot_that_may_not_block_says_why(s):
    held, tired, armed = stand(s, 1, "Smelter Frame", "Containment Lattice"), stand(s, 1, "Smelter Frame"), stand(s, 1, "Smelter Frame", "Riot Baton")
    tired.ready = False
    stand(s, 1, "Smelter Frame")
    buzzer = stand(s, 0, "Magenta Buzzer")
    C.do(s, ("send", buzzer.id))
    C.do(s, ("fight",))
    why = dict(C.refused(s))
    assert why[("block", held.id)] == "Containment Lattice is on it"
    assert why[("block", tired.id)] == "Exhausted"
    assert why[("block", armed.id, buzzer.id)] == "Only a robot with no parts can block it"
    assert not set(why) & set(C.moves(s))
    assert all(C.label(s, m) for m in why)


def test_the_blow_that_brought_the_loser_down_has_the_credit(s):
    s.seats[1].life = 1
    stand(s, 1, "Containment Sergeant")
    wall, frame = stand(s, 1, "Embankment"), stand(s, 0, "Smelter Frame")
    armed = stand(s, 0, "Smelter Frame", "Scout Drone")
    wall.plus = 5
    for r in (armed, frame):
        C.do(s, ("send", r.id))
    C.do(s, ("fight",))
    C.do(s, ("block", wall.id, armed.id))
    C.do(s, ("hold",))
    assert s.seats[0].life < C.WORKSHOP
    assert (s.winner, s.cause) == (0, "Smelter Frame")


@pytest.mark.parametrize("breaks", (False, True))
def test_who_did_most_of_the_damage_is_told_with_how_much(s, breaks):
    """Loop Engine stood on the last page for the last 2 of 40; Subroutine Core had done 38 (the critic, 2026-12-24)."""
    core, engine, _twin = stand(s, 0, "Subroutine Core"), stand(s, 0, "Loop Engine"), stand(s, 0, "Subroutine Core")
    assert GAME.board(ClankersGame(s), "p1")["did_most"] is None
    C.hurt(s, 1, 20, "Subroutine Core", core.id), C.hurt(s, 1, 18, "Subroutine Core", core.id)
    looked_ahead = C.clone(s)
    C.hurt(looked_ahead, 1, 9, "Loop Engine", engine.id)
    if breaks:
        core.dmg = 7
        C.settle(s)
    C.hurt(s, 1, 9, "Loop Engine", engine.id)  # there were 2 left
    C.settle(s)
    assert C.did_most(s) == ("Subroutine Core", core.id, 38, 1) and s.dealt[1, "Loop Engine", engine.id] == 2
    board = GAME.board(ClankersGame(s), "p1")
    shown = board["did_most"]["shown"]
    assert board["did_most"] == {"name": "Subroutine Core", "of": 1, "shown": shown, "amount": 38}
    assert (shown == core.id) is not breaks and board["cards"][shown]["name"] == "Subroutine Core" and board["cards"][shown]["parts"] == []


def test_what_a_part_did_stands_on_its_robot_and_what_the_ai_did_is_its_own(s):
    host = stand(s, 1, "Bastion Frame", "Riot Mortar")
    C.hurt(s, 0, 30, "Riot Mortar"), C.hurt(s, 0, 10, "Bastion Frame", host.id)
    C.settle(s)
    assert GAME.board(ClankersGame(s), "p2")["did_most"] == {"name": "Riot Mortar", "of": 1, "shown": host.id, "amount": 30}
    s.dealt = {(0, "BULWARK-9", ""): 40}
    assert GAME.board(ClankersGame(s), "p2")["did_most"] == {"name": "BULWARK-9", "of": 1, "shown": "core_p2", "amount": 40}
    s.dealt = {(0, "overtime", ""): 40}
    assert GAME.board(ClankersGame(s), "p2")["did_most"] == {"name": "Overtime", "of": 1, "shown": None, "amount": 40}


def test_robots_of_one_name_count_together_on_the_last_page(s):
    """Three Tinkerlings did 21 of 40 and one Quickforge Drudge 11: the page named the Drudge (a critic, 2026-12-24)."""
    crowd, drudge = [stand(s, 0, "Tinkerling") for _ in range(3)], stand(s, 0, "Quickforge Drudge")
    for r, n in zip(crowd, (6, 8, 7)):
        C.hurt(s, 1, n, "Tinkerling", r.id)
    C.hurt(s, 1, 8, "Swarm Surge"), C.hurt(s, 1, 20, "Quickforge Drudge", drudge.id)
    C.settle(s)
    assert GAME.board(ClankersGame(s), "p1")["did_most"] == {"name": "Tinkerling", "of": 3, "shown": crowd[1].id, "amount": 21}


def test_a_drone_is_built_alone_climbs_on_and_is_a_part_again_when_it_breaks(s):
    drone, host = give(s, 0, "Tickle-Saw"), stand(s, 0, "Affection-Bot")
    C.do(s, ("build", drone))
    assert ("send", drone) in C.moves(s), "a drone may attack at once"
    C.do(s, ("climb", drone, host.id))
    assert names(host.parts) == ["Tickle-Saw"] and len(s.seats[0].floor) == 1
    lone = stand(s, 1, "Joybuzzer")
    attack(s, host, lone)
    assert "Joybuzzer" in names(s.yard)


def test_a_broken_robot_leaves_the_attack_it_was_sent_on(s):
    """Found by random play: a robot sent to attack broke before the attack, and the match stopped."""
    mine = stand(s, 0, "Sparkbot")
    other = stand(s, 0, "Heavy Assembly")
    C.do(s, ("send", mine.id))
    C.do(s, ("send", other.id))
    s.seats[0].compute = 10
    C.do(s, ("run", give(s, 0, "Scrap Salvo"), mine.id))
    assert s.sent == [other.id]
    C.do(s, ("fight",))
    assert s.seats[1].life < C.WORKSHOP


def test_a_repair_takes_the_outermost_damage_first_and_never_more_than_there_is(s):
    r = stand(s, 0, "Carbon-Steel Drudge", "Vault Bracer")
    r.dmg, r.parts[0].dmg = 2, 1
    C.repair(s, r, 2)
    assert (r.dmg, r.parts[0].dmg) == (1, 0)
    C.repair(s, r)
    assert r.dmg == 0


def test_what_a_workshop_loses_for_one_that_is_gone_says_for_which(s):
    """The page shows it as that one breaks or comes off: nine broke, and nine blows of 1 came after them all (the critic, 2026-12-24)."""
    stand(s, 0, "Joyful Walker"), stand(s, 0, "Containment Sergeant")
    small, large = stand(s, 0, "Tinkerling"), stand(s, 1, "Vault Chassis", "Riot Mortar", "Vault Bracer")
    parts = [p.id for p in reversed(large.parts)]
    C.do(s, ("run", give(s, 0, "Burnout Protocol")))
    assert [(e["cause"], e["answers"]) for e in s.log if e["what"] == "workshop"] == [("Containment Sergeant", p) for p in parts]
    s.seats[1].machines.append(C.Piece(C.new_id(s), C.card("Workshop Sprinkler")))
    s.log = []
    attack(s, small)
    assert [(e["cause"], e["answers"]) for e in s.log if e["what"] == "workshop"] == [("Joyful Walker", small.id)]


def test_a_sprinkler_lasts_so_many_attacks_and_is_gone(s):
    """It hit whoever came for the rest of the match, and laid at once it won 79 of 100 against Mirth, never laid 10 (2026-12-24)."""
    small, large = stand(s, 0, "Tinkerling"), stand(s, 0, "Quickforge Drudge")
    machine = C.Piece(C.new_id(s), C.card("Workshop Sprinkler"))
    machine.dmg = machine.card.on["water"] - 1
    s.seats[1].machines.append(machine)
    s.log = []
    for r in (small, large):
        C.do(s, ("send", r.id))
    foreseen = GAME.board(ClankersGame(s), "p1")
    assert foreseen["cards"][machine.id]["water"] == 1 and foreseen["attack"]["water_after"] == {machine.id: 0}
    C.do(s, ("fight",))
    assert s.seats[0].floor == [large] and large.dmg == 1 and not s.seats[1].machines
    assert [(e["robot"], e["machine"]) for e in s.log if e["what"] == "hit"] == [(r.id, machine.id) for r in (small, large)]
    assert [e["machine"] for e in s.log if e["what"] == "dry"] == [machine.id]


def test_repair_subroutine_hits_all_of_theirs_but_who_is_sealed(s):
    wall, small, sealed = stand(s, 0, "Embankment"), stand(s, 1, "Tinkerling"), stand(s, 1, "Foundryman", "Tungsten Carapace")
    wall.dmg, s.seats[0].compute = 3, 2
    program = give(s, 0, "Repair Subroutine")
    C.do(s, ("run", program, wall.id))
    assert wall.dmg == 0 and small not in s.seats[1].floor and not sealed.dmg and not sealed.parts[0].dmg


def test_the_clock_ends_a_match_nobody_wins():
    s = C.new_game(3, "bulwark", "bulwark")
    while C.to_move(s) is not None:
        C.do(s, ("end",) if ("end",) in C.moves(s) else C.moves(s)[0])
    assert s.cause == "overtime" and s.turn < 50


@pytest.mark.parametrize("seed", range(8))
def test_any_moves_at_all_keep_the_match_whole(seed):
    """Random play over the four decks: every card is in one place, no two moves read alike, and a seat's own copy
    of the match is the match as it sees it."""
    ids = list(C.decks())
    s, rng = C.new_game(seed, ids[seed % 4], ids[(seed * 3 + 1) % 4]), random.Random(seed)
    game = ClankersGame(s)
    while (d := HAND.decision(game)) is not None:
        acts = HAND.legal(game, d)
        able = [a for a in acts if not a.disabled_reason]
        assert able and len({a.label for a in acts}) == len(acts)
        assert all(x.compute >= 0 for x in s.seats)
        places = [x for seat in s.seats for x in (*seat.hand, *seat.lib, *seat.spent, *(m.id for m in seat.machines),
                                                  *(p for r in seat.floor for p in (r.id, *(q.id for q in r.parts))))]
        places += [p.id for p in s.yard]
        assert len(set(places)) == len(places)
        me = C.to_move(s)[0]
        dealt = game.copied()
        deal_hidden(dealt.state, me, random.Random(1))
        assert position(dealt.state, me) == position(s, me)
        assert HAND.apply(game, rng.choice(able)).ok


def test_the_yard_can_be_bought_from_by_the_other_side_after_the_turn_passes(s):
    s.yard.append(C.Piece(C.new_id(s), C.card("Riot Mortar")))
    theirs = stand(s, 1, "Bastion Frame")
    C.do(s, ("end",))
    assert ("yard", s.yard[0].id, theirs.id) in C.moves(s)


def test_a_card_that_strikes_from_home_does_not_attack(s):
    gun = stand(s, 0, "Mortar Lieutenant")
    target = stand(s, 1, "Vault Chassis")
    C.do(s, ("act", gun.id, "0", target.id))
    assert target.dmg == C.power(s, 0, gun) - target.card.hard and gun.dmg == 0 and not gun.ready and not s.fought


def test_a_drone_climbs_down_and_stands_guard_after_its_robot_attacked(s):
    host = stand(s, 0, "Sparkbot", "Tickle-Saw")
    attack(s, host)
    saw = host.parts[0].id
    C.do(s, ("down", saw))
    assert host.parts == [] and not host.ready
    drone = C.find(s, saw)[1]
    assert drone.ready and not any(m[0] in ("climb", "down") for m in C.moves(s)), "once a turn"
    stand(s, 1, "Sparkbot")
    C.do(s, ("end",))
    C.do(s, ("send", s.seats[1].floor[0].id))
    C.do(s, ("fight",))
    assert ("block", saw, s.sent[0]) in C.moves(s)


def test_a_heavy_assembly_takes_over_a_robots_parts_in_their_order(s):
    old = stand(s, 0, "Carbon-Steel Drudge", "Buzzsaw Arm", "Tungsten Carapace")
    old.parts[1].dmg = 4
    new = give(s, 0, "Heavy Assembly")
    C.do(s, ("build", new))
    C.do(s, ("pick", old.id))
    r = C.find(s, new)[1]
    assert names(r.parts) == ["Buzzsaw Arm", "Tungsten Carapace"] and r.parts[1].dmg == 4 and old.parts == []


def test_each_program_makes_the_next_one_cheaper_for_ethos_and_a_loop_engine_runs_an_old_one_again():
    s = begun(2, "ethos", "forge")
    s.seats[0].hand.clear()
    s.seats[0].compute = 9
    engine, target = stand(s, 0, "Loop Engine"), stand(s, 1, "Heavy Assembly", "Bunker Cradle")
    first, second = give(s, 0, "Scrap Salvo"), give(s, 0, "Scrap Salvo")
    C.do(s, ("run", first, target.id))
    assert C.price(s, 0, C.card("Scrap Salvo")) == C.card("Scrap Salvo").cost - 1
    C.do(s, ("run", second, target.id))
    had = C.body(target)
    again = next(m for m in C.moves(s) if m[:2] == ("act", engine.id))
    C.do(s, again)
    C.do(s, ("pick", target.id))
    assert C.body(target) < had and len(s.seats[0].spent) == 2 and s.seats[0].programs == 3


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_the_opponents_choose_only_moves_the_table_offers(level):
    """A bot putting back the second of two alike asked for a move the table lists once, and the match stopped."""
    from src.ai.clankers import registry

    for seed, (a, b) in enumerate(registry.pairings()):
        match = registry.build_match(seed, a, b, *(registry.BOTS[level](seed + k, d) for k, d in enumerate((a, b))))
        while (d := PORT.decision(match.game)) is not None and match.game.state.turn < 6:
            assert PORT.apply(match.game, match.bots[d.seat].decide(match.game, d, PORT)).ok


def test_the_search_goes_on_from_an_attack_half_sent(s):
    """The lines an AI is shown were empty once a robot had been sent."""
    from src.ai.clankers.bot import HARD, Bot

    first, _ = stand(s, 0, "Heavy Assembly", "Forge-Cannon"), stand(s, 0, "Sparkbot")
    C.do(s, ("send", first.id))
    lines = Bot("p1", HARD, random.Random(1)).lines(s, 4)
    from src.ai.clankers.port import parse
    assert lines and all(parse(line[0]) in C.moves(s) for line in lines)
    assert any("fight" in line for line in lines)


def test_a_turn_as_the_wiki_tells_it():
    s = begun(4, "forge", "ethos")
    given = [s.seats[0].compute]
    while s.turn < 7:
        s.seats[s.active].hand[:] = s.seats[s.active].hand[:2]
        C.do(s, ("end",))
        given.append(s.seats[s.active].compute)
        assert len(s.seats[s.active].hand) == (C.HAND + 1 if s.turn == 2 else C.HAND)  # who held six already draws one
    first = C.compute_on(1)
    assert given == [first, first + 1, first + 1, first + 2, first + 2, first + 2, first + 3]  # the second one is a turn ahead, twice
    s.seats[s.active].hand.clear()
    s.seats[s.active].lib.clear()
    left = s.seats[s.active].life
    C.do(s, ("end",))
    C.do(s, ("end",))
    assert s.seats[s.active].life == left and not s.seats[s.active].hand  # an empty deck costs nothing


@pytest.mark.parametrize("seat", (0, 1))
def test_six_parts_and_no_robot_is_no_end(seat):
    """Whoever held six parts and had no robot drew nothing any more, so none came: from their third turn on they could only end the
    turn, and nothing said so (critic-14e in the match d640ca0db784415a, 2026-12-24)."""
    s = begun(3, "forge", "forge")
    me = s.seats[seat]
    while s.active != seat:
        C.do(s, ("end",))
    parts = [x for x in me.hand + me.lib if s.names[x].kind in C.PARTS and not s.names[x].drone][:C.HAND]
    robot = next(x for x in me.hand + me.lib if s.names[x].name == "Foundryman")
    me.hand, me.lib = parts[:], [x for x in me.lib if x not in (*parts, robot)] + [robot]
    me.compute = 1
    assert C.moves(s) == [("end",)]
    C.do(s, ("end",)), C.do(s, ("end",))
    assert me.hand == [*parts, robot] and ("build", robot) in C.moves(s)
    C.do(s, ("end",)), C.do(s, ("end",))
    assert len(me.hand) == C.HAND + 2  # and every turn brings one more


def test_a_program_and_a_machine_as_the_wiki_tells_it(s):
    theirs = stand(s, 1, "Tinkerling", "Vault Bracer")
    left = s.seats[1].life
    salvo, baffle = give(s, 0, "Scrap Salvo"), give(s, 0, "Containment Baffle")
    C.do(s, ("run", salvo, theirs.id))
    assert not C.has(s, theirs.id) and s.seats[1].life == left  # past the plate and the chassis, and no further
    C.do(s, ("set up", baffle))
    assert [m.card.name for m in s.seats[0].machines] == ["Containment Baffle"]
    assert not any(m[0] != "act" and baffle in m[1:] for m in C.moves(s))


def test_who_is_sent_cannot_stand_in_the_way_of_the_blow_that_comes_back(s):
    mine = stand(s, 0, "Heavy Assembly")
    theirs = stand(s, 1, "Carbon-Steel Drudge", "Buzzsaw Arm")
    hit = theirs.card.power + C.card("Buzzsaw Arm").power
    assert C.struck_back(s) == C.WORKSHOP - max(0, hit - mine.card.body)
    C.do(s, ("send", mine.id))
    foretold = C.struck_back(s)
    assert foretold == C.WORKSHOP - hit
    C.do(s, ("fight",))
    if s.phase == "block":
        C.do(s, ("hold",))
    C.do(s, ("end",))
    s.seats[1].hand.clear()
    attack(s, theirs)
    assert s.seats[0].life == foretold


def test_a_part_in_the_yard_says_what_it_costs_on_each_robot_and_a_card_played_what_was_paid():
    """Somebody who welds for less (Assembly Forge's third part) read the full price on the crane and on the card held up."""
    seen = 0
    for seed in range(12):
        game, rng = ClankersGame(begun(seed, "forge", "forge")), random.Random(seed)
        while (d := HAND.decision(game)):
            s, acts = game.state, [a for a in HAND.legal(game, d) if not a.disabled_reason]
            me = C.to_move(s)[0]
            had, told = s.seats[me].compute, Clankers().board(game, d.seat)
            a = rng.choice([a for a in acts if a.kind == "yard"] or acts)
            assert HAND.apply(game, a).ok
            if a.kind == "yard":
                paid = had - s.seats[me].compute
                assert told["cards"][a.source]["cost_on"][a.targets[0]] == paid
                assert Clankers().board(game, d.seat)["cards"][a.source]["paid"] == paid
                seen += 1
    assert seen


def test_the_price_on_a_card_is_the_least_that_is_paid_for_it_now():
    """Three parts in the yard said 1 each beside a Salvager-7, and cost nothing (a critic, 2026-12-24). Every card, in the hand
    and in the yard, against each way to pay for it."""
    met, below = set(), 0
    for seed in range(24):
        rng = random.Random(seed)
        s = begun(seed, *rng.sample(list(C.decks()), 2))
        for i in (0, 1):
            stand(s, i, rng.choice(("Salvager-7", "Ironclad Foreman", "Vault Chassis", "Tinkerling")))
        while s.phase != "over" and s.turn < 16:
            if s.phase == "main" and not s.asks:
                me, paid = s.active, {}
                for m in C.moves(s):
                    if m[0] in ("build", "weld", "run", "set up", "yard"):
                        t = C.clone(s)
                        C.do(t, m)
                        assert t.paid and t.paid[0] == m[1]
                        paid.setdefault(m[1], []).append(t.paid[1])
                told = Clankers().board(ClankersGame(s), C.SEATS[me])
                for x, all_paid in paid.items():
                    assert told["cards"][x]["cost"] == min(all_paid), (seed, s.turn, told["cards"][x])
                    met.add((told["cards"][x]["name"], x in told["yard"]))
                    below += x in told["yard"] and min(all_paid) < C.YARD_PRICE
            C.do(s, rng.choice(C.moves(s)))
    assert len(met) > 100 and below


def test_what_can_be_let_go_on_the_floor_asks_nothing_more():
    """A drone let go on open floor asked "Build Scout Drone alone" in a box with one choice: what can be aimed at robots
    and also done without one needs a place of its own on the floor."""
    for seed in range(12):
        game, rng = ClankersGame(begun(seed, "mirth", "bulwark")), random.Random(seed)
        while d := HAND.decision(game):
            can = [a for a in HAND.legal(game, d) if not a.disabled_reason]
            aimed = {a.source for a in can if a.source and a.targets}
            for source in aimed:
                loose = [a for a in can if a.source == source and not a.targets]
                assert all(a.placement for a in loose), [a.label for a in loose]
                assert len({a.placement for a in loose}) == len(loose), [a.label for a in loose]
            assert HAND.apply(game, rng.choice(can)).ok


def test_a_sparkbot_makes_another_robot_ready_again(s):
    """What it readies is the player's choice when more than one robot is exhausted."""
    host, other = stand(s, 0, "Tinkerling", "Riot Baton"), stand(s, 0, "Tinkerling")
    attack(s, host)
    C.do(s, ("build", give(s, 0, "Sparkbot")))
    assert host.ready and not s.asks
    host.ready = other.ready = False
    C.do(s, ("build", give(s, 0, "Sparkbot")))
    C.do(s, ("pick", other.id))
    assert other.ready and not host.ready


def test_a_vault_bracer_fits_on_a_robot_that_is_full(s):
    full = stand(s, 0, "Sparkbot", "Riot Baton")
    other, bracer = give(s, 0, "Riot Baton"), give(s, 0, "Vault Bracer")
    assert ("weld", other, full.id) not in C.moves(s)
    C.do(s, ("weld", bracer, full.id))
    assert names(full.parts) == ["Riot Baton", "Vault Bracer"]


def test_a_forge_cannon_shakes_the_outermost_other_part_off_with_each_attack(s):
    gun = stand(s, 0, "Smelter Frame", "Riot Mortar", "Sacrificial Plating", "Forge-Cannon")
    hit = C.power(s, 0, gun)
    attack(s, gun)
    assert names(gun.parts) == ["Riot Mortar", "Forge-Cannon"] and "Sacrificial Plating" in names(s.yard)
    assert s.seats[1].life == C.WORKSHOP - hit and s.seats[0].bonus > 0


def test_a_foundryman_melts_what_comes_off_in_their_turn_and_not_in_yours(s):
    stand(s, 0, "Foundryman")
    first, second = (stand(s, 0, "Smelter Frame", "Buzzsaw Arm") for _ in range(2))
    attack(s, first, stand(s, 1, "Counterweight Walker"))
    assert names(s.yard) == ["Buzzsaw Arm"] and not s.seats[0].bonus
    C.do(s, ("end",))
    s.seats[1].hand.clear()
    C.do(s, ("run", give(s, 1, "Scrap Salvo"), second.id))
    assert names(s.yard) == ["Buzzsaw Arm"] and not second.parts and s.seats[0].bonus == 1


def test_a_heavy_assembly_attacks_at_once_with_the_parts_it_took_over(s):
    old = stand(s, 0, "Carbon-Steel Drudge", "Riot Mortar")
    new = give(s, 0, "Heavy Assembly")
    C.do(s, ("build", new))
    assert ("send", new) not in C.moves(s)
    C.do(s, ("pick", old.id))
    attack(s, C.find(s, new)[1])
    assert s.seats[1].life == C.WORKSHOP - C.card("Heavy Assembly").power - C.card("Riot Mortar").power


@pytest.mark.parametrize("how", ["Garbage Collector", "Cipher Rotor"])
def test_what_comes_off_a_drudge_goes_home_whoever_took_it_off(s, how):
    drudge = stand(s, 1, "Carbon-Steel Drudge", "Riot Baton")
    part = drudge.parts[0].id
    if how == "Garbage Collector":
        C.do(s, ("run", give(s, 0, how), drudge.id))
    else:
        attack(s, stand(s, 0, "Tinkerling", how), drudge)
    assert part in s.seats[1].hand and part not in s.seats[0].hand


def test_the_yard_is_free_for_whoever_has_a_salvager(s):
    s.yard.append(C.Piece(C.new_id(s), C.card("Riot Mortar")))
    host, had = stand(s, 0, "Smelter Frame"), s.seats[0].compute
    stand(s, 0, "Salvager-7")
    C.do(s, ("yard", s.yard[0].id, host.id))
    assert names(host.parts) == ["Riot Mortar"] and s.seats[0].compute == had


def test_a_program_does_nothing_to_a_robot_of_theirs_behind_a_carapace(s):
    behind, bare = stand(s, 1, "Smelter Frame", "Riot Mortar", "Tungsten Carapace"), stand(s, 1, "Smelter Frame", "Riot Mortar")
    for name in ("Scrap Salvo", "Garbage Collector", "Diagnostic Sweep", "Containment Recall"):
        card = give(s, 0, name)
        assert {m[2] for m in C.moves(s) if m[:2] == ("run", card)} == {bare.id}, name
    for name in ("Subroutine Cascade", "Burnout Protocol"):
        C.do(s, ("run", give(s, 0, name)))
    assert len(behind.parts) == 2 and not behind.parts[1].dmg and not behind.dmg and not bare.parts


def test_what_comes_onto_an_affection_bot_cheers_the_others_on(s):
    bot, other = stand(s, 0, "Affection-Bot"), stand(s, 0, "Tinkerling")
    drone, had = stand(s, 0, "Joybuzzer"), C.power(s, 0, other)
    C.do(s, ("climb", drone.id, bot.id))
    assert C.power(s, 0, other) == had + 1 and C.power(s, 0, bot) == bot.card.power + C.card("Joybuzzer").power


@pytest.mark.parametrize("riding", [True, False])
def test_a_scout_brings_compute_next_turn_when_the_robot_it_rides_on_gets_through(s, riding):
    attack(s, stand(s, 0, "Tinkerling", "Scout Drone") if riding else stand(s, 0, "Scout Drone"))
    C.do(s, ("end",))
    C.do(s, ("end",))
    assert s.seats[0].compute == C.compute_on(s.turn) + riding


def test_programs_cost_one_more_across_from_a_vault_chassis_that_is_ready(s):
    salvo, gun = C.card("Scrap Salvo"), C.card("Riot Mortar")
    host = stand(s, 0, "Smelter Frame")
    one, other = stand(s, 1, "Vault Chassis"), stand(s, 1, "Vault Chassis")
    assert C.price(s, 0, salvo) == salvo.cost + 1 and C.price(s, 0, gun, host) == gun.cost and C.price(s, 1, salvo) == salvo.cost
    one.ready = other.ready = False
    assert C.price(s, 0, salvo) == salvo.cost


def test_a_card_tells_what_changes_its_price_and_in_their_turn_what_it_costs_in_yours():
    """After three programs a Heuristic Loop read 1 all through their turn and 2 as yours began, and nothing said why (2026-12-24)."""
    s = begun(2, "ethos", "bulwark")
    s.seats[0].hand.clear()
    s.seats[0].compute = 9
    vault = stand(s, 1, "Vault Chassis")
    first, second = give(s, 0, "Scrap Salvo"), give(s, 0, "Scrap Salvo")

    def told() -> tuple:
        card = Clankers().board(ClankersGame(s), "p1")["cards"][second]
        return card["cost"] - card["printed_cost"], card.get("cost_by")

    assert told() == (1, [["Vault Chassis", "foe", 1]])
    C.do(s, ("run", first, vault.id))
    assert told() == (0, [["ETHOS-7", "you", -1], ["Vault Chassis", "foe", 1]])
    C.do(s, ("end",))
    assert told() == (1, [["Vault Chassis", "foe", 1]])


def test_a_part_held_over_a_robot_it_cannot_go_on_is_told_why(s):
    """A gun that takes two mounts fell back from a full robot without a word (a critic, 2026-12-24)."""
    full, nearly, empty = stand(s, 0, "Foundryman", "Modular Railgun", "Joybuzzer", "Joybuzzer"), stand(s, 0, "Foundryman", "Modular Railgun", "Joybuzzer"), stand(s, 0, "Heavy Assembly")
    assert [C.free_mounts(r) for r in (full, nearly)] == [0, 1]
    lone = stand(s, 0, "Tickle-Saw")
    gun, shot = give(s, 0, "Apex Coilgun"), C.Piece(C.new_id(s), C.card("Modular Railgun"))
    s.yard.append(shot)
    why, can = dict(C.refused(s)), C.moves(s)
    assert ("weld", gun, empty.id) in can
    assert why[("weld", gun, full.id)] == why[("yard", shot.id, full.id)] == why[("climb", lone.id, full.id)] == "No mount free"
    assert why[("weld", gun, nearly.id)] == "It takes 2 mounts, and 1 is free"
    assert why[("weld", gun, lone.id)] == "Nothing can be welded on a drone"
    assert {m[2] for m in (*why, *can) if m[:2] == ("weld", gun) and len(m) > 2} == {r.id for r in s.seats[0].floor}, "each robot takes it or says why not"
    assert not set(why) & set(can) and all(C.label(s, m) for m in why)


def test_a_program_that_finds_nothing_says_what_is_missing(s):
    """Forge Stoke said "Nothing to run it on" of an empty yard (a critic, 2026-12-24)."""
    programs = [c for c in C.catalog().values() if c.kind == C.PROGRAM and c.needs]
    held = {c.name: give(s, 0, c.name) for c in programs}
    why = {name: dict(C.refused(s)).get(("run", x)) for name, x in held.items()}
    assert why["Forge Stoke"] == "No part lies in the yard" and why["Hammer-On"] == "No robot of yours has a part"
    assert all(why.values()), why


def test_a_robot_or_part_that_finds_nothing_to_act_on_says_what_is_missing(s):
    """Loop Engine, the Lieutenant and the Railgun said "Nothing to do it to" (a critic, 2026-12-24)."""
    s.seats[0].compute = 9
    loop, shot, gun = stand(s, 0, "Loop Engine"), stand(s, 0, "Mortar Lieutenant"), stand(s, 0, "Smelter Frame", "Modular Railgun").parts[0]
    s.seats[1].floor.clear()

    def why(x):
        return dict(C.refused(s)).get(("act", x.id, "0"))

    assert why(loop) == "You have run no program in this match"
    assert why(shot) == "They have no robot" and why(gun) is None
    s.seats[0].spent.append(give(s, 0, "Subroutine Cascade"))
    s.seats[0].compute = 0
    assert why(loop) == f"The cheapest costs {C.price(s, 0, C.card('Subroutine Cascade'))}, you have 0"
    s.seats[0].floor = [r for r in s.seats[0].floor if r.parts]
    assert why(gun) == "You have no other robot"
