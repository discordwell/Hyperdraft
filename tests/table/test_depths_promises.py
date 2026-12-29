"""Depths: you cannot shoot what you cannot see, nothing tells you what you may not know, and what a move will do is so before you make it."""
from __future__ import annotations

import random

import pytest

from src.ai.depths.port import PORT, DepthsGame, heard
from src.ai.depths.think import redeal, shapes_of
from src.cards.depths.fleets import CARDS, FLEETS, KEYWORDS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.table.games.depths import GAME, board, tell
from src.table.match import Match, agreed
from src.table.sides import across
from tests.table.depths_sea import END, again, all_seen, fires, listed, match_of, sea, told, walk
from tests.table.two_readings import faults


def test_nothing_hidden_is_told():
    """What a seat is shown, and what a bot thinks with, are the same when what is hidden from it is dealt again (22). No two moves read
    alike, and none names to the other side a boat that goes down in the dark."""
    for seed in range(8):
        for game, d in walk(seed, 60):
            for side, seat in enumerate(("p1", "p2")):
                other, one = DepthsGame(game.sea.copy()), game.sea.copy()
                redeal(other.sea, side, random.Random(seed))
                assert board(other, seat) == board(game, seat)
                for s in (one, other.sea):
                    redeal(s, side, random.Random(7))  # from the same dice, two seas that look the same become the same
                assert [(b.card.name, b.extra) for b in one.boats.values()] == [(b.card.name, b.extra) for b in other.sea.boats.values()]
                assert [[h.card.name for h in s.hand] for s in one.sides] == [[h.card.name for h in s.hand] for s in other.sea.sides]
            acts, me = PORT.legal(game, d), int(d.seat[1]) - 1
            assert len({a.label for a in acts}) == len(acts)
            held = {h.id: h.card.name for h in game.sea.sides[me].hand}
            for a in acts:
                if a.kind == "launch" and not a.disabled_reason:
                    assert (held[a.source] in heard(game.sea, a)) == game.sea.lit[me][int(a.placement[-1])]


def test_the_position_can_be_told_in_words_also_where_a_preview_is_unsure():
    """An AI that asks in text reads each boat; where the deals of what is hidden do not agree, the words broke (22)."""
    boards = []
    for game, d in walk(3, 60):
        boards.append(board(game, d.seat))
        assert all(card["name"] in tell(boards[-1]) for card in boards[-1]["cards"].values() if "depth" in card)
    assert tell(agreed(boards[-4:]))


@pytest.mark.parametrize("seed", [1, 6])
def test_a_move_can_be_taken_back_exactly_when_it_shows_nothing(seed):
    """A launch beside any dark shape could not be taken back, for "something hidden was shown", and nothing was (24). A move turns something
    up when it leads to different boards in the deals of what its side cannot see, or gives a shape its name."""
    for game, d in walk(seed, 40):
        side = int(d.seat[1]) - 1
        deals = [w.sea for w in GAME.worlds(game, d.seat)]
        for n in range(4):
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
            assert a.chance == (named or any(b != boards[0] for b in boards)), a.id


def test_undo_says_what_was_shown():
    """And it works when nothing was: neither a mine nor a decoy hears a boat come (24)."""
    def beside(theirs: str, others: tuple[str, ...], move: str) -> str | None:
        match = match_of("wolfpack", "silent")
        s = match.game.sea
        s.put(0, CARDS["Hammerhead"], PERISCOPE, "a90").fresh = False
        s.put(1, CARDS[theirs], MID, "b90")
        s.sides[1].library, s.sides[1].hand, s.sides[0].sonar = [Held(f"b8{n}", CARDS[name]) for n, name in enumerate(others)], [], 9
        assert again(match).act(move) is None
        return match.undo()

    assert beside("Magnetic Mine", ("Rubber Decoy",), "dive:a90") is None
    assert beside("Bathyscaphe", ("Listening Post",), "dive:a90") == "You have seen that no Listening Post lies there"
    for theirs, others, move in (("Listening Post", ("Bathyscaphe",), "dive:a90"), ("Rubber Decoy", (), "look:b90")):
        assert beside(theirs, others, move) == "You have seen what lay there in the dark"


