"""What the wiki of Depths says of single boats and orders (`src/wiki/about/depths.py`), each played on the core."""
from __future__ import annotations

from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.wiki import about
from src.wiki.about import depths
from tests.table.test_depths import fires, sea
from tests.wiki.about.played import plays, unplayed

END = Move("end")
FINDS = {"look": Move("look", targets=("Triton",)), "sweep": Move("play", "Periscope Sweep", ("Triton",)), "scout": Move("launch", "Sea Scout", ("Triton",), MID)}


def add(s: C.Sea, side: int, name: str, depth: int, id: str | None = None, fresh: bool = False) -> C.Boat:
    boat = s.put(side, CARDS[name], depth, id or name)
    boat.fresh = fresh
    return boat


def ready(mine={}, theirs={}, hand=(), seen=(), quiet=True, **more) -> C.Sea:
    """The sea of a turn of side 0, where these boats of theirs are seen, and nobody of theirs has a torpedo unless not `quiet`."""
    s = sea(mine, theirs, hand, **more)
    for id in seen:
        s.boats[id].found = s.boats[id].known = True
    for b in s.of(1):
        b.loaded = not quiet
    return s


def play(s: C.Sea, move: Move) -> C.Sea:
    assert move in C.moves(s), f"{move} is no move now"
    C.do(s, move)
    return s


def order(s: C.Sea, name: str, *targets) -> C.Sea:
    return play(s, Move("play", name, targets))


def fire(s: C.Sea, source: str, target: str, dark: bool = False) -> C.Sea:
    return play(s, Move("fire", source, (target,), dark=dark))


def played(s: C.Sea, name: str) -> bool:
    return any(m.source == name for m in C.moves(s))


def guards(s: C.Sea) -> set[str]:
    return {m.source for m in C.moves(s) if m.kind == "guard"}


def hull(s: C.Sea, id: str = "f1") -> int:
    return s.boats[id].left if id in s.boats else 0


def light_at(s: C.Sea, depth: int) -> C.Sea:
    s.shift = depth
    s.relight()
    return s


@plays("depths", *(f"How do I sink {name}?" for name in depths.beaten()))
def test_what_sinks_each_boat():
    said = {a.card: a.answer for a in about.read("depths") if a.ask.startswith("How do I sink ")}
    for name in depths.beaten():
        card, by = CARDS[name], depths.sinks(name)
        at = min(PERISCOPE, card.floor)
        named = said[name].split(" sinks it from")[0]
        assert ("no boat sinks it" in said[name]) == (not by) and all(n in named for n in by), name
        for shooter in by:
            depth = min(at, CARDS[shooter].floor)
            s = ready({shooter: depth}, {name: depth}, seen=[name])
            fire(s, shooter, name)
            assert hull(s, name) == 0, (shooter, name)
        for shooter in () if by else {b.name for f in FLEETS.values() for b, _ in f.list if b.kind == C.BOAT and b.name != name}:
            s = ready({shooter: SURFACE}, {name: SURFACE}, seen=[name])
            if Move("fire", shooter, (name,)) in C.moves(s):
                assert s.reach(s.boats[shooter], SURFACE) < card.hull, (shooter, name)
                s.boats[shooter].extra = card.hull - CARDS[shooter].power
                fire(s, shooter, name)
                assert name not in s.boats, "one that has grown for good is enough"
        other = "Triton" if name != "Triton" else "Black Demon"
        for mine, its in ((m, i) for m in range(CARDS[other].top, CARDS[other].floor + 1) for i in range(card.top, card.floor + 1)):
            s = ready({other: mine}, {name: its}, seen=[name], quiet=False)
            s.boats["f1"].loaded = False
            fire(s, other, name)
            back, far = Move("guard", name, (other,)), 0 if "homing" in card.keys else abs(mine - its)
            power = card.power + (C.RAID if "raider" in card.keys and its == SURFACE else 0) + (its if "pressure" in card.keys else 0)
            assert "If it is loaded, it fires back" not in said[name] or ("from any depth" if "homing" in card.keys else "1 less for each depth between you") in said[name]
            if back in C.moves(s):
                play(s, back)
                assert CARDS[other].hull - hull(s, other) == power - far and ("pressure" in card.keys or f" {power}" in said[name]), (name, mine, its)
            else:
                assert "If it is loaded, it fires back" not in said[name] or power <= far, (name, mine, its)
        back = Move("guard", name, (other,))
        s = ready({other: at}, {name: at}, seen=[name])
        assert back not in C.moves(fire(s, other, name)), name
        assert ("cannot leave the Surface" in said[name]) == (card.top == card.floor == SURFACE), name


