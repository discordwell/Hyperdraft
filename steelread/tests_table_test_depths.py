"""Depths: each rule played, and what a seat may not know."""
from __future__ import annotations

import json
import random
import time
from dataclasses import replace
from types import SimpleNamespace
from typing import Any

import pytest

from src.ai.depths.bot import LEVELS, Bot
from src.ai.depths.port import PORT, DepthsGame, heard, move_id, turned_up
from src.ai.depths.think import Effort, Thinker, answered, quick_move, redeal, shapes_of, value, weighed
from src.ai.depths.win import EACH, OFTEN, Win, doomed, most
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.table.games.depths import GAME, board, changes, tell
from src.table.game import Setup
from src.table.guest import Guest, Seat
from src.table.match import Match, agreed
from src.table import thinking
from src.table.thinking import best, think


def sea(mine: dict[str, int] = {}, theirs: dict[str, int] = {}, hand: tuple[str, ...] = (), torpedoes=10, sonar=10) -> C.Sea:
    """Side 0 to move with these boats in the water (card name -> depth), ready to fire, and these cards in hand."""
    s = C.new_sea((FLEETS["wolfpack"], FLEETS["deep"]), 1)
    for side, boats in enumerate((mine, theirs)):
        for name, depth in boats.items():
            boat = s.put(side, CARDS[name], depth, name)
            boat.fresh = False
    s.sides[0].hand = [Held(name, CARDS[name]) for name in hand]
    s.sides[0].torpedoes, s.sides[0].sonar = torpedoes, sonar
    s.sides[1].sonar = 0
    return s


def fires(s: C.Sea, source: str) -> set[str]:
    return {m.targets[0] for m in C.moves(s) if m.kind == "fire" and m.source == source}


def test_you_cannot_aim_at_a_dark_shape_until_you_have_looked_and_diving_hides_it_again():
    s = sea({"Hammerhead": MID}, {"Triton": DEEP})
    assert fires(s, "Hammerhead") == set()
    C.do(s, Move("look", targets=("Triton",)))
    assert s.sides[0].sonar == 10 - DEEP  # one for each depth below the light
    assert fires(s, "Hammerhead") == {"Triton"}
    C.do(s, Move("end"))
    assert s.seen(s.boats["Triton"])
    s.sides[1].sonar = 1
    C.do(s, Move("dive", "Triton", depth=CRUSH))
    assert not s.seen(s.boats["Triton"]) and s.boats["Triton"].known


def test_firing_gives_a_boat_away_and_distance_weakens_the_shot():
    s = sea({"Hammerhead": PERISCOPE}, {"Bathyscaphe": DEEP})
    s.find(s.boats["Bathyscaphe"])
    s.boats["Bathyscaphe"].loaded = s.boats["f1"].loaded = False
    C.do(s, Move("fire", "Hammerhead", ("Bathyscaphe",)))
    assert s.seen(s.boats["Hammerhead"])
    assert s.boats["Bathyscaphe"].damage == CARDS["Hammerhead"].power - 2
    assert not fires(s, "Hammerhead")


def test_a_guard_must_lie_where_the_torpedo_passes_and_fires_back():
    s = sea({"Hammerhead": PERISCOPE}, {"Triton": DEEP, "Pressure Hull Veteran": MID, "Deep Lurker": CRUSH})
    s.find(s.boats["Triton"])
    s.boats["f1"].depth = SURFACE
    C.do(s, Move("fire", "Hammerhead", ("Triton",)))
    assert C.to_move(s) == 1
    assert {m.source for m in C.moves(s) if m.kind == "guard"} == {"Triton", "Pressure Hull Veteran"}
    C.do(s, Move("guard", "Pressure Hull Veteran", ("Hammerhead",)))
    guard = s.boats["Pressure Hull Veteran"]
    assert guard.damage == CARDS["Hammerhead"].power - 1 and not guard.loaded and s.seen(guard)
    assert s.boats["Hammerhead"].damage == CARDS["Pressure Hull Veteran"].power - 1
    assert not s.boats["Triton"].damage


def test_a_silent_shot_must_be_looked_for_before_anybody_can_guard():
    s = sea({"Stalker": MID}, {"Triton": MID})
    s.find(s.boats["Triton"])
    s.sides[1].sonar = 2
    s.boats["f1"].loaded = False
    C.do(s, Move("fire", "Stalker", ("Triton",), dark=True))
    assert not s.seen(s.boats["Stalker"]) and s.sides[0].sonar == 9
    assert {m.kind for m in C.moves(s)} == {"look", "let"}
    C.do(s, Move("look", targets=("Stalker",)))
    assert "guard" in {m.kind for m in C.moves(s)}


def test_nobody_is_asked_about_a_silent_shot_they_cannot_pay_to_see():
    s = sea({"Stalker": MID}, {"Triton": MID})
    s.find(s.boats["Triton"])
    C.do(s, Move("fire", "Stalker", ("Triton",), dark=True))
    assert s.shot is None and s.boats["Triton"].damage == CARDS["Stalker"].power


def test_a_launched_boat_can_guard_at_once_but_acts_only_from_the_next_turn():
    s = sea({}, {"Triton": MID}, hand=("Hammerhead",))
    C.do(s, Move("launch", "Hammerhead", depth=MID))
    assert not [m for m in C.moves(s) if m.source == "Hammerhead"]
    C.do(s, Move("end"))
    s.find(s.boats["f0"])
    C.do(s, Move("fire", "Triton", ("f0",)))
    assert Move("guard", "Hammerhead", ("Triton",)) in C.moves(s)


def test_the_board_tells_a_boat_that_must_wait_from_a_quick_one_until_the_turn_ends():
    s = sea({"Hammerhead": SURFACE}, hand=("Escort Frigate", "Drone Swarm"))
    s.find(s.flagship(1))
    C.do(s, Move("launch", "Escort Frigate", depth=SURFACE))
    C.do(s, Move("play", "Drone Swarm"))
    mine = [(b, board(DepthsGame(s), "p1")["cards"][b.id]) for b in s.of(0)]
    assert {b.card.name for b, told in mine if told["waits"]} == {"Escort Frigate"}
    assert all(told["waits"] != bool(fires(s, b.id)) for b, told in mine)
    C.do(s, Move("end"))
    assert not any(board(DepthsGame(s), "p1")["cards"][b.id]["waits"] for b in s.of(0))  # there it may guard


def test_the_light_sinks_and_shows_what_lies_in_it():
    s = sea({}, {"Triton": PERISCOPE})
    assert not s.seen(s.boats["Triton"])
    while s.round <= C.LIGHT_EVERY:
        C.do(s, Move("end"))
    assert s.light == PERISCOPE and s.seen(s.boats["Triton"])


# On 2026-12-23 the sun said three rounds after a Nightfall in the first of them, and the light stood still for six.
@pytest.mark.parametrize("shift", range(-2, 3))
def test_the_sun_says_in_how_many_rounds_the_light_sinks(shift):
    s = sea()
    s.shift = shift
    s.relight()
    for _ in range(40):
        said, was, then = board(DepthsGame(s), "p1")["light_sinks_in"], s.light, s.copy()
        for _ in range(2 * (said or 20) - 1 - (s.active == 1)):
            C.do(then, Move("end"))
            assert then.light == was
        C.do(then, Move("end"))
        assert then.light == (was if said is None else was + 1)
        C.do(s, Move("end"))


def _launched(s: C.Sea, id_: str, depth: int) -> tuple[Any, Any]:
    """A boat of the hand as it is shown over a depth, and as it lies there when it has been launched."""
    shown, after = board(DepthsGame(s), "p1")["cards"][id_]["there"][depth], s.copy()
    C.do(after, next(m for m in C.moves(after) if m.kind == "launch" and m.source == id_ and m.depth == depth))
    if id_ not in after.boats:
        return shown["left"], 0
    lies = board(DepthsGame(after), "p1")["cards"][id_]
    told = "power", "left", "loaded", "seen"
    return tuple(shown[k] for k in told), tuple(lies[k] for k in told)


# On 2026-12-23 a Coastal Raider held over the Surface showed the 2 of its card, and lay there with 4.
@pytest.mark.parametrize("name, powers", [
    ("Coastal Raider", [2 + C.RAID, 2, None, None, None]), ("Deep Lurker", [1, 2, 3 + 1, 4, 5]), ("Snorkel Boat", [2, 2 + C.AMBUSH, 2 + C.AMBUSH + 1, 2 + C.AMBUSH, None]),
    ("Hammerhead", [4, 4, 4 + 1, 4, None])])
def test_a_boat_held_over_a_depth_shows_the_power_it_will_have_there(name, powers):
    s = sea({"Pack Leader": MID}, hand=(name,))
    assert [there and there["power"] for there in board(DepthsGame(s), "p1")["cards"][name]["there"]] == powers
    for depth in (d for d in C.DEPTHS if powers[d] is not None):
        shown, lies = _launched(s, name, depth)
        assert shown == lies


def test_every_boat_is_shown_over_each_depth_as_it_will_lie_there():
    boats = [c for c in CARDS.values() if c.kind == C.BOAT and "token" not in c.keys and "flagship" not in c.keys]
    for card in boats:
        s = sea({"Pack Leader": MID, "Fleet Carrier": SURFACE}, {"Listening Post": PERISCOPE, "Hunter-Killer": SURFACE, "Jammer Boat": CRUSH, "Rubber Decoy": DEEP})
        s.sides[0].hand = [Held("new", card)]
        s.boats["Listening Post"].known, s.sides[0].shots = True, 1
        s.sides[0].standing.append(Held("w", CARDS["Wolfpack Doctrine"]))
        for depth in range(card.top, card.floor + 1):
            shown, lies = _launched(s, "new", depth)
            assert shown == lies, (card.name, depth)
        s.boats["Listening Post"].known = False
        told = board(DepthsGame(s), "p1")["cards"]["new"]["there"]
        assert told[PERISCOPE] is None or told[PERISCOPE]["loaded"], "what nobody has found is not told"


