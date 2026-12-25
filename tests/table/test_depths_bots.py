"""Depths: the opponent plays what it can see, and a visiting AI is told what is so and no more. The positions come from matches."""
from __future__ import annotations

import random
import time
from types import SimpleNamespace

import pytest

from src.ai.depths.bot import LEVELS, Bot
from src.ai.depths.port import PORT, DepthsGame, move_id
from src.ai.depths.think import Thinker, answered, quick_move, redeal, shapes_of, weighed
from src.ai.depths.win import EACH, OFTEN, Win, doomed, most
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.table import thinking
from src.table.games.depths import GAME, changes
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table.thinking import best, think
from tests.table.depths_sea import END, again, all_seen, laid, listed, match_of, sea


def turn_of(level: str, s: C.Sea, seed: int = 1) -> tuple[C.Sea, C.Sea]:
    """The position in which the bot's turn ends, and the one before its last move. Its shots are answered as well as can be seen to."""
    bot, turn, before = Bot("p1", level, random.Random(seed)), s.turn, s
    while s.winner is None and s.turn == turn:
        before, s = s, s.copy()
        chosen = bot.decide(DepthsGame(s), PORT.decision(DepthsGame(s)), PORT)
        C.do(s, next(m for m in C.moves(s) if move_id(m) == chosen.id))
        s = answered(s)
    return s, before


def guest_at(match: Match) -> Seat:
    return Seat(match, Guest("BCDF-2345"))


def picked(s: C.Sea, *ids: str) -> list:
    return [next(a for a in listed(s) if a.id == i) for i in ids]


def test_a_win_that_is_there_is_taken():
    """Hard did not look at a Flagship with 2 hull, go down to it and fire twice; Regular's Wolfpack held a volley and lost (22). Among a
    guest's lines a sure win stood with some of a hundred: it is told first, and alone."""
    hard = laid(("wolfpack", "silent"), 13, MID, ((3, 3), (0, 0)), (("Wolf Admiral", "Long Hunter"), ("Phantom", "Magnetic Mine")), (("Wolfpack Doctrine",), ("Cold Layer",)),
                (0, "f0", MID, 15, "seen"), (0, "Wolf Cub", MID, 1, "dark"), (1, "f1", DEEP, 2, "dark"), (1, "Night Hunter", MID, 3, "dark spent"),
                (1, "Jammer Boat", DEEP, 4, "dark spent"), (1, "Phantom", DEEP, 4, "shape spent"), (1, "Listening Post", DEEP, 3, "shape"))
    hard.cold = ((MID, 1),)
    hard.relight()
    regular = laid(("wolfpack", "deep"), 5, SURFACE, ((3, 5), (0, 1)), (("Quick Reload", "Saturation Strike", "The Ace", "Long Hunter", "Wolf Admiral"), ("Charge Pattern", "Emergency Blow", "Dive Order")),
                   ((), ("Crush-Depth Doctrine", "Twin Screws")), (0, "f0", PERISCOPE, 19, "seen"), (0, "Old Campaigner", PERISCOPE, 1, "seen"),
                   (1, "f1", MID, 20, "seen spent"), (1, "Deep Lurker", MID, 3, "shape"))
    for level, s in (("hard", hard), ("regular", regular)):
        assert all(turn_of(level, s, seed)[0].winner == 0 for seed in range(2)), level

    match = match_of("silent", "wolfpack")
    s = match.game.sea
    s.sides[0].hand.append(Held("a90", CARDS["Heavy Torpedo"]))
    s.sides[0].torpedoes = s.sides[0].sonar = 9
    s.boats["f1"].damage, s.boats["f1"].depth = s.boats["f1"].card.hull - 5, s.boats["f0"].depth
    for name, id_ in (("Hammerhead", "b90"), ("Long Hunter", "b91")):
        s.put(1, CARDS[name], s.boats["f0"].depth, id_)
    s.boats["f1"].found = s.boats["f1"].known = True
    chair = guest_at(again(match))
    first, *others = best(GAME, match.game, chair.seat, chair.deck, 1.0, 1)
    assert first.sure and not others and first.line[0].id == "play:a90:f1"
    assert "1. WINS THIS TURN whatever they hold or answer: Play Heavy Torpedo" in think(chair, 1.0)