@plays("depths", "What can my Flagship do?", "Why did I lose Sonar?")
def test_the_flagship_is_a_boat_and_what_takes_sonar():
    s = ready({}, {"Triton": MID}, seen=["Triton"])
    kinds = {m.kind for m in C.moves(s) if m.source == "f0"}
    assert {"fire", "dive"} <= kinds
    fire(s, "f0", "Triton")
    assert s.boats["f0"].known and hull(s, "Triton") == CARDS["Triton"].hull - 2 and {m.source for m in C.moves(s) if m.kind == "rise"} == {"f0"}
    s = ready({"Triton": MID}, {"Wolf Cub": MID}, seen=["Wolf Cub"])
    s.boats["f1"].loaded = True
    s.boats["f1"].depth = MID
    fire(s, "Triton", "Wolf Cub")
    assert "f1" in guards(s)
    s = ready(theirs={"Rubber Decoy": MID}, sonar=10)
    play(s, Move("look", targets=("Rubber Decoy",)))
    assert "Rubber Decoy" not in s.boats and s.sides[0].sonar == 10 - MID - 2
    s = ready({"Patrol Bomber": SURFACE}, {"Triton": MID}, seen=["Triton"])
    s.sides[1].sonar = 5
    fire(s, "Patrol Bomber", "Triton")
    assert s.sides[1].sonar == 4


@plays("depths", "How do I stop their Drones?")
def test_drones_fall_to_any_shot_and_do_not_answer():
    assert {n for n in depths._boats(lambda c: True) if "Drone" in (CARDS[n].text or "") and "aunch" in CARDS[n].text} == {"Light Carrier", "Fleet Carrier"}
    for flag, back in ((None, 0), ("Flagship Aurora", 1)):
        s = ready({"Pressure Probe": SURFACE}, {"Drone": SURFACE}, seen=["Drone"], quiet=False)
        s.boats["f1"].loaded = False
        if flag:
            s.boats["f1"].card = CARDS[flag]
            s._gather_auras()
        had = s.sides[1].torpedoes
        fire(s, "Pressure Probe", "Drone")
        assert "Drone" not in s.boats and hull(s, "Pressure Probe") == CARDS["Pressure Probe"].hull and not guards(s)
        assert s.sides[1].torpedoes == had + back


@plays("depths", "When does Hunter-Killer do its 2 damage?", "Does Star Shell count as finding a boat?", "What does Echo Repeater do to a boat I find?", "Is Periscope Sweep better than a look?",
       "Can Sea Scout find the Flagship?")
def test_finding_is_not_seeing():
    for how, move in FINDS.items():
        s = ready({"Hunter-Killer": SURFACE, "Echo Repeater": MID}, {"Triton": CRUSH}, ("Periscope Sweep", "Sea Scout"), quiet=False)
        s.boats["Hunter-Killer"].loaded = False
        held, sonar = len(s.sides[0].hand), s.sides[0].sonar
        play(s, move)
        assert hull(s, "Triton") == CARDS["Triton"].hull - 2 and not s.boats["Triton"].loaded and s.shot is None, how
        assert s.sides[0].sonar == sonar - {"look": CRUSH, "sweep": 1, "scout": 0}[how]
        assert len(s.sides[0].hand) == held - {"look": 0, "sweep": 0, "scout": 1}[how]
    s = ready({"Hunter-Killer": SURFACE, "Echo Repeater": MID}, {"Triton": MID, "Rubber Decoy": MID}, ("Star Shell", "Periscope Sweep"), quiet=False)
    order(s, "Star Shell", MID)
    assert s.seen(s.boats["Triton"]) and hull(s, "Triton") == CARDS["Triton"].hull and s.boats["Triton"].loaded and "Rubber Decoy" in s.boats
    assert {"Triton", "Rubber Decoy", "f1"} <= fires(s, "Hunter-Killer") and not played(s, "Periscope Sweep")
    play(s, END), play(s, END)
    assert not s.seen(s.boats["Triton"])
    s = ready({"Echo Repeater": MID, "Sea Scout": MID}, {"Triton": MID}, ("Periscope Sweep", "Sea Scout"), quiet=False)
    order(s, "Periscope Sweep", "Triton")
    fire(s, "Echo Repeater", "Triton")
    assert "Triton" not in guards(s)
    play(s, Move("let")), play(s, END)
    assert s.boats["Triton"].loaded
    s = ready(hand=("Sea Scout",), sonar=0)
    assert Move("launch", "Sea Scout", ("f1",), MID) in C.moves(s)
    s.find(s.boats["f1"])
    play(s, Move("launch", "Sea Scout", (), MID))


