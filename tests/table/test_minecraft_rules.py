"""The rules as the wiki tells them (`src/wiki/minecraft.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import json
import re
from pathlib import Path

from src.cards.minecraft.world import DECKS, KEYWORDS, SPOKEN
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BESIDE, CAVE, FOREST, GROUND, HEALTH, HILLS, OIL
from src.table.guest import GUIDES
from src.wiki import minecraft as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source

ME, FOE = 0, 1
END = ("end",)


def world(*mine: str) -> C.World:
    """A first morning. ``mine`` is in the hand of the side to move, who can pay for anything."""
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
    w.seats[ME].hand = []
    w.seats[ME].mats = [20] * 5
    for i, name in enumerate(mine):
        w.names[f"h{i}"] = name
        w.seats[ME].hand.append(f"h{i}")
    return w


def stand(w: C.World, seat: int, name: str, place: str) -> C.Piece:
    """A card in play since the turn before."""
    m = C.raise_token(w, seat, name, place)
    m.fresh = False
    w.ask = None
    return m


def turn_to(w: C.World, night: bool, seat: int = ME) -> None:
    while C.night(w) != night or w.me != seat:
        C.apply(w, END)


def aims(w: C.World, m: C.Piece) -> set[str]:
    return {a[2] for a in C.legal(w) if a[:2] == ("strike", m.id)}


def steps(w: C.World, m: C.Piece) -> list[tuple]:
    return [a for a in C.legal(w) if a[0] == "step" and a[1] == m.id]


def comes_to(w: C.World, cid: str = "h0") -> set[str]:
    return {a[2] for a in C.legal(w, every=True) if a[:2] == ("play", cid)}


def test_you_as_the_wiki_tells_it():
    w = world()
    wolf = stand(w, FOE, "Zombie", "lane1")
    wolf.tired = True
    C.apply(w, ("hit", HILLS, wolf.id))
    assert wolf.hp == wolf.top - 1 and w.seats[ME].hp == HEALTH - wolf.atk, "it hits back"
    assert not [a for a in C.legal(w) if a[0] in ("mine", "hit")], "you act once"
    stand(w, ME, "Wall", "sq1")
    C.apply(w, END)
    assert "you" in aims(w, wolf)
    was = w.seats[ME].hp
    C.apply(w, ("strike", wolf.id, "you"))
    assert w.seats[ME].hp == was - wolf.atk, "past the wall"

    w = world()
    C.apply(w, ("mine", FOREST))
    stand(w, ME, "Snow Golem", "lane0")
    foe = stand(w, FOE, "Zombie", "lane0")
    C.apply(w, END)
    assert "you" not in aims(w, foe), "a guard stands before you"

    w = world()
    inside = stand(w, FOE, "Zombie", "foe4")
    C.apply(w, ("hit", HILLS, inside.id))
    assert w.seats[ME].out is None


def test_mining_as_the_wiki_tells_it():
    for lane in (FOREST, HILLS, CAVE):
        w = world()
        for depth in (1, 2, 3, 3):
            had = list(w.seats[ME].mats)
            assert ("mine", lane) in C.legal(w)
            C.apply(w, ("mine", lane))
            assert [b - a for a, b in zip(had, w.seats[ME].mats)] == list(GROUND[lane, depth])
            assert w.seats[FOE].depth == [1, 1, 1]
            had = list(w.seats[ME].mats)
            C.apply(w, END), C.apply(w, END)
            assert w.seats[ME].mats == had, "what is not spent is kept"

    w = world()
    helper, other = stand(w, ME, "Steve's Helper", "lane0"), stand(w, ME, "Steve's Helper", "lane0")
    stand(w, FOE, "Zombie", "lane0")
    w.seats[ME].depth[FOREST] = 2
    had = w.seats[ME].mats[0]
    C.apply(w, ("work", helper.id))
    assert w.seats[ME].mats[0] - had == GROUND[FOREST, 2][0] + helper.card.work[0] and w.seats[ME].depth[FOREST] == 2
    assert ("work", other.id) not in C.legal(w) and ("mine", FOREST) not in C.legal(w)


def test_mobs_as_the_wiki_tells_it():
    w = world("Snow Golem", "Snow Golem", "Snow Golem", "Snow Golem", "Snow Golem")
    foe = stand(w, FOE, "Zombie", "lane0")
    C.apply(w, ("play", "h0", "lane0"))
    golem = w.pieces["h0"]
    assert not aims(w, golem) and not steps(w, golem), "not in the turn it comes"
    C.apply(w, END)
    assert aims(w, foe) == {golem.id}, "and it guards at once"
    C.apply(w, END)
    copy = w.copy()
    C.apply(copy, ("step", golem.id, HILLS))
    moved = copy.pieces[golem.id]
    assert not aims(copy, moved) and not steps(copy, moved)
    assert C.can_guard(moved, frozenset()) and moved.lane == HILLS
    C.apply(w, ("strike", golem.id, foe.id))
    assert not C.can_guard(golem, frozenset()) and not steps(w, golem)
    C.apply(w, END)
    assert "base" in aims(w, stand(w, FOE, "Spider", "lane0")), "a tired mob is no guard"
    C.apply(w, END)
    assert C.can_guard(golem, frozenset())
    w.torch = [True] * 3
    for i in range(1, C.LANE_ROOM):
        C.apply(w, ("play", f"h{i}", "lane0"))
    assert "lane0" not in comes_to(w, "h4") and "lane1" in comes_to(w, "h4")
    golem.hp = 1
    C.apply(w, END), C.apply(w, END)
    assert golem.hp == 1


def test_strikes_as_the_wiki_tells_it():
    w = world()
    big = stand(w, ME, "Iron Golem", "lane0")
    small, tired = stand(w, FOE, "Zombie Child", "lane0"), stand(w, FOE, "Zombie", "lane0")
    second = stand(w, FOE, "Zombie Child", "lane0")
    tired.tired = True
    w.torch[FOREST] = True
    front, back = stand(w, FOE, "Torch", "sq0"), stand(w, FOE, "Wall", "sq6")
    assert aims(w, big) == {small.id, second.id}, "any guard, and nothing but a guard"
    C.apply(w, ("strike", big.id, small.id))
    assert small.id not in w.pieces and big.hp == big.top - small.atk, "it hits back though it is destroyed"
    left = big.atk - small.top - front.top
    assert front.id not in w.pieces and back.hp == back.top - left and w.seats[FOE].hp == HEALTH

    w = world()
    big, tired = stand(w, ME, "Iron Golem", "lane0"), stand(w, FOE, "Zombie", "lane0")
    tired.tired, w.torch[FOREST], w.seats[FOE].out = True, True, FOREST
    wall = stand(w, FOE, "Wall", "sq0")
    assert aims(w, big) == {"base", "you", "torch", tired.id}
    for target, hurt in (("you", big.atk), ("base", big.atk - wall.top), (tired.id, 0)):
        copy = w.copy()
        C.apply(copy, ("strike", big.id, target))
        assert HEALTH - copy.seats[FOE].hp == hurt
        assert copy.pieces[big.id].hp == big.top - (tired.atk if target == tired.id else 0)
    w.names["armor"] = "Diamond Armor"
    C.wear(w, FOE, "armor")
    C.apply(w, ("strike", big.id, "you"))
    assert w.seats[FOE].hp == HEALTH - (big.atk - C.card("Diamond Armor").hp)


def test_light_as_the_wiki_tells_it():
    w = world("Snow Golem", "Creeper")
    skies = []
    for _ in range(2 * (C.DAYS + C.NIGHTS)):
        skies.append(C.night(w))
        C.apply(w, END)
    assert skies == [False] * 2 * C.DAYS + [True] * 2 * C.NIGHTS
    assert w.me == ME and not C.night(w)
    assert comes_to(w, "h0") == {"lane0", "lane1"} and comes_to(w, "h1") == {"lane2"}
    helper, creeper = stand(w, ME, "Steve's Helper", "lane0"), stand(w, ME, "Creeper", "lane0")
    turn_to(w, night=True)
    helper.tired = False
    assert ("work", helper.id) not in C.legal(w) and aims(w, helper)
    assert not comes_to(w, "h0")
    open_squares = {p for p in comes_to(w, "h1") if p.startswith("foe")}
    assert open_squares == {f"foe{q}" for q in range(C.SQUARES) if not w.grid[FOE][q]}
    stand(w, FOE, "Torch", "sq4")
    assert {p for p in comes_to(w, "h1") if p.startswith("foe")} == open_squares - {f"foe{q}" for q in (4, *BESIDE[4])}
    stand(w, FOE, "Wall", "sq0")
    assert "foe0" not in comes_to(w, "h1")
    w.torch[FOREST] = True
    assert "lane0" in comes_to(w, "h0") and "lane0" not in comes_to(w, "h1") and ("work", helper.id) in C.legal(w)
    assert C.lane_lit(w, FOREST) and creeper.id in w.pieces, "it stands in the light and nothing happens"

    mine = stand(w, ME, "Snow Golem", "lane0")
    assert "torch" in aims(w, mine)
    guard = stand(w, FOE, "Zombie", "lane0")
    assert "torch" not in aims(w, mine)
    guard.tired = True
    C.apply(w, ("strike", mine.id, "torch"))
    assert not w.torch[FOREST]

    w = world("Lost Soul", "Ratman")
    w.torch[HILLS] = w.torch[CAVE] = True
    stand(w, FOE, "Zombie", "lane2")
    assert not comes_to(w, "h1") and comes_to(w, "h0") == {"lane0", "lane1", "lane2"}
    C.apply(w, ("play", "h0", "lane2"))
    assert w.torch == [False, True, False] and comes_to(w, "h1") == {"lane2"}


def test_the_base_as_the_wiki_tells_it():
    w = world("Creeper")
    turn_to(w, night=True)
    for sq in range(C.SQUARES):
        if not w.grid[FOE][sq] and sq != 4:
            stand(w, FOE, "Wall", f"sq{sq}")
    C.apply(w, ("play", "h0", "foe4"))
    inside = w.pieces["h0"]
    assert not aims(w, inside)
    copy = w.copy()
    C.apply(copy, END)
    assert "sq4" not in C.places(copy, FOE, C.card("Wall"))
    assert ("hit", HILLS, inside.id) in C.legal(copy)
    assert inside.id in aims(copy, stand(copy, FOE, "Snow Golem", "lane1"))
    assert inside.id not in aims(copy, stand(copy, FOE, "Snow Golem", "lane0"))
    turn_to(w, night=False)
    assert inside.id in w.pieces, "the morning does not drive it out"
    assert aims(w, inside) == {"you", *(w.grid[FOE][q] for q in BESIDE[4])}
    C.apply(w, ("strike", inside.id, "you"))
    assert w.seats[FOE].hp == HEALTH - C.card("Creeper").atk

    w = world("Cave Dweller")
    turn_to(w, night=True)
    C.apply(w, ("play", "h0", "foe4"))
    assert "you" in aims(w, w.pieces["h0"]), "a quick one strikes at once"


def test_crafting_as_the_wiki_tells_it():
    w = world()
    w.seats[ME].mats = [2, 4, 2, 0, 0]
    for place in ("sq0", "sq1"):
        C.apply(w, ("craft", "wall", place))
    assert w.pieces[w.grid[ME][0]].hp == C.card("Wall").hp and w.seats[ME].mats == [2, 0, 2, 0, 0]
    places = {a[2] for a in C.legal(w) if a[:2] == ("craft", "torch")}
    assert places == {"lane0", "lane1", "lane2", *(f"sq{q}" for q in range(C.SQUARES) if not w.grid[ME][q])}
    C.apply(w, ("craft", "torch", "lane0"))
    w.seats[ME].mats[0] += 1
    assert "lane0" not in {a[2] for a in C.legal(w) if a[:2] == ("craft", "torch")}
    C.apply(w, ("craft", "sword", None))
    assert C.fist(w, ME) == C.card("Iron Sword").atk and w.seats[ME].mats == [1, 0, 0, 0, 0]
    w.names["best"] = "Diamond Sword"
    C.wear(w, ME, "best")
    assert C.fist(w, ME) == C.card("Diamond Sword").atk and w.seats[ME].gear.count(None) == 2


def test_the_bed_as_the_wiki_tells_it():
    w = world()
    rest = C.bed(w, FOE)
    assert rest.sq == 7 and rest.hp == C.card("Bed").hp
    w.names["armor"] = "Diamond Armor"
    C.wear(w, FOE, "armor")
    C.hurt(w, FOE, HEALTH + 9, straight=True)
    C.apply(w, ("mine", FOREST))
    assert w.over is None and w.seats[FOE].hp == HEALTH and C.bed(w, FOE) is None and C.armor(w, FOE) == 0
    both = w.copy()
    C.hurt(w, FOE, HEALTH)
    C._settle(w)
    assert w.over == ME
    C.destroy(both, C.bed(both, ME))
    C.hurt(both, FOE, HEALTH), C.hurt(both, ME, HEALTH)
    C._settle(both)
    assert both.over == 2, "nobody wins"

    w = world()
    C.oil(w, FOE, OIL)
    C._settle(w)
    assert w.over == ME and C.bed(w, FOE) is not None

    w = world()
    w.seats[ME].library = ()
    C.apply(w, END), C.apply(w, END)
    assert w.over is None and w.seats[ME].hp == HEALTH


def test_a_turn_as_the_wiki_tells_it():
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
    assert len(w.seats[ME].hand) == C.HAND == 5
    assert [b - a for a, b in zip(w.seats[ME].mats, w.seats[FOE].mats)] == [1, 1, 0, 0, 0]
    C.apply(w, END)
    assert len(w.seats[FOE].hand) == C.HAND + 1
    s = w.seats[ME]
    s.hand += [f"x{i}" for i in range(C.HAND_LIMIT - len(s.hand))]
    w.names.update({f"x{i}": "Torch" for i in range(C.HAND_LIMIT)})
    left = len(s.library)
    C.apply(w, END)
    assert len(s.hand) == C.HAND_LIMIT and len(s.library) == left

    w = world()
    stand(w, ME, "Chest", "sq0"), stand(w, ME, "Village Watchtower", "sq1")
    foe = stand(w, FOE, "Zombie", "lane1")
    held = len(w.seats[ME].hand)
    C.apply(w, END)
    assert foe.hp < foe.top and len(w.seats[ME].hand) == held
    C.apply(w, END)
    assert len(w.seats[ME].hand) == held + 2  # the turn's card, and the Chest's


def test_what_hangs_on_a_turn_is_told_without_a_word_of_the_day():
    """There is a sun and a moon on the screen: "each evening" was read as once a nightfall."""
    hour = re.compile(r"\b(morning|evening|noon|dawn|dusk|daybreak|nightfall|sunrise|sunset|day|night)s?\b", re.I)
    assert not {c.name: c.text for c in C.CARDS.values() if (c.turn_begins or c.turn_ends) and hour.search(c.text)}
    # what the cards call daybreak and nightfall has no second name anywhere a player or an AI reads; `also` is what one may type to find it
    def read(x):
        return " ".join(read(v) for k, v in x.items() if k != "also") if isinstance(x, dict) else " ".join(map(read, x)) if isinstance(x, list) else str(x)
    told = {c.name: c.text for c in C.CARDS.values()} | {"the wiki": read(wiki.build().model_dump())}
    told |= {page.name: page.read_text() for page in (GUIDES / "minecraft").glob("*.md")}
    assert not [name for name, text in told.items() if re.search(r"\b(morning|evening)s?\b", text, re.I)]


def test_the_keywords_do_what_they_say():
    # Flies, Reach, Ranged
    w = world()
    archer, flier = stand(w, ME, "Skeleton Archer", "lane0"), stand(w, ME, "Whispering Wraith", "lane0")
    ground = stand(w, FOE, "Zombie", "lane0")
    assert "base" in aims(w, flier)
    C.apply(w, ("strike", archer.id, ground.id))
    assert archer.hp == archer.top
    reach = stand(w, FOE, "Snow Golem", "lane0")
    assert aims(w, flier) == {reach.id}

    # Climbs, Digs
    for name, walls in (("Spider", 2), ("Creeper", 0)):
        w = world()
        m = stand(w, ME, name, "lane0")
        stand(w, FOE, "Wall", "sq0"), stand(w, FOE, "Wall", "sq3")
        C.apply(w, ("strike", m.id, "base"))
        assert sum(1 for p in w.pieces.values() if p.card.name == "Wall") == walls
        assert w.seats[FOE].hp == HEALTH - m.card.atk

    # Oil, Burns, Quick, Glows
    w = world("Cave Dweller")
    m = stand(w, ME, "Compleated Steve", "lane0")
    C.apply(w, ("strike", m.id, "base"))
    assert w.seats[FOE].oil == m.card.atk
    C.apply(w, ("play", "h0", "lane2"))
    assert aims(w, w.pieces["h0"])
    burnt, safe = stand(w, ME, "Zombie", "lane0"), stand(w, ME, "Zombie", "lane2")
    turn_to(w, night=True)
    stand(w, ME, "Furnace", "sq4")
    assert [C.square_lit(w, ME, q) for q in range(C.SQUARES)] == [q in (4, *BESIDE[4]) for q in range(C.SQUARES)]
    assert burnt.id in w.pieces
    turn_to(w, night=False)
    assert burnt.id not in w.pieces and safe.id in w.pieces

    # Tired, Frozen, Graveyard
    w = world("Strip Mine")
    golem, held = stand(w, ME, "Snow Golem", "lane0"), stand(w, FOE, "Ravager", "lane0")
    held.hp = held.top = 9
    C.apply(w, ("strike", golem.id, held.id))
    assert golem.tired and held.tired and not steps(w, golem) and not aims(w, golem)
    C.apply(w, END)
    assert held.tired and not aims(w, held)  # through its own next turn
    C.apply(w, END)
    assert held.tired and not golem.tired
    C.apply(w, END)
    assert not held.tired
    turn_to(w, night=C.night(w), seat=ME)
    C.apply(w, ("play", "h0", None))
    C.destroy(w, golem)
    assert w.seats[ME].grave == ["h0", golem.id]


def test_the_signs_as_the_wiki_tells_it():
    """Every sign the table can draw is told: `signs.tsx` draws them all (World.test.tsx holds it to that), the wiki names each once."""
    says = " ".join(next(s for s in wiki.build().manual if s.id == "signs").paragraphs)
    told, drawn = re.findall(r"\{(\w+)\}", says), re.findall(r"^  (\w+): \(\) =>", client_source("games/minecraft/signs.tsx"), re.M)
    assert sorted(told) == sorted(drawn) and set(C.MATERIALS) <= set(told)
    can = {name for key, (name, _) in KEYWORDS.items() if key != "bed"}
    assert can == set(re.findall(r"\{\w+\}(\w+)", says)) & can == {k for keys in wiki.signs().values() for k in keys}, "each keyword beside its sign"
    w = world()
    assert C.sleepless(w, ME) is None
    stand(w, FOE, "Sleep-Stealer", "foe4")
    assert C.sleepless(w, ME) is not None


def test_the_wiki_shows_every_card_and_says_what_the_board_says():
    page = wiki.build()
    assert proof_faults(page) == []
    root = Path(__file__).parents[2] / "frontend"
    words = json.loads(client_source("games/minecraft/words.json"))
    assert words == {"keywords": dict(KEYWORDS.values()), "spoken": {**SPOKEN, **{term: says for term, says, _ in wiki.WORDS}}, "mined": wiki.mined(), "signs": wiki.signs(), "decks": {name: list(dict.fromkeys(cards)) for name, cards in DECKS.items()}}
    for art in [c.art for c in page.cards] + [d.art for d in page.decks]:
        assert (root / "public" / art.lstrip("/")).is_file(), art