def test_a_sunk_flagship_ends_the_match():
    s = sea({"Triton": MID})
    s.find(s.boats["f1"])
    s.boats["f1"].damage = 24
    s.boats["f1"].loaded = False
    C.do(s, Move("fire", "Triton", ("f1",)))
    assert s.winner == 0 and C.moves(s) == [] and PORT.outcome(DepthsGame(s)).winner == "p1"


def test_a_flagship_sinks_once_whatever_still_stands_in_line():
    """Two Black Sea Doctrines at the end of a turn: the first sank the Flagship, then it lay there whole, was struck and broke in
    two again (a critic, 2026-12-24)."""
    s = sea({"Stalker": DEEP})
    s.sides[0].standing = [Held(f"o{i}", CARDS["Black Sea Doctrine"]) for i in range(2)]
    s.boats["f1"].damage = 24
    s.events = []
    C.do(s, Move("end"))
    assert s.winner == 0 and s.cause == "Black Sea Doctrine"
    assert [e["kind"] for e in s.events] == ["hurt", "sunk"]


def test_twin_screws_do_what_a_dive_does_twice():
    s = sea({"Pressure Probe": MID}, hand=("Twin Screws",), torpedoes=2, sonar=2)
    C.do(s, Move("play", "Twin Screws"))
    C.do(s, Move("dive", "Pressure Probe", depth=DEEP))
    assert s.sides[0].torpedoes == 2


def test_a_cold_layer_keeps_the_light_out_and_makes_looking_there_dearer():
    s = sea({"Triton": MID}, hand=("Cold Layer", "Whisper Below"))
    s.shift = CRUSH
    s.relight()
    s.find(s.boats["Triton"])
    C.do(s, Move("play", "Cold Layer", (MID,)))
    C.do(s, Move("play", "Whisper Below"))
    assert not s.seen(s.boats["Triton"]) and s.price(s.boats["Triton"]) == 3
    assert s.lit == ((True, True, False, True, True), (True,) * 5)  # for the one who laid it only


def test_a_phantom_grows_unseen_and_a_guess_at_a_shape_knows_how_far():
    s = sea(hand=("Phantom",))
    C.do(s, Move("launch", "Phantom", depth=DEEP))
    for _ in range(4):
        C.do(s, Move("end"))
    boat = s.boats["Phantom"]
    assert (boat.extra, boat.known) == (2, False)
    s.sides[0].hand, s.sides[0].library = [], []
    redeal(s, 1, random.Random(1))
    assert boat.extra == 2
    s.find(boat)
    C.do(s, Move("end"))
    assert boat.extra == 2


@pytest.mark.parametrize("theirs, mined", [({"Triton": DEEP}, False), ({"Triton": DEEP, "Rubber Decoy": DEEP}, False), ({"Triton": DEEP, "Stalker": SURFACE}, True)])
def test_what_a_card_does_by_itself_next_is_shown_as_it_then_happens(theirs, mined):
    """2026-12-24: a Black Sea Doctrine took hull each turn, and how much of it came next stood nowhere."""
    s = sea({"Phantom": DEEP, "Light Carrier": SURFACE, "Wolf Cub": MID, "Magnetic Mine": CRUSH}, theirs)
    if mined:
        s.put(1, CARDS["Magnetic Mine"], PERISCOPE, "their mine")  # nobody of mine lies there
    for side in (0, 1):
        s.sides[side].standing = [Held(f"order{side}", CARDS["Black Sea Doctrine"])]
    seen = board(DepthsGame(s), "p1")["cards"]
    says = {name: seen[name]["next"] for name in ("order0", "order1", "Phantom", "Light Carrier", "Magnetic Mine")}
    assert says["Phantom"] == {"power": 1} and says["Light Carrier"] == {"boats": 1} and says["Magnetic Mine"] == {"mine": CARDS["Magnetic Mine"].n}
    left, power, boats = [s.flagship(i).left for i in (0, 1)], s.power(s.boats["Phantom"]), len(s.of(0))
    C.do(s, Move("end"))
    assert left[1] - s.flagship(1).left == says["order0"]["hits"] > 0
    assert s.power(s.boats["Phantom"]) - power == 1
    C.do(s, Move("end"))
    did = left[0] - s.flagship(0).left
    assert says["order1"]["hits"] <= did <= says["order1"].get("most", says["order1"]["hits"])
    assert len(s.of(0)) - boats == 1