@plays("depths", "How do I get rid of a Rubber Decoy without losing Sonar?", "When does Diesel Whisper draw its cards?")
def test_what_happens_to_what_is_found():
    s = ready(theirs={"Rubber Decoy": PERISCOPE}, mine={"Hammerhead": MID})
    s.sides[1].hand.clear()
    s.sides[0].sonar = 5
    play(s, Move("look", targets=("Rubber Decoy",)))
    assert "Rubber Decoy" not in s.boats and s.sides[0].sonar == 5 - 1 - 2 and len(s.sides[1].hand) == 1
    s = light_at(ready({"Hammerhead": MID}, {"Rubber Decoy": PERISCOPE}), PERISCOPE)
    fire(s, "Hammerhead", "Rubber Decoy")
    assert "Rubber Decoy" not in s.boats and s.sides[0].sonar == 10
    assert not fires(ready({"Rubber Decoy": MID}, seen=("f1",)), "Rubber Decoy")
    of = lambda name: {f.id for f in FLEETS.values() if any(c.name == name for c, _ in f.list)}
    assert {c.name for f in FLEETS.values() for c, _ in f.list if c.kind in (C.BOAT, C.MINE) and c.torpedoes == 1 and "secret" in c.keys | ({"secret"} if c.power == 0 else set())} == {"Rubber Decoy", "Magnetic Mine"}
    assert of("Rubber Decoy") == of("Magnetic Mine") == {"silent"}
    s = ready({"Diesel Whisper": MID}, seen=("f1",))
    held = len(s.sides[0].hand)
    fire(s, "Diesel Whisper", "f1")
    assert s.seen(s.boats["Diesel Whisper"]) and len(s.sides[0].hand) == held
    light_at(s, DEEP)
    assert len(s.sides[0].hand) == held
    s = ready(theirs={"Diesel Whisper": MID})
    s.sides[1].hand.clear()
    play(s, Move("look", targets=("Diesel Whisper",)))
    assert len(s.sides[1].hand) == 2


@plays("depths", "What does Listening Post do?", "Which boat does Recon Drone find?")
def test_the_boats_that_find_by_themselves():
    s = ready({"Hammerhead": MID, "Night Hunter": DEEP}, {"Listening Post": DEEP}, ("Wolf Cub",))
    assert not s.seen(s.boats["Night Hunter"])
    play(s, Move("dive", "Hammerhead", depth=DEEP)), play(s, Move("launch", "Wolf Cub", depth=DEEP))
    assert s.seen(s.boats["Hammerhead"]) and s.seen(s.boats["Wolf Cub"]) and not s.seen(s.boats["Night Hunter"])
    assert s.boats["Hammerhead"].loaded and not s.boats["Wolf Cub"].loaded
    s = ready({"Hammerhead": PERISCOPE}, {"Listening Post": MID, "Triton": DEEP}, seen=("Triton", "Listening Post"))
    s.boats["Listening Post"].loaded = True
    fire(s, "Hammerhead", "Triton")
    assert guards(s) == {"Listening Post"}
    play(s, Move("guard", "Listening Post", ("Hammerhead",)))
    assert hull(s, "Hammerhead") == CARDS["Hammerhead"].hull and hull(s, "Listening Post") == 0
    s = ready({"Listening Post": MID}, seen=("f1",))
    assert not fires(s, "Listening Post")
    for deep, found in ((PERISCOPE, "Stalker"), (MID, None)):
        s = ready({"Recon Drone": SURFACE, "Hunter-Killer": SURFACE}, {"Stalker": deep, "Triton": DEEP})
        play(s, END), play(s, END)
        assert [b.id for b in s.of(1) if b.found] == ([found] if found else [])
        assert not found or hull(s, found) == CARDS["Stalker"].hull - 2


@plays("depths", "How can a boat fire twice in one turn?", "What can I use Quick Reload on?", "Does Wolf Admiral load the boats that have fired?", "Can Shadow Vector fire twice?", "What can I use Emergency Blow on?")
def test_a_boat_loads_again():
    s = ready({"Hammerhead": MID}, {"Triton": MID}, ("Quick Reload", "Wolf Admiral", "Wolf Cub"), seen=("Triton", "f1"))
    assert not played(s, "Quick Reload")
    fire(s, "Hammerhead", "Triton"), fire(s, "f0", "f1")
    assert {m.targets for m in C.moves(s) if m.source == "Quick Reload"} == {("Hammerhead",), ("f0",)}
    order(s, "Quick Reload", "Hammerhead")
    assert fires(s, "Hammerhead")
    fire(s, "Hammerhead", "Triton")
    play(s, Move("launch", "Wolf Cub", depth=MID)), play(s, Move("launch", "Wolf Admiral", depth=MID))
    assert fires(s, "Hammerhead") and fires(s, "f0") and fires(s, "Wolf Admiral") and not fires(s, "Wolf Cub")
    s = ready({"Shadow Vector": CRUSH}, {"Triton": CRUSH}, ("Emergency Blow", "Salvage Diver"), seen=("Triton",))
    fire(s, "Shadow Vector", "Triton")
    sonar = s.sides[0].sonar
    play(s, Move("rise", "Shadow Vector", depth=DEEP))
    assert s.sides[0].sonar == sonar
    fire(s, "Shadow Vector", "Triton")
    assert not any(m.kind == "rise" and m.source == "Shadow Vector" for m in C.moves(s))
    play(s, Move("launch", "Salvage Diver", depth=DEEP))
    assert {m.targets for m in C.moves(s) if m.source == "Emergency Blow"} == {("Shadow Vector",), ("Salvage Diver",)}
    order(s, "Emergency Blow", "Shadow Vector")
    assert s.boats["Shadow Vector"].depth == SURFACE and s.seen(s.boats["Shadow Vector"]) and s.boats["Shadow Vector"].loaded


