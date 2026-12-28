"""What a card of Depths prints is what it does (promised with the table, 22 December 2026), most of all where two of them meet."""
from __future__ import annotations

from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Held, Move
from src.wiki.about import depths
from tests.table.depths_sea import END, fires, sea


def ready(mine={}, theirs={}, hand=(), seen=(), quiet=True, **more) -> C.Sea:
    """A turn of side 0 in which it sees these boats of theirs, and nobody of theirs has a torpedo unless not `quiet`."""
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


def on(s: C.Sea, name: str) -> set:
    """What this card can be played on now; empty when it cannot be."""
    return {m.targets for m in C.moves(s) if m.source == name}


def guards(s: C.Sea) -> set[str]:
    return {m.source for m in C.moves(s) if m.kind == "guard"}


def lost(s: C.Sea, id: str = "f1") -> int:
    return s.boats[id].damage


def light_at(s: C.Sea, depth: int) -> C.Sea:
    s.shift = depth
    s.relight()
    return s


def stand(s: C.Sea, *orders: str) -> C.Sea:
    s.sides[0].standing = [Held(f"{name} {n}", CARDS[name]) for n, name in enumerate(orders)]
    return s


def test_every_card_can_be_played_and_does_something():
    """Each card in a rich position: it has a move, and the move changes more than what it costs."""
    for name, card in CARDS.items():
        if {"flagship", "token"} & set(card.keys):
            continue
        s = sea({"Triton": CRUSH, "Hammerhead": MID, "Light Carrier": SURFACE}, {"Shadow Vector": MID, "Deep Lurker": DEEP}, hand=(name,), torpedoes=7, sonar=7)
        s.boats["Hammerhead"].loaded, s.boats["Hammerhead"].damage = False, 1
        s.find(s.boats["Deep Lurker"]), s.find(s.boats["Hammerhead"])
        s.events = []
        C.do(s, next(m for m in C.moves(s) if m.source == name))
        assert s.events, name


def test_what_the_wiki_says_sinks_a_boat_sinks_it():
    """At its own depth, with the power printed on it."""
    for name in depths.beaten():
        for shooter in depths.sinks(name):
            depth = min(PERISCOPE, CARDS[name].floor, CARDS[shooter].floor)
            assert name not in fire(ready({shooter: depth}, {name: depth}, seen=[name]), shooter, name).boats, (shooter, name)


def test_a_flagship_sinks_once_whatever_still_stands_in_line():
    """Two Black Sea Doctrines at the end of a turn: the first sank the Flagship, then it lay there whole, was struck and broke in two again (24)."""
    s = stand(sea({"Stalker": DEEP}), "Black Sea Doctrine", "Black Sea Doctrine")
    s.boats["f1"].damage, s.events = s.boats["f1"].card.hull - 1, []
    C.do(s, END)
    assert s.winner == 0 and s.cause == "Black Sea Doctrine" and [e["kind"] for e in s.events] == ["hurt", "sunk"]


def test_what_finds_and_what_only_shows():
    for how, move in {"look": Move("look", targets=("Triton",)), "sweep": Move("play", "Periscope Sweep", ("Triton",)), "scout": Move("launch", "Sea Scout", ("Triton",), MID)}.items():
        s = ready({"Hunter-Killer": SURFACE, "Echo Repeater": MID}, {"Triton": CRUSH}, ("Periscope Sweep", "Sea Scout"), quiet=False)
        s.boats["Hunter-Killer"].loaded, sonar = False, s.sides[0].sonar
        play(s, move)
        assert lost(s, "Triton") == 2 and not s.boats["Triton"].loaded, "Hunter-Killer strikes what is found, and the Repeater empties it"
        assert sonar - s.sides[0].sonar == {"look": CRUSH, "sweep": CARDS["Periscope Sweep"].sonar, "scout": CARDS["Sea Scout"].sonar}[how]
    s = ready({"Hunter-Killer": SURFACE}, {"Triton": MID, "Rubber Decoy": MID}, ("Star Shell",), quiet=False)
    order(s, "Star Shell", MID)
    assert {"Triton", "Rubber Decoy", "f1"} <= fires(s, "Hunter-Killer") and not lost(s, "Triton"), "seen, and not found"
    play(s, END), play(s, END)
    assert not s.seen(s.boats["Triton"])
    s = ready({"Hammerhead": MID, "Night Hunter": DEEP}, {"Listening Post": DEEP}, ("Wolf Cub",))
    play(s, Move("dive", "Hammerhead", depth=DEEP)), play(s, Move("launch", "Wolf Cub", depth=DEEP))
    assert [(s.seen(s.boats[n]), s.boats[n].loaded) for n in ("Hammerhead", "Wolf Cub", "Night Hunter")] == [(True, True), (True, False), (False, True)]
    for depth, found in ((PERISCOPE, True), (MID, False)):
        s = ready({"Recon Drone": SURFACE}, {"Stalker": depth})
        play(s, END), play(s, END)
        assert s.boats["Stalker"].found is found
    s = ready({}, {"Rubber Decoy": PERISCOPE, "Diesel Whisper": MID}, sonar=9)
    s.sides[1].hand.clear()
    play(s, Move("look", targets=("Rubber Decoy",)))
    assert "Rubber Decoy" not in s.boats and s.sides[0].sonar == 9 - 1 - 2 and len(s.sides[1].hand) == 1
    play(s, Move("look", targets=("Diesel Whisper",)))
    assert len(s.sides[1].hand) == 1 + 2


