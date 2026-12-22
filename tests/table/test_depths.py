"""Depths: each rule played, and what a seat may not know."""
from __future__ import annotations

import json
import random

import pytest

from src.ai.depths.port import PORT, DepthsGame, heard
from src.ai.depths.think import Effort, Thinker, redeal
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.table.games.depths import GAME, board, tell
from src.table.match import agreed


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


def test_the_light_sinks_and_shows_what_lies_in_it():
    s = sea({}, {"Triton": PERISCOPE})
    assert not s.seen(s.boats["Triton"])
    while s.round <= C.LIGHT_EVERY:
        C.do(s, Move("end"))
    assert s.light == PERISCOPE and s.seen(s.boats["Triton"])


def test_a_sunk_flagship_ends_the_match():
    s = sea({"Triton": MID})
    s.find(s.boats["f1"])
    s.boats["f1"].damage = 24
    s.boats["f1"].loaded = False
    C.do(s, Move("fire", "Triton", ("f1",)))
    assert s.winner == 0 and C.moves(s) == [] and PORT.outcome(DepthsGame(s)).winner == "p1"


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


def test_a_move_that_might_meet_a_mine_says_so_whatever_the_shape_is():
    for theirs in ("Magnetic Mine", "Rubber Decoy"):
        s = sea({"Hammerhead": PERISCOPE}, {theirs: MID})
        dive = next(a for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.id == "dive:Hammerhead")
        assert dive.chance


def test_what_a_flagship_gives_its_boats_holds_from_the_first_turn():
    s = C.new_sea((FLEETS["silent"], FLEETS["deep"]), 1)
    boat = s.put(0, CARDS["Stalker"], MID)
    assert s.power(boat) > CARDS["Stalker"].power
    s.find(boat)
    assert s.power(boat) == CARDS["Stalker"].power


@pytest.mark.parametrize("theirs", ["Magnetic Mine", "Rubber Decoy"])
def test_a_shot_past_a_dark_shape_says_that_it_may_be_guarded(theirs):
    s = sea({"Hammerhead": PERISCOPE}, {"Triton": DEEP, theirs: MID})
    s.find(s.boats["Triton"])
    s.boats["Triton"].loaded = s.boats["f1"].loaded = False
    fire = next(a for a in PORT.legal(DepthsGame(s), PORT.decision(DepthsGame(s))) if a.id == "fire:Hammerhead:Triton")
    assert fire.chance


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


def test_charge_pattern_strikes_only_what_you_cannot_see():
    s = sea({}, {"Bathyscaphe": DEEP, "Deep Lurker": DEEP, "Shadow Vector": MID}, hand=("Charge Pattern",))
    s.find(s.boats["Bathyscaphe"])
    s.find(s.boats["Shadow Vector"])
    s.find(s.flagship(1))
    assert [m.targets for m in C.moves(s) if m.source == "Charge Pattern"] == [(DEEP,)]
    C.do(s, Move("play", "Charge Pattern", (DEEP,)))
    assert "Deep Lurker" not in s.boats and s.boats["Bathyscaphe"].damage == 0


def test_a_hydrophone_watch_finds_what_lies_beside_the_flagship_each_turn():
    s = sea({}, {"Deep Lurker": MID, "Triton": DEEP}, hand=("Hydrophone Watch",))
    C.do(s, Move("play", "Hydrophone Watch"))
    s.shift = -1  # no light down here
    assert not s.seen(s.boats["Deep Lurker"])
    for _ in range(2):
        C.do(s, Move("end"))
    assert s.flagship(0).depth == MID and [s.seen(s.boats[n]) for n in ("Deep Lurker", "Triton")] == [True, False]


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


def test_every_wolfpack_doctrine_counts():
    s = sea({"Hammerhead": MID, "Wolf Cub": MID})
    s.sides[0].shots = 2
    s.sides[0].standing += [Held(str(i), CARDS["Wolfpack Doctrine"]) for i in range(2)]
    assert [s.power(s.boats[n]) - CARDS[n].power for n in ("Hammerhead", "Wolf Cub")] == [4, 6]


@pytest.mark.parametrize("seed", range(8))
def test_the_aim_says_what_each_known_guard_takes_and_gives_back(seed):
    """What the page shows before a shot is what happens when that boat then steps in."""
    for game, d in _walk(seed, 60):
        shown = board(game, d.seat)
        for boat in (shown["cards"][i] | {"id": i} for i in shown["you"]["boats"]):
            for target, aim in boat.get("aims", {}).items():
                for guard, answer in aim["guards"].items():
                    assert (answer is None) == (not shown["cards"][guard]["known"])
                    if answer is None:
                        continue
                    s = game.sea.copy()
                    C.do(s, Move("fire", boat["id"], (target,)))
                    left = {i: s.boats[i].left for i in (boat["id"], guard)}
                    C.do(s, Move("guard", guard, (boat["id"],)))
                    after = {i: s.boats[i].left if i in s.boats else 0 for i in left}
                    assert after[guard] == max(0, left[guard] - answer["takes"]) or "Leviathan" in shown["cards"][guard]["name"]
                    assert after[boat["id"]] == max(0, left[boat["id"]] - answer["back"])
                    assert answer["sinks_it"] == (left[boat["id"]] <= answer["back"])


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
    beats = _seen_of(s.copy(), "play:Charge Pattern:3")  # the Bathyscaphe is seen, so it is spared
    assert [e["kind"] for e in beats] == ["strike", "hurt", "hurt"]
    assert beats[0]["sources"] == [] and beats[0]["targets"] == [e["target"] for e in beats[1:]]
    d = sea({"Drone": SURFACE, "Hammerhead": MID}, {"Shadow Vector": SURFACE}, hand=("Ditching Run",))
    assert _seen_of(d, "play:Ditching Run:Drone:Shadow Vector")[0]["sources"] == ["Drone"]
    beats = _seen_of(s, "fire:Triton:Bathyscaphe")
    assert [e["kind"] for e in beats] == ["fire", "strike", "hurt", "hurt", "run", "hurt"]
    assert beats[1]["sources"] == ["Triton"] and "Bathyscaphe" not in beats[1]["targets"]


def test_the_board_is_plain_data():
    for game, d in _walk(3, 50):
        assert json.loads(json.dumps(board(game, d.seat))) == board(game, d.seat)