def _walk(seed: int, moves: int):
    """Positions of a match between two fleets that move at random."""
    rng = random.Random(seed)
    names = list(FLEETS)
    game = DepthsGame(C.new_sea((FLEETS[names[seed % 4]], FLEETS[names[seed // 4 % 4]]), seed))
    for _ in range(moves):
        d = PORT.decision(game)
        if d is None:
            return
        yield game, d
        listed = [a for a in PORT.legal(game, d) if not a.disabled_reason]
        ends = [a for a in listed if a.kind != "end"]
        assert PORT.apply(game, rng.choice(ends if ends and rng.random() < 0.8 else listed)).ok


@pytest.mark.parametrize("seed", range(16))
def test_a_seat_is_told_nothing_it_may_not_know(seed):
    """The board of a seat is the same when what is hidden from it is dealt again."""
    for game, _ in _walk(seed, 60):
        for side, seat in enumerate(("p1", "p2")):
            other = DepthsGame(game.sea.copy())
            redeal(other.sea, side, random.Random(seed))
            assert board(other, seat) == board(game, seat)


@pytest.mark.parametrize("seed", range(8))
def test_a_bot_sees_what_its_seat_sees_and_no_more(seed):
    """Dealt again from the same dice, two positions that look the same to a seat become the same position."""
    for game, _ in _walk(seed, 40):
        for side in (0, 1):
            one, two = game.sea.copy(), game.sea.copy()
            redeal(two, side, random.Random(99))
            redeal(one, side, random.Random(7))
            redeal(two, side, random.Random(7))
            assert [(b.card.name, b.extra) for b in one.boats.values()] == [(b.card.name, b.extra) for b in two.boats.values()]
            assert [[h.card.name for h in s.hand] for s in one.sides] == [[h.card.name for h in s.hand] for s in two.sides]


@pytest.mark.parametrize("seed", range(4))
def test_moves_can_be_told_apart_and_say_no_hidden_name(seed):
    for game, d in _walk(seed, 80):
        mine = [a.label for a in PORT.legal(game, d)]
        assert len(set(mine)) == len(mine)
        me = 0 if d.seat == "p1" else 1
        held = {h.id: h.card for h in game.sea.sides[me].hand}
        for a in PORT.legal(game, d):
            if a.disabled_reason or a.kind != "launch":
                continue
            lit = game.sea.lit[me][int(a.placement[-1])]
            assert (held[a.source].name in heard(game.sea, a)) == lit


def test_the_position_can_be_told_in_words_also_where_a_preview_is_unsure():
    boards = []
    for game, d in _walk(3, 60):
        boards.append(board(game, d.seat))
        assert all(card["name"] in tell(boards[-1]) for card in boards[-1]["cards"].values() if "depth" in card)
    assert tell(agreed(boards[-4:]))


@pytest.mark.parametrize("seed", [1, 6, 11])  # each of the four fleets
def test_a_move_can_be_taken_back_exactly_when_it_shows_nothing(seed):
    """On 2026-12-24 a launch beside any dark shape could not be taken back, for "something hidden was shown", and nothing was. A move turns
    something up when it leads to different boards in the deals of what its side cannot see, or gives a shape its name."""
    for game, d in _walk(seed, 40):
        side = 0 if d.seat == "p1" else 1
        deals = [w.sea for w in GAME.worlds(game, d.seat)]
        for n in range(6):
            deals.append(game.sea.copy())
            redeal(deals[-1], side, random.Random(n))
        for a in PORT.legal(game, d):
            if a.disabled_reason or a.kind == "end":
                continue
            boards, named = [], False
            for deal in deals:
                world = DepthsGame(deal.copy())
                shapes = [b.id for b in shapes_of(world.sea, 1 - side)]
                assert next(o for o in PORT.legal(world, d) if o.id == a.id).chance == a.chance, a.id  # and what is hidden decides nothing of it
                assert PORT.apply(world, a).ok
                named = named or any(i not in world.sea.boats or world.sea.boats[i].known for i in shapes)
                boards.append(board(world, d.seat))
            assert a.chance == (named or any(b != boards[0] for b in boards)), (a.id, turned_up(game.sea, next(m for m in C.moves(game.sea) if move_id(m) == a.id)))


def _beside(theirs: str, others: tuple[str, ...], sonar: int = 9) -> Match:
    """A match of the Wolfpack in which a Hammerhead lies at the Periscope depth, over a dark boat of theirs that may be one of ``others`` as well."""
    match = Match("0" * 16, Setup("depths", ("wolfpack", "silent"), None, "hard", 3, guest=0))
    s = match.game.sea
    s.put(0, CARDS["Hammerhead"], PERISCOPE, "a90").fresh = False
    s.put(1, CARDS[theirs], MID, "b90")
    s.sides[1].library = [Held(f"b8{n}", CARDS[name]) for n, name in enumerate(others)]
    s.sides[1].hand, s.sides[0].sonar = [], sonar
    match.now = replace(match.now, moves=PORT.legal(match.game, PORT.decision(match.game)))
    return match


def test_undo_says_what_was_shown_and_works_when_nothing_was():
    dive = "dive:a90"
    match = _beside("Magnetic Mine", ("Rubber Decoy",))  # neither of them hears a boat come: a mine waits for its own side's turn
    assert match.act(dive) is None and match.undo() is None
    match = _beside("Bathyscaphe", ("Listening Post",))
    assert match.act(dive) is None and match.undo() == "You have seen that no Listening Post lies there"
    match = _beside("Listening Post", ("Bathyscaphe",))
    assert match.act(dive) is None and match.undo() == "You have seen what lay there in the dark"
    match = _beside("Rubber Decoy", ())
    assert match.act("look:b90") is None and match.undo() == "You have seen what lay there in the dark"


def test_what_a_flagship_gives_its_boats_holds_from_the_first_turn():
    s = C.new_sea((FLEETS["silent"], FLEETS["deep"]), 1)
    boat = s.put(0, CARDS["Stalker"], MID)
    assert s.power(boat) > CARDS["Stalker"].power
    s.find(boat)
    assert s.power(boat) == CARDS["Stalker"].power


@pytest.mark.parametrize("theirs, others, open_, guarded", [
    ("Magnetic Mine", ("Rubber Decoy",), True, True), ("Rubber Decoy", ("Magnetic Mine",), True, True),
    ("Rubber Decoy", (), False, True), ("Magnetic Mine", (), False, False)])
def test_a_shot_past_a_dark_shape_says_that_it_may_be_guarded(theirs, others, open_, guarded):
    """By what the shape may be: on 2026-12-24 one that could only be a mine still wore the sign of a boat that may step in."""
    s = sea({"Hammerhead": PERISCOPE}, {"Triton": DEEP, theirs: MID})
    s.sides[1].library = [Held(f"b8{n}", CARDS[name]) for n, name in enumerate(others)]
    s.sides[1].hand = []
    s.find(s.boats["Triton"])
    s.boats["Triton"].loaded = s.boats["f1"].loaded = False
    fire = next(a for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.id == "fire:Hammerhead:Triton")
    assert fire.chance == open_ and ("unless it is guarded" in fire.label) == guarded
    assert (theirs in board(DepthsGame(s), "p1")["cards"]["Hammerhead"]["aims"]["Triton"]["guards"]) == guarded


def test_every_card_can_be_played_and_does_something():
    """Each card in a rich position: it has a move, and the move changes more than what it costs."""
    for name, card in CARDS.items():
        if "flagship" in card.keys or "token" in card.keys:
            continue
        s = sea({"Triton": CRUSH, "Hammerhead": MID, "Light Carrier": SURFACE}, {"Shadow Vector": MID, "Deep Lurker": DEEP}, hand=(name,),
                torpedoes=7, sonar=7)
        s.boats["Hammerhead"].loaded = False
        s.boats["Hammerhead"].damage = 1
        s.find(s.boats["Deep Lurker"])
        s.find(s.boats["Hammerhead"])
        s.events = []
        move = next(m for m in C.moves(s) if m.source == name)
        C.do(s, move)
        assert s.events, name


def test_a_card_that_would_do_nothing_is_refused_and_says_why():
    full = sea({name: SURFACE for name in ("Escort Frigate", "Light Carrier", "Fleet Carrier", "Hunter-Killer", "Wolf Cub", "Sea Scout")}, hand=("Drone Swarm",))
    twice = sea(hand=("Air Cover",))
    twice.sides[0].standing.append(Held("first", CARDS["Air Cover"]))
    bare = sea(hand=("Whisper Below",))
    for s in (full, twice, bare):
        game = DepthsGame(s)
        card = s.sides[0].hand[0].id
        [refused] = [a for a in PORT.legal(game, PORT.decision(game)) if a.source == card]
        assert refused.disabled_reason


def test_a_listening_post_empties_what_is_launched_beside_it():
    s = sea({}, {"Listening Post": SURFACE}, hand=("Pack Runner",))
    C.do(s, next(m for m in C.moves(s) if m.source == "Pack Runner" and m.depth == SURFACE))
    runner = s.boats["Pack Runner"]
    assert s.seen(runner) and not runner.loaded
    s = sea({"Wolf Cub": SURFACE}, {"Listening Post": PERISCOPE})
    C.do(s, Move("dive", "Wolf Cub", depth=PERISCOPE))
    assert s.seen(s.boats["Wolf Cub"]) and s.boats["Wolf Cub"].loaded


def test_a_jammer_weakens_enemy_aircraft_only():
    s = sea({"Patrol Bomber": SURFACE, "Hammerhead": SURFACE}, {"Jammer Boat": DEEP})
    assert s.power(s.boats["Patrol Bomber"]) == CARDS["Patrol Bomber"].power - 1
    assert s.power(s.boats["Hammerhead"]) == CARDS["Hammerhead"].power


def test_crush_depth_doctrine_dives_without_sonar():
    s = sea({"Wolf Cub": SURFACE}, sonar=0)
    assert not [m for m in C.moves(s) if m.kind == "dive" and m.source == "Wolf Cub"]
    s.sides[0].standing.append(Held("d", CARDS["Crush-Depth Doctrine"]))
    hull = s.flagship(1).left
    C.do(s, Move("dive", "Wolf Cub", depth=PERISCOPE))
    assert (s.sides[0].sonar, s.flagship(1).left) == (0, hull - 1)


def test_the_wolf_admiral_loads_the_pack_and_fires_with_it():
    s = sea({"Hammerhead": MID}, {"Triton": MID}, hand=("Wolf Admiral",))
    s.find(s.boats["Triton"])
    C.do(s, Move("fire", "Hammerhead", ("Triton",)))
    if s.shot is not None:
        C.do(s, Move("let"))
    assert not fires(s, "Hammerhead")
    C.do(s, Move("launch", "Wolf Admiral", depth=MID))
    assert fires(s, "Hammerhead") and fires(s, "Wolf Admiral")


def test_aurora_is_paid_a_torpedo_for_a_drone_and_for_nothing_else():
    s = C.new_sea((FLEETS["carrier"], FLEETS["deep"]), 1)
    s.sides[0].torpedoes = s.sides[0].sonar = 0
    for name in ("Drone", "Patrol Bomber"):
        s.sink(s.put(0, CARDS[name], SURFACE, name))
    assert (s.sides[0].torpedoes, s.sides[0].sonar) == (1, 0)


def test_a_patrol_bomber_costs_the_enemy_sonar_whenever_it_fires():
    s = sea({"Patrol Bomber": SURFACE}, {"Triton": SURFACE})
    for left in (1, 0):
        s.sides[1].sonar, s.boats["Patrol Bomber"].loaded = left, True
        C.do(s, Move("fire", "Patrol Bomber", ("Triton",)))
        if s.shot is not None:
            C.do(s, Move("let"))
        assert s.sides[1].sonar == 0


def test_every_wolfpack_doctrine_counts():
    s = sea({"Hammerhead": MID, "Wolf Cub": MID})
    s.sides[0].shots = 2
    s.sides[0].standing += [Held(str(i), CARDS["Wolfpack Doctrine"]) for i in range(2)]
    assert [s.power(s.boats[n]) - CARDS[n].power for n in ("Hammerhead", "Wolf Cub")] == [4, 6]


def _hulls(shown: dict) -> dict[str, int]:
    """The hull on every boat whose number the page shows."""
    return {i: max(0, shown["cards"][i]["left"]) for who in ("you", "foe") for i in shown[who]["boats"] if "left" in shown["cards"][i]}


def _changes(game: DepthsGame, seat: str, *ids: str) -> dict[str, int]:
    """The hulls that are others on the page once these moves are made, 0 for a boat that is gone."""
    before, played = _hulls(board(game, seat)), game.copied()
    for id_ in ids:
        if id_ != "let" or played.sea.shot is not None:
            d = PORT.decision(played)
            assert PORT.apply(played, next(a for a in PORT.legal(played, d) if a.id == id_)).ok
    after = _hulls(board(played, seat))
    return {i: after.get(i, 0) for i in before if after.get(i, 0) != before[i]}


def _all_answers(game: DepthsGame, seat: str):
    """Everything the page says ahead about a shot, beside what then comes of it: (what is said, what happens, the moves)."""
    shown = board(game, seat)
    if shown["shot"]:
        yield shown["shot"]["hull_left"], _changes(game, seat, "let"), ("let",)
        for guard, answer in shown["shot"]["guards"].items():
            if shown["shot"]["seen"]:
                yield answer["hull_left"], _changes(game, seat, f"guard:{guard}"), (guard,)
    for boat in shown["you"]["boats"]:
        for target, aim in shown["cards"][boat].get("aims", {}).items():
            fire = f"fire:{boat}:{target}"
            yield aim["hull_left"], _changes(game, seat, fire, "let"), (fire,)
            for guard, answer in aim["guards"].items():
                assert (answer is None) == (not shown["cards"][guard]["known"])
                if answer is not None:
                    yield answer["hull_left"], _changes(game, seat, fire, f"guard:{guard}"), (fire, guard)
            silent = Move("fire", boat, (target,), dark=True)
            if silent not in C.moves(game.sea):
                continue
            yield aim["hull_left"], _changes(game, seat, f"{fire}:dark", "let"), (fire, "dark")
            hung = game.sea.copy()
            C.do(hung, silent)
            for guard, answer in aim["guards"].items():
                if answer is not None and hung.shot is not None:  # they can pay to see who fired
                    yield answer["hull_left"], _changes(game, seat, f"{fire}:dark", f"look:{boat}", f"guard:{guard}"), (fire, "dark", guard)


@pytest.mark.parametrize("seed", range(24))
def test_what_is_shown_of_a_guard_is_what_the_board_shows_afterwards(seed):
    """For the guard, the shooter, and whatever lies behind them, on both sides of a shot."""
    for game, d in _walk(seed, 90):
        for said, happens, how in _all_answers(game, d.seat):
            assert said == happens, how


@pytest.mark.parametrize("seed", [4, 5, 11, 13])  # the four fleets, and a Black Sea Doctrine in three of them
def test_every_number_on_the_page_before_a_move_is_what_the_move_then_does(seed):
    """2026-12-24, the class of a "12 to 12" over a Flagship that then lost 1: what a shot does if nobody steps in, what a look and a dive
    cost, what is left when a card is paid, and what lies there and strikes by itself at the end of the turn."""
    seen = {"damage": 0, "look": 0, "dive": 0, "price": 0, "hits": 0}

    def after(sea: C.Sea, move: Move) -> C.Sea:
        now = sea.copy()
        now.events = []
        C.do(now, move)
        if now.shot is not None and now.winner is None:
            C.do(now, Move("let"))
        return now

    for game, d in _walk(seed, 200):
        side = 0 if d.seat == "p1" else 1
        s, page = game.sea, board(game, d.seat)
        if s.shot is not None:
            continue
        for move in C.moves(s):
            then = after(s, move)
            if move.kind == "fire":
                hit = sum(e["n"] for e in then.events if e["kind"] == "hurt" and e["target"] == move.targets[0] and "by" not in e)
                assert page["cards"][move.source]["aims"][move.targets[0]]["damage"] == hit, move
                seen["damage"] += 1
            elif move.kind in ("look", "dive"):
                gained = sum(e["sonar"] for e in then.events if e["kind"] == "charge" and e["side"] == side)
                price = page["cards"][move.targets[0]]["look"] if move.kind == "look" else page["cards"][move.source]["dive"]
                assert s.sides[side].sonar - then.sides[side].sonar + gained == price, move
                seen[move.kind] += 1
            elif move.kind in ("launch", "play"):
                gained = [sum(e[what] for e in then.events if e["kind"] == "charge" and e["side"] == side) for what in ("torpedoes", "sonar")]
                paid = [s.sides[side].torpedoes - then.sides[side].torpedoes + gained[0], s.sides[side].sonar - then.sides[side].sonar + gained[1]]
                assert paid == page["cards"][move.source]["price"], move
                seen["price"] += 1
            elif move.kind == "end" and then.winner is None:
                for order in page["you"]["standing"]:
                    says = page["cards"][order].get("next", {})
                    if "hits" in says:
                        flag = page["foe"]["flagship"]
                        did = sum(e["n"] for e in then.events if e["kind"] == "hurt" and e["target"] == flag and e.get("by") == page["cards"][order]["name"])
                        alike = [i for i in page["you"]["standing"] if page["cards"][i]["name"] == page["cards"][order]["name"]]
                        assert says["hits"] * len(alike) == did, move
                        seen["hits"] += 1
    assert all(seen[what] for what in ("damage", "look", "dive", "price") + (("hits",) if seed != 11 else ())), seen


def test_what_goes_through_a_sinking_guard_is_shown_and_said():
    s = sea({"Listening Post": PERISCOPE, "Wolf Cub": PERISCOPE}, {"Hammerhead": SURFACE})
    s.boats["f0"].loaded, s.active = False, 1
    s.find(s.boats["f0"])
    C.do(s, Move("fire", "Hammerhead", ("f0",)))
    s.boats["Wolf Cub"].damage = 1
    game, flag = DepthsGame(s), s.boats["f0"].left
    through = CARDS["Hammerhead"].power - 1 - 1
    assert board(game, "p1")["shot"]["guards"]["Wolf Cub"]["hull_left"] == {"Wolf Cub": 0, "f0": flag - through}
    assert board(game, "p1")["shot"]["guards"]["Listening Post"]["hull_left"] == {"Listening Post": 0}
    guard = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "guard:Wolf Cub")
    assert f"your Flagship {flag} → {flag - through}" in guard.label


def _outcome(s: C.Sea, move: Move, guard: str) -> object:
    """Everything that comes of an answer, but that the guard has been seen and its torpedo is gone."""
    after = s.copy()
    C.do(after, move)
    if after.winner is not None:
        return after.winner
    return ([(b.id, b.depth, b.damage, b.extra, None if b.id == guard else (b.found, b.loaded)) for b in after.boats.values()],
            [(x.torpedoes, x.sonar, len(x.hand), len(x.wreck)) for x in after.sides])


@pytest.mark.parametrize("seed", range(24))
def test_a_turn_stops_for_a_guard_only_where_one_changes_what_happens(seed):
    """Of the boats that lie in a torpedo's way loaded, those are asked for with which the match goes on differently."""
    for game, _ in _walk(seed, 90):
        for fire in (m for m in C.moves(game.sea) if m.kind == "fire"):
            s = game.sea.copy()
            shooter, target = s.boats[fire.source], s.boats[fire.targets[0]]
            if s.unanswered(shooter):
                continue
            s.boats["x"] = C.Boat("x", CARDS["Bathyscaphe"], target.side, shooter.depth)  # so that the shot always hangs
            s.sides[target.side].sonar = C.CAP
            C.do(s, fire)
            if s.winner is not None:
                continue
            low, high = sorted((shooter.depth, target.depth))
            for b in list(s.boats.values()):
                if b.side == target.side and b.loaded and b.card.kind == C.BOAT and not b.has("aircraft") and (low <= b.depth <= high or b.has("tether")):
                    changes = _outcome(s, Move("guard", b.id, (shooter.id,)), b.id) != _outcome(s, Move("let"), b.id)
                    assert (b in s.guards()) == changes, (fire, b.id)


@pytest.mark.parametrize("shooter, target, hull", [("Hammerhead", "Bathyscaphe", 1), ("Crash Boat", "Triton", 8), ("Hammerhead", "f1", 1)])
def test_nobody_is_asked_whether_a_boat_takes_its_own_hit_for_nothing(shooter, target, hull):
    """It has nothing to fire back, the shooter sinks anyway, or the match is lost by the hit."""
    s = sea({shooter: PERISCOPE}, {target: PERISCOPE} if target in CARDS else {})
    s.boats["f1"].loaded = target == "f1"
    s.boats[target].damage = s.boats[target].card.hull - hull
    s.find(s.boats[target])
    C.do(s, Move("fire", shooter, (target,)))
    assert s.shot is None and C.to_move(s) in (0, None)


def test_a_shot_that_may_be_guarded_does_not_promise_its_damage():
    s = sea({"Hammerhead": MID}, {"Triton": MID})
    s.find(s.boats["Triton"])
    game = DepthsGame(s)
    fire = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "fire:Hammerhead:Triton")
    assert "unless" in fire.label and "unless" in heard(s, fire)
    s.boats["Triton"].loaded = s.boats["f1"].loaded = False
    fire = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "fire:Hammerhead:Triton")
    assert "unless" not in fire.label and "unless" not in heard(s, fire)


def test_a_boat_held_over_what_it_cannot_fire_at_hears_why():
    s = sea({"Wolf Cub": SURFACE}, {"Triton": DEEP, "Deep Lurker": MID})
    s.find(s.boats["Triton"])
    game = DepthsGame(s)
    why = {a.targets[0]: a.disabled_reason for a in PORT.legal(game, PORT.decision(game)) if a.source == "Wolf Cub" and a.targets}
    assert "far" in why["Triton"] and "see" in why["Deep Lurker"]


def test_a_dive_that_nobody_can_pay_for_says_what_it_costs():
    """On 2026-12-24 a player whose Sonar was spent saw only the way up, and thought that there was no way down."""
    def dives(s: C.Sea) -> dict[str, Any]:
        return {a.source: a for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.kind == "dive"}

    s = sea({"Wolf Cub": MID, "Hammerhead": DEEP}, sonar=0)
    assert dives(s)["Wolf Cub"].placement == "depth_3" and "costs 1 Sonar" in dives(s)["Wolf Cub"].disabled_reason
    assert "Hammerhead" not in dives(s)  # it can go no deeper, whatever is paid
    s.boats["Wolf Cub"].moved = True
    assert "Wolf Cub" not in dives(s)
    s = sea({"Wolf Cub": MID}, sonar=1)
    assert dives(s)["Wolf Cub"].disabled_reason is None
    s = sea({"Coastal Raider": SURFACE}, sonar=0)
    s.boats["Coastal Raider"].loaded = False  # nothing else is open to it: one reason, with both
    why, = {a.disabled_reason for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.source == "Coastal Raider"}
    assert "next turn" in why and "costs 1 Sonar" in why


def test_a_quick_boat_is_not_told_that_it_has_to_wait():
    """2026-12-24: launched and with no enemy in sight, Wolf Admiral said "It fires and moves from your next turn on"."""
    s = sea({"Wolf Admiral": MID, "Wolf Cub": MID}, {"Triton": DEEP})
    for name in ("Wolf Admiral", "Wolf Cub"):
        s.boats[name].fresh = True
    why = {a.source: a.disabled_reason for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.kind == "fire" and a.disabled_reason}
    assert "see" in why["Wolf Admiral"] and "next turn" not in why["Wolf Admiral"]
    assert "next turn" in why["Wolf Cub"]


def test_no_guards_this_turn_ends_with_the_turn():
    s = sea(hand=("Saturation Strike",))
    C.do(s, Move("play", "Saturation Strike"))
    assert board(DepthsGame(s), "p1")["you"]["unguarded"]
    C.do(s, Move("end"))
    assert not board(DepthsGame(s), "p1")["you"]["unguarded"]


def test_the_bot_takes_the_shot_that_wins():
    s = sea({"Triton": MID, "Wolf Cub": MID})
    s.boats["f1"].damage = 18
    s.boats["f1"].loaded = False
    line = Thinker(0, Effort(4, 4, 2, 6), random.Random(1)).turn(s)
    for move in line:
        if s.winner is None:
            C.do(s, move)
    assert s.winner == 0


def _stands(decks, turn, light, purses, hand, standing, boats) -> C.Sea:
    """A position out of a match, side 0 to move. A boat: side, card or Flagship, depth, hull left, and of "seen", "dark", "shape" (the
    other side does not know it) and "spent" what holds."""
    s = C.new_sea(tuple(FLEETS[d] for d in decks), 1)
    s.turn = turn
    s.shift = light - (s.round - 1) // C.LIGHT_EVERY
    for n, (side, name, depth, left, how) in enumerate(boats, 1):
        boat = s.boats.get(name) or C.Boat(f"{name} {n}", CARDS[name], side, depth, n, turn - 2)
        s.boats[boat.id] = boat
        boat.depth, boat.damage, boat.fresh = depth, boat.card.hull - left, False
        boat.found, boat.known, boat.loaded = "seen" in how, "shape" not in how, "spent" not in how
    for side, (torpedoes, sonar), cards, orders in zip(s.sides, purses, hand, standing):
        side.torpedoes, side.sonar = torpedoes, sonar
        side.hand = [Held(f"{name} {n}", CARDS[name]) for n, name in enumerate(cards)]
        side.standing = [Held(f"{name} in force", CARDS[name]) for name in orders]
    s._gather_auras()
    s.relight()
    return s


def _turn_of(level: str, s: C.Sea, seed: int) -> tuple[C.Sea, C.Sea]:
    """The position in which the bot's turn ends, and the one before its last move. Its shots are answered as well as can be seen to."""
    bot, turn, before = Bot("p1", level, random.Random(seed)), s.turn, s
    while s.winner is None and s.turn == turn:
        before, s = s, s.copy()
        chosen = bot.decide(DepthsGame(s), PORT.decision(DepthsGame(s)), PORT)
        C.do(s, next(m for m in C.moves(s) if move_id(m) == chosen.id))
        s = answered(s)
    return s, before


def test_hard_takes_a_win_that_nothing_can_stop():
    """Out of a match: look at the Flagship with its last 2 hull, go down to it and fire twice. The beam never got that far."""
    s = _stands(("wolfpack", "silent"), 13, MID, ((3, 3), (0, 0)), (("Wolf Admiral", "Long Hunter"), ("Phantom", "Magnetic Mine")),
                (("Wolfpack Doctrine",), ("Cold Layer",)), (
        (0, "f0", MID, 15, "seen"), (0, "Wolf Cub", MID, 1, "dark"), (1, "f1", DEEP, 2, "dark"), (1, "Night Hunter", MID, 3, "dark spent"),
        (1, "Jammer Boat", DEEP, 4, "dark spent"), (1, "Phantom", DEEP, 4, "shape spent"), (1, "Listening Post", DEEP, 3, "shape")))
    s.cold = ((MID, 1),)
    s.relight()
    for seed in range(3):
        assert _turn_of("hard", s, seed)[0].winner == 0


def test_regular_fires_the_volley_it_holds():
    """Out of a match that Regular's Wolfpack lost: down to Leviathan's depth, no guards, and everybody fires twice."""
    s = _stands(("wolfpack", "deep"), 5, SURFACE, ((3, 5), (0, 1)), (("Quick Reload", "Saturation Strike", "The Ace", "Long Hunter", "Wolf Admiral"),
                ("Charge Pattern", "Emergency Blow", "Dive Order")), ((), ("Crush-Depth Doctrine", "Twin Screws")), (
        (0, "f0", PERISCOPE, 19, "seen"), (0, "Old Campaigner", PERISCOPE, 1, "seen"), (1, "f1", MID, 20, "seen spent"),
        (1, "Deep Lurker", MID, 3, "shape")))
    for seed in range(3):
        assert _turn_of("regular", s, seed)[0].winner == 0


def test_hard_does_not_leave_its_flagship_to_what_it_can_see():
    """Out of a match: Umbra fires from the dark for 2 and Black Sea Doctrine does the rest, unless one dark boat fewer is left.
    Hard ended its turn at once."""
    s = _stands(("carrier", "silent"), 17, PERISCOPE, ((7, 2), (0, 6)), (("Light Carrier", "Hunter-Killer"), ("Phantom", "Magnetic Mine")),
                (("Air Cover",), ("Black Sea Doctrine", "Cold Layer")), (
        (0, "f0", PERISCOPE, 3, "seen"), (0, "Escort Frigate", SURFACE, 1, "seen"), (0, "Fleet Carrier", SURFACE, 7, "dark"),
        (0, "Drone", SURFACE, 1, "seen"), (0, "Drone", SURFACE, 1, "seen"), (0, "Drone", SURFACE, 1, "seen"), (0, "Fleet Admiral", SURFACE, 7, "dark"),
        (1, "f1", MID, 22, "dark spent"), (1, "Diesel Whisper", DEEP, 3, "shape")))
    s.cold = ((MID, 1),)
    assert doomed(s, 5000), "to end the turn at once is to lose"
    for seed in range(3):
        assert not doomed(_turn_of("hard", s, seed)[1], 5000)


@pytest.mark.parametrize("first, hull, gone", [("Hunter-Killer", 8, ""), ("Escort Frigate", 4, "Hunter-Killer")])
def test_hard_guards_its_flagship_when_the_rest_of_the_turn_may_sink_it(first, hull, gone):
    """Out of a match of 2026-12-24: at 8 hull it let a 4 and then a 1 through, with two dark boats beside it that could have taken them. A
    Drone nobody can guard against and the other Flagship did the rest in the same turn."""
    s = _stands(("carrier", "silent"), 7, MID, ((4, 1), (1, 2)), (("Hunter-Killer", "Escort Frigate", "Air Cover", "Fleet Carrier", "Crash Boat"),
                ("Night Hunter", "Nightfall", "Stalker")), ((), ("Cold Layer", "Black Sea Doctrine")), (
        (0, "f0", MID, 8, "seen"), (0, "Hunter-Killer", SURFACE, 5, "seen" if first == "Hunter-Killer" else "seen spent"), (0, "Light Carrier", SURFACE, 5, "seen"),
        (0, "Escort Frigate", SURFACE, 5, "seen"), (0, "Drone", SURFACE, 1, "seen"),
        (1, "f1", DEEP, hull, "seen"), (1, "Diesel Whisper", MID, 3, "shape"), (1, "Diesel Whisper", MID, 3, "shape")))
    s.cold = ((MID, 1),)
    s.relight()
    s.sides[0].shots = 1 if gone else 0
    C.do(s, next(m for m in C.moves(s) if m.kind == "fire" and m.source.startswith(first) and m.targets == ("f1",)))
    for seed in range(5):
        assert Thinker(1, LEVELS["hard"].effort, random.Random(seed)).answer(s).kind == "guard"


def test_hard_keeps_its_only_guard_for_the_shot_that_would_sink_its_flagship():
    """The 1 comes first, and the one boat that can guard is not thrown at it."""
    s = _stands(("carrier", "silent"), 7, SURFACE, ((0, 0), (0, 0)), ((), ()), ((), ()), (
        (0, "f0", MID, 20, "seen spent"), (0, "Hunter-Killer", SURFACE, 5, "seen"), (0, "Escort Frigate", SURFACE, 5, "seen"),
        (1, "f1", PERISCOPE, 4, "seen spent"), (1, "Pressure Hull Veteran", PERISCOPE, 5, "seen")))
    C.do(s, next(m for m in C.moves(s) if m.kind == "fire" and m.source.startswith("Escort") and m.targets == ("f1",)))
    assert len(C.moves(s)) == 2
    for seed in range(5):
        assert Thinker(1, LEVELS["hard"].effort, random.Random(seed)).answer(s).kind == "let"


def test_hard_does_not_rise_into_the_light_that_it_makes_itself():
    """In a match on 2026-12-24 its Carrier rose to Periscope in the first round and then lit it for good with Dawn Sortie: it took 5 for it."""
    s = C.new_sea((FLEETS["carrier"], FLEETS["deep"]), 3)
    s.sides[0].hand = [Held(name, CARDS[name]) for name in ("Periscope Sweep", "Dawn Sortie", "Drone Swarm", "Hunter-Killer", "Escort Frigate")]
    after, _ = _turn_of("hard", s, 1)
    assert after.turn == s.turn + 1 and not after.seen(after.boats["f0"])


@pytest.mark.parametrize("deck", list(FLEETS))
def test_a_hidden_flagship_is_worth_no_less_than_the_same_one_in_the_light(deck):
    """The judge had learned it the other way round, for every fleet but one."""
    s = _stands((deck, "deep"), 7, SURFACE, ((3, 3), (3, 3)), ((), ()), ((), ()), ((0, "f0", PERISCOPE, 15, "seen"), (1, "f1", CRUSH, 15, "seen")))
    dark = s.copy()
    dark.boats["f0"].found = False
    assert value(dark, 0) >= value(s, 0)


def test_a_flagship_goes_up_to_fire_and_not_after_it_has_fired():
    """In the same match it lay at the Surface with its torpedo spent."""
    s = C.new_sea((FLEETS["carrier"], FLEETS["deep"]), 3)
    for loaded in (True, False):
        s.boats["f0"].loaded = loaded
        assert ("rise", "f0") in {(m.kind, m.source) for m in C.moves(s)}, "the rules let it either way"
        assert (("rise", "f0") in {(m.kind, m.source) for m in weighed(s)}) is loaded


def test_hard_does_not_bring_its_flagship_up_for_next_to_nothing():
    """On 2026-12-24 it went up to Periscope and fired for 1 in eleven of fifteen first turns, and later up to the Surface to sink one of
    three Drones, and lay there in sight through the whole of my turn."""
    first = C.new_sea((FLEETS["deep"], FLEETS["carrier"]), 351933863)
    later = _stands(("deep", "carrier"), 6, SURFACE, ((2, 1), (0, 3)), (("Charge Pattern", "Implosion"), ("Crash Boat", "Hunter-Killer", "Air Cover", "Fleet Admiral")),
                    ((), ()), ((0, "f0", PERISCOPE, 20, "dark"), (0, "Salvage Diver", MID, 1, "dark"), (0, "Bathyscaphe", PERISCOPE, 2, "dark"),
                               (0, "Black Demon", MID, 1, "dark spent"), (1, "f1", DEEP, 14, "dark"), *[(1, "Drone", SURFACE, 1, "seen spent")] * 3))
    for s in (first, later):
        depth = s.boats["f0"].depth
        for seed in range(3):
            after = _turn_of("hard", s, seed)[0]
            assert after.boats["f0"].depth >= depth or not after.seen(after.boats["f0"])


@pytest.mark.parametrize("decks", [("wolfpack", "deep"), ("carrier", "silent"), ("deep", "carrier")])
def test_hard_does_not_give_its_turn_away_when_its_time_is_up(decks):
    """On a busy machine the clock may run out before the first move is weighed: it then plays on as the quick player would."""
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), 1)
    while s.turn < 5:
        C.do(s, quick_move(s))
    assert quick_move(s).kind != "end"
    line, after = Thinker(s.active, LEVELS["hard"].effort, random.Random(1)).turn(s, lambda: True), s.copy()
    assert len(line) > 1
    for move in line:
        C.do(after, move)
        after = answered(after)
    assert after.turn == s.turn + 1