@plays("depths", "Why did The Ace not load again?", "Does Old Campaigner give a Torpedo when it guards?")
def test_when_you_fire_it():
    s = ready({"The Ace": MID}, {"Wolf Cub": MID, "Sea Scout": MID, "Triton": MID}, seen=("Wolf Cub", "Triton"))
    s.boats["Sea Scout"].loaded = True
    fire(s, "The Ace", "Wolf Cub")
    play(s, Move("guard", "Sea Scout", ("The Ace",)))
    assert "Sea Scout" not in s.boats and s.boats["The Ace"].loaded, "the guard that steps in counts too"
    fire(s, "The Ace", "Triton")
    assert not s.boats["The Ace"].loaded
    for name in ("The Ace", "Old Campaigner"):
        s = ready({name: MID}, {"Crash Boat": MID, "Wolf Cub": MID}, seen=("Wolf Cub",))
        s.boats[name].found = True
        s.boats["f0"].loaded = False
        s.boats["Crash Boat"].depth = MID
        play(s, END)
        had = s.sides[0].torpedoes
        fire(s, "Wolf Cub", name)
        play(s, Move("guard", name, ("Wolf Cub",)))
        assert "Wolf Cub" not in s.boats and not s.boats[name].loaded and s.sides[0].torpedoes == had


@plays("depths", "Can the boat I hit still fire back after Saturation Strike?", "Can they fire back at my Drones with Air Cover?", "Can Drones guard?")
def test_nobody_can_guard():
    s = ready({"Hammerhead": MID, "Wolf Cub": MID}, {"Triton": MID, "Stalker": MID}, ("Saturation Strike",), seen=("Triton",), quiet=False)
    order(s, "Saturation Strike")
    fire(s, "Hammerhead", "Triton"), fire(s, "Wolf Cub", "Triton")
    assert s.shot is None and s.boats["Triton"].loaded
    s = ready({"Drone": SURFACE, "Recon Drone": SURFACE, "Patrol Bomber": SURFACE}, {"Triton": MID}, ("Air Cover",), seen=("Triton",), quiet=False)
    assert s.reach(s.boats["Drone"], CRUSH) == CARDS["Drone"].power
    order(s, "Air Cover")
    fire(s, "Drone", "Triton"), fire(s, "Recon Drone", "Triton")
    assert s.shot is None
    fire(s, "Patrol Bomber", "Triton")
    assert "Triton" in guards(s)
    aircraft = {c.name for c in CARDS.values() if "aircraft" in c.keys}
    assert aircraft == {"Drone", "Recon Drone", "Patrol Bomber"}
    s = ready({"Hammerhead": SURFACE}, {name: SURFACE for name in aircraft}, seen=aircraft, quiet=False)
    s.boats["f1"].loaded = False
    fire(s, "Hammerhead", "Drone")
    assert s.shot is None and "Drone" not in s.boats


@plays("depths", "Can Crash Boat guard?", "Which shots can Escort Frigate guard against?", "How often can Bathyscaphe guard?")
def test_the_guards():
    s = ready({"Hammerhead": PERISCOPE, "Wolf Cub": PERISCOPE}, {"Crash Boat": PERISCOPE, "Triton": PERISCOPE}, seen=("Triton",))
    s.boats["Crash Boat"].loaded = True
    fire(s, "Hammerhead", "Triton")
    play(s, Move("guard", "Crash Boat", ("Hammerhead",)))
    assert "Crash Boat" not in s.boats and hull(s, "Hammerhead") == CARDS["Hammerhead"].hull - 4
    s = ready({"Crash Boat": PERISCOPE}, {"Triton": PERISCOPE}, ("Crash Boat",), seen=("Triton",))
    s.boats["Triton"].loaded = True
    s.boats["f1"].loaded = False
    fire(s, "Crash Boat", "Triton")
    assert s.shot is None and "Crash Boat" not in s.boats and hull(s, "Triton") == CARDS["Triton"].hull - 4
    s = ready({"Hammerhead": DEEP, "Wolf Cub": DEEP}, {"Escort Frigate": SURFACE, "Triton": DEEP}, seen=("Triton",))
    s.boats["Escort Frigate"].loaded = True
    fire(s, "Hammerhead", "Triton")
    play(s, Move("guard", "Escort Frigate", ("Hammerhead",)))
    assert hull(s, "Hammerhead") == CARDS["Hammerhead"].hull - CARDS["Escort Frigate"].power
    fire(s, "Wolf Cub", "Triton")
    assert s.shot is None
    s = ready({"Hammerhead": DEEP, "Wolf Cub": DEEP}, {"Bathyscaphe": DEEP, "Triton": DEEP}, seen=("Triton",))
    s.boats["Bathyscaphe"].loaded = True
    fire(s, "Wolf Cub", "Triton"), play(s, Move("guard", "Bathyscaphe", ("Wolf Cub",)))
    fire(s, "Hammerhead", "Triton")
    assert guards(s) == {"Bathyscaphe"} and hull(s, "Wolf Cub") == CARDS["Wolf Cub"].hull