def test_a_win_is_sure_only_if_no_dark_shape_can_stop_it():
    """What is not seen may take the shot; and for all that is known a mine may be a Rubber Decoy (22)."""
    for shape in ("Stalker", "Magnetic Mine"):
        s = laid(("wolfpack", "silent"), 7, SURFACE, ((0, 0), (0, 0)), ((), ()), ((), ()),
                 (0, "Hammerhead", MID, 5, "seen"), (1, "f1", DEEP, 3, "seen spent"), (1, shape, DEEP, 3, "shape"))
        s.boats["f0"].loaded = False
        assert not Win(s).found(s, 500, lambda: False)


def before_the_dark(damage=(0,) * 6) -> C.Sea:
    """Eleven boats that side 0 does not know, six of one price at one depth, and its own boats above and below them: whatever comes
    to that depth may meet a Listening Post there, so all six matter to it."""
    dark = ("Stalker", "Snorkel Boat", "Diesel Whisper")
    s = laid(("deep", "silent"), 15, SURFACE, ((10, 10), (10, 10)), (("Charge Pattern", "Dive Order", "Dive Order", "Shadow Vector", "Triton", "Deep Lurker", "Pressure Probe"), ()), ((), ()),
             (0, "f0", MID, 20, "seen"), (0, "Triton", MID, 8, "dark"), (0, "Triton", MID, 5, "dark"), (0, "Black Demon", MID, 6, "dark"),
             (0, "Pressure Hull Veteran", MID, 3, "dark"), (0, "Deep Lurker", MID, 2, "dark"), (0, "Shadow Vector", CRUSH, 4, "dark"),
             (0, "Pressure Hull Veteran", CRUSH, 5, "dark"), (0, "Bathyscaphe", CRUSH, 5, "dark"), (0, "Black Demon", CRUSH, 4, "dark"),
             (1, "f1", PERISCOPE, 22, "dark"), *((1, dark[i % 3], DEEP, 3 - n, "shape") for i, n in enumerate(damage)),
             (1, "Stalker", MID, 3, "shape"), (1, "Diesel Whisper", MID, 3, "shape"), (1, "Phantom", MID, 4, "shape"),
             (1, "Night Hunter", MID, 3, "shape"), (1, "Rubber Decoy", MID, 1, "shape"))
    for boat in s.of(1)[1:]:  # what lies in the water is not in the library too
        s.sides[1].library.remove(next(h for h in s.sides[1].library if h.card is boat.card))
    return s


def test_the_search_for_a_win_stops_however_many_boats_lie_in_the_dark():
    """One move before six dark boats led to 350 positions, and a search of Regular's to 226734 of them in nine seconds instead of one: it
    counted none of them and looked at the clock too seldom (23)."""
    many = before_the_dark((0, 1, 2, 2, 0, 1))

    def laid_out(late, room: int) -> int:
        win = Win(many)
        assert not win.found(many, room, late)
        return room * EACH - win.room
    assert laid_out(lambda: False, 20) < 21 * EACH
    clock = iter([False] * 3 + [True] * 9)
    assert laid_out(lambda: next(clock), 80) < 4 * OFTEN
    s = before_the_dark()
    s.boats["f1"].damage = s.boats["f1"].card.hull - CARDS["Black Demon"].n
    assert Win(s).found(s, 80, lambda: False) and not Win(s).found(s, 80, lambda: True)


@pytest.mark.parametrize("deck", list(FLEETS))
def test_no_turn_does_more_than_the_bot_thinks_possible(deck):
    """A bound that is too low hides wins. A card that hurts the Flagship in a new way must be counted in ``win.most`` (22)."""
    rng = random.Random(deck)
    for _ in range(60):
        s = C.new_sea((FLEETS[deck], FLEETS[rng.choice(list(FLEETS))]), rng.getrandbits(30))
        while s.winner is None and s.turn < 24:
            turn, left, bound, drawn = s.turn, s.boats["f1"].left, None, set()
            if s.active == 0:
                s.sides[0].torpedoes, s.sides[0].sonar = rng.randrange(11), rng.randrange(11)
                drawn, bound = {h.id for h in s.sides[0].library}, most(s)
            while s.winner is None and s.turn == turn:
                if s.shot is not None:
                    C.do(s, rng.choice([m for m in C.moves(s) if m.source != "f1"]))
                    continue
                able = [m for m in C.moves(s) if m.source not in drawn]
                C.do(s, rng.choice([m for m in able if m.kind == "fire"] or able) if rng.random() < 0.5 else rng.choice(able))
            assert bound is None or left - s.boats["f1"].left <= bound


