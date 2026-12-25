"""The rules of Minecraft as its wiki tells them (`src/wiki/minecraft.py`), each chapter played on the core: every section of the manual names its test
here. A promise of 2026-12-22, when the wiki was written; what went wrong since stands beside it with its day."""
from __future__ import annotations

import json
import random
import re

import pytest

from src.cards.minecraft.world import DECKS, KEYWORDS, SPOKEN
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BESIDE, CAVE, FOREST, GROUND, HEALTH, HILLS
from src.table.guest import GUIDES
from src.wiki import minecraft as wiki
from tests.client import client_source
from tests.table.minecraft_scene import FOE, ME, MORNING, NIGHT, Scene


def aims(s: Scene, who: str) -> set[str]:
    """What this mob may strike now, by name."""
    called = {pid: said for said, pid in s.at.items()}
    return {called.get(a[2], a[2]) for a in C.legal(s.w) if a[:2] == ("strike", s.id(who))}


def comes_to(s: Scene, name: str) -> set[str]:
    return {a[2] for a in C.legal(s.w, every=True) if a[:2] == ("play", s.id(name))}


def crafts(s: Scene, recipe: str) -> set[str]:
    return {a[2] for a in C.legal(s.w) if a[:2] == ("craft", recipe)}


def test_you_as_the_wiki_tells_it():
    s = Scene(mine="Wall sq1", theirs="Zombie lane1/tired").do("hit 1 > their Zombie")
    zombie = C.card("Zombie")
    assert s.piece("their Zombie").hp == zombie.hp - 1 and s.w.seats[ME].hp == HEALTH - zombie.atk, "it hits back"
    assert not any(a[0] in ("mine", "hit") for a in C.legal(s.w)), "you act once"
    s.do("end; strike their Zombie > you")
    assert s.w.seats[ME].hp == HEALTH - 2 * zombie.atk, "you stand out there, past your wall"
    assert "you" not in aims(Scene(mine="Snow Golem lane0", theirs="Zombie lane0").do("mine 0; end"), "their Zombie"), "a guard stands before you"
    assert not Scene(theirs="Zombie foe4, Spider lane1").do("hit 1 > their Zombie; end").can("strike their Spider > you"), "at home you are not out"


def test_mining_as_the_wiki_tells_it():
    for lane in (FOREST, HILLS, CAVE):
        s = Scene()
        for depth in (1, 2, 3, 3):
            had = list(s.w.seats[ME].mats)
            s.do(f"mine {lane}; end; end")
            assert [b - a for a, b in zip(had, s.w.seats[ME].mats)] == list(GROUND[lane, depth]), "and what is not spent is kept"
        assert s.w.seats[FOE].depth == [1, 1, 1]
    s = Scene(mine="Steve's Helper lane0, Steve's Helper lane0", theirs="Zombie lane0").do("mine 0; end; end")
    had = s.w.seats[ME].mats[0]
    s.do("work Steve's Helper")
    assert s.w.seats[ME].mats[0] - had == GROUND[FOREST, 2][0] + C.card("Steve's Helper").work[0] and s.w.seats[ME].depth[FOREST] == 2
    assert not s.can("work Steve's Helper 2") and not s.can("mine 0"), "a lane is mined once a turn"
    assert not Scene(mine="Steve's Helper lane0").do("step Steve's Helper > 1").can("work Steve's Helper")


def test_mobs_as_the_wiki_tells_it():
    s = Scene(hand=", ".join(["Snow Golem"] * 5), theirs="Zombie lane0").do("play Snow Golem > lane0")
    assert not aims(s, "Snow Golem") and not s.can("step Snow Golem > 1"), "not in the turn it comes"
    assert aims(s.do("end"), "their Zombie") == {"Snow Golem"}, "and it guards at once"
    s.do("end; play Snow Golem 2 > lane0; play Snow Golem 3 > lane0; play Snow Golem 4 > lane0")
    assert comes_to(s, "Snow Golem 5") == {"lane1"}, "a lane holds four"
    s.do("strike Snow Golem > their Zombie")
    hurt = s.piece("Snow Golem").hp
    assert not s.can("step Snow Golem > 1") and s.do("end; end").piece("Snow Golem").hp == hurt < C.card("Snow Golem").hp, "nothing heals by itself"

    s = Scene(mine="Snow Golem lane0", theirs="Zombie lane0, Spider lane1").do("step Snow Golem > 1")
    assert not aims(s, "Snow Golem") and not s.can("step Snow Golem > 2")
    assert aims(s.do("end"), "their Spider") == {"Snow Golem"}, "who only stepped still guards"
    s = Scene(mine="Snow Golem lane0", theirs="Zombie lane0, Spider lane0").do("strike Snow Golem > their Zombie; end")
    assert "base" in aims(s, "their Spider"), "a tired mob is no guard"