def test_a_win_is_sure_only_if_no_dark_shape_can_stop_it():
    def found(shape: str) -> bool:
        s = _stands(("wolfpack", "silent"), 7, SURFACE, ((0, 0), (0, 0)), ((), ()), ((), ()), (
            (0, "Hammerhead", MID, 5, "seen"), (1, "f1", DEEP, 3, "seen spent"), (1, shape, DEEP, 3, "shape")))
        s.boats["f0"].loaded = False
        return Win(s).found(s, 500, lambda: False)
    assert not found("Stalker"), "it may take the shot"
    assert not found("Magnetic Mine"), "for all that is known it may be a Rubber Decoy"


def _before_the_dark(damage=(0,) * 6) -> C.Sea:
    """Eleven boats that side 0 does not know, six of one price at one depth, and its own boats above and below them: whatever comes
    to that depth may meet a Listening Post there, so all six matter to it."""
    dark = ("Stalker", "Snorkel Boat", "Diesel Whisper")
    s = _stands(("deep", "silent"), 15, SURFACE, ((10, 10), (10, 10)), (
        ("Charge Pattern", "Dive Order", "Dive Order", "Shadow Vector", "Triton", "Deep Lurker", "Pressure Probe"), ()), ((), ()), (
        (0, "f0", MID, 20, "seen"), (0, "Triton", MID, 8, "dark"), (0, "Triton", MID, 5, "dark"), (0, "Black Demon", MID, 6, "dark"),
        (0, "Pressure Hull Veteran", MID, 3, "dark"), (0, "Deep Lurker", MID, 2, "dark"), (0, "Shadow Vector", CRUSH, 4, "dark"),
        (0, "Pressure Hull Veteran", CRUSH, 5, "dark"), (0, "Bathyscaphe", CRUSH, 5, "dark"), (0, "Black Demon", CRUSH, 4, "dark"),
        (1, "f1", PERISCOPE, 22, "dark"), *((1, dark[i % 3], DEEP, 3 - n, "shape") for i, n in enumerate(damage)),
        (1, "Stalker", MID, 3, "shape"), (1, "Diesel Whisper", MID, 3, "shape"), (1, "Phantom", MID, 4, "shape"),
        (1, "Night Hunter", MID, 3, "shape"), (1, "Rubber Decoy", MID, 1, "shape")))
    for boat in s.of(1)[1:]:  # what lies in the water is not in the library too
        s.sides[1].library.remove(next(h for h in s.sides[1].library if h.card is boat.card))
    return s