def test_the_dark_and_the_light():
    s = ready({"Night Hunter": MID}, {"Sea Scout": MID, "Triton": MID}, seen=("Sea Scout", "Triton"))
    fire(s, "Night Hunter", "Sea Scout")
    assert not s.seen(s.boats["Night Hunter"]), "it stays dark when it sinks somebody"
    s.boats["Night Hunter"].loaded = True
    assert s.seen(fire(s, "Night Hunter", "Triton").boats["Night Hunter"])
    s = light_at(ready({"Stalker": MID, "Wolf Cub": PERISCOPE}, hand=("Whisper Below",)), PERISCOPE)
    assert not on(s, "Whisper Below")
    for id in ("Stalker", "Wolf Cub", "f0"):
        s.find(s.boats[id])
    order(s, "Whisper Below")
    assert [s.seen(s.boats[id]) for id in ("Stalker", "Wolf Cub", "f0")] == [False, True, False], "not what lies in the light"
    s = light_at(ready({"Stalker": MID, "Wolf Cub": MID, "Hammerhead": DEEP}, hand=("Cold Layer",)), PERISCOPE)
    price = s.price(s.boats["Stalker"])
    s.find(s.boats["Wolf Cub"])
    order(s, "Cold Layer", MID)
    assert s.price(s.boats["Stalker"]) == price + 2
    light_at(s, CRUSH)
    assert [s.seen(s.boats[id]) for id in ("Stalker", "Wolf Cub", "Hammerhead")] == [False, True, True]
    s = ready({"Phantom": MID})
    play(s, END), play(s, END)
    assert s.boats["Phantom"].extra == 1
    s.find(s.boats["Phantom"]), play(s, END)
    assert s.power(s.boats["Phantom"]) == CARDS["Phantom"].power + 1, "it grows unseen, and keeps it"
    for copies in (1, 2):
        s = stand(ready({"Stalker": MID, "Hammerhead": MID, "Magnetic Mine": DEEP}), *["Black Sea Doctrine"] * copies)
        s.find(s.boats["Stalker"])
        assert lost(play(s, END)) == 2 * copies, "the Flagship and the Hammerhead"
    s = ready({"Stalker": MID, "Magnetic Mine": DEEP, "Wolf Cub": MID}, hand=("Operational Brief", "Chart Plot"))
    s.find(s.boats["Wolf Cub"])
    held = len(s.sides[0].hand)
    order(s, "Operational Brief")
    assert len(s.sides[0].hand) == held - 1 + 2, "a card for the Stalker and the Flagship"
    order(s, "Chart Plot")
    assert len(s.sides[0].hand) == held - 2 + 2 + 2, "Mid once, and Deep"


def test_a_boat_loads_again():
    s = ready({"Hammerhead": MID}, {"Triton": MID}, ("Quick Reload",), seen=("Triton", "f1"))
    assert not on(s, "Quick Reload")
    fire(s, "Hammerhead", "Triton")
    assert on(s, "Quick Reload") == {("Hammerhead",)}
    fire(order(s, "Quick Reload", "Hammerhead"), "Hammerhead", "Triton")
    s = ready({"Shadow Vector": CRUSH}, {"Triton": CRUSH}, ("Emergency Blow",), seen=("Triton",))
    fire(s, "Shadow Vector", "Triton"), play(s, Move("rise", "Shadow Vector", depth=DEEP)), fire(s, "Shadow Vector", "Triton")
    order(s, "Emergency Blow", "Shadow Vector")
    assert s.boats["Shadow Vector"].depth == SURFACE and s.boats["Shadow Vector"].loaded and s.seen(s.boats["Shadow Vector"])
    s = ready({"The Ace": MID}, {"Wolf Cub": MID, "Sea Scout": MID, "Triton": MID}, seen=("Wolf Cub", "Triton"))
    s.boats["Sea Scout"].loaded = True
    fire(s, "The Ace", "Wolf Cub"), play(s, Move("guard", "Sea Scout", ("The Ace",)))
    assert s.boats["The Ace"].loaded, "the guard that it sinks counts too"
    assert not fire(s, "The Ace", "Triton").boats["The Ace"].loaded