def hulls(shown: dict) -> dict[str, int]:
    """The hull on every boat whose number the page shows."""
    return {i: max(0, shown["cards"][i]["left"]) for who in ("you", "foe") for i in shown[who]["boats"] if "left" in shown["cards"][i]}


def changes(game: DepthsGame, seat: str, *ids: str) -> dict[str, int]:
    """The hulls that are others on the page once these moves are made, 0 for a boat that is gone."""
    before, played = hulls(board(game, seat)), game.copied()
    for id_ in ids:
        if id_ != "let" or played.sea.shot is not None:
            d = PORT.decision(played)
            assert PORT.apply(played, next(a for a in PORT.legal(played, d) if a.id == id_)).ok
    after = hulls(board(played, seat))
    return {i: after.get(i, 0) for i in before if after.get(i, 0) != before[i]}


def all_answers(game: DepthsGame, seat: str):
    """Everything the page says ahead about a shot, beside what then comes of it: (what is said, what happens, the moves)."""
    shown = board(game, seat)
    if shown["shot"]:
        yield shown["shot"]["hull_left"], changes(game, seat, "let"), ("let",)
        for guard, answer in shown["shot"]["guards"].items():
            if shown["shot"]["seen"]:
                yield answer["hull_left"], changes(game, seat, f"guard:{guard}"), (guard,)
    for boat in shown["you"]["boats"]:
        for target, aim in shown["cards"][boat].get("aims", {}).items():
            fire = f"fire:{boat}:{target}"
            yield aim["hull_left"], changes(game, seat, fire, "let"), (fire,)
            silent = Move("fire", boat, (target,), dark=True)
            hung = game.sea.copy() if silent in C.moves(game.sea) else None
            if hung:
                yield aim["hull_left"], changes(game, seat, f"{fire}:dark", "let"), (fire, "dark")
                C.do(hung, silent)
            for guard, answer in aim["guards"].items():
                assert (answer is None) == (not shown["cards"][guard]["known"])
                if answer is not None:
                    yield answer["hull_left"], changes(game, seat, fire, f"guard:{guard}"), (fire, guard)
                    if hung and hung.shot is not None:  # they can pay to see who fired
                        yield answer["hull_left"], changes(game, seat, f"{fire}:dark", f"look:{boat}", f"guard:{guard}"), (fire, "dark", guard)


@pytest.mark.parametrize("seed", [4, 5, 13])  # the four fleets, and a Black Sea Doctrine in each match
def test_every_number_before_a_move_is_what_the_move_then_does(seed):
    """"12 to 12" stood over a Flagship that then lost 1 (24). What a shot leaves, unanswered and with each guard (22), what a look and a dive
    cost, what is left when a card is paid, and what lies there and strikes by itself at the end of the turn."""
    seen = {"damage": 0, "look": 0, "dive": 0, "price": 0, "hits": 0}
    for n, (game, d) in enumerate(walk(seed, 200)):
        side, s, page = int(d.seat[1]) - 1, game.sea, board(game, d.seat)
        if n < 100:
            for said, happens, how in all_answers(game, d.seat):
                assert said == happens, how
        for move in C.moves(s) if s.shot is None else ():
            then = s.copy()
            then.events = []
            C.do(then, move)
            if then.shot is not None and then.winner is None:
                C.do(then, Move("let"))
            gained = [sum(e[what] for e in then.events if e["kind"] == "charge" and e["side"] == side) for what in ("torpedoes", "sonar")]
            paid = [s.sides[side].torpedoes - then.sides[side].torpedoes + gained[0], s.sides[side].sonar - then.sides[side].sonar + gained[1]]
            cards, what = page["cards"], None
            if move.kind == "fire":
                what, says = "damage", cards[move.source]["aims"][move.targets[0]]["damage"]
                did = sum(e["n"] for e in then.events if e["kind"] == "hurt" and e["target"] == move.targets[0] and "by" not in e)
            elif move.kind in ("look", "dive"):
                what, did, says = move.kind, paid[1], cards[move.targets[0]]["look"] if move.kind == "look" else cards[move.source]["dive"]
            elif move.kind in ("launch", "play"):
                what, did, says = "price", paid, cards[move.source]["price"]
            elif move.kind == "end" and then.winner is None:
                orders = [cards[i] for i in page["you"]["standing"] if "hits" in cards[i].get("next", {})]
                for name in {o["name"] for o in orders}:
                    what, says = "hits", sum(o["next"]["hits"] for o in orders if o["name"] == name)
                    did = sum(e["n"] for e in then.events if e["kind"] == "hurt" and e["target"] == page["foe"]["flagship"] and e.get("by") == name)
            if what:
                assert says == did, (move, what)
                seen[what] += 1
    assert all(seen.values()), seen