def test_the_search_for_a_win_stops_however_many_boats_lie_in_the_dark():
    """One move before six dark boats led to 350 positions, and a search of Regular's to 226734 of them in nine seconds instead of one:
    it counted none of them and looked at the clock too seldom."""
    def laid(late) -> int:
        win = Win(_before_the_dark((0, 1, 2, 2, 0, 1)))
        assert not win.found(_before_the_dark((0, 1, 2, 2, 0, 1)), 80, late)
        return 80 * EACH - win.room
    assert laid(lambda: False) < 81 * EACH
    clock = iter([False] * 3 + [True] * 9)
    assert laid(lambda: next(clock)) < 4 * OFTEN
    s = _before_the_dark()
    s.boats["f1"].damage = s.boats["f1"].card.hull - 3  # a dive of the Black Demon's
    assert Win(s).found(s, 80, lambda: False) and not Win(s).found(s, 80, lambda: True)


@pytest.mark.parametrize("deck", list(FLEETS))
def test_no_turn_does_more_than_the_bot_thinks_possible(deck):
    """A bound that is too low hides wins. A card that hurts the Flagship in a new way must be counted in ``win.most``."""
    rng = random.Random(deck)
    for _ in range(200):
        s = C.new_sea((FLEETS[deck], FLEETS[rng.choice(list(FLEETS))]), rng.getrandbits(30))
        while s.winner is None and s.turn < 24:
            turn, left, bound = s.turn, s.boats["f1"].left, None
            if s.active == 0:
                s.sides[0].torpedoes, s.sides[0].sonar = rng.randrange(11), rng.randrange(11)
                drawn = {h.id for h in s.sides[0].library}
                bound = most(s)
            while s.winner is None and s.turn == turn:
                if s.shot is not None:
                    C.do(s, rng.choice([m for m in C.moves(s) if m.source != "f1"]))
                    continue
                listed = [m for m in C.moves(s) if bound is None or m.source not in drawn]
                C.do(s, rng.choice([m for m in listed if m.kind == "fire"] or listed) if rng.random() < 0.5 else rng.choice(listed))
            if bound is not None:
                assert left - s.boats["f1"].left <= bound