def test_strikes_as_the_wiki_tells_it():
    s = Scene(mine="Iron Golem lane0", theirs="Zombie Child lane0, Zombie lane0/tired, Zombie Child lane0, Torch sq0, Wall sq6", torches=(FOREST,))
    assert aims(s, "Iron Golem") == {"their Zombie Child", "their Zombie Child 2"}, "any guard, and nothing but a guard"
    s.do("strike Iron Golem > their Zombie Child")
    golem, child = C.card("Iron Golem"), C.card("Zombie Child")
    assert s.piece("Iron Golem").hp == golem.hp - child.atk, "it hits back though it is destroyed"
    assert not s.piece("their Torch") and s.piece("their Wall").hp == C.card("Wall").hp - (golem.atk - child.hp - 1) and s.w.seats[FOE].hp == HEALTH

    for target, through in (("you", golem.atk), ("base", golem.atk - C.card("Wall").hp), ("their Zombie", 0)):
        for worn in ("", "Diamond Armor"):
            s = Scene(mine="Iron Golem lane0", theirs="Zombie lane0/tired, Wall sq0", torches=(FOREST,), their_gear=worn)
            s.w.seats[FOE].out = FOREST
            assert aims(s, "Iron Golem") == {"base", "you", "torch", "their Zombie"}
            s.do(f"strike Iron Golem > {target}")
            assert HEALTH - s.w.seats[FOE].hp == max(0, through - (C.card(worn).hp if worn else 0))
            assert s.piece("Iron Golem").hp == golem.hp - (C.card("Zombie").atk if "Zombie" in target else 0)


def test_light_as_the_wiki_tells_it():
    s, skies = Scene(), []
    for _ in range(2 * (C.DAYS + C.NIGHTS)):
        skies.append(C.night(s.w))
        s.do("end")
    assert skies == [False] * 2 * C.DAYS + [True] * 2 * C.NIGHTS and not C.night(s.w)
    s = Scene(hand="Snow Golem, Creeper")
    assert comes_to(s, "Snow Golem") == {"lane0", "lane1"} and comes_to(s, "Creeper") == {"lane2"}

    s = Scene(mine="Steve's Helper lane0, Creeper lane0", hand="Snow Golem, Zombie", theirs="Torch sq4, Wall sq0", turn=NIGHT)
    assert not s.can("work Steve's Helper") and aims(s, "Steve's Helper") and not comes_to(s, "Snow Golem")
    assert comes_to(s, "Zombie") == {"lane0", "lane1", "lane2", *(f"foe{q}" for q in range(C.SQUARES) if q not in (0, 4, 7, *BESIDE[4]))}, "off the light of a torch and off what is built"
    s.do("craft torch > lane0")
    assert comes_to(s, "Snow Golem") == {"lane0"} and "lane0" not in comes_to(s, "Zombie") and s.can("work Steve's Helper") and s.piece("Creeper")

    s = Scene(mine="Spider lane2", theirs="Zombie lane2", hand="Lost Soul, Ratman", torches=(HILLS, CAVE))
    assert "torch" not in aims(s, "Spider") and not comes_to(s, "Ratman"), "a guard keeps the torch"
    s.do("play Lost Soul > lane2")
    assert s.w.torch == [False, True, False] and comes_to(s, "Ratman") == {"lane2"}
    assert not Scene(mine="Spider lane2", torches=(CAVE,)).do("strike Spider > torch").w.torch[CAVE]


def test_the_base_as_the_wiki_tells_it():
    s = Scene(hand="Creeper, Cave Dweller", theirs="Wall sq1, Wall sq3, Snow Golem lane0, Snow Golem lane1", turn=NIGHT).do("play Creeper > foe4; play Cave Dweller > foe8")
    assert not aims(s, "Creeper") and "you" in aims(s, "Cave Dweller"), "only a quick one strikes at once"
    s.do("end")
    assert "sq4" not in C.places(s.w, FOE, C.card("Wall")) and s.can("hit 1 > Creeper")
    assert "Creeper" in aims(s, "their Snow Golem 2") and "Creeper" not in aims(s, "their Snow Golem"), "from its own lane"
    s = Scene(mine="Creeper foe4", theirs="Wall sq1, Wall sq3, Chest sq0", turn=MORNING - 1).do("end")
    assert aims(s, "Creeper") == {"you", "their Wall", "their Wall 2", "their Bed"}, "the morning does not drive it out, and it reaches what is beside it"
    assert s.do("strike Creeper > you").w.seats[FOE].hp == HEALTH - C.card("Creeper").atk


