"""What the wiki and the introduction of Cats say, played: one test for each section of the manual, its small questions
with it."""
from __future__ import annotations

import json
import random
import re
from pathlib import Path

from test_cat_house import CATS_TABLE, PLACE, Table, fight

from src.ai.cat_house.port import PORT, covered
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from src.wiki import cats as wiki
from src.wiki.checks import proof_faults

SCREEN = Path(__file__).parents[3] / "frontend/src/table/games/cats"
FULL = " ".join(f"sneaky:{i}@bowl" for i in range(E.BOWL_HOLDS))


def test_a_round_as_the_wiki_tells_it():
    t = Table("sneaky:7 sneaky:0", "sneaky:5 sneaky:1").trick("sneaky:7", "sunbeam", "sneaky:5")
    assert t.at(0, "sunbeam") == {"sneaky:7", "sneaky:5"} and t.h.leader == 1
    assert fight("sneaky:5", "scrappy:5") == 0  # the same number: who led wins
    t = Table("sneaky:3", "sneaky:9 sneaky:1")
    E.play(t.h, 4 * t.cat("sneaky:3", 0) + PLACE["bowl"])
    assert E.PASS not in E.legal(t.h) and len(E.legal(t.h)) == 2
    low = Table("sleek:3", "sneaky:9 sneaky:1")
    E.play(low.h, 4 * low.cat("sleek:3", 0) + PLACE["bowl"])
    assert sorted(m["wins"] for m in CATS_TABLE._marks(low.h, 1).values()) == [False, True]  # who would lose lies down (Stage.tsx)
    end = Table("sneaky:3", "sneaky:2", round=E.ROUNDS).trick("sneaky:3", "couch", "sneaky:2").h
    assert end.phase == E.OVER and PORT.outcome(end).winner is None  # nobody has a point


def test_the_places_as_the_wiki_tells_it():
    one_better = dict(lies="sneaky:0@couch")
    assert fight("sneaky:5", "sneaky:6") == 1 and fight("sneaky:5", "sneaky:6", **one_better) == 0
    assert fight("sneaky:6", "sneaky:6", their_lies="sneaky:0@couch") == 1  # the couch helps an answer too
    assert Table("sneaky:5", "sneaky:4", lies="sneaky:0@couch").scores == (0, 0)
    assert Table("sneaky:5", "sneaky:4", lies="sneaky:0@sunbeam sneaky:1@sunbeam sneaky:2@bowl").scores[0] == 2 * E.SUN_POINTS + E.BOWL_POINTS
    t = Table("sneaky:5", "sneaky:5").trick("sneaky:5", "couch", "sneaky:5")
    assert t.h.trick is not None and E.couch(t.h, 0) == 2


def test_too_many_at_the_bowl_as_the_wiki_tells_it():
    full = Table("sneaky:1", "sneaky:9", their_lies=FULL)
    assert full.scores[1] == wiki.constants()["FULL"]
    full.trick("sneaky:1", "bowl", "sneaky:9")
    assert E.sick(full.h, 1) and full.scores[1] == E.SICK_POINTS * (E.BOWL_HOLDS + 2)
    five = Table("sneaky:1", "sneaky:2", lies=FULL + " sneaky:8@bowl")
    assert five.scores[0] == wiki.constants()["ILL"]
    five.h.leave(five.h.lie[0][E.BOWL][0], 0, E.BOWL, sent_by=five.h.lie[0][E.BOWL][1])
    assert not E.sick(five.h, 0) and five.scores[0] == wiki.constants()["FULL"]
    mine = Table("sneaky:1", "sneaky:9", lies=FULL).trick("sneaky:1", "bowl", "sneaky:9")
    assert not E.sick(mine.h, 0)


def test_the_breeds_as_the_wiki_tells_it():
    assert fight("sleek:5", "sneaky:7") == 0 and fight("sneaky:6", "sleek:5") == 0  # better only when it leads
    for lead, answer, side in (("fluffy:3", "sneaky:6", 0), ("sneaky:6", "fluffy:3", 1)):
        assert Table(lead, answer).trick(lead, "bowl", answer).at(side, "bowl") == {"fluffy:3"}
    assert fight("scrappy:4", "sneaky:5") == 0 and fight("sneaky:5", "scrappy:4") == 0 and fight("scrappy:5", "sneaky:5") == 0
    assert fight("scrappy:4", "sneaky:5", lies="sneaky:0@couch sneaky:1@couch") == 1
    t = Table("sneaky:5", "sleek:1")
    E.play(t.h, 4 * t.cat("sneaky:5", 0) + PLACE["couch"])
    assert covered(t.h, 1) and PORT.view(t.h, "p2").data["place"] == "couch"