def _seen_of(s: C.Sea, move_id: str) -> list[dict]:
    """What side 0's screen is told of this move."""
    game = DepthsGame(s)
    before, action = game.copied(), next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move_id)
    assert PORT.apply(game, action).ok
    return [e for e in GAME.beats(before, game, action, "p1") if e["kind"] in ("fire", "run", "strike", "hurt")]


def test_damage_is_seen_to_come_from_somewhere():
    """Ahead of every number that goes down stands the torpedo that ran or the card that struck, once for all it hits."""
    s = sea({"Triton": MID}, {"Bathyscaphe": DEEP, "Deep Lurker": DEEP, "Shadow Vector": DEEP}, hand=("Charge Pattern",))
    s.find(s.boats["Bathyscaphe"])
    for boat in s.of(1):
        boat.loaded = False
    beats = _seen_of(s.copy(), "play:Charge Pattern:3")
    assert [e["kind"] for e in beats] == ["strike", "hurt", "hurt", "hurt"]
    assert beats[0]["sources"] == [] and beats[0]["targets"] == [e["target"] for e in beats[1:]]
    d = sea({"Drone": SURFACE, "Hammerhead": MID}, {"Shadow Vector": SURFACE}, hand=("Ditching Run",))
    assert _seen_of(d, "play:Ditching Run:Drone:Shadow Vector")[0]["sources"] == ["Drone"]
    beats = _seen_of(s, "fire:Triton:Bathyscaphe")
    assert [e["kind"] for e in beats] == ["fire", "strike", "hurt", "hurt", "run", "hurt"]
    assert beats[1]["sources"] == ["Triton"] and "Bathyscaphe" not in beats[1]["targets"]


def test_every_blow_of_a_card_is_told_with_the_boat_it_comes_out_of():
    """On 2026-12-24 a dive done twice struck once for 3 and 3, and the barrels of two ships fell out of nowhere, as one."""
    s = sea({"Black Demon": MID})
    s.sides[0].standing = [Held("d", CARDS["Twin Screws"])]
    told = [(e["sources"], e["targets"]) if e["kind"] == "strike" else e["n"] for e in _seen_of(s, "dive:Black Demon")]
    assert told == [(["Black Demon"], ["f1"]), 3] * 2
    s = sea({"Hunter-Killer": SURFACE}, {"Triton": DEEP})
    other = s.put(0, CARDS["Hunter-Killer"], SURFACE, "the other")
    told = [e for e in _seen_of(s, "look:Triton")]
    assert [e["kind"] for e in told] == ["strike", "hurt"] * 2
    assert [e["sources"] for e in told if e["kind"] == "strike"] == [["Hunter-Killer"], [other.id]]