def test_crafting_as_the_wiki_tells_it():
    s = Scene(mats="3w4s2i").do("craft wall > sq0; craft wall > sq1")
    assert s.piece("Wall").hp == C.card("Wall").hp and s.w.seats[ME].mats == [3, 0, 2, 0, 0]
    assert crafts(s, "torch") == {"lane0", "lane1", "lane2", *(f"sq{q}" for q in range(2, C.SQUARES) if q != 7)}
    assert "lane0" not in crafts(s.do("craft torch > lane0"), "torch")
    s.do("craft sword")
    assert C.fist(s.w, ME) == C.card("Iron Sword").atk and s.w.seats[ME].mats == [1, 0, 0, 0, 0]
    s = Scene(hand="Diamond Sword").do("craft sword")
    assert not s.can("craft sword"), "there is no second one"
    s.do("play Diamond Sword")
    assert C.fist(s.w, ME) == C.card("Diamond Sword").atk and s.w.seats[ME].gear.count(None) == 2


def test_the_bed_as_the_wiki_tells_it():
    s = Scene(mine="Warden lane0, Warden lane1", their_hp=1, their_gear="Iron Sword", their_mats="3w").do("strike Warden > base")
    them = s.w.seats[FOE]
    assert s.w.over is None and them.hp == HEALTH and not s.piece("their Bed") and them.gear == [None] * 3 and them.mats == [3, 0, 0, 0, 0]
    them.hp = 1
    assert s.do("strike Warden 2 > base").w.over == ME, "once"
    s = Scene(mine="Compleated Steve lane0", their_oil=C.OIL - 2).do("strike Compleated Steve > base")
    assert s.w.over == ME and s.piece("their Bed"), "compleated, Bed or no Bed"
    both = Scene(theirs="Creeper lane0", hp=1, their_oil=C.OIL - 1, mine="Compleated Villager lane0", beds=())
    both.w.seats[FOE].hp = 1
    both.do("end; strike their Creeper > Compleated Villager")
    assert both.w.over == 2, "nobody wins"
    s = Scene()
    s.w.seats[ME].library = ()
    assert s.do("end; end").w.over is None and s.w.seats[ME].hp == HEALTH, "an empty deck does nothing"


def test_a_turn_as_the_wiki_tells_it():
    w = C.new_world((DECKS["builder"], DECKS["raider"]), 3)
    me, foe = w.seats
    assert len(me.hand) == len(foe.hand) == C.HAND and [b - a for a, b in zip(me.mats, foe.mats)] == [1, 1, 0, 0, 0]
    C.apply(w, ("end",))
    assert len(foe.hand) == C.HAND + 1, "a card as the turn begins"
    s = Scene(mine="Chest sq0, Village Watchtower sq1", theirs="Zombie lane1", hand=", ".join(["Chest"] * (C.HAND_LIMIT - 1)))
    left = len(s.w.seats[ME].library)
    s.do("end")
    assert s.piece("their Zombie").hp < C.card("Zombie").hp and len(s.w.seats[ME].library) == left, "the tower as it ends, the Chest as it begins"
    s.do("end")
    assert len(s.w.seats[ME].hand) == C.HAND_LIMIT and len(s.w.seats[ME].library) == left - 1, "no more than ten"


def test_the_keywords_do_what_they_say():
    s = Scene(mine="Skeleton Archer lane0, Whispering Wraith lane0", theirs="Zombie lane0")
    assert "base" in aims(s, "Whispering Wraith"), "Flies"
    assert s.do("strike Skeleton Archer > their Zombie").piece("Skeleton Archer").hp == C.card("Skeleton Archer").hp, "Ranged"
    assert aims(Scene(mine="Whispering Wraith lane0", theirs="Zombie lane0, Snow Golem lane0"), "Whispering Wraith") == {"their Snow Golem"}, "Reach"
    for name, walls in (("Spider", 2), ("Creeper", 0)):  # Climbs, Digs
        s = Scene(mine=f"{name} lane0", theirs="Wall sq0, Wall sq3").do(f"strike {name} > base")
        assert bool(s.piece("their Wall")) + bool(s.piece("their Wall 2")) == walls and s.w.seats[FOE].hp == HEALTH - C.card(name).atk
    s = Scene(mine="Compleated Steve lane0", hand="Cave Dweller, Strip Mine").do("strike Compleated Steve > base; play Cave Dweller > lane2")
    assert s.w.seats[FOE].oil == C.card("Compleated Steve").atk and aims(s, "Cave Dweller"), "Oil and Quick"
    s.do("play Strip Mine")
    assert not aims(s, "Cave Dweller") and [s.w.names[c] for c in s.w.seats[ME].grave] == ["Strip Mine"], "tired, and the Graveyard"
    s = Scene(mine="Zombie lane0, Zombie lane2", theirs="Furnace sq4", turn=MORNING - 1)
    assert [C.square_lit(s.w, FOE, q) for q in range(C.SQUARES)] == [q in (4, *BESIDE[4]) for q in range(C.SQUARES)], "Glows"
    s.do("end")
    assert not s.piece("Zombie") and s.piece("Zombie 2"), "Burns, in the light alone"