def test_what_goes_through_a_sinking_guard_is_shown_and_said():
    """The guard took the shot, and the Flagship behind it lost the rest unsaid (22)."""
    s = sea({"Listening Post": PERISCOPE, "Wolf Cub": PERISCOPE}, {"Hammerhead": SURFACE})
    s.boats["f0"].loaded, s.active = False, 1
    s.find(s.boats["f0"])
    C.do(s, Move("fire", "Hammerhead", ("f0",)))
    s.boats["Wolf Cub"].damage = 1
    flag = s.boats["f0"].left
    through = flag - (CARDS["Hammerhead"].power - 1 - (CARDS["Wolf Cub"].hull - 1))
    assert told(s)["shot"]["guards"]["Wolf Cub"]["hull_left"] == {"Wolf Cub": 0, "f0": through}
    assert told(s)["shot"]["guards"]["Listening Post"]["hull_left"] == {"Listening Post": 0}
    assert f"your Flagship {flag} → {through}" in next(a for a in listed(s) if a.id == "guard:Wolf Cub").label


def test_every_boat_is_shown_over_each_depth_as_it_will_lie_there():
    """A Coastal Raider held over the Surface showed the 2 of its card, and lay there with 4 (23)."""
    raider = sea(hand=("Coastal Raider",))
    assert [there and there["power"] for there in told(raider)["cards"]["Coastal Raider"]["there"]][:2] == [CARDS["Coastal Raider"].power + C.RAID, CARDS["Coastal Raider"].power]
    for card in (c for c in CARDS.values() if c.kind == C.BOAT and not {"token", "flagship"} & set(c.keys)):
        s = sea({"Pack Leader": MID, "Fleet Carrier": SURFACE}, {"Listening Post": PERISCOPE, "Hunter-Killer": SURFACE, "Jammer Boat": CRUSH, "Rubber Decoy": DEEP})
        s.sides[0].hand, s.sides[0].shots = [Held("new", card)], 1
        s.sides[0].standing.append(Held("w", CARDS["Wolfpack Doctrine"]))
        s.boats["Listening Post"].known = True
        for depth in range(card.top, card.floor + 1):
            shown, after = told(s)["cards"]["new"]["there"][depth], s.copy()
            C.do(after, next(m for m in C.moves(after) if m.kind == "launch" and m.source == "new" and m.depth == depth))
            if "new" in after.boats:
                lies = told(after)["cards"]["new"]
                assert [shown[k] for k in ("power", "left", "loaded", "seen")] == [lies[k] for k in ("power", "left", "loaded", "seen")], (card.name, depth)
            else:
                assert shown["left"] == 0, (card.name, depth)
        s.boats["Listening Post"].known = False
        there = told(s)["cards"]["new"]["there"][PERISCOPE]
        assert there is None or there["loaded"], "what nobody has found is not told"