@pytest.mark.parametrize("target, guard, asked", [
    ("Bathyscaphe", "Pressure Probe", False),  # it would take the hit, do nothing back, and has less hull than the boat it saves
    ("Bathyscaphe", "Pressure Hull Veteran", True),  # as much hull
    ("Bathyscaphe", "Stalker", True),  # it fires back for 2
    ("Pressure Probe", "Wolf Cub", True),  # the first of them dies of it, the other too, and one is chosen
    ("the Flagship", "Pressure Probe", True),
    ("Black Demon", "Bathyscaphe", True),  # it guards again
])
def test_a_shot_that_nobody_would_answer_runs_on(target, guard, asked):
    """On 2026-12-24 each of a Carrier's Drones waited for the same press on "Let it hit"."""
    match, to = _fired_at(target, guard, extra=1 if target == "Pressure Probe" else 0)
    assert (match.now.mover == match.you) is asked and (match.game.sea.boats[to.id].damage == 0) is asked
    assert asked or [step.kind for step in match.now.seen[match.you][-2:]] == ["fire", "alone"]


@pytest.mark.parametrize("guard, extra, asked", [
    (None, 5, False),  # it sinks whatever is answered, and its own torpedo does 1 to the Drone
    (None, 2, True),  # it lives, and may keep its torpedo
    ("Pressure Probe", 5, True),  # another boat could save it
])
def test_a_boat_that_nobody_can_save_fires_back_unasked(guard, extra, asked):
    """On 2026-12-24 Hunter-Killer was hit for all it had left, and the question was whether it fires back for 4 or for nothing."""
    match, to = _fired_at("Hammerhead", guard, extra, loaded=True)
    assert (match.now.mover == match.you) is asked
    if not asked:
        assert to.id not in match.game.sea.boats and "drone" not in match.game.sea.boats
        fire, answer = match.now.seen[match.you][-2:]
        assert (fire.kind, answer.kind) == ("fire", "alone") and "guards" in answer.label and match.now.undo_refusal


@pytest.mark.parametrize("hits, longest", [(1, 1.0), (2, 4.0)])
def test_a_shot_for_one_is_answered_at_once(hits, longest):
    """On 2026-12-24 the person waited 1.5 s for the answer to each of three Drones, which did 1 damage each. The clock here goes on by
    0.1 s each time it is looked at."""
    s = sea({"Pressure Probe": MID, "Wolf Cub": PERISCOPE})
    drone = s.put(1, CARDS["Drone"], MID, "drone")
    drone.found, drone.fresh, drone.extra, s.boats["f0"].found = True, False, hits - 1, True
    C.do(s, Move("end"))
    C.do(s, next(m for m in C.moves(s) if (m.kind, m.source, m.targets) == ("fire", "drone", ("f0",))))
    game, bot, gone = DepthsGame(s), Bot("p1", "hard", random.Random(1)), []
    bot.clock = lambda: gone.append(0.1) or sum(gone)
    bot.decide(game, PORT.decision(game), PORT)
    assert hits - 1 < sum(gone) <= longest


def _fired_at(target: str, guard: str | None, extra: int, loaded: bool = False) -> tuple[Match, C.Boat]:
    """A Drone of theirs, with so much power more, has fired at my ``target`` at Mid; ``guard`` lies loaded on the way."""
    match = Match("0" * 16, Setup("depths", ("deep", "carrier"), None, "regular", 3, guest=0))
    s, you, foe = match.game.sea, 0, 1
    if s.active == you:
        C.do(s, Move("end"))
    drone, to = s.put(foe, CARDS["Drone"], SURFACE, "drone"), s.boats[C.FLAG_IDS[you]]
    if guard:
        s.put(you, CARDS[guard], PERISCOPE, "guard")
    if target != "the Flagship":
        to = s.put(you, CARDS[target], MID, "target")
    drone.extra = extra
    s.boats[C.FLAG_IDS[you]].loaded = False
    to.loaded, to.depth = loaded, MID
    for boat in s.boats.values():
        boat.found = boat.known = True
    match.bots[match.seats[foe]].decide = lambda game, d, port: next(a for a in port.legal(game, d) if a.id == f"fire:drone:{to.id}")
    match.now = replace(match.now, mover=match.seats[foe], moves=PORT.legal(match.game, PORT.decision(match.game)))
    match.foe_step()
    return match, to


@pytest.mark.parametrize("given_up", [False, True])
def test_at_the_end_the_light_goes_to_the_bottom_and_every_shape_turns_over(given_up):
    """On 2026-12-24 three of four shapes stayed black, and the person wanted to know what had lain there for 3 Torpedoes."""
    match = Match("0" * 16, Setup("depths", ("deep", "carrier"), None, "regular", 3, guest=0))
    s, foe = match.game.sea, 1
    if s.active != 0:
        C.do(s, Move("end"))
    s.put(foe, CARDS["Light Carrier"], CRUSH, "deep one")
    assert match.board()["cards"]["deep one"]["name"] == "Contact 1"
    if given_up:
        match.concede()
    else:
        s.boats["f1"].damage, s.boats["f1"].depth, s.boats["f1"].found = 24, s.boats["f0"].depth, True
        match.now = replace(match.now, mover=match.you, moves=PORT.legal(match.game, PORT.decision(match.game)))
        assert match.act("fire:f0:f1") is None
    last = match.steps[-1]
    lies = last.board["cards"]["deep one"]
    assert (last.kind, lies["name"], lies["seen"], last.board["light"]) == ("over", "Light Carrier", True, CRUSH)


def test_an_order_to_dive_is_told_as_one():
    """On 2026-12-23 Dive Order took two and a half seconds: each boat waited for all that came of the one before it."""
    s = sea({"Black Demon": MID, "Pressure Hull Veteran": PERISCOPE, "Wolf Cub": SURFACE}, hand=("Dive Order",))
    s.sides[0].standing = [Held("d", CARDS["Crush-Depth Doctrine"])]
    game = DepthsGame(s)
    before, action = game.copied(), next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "play:Dive Order")
    assert PORT.apply(game, action).ok
    told = GAME.beats(before, game, action, "p1")
    kinds = [e["kind"] for e in told]
    first = kinds.index("moves")
    assert kinds.count("moves") == 4 and set(kinds[first:first + 4]) == {"moves"}
    assert [e["sources"] for e in told if e["kind"] == "strike" and e["card"] == "Black Demon"] == [["Black Demon"]]


def test_the_board_is_plain_data():
    for game, d in _walk(3, 50):
        assert json.loads(json.dumps(board(game, d.seat))) == board(game, d.seat)


def _reads(match: Match, game: DepthsGame) -> list:
    """Everything a guest can be told where the match stands, if ``game`` were the true one."""
    d = PORT.decision(game)
    match.now = replace(match.now, game=game, moves=PORT.legal(game, d))
    chair = Seat(match, Guest("BCDF-2345"))
    lines = GAME.lines(game, chair.seat, chair.deck, 60.0, 5)
    return [chair.report(whole=True), chair.hidden(), [[a.id for a in line] + GAME.line(line) for line in lines],
            [GAME.try_line(game, chair.seat, line, 3) for line in lines],
            [chair.attempt([m.id]) for m in match.legal(chair.seat) if not m.disabled_reason]]


@pytest.mark.parametrize("seed, decks", list(enumerate((("wolfpack", "silent"), ("deep", "silent"), ("carrier", "deep"), ("wolfpack", "deep")))))
def test_a_guest_reads_the_same_whatever_is_hidden(seed, decks):
    """Its position, its moves, what the shapes may be, the lines weighed for it and what a move would do: all as if the hidden
    cards were others."""
    rng = random.Random(seed)
    match = Match("0" * 16, Setup("depths", decks if seed % 2 == 0 else decks[::-1], None, "regular", seed, guest=seed % 2))
    looked = 0
    while match.ended is None and match.game.sea.turn < 16 and looked < 8:
        if match.mover != match.guest:
            match.foe_step()
            continue
        if shapes_of(match.game.sea, 1 - seed % 2) and rng.random() < 0.4:
            truth, looked = match.now, looked + 1
            told = _reads(match, truth.game)
            for n in range(2):
                other = truth.game.copied()
                redeal(other.sea, seed % 2, random.Random(n))
                assert _reads(match, other) == told
            match.now = truth
        listed = [m for m in match.legal(match.guest) if not m.disabled_reason]
        moves = [m for m in listed if m.kind != "end"]
        assert match.act(rng.choice(moves if moves and rng.random() < 0.7 else listed).id, match.guest) is None
    assert looked > 2


@pytest.mark.parametrize("seed", [1, 6, 11])
def test_a_boat_that_wears_no_shield_can_never_guard(seed):
    """Who is told that it can guard on the other side's turn."""
    guards = 0
    for game, d in _walk(seed, 150):
        sea, boats = game.sea, board(game, d.seat)["cards"]
        if sea.shot is None:
            continue
        stands = {m.source for m in C.moves(sea) if m.kind == "guard"}
        assert all(boats[id_]["steps_in"] for id_ in stands)
        guards += len(stands)
    assert guards


def test_a_cold_layer_says_where_it_lies():
    """2026-12-24: laid on Deep, its tile had no mark, and under the finger it still said "Choose a depth"."""
    s, cold = sea(), CARDS["Cold Layer"]
    for side, depth in ((0, DEEP), (1, MID), (0, SURFACE)):
        s.sides[side].standing.append(Held(f"cold{len(s.cold)}", cold))
        cold.on["play"](s, side, depth)
    shown = board(DepthsGame(s), "p1")
    lie = [shown["cards"][id_] for id_ in shown["you"]["standing"] + shown["foe"]["standing"]]
    assert [c["at"] for c in lie] == [DEEP, SURFACE, MID]
    assert lie[0]["text"].startswith("It lies at Deep. The light") and lie[1]["text"].startswith("It lies at the Surface. ")
    assert lie[2]["across"].startswith("It lies at Mid. ")