@plays("depths", "How do I stop a Phantom?", "What can I do against Black Sea Doctrine?", "Does a second Black Sea Doctrine add up?")
def test_what_grows_in_the_dark():
    s = ready({"Phantom": DEEP})
    play(s, END)
    assert s.boats["Phantom"].extra == 1
    s.find(s.boats["Phantom"])
    assert s.power(s.boats["Phantom"]) == CARDS["Phantom"].power + 1
    play(s, END)
    play(s, Move("dive", "Phantom", depth=CRUSH)) if CARDS["Phantom"].floor == CRUSH else play(s, Move("rise", "Phantom", depth=MID))
    s = ready({"Phantom": MID})
    s.find(s.boats["Phantom"])
    play(s, Move("dive", "Phantom", depth=DEEP)), play(s, END)
    assert s.boats["Phantom"].extra == 1
    for copies in (1, 2):
        s = ready({"Stalker": MID, "Hammerhead": MID, "Magnetic Mine": DEEP})
        s.sides[0].standing = [Held(f"d{n}", CARDS["Black Sea Doctrine"]) for n in range(copies)]
        s.find(s.boats["Stalker"])
        play(s, END)
        assert hull(s) == 25 - 2 * copies, "the Flagship and the Hammerhead"


@plays("depths", "Is Night Hunter hidden after it has fired?", "Does Snorkel Boat have its 2 more power when it fires?", "How do I guard against a boat I cannot see?", "Which boats does Whisper Below hide?",
       "How long does a Cold Layer last?", "Why does a look cost more?")
def test_the_dark():
    s = ready({"Night Hunter": MID}, {"Sea Scout": MID, "Triton": MID}, seen=("Sea Scout", "Triton"))
    fire(s, "Night Hunter", "Sea Scout")
    assert not s.seen(s.boats["Night Hunter"])
    s.boats["Night Hunter"].loaded = True
    fire(s, "Night Hunter", "Triton")
    assert s.seen(s.boats["Night Hunter"])
    s = ready({"Snorkel Boat": MID}, {"Triton": MID}, seen=("Triton",))
    fire(s, "Snorkel Boat", "Triton")
    assert hull(s, "Triton") == CARDS["Triton"].hull - 4 and s.power(s.boats["Snorkel Boat"]) == 2
    s = ready({"Snorkel Boat": MID, "Wolf Cub": MID}, {"Triton": MID})
    s.find(s.boats["Wolf Cub"])
    play(s, END), fire(s, "Triton", "Wolf Cub"), play(s, Move("guard", "Snorkel Boat", ("Triton",)))
    assert hull(s, "Triton") == CARDS["Triton"].hull - 4
    s = ready({"Stalker": MID}, {"Triton": MID, "Wolf Cub": MID}, seen=("Triton",), quiet=False)
    s.sides[1].sonar = 2
    fire(s, "Stalker", "Triton", dark=True)
    assert {m.kind for m in C.moves(s)} == {"look", "let"}
    s = ready({"Stalker": MID}, {"Triton": MID, "Wolf Cub": MID}, seen=("Triton",), quiet=False)
    s.sides[1].sonar = 1
    fire(s, "Stalker", "Triton", dark=True)
    assert s.shot is None, "too little Sonar to look: nobody is asked"
    s = light_at(ready({"Stalker": MID, "Wolf Cub": PERISCOPE}, hand=("Whisper Below",)), PERISCOPE)
    assert not played(s, "Whisper Below")
    for id in ("Stalker", "Wolf Cub", "f0"):
        s.find(s.boats[id])
    order(s, "Whisper Below")
    assert [s.seen(s.boats[id]) for id in ("Stalker", "Wolf Cub", "f0")] == [False, True, False]
    s = light_at(ready({"Stalker": MID, "Wolf Cub": MID, "Jammer Boat": MID, "Hammerhead": DEEP}, {"Drone": SURFACE}, ("Cold Layer",)), PERISCOPE)
    price = {id: s.price(s.boats[id]) for id in ("Stalker", "Jammer Boat", "Hammerhead")}
    assert price == {"Stalker": 2, "Jammer Boat": 1, "Hammerhead": 3} and s.power(s.boats["Drone"]) == 0
    s.find(s.boats["Wolf Cub"])
    order(s, "Cold Layer", MID)
    assert s.price(s.boats["Stalker"]) == price["Stalker"] + 2
    light_at(s, CRUSH)
    assert not s.seen(s.boats["Stalker"]) and s.seen(s.boats["Wolf Cub"]) and s.seen(s.boats["Hammerhead"])
    s.flares = ((MID, 1),)
    s.relight()
    assert s.seen(s.boats["Stalker"])