def test_the_sun_says_in_how_many_rounds_the_light_sinks():
    """It said three rounds after a Nightfall in the first of them, and the light stood still for six (23)."""
    for shift in (-2, -1, 0, 2):
        s = sea()
        s.shift = shift
        s.relight()
        for _ in range(40):
            said, was, then = told(s)["light_sinks_in"], s.light, s.copy()
            for _ in range(2 * (said or 20) - 1 - (s.active == 1)):
                C.do(then, END)
                assert then.light == was
            C.do(then, END)
            assert then.light == (was if said is None else was + 1)
            C.do(s, END)


def test_what_a_card_does_by_itself_next_is_shown_as_it_then_happens():
    """A Black Sea Doctrine took hull each turn, and how much of it came next stood nowhere (24)."""
    for theirs, mined in (({"Triton": DEEP, "Rubber Decoy": DEEP}, False), ({"Triton": DEEP, "Stalker": SURFACE}, True)):
        s = sea({"Phantom": DEEP, "Light Carrier": SURFACE, "Wolf Cub": MID, "Magnetic Mine": CRUSH}, theirs)
        if mined:
            s.put(1, CARDS["Magnetic Mine"], PERISCOPE, "their mine")  # nobody of mine lies there
        for side in (0, 1):
            s.sides[side].standing = [Held(f"order{side}", CARDS["Black Sea Doctrine"])]
        says = {name: told(s)["cards"][name]["next"] for name in ("order0", "order1", "Phantom", "Light Carrier", "Magnetic Mine")}
        assert (says["Phantom"], says["Light Carrier"], says["Magnetic Mine"]) == ({"power": 1}, {"boats": 1}, {"mine": CARDS["Magnetic Mine"].n})
        left, power, boats = [s.flagship(i).left for i in (0, 1)], s.power(s.boats["Phantom"]), len(s.of(0))
        C.do(s, END)
        assert left[1] - s.flagship(1).left == says["order0"]["hits"] > 0 and s.power(s.boats["Phantom"]) - power == 1
        C.do(s, END)
        assert says["order1"]["hits"] <= left[0] - s.flagship(0).left <= says["order1"].get("most", says["order1"]["hits"])
        assert len(s.of(0)) - boats == 1


def test_a_carrier_without_room_says_that_it_launches_none():
    """Its "+1" went away without a word as six boats lay at the Surface (F8, 2026-12-29)."""
    s = sea({"Light Carrier": SURFACE})
    says = lambda: told(s)["cards"]["Light Carrier"].get("next")
    assert says() == {"boats": 1}
    for i in range(5):
        s.put(0, CARDS["Wolf Cub"], SURFACE, f"cub{i}")
    assert says() == {"boats": 0}


@pytest.mark.parametrize("theirs, others, open_, guarded", [
    ("Magnetic Mine", ("Rubber Decoy",), True, True), ("Rubber Decoy", (), False, True), ("Magnetic Mine", (), False, False)])
def test_a_shot_past_a_dark_shape_says_that_it_may_be_guarded(theirs, others, open_, guarded):
    """It promised its damage, and somebody stepped in (22); one that could only be a mine still wore the sign of a boat that may (24)."""
    s = sea({"Hammerhead": PERISCOPE}, {"Triton": DEEP, theirs: MID})
    s.sides[1].library, s.sides[1].hand = [Held(f"b8{n}", CARDS[name]) for n, name in enumerate(others)], []
    s.find(s.boats["Triton"])
    s.boats["Triton"].loaded = s.boats["f1"].loaded = False
    fire = next(a for a in listed(s) if a.id == "fire:Hammerhead:Triton")
    assert fire.chance == open_ and ("unless it is guarded" in fire.label) == guarded
    assert (theirs in told(s)["cards"]["Hammerhead"]["aims"]["Triton"]["guards"]) == guarded