def test_powers_as_the_wiki_tells_it():
    assert Table("sneaky:9", "tabitha").trick("sneaky:9", "couch", "tabitha").scores == (CATS["tabitha"].power.worth, 0)  # she works for them now
    t = Table("brigadier", "tabitha").trick("brigadier", "couch", "tabitha")
    assert t.scores[0] == CATS["tabitha"].power.worth  # what she does by lying there is not of this trick
    t = Table("brigadier", "tufts").trick("brigadier", "couch", "tufts")
    assert t.scores == (0, 0)  # what he does by losing is
    assert Table("brigadier", "biscuit").trick("brigadier", "couch", "biscuit").at(1, "couch") == {"biscuit"}  # and he is still Fluffy
    t = Table("doctor", "sneaky:1").trick("doctor", "bowl", "sneaky:1")
    assert t.at(0, "sunbeam") == {"doctor", "sneaky:1"}  # both lie down, and only then does he send them on
    t = Table("burglar", "sneaky:1", their_lies="sneaky:4@bowl").trick("burglar", "couch", "sneaky:1").choose("sneaky:4")
    assert t.at(0, "bowl") == {"sneaky:4"}
    t = Table("sneaky:9 sneaky:0", "knives sneaky:2").trick("sneaky:9", "bowl", "knives")
    assert t.at(0, "bowl") == {"knives"} and len(t.h.gone) == 1 and t.scores == (E.BOWL_POINTS, 0)
    asks = Table("duchess sneaky:0", "sneaky:1 sneaky:2").trick("duchess", "couch", "sneaky:1").h
    assert E.PASS in E.legal(asks)
    stolen = Table("burglar sneaky:0", "sneaky:1 sneaky:0", lies="sneaky:4@couch", their_lies="carnage@couch").trick("burglar", "bowl", "sneaky:1").choose("carnage")
    assert stolen.at(0, "couch") == {"sneaky:4", "carnage"}  # he does not clear the couch again


def test_your_hand_as_the_wiki_tells_it():
    size, rng = len(DECKS["Couch Empire"].cats), random.Random(5)
    plain = tuple(E.Cat(f"plain{i}", f"Plain {i}", i % 9, E.SNEAKY, E.Power()) for i in range(size))
    h = E.deal(((HEADS["karen"], plain), (HEADS["karen"], plain)), 5)
    assert len(h.hand[0]) == E.HAND
    while h.phase != E.OVER:
        if h.phase == E.LEAD and h.round == E.HALF + 1:
            assert len(h.hand[0]) == len(h.hand[1]) == E.HAND - E.HALF + E.MORE
        E.play(h, rng.choice(E.legal(h)))
    assert len(h.hand[0]) == E.HAND + E.MORE - E.ROUNDS and len(h.library[0]) == len(plain) - E.HAND - E.MORE
    back = Table("phantom sneaky:0", "sneaky:1 sneaky:2").trick("phantom", "couch", "sneaky:1").h
    assert len(back.hand[0]) == 2 and back.seen[1]  # she is back, and they know it


def test_heads_as_the_wiki_tells_it():
    karen = Table("sneaky:1", "sneaky:2", lies="ottoman@couch sneaky:0@couch", heads=("karen", "nobody"))
    assert E.couch(karen.h, 0) == 2 * HEADS["karen"].couch_gives + CATS["ottoman"].power.soft - 1
    t = Table("sneaky:1", "sneaky:9", heads=("reginald", "nobody")).trick("sneaky:1", "sunbeam", "sneaky:9")
    assert t.at(0, "sunbeam") == {"sneaky:1"} and t.at(1, "sunbeam") == {"sneaky:9"}
    t = Table("primadonna sneaky:0", "sneaky:1 sneaky:2", heads=("nobody", "greg")).trick("primadonna", "couch", "sneaky:1")
    assert t.h.leader == 0
    assert not any(h.key in CATS for h in HEADS.values())


def test_the_signs_as_the_wiki_tells_it():
    """Every sign the page can draw, on a card or on the table, is told in the wiki, and it tells of no other."""
    names = lambda says: set(re.findall(r"\{(\w+)", says))
    used = set().union(*(names(says) for of in (*(c.power for c in CATS.values()), *HEADS.values()) for says in (of.says, of.theirs)))
    book = wiki.build()
    told = set().union(*map(names, next(s for s in book.manual if s.id == "signs").paragraphs))
    drawn = lambda file, sign: set(re.findall(sign, (SCREEN / file).read_text(encoding="utf-8"), re.M))
    painted, on_table = drawn("paint/marks.ts", r"^  (\w+): \(g"), drawn("AsOnTable.tsx", r"\b(\w+): (?:\(n?\) =>|patch\()")
    assert used <= painted and len(on_table) > 10
    assert told == painted | on_table
    assert not told & {entry.term.lower() for entry in book.glossary}, "the wiki marks a word of the rules before it draws the sign"
    assert all(c.power.says.startswith("{") and "{" not in c.power.text for c in CATS.values())


def test_the_wiki_shows_every_cat_and_each_section_is_played():
    page = wiki.build()
    assert proof_faults(page) == []
    assert {c.art for c in page.cards} == {f"cat:{k}" for k in (*CATS, *HEADS)}


def test_the_introduction_shows_the_numbers_of_the_rules():
    assert json.loads((SCREEN / "rules.json").read_text(encoding="utf-8")) == {
        "rounds": E.ROUNDS, "hand": E.HAND, "couch": E.Head.couch_gives, "sunbeam": E.SUN_POINTS, "bowl": E.BOWL_POINTS,
        "holds": E.BOWL_HOLDS, "sick": E.SICK_POINTS, "leads": E.SLEEK_LEADS, "words": {g.term: g.sentence for g in wiki.build().glossary}}


def test_on_the_door_every_deck_is_at_home_with_cats_of_its_own():
    homes = json.loads((SCREEN / "door" / "homes.json").read_text(encoding="utf-8"))
    assert set(homes) == set(DECKS)
    for name, home in homes.items():
        deck, lie = DECKS[name], [k for place in ("couch", "back", "shelf", "sun", "bowl") for k in home[place]]
        assert home["head"] == deck.head.key
        assert len(lie) == len(set(lie)) and set(lie) <= {c.key for c in deck.cats}, name