@plays("depths", "Is Nightfall wasted while the light is at the Surface?", "Does Dawn Sortie show my own boats too?", "Which boats count for Operational Brief?", "What counts for Chart Plot?")
def test_the_light_and_the_cards():
    def lit(s: C.Sea, until: int = PERISCOPE) -> int:
        while s.light < until:
            C.do(s, END)
        return s.round
    s = ready(hand=("Nightfall",))
    held = len(s.sides[0].hand)
    assert lit(s.copy()) + C.LIGHT_EVERY == lit(order(s, "Nightfall")) and C.LIGHT_EVERY == 3
    s = ready({"Stalker": PERISCOPE}, hand=("Dawn Sortie",))
    order(s, "Dawn Sortie")
    assert s.seen(s.boats["Stalker"]) and len(s.sides[0].hand) == held
    s = ready({"Stalker": MID, "Magnetic Mine": DEEP, "Wolf Cub": MID}, hand=("Operational Brief", "Chart Plot"))
    s.find(s.boats["Wolf Cub"])
    fired = s.copy()
    order(s, "Operational Brief")
    assert len(s.sides[0].hand) == 1 + 2, "the Stalker and the Flagship"
    order(fired, "Chart Plot")
    assert len(fired.sides[0].hand) == 1 + 2, "Mid once, and Deep"


@plays("depths", "Which shadow is the mine?")
def test_the_mine():
    s = ready({"Magnetic Mine": MID}, {"Triton": MID, "Wolf Cub": DEEP}, seen=("Triton",))
    assert CARDS["Magnetic Mine"].hull == 1 and CARDS["Magnetic Mine"].torpedoes == CARDS["Rubber Decoy"].torpedoes == 1
    play(s, END)
    s.boats["f1"].damage = 0
    assert Move("look", targets=("Magnetic Mine",)) in C.moves(s)
    play(s, END)
    assert hull(s) == 20 and "Magnetic Mine" not in s.boats and hull(s, "Triton") == 8 and s.shot is None
    s = ready({"Magnetic Mine": DEEP})
    play(s, END), play(s, END)
    assert "Magnetic Mine" in s.boats and not any(m.source == "Magnetic Mine" for m in C.moves(s))


@plays("depths", "Which boat can I use for Implosion?", "Does Charge Pattern hit boats I cannot see?", "Can they guard against Heavy Torpedo?",
       "Which boat should I sink for Ditching Run?", "When does Flagship Aurora give a Torpedo?")
def test_damage_that_no_guard_stops():
    s = ready(hand=("Triton", "Implosion"), quiet=False)
    assert not played(s, "Implosion")
    play(s, Move("launch", "Triton", depth=CRUSH))
    s.boats["f0"].depth = CRUSH
    s.boats["Triton"].loaded = False
    assert {m.targets for m in C.moves(s) if m.source == "Implosion"} == {("Triton",)}
    s.boats["Triton"].damage = 1
    assert not s.seen(s.boats["f1"])
    order(s, "Implosion", "Triton")
    assert hull(s) == 25 - 7 and s.shot is None and (CARDS["Triton"].hull, CARDS["Black Demon"].hull) == (8, 6)
    s = ready({}, {"Triton": MID, "Magnetic Mine": MID, "Wolf Cub": DEEP}, ("Charge Pattern", "Heavy Torpedo"), quiet=False)
    assert not any(m.source == "Charge Pattern" and SURFACE in m.targets for m in C.moves(s))
    order(s, "Charge Pattern", MID)
    assert (hull(s), hull(s, "Triton"), hull(s, "Magnetic Mine"), hull(s, "Wolf Cub")) == (21, 4, 0, 2) and not s.seen(s.boats["Triton"])
    assert not played(s, "Heavy Torpedo")
    s.find(s.boats["f1"])
    s.boats["f1"].depth = CRUSH
    order(s, "Heavy Torpedo", "f1")
    assert hull(s) == 17 and s.shot is None
    s = sea({"Drone": SURFACE, "Recon Drone": SURFACE, "Patrol Bomber": SURFACE}, hand=("Ditching Run",))
    s.boats["f0"].card = CARDS["Flagship Aurora"]
    s.boats["Drone"].loaded = False
    s.find(s.boats["f1"])
    assert not any("f0" in m.targets for m in C.moves(s) if m.source == "Ditching Run")
    had = s.sides[0].torpedoes = 5
    order(s, "Ditching Run", "Drone", "f1")
    assert s.sides[0].torpedoes == had and hull(s) == 21 and CARDS["Ditching Run"].torpedoes == 1
    s.sink(s.boats["Recon Drone"]), s.sink(s.boats["Patrol Bomber"])
    assert s.sides[0].torpedoes == had + 1