def outcome(s: C.Sea, move: Move, guard: str) -> object:
    """Everything that comes of an answer, but that the guard has been seen and its torpedo is gone."""
    after = s.copy()
    C.do(after, move)
    return after.winner if after.winner is not None else (
        [(b.id, b.depth, b.damage, b.extra, None if b.id == guard else (b.found, b.loaded)) for b in after.boats.values()],
        [(x.torpedoes, x.sonar, len(x.hand), len(x.wreck)) for x in after.sides])


def test_a_turn_stops_for_a_guard_only_where_one_changes_what_happens():
    """Whoever was hit was asked for boats that change nothing by it (22). Of those that lie in a torpedo's way loaded, those are asked for with
    which the match goes on differently; and whoever may guard has worn the shield before (24)."""
    asked = 0
    for seed in (1, 4, 6, 11):
        for game, d in walk(seed, 90):
            if game.sea.shot is not None:
                stands, boats = {m.source for m in C.moves(game.sea) if m.kind == "guard"}, board(game, d.seat)["cards"]
                assert all(boats[id_]["steps_in"] for id_ in stands)
                asked += len(stands)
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
                        assert (b in s.guards()) == (outcome(s, Move("guard", b.id, (shooter.id,)), b.id) != outcome(s, Move("let"), b.id)), (fire, b.id)
    assert asked


def fired_at(target: str, guard: str | None, extra: int, loaded: bool = False) -> tuple[Match, C.Boat]:
    """A Drone of theirs, with so much power more, has fired at my ``target`` at Mid; ``guard`` lies loaded on the way."""
    match = match_of("deep", "carrier")
    s = match.game.sea
    if s.active == 0:
        C.do(s, END)
    drone = s.put(1, CARDS["Drone"], SURFACE, "drone")
    to = s.boats["f0"] if target == "the Flagship" else s.put(0, CARDS[target], MID, "target")
    if guard:
        s.put(0, CARDS[guard], PERISCOPE, "guard")
    drone.extra, s.boats["f0"].loaded = extra, False
    to.loaded, to.depth = loaded, MID
    all_seen(s)
    match.bots[match.seats[1]].decide = lambda game, d, port: next(a for a in port.legal(game, d) if a.id == f"fire:drone:{to.id}")
    again(match).foe_step()
    return match, to


@pytest.mark.parametrize("target, guard, extra, loaded, asked", [
    ("Bathyscaphe", "Pressure Probe", 0, False, False),  # it would take the hit, do nothing back, and has less hull than the boat it saves
    ("Bathyscaphe", "Pressure Hull Veteran", 0, False, True),  # as much hull
    ("Bathyscaphe", "Stalker", 0, False, True),  # it fires back for 2
    ("Pressure Probe", "Wolf Cub", 1, False, True),  # the first of them dies of it, the other too, and one is chosen
    ("the Flagship", "Pressure Probe", 0, False, True),
    ("Hammerhead", None, 5, True, False),  # it sinks whatever is answered, and its own torpedo does 1 to the Drone
    ("Hammerhead", None, 2, True, True),  # it lives, and may keep its torpedo
    ("Hammerhead", "Pressure Probe", 5, True, True),  # another boat could save it
])
def test_a_shot_that_nobody_would_answer_runs_on(target, guard, extra, loaded, asked):
    """Each of a Carrier's Drones waited for the same press on "Let it hit"; and Hunter-Killer was hit for all it had left, and the question was
    whether it fires back for 4 or for nothing: it does so unasked (24)."""
    match, to = fired_at(target, guard, extra, loaded)
    assert (match.now.mover == match.you) is asked
    if not asked:
        fire, answer = match.now.seen[match.you][-2:]
        boats = match.game.sea.boats
        assert (fire.kind, answer.kind) == ("fire", "alone") and (to.id not in boats and "drone" not in boats if loaded else boats[to.id].damage)