def test_a_pack_that_fires_twice_was_laid_out_a_turn_before():
    """Wolf Admiral came out of the hand and loaded a pack that had just fired, and Quick Reload fired the Flagship three times: a whole hull in one
    turn, found by new players in their first match (28)."""
    pack = ("Hammerhead", "Wolf Cub", "f0")
    s = ready({"Hammerhead": MID, "Wolf Cub": MID}, {"Triton": MID}, ("Wolf Admiral", "Quick Reload"), seen=("f1",))
    for name in pack:
        fire(s, name, "f1")
    assert ("f0",) not in on(s, "Quick Reload"), "nobody has to bring the Flagship there"
    play(s, Move("launch", "Wolf Admiral", depth=MID))
    assert not any(fires(s, name) for name in (*pack, "Wolf Admiral")), "it lies there first, for a turn of theirs"
    play(play(s, END), END)
    s.put(0, CARDS["Wolf Admiral"], MID, "second").fresh = False
    s.boats["f1"].damage, s.boats["f1"].found, s.boats["f1"].loaded, s.boats["Triton"].loaded = 0, True, False, False
    for name in pack:
        fire(s, name, "f1")
    fire(s, "Wolf Admiral", "f1")
    assert all(fires(s, name) for name in (*pack, "second")) and not fires(s, "Wolf Admiral")
    fire(s, "second", "f1"), fire(s, "Wolf Admiral", "f1")
    assert not fires(s, "second") and not fires(s, "Wolf Admiral"), "each calls once a turn, or two would load each other without end"
    s = ready({"Hammerhead": MID, "Wolf Cub": MID}, {}, ("Wolfpack Doctrine",), seen=("f1",))
    grown = lambda: [s.power(s.boats[n]) - CARDS[n].power for n in ("Hammerhead", "Wolf Cub")]
    fire(order(s, "Wolfpack Doctrine"), "f0", "f1")
    assert grown() == [0, 1], "played in the turn it strikes, the Doctrine gives nothing yet"
    play(play(s, END), END)
    s.boats["f1"].found, s.boats["f1"].loaded = True, False
    assert fire(s, "f0", "f1") and grown() == [1, 2]


def test_who_can_guard_and_who_cannot():
    s = ready({"Hammerhead": MID}, {"Triton": MID, "Stalker": MID}, ("Saturation Strike",), seen=("Triton",), quiet=False)
    assert fire(order(s, "Saturation Strike"), "Hammerhead", "Triton").shot is None
    play(play(s, END), END)
    assert guards(fire(s, "Hammerhead", "Triton")), "it said \"this turn\" (22)"
    s = ready({"Drone": SURFACE, "Patrol Bomber": SURFACE}, {"Triton": MID}, ("Air Cover",), seen=("Triton",), quiet=False)
    s.sides[1].sonar = 5
    assert fire(order(s, "Air Cover"), "Drone", "Triton").shot is None
    assert "Triton" in guards(fire(s, "Patrol Bomber", "Triton")) and s.sides[1].sonar == 4, "whenever it fires"
    aircraft = {c.name for c in CARDS.values() if "aircraft" in c.keys}
    s = ready({"Hammerhead": SURFACE}, {name: SURFACE for name in aircraft}, seen=aircraft, quiet=False)
    s.boats["f1"].loaded = False
    assert fire(s, "Hammerhead", "Drone").shot is None and "Drone" not in s.boats, "none of them guards"
    s = ready({"Hammerhead": PERISCOPE}, {"Crash Boat": PERISCOPE, "Triton": PERISCOPE}, seen=("Triton",))
    s.boats["Crash Boat"].loaded = True
    play(fire(s, "Hammerhead", "Triton"), Move("guard", "Crash Boat", ("Hammerhead",)))
    assert "Crash Boat" not in s.boats and lost(s, "Hammerhead") == CARDS["Crash Boat"].power
    s = ready({"Hammerhead": DEEP, "Wolf Cub": DEEP}, {"Escort Frigate": SURFACE, "Bathyscaphe": DEEP, "Triton": DEEP}, seen=("Triton",))
    s.boats["Escort Frigate"].loaded = s.boats["Bathyscaphe"].loaded = True
    assert guards(fire(s, "Wolf Cub", "Triton")) == {"Escort Frigate", "Bathyscaphe"}, "from the Surface, too"
    play(s, Move("guard", "Bathyscaphe", ("Wolf Cub",)))
    assert "Bathyscaphe" in guards(fire(s, "Hammerhead", "Triton")), "again and again"