def test_hard_does_not_leave_its_flagship_to_what_it_can_see():
    """Umbra fires from the dark for 2 and Black Sea Doctrine does the rest, unless one dark boat fewer is left. Hard ended its turn at once (22)."""
    s = laid(("carrier", "silent"), 17, PERISCOPE, ((7, 2), (0, 6)), (("Light Carrier", "Hunter-Killer"), ("Phantom", "Magnetic Mine")), (("Air Cover",), ("Black Sea Doctrine", "Cold Layer")),
             (0, "f0", PERISCOPE, 3, "seen"), (0, "Escort Frigate", SURFACE, 1, "seen"), (0, "Fleet Carrier", SURFACE, 7, "dark"), *[(0, "Drone", SURFACE, 1, "seen")] * 3,
             (0, "Fleet Admiral", SURFACE, 7, "dark"), (1, "f1", MID, 22, "dark spent"), (1, "Diesel Whisper", DEEP, 3, "shape"))
    s.cold = ((MID, 1),)
    assert doomed(s, 5000), "to end the turn at once is to lose"
    assert not any(doomed(turn_of("hard", s, seed)[1], 5000) for seed in range(2))


@pytest.mark.parametrize("first, hull, gone", [("Hunter-Killer", 8, ""), ("Escort Frigate", 4, "Hunter-Killer")])
def test_hard_guards_its_flagship_when_the_rest_of_the_turn_may_sink_it(first, hull, gone):
    """At 8 hull it let a 4 and then a 1 through, with two dark boats beside it that could have taken them. A Drone nobody can guard against and
    the other Flagship did the rest in the same turn (24)."""
    s = laid(("carrier", "silent"), 7, MID, ((4, 1), (1, 2)), (("Hunter-Killer", "Escort Frigate", "Air Cover", "Fleet Carrier", "Crash Boat"), ("Night Hunter", "Nightfall", "Stalker")),
             ((), ("Cold Layer", "Black Sea Doctrine")), (0, "f0", MID, 8, "seen"), (0, "Hunter-Killer", SURFACE, 5, "seen spent" if gone else "seen"), (0, "Light Carrier", SURFACE, 5, "seen"),
             (0, "Escort Frigate", SURFACE, 5, "seen"), (0, "Drone", SURFACE, 1, "seen"), (1, "f1", DEEP, hull, "seen"), *[(1, "Diesel Whisper", MID, 3, "shape")] * 2)
    s.cold = ((MID, 1),)
    s.relight()
    s.sides[0].shots = 1 if gone else 0
    C.do(s, next(m for m in C.moves(s) if m.kind == "fire" and m.source.startswith(first) and m.targets == ("f1",)))
    assert all(Thinker(1, LEVELS["hard"].effort, random.Random(seed)).answer(s).kind == "guard" for seed in range(2))


def test_hard_keeps_its_only_guard_for_the_shot_that_would_sink_its_flagship():
    """The 1 comes first, and the one boat that can guard is not thrown at it (24)."""
    s = laid(("carrier", "silent"), 7, SURFACE, ((0, 0), (0, 0)), ((), ()), ((), ()), (0, "f0", MID, 20, "seen spent"), (0, "Hunter-Killer", SURFACE, 5, "seen"),
             (0, "Escort Frigate", SURFACE, 5, "seen"), (1, "f1", PERISCOPE, 4, "seen spent"), (1, "Pressure Hull Veteran", PERISCOPE, 5, "seen"))
    C.do(s, next(m for m in C.moves(s) if m.kind == "fire" and m.source.startswith("Escort") and m.targets == ("f1",)))
    assert len(C.moves(s)) == 2
    assert all(Thinker(1, LEVELS["hard"].effort, random.Random(seed)).answer(s).kind == "let" for seed in range(3))