@plays("depths", "Does Ram hurt a Flagship they have hidden?", "Whom else does Triton hit?", "Can Long Hunter hit the Flagship from anywhere?")
def test_shots_that_do_more():
    s = ready({"Hammerhead": MID}, {"Sea Scout": MID}, seen=("Sea Scout",))
    s.boats["f1"].depth = CRUSH
    fire(s, "Hammerhead", "Sea Scout")
    assert hull(s) == 25 - 3 and not s.seen(s.boats["f1"])
    s = ready({"Triton": MID}, {"Stalker": MID, "Hammerhead": MID}, seen=("Hammerhead",), quiet=False)
    fire(s, "Triton", "Hammerhead")
    assert s.shot is not None and hull(s) == 23 and hull(s, "Stalker") == 1 and hull(s, "Hammerhead") == 5
    s = ready({"Triton": MID, "Wolf Cub": MID}, {"Stalker": MID, "Hammerhead": MID})
    s.find(s.boats["Wolf Cub"])
    play(s, END), fire(s, "Hammerhead", "Wolf Cub"), play(s, Move("guard", "Triton", ("Hammerhead",)))
    assert hull(s, "Stalker") == CARDS["Stalker"].hull
    for guard in (None, "Wolf Cub"):
        s = ready({"Long Hunter": SURFACE}, {"Wolf Cub": MID}, seen=("f1",))
        s.boats["f1"].depth, s.boats["Wolf Cub"].loaded = CRUSH, True
        held = len(s.sides[0].hand)
        fire(s, "Long Hunter", "f1")
        play(s, Move("guard", guard, ("Long Hunter",)) if guard else Move("let"))
        assert (hull(s), len(s.sides[0].hand) - held) == ((25, 0) if guard else (20, 2))


@plays("depths", "Why did Light Carrier not launch a Drone?", "What if there is no room for all three Drones?", "Drone Swarm now, or save for Hunter-Killer?", "How strong do my Drones get with Fleet Admiral?", "Fleet Admiral or Hunter-Killer first?",
       "Do the Drones of Fleet Carrier fire at once?")
def test_drones():
    assert C.ROOM == 6 and CARDS["Light Carrier"].floor == CARDS["Drone"].floor == SURFACE
    s = ready({"Light Carrier": SURFACE}, {"Triton": MID}, ("Drone Swarm", "Fleet Carrier"), seen=("Triton",))
    for n in range(4):
        add(s, 0, "Drone", SURFACE, f"d{n}")
    full = s.copy()
    add(full, 0, "Drone", SURFACE, "d5")
    assert not played(full, "Drone Swarm")
    C.do(full, END), C.do(full, END)
    assert len(full.of(0)) == 7
    order(s, "Drone Swarm")
    assert len(s.of(0)) == 7, "one of the three"
    s = ready({}, {"Triton": MID}, ("Drone Swarm", "Fleet Carrier"), seen=("Triton",), torpedoes=10)
    order(s, "Drone Swarm")
    assert all(fires(s, b.id) for b in s.of(0)[1:]) and CARDS["Drone Swarm"].torpedoes < CARDS["Hunter-Killer"].torpedoes
    play(s, Move("launch", "Fleet Carrier", depth=SURFACE))
    drones = [b for b in s.of(0) if b.card.name == "Drone"]
    assert len(drones) == 5 and all(fires(s, b.id) and s.power(b) == 2 for b in drones) and not fires(s, "Fleet Carrier")
    s = ready({"Fleet Admiral": SURFACE, "Drone": SURFACE})
    reaches = {}
    for s.turn in range(1, 12):
        s.relight()
        reaches[s.round] = s.power(s.boats["Drone"])
    assert reaches == {1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2}, "three rounds of nothing"
    s = light_at(ready({"Fleet Admiral": SURFACE, "Drone": SURFACE, "Recon Drone": SURFACE, "Patrol Bomber": SURFACE}), CRUSH)
    power = lambda name: s.power(s.boats[name])
    assert (power("Drone"), power("Recon Drone"), power("Patrol Bomber")) == (5, 5, CARDS["Patrol Bomber"].power)
    add(s, 0, "Fleet Admiral", SURFACE, "second"), add(s, 0, "Fleet Carrier", SURFACE)
    assert power("Drone") == 1 + 4 + 4 + 1


@plays("depths", "Whom does Pack Leader make stronger?", "How does Pack count?", "Where should Coastal Raider lie?", "How strong is Deep Lurker?", "Which boats does Flagship Umbra make stronger?",
       "When should I fire Patrol Bomber?", "Does a second Wolfpack Doctrine add up?")