def test_damage_that_no_guard_stops():
    s = ready({"Triton": CRUSH}, {}, ("Implosion",), quiet=False)
    s.boats["f0"].depth, s.boats["Triton"].loaded, s.boats["Triton"].damage = CRUSH, False, 1
    assert on(s, "Implosion") == {("Triton",)}, "no Flagship"
    assert lost(order(s, "Implosion", "Triton")) == CARDS["Triton"].hull - 1 and s.shot is None
    s = ready({}, {"Triton": MID, "Magnetic Mine": MID, "Wolf Cub": DEEP}, ("Charge Pattern", "Heavy Torpedo"), quiet=False)
    order(s, "Charge Pattern", MID)
    n = CARDS["Charge Pattern"].n
    assert (lost(s), lost(s, "Triton"), "Magnetic Mine" in s.boats, lost(s, "Wolf Cub")) == (n, n, False, 0) and not s.seen(s.boats["Triton"])
    s.find(s.boats["f1"])
    s.boats["f1"].depth = CRUSH
    assert lost(order(s, "Heavy Torpedo", "f1")) == n + CARDS["Heavy Torpedo"].n and s.shot is None, "from any depth"
    s = ready({"Drone": SURFACE, "Hammerhead": MID}, hand=("Ditching Run",), seen=("f1",))
    s.boats["f0"].card = CARDS["Flagship Aurora"]
    s.boats["Drone"].loaded, had = False, s.sides[0].torpedoes
    assert {of for of, _ in on(s, "Ditching Run")} == {"Drone", "Hammerhead"}, "no Flagship"
    order(s, "Ditching Run", "Drone", "f1")
    assert lost(s) == CARDS["Ditching Run"].n and s.sides[0].torpedoes == had - CARDS["Ditching Run"].torpedoes + 1, "Aurora pays for a Drone"
    s.sink(s.boats["Hammerhead"])
    assert s.sides[0].torpedoes == had - CARDS["Ditching Run"].torpedoes + 1, "and for nothing else"
    s = ready({"Triton": MID}, {"Stalker": MID, "Hammerhead": MID}, seen=("Hammerhead",), quiet=False)
    fire(s, "Triton", "Hammerhead")
    assert s.shot is not None and [lost(s, i) for i in ("f1", "Stalker", "Hammerhead")] == [2, 2, 0], "all that lie there at once, and the target when it is hit"
    s = ready({"Magnetic Mine": MID}, {"Wolf Cub": DEEP})
    play(s, END)
    assert lost(play(s, END)) == CARDS["Magnetic Mine"].n and "Magnetic Mine" not in s.boats and not lost(s, "Wolf Cub"), "as its owner's turn begins, where somebody lies"
    s = ready({"Long Hunter": SURFACE}, seen=("f1",))
    s.boats["f1"].depth, held = CRUSH, len(s.sides[0].hand)
    assert lost(fire(s, "Long Hunter", "f1")) == CARDS["Long Hunter"].power and len(s.sides[0].hand) == held + 2, "from anywhere, and it brings cards"