def test_hard_does_not_bring_its_flagship_up_for_next_to_nothing():
    """It went up to Periscope and fired for 1 in eleven of fifteen first turns, or up to the Surface to sink one of three Drones, and lay there
    in sight through the whole of my turn; it rose before it lit that depth itself with Dawn Sortie; and it rose with its torpedo spent (24)."""
    first = C.new_sea((FLEETS["deep"], FLEETS["carrier"]), 351933863)
    later = laid(("deep", "carrier"), 6, SURFACE, ((2, 1), (0, 3)), (("Charge Pattern", "Implosion"), ("Crash Boat", "Hunter-Killer", "Air Cover", "Fleet Admiral")), ((), ()),
                 (0, "f0", PERISCOPE, 20, "dark"), (0, "Salvage Diver", MID, 1, "dark"), (0, "Bathyscaphe", PERISCOPE, 2, "dark"),
                 (0, "Black Demon", MID, 1, "dark spent"), (1, "f1", DEEP, 14, "dark"), *[(1, "Drone", SURFACE, 1, "seen spent")] * 3)
    dawn = C.new_sea((FLEETS["carrier"], FLEETS["deep"]), 3)
    dawn.sides[0].hand = [Held(name, CARDS[name]) for name in ("Periscope Sweep", "Dawn Sortie", "Drone Swarm", "Hunter-Killer", "Escort Frigate")]
    for s in (first, later, dawn):
        after = turn_of("hard", s)[0]
        assert after.boats["f0"].depth >= s.boats["f0"].depth or not after.seen(after.boats["f0"])
    for loaded in (True, False):
        dawn.boats["f0"].loaded = loaded
        assert (("rise", "f0") in {(m.kind, m.source) for m in weighed(dawn)}) is loaded


@pytest.mark.parametrize("decks", [("wolfpack", "deep"), ("carrier", "silent")])
def test_hard_does_not_give_its_turn_away_when_its_time_is_up(decks):
    """On a busy machine the clock may run out before the first move is weighed: it then plays on as the quick player would (22)."""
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


@pytest.mark.parametrize("hits, longest", [(1, 1.0), (2, 4.0)])
def test_a_shot_for_one_is_answered_at_once(hits, longest):
    """The person waited 1.5 s for the answer to each of three Drones, which did 1 damage each (24). The clock here goes on by 0.1 s each time
    it is looked at."""
    s = sea({"Pressure Probe": MID, "Wolf Cub": PERISCOPE})
    drone = s.put(1, CARDS["Drone"], MID, "drone")
    drone.found, drone.fresh, drone.extra, s.boats["f0"].found = True, False, hits - 1, True
    C.do(s, END)
    C.do(s, next(m for m in C.moves(s) if (m.kind, m.source, m.targets) == ("fire", "drone", ("f0",))))
    game, bot, gone = DepthsGame(s), Bot("p1", "hard", random.Random(1)), []
    bot.clock = lambda: gone.append(0.1) or sum(gone)
    bot.decide(game, PORT.decision(game), PORT)
    assert hits - 1 < sum(gone) <= longest


def test_a_dark_shape_is_never_dealt_as_what_it_cannot_be():
    """Bots and a guest's lines reckoned with a boat that had shown it was another: by its price, its damage, its shot, its way (22)."""
    s = sea({}, {"Bathyscaphe": DEEP, "Pressure Probe": DEEP, "Deep Lurker": MID, "Salvage Diver": MID})
    s.boats["Deep Lurker"].damage = 1
    for boat in s.boats.values():
        boat.known = boat.is_flag
    s.sides[1].library, s.sides[1].hand = [], []
    for seed in range(20):
        world = s.copy()
        redeal(world, 0, random.Random(seed))
        assert [world.boats[i].card.name for i in ("Bathyscaphe", "Pressure Probe")] == ["Bathyscaphe", "Pressure Probe"]
        assert {world.boats[i].card.name for i in ("Deep Lurker", "Salvage Diver")} == {"Deep Lurker", "Salvage Diver"}
    s = sea({}, {"Stalker": MID, "Magnetic Mine": MID})
    s.boats["f1"].card, s.sides[1].hand = FLEETS["silent"].flagship, []
    s.sides[1].library = [Held(f"b{n}", card) for n, card in enumerate(FLEETS["silent"].cards)]
    s.boats["Stalker"].loaded = False  # it fired and stayed dark
    may_be = lambda id: {w.sea.boats[id].card.name for w in GAME.worlds(DepthsGame(s), "p1")}
    assert may_be("Stalker") == {"Stalker"} and may_be("Magnetic Mine") == {"Magnetic Mine", "Rubber Decoy"}
    s.boats["Magnetic Mine"].moved = True
    assert may_be("Magnetic Mine") == {"Rubber Decoy"}


