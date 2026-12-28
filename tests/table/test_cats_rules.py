"""The rules of Cats: a place, a breed, a cat and a head do what their words say. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
import re

import pytest

from src.ai.cat_house.port import PORT, covered
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from tests.client import client_source
from tests.table.cats_house import CALM, PLACE, Table, any_match, cats, fight, played


# The rule of the game: the bigger number takes both cats home, a tie goes to the lead, then the other side leads. The couch helps every cat that is
# played and gives no points; more at the bowl than it holds are sick, and well again as soon as few enough eat there.
def test_a_round_and_the_three_places():
    t = played("sneaky:7", "scrappy:5", "bowl")
    assert t.at(0, "bowl") == {"sneaky:7", "scrappy:5"} and t.scores == (2 * E.BOWL_POINTS, 0) and t.h.leader == 1
    assert [fight("sneaky:5", f"scrappy:{n}") for n in (4, 5, 6)] == [0, 0, 1]
    couch = f"{CALM}@couch"
    assert fight("sneaky:5", "sneaky:6", lies=couch) == 0 and fight("sneaky:6", "sneaky:6", their_lies=couch) == 1
    assert Table(lies=couch + " sneaky:1@sunbeam sneaky:2@bowl").scores == (E.SUN_POINTS + E.BOWL_POINTS, 0)
    full = Table("sneaky:5", "sneaky:4", lies=cats(E.BOWL_HOLDS, "bowl"))
    assert full.scores[0] == E.BOWL_POINTS * E.BOWL_HOLDS and not E.sick(full.h, 0)
    full.lead("sneaky:5", "bowl").answer("sneaky:4")
    assert E.sick(full.h, 0) and full.scores[0] == E.SICK_POINTS * (E.BOWL_HOLDS + 2)
    for _ in range(2):
        full.h.leave(full.h.lie[0][E.BOWL][0], 0, E.BOWL, sent_by=full.h.lie[0][E.BOWL][-1])
    assert not E.sick(full.h, 0) and full.scores[0] == E.BOWL_POINTS * E.BOWL_HOLDS


# So many rounds, one cat more in a hand than there are rounds, and new ones after half of them: the last cat of a hand is still a choice.
def test_nobody_is_ever_down_to_one_cat():
    h, rng, rounds = any_match(7), random.Random(7), []
    while h.phase != E.OVER:
        if h.phase == E.LEAD:
            rounds.append(h.round)
            assert min(map(len, h.hand)) >= 2 or not h.library[0]
        E.play(h, rng.choice(E.legal(h)))
    assert rounds == list(range(1, E.ROUNDS + 1))


# A Sleek cat is better when it leads, a Fluffy one comes home when it loses, a Scrappy lead turns the numbers round, a Sneaky lead is not seen.
def test_the_four_breeds():
    assert [fight("sleek:5", f"sneaky:{5 + E.SLEEK_LEADS + n}") for n in (0, 1)] == [0, 1] and fight("sneaky:6", "sleek:5") == 0
    for lead, answer, side in (("fluffy:3", "sneaky:6", 0), ("sneaky:6", "fluffy:3", 1)):
        t = played(lead, answer)
        assert t.at(side, "sunbeam") == {"fluffy:3"} and t.at(1 - side, "sunbeam") == {"sneaky:6"}
    assert fight("scrappy:1", "sneaky:9") == 0 and fight("scrappy:9", "sneaky:1") == 1 and fight("sneaky:9", "scrappy:1") == 0
    assert fight("scrappy:3", "sneaky:4", lies=cats(2, "couch")) == 1, "its own couch is in the way"
    t = Table("sneaky:5 sleek:5", "sneaky:7 fluffy:9", later=("sneaky:2", "fluffy:7")).lead("sneaky:5", "couch")
    view = PORT.view(t.h, "p2").data
    assert view["covered"] and view["lead"] is None and view["place"] == "couch"
    dealt = set()
    for seed in range(20):
        world = t.h.copy()
        E.redeal(world, 1, random.Random(seed))
        dealt.add(world.cats[world.trick.lead].key)
    assert dealt == {"sneaky:5", "sneaky:2"}, "only a Sneaky cat can lie under it, and it may be either"


def says(key: str) -> list[int]:
    """The numbers in the words of a cat or a head."""
    return [int(n) for n in re.findall(r"\d+", (CATS[key].power if key in CATS else HEADS[key]).text)]


def score(lies: str = "", their_lies: str = "", side: int = 0, **more) -> int:
    return Table(lies=lies, their_lies=their_lies, **more).scores[side]


def beats(key: str, leads: bool = True, **more) -> int:
    """The biggest plain number the cat beats in the sunbeam."""
    return max((n for n in range(30) if (fight(key, f"sneaky:{n}", **more) == 0 if leads else fight(f"sneaky:{n}", key, **more) == 1)), default=-1)


def hand(t: Table, side: int) -> set[str]:
    return {t.h.cats[c].key for c in t.h.hand[side]}


SUN, BOWL, HOLDS = E.SUN_POINTS, E.BOWL_POINTS, E.BOWL_HOLDS
FOUR = cats(HOLDS, "bowl")
EVERY_CAT = {
    "bartholomew": lambda: played("bartholomew", "sneaky:1", later=("sneaky:3", "")).at(0, "sunbeam") == {"bartholomew", "sneaky:1", "sneaky:3"},
    "brigadier": lambda: fight("shadowloaf", "brigadier") == 1 and "brigadier" in played("knives", "brigadier").at(1, "sunbeam"),
    "landlord": lambda: score("landlord@bowl", cats(2, "couch")) == BOWL + 2 * says("landlord")[0],
    "whiskers": lambda: (t := played("whiskers", "sneaky:1", "couch")).h.phase == E.PLACE and E.to_move(t.h) == 0 and (E.play(t.h, E.BOWL), t.at(0, "bowl"))[1] == {"whiskers", "sneaky:1"},
    "primadonna": lambda: played("primadonna", "sneaky:1").h.leader == 0 and played("sneaky:1", "primadonna").h.leader == 1,
    "duchess": lambda: played("duchess", "sneaky:1", "couch", lies="sneaky:2@bowl").choose("sneaky:2", "sunbeam").at(0, "sunbeam") == {"sneaky:2"},
    "mittens": lambda: score("mittens@couch sneaky:2@couch") == 2 * says("mittens")[0] and score("mittens@bowl sneaky:2@couch") == BOWL,
    "crumpet": lambda: played("sneaky:9", "crumpet").at(1, "couch") == played("sneaky:1", "crumpet").at(1, "couch") == {"crumpet"},
    "tufts": lambda: played("sneaky:9", "tufts", "couch").scores == (0, says("tufts")[0]),
    "tabitha": lambda: score("tabitha@couch") == says("tabitha")[0],
    "pomf": lambda: played("pomf", "sneaky:1", lies=cats(2, "sunbeam")).h.bonus[0] == 2 * says("pomf")[0],
    "snuggles": lambda: E.holds(Table(lies="snuggles@bowl").h, 0) == HOLDS + says("snuggles")[0],
    "biscuit": lambda: played("biscuit", "sneaky:1").h.next == [says("biscuit")[0], 0],
    "ottoman": lambda: E.couch(Table(lies="ottoman@couch").h, 0) == says("ottoman")[0],
    "pillow": lambda: beats("pillow", their_lies="sneaky:1@sunbeam") == beats("pillow") + says("pillow")[0],
    "loafington": lambda: [score("loafington@sunbeam " + cats(n - 1, "sunbeam")) for n in (3, says("loafington")[0])] == [3 * SUN, 4 * (SUN + says("loafington")[1])],
    "cinnamon": lambda: score("cinnamon@bowl " + FOUR) == says("cinnamon")[0] + HOLDS * E.SICK_POINTS,
    "doctor": lambda: (t := played("doctor", "sneaky:9", "couch", lies=cats(2, "bowl"))).at(0, "sunbeam") == {"sneaky:0", "sneaky:1"} and not t.at(0, "bowl"),
    "marshmallow": lambda: beats("marshmallow", lies=cats(2, "sunbeam")) == beats("marshmallow") + 2 * says("marshmallow")[0],
    "toby": lambda: score("toby@sunbeam") == 2 * SUN and E.sick(Table(lies="toby@bowl " + cats(HOLDS - 1, "bowl")).h, 0),
    "carnage": lambda: (t := played("carnage", "sneaky:1", "couch", lies="sneaky:4@couch", their_lies=cats(2, "couch"))).at(1, "couch") == {"carnage"} and t.at(0, "couch") == {"sneaky:4"},
    "stranger": lambda: beats("sneaky:9", lies="stranger@bowl") == beats("sneaky:9") - says("stranger")[0],
    "eclipse": lambda: score("eclipse@sunbeam sneaky:2@sunbeam") == 2 * (SUN - says("eclipse")[0]),
    "kevin": lambda: (t := played("kevin", "sneaky:1", their_lies="sneaky:2@sunbeam")).at(1, "sunbeam") == {"kevin"} and t.at(1, "bowl") == {"sneaky:1", "sneaky:2"},
    "earl": lambda: (t := played("earl", "sneaky:9", "couch", their_lies=cats(3, "bowl")).choose("earl")).scores == (0, 5 * E.SICK_POINTS) and not t.at(0, "couch"),
    "eduardo": lambda: [fight(f"sneaky:{CATS['eduardo'].number + says('eduardo')[0] + n}", "eduardo") for n in (0, 1)] == [1, 0],
    "mayhem": lambda: (t := played("mayhem", "sneaky:9", lies="sneaky:1@sunbeam", their_lies="sneaky:2@sunbeam")).at(0, "sunbeam") == {"sneaky:2", "mayhem", "sneaky:9"} and t.at(1, "sunbeam") == {"sneaky:1"},
    "hairball": lambda: E.holds(Table(lies="hairball@bowl").h, 0) == HOLDS - says("hairball")[0],
    "phantom": lambda: (t := played("phantom", "sneaky:1")).at(1, "sunbeam") == {"sneaky:1"} and "phantom" in hand(t, 0),
    "garyjunior": lambda: (t := played("garyjunior", "sneaky:3")).h.seen[0] and not t.h.seen[1],
    "unobserved": lambda: PORT.view(Table("unobserved").lead("unobserved", "bowl").h, "p2").data["place"] is None,
    "inkblot": lambda: (t := played("inkblot", "sneaky:1", lies="stranger@couch")).choose("stranger").h.bonus[0] == says("inkblot")[0] and not t.at(0, "couch"),
    "twin": lambda: E.couch((t := Table(lies="twin@sunbeam")).h, 0) == 1 and t.scores[0] == SUN,
    "knives": lambda: (t := played("sneaky:9", "knives", "couch")).at(0, "couch") == {"knives"} and len(t.h.gone) == 1,
    "dinners": lambda: Table(lies="dinners@bowl", their_lies=FOUR).scores == (BOWL, (HOLDS + 1) * E.SICK_POINTS),
    "pancake": lambda: "sneaky:1" in hand(played("pancake", "sneaky:1").choose("sneaky:1"), 0),
    "delilah": lambda: fight("sneaky:5", "sneaky:4", their_lies=cats(2, "couch")) == 1 and fight("sneaky:5", "sneaky:4", their_lies=cats(2, "couch"), lies="delilah@bowl") == 0,
    "burglar": lambda: played("burglar", "sneaky:1", "couch", their_lies="pomf@sunbeam").choose("pomf").at(0, "sunbeam") == {"pomf"},
    "whispertoes": lambda: beats("whispertoes") == says("whispertoes")[0] > beats("whispertoes", leads=False),
    "shadowloaf": lambda: [fight(f"sneaky:{says('shadowloaf')[0] - n}", "shadowloaf") for n in (0, 1)] == [1, 0],
}


# The promise of BRIEF.md (22): a card does what it prints. Each cat once, its numbers read out of its own words; a new cat has to be added here.
def test_every_cat_does_what_its_words_say():
    assert set(EVERY_CAT) == set(CATS)
    assert [key for key, true in EVERY_CAT.items() if not true()] == []


# The same of the cat at the head of each house.
def test_every_head_does_what_its_words_say():
    of = lambda key: {"heads": (key, "nobody")}
    assert E.couch(Table(lies=cats(2, "couch"), **of("karen")).h, 0) == 2 * says("karen")[0]
    t = played("sneaky:5", "sneaky:9", **of("reginald"))
    assert t.at(0, "sunbeam") == {"sneaky:5"} and t.at(1, "sunbeam") == {"sneaky:9"} and played("sneaky:5", "sneaky:9", "bowl", **of("reginald")).at(0, "bowl") == set()
    assert E.holds(Table(**of("mayhem3")).h, 0) == says("mayhem3")[0]
    t = Table("sneaky:4", "sneaky:3", heads=("nobody", "gary")).lead("sneaky:4", "bowl")
    assert t.h.seen[1] and not t.h.seen[0] and not covered(t.h, 1), "nor does the blanket help"
    lost, won = played("sneaky:1", "sneaky:4", **of("greg")).h, played("sneaky:6", "sneaky:4", **of("greg")).h
    assert (lost.leader, lost.next, won.leader, won.next) == (0, [says("greg")[0], 0], 1, [0, 0])
    assert score(cats(2, "sunbeam"), heads=("nobody", "zoomies")) == 2 * says("zoomies")[0]


# 24: Biscuit's gift never came when Loud Kevin, who lay down first, had sent him on: the log said he lay down.
@pytest.mark.parametrize("lead, answer, place, more, true", [
    ("biscuit", "kevin", "couch", {}, lambda t: t.h.next == [3, 0] and t.at(0, "sunbeam") == {"biscuit"}),
    ("doctor", "kevin", "bowl", {"lies": "ottoman@couch"}, lambda t: t.at(0, "sunbeam") == {"kevin"} and t.at(0, "couch") == {"doctor", "ottoman"}),
    ("bartholomew", "sneaky:1", "bowl", {"later": ("doctor", "")}, lambda t: t.at(0, "sunbeam") == {"bartholomew", "sneaky:1", "doctor"}),
])
def test_whoever_lay_down_does_what_it_does_then(lead, answer, place, more, true):
    t = played(lead, answer, place, **more)
    assert true(t), t.h.lie


# What the houses add up as cats come and go is what the cats lying there add up to, with any cats and any heads; and no cat is doubled or lost.
def test_the_books_agree_with_the_room():
    for seed in range(12):
        h, rng = any_match(seed, pool=True), random.Random(seed)
        while h.phase != E.OVER:
            E.play(h, rng.choice(E.legal(h)))
            fresh = h.copy()
            fresh.totals, fresh.lie = [[0] * len(h.totals[0]) for _ in range(2)], [[[], [], []], [[], [], []]]
            for side in (0, 1):
                for cat, place in E.cats_at(h, side):
                    fresh.lay(cat, side, place)
            assert fresh.totals == h.totals
            somewhere = [*h.hand[0], *h.hand[1], *h.library[0], *h.library[1], *h.gone, *(c for s in (0, 1) for c, _ in E.cats_at(h, s))]
            fighting = {c for c in (h.trick.lead, h.trick.answer) if c is not None} - set(somewhere)
            assert len(somewhere) == len(set(somewhere)) == 28 - len(fighting)


# The page keeps some of it for itself: the introduction the numbers of the rules, the door each deck at home with cats of its own, the hand a drawing for
# every sign that stands under a cat.
def test_the_page_shows_the_numbers_the_decks_and_the_signs_there_are():
    rules, homes = (json.loads(client_source(f"games/cats/{file}.json")) for file in ("rules", "door/homes"))
    assert [rules[k] for k in ("rounds", "hand", "couch", "sunbeam", "bowl", "holds", "sick", "leads")] == [
        E.ROUNDS, E.HAND, E.Head.couch_gives, E.SUN_POINTS, E.BOWL_POINTS, E.BOWL_HOLDS, E.SICK_POINTS, E.SLEEK_LEADS]
    assert {name: home["head"] for name, home in homes.items()} == {name: deck.head.key for name, deck in DECKS.items()}
    for name, home in homes.items():
        lie = [k for place in ("couch", "back", "shelf", "sun", "bowl") for k in home[place]]
        assert len(lie) == len(set(lie)) and set(lie) <= {c.key for c in DECKS[name].cats}, name
    says = " ".join(text for of in (*(c.power for c in CATS.values()), *HEADS.values()) for text in (of.says, of.theirs))
    assert set(re.findall(r"\{(\w+)", says)) <= set(re.findall(r"^  (\w+): \(g", client_source("games/cats/paint/marks.ts"), re.M))