def test_drones():
    s = ready({"Light Carrier": SURFACE}, {"Triton": MID}, ("Drone Swarm", "Fleet Carrier"), seen=("Triton",))
    order(s, "Drone Swarm")
    drones = [b for b in s.of(0) if b.card.name == "Drone"]
    assert len(drones) == 3 and all(fires(s, b.id) for b in drones), "at once"
    play(s, Move("launch", "Fleet Carrier", depth=SURFACE))
    assert len([b for b in s.of(0) if b.depth == SURFACE]) == C.ROOM and all(s.power(b) == CARDS["Drone"].power + 1 for b in drones), "as many as there is room for, each stronger"
    play(s, END), play(s, END)
    assert len(s.of(0)) == C.ROOM + 1, "and the Light Carrier launches none"
    s = ready({"Fleet Admiral": SURFACE, "Drone": SURFACE, "Patrol Bomber": SURFACE}, {"Jammer Boat": DEEP})
    powers = [(light_at(s, depth) and s.power(s.boats["Drone"])) for depth in (SURFACE, MID, CRUSH)]
    assert powers == [max(0, CARDS["Drone"].power + depth - 1) for depth in (SURFACE, MID, CRUSH)], "1 for each depth that is lit, and the Jammer takes 1"
    assert s.power(s.boats["Patrol Bomber"]) == CARDS["Patrol Bomber"].power - 1


def test_power():
    s = ready({"Pack Leader": MID, "Hammerhead": MID, "Stalker": DEEP})
    power = lambda name: s.power(s.boats[name])
    assert [power(n) - s.boats[n].card.power for n in ("f0", "Hammerhead", "Stalker", "Pack Leader")] == [1, 1, 0, 0], "the others at its depth"
    s = stand(ready({"Wolf Cub": MID, "Hammerhead": MID}), "Wolfpack Doctrine", "Wolfpack Doctrine")
    s.sides[0].shots = 2
    assert [power(n) - CARDS[n].power for n in ("Hammerhead", "Wolf Cub")] == [4, 6], "each counts, and Pack counts the shots as well"
    s = ready({"Coastal Raider": PERISCOPE, "Deep Lurker": CRUSH}, seen=("f1",))
    assert s.reach(s.boats["Deep Lurker"], MID) == CARDS["Deep Lurker"].power + CRUSH - 2
    was = power("Coastal Raider")
    play(s, Move("rise", "Coastal Raider", depth=SURFACE))
    assert power("Coastal Raider") == was + C.RAID
    s = C.new_sea((FLEETS["silent"], FLEETS["deep"]), 1)
    s.put(0, CARDS["Stalker"], MID, "Stalker")
    dark = power("Stalker")
    s.find(s.boats["Stalker"])
    assert (dark > power("Stalker")) and power("Stalker") == CARDS["Stalker"].power, "Umbra's gift, from the first turn on, while it is dark"
    s = ready({"Hammerhead": MID}, {"Sea Scout": MID}, seen=("Sea Scout",))
    s.boats["f1"].depth = CRUSH
    assert lost(fire(s, "Hammerhead", "Sea Scout")) == CARDS["Hammerhead"].power - CARDS["Sea Scout"].hull, "Ram, wherever the Flagship lies"


def test_diving():
    s = ready({"Black Demon": SURFACE}, hand=("Dive Order", "Twin Screws", "Crush-Depth Doctrine", "Pressure Probe"), sonar=6)
    order(s, "Crush-Depth Doctrine")
    sonar = s.sides[0].sonar
    play(s, Move("dive", "Black Demon", depth=PERISCOPE))
    assert s.sides[0].sonar == sonar and lost(s) == CARDS["Black Demon"].n + 1, "a dive costs nothing and does 1"
    order(s, "Twin Screws")
    s.boats["f0"].card, s.boats["f0"].damage = CARDS["Flagship Leviathan"], 10
    play(s, Move("launch", "Pressure Probe", depth=MID))
    had, before = s.sides[0].torpedoes, lost(s)
    order(s, "Dive Order")
    assert lost(s) - before == 2 * CARDS["Black Demon"].n + 3 and s.sides[0].torpedoes == had - CARDS["Dive Order"].torpedoes + 2, "what a boat does when it dives it does twice, the Doctrine once for each"
    assert s.boats["f0"].damage == 10 - 2 * CARDS["Flagship Leviathan"].n and s.boats["Pressure Probe"].depth == DEEP
    assert not any(m.kind == "dive" and m.source == "Black Demon" for m in C.moves(s)), "once a turn"
    s = ready({"Salvage Diver": DEEP, "Wolf Cub": MID, "Pressure Hull Veteran": MID}, hand=("Salvage Diver",))
    s.sink(s.boats["Wolf Cub"])
    play(s, Move("dive", "Salvage Diver", depth=CRUSH))
    assert s.sides[0].hand[-1].card.name == "Wolf Cub" and not s.sides[0].wreck
    held = len(s.sides[0].hand)
    play(s, Move("dive", "Pressure Hull Veteran", depth=DEEP))
    assert len(s.sides[0].hand) == held + 1