def test_a_dark_shape_is_never_dealt_as_what_it_cannot_be():
    s = sea({}, {"Bathyscaphe": DEEP, "Pressure Probe": DEEP, "Deep Lurker": MID, "Salvage Diver": MID})
    s.boats["Deep Lurker"].damage = 1
    for boat in s.boats.values():
        boat.known = boat.is_flag
    s.sides[1].library, s.sides[1].hand = [], []
    for seed in range(50):
        world = s.copy()
        redeal(world, 0, random.Random(seed))
        assert {i: world.boats[i].card.name for i in ("Bathyscaphe", "Pressure Probe")} == {i: i for i in ("Bathyscaphe", "Pressure Probe")}
        assert {world.boats[i].card.name for i in ("Deep Lurker", "Salvage Diver")} == {"Deep Lurker", "Salvage Diver"}
    s = sea({}, {"Stalker": MID, "Magnetic Mine": MID})
    s.boats["f1"].card = FLEETS["silent"].flagship
    s.sides[1].hand = []
    s.sides[1].library = [Held(f"b{n}", card) for n, card in enumerate(FLEETS["silent"].cards)]
    s.boats["Stalker"].loaded = False  # it fired and stayed dark
    guesses = GAME.worlds(DepthsGame(s), "p1")
    assert {w.sea.boats["Stalker"].card.name for w in guesses} == {"Stalker"}
    assert {w.sea.boats["Magnetic Mine"].card.name for w in guesses} == {"Magnetic Mine", "Rubber Decoy"}
    s.boats["Magnetic Mine"].moved = True
    assert {w.sea.boats["Magnetic Mine"].card.name for w in GAME.worlds(DepthsGame(s), "p1")} == {"Rubber Decoy"}


def test_what_a_look_may_turn_up_is_told_as_open():
    """Three deals agreed that a shape for 2 Torpedoes is a 2/3 boat, and an AI read that as a fact."""
    match = Match("0" * 16, Setup("depths", ("wolfpack", "silent"), None, "hard", 10000, guest=0))
    s = match.game.sea
    s.put(1, CARDS["Snorkel Boat"], MID, "b90")
    s.sides[0].sonar = 9
    match.now = replace(match.now, moves=PORT.legal(match.game, PORT.decision(match.game)))
    told = Seat(match, Guest("BCDF-2345")).attempt(["look:b90", "fire:f0:b90"])
    assert "their ?: it is ?/" in told and "Snorkel" not in told, told
    assert "; fire:f0:b90" in told, told


def test_a_line_goes_on_after_they_let_a_shot_hit_and_stops_when_somebody_guards():
    def seated(guards: bool) -> Seat:
        match = Match("0" * 16, Setup("depths", ("wolfpack", "silent"), None, "hard", 3, guest=0))
        s = match.game.sea
        s.put(0, CARDS["Hammerhead"], MID, "a90").fresh = False
        s.put(1, CARDS["Stalker"], MID, "b90")
        for boat in s.boats.values():
            boat.found = boat.known = True
        match.now = replace(match.now, moves=PORT.legal(match.game, PORT.decision(match.game)))
        match.bots[match.seats[1]].decide = lambda game, d, port: next(a for a in port.legal(game, d) if a.kind == ("guard" if guards else "let"))
        chair = Seat(match, Guest("BCDF-2345"))
        played, stopped = chair.make(["fire:f0:f1", "fire:a90:f1", "dive:f0"])
        assert len(played) == 1 and stopped is None and chair.rest == ["fire:a90:f1", "dive:f0"]
        assert chair.answered() == ([], None) and chair.rest  # they have not answered yet
        match.foe_step()
        return chair

    chair = seated(guards=False)
    played, stopped = chair.answered()
    assert len(played) == 1 and stopped is None and chair.rest == ["dive:f0"]
    played, stopped = seated(guards=True).answered()
    assert not played and "look again" in stopped


def test_a_line_is_weighed_to_its_end_though_somebody_may_guard_its_first_shot(monkeypatch):
    """A turn of four shots was weighed as its first one: the port asks the other side in between."""
    s = sea({"Hammerhead": MID, "Long Hunter": MID}, {"Bathyscaphe": MID})
    for boat in s.boats.values():
        boat.found = boat.known = True
    game, ends = DepthsGame(s), []
    monkeypatch.setattr("src.table.games.depths.carry_on", lambda sea, me, turns: ends.append(sea) or 0.5)
    line = [next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == id_) for id_ in ("fire:Hammerhead:f1", "fire:Long Hunter:f1", "end")]
    GAME.try_line(game, "p1", line, 1)
    assert ends[0].active == 1 and not ends[0].boats["Hammerhead"].loaded and not ends[0].boats["Long Hunter"].loaded


def test_a_dark_shape_stays_in_the_list_of_what_is_unseen_and_is_named_when_only_one_card_fits():
    """The odds were read off one deal, which left its guess at the shape out of the list: "x3" became "x1"."""
    s = sea()
    s.boats["f1"].card = FLEETS["silent"].flagship
    s.sides[1].library = [Held(f"b{n}", card) for n, card in enumerate(FLEETS["silent"].cards)]
    s.sides[1].hand = [s.sides[1].library.pop() for _ in range(5)]
    for id_, name in (("b90", "Phantom"), ("b91", "Stalker")):
        s.put(1, CARDS[name], MID, id_)
    told = GAME.hidden(DepthsGame(s), "p1", "p2")
    assert "[b90] Contact 1 can only be Phantom" in told
    assert all(name in told.splitlines()[1] for name in ("[b91] Contact 2 may be", "Stalker", "Snorkel Boat", "Diesel Whisper"))
    assert "Jammer Boat" not in told.splitlines()[1]  # everybody always sees that it is one


def test_a_line_that_stops_at_a_look_is_judged_after_their_answer_too():
    """It was judged at the end of the own turn, the others after the enemy's: before the blow, not after it."""
    s = sea({}, {"Hammerhead": MID, "Stalker": DEEP, "Triton": MID}, torpedoes=0, sonar=1)
    s.boats["f0"].damage = s.boats["f0"].card.hull - 1
    for i in ("f0", "f1", "Hammerhead", "Triton"):
        s.boats[i].found = s.boats[i].known = True
    game = DepthsGame(s)
    look, end = (next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == id_) for id_ in ("look:Stalker", "end"))
    assert GAME.try_line(game, "p1", [end], 1) == GAME.try_line(game, "p1", [look], 1) == 0


def test_a_guest_is_told_first_of_a_win_that_nothing_can_stop():
    """Its lines were weighed with guesses at their guards, so a sure win stood among the others with some of a hundred."""
    match = Match("0" * 16, Setup("depths", ("silent", "wolfpack"), None, "hard", 3, guest=0))
    s = match.game.sea
    s.sides[0].hand.append(Held("a90", CARDS["Heavy Torpedo"]))
    s.sides[0].torpedoes = s.sides[0].sonar = 9
    s.boats["f1"].damage, s.boats["f1"].depth = s.boats["f1"].card.hull - 5, s.boats["f0"].depth
    for name, id_ in (("Hammerhead", "b90"), ("Long Hunter", "b91")):
        s.put(1, CARDS[name], s.boats["f0"].depth, id_)
    s.boats["f1"].found = s.boats["f1"].known = True
    match.now = replace(match.now, moves=PORT.legal(match.game, PORT.decision(match.game)))
    chair = Seat(match, Guest("BCDF-2345"))
    first, *others = best(GAME, match.game, chair.seat, chair.deck, 1.0, 1)
    assert first.sure and not others and first.line[0].id == "play:a90:f1"
    assert "1. WINS THIS TURN whatever they hold or answer: Play Heavy Torpedo" in think(chair, 1.0)


def test_a_line_is_lost_when_they_have_a_win_of_several_moves_after_it(monkeypatch):
    """The quick player that plays lines on fires the Wolf Admiral and does not see that Quick Reload fires it again."""
    monkeypatch.setattr(thinking, "time", SimpleNamespace(monotonic=time.process_time))  # its second, however crowded the machine
    s = sea({}, {"Wolf Admiral": DEEP}, torpedoes=0, sonar=0)
    s.sides[0].hand, s.sides[1].hand, s.sides[1].library = [], [Held("b90", CARDS["Quick Reload"])], []
    s.sides[1].torpedoes, s.boats["f0"].damage = 5, s.boats["f0"].card.hull - 10
    for boat in s.boats.values():
        boat.found = boat.known = True
    game = DepthsGame(s)
    end = next(a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "end")
    assert GAME.try_line(game, "p1", [end], 1) > 0
    assert next(w for w in best(GAME, game, "p1", "silent", 1.0, 1, own=[(end,)]) if w.line == (end,)).mean == 0


def test_news_of_boats_the_deals_do_not_agree_on_says_that_they_may_be_gone():
    """A guest's `try_moves` broke on it, and "gone" was said of a boat that only might be (2026-12-22)."""
    side = {"hull": 9, "torpedoes": 1, "sonar": 1, "hand_size": 3}
    cards = {i: {"name": name, "depth": 1} for i, name in (("a", "Wolf Cub"), ("b", "Pack Runner"), ("c", "Sea Snake"), ("d", "Umbra"))}
    before = {"you": {**side, "boats": ["a", "b"], "hand": []}, "foe": {**side, "boats": ["c", "d"]}, "cards": cards}
    unsure = {"unsure": True}
    after = {"you": {**side, "boats": [unsure, "b"], "hand": [unsure]}, "foe": {**side, "boats": unsure}, "cards": cards}
    assert [line.split("] ")[1] for line in changes(before, after)] == [
        "your Wolf Cub: may be gone", "their Sea Snake: may be gone", "their Umbra: may be gone"]
    after = {"you": {**side, "boats": [], "hand": []}, "foe": {**side, "boats": []}, "cards": cards}
    assert [line.split("] ")[1] for line in changes(before, after)][0] == "your Wolf Cub: gone"