def reads(match: Match, game: DepthsGame) -> list:
    """Everything a guest can be told where the match stands, if ``game`` were the true one."""
    chair = guest_at(again(match, game))
    lines = GAME.lines(game, chair.seat, chair.deck, 60.0, 5)
    return [chair.report(whole=True), chair.hidden(), [[a.id for a in line] + GAME.line(line) for line in lines],
            [GAME.try_line(game, chair.seat, line, 3) for line in lines[:3]], [chair.attempt([m.id]) for m in match.legal(chair.seat) if not m.disabled_reason]]


@pytest.mark.parametrize("decks, seat", [(("wolfpack", "silent"), 0), (("deep", "carrier"), 1)])
def test_a_guest_reads_the_same_whatever_is_hidden(decks, seat):
    """Its position, its moves, what the shapes may be, the lines weighed for it and what a move would do: all as if the hidden cards were others (22)."""
    rng, looked = random.Random(seat), False
    match = match_of(*decks, seed=seat, guest=seat)
    while match.ended is None and match.game.sea.turn < 12 and not looked:
        if match.mover != match.guest:
            match.foe_step() or match.act(next(m.id for m in match.legal(match.you) if m.kind == "end"))
            continue
        if match.game.sea.turn > 4 and shapes_of(match.game.sea, 1 - seat):
            looked, said, other = True, reads(match, match.game), match.game.copied()
            redeal(other.sea, seat, random.Random(1))
            assert reads(match, other) == said
            break
        able = [m for m in match.legal(match.guest) if not m.disabled_reason]
        assert match.act(rng.choice([m for m in able if m.kind != "end"] if len(able) > 1 and rng.random() < 0.7 else able).id, match.guest) is None
    assert looked


def test_a_guest_is_told_what_a_shape_may_be():
    """Three deals agreed that a shape for 2 Torpedoes is a 2/3 boat, and an AI read that as a fact; the odds were read off one deal, which left
    its guess at the shape out of the list: "x3" became "x1" (22)."""
    match = match_of("wolfpack", "silent", seed=10000)
    s = match.game.sea
    s.put(1, CARDS["Snorkel Boat"], MID, "b90")
    s.sides[0].sonar = 9
    said = guest_at(again(match)).attempt(["look:b90", "fire:f0:b90"])
    assert "their ?: it is ?/" in said and "Snorkel" not in said and "; fire:f0:b90" in said, said
    s = sea()
    s.boats["f1"].card = FLEETS["silent"].flagship
    s.sides[1].library = [Held(f"b{n}", card) for n, card in enumerate(FLEETS["silent"].cards)]
    s.sides[1].hand = [s.sides[1].library.pop() for _ in range(5)]
    for id_, name in (("b90", "Phantom"), ("b91", "Stalker")):
        s.put(1, CARDS[name], MID, id_)
    said = GAME.hidden(DepthsGame(s), "p1", "p2")
    assert "[b90] Contact 1 can only be Phantom" in said
    assert all(name in said.splitlines()[1] for name in ("[b91] Contact 2 may be", "Stalker", "Snorkel Boat", "Diesel Whisper")) and "Jammer Boat" not in said.splitlines()[1]


