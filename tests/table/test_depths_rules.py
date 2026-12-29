"""The rules of Depths as the wiki tells them (`src/wiki/depths.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import json
import re

from src.cards.depths.fleets import CARDS, FLEETS, KEYWORDS
from src.engine import depths_core as C
from src.engine.depths_core import CRUSH, DEEP, MID, PERISCOPE, SURFACE, Move
from src.wiki import depths as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.table.depths_sea import END, fires, sea


def kinds(s: C.Sea, id: str) -> set[str]:
    """What can be done with this boat or card now."""
    return {m.kind for m in C.moves(s) if m.source == id}


def test_the_wiki_is_whole_and_says_what_the_board_says():
    page = wiki.build()
    assert proof_faults(page) == []
    met = {card.name for fleet in FLEETS.values() for card in (*fleet.cards, fleet.flagship)}
    assert {c.key.name for c in page.cards} == met | {"Drone"}, "what one can meet, and no card that has left its fleet"
    terms, words = (json.loads(client_source(f"games/depths/{name}.json")) for name in ("terms", "words"))
    assert terms == dict(KEYWORDS.values())
    assert {**words, **terms} == {g.term: g.sentence for g in page.glossary}, "a word touched on the board says what it says here"


def test_dark_and_seen_as_the_wiki_tells_it():
    s = sea({"Hammerhead": MID}, {"Triton": DEEP, "Pack Leader": CRUSH, "Wolf Cub": MID})
    triton = s.boats["Triton"]
    assert not s.seen(triton) and not triton.known and "Triton" not in fires(s, "Hammerhead")
    assert s.boats["Pack Leader"].known and not s.seen(s.boats["Pack Leader"])
    assert s.price(triton) == DEEP - s.light
    C.do(s, Move("look", targets=("Triton",)))
    assert s.seen(triton) and "Triton" in fires(s, "Hammerhead")
    C.do(s, END)
    s.shift_to(triton, CRUSH)
    assert not s.seen(triton) and triton.known
    triton.moved = False
    assert kinds(s, "Triton") == {"rise"}, "it lies as deep as it can"
    s.shift_to(s.boats["Wolf Cub"], DEEP)
    s.shift = CRUSH
    s.relight()
    assert s.seen(s.boats["Wolf Cub"]), "a dive that ends in the light hides nothing"


def test_the_light_as_the_wiki_tells_it():
    s = sea({"Triton": CRUSH}, {"Hammerhead": PERISCOPE})
    price = s.price(s.boats["Hammerhead"]), s.price(s.boats["Triton"])
    seen = {}
    while s.light < CRUSH:
        C.do(s, END)
        seen.setdefault(s.light, s.round)
    assert seen == {depth: depth * C.LIGHT_EVERY + 1 for depth in seen} and s.round == wiki.constants()["ALL_LIT"]
    assert all(s.seen(b) for b in s.boats.values()) and s.price(s.boats["Triton"]) < price[1]
    s = sea(hand=("Nightfall",))
    s.shift = 1
    s.relight()
    C.do(s, Move("play", "Nightfall"))
    assert s.light == SURFACE
    for n in range(C.ROOM):
        s.put(0, CARDS["Wolf Cub"], DEEP, f"w{n}")
    assert not s.has_room(0, DEEP) and s.has_room(1, DEEP)


def test_a_turn_as_the_wiki_tells_it():
    s = sea({"Hammerhead": MID}, torpedoes=0, sonar=0)
    me = s.sides[0]
    s.boats["Hammerhead"].loaded = False
    held, deck = len(me.hand), len(me.library)
    C.do(s, END), C.do(s, END)
    assert (me.torpedoes, me.sonar, len(me.hand)) == (C.TORPEDOES, C.SONAR, held + 1) and s.boats["Hammerhead"].loaded
    for _ in range(12):
        C.do(s, END), C.do(s, END)
    assert (me.torpedoes, me.sonar, len(me.hand)) == (C.CAP, C.CAP, C.HAND_FULL)
    assert len(me.library) == deck - C.HAND_FULL, "a full hand draws nothing"
    me.library.clear()
    me.hand.pop()
    C.do(s, END), C.do(s, END)
    assert len(me.hand) == C.HAND_FULL - 1 and s.winner is None


def test_boats_and_orders_as_the_wiki_tells_it():
    s = sea(hand=("Hammerhead", "Pack Leader", "Wolfpack Doctrine", "Chart Plot", "Heavy Torpedo", "Sea Scout", "Magnetic Mine"))
    s.boats["f1"].found = s.boats["f1"].known = True
    C.do(s, Move("launch", "Hammerhead", depth=MID))
    boat = s.boats["Hammerhead"]
    assert not s.seen(boat) and not boat.known and not kinds(s, "Hammerhead"), "it does nothing this turn"
    C.do(s, Move("launch", "Pack Leader", depth=SURFACE))
    assert s.seen(s.boats["Pack Leader"])
    C.do(s, Move("play", "Wolfpack Doctrine"))
    s.sides[0].torpedoes = C.CAP
    C.do(s, Move("play", "Chart Plot"))
    assert [h.id for h in s.sides[0].standing] == ["Wolfpack Doctrine"] and s.sides[0].wreck[-1].id == "Chart Plot"
    C.do(s, Move("launch", "Magnetic Mine", depth=DEEP))
    assert Move("launch", "Sea Scout", depth=DEEP) in C.moves(s), "nobody is dark, and it can be launched all the same"
    C.do(s, Move("launch", "Sea Scout", depth=DEEP))
    s.hide(s.boats["f1"])
    assert "play" not in kinds(s, "Heavy Torpedo"), "it sees nobody to hit"
    C.do(s, END)
    s.boats["f1"].loaded = True
    s.sides[1].sonar = C.CAP
    C.do(s, Move("look", targets=("Magnetic Mine",)))
    assert "Magnetic Mine" in fires(s, "f1")
    C.do(s, END)
    assert {"fire", "dive", "rise"} & kinds(s, "Hammerhead") and not kinds(s, "Magnetic Mine")


def test_rising_and_diving_as_the_wiki_tells_it():
    s = sea({"Hammerhead": MID, "Coastal Raider": PERISCOPE}, {"Bathyscaphe": MID}, sonar=1)
    boat = s.boats["Hammerhead"]
    s.find(s.boats["Bathyscaphe"])
    s.boats["Bathyscaphe"].loaded = s.boats["f1"].loaded = False
    assert kinds(s, "Coastal Raider") == {"fire", "rise"}, "its card says how deep it goes"
    C.do(s, Move("fire", "Hammerhead", ("Bathyscaphe",)))
    assert s.seen(boat)
    C.do(s, Move("dive", "Hammerhead", depth=DEEP))
    assert not s.seen(boat) and s.sides[0].sonar == 0 and not kinds(s, "Hammerhead")
    s.find(boat)
    boat.moved = False
    C.do(s, Move("rise", "Hammerhead", depth=MID))
    assert s.seen(boat) and s.sides[0].sonar == 0


def test_firing_as_the_wiki_tells_it():
    s = sea({"Hammerhead": PERISCOPE, "Sea Scout": PERISCOPE}, {"Bathyscaphe": DEEP}, hand=("Pack Runner",))
    prey = s.boats["Bathyscaphe"]
    s.find(prey)
    prey.loaded = s.boats["f1"].loaded = False
    assert "Bathyscaphe" not in fires(s, "Sea Scout"), "the distance takes all of its power"
    C.do(s, Move("fire", "Hammerhead", ("Bathyscaphe",)))
    assert prey.damage == CARDS["Hammerhead"].power - (DEEP - PERISCOPE) and not fires(s, "Hammerhead")
    C.do(s, Move("launch", "Pack Runner", depth=DEEP))
    assert fires(s, "Pack Runner") == {"Bathyscaphe"}
    was = prey.damage
    C.do(s, END), C.do(s, END)
    assert prey.damage == was and fires(s, "Hammerhead")


def test_guarding_as_the_wiki_tells_it():
    def attack(shooter: str = "Hammerhead", dark: bool = False, sonar: int = C.CAP) -> C.Sea:
        s = sea({shooter: PERISCOPE}, {"Triton": DEEP, "Pressure Hull Veteran": MID, "Black Demon": CRUSH, "Shadow Vector": MID})
        s.find(s.boats["Triton"])
        s.boats["f1"].loaded = s.boats["Shadow Vector"].loaded = False
        s.sides[1].sonar = sonar
        C.do(s, Move("fire", shooter, ("Triton",), dark=dark))
        return s

    s = attack()
    assert {m.source for m in C.moves(s) if m.kind == "guard"} == {"Triton", "Pressure Hull Veteran"}
    C.do(s, Move("guard", "Triton", ("Hammerhead",)))
    assert s.boats["Triton"].damage == CARDS["Hammerhead"].power - 2 and s.shot is None
    s = attack()
    guard = s.boats["Pressure Hull Veteran"]
    assert not s.seen(guard)
    C.do(s, Move("guard", guard.id, ("Hammerhead",)))
    assert (guard.damage, s.boats["Hammerhead"].damage) == (CARDS["Hammerhead"].power - 1, guard.card.power - 1)
    assert s.seen(guard) and not guard.loaded and s.shot is None and C.to_move(s) == 0
    s = attack("Stalker", dark=True)
    assert {m.kind for m in C.moves(s)} == {"look", "let"}
    C.do(s, Move("look", targets=("Stalker",)))
    assert "guard" in {m.kind for m in C.moves(s)}
    assert attack("Stalker", dark=True, sonar=0).shot is None, "who cannot pay to look is not asked"
    s = sea({"Old Campaigner": MID}, {"Bathyscaphe": MID})
    s.boats["f0"].loaded = s.boats["f1"].loaded = False
    for boat in ("Old Campaigner", "Bathyscaphe"):
        s.find(s.boats[boat])
    fired = s.copy()
    had = s.sides[0].torpedoes = fired.sides[0].torpedoes = 0
    C.do(fired, Move("fire", "Old Campaigner", ("Bathyscaphe",)))
    assert fired.sides[0].torpedoes == had + 1 and fired.shot is None, "it has no power to fire back with: nobody is asked"
    s.active, s.boats["Shadow Vector"] = 1, C.Boat("Shadow Vector", CARDS["Shadow Vector"], 1, MID)
    C.do(s, Move("fire", "Shadow Vector", ("Old Campaigner",)))
    C.do(s, Move("guard", "Old Campaigner", ("Shadow Vector",)))
    assert s.boats["Shadow Vector"].damage == CARDS["Old Campaigner"].power and s.sides[0].torpedoes == had


def test_winning_as_the_wiki_tells_it():
    s = sea({"Hammerhead": MID})
    for flag in (s.boats["f0"], s.boats["f1"]):
        assert flag.known and not s.seen(flag) and flag.depth == C.FLAG_STARTS
        flag.damage = flag.card.hull - 1
    assert kinds(s, "f0") == {"dive", "rise"}
    s.find(s.boats["f1"])
    assert fires(s, "f0") == {"f1"}
    at_once = s.copy()
    C.do(at_once, Move("fire", "f0", ("f1",)))
    assert at_once.winner == 0, "it is lost whatever f1 fires back: nobody is asked"
    s.put(1, CARDS["Deep Lurker"], MID, "Deep Lurker")
    s.find(s.boats["Deep Lurker"])
    C.do(s, Move("fire", "f0", ("Deep Lurker",)))
    C.do(s, Move("guard", "f1", ("f0",)))
    assert s.winner == 0 and s.boats["f1"].left <= 0 < s.boats["f0"].left, "the shot that ends the match is the last"


def test_the_start_as_the_wiki_tells_it():
    s = C.new_sea((FLEETS["wolfpack"], FLEETS["deep"]), 3)
    first, second = s.sides
    assert (len(first.hand), len(second.hand)) == (C.HAND + 1, C.HAND + C.SECOND_CARDS), "the first has drawn for its turn"
    assert (second.torpedoes, second.sonar) == (C.SECOND_TORPEDOES, C.SECOND_SONAR)
    assert {len(f.cards) for f in FLEETS.values()} == {wiki.constants()["DECK"]}


def test_the_signs_as_the_wiki_tells_it():
    """Every sign the table can draw is explained, and none that it cannot."""
    source, page = client_source("games/depths/signs.tsx"), wiki.build()
    table = source[source.index("const SIGNS"):]
    drawn = re.findall(r"^  (\w+): \(", table[:table.index("\n};")], re.M)
    told = " ".join(next(s for s in page.manual if s.id == "signs").paragraphs)
    assert sorted(set(re.findall(r"\{(\w+)", told))) == sorted(drawn)
    assert re.findall(r"\{pennant:(\d)\}(\w+)", told) == [(str(d), name) for d, name in enumerate(C.DEPTH_NAMES) if d]
    links = {word.lower() for g in page.glossary for word in g.term.split()}
    assert not links & set(drawn), "the page makes a link of each of its words, also in the middle of a sign's name"


def test_the_words_on_boats_as_the_wiki_tells_it():
    s = sea({"Wolf Cub": MID, "Snorkel Boat": MID, "Deep Lurker": DEEP, "Escort Frigate": SURFACE, "Hammerhead": MID}, {"Triton": CRUSH})
    power = lambda name: s.power(s.boats[name])
    triton = s.boats["Triton"]
    assert power("Deep Lurker") == CARDS["Deep Lurker"].power + DEEP
    assert power("Snorkel Boat") == CARDS["Snorkel Boat"].power + C.AMBUSH
    s.find(s.boats["Snorkel Boat"])
    assert power("Snorkel Boat") == CARDS["Snorkel Boat"].power
    assert s.reach(s.boats["Escort Frigate"], CRUSH) == power("Escort Frigate"), "Homing"
    s.find(triton)
    triton.damage, triton.loaded, s.boats["f1"].loaded = triton.card.hull - 1, False, False
    was = power("Wolf Cub")
    C.do(s, Move("fire", "Hammerhead", ("Triton",)))
    assert power("Wolf Cub") == was + 1, "Pack"
    assert s.boats["f1"].damage == CARDS["Hammerhead"].power - (CRUSH - MID) - 1, "Ram"
    C.do(s, END)
    s.boats["f1"].depth = CRUSH
    s.boats["f1"].extra = 3
    s.find(s.boats["f0"])
    s.put(0, CARDS["Patrol Bomber"], SURFACE, "Patrol Bomber")
    s.put(0, CARDS["Bathyscaphe"], DEEP, "Bathyscaphe")
    C.do(s, Move("fire", "f1", ("f0",)))
    ways = {m.source for m in C.moves(s) if m.kind == "guard"}
    assert "Escort Frigate" in ways and "Bathyscaphe" in ways and "Patrol Bomber" not in ways, "Cover, Escort, Aircraft"
    C.do(s, Move("guard", "Bathyscaphe", ("f1",)))
    assert s.boats["Bathyscaphe"].loaded, "Escort"