def test_what_cannot_be_done_says_why():
    """A player whose Sonar was spent saw only the way up, and thought that there was no way down; Wolf Admiral, launched with no enemy in
    sight, said "It fires and moves from your next turn on", and was Quick then (24); a card that would do nothing gave no reason (22)."""
    def why(s: C.Sea, id: str, kind: str = "") -> str:
        return " ".join({a.disabled_reason or "it can" for a in listed(s) if a.source == id and kind in a.kind})

    s = sea({"Wolf Cub": MID, "Hammerhead": DEEP}, sonar=0)
    assert "costs 1 Sonar" in why(s, "Wolf Cub", "dive") and next(a for a in listed(s) if a.kind == "dive").placement == "depth_3"
    assert not why(s, "Hammerhead", "dive"), "it can go no deeper, whatever is paid"
    assert why(sea({"Wolf Cub": MID}, sonar=1), "Wolf Cub", "dive") == "it can"
    s = sea({"Wolf Cub": MID}, sonar=3)
    C.do(s, Move("dive", "Wolf Cub", depth=DEEP))
    assert "has moved" in why(s, "Wolf Cub", "rise"), "pulled up again, it was told about its torpedo (28)"
    s = sea({"Coastal Raider": SURFACE}, sonar=0)
    s.boats["Coastal Raider"].loaded = False
    assert "next turn" in why(s, "Coastal Raider") and "costs 1 Sonar" in why(s, "Coastal Raider"), "one reason, with both"
    s = sea({"Pack Runner": MID, "Wolf Cub": MID}, {"Triton": DEEP})
    s.boats["Pack Runner"].fresh = s.boats["Wolf Cub"].fresh = True
    assert "see" in why(s, "Pack Runner", "fire") and "next turn" not in why(s, "Pack Runner", "fire") and "next turn" in why(s, "Wolf Cub", "fire")
    s = sea({"The Ace": MID}, hand=("Quick Reload",))
    s.boats["The Ace"].fresh = True
    assert "launched this turn" in why(s, s.sides[0].hand[0].id), "its shell is grey, and it was told that all are loaded (28)"
    s = sea({"Wolf Cub": SURFACE}, {"Triton": DEEP, "Deep Lurker": MID})
    s.find(s.boats["Triton"])
    at = {a.targets[0]: a.disabled_reason for a in listed(s) if a.source == "Wolf Cub" and a.targets}
    assert "far" in at["Triton"] and "see" in at["Deep Lurker"]
    full = sea({name: SURFACE for name in ("Escort Frigate", "Light Carrier", "Fleet Carrier", "Hunter-Killer", "Wolf Cub", "Sea Scout")}, hand=("Drone Swarm",))
    twice = sea(hand=("Air Cover",))
    twice.sides[0].standing.append(Held("first", CARDS["Air Cover"]))
    assert all("it can" not in why(s, s.sides[0].hand[0].id) != "" for s in (full, twice, sea(hand=("Whisper Below",))))


def test_a_boat_that_must_wait_is_told_from_one_that_can_fire_until_the_turn_ends():
    """Three Drones stood there unfired, for they looked like the boat that must wait, and the match was lost by one hull (23)."""
    s = sea({"Hammerhead": SURFACE}, hand=("Escort Frigate", "Drone Swarm"))
    s.find(s.flagship(1))
    C.do(s, Move("launch", "Escort Frigate", depth=SURFACE)), C.do(s, Move("play", "Drone Swarm"))
    assert {b.card.name for b in s.of(0) if told(s)["cards"][b.id]["waits"]} == {"Escort Frigate"}
    assert all(told(s)["cards"][b.id]["waits"] != bool(fires(s, b.id)) for b in s.of(0))
    C.do(s, END)
    assert not any(told(s)["cards"][b.id]["waits"] for b in s.of(0)), "there it may guard"


def test_a_doctrine_wears_the_sandglass_until_it_counts():
    """Its small card says +1 for each shot, and in the turn it is laid that is not so yet (2026-12-29)."""
    s = sea({"Wolf Cub": MID}, hand=("Wolfpack Doctrine",))
    s.sides[0].standing.append(Held("first", CARDS["Wolfpack Doctrine"]))
    C.do(s, Move("play", "Wolfpack Doctrine"))
    waits = lambda: [told(s)["cards"][id_]["waits"] for id_ in told(s)["you"]["standing"]]
    assert waits() == [False, True]
    C.do(s, END)
    assert waits() == [False, False]