def test_a_line_goes_on_after_they_let_a_shot_hit_and_stops_when_somebody_guards():
    """An AI's turn of three shots broke off at the first one, for the other side is asked in between (22)."""
    for guards in (False, True):
        match = match_of("wolfpack", "silent")
        s = match.game.sea
        s.put(0, CARDS["Hammerhead"], MID, "a90").fresh = False
        s.put(1, CARDS["Stalker"], MID, "b90")
        all_seen(s)
        match.bots[match.seats[1]].decide = lambda game, d, port: next(a for a in port.legal(game, d) if a.kind == ("guard" if guards else "let"))
        chair = guest_at(again(match))
        played, stopped = chair.make(["fire:f0:f1", "fire:a90:f1", "dive:f0"])
        assert len(played) == 1 and stopped is None and chair.answered() == ([], None) and chair.rest == ["fire:a90:f1", "dive:f0"]
        match.foe_step()
        played, stopped = chair.answered()
        assert (not played and "look again" in stopped) if guards else (len(played) == 1 and stopped is None and chair.rest == ["dive:f0"])


def test_a_line_is_judged_after_their_answer(monkeypatch):
    """A turn of shots was weighed as its first one (22); a line that stopped at a look was judged before the enemy's blow, the others after it;
    and the quick player that plays lines on fires the Wolf Admiral and does not see that Quick Reload fires it again."""
    monkeypatch.setattr(thinking, "time", SimpleNamespace(monotonic=time.process_time))  # its second, however crowded the machine
    s = sea({}, {"Hammerhead": MID, "Stalker": DEEP, "Triton": MID}, torpedoes=0, sonar=1)
    s.boats["f0"].damage = s.boats["f0"].card.hull - 1
    for i in ("f0", "f1", "Hammerhead", "Triton"):
        s.boats[i].found = s.boats[i].known = True
    assert [GAME.try_line(DepthsGame(s), "p1", picked(s, id_), 1) for id_ in ("look:Stalker", "end")] == [0, 0]
    s = sea({}, {"Wolf Admiral": DEEP}, torpedoes=0, sonar=0)
    s.sides[0].hand, s.sides[1].hand, s.sides[1].library = [], [Held("b90", CARDS["Quick Reload"])], []
    s.sides[1].torpedoes, s.boats["f0"].damage = 5, s.boats["f0"].card.hull - 10
    all_seen(s)
    game, end = DepthsGame(s), tuple(picked(s, "end"))
    assert GAME.try_line(game, "p1", end, 1) > 0
    assert next(w for w in best(GAME, game, "p1", "silent", 1.0, 1, own=[end]) if w.line == end).mean == 0
    ends = []
    monkeypatch.setattr("src.table.games.depths.carry_on", lambda sea, me, turns: ends.append(sea) or 0.5)
    s = sea({"Hammerhead": MID, "Long Hunter": MID}, {"Bathyscaphe": MID})
    all_seen(s)
    GAME.try_line(DepthsGame(s), "p1", picked(s, "fire:Hammerhead:f1", "fire:Long Hunter:f1", "end"), 1)
    assert ends[0].active == 1 and not ends[0].boats["Hammerhead"].loaded and not ends[0].boats["Long Hunter"].loaded


def test_news_the_deals_do_not_agree_on_says_that_it_may_be():
    """A guest's `try_moves` broke on it, and "gone" was said of a boat that only might be (22)."""
    side = {"hull": 9, "torpedoes": 1, "sonar": 1, "hand_size": 3}
    cards = {i: {"name": name, "depth": 1} for i, name in (("a", "Wolf Cub"), ("b", "Pack Runner"), ("c", "Sea Snake"))}
    before, unsure = {"you": {**side, "boats": ["a", "b"], "hand": []}, "foe": {**side, "boats": ["c"]}, "cards": cards}, {"unsure": True}
    after = {"you": {**side, "boats": [unsure, "b"], "hand": [unsure]}, "foe": {**side, "boats": unsure}, "cards": cards}
    assert [line.split("] ")[1] for line in changes(before, after)] == ["your Wolf Cub: may be gone", "their Sea Snake: may be gone"]
    after = {"you": {**side, "boats": ["b"], "hand": []}, "foe": {**side, "boats": ["c"]}, "cards": cards}
    assert [line.split("] ")[1] for line in changes(before, after)] == ["your Wolf Cub: gone"]