def test_power():
    s = ready({"Pack Leader": MID, "Hammerhead": MID, "Stalker": DEEP})
    power = lambda name: s.power(s.boats[name])
    assert (power("f0"), power("Hammerhead"), power("Stalker")) == (3, 5, 3)
    add(s, 0, "Pack Leader", MID, "second")
    assert power("Pack Leader") == power("second") == 3
    s.sink(s.boats["Pack Leader"]), s.shift_to(s.boats["second"], DEEP)
    assert power("Hammerhead") == 4
    s = ready({"Wolf Cub": MID, "Hammerhead": MID, "Old Campaigner": MID}, {"Triton": MID}, seen=("Triton",))
    s.boats["Triton"].card = CARDS["Bathyscaphe"]
    fire(s, "Hammerhead", "Triton"), fire(s, "Old Campaigner", "f1") if s.seen(s.boats["f1"]) else None
    assert power("Wolf Cub") == 2
    s.sides[0].shots = 2
    s.sides[0].standing = [Held(f"w{n}", CARDS["Wolfpack Doctrine"]) for n in range(2)]
    assert power("Wolf Cub") == 7
    s.sides[1].shots, s.sides[0].shots, s.active = 3, 0, 1
    assert power("Wolf Cub") == 1
    s = ready({"Coastal Raider": PERISCOPE, "Deep Lurker": CRUSH}, seen=("f1",))
    assert power("Coastal Raider") == 2 and power("Deep Lurker") == 5 and s.reach(s.boats["Deep Lurker"], MID) == 3
    play(s, Move("rise", "Coastal Raider", depth=SURFACE))
    assert power("Coastal Raider") == 4 and s.seen(s.boats["Coastal Raider"]) and fires(s, "Coastal Raider")
    s.shift_to(s.boats["Deep Lurker"], SURFACE)
    assert power("Deep Lurker") == 1
    s = ready({"Stalker": MID, "Hammerhead": MID}, {"Triton": MID}, seen=("Triton",))
    s.boats["f0"].card = CARDS["Flagship Umbra"]
    s._gather_auras()
    s.find(s.boats["Hammerhead"])
    assert (power("Stalker"), power("Hammerhead"), power("f0")) == (5, 4, 2)
    fire(s, "Stalker", "Triton")
    assert hull(s, "Triton") == 3 and power("Stalker") == 3
    s = ready({"Patrol Bomber": SURFACE}, {"Triton": MID, "Stalker": MID}, seen=("Triton",))
    s.sides[1].sonar, s.boats["Stalker"].loaded = 3, True
    fire(s, "Patrol Bomber", "Triton"), play(s, Move("guard", "Stalker", ("Patrol Bomber",)))
    assert s.sides[1].sonar == 2 and "Patrol Bomber" not in s.boats


@plays("depths", "Does Twin Screws double Crush-Depth Doctrine?", "How do I stop Crush-Depth Doctrine?", "Can a boat dive twice in one turn?", "How often does Black Demon do its 3 damage?", "What does Salvage Diver bring back?",
       "How does Flagship Leviathan get its hull back?", "Is Pressure Probe free?", "When does Pressure Hull Veteran draw a card?", "Is Resupply Run worth its Sonar?", "Does a second Crush-Depth Doctrine add up?")
def test_diving():
    s = ready({"Black Demon": SURFACE}, hand=("Dive Order", "Twin Screws", "Crush-Depth Doctrine", "Pressure Probe"))
    order(s, "Crush-Depth Doctrine")
    sonar = s.sides[0].sonar
    play(s, Move("dive", "Black Demon", depth=PERISCOPE))
    assert s.sides[0].sonar == sonar and hull(s) == 25 - 3 - 1 and s.shot is None
    order(s, "Twin Screws")
    s.boats["f0"].card, s.boats["f0"].damage = CARDS["Flagship Leviathan"], 10
    play(s, Move("launch", "Pressure Probe", depth=MID))
    had = s.sides[0].torpedoes
    order(s, "Dive Order")
    assert hull(s) == 21 - 6 - 3 and s.boats["f0"].damage == 6 and s.boats["Pressure Probe"].depth == DEEP and s.sides[0].torpedoes == had + 2
    assert not any(m.kind == "dive" and m.source == "Black Demon" for m in C.moves(s))
    s.boats["f0"].damage = 1
    s.shift_to(s.boats["f0"], CRUSH)
    assert s.boats["f0"].left == 25 and s.boats["f0"].depth == s.boats["f0"].card.floor
    s = ready({"Stalker": MID})
    s.sides[0].standing = [Held(f"c{n}", CARDS["Crush-Depth Doctrine"]) for n in range(2)]
    play(s, Move("dive", "Stalker", depth=DEEP))
    assert hull(s) == 23 and s.sides[0].sonar == 10
    s = ready({"Salvage Diver": DEEP, "Wolf Cub": MID, "Pressure Hull Veteran": MID}, hand=("Resupply Run", "Salvage Diver"), torpedoes=3)
    s.sink(s.boats["Wolf Cub"])
    held = len(s.sides[0].hand)
    play(s, Move("dive", "Salvage Diver", depth=CRUSH))
    assert s.sides[0].hand[-1].card.name == "Wolf Cub" and not s.sides[0].wreck
    play(s, Move("dive", "Pressure Hull Veteran", depth=DEEP))
    assert len(s.sides[0].hand) == held + 2 and s.sides[0].sonar == 8
    order(s, "Resupply Run")
    assert (s.sides[0].torpedoes, s.sides[0].sonar, len(s.sides[0].hand)) == (5, 6, held + 2)
    s.sink(s.boats["Pressure Hull Veteran"])
    held = len(s.sides[0].hand)
    s.sides[0].hand.append(Held("again", CARDS["Salvage Diver"]))
    play(s, Move("launch", "again", depth=CRUSH))
    assert len(s.sides[0].hand) == held, "it has not dived there"


def test_every_question_about_a_boat_or_an_order_is_played():
    assert unplayed("depths") == ([], [])


def test_a_second_copy_is_said_of_the_standing_orders_a_fleet_has_two_of():
    twice = {c.name for f in FLEETS.values() for c, n in f.list if c.kind == C.STANDING and n > 1}
    assert {a.ask for a in about.read("depths") if a.ask.startswith("Does a second ")} == {f"Does a second {name} add up?" for name in twice}