def test_a_cold_layer_says_where_it_lies():
    """Laid on Deep, its tile had no mark, and under the finger it still said "Choose a depth" (24)."""
    s, cold = sea(), CARDS["Cold Layer"]
    for side, depth in ((0, DEEP), (1, MID), (0, SURFACE)):
        s.sides[side].standing.append(Held(f"cold{len(s.cold)}", cold))
        cold.on["play"](s, side, depth)
    shown = told(s)
    lie = [shown["cards"][id_] for id_ in shown["you"]["standing"] + shown["foe"]["standing"]]
    assert [c["at"] for c in lie] == [DEEP, SURFACE, MID]
    assert lie[0]["text"].startswith("It lies at Deep. ") and lie[1]["text"].startswith("It lies at the Surface. ") and lie[2]["across"].startswith("It lies at Mid. ")


@pytest.mark.parametrize("given_up", [False, True])
def test_at_the_end_the_light_goes_to_the_bottom_and_every_shape_turns_over(given_up):
    """Three of four shapes stayed black, and the person wanted to know what had lain there for 3 Torpedoes (24)."""
    match = match_of("deep", "carrier")
    s = match.game.sea
    if s.active != 0:
        C.do(s, END)
    s.put(1, CARDS["Light Carrier"], CRUSH, "deep one")
    assert match.board()["cards"]["deep one"]["name"] == "Contact 1"
    if given_up:
        match.concede()
    else:
        s.boats["f1"].damage, s.boats["f1"].depth, s.boats["f1"].found = s.boats["f1"].card.hull - 1, s.boats["f0"].depth, True
        assert again(match).act("fire:f0:f1") is None
    last = match.steps[-1]
    lies = last.board["cards"]["deep one"]
    assert (last.kind, lies["name"], lies["seen"], last.board["light"]) == ("over", "Light Carrier", True, CRUSH)


def beats(s: C.Sea, move_id: str) -> list[dict]:
    """What side 0's screen is told of this move."""
    game = DepthsGame(s)
    before, action = game.copied(), next(a for a in listed(s) if a.id == move_id)
    assert PORT.apply(game, action).ok
    return GAME.beats(before, game, action, "p1")


def test_a_mine_that_goes_off_brings_her_card():
    """Five of 25 were gone at the end of a turn, and nothing said by what: she lies in no pile afterwards (2026-12-29)."""
    [mine] = [e for e in beats(sea({"Wolf Cub": MID}, {"Magnetic Mine": MID}), "end") if e["kind"] == "mine"]
    assert mine["printed"]["name"] == "Magnetic Mine" and mine["printed"]["across"].startswith("At the start of their turn")


def test_every_blow_is_told_with_the_boat_it_comes_out_of():
    """A dive done twice struck once for 3 and 3, and the barrels of two ships fell out of nowhere, as one (24)."""
    blows = lambda s, move: [e for e in beats(s, move) if e["kind"] in ("fire", "run", "strike", "hurt")]
    s = sea({"Black Demon": MID})
    s.sides[0].standing = [Held("d", CARDS["Twin Screws"])]
    said = [(e["sources"], e["targets"]) if e["kind"] == "strike" else e["n"] for e in blows(s, "dive:Black Demon")]
    assert said == [(["Black Demon"], ["f1"]), 3] * 2
    s = sea({"Hunter-Killer": SURFACE}, {"Triton": DEEP})
    other = s.put(0, CARDS["Hunter-Killer"], SURFACE, "the other")
    said = blows(s, "look:Triton")
    assert [e["kind"] for e in said] == ["strike", "hurt"] * 2 and [e["sources"] for e in said if e["kind"] == "strike"] == [["Hunter-Killer"], [other.id]]
    s = sea({"Triton": MID}, {"Bathyscaphe": DEEP, "Deep Lurker": DEEP}, hand=("Charge Pattern",))
    s.find(s.boats["Bathyscaphe"])
    for boat in s.of(1):
        boat.loaded = False
    assert [e["kind"] for e in blows(s.copy(), "play:Charge Pattern:3")] == ["strike", "hurt", "hurt"], "once for all it hits"
    said = blows(s, "fire:Triton:Bathyscaphe")
    assert [e["kind"] for e in said] == ["fire", "strike", "hurt", "run", "hurt"] and said[1]["sources"] == ["Triton"]