def test_the_signs_as_the_wiki_tells_it():
    """Every sign that the table can draw (`signs.tsx`) is told, each once, and each keyword stands beside its sign."""
    says = " ".join(next(s for s in wiki.build().manual if s.id == "signs").paragraphs)
    told, drawn = re.findall(r"\{(\w+)\}", says), re.findall(r"^  (\w+): \(\) =>", client_source("games/minecraft/signs.tsx"), re.M)
    assert sorted(told) == sorted(drawn) and set(C.MATERIALS) <= set(told)
    can = {name for key, (name, _) in KEYWORDS.items() if key != "bed"}
    assert can <= set(re.findall(r"\{\w+\}(\w+)", says)) and can == {k for keys in wiki.signs().values() for k in keys}


# 2026-12-22: a finger on a thing at the table is told the same as the wiki tells of it. `scripts/minecraft-art/words.py` writes the page's words.
def test_the_page_says_what_the_wiki_says():
    said = json.loads(client_source("games/minecraft/words.json"))
    assert said == {"keywords": dict(KEYWORDS.values()), "spoken": {**SPOKEN, **{term: says for term, says, _ in wiki.WORDS}}, "mined": wiki.mined(),
                    "signs": wiki.signs(), "decks": {name: list(dict.fromkeys(cards)) for name, cards in DECKS.items()}}


# Ruling of 2026-12-22: what hangs on a turn is told without a word of the day. "Each evening" was read as once a nightfall.
def test_what_hangs_on_a_turn_is_told_without_a_word_of_the_day():
    hour = re.compile(r"\b(morning|evening|noon|dawn|dusk|daybreak|nightfall|sunrise|sunset|day|night)s?\b", re.I)
    assert not {c.name: c.text for c in C.CARDS.values() if (c.turn_begins or c.turn_ends) and hour.search(c.text)}

    def read(x):  # `also` is what one may type to find a thing
        return " ".join(read(v) for k, v in x.items() if k != "also") if isinstance(x, dict) else " ".join(map(read, x)) if isinstance(x, list) else str(x)
    told = {c.name: c.text for c in C.CARDS.values()} | {"the wiki": read(wiki.build().model_dump())}
    told |= {page.name: page.read_text() for page in (GUIDES / "minecraft").glob("*.md")}
    assert not [name for name, text in told.items() if re.search(r"\b(morning|evening)s?\b", text, re.I)]


# 2026-12-22: Oil is as much as reaches the player. A Crusader's strike of 2 at a player in Diamond Armor left 2 oil and took no health.
@pytest.mark.parametrize("who, oil, more", [("Phyrexian Crusader foe4", 0, 0), ("Compleated Steve foe4", 4, 1)])
def test_armor_keeps_the_oil_off_as_well_as_the_blow(who, oil, more):
    s = Scene(mine=who, their_gear="Diamond Armor", their_oil=oil).do(f"strike {who[:-5]} > you")
    assert (HEALTH - s.w.seats[FOE].hp, s.w.seats[FOE].oil - oil) == (more, more)


# A promise: a match ends, whatever is played, and what the preview and the computer try on a copy never touches the match.
@pytest.mark.parametrize("mine", DECKS)
def test_any_moves_play_a_match_and_a_copy_is_a_match_of_its_own(mine):
    rng = random.Random(mine)
    w = C.new_world((DECKS[mine], DECKS[rng.choice(list(DECKS))]), rng.getrandbits(32))
    told = lambda w: [(p.id, p.hp, p.lane, p.sq) for p in w.pieces.values()] + [(s.hp, s.mats, s.hand) for s in w.seats]  # noqa: E731
    for _ in range(600):
        if w.over is not None:
            break
        act, fork, before = rng.choice(C.legal(w)), w.copy(), str(told(w))
        C.apply(fork, act)
        assert str(told(w)) == before
        C.apply(w, act)
        assert told(fork) == told(w)
