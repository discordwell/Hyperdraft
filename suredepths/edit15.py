p='tests/table/test_depths.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''def _seen_of(s: C.Sea, move_id: str)''','''def _stands(decks, turn, light, purses, hand, standing, boats) -> C.Sea:
    """A position out of a match, side 0 to move. A boat: side, card or Flagship, depth, hull left, and of "seen", "dark", "shape" (the
    other side does not know it) and "spent" what holds."""
    s = C.new_sea(tuple(FLEETS[d] for d in decks), 1)
    s.turn, s.shift = turn, light - (s.round_of(turn) if hasattr(s, "round_of") else (turn + 1) // 2 - 1) // C.LIGHT_EVERY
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


def _hards_turn(s: C.Sea, seed: int) -> tuple[C.Sea, C.Sea]:
    """The position in which Hard's turn ends, and the one before its last move. Its shots are answered as well as can be seen to."""
    bot, turn, before = Bot("p1", "hard", random.Random(seed)), s.turn, s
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
        assert _hards_turn(s, seed)[0].winner == 0


def test_hard_does_not_leave_its_flagship_to_what_it_can_see():
    """Out of a match: four boats in sight would sink its last 4 hull, and it went on firing where that could be stopped."""
    s = _stands(("deep", "carrier"), 13, DEEP, ((3, 2), (0, 5)), (("Charge Pattern", "Implosion", "Triton", "Black Demon"), ()),
                (("Twin Screws",), ()), (
        (0, "f0", MID, 4, "seen"), (0, "Pressure Hull Veteran", PERISCOPE, 5, "seen"), (0, "Pressure Probe", DEEP, 2, "seen"),
        (1, "f1", MID, 16, "seen spent"), (1, "Hunter-Killer", SURFACE, 2, "seen spent"), (1, "Patrol Bomber", SURFACE, 1, "seen"),
        (1, "Fleet Carrier", SURFACE, 7, "seen"), (1, "Light Carrier", SURFACE, 5, "seen")))
    assert doomed(s, 5000), "to end the turn at once is to lose"
    for seed in range(4):
        assert not doomed(_hards_turn(s, seed)[1], 5000)


def test_a_win_is_sure_only_if_no_dark_shape_can_stop_it():
    def found(shape: str) -> bool:
        s = _stands(("wolfpack", "silent"), 7, SURFACE, ((0, 0), (0, 0)), ((), ()), ((), ()), (
            (0, "Hammerhead", MID, 5, "seen"), (1, "f1", DEEP, 3, "seen spent"), (1, shape, DEEP, 3, "shape")))
        s.boats["f0"].loaded = False
        return Win(s).found(s, 500, lambda: False)
    assert not found("Stalker"), "it may take the shot"
    assert not found("Diesel Whisper"), "whichever of the two it is"
    assert found("Magnetic Mine"), "what costs 1 Torpedo there is a mine or a decoy" if False else "nobody steps in"


@pytest.mark.parametrize("deck", list(FLEETS))
def test_no_turn_does_more_than_the_bot_thinks_possible(deck):
    """A bound that is too low hides wins. A card that hurts the Flagship in a new way must be counted in ``win.most``."""
    rng = random.Random(deck)
    for _ in range(25):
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


def _seen_of(s: C.Sea, move_id: str)''')
r('''from src.ai.depths.port import PORT, DepthsGame, heard
from src.ai.depths.think import Effort, Thinker, redeal
''','''from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT, DepthsGame, heard, move_id
from src.ai.depths.think import Effort, Thinker, answered, redeal
from src.ai.depths.win import Win, doomed, most
''')
# tidy what was written in haste
r('''    s.turn, s.shift = turn, light - (s.round_of(turn) if hasattr(s, "round_of") else (turn + 1) // 2 - 1) // C.LIGHT_EVERY
''','''    s.turn = turn
    s.shift = light - (s.round - 1) // C.LIGHT_EVERY
''')
r('''    assert not found("Stalker"), "it may take the shot"
    assert not found("Diesel Whisper"), "whichever of the two it is"
    assert found("Magnetic Mine"), "what costs 1 Torpedo there is a mine or a decoy" if False else "nobody steps in"
''','''    assert not found("Stalker"), "it may take the shot"
    assert not found("Magnetic Mine"), "for all that is known it may be a Rubber Decoy"
''')
open(p,'w').write(s)