def test_a_look_that_sets_something_off_says_so():
    """Looking for 1 Sonar took all 3, and the boat sank by itself: nothing on the page said that it had been a Rubber Decoy (27)."""
    found = lambda name: next(e for e in beats(sea({}, {name: MID}), f"look:{name}") if e["kind"] == "found")
    assert found("Rubber Decoy").get("does") and not found("Triton").get("does")


def test_an_order_to_dive_is_told_as_one():
    """Dive Order took two and a half seconds: each boat waited for all that came of the one before it (23)."""
    s = sea({"Black Demon": MID, "Pressure Hull Veteran": PERISCOPE, "Wolf Cub": SURFACE}, hand=("Dive Order",))
    s.sides[0].standing = [Held("d", CARDS["Crush-Depth Doctrine"])]
    kinds = [e["kind"] for e in beats(s, "play:Dive Order")]
    first = kinds.index("moves")
    assert kinds.count("moves") == 4 and set(kinds[first:first + 4]) == {"moves"}


#: The other side is "the enemy" on these cards, which the check of all games knows as "they".
ENEMY = (("an enemy boat", "a boat of theirs"), ("every enemy boat", "every boat of theirs"), ("the enemy loses", "they lose"),
         ("costs the enemy", "costs them"), ("the enemy ", "their "), ("enemy aircraft", "their aircraft"))
#: Where "they" and "them" are the boats, on both sides of the water.
BOATS = {"Twin Screws": "when they dive, they", "Flagship Umbra": "while they are dark", "Cold Layer": "looking at them"}


def test_a_card_speaks_to_the_one_who_reads_it():
    """Their Black Sea Doctrine told whoever pointed at it "1 damage to the enemy Flagship for each of your dark boats", and it was his
    Flagship and their boats (23)."""
    theirs, wrong = lambda name: CARDS[name].across or across(CARDS[name].text), []
    for name, card in CARDS.items():
        printed, turned = card.text.lower(), theirs(name).lower()
        for enemy, they in ENEMY:
            printed = printed.replace(enemy, they)
        printed, turned = (said.replace(BOATS.get(name, "\0"), "boats") for said in (printed, turned))
        wrong += faults(printed, turned)
    assert wrong == [] and not [name for name, says in KEYWORDS.values() if {"you", "your", "they", "them", "their", "enemy"} & set(says.lower().split())]
    s = C.new_sea((FLEETS["silent"], FLEETS["deep"]), 1)
    s.put(0, CARDS["Phantom"], DEEP, "Phantom"), s.put(1, CARDS["Triton"], SURFACE, "Triton"), s.put(1, CARDS["Diesel Whisper"], MID, "Diesel Whisper")
    s.sides[1].standing = [Held("b", CARDS["Black Sea Doctrine"])]
    mine, other = ({c["name"]: c.get("across", c["text"]) for c in told(s, seat)["cards"].values() if "text" in c} for seat in ("p1", "p2"))
    assert mine["Phantom"] == CARDS["Phantom"].text and mine["Triton"] == theirs("Triton") != other["Triton"] == CARDS["Triton"].text
    assert mine["Black Sea Doctrine"] == "At the end of their turn, 1 damage to your Flagship for each of their dark boats."
    assert "Diesel Whisper" not in mine and "Phantom" not in other, "what cannot be seen is not told either"
