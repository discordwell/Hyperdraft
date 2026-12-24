"""What `src/wiki/about/cats.py` says of the cats and the heads, played in the house."""
from __future__ import annotations

import random
import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parents[2] / "cards/cats"))

from played import plays, unplayed  # noqa: E402
from test_cat_house import PLACE, Table, fight  # noqa: E402

from src.ai.cat_house.bot import one_trick_ahead  # noqa: E402
from src.cards.cats.house import CATS, DECKS, HEADS  # noqa: E402
from src.engine import cat_house as E  # noqa: E402
from src.wiki import about  # noqa: E402
from src.wiki.about import cats  # noqa: E402

CALM = "sneaky:0"  # a second cat in each hand, so that the round is no last one


def won(lead: str, answer: str, place: str = "sunbeam", **more) -> Table:
    """The round played, each side with one more cat in its hand."""
    return Table(f"{lead} {CALM}", f"{answer} {CALM}", **more).trick(lead, place, answer)


def number(t: Table, key: str, side: int, place: str = "sunbeam", leads: bool = True) -> int:
    return E.number(t.h, t.cat(key, side), side, PLACE[place], leads)


def least(wins) -> int:
    """The smallest number that wins, where every larger one wins too."""
    said = [wins(n) for n in range(15)]
    assert said == sorted(said)
    return said.index(True)


@plays("cats", *(f"How do I beat {name}?" for name in cats.beaten()))
def test_what_beats_each_cat():
    said = {a.card: a.answer for a in about.read("cats") if a.ask.startswith("How do I beat ")}
    for key, c in CATS.items():
        if c.name not in cats.beaten():
            continue
        leading = least(lambda n: fight(f"sneaky:{n}", key) == 0)
        assert re.search(rf"an? {leading}\b", said[c.name]), c.name
        assert [n for n in range(15) if fight(f"scrappy:{n}", key) == 0] == list(range(c.number + 1)) and re.search(rf"Scrappy cat with an? {c.number} or less", said[c.name]), c.name
        if c.breed == "scrappy":
            smaller = [n for n in range(15) if fight(key, f"sneaky:{n}") == 1]
            assert smaller == list(range(c.number)) and re.search(rf"\ban? {c.number - 1} or less", said[c.name]), c.name
        else:
            answering = least(lambda n: fight(key, f"sneaky:{n}") == 1)
            assert re.search(rf"an? {answering} or more", said[c.name]) and ("worst one" in said[c.name]) == (answering > max(x.number for x in CATS.values())), c.name
            assert (key in won(key, "sneaky:12").at(0, "sunbeam")) == (c.breed == "fluffy"), c.name
        loaf = c.number > 1 and (fight("shadowloaf", key) == 0 or c.breed != "scrappy" and fight(key, "shadowloaf") == 1)  # a Scrappy lead every small cat beats
        assert loaf == ("The Shadow Loaf" in said[c.name]), c.name
    assert fight("sneaky:3", "sneaky:4", lies="sneaky:0@couch") == 0


def bowl(n: int, at: str = "bowl") -> str:
    return " ".join(f"sneaky:{i % 9}@{at}" for i in range(n))


@plays("cats", "Which cat does Bartholomew bring?")
def test_bartholomew_brings_one_that_works_at_once():
    t = won("bartholomew", "sneaky:3", "bowl", later=("doctor sneaky:4", ""))
    assert t.at(0, "sunbeam") == {"bartholomew", "sneaky:3", "doctor"} and len(t.h.hand[0]) == 1  # the doctor did what he does
    assert E.sick(won("bartholomew", "sneaky:3", "bowl", lies=bowl(2), later=("sneaky:4", "")).h, 0)
    assert len(next(iter(DECKS.values())).cats) - 1 >= E.HAND + E.MORE  # one brought leaves enough for the hand


@plays("cats", "What does The Brigadier stop?")
def test_what_the_brigadier_stops():
    assert fight("brigadier", "shadowloaf") == fight("shadowloaf", "sneaky:7") - 1 == 0 and fight("shadowloaf", "brigadier") == 1
    assert fight("eduardo", "sneaky:8") == 0 and fight("sneaky:8", "eduardo") == 1 and fight("brigadier", "eduardo", their_lies="sneaky:1@couch sneaky:2@couch") == 0
    assert "brigadier" in won("knives", "brigadier").at(1, "sunbeam")
    assert fight("scrappy:3", "brigadier") == 0  # the breed still counts
    assert won("brigadier", "biscuit").at(1, "sunbeam") == {"biscuit"}
    assert won("brigadier", "tabitha").scores[0] == 2 * E.SUN_POINTS + 5  # by lying there


@plays("cats", "Which couch does The Landlord count?")
def test_the_landlord_counts_the_other_couch():
    for lies, theirs, scores in (("landlord@couch", "sneaky:1@couch sneaky:2@couch", (2, 0)), ("sneaky:1@couch", "landlord@sunbeam", (0, 3)), ("landlord@couch sneaky:1@couch", "", (0, 0))):
        assert Table("sneaky:1", "sneaky:2", lies=lies, their_lies=theirs).scores == scores


@plays("cats", "Can Mister Whiskers pick the place when they led?")
def test_whiskers_picks_when_he_answers():
    t = won("sneaky:3", "whiskers", "couch")
    assert t.h.phase == E.PLACE and E.to_move(t.h) == 1 and t.h.trick.answer is not None
    E.play(t.h, E.BOWL)
    assert t.at(1, "bowl") == {"whiskers", "sneaky:3"}


@plays("cats", "When does The Prima Donna help me?", "The Prima Donna wins against Greg. Who leads?")
def test_the_prima_donna_leads_again():
    assert won("primadonna", "sneaky:3").h.leader == 0 and won("sleek:7", "sneaky:3").h.leader == 1
    assert won("sneaky:3", "primadonna").h.leader == won("sneaky:3", "sleek:7").h.leader == 1
    greg = dict(heads=("greg", "nobody"))
    assert won("sneaky:3", "sleek:7", **greg).h.leader == 0 and won("sneaky:3", "primadonna", **greg).h.leader == 1
    t = won("primadonna", "sneaky:3", heads=("nobody", "greg"))
    assert t.h.leader == 0 and t.h.next[1] == HEADS["greg"].after_loss
    assert t.trick(CALM, "couch", CALM).h.leader == 1  # after that as usual


@plays("cats", "Which cat should I move with Duchess Velvet?")
def test_the_duchess_moves_who_has_just_come_and_nobody_works_twice():
    t = won("duchess", "sneaky:3", lies=bowl(5) + " carnage@bowl")
    assert E.sick(t.h, 0) and {t.h.cats[m >> 2].key for m in E.legal(t.h) if m != E.PASS} >= {"duchess", "sneaky:3"}
    t = won("duchess", "sneaky:3", lies="sneaky:1@couch carnage@bowl").choose("carnage", "couch")
    assert t.at(0, "couch") == {"sneaky:1", "carnage"}


@plays("cats", "Which cats does Mittens make worth 2 points?")
def test_mittens_and_the_couch_she_lies_on():
    assert Table("sneaky:1", "sneaky:2", lies="mittens@couch sneaky:3@couch", their_lies="delilah@couch").scores[0] == 4
    assert Table("sneaky:1", "sneaky:2", lies="mittens@bowl sneaky:3@couch").scores[0] == E.BOWL_POINTS
    assert Table("sneaky:1", "sneaky:2", their_lies="mittens@couch").scores == (0, 2)


@plays("cats", "Where does Crumpet go when she loses?")
def test_crumpet_sits():
    t = won("crumpet", "sneaky:9", "bowl")
    assert t.at(0, "couch") == {"crumpet"} and t.at(1, "bowl") == {"sneaky:9"}
    assert won("crumpet", "brigadier", "bowl").at(1, "bowl") == {"crumpet", "brigadier"}


@plays("cats", "Should I lose with Lord Tufts?")
def test_lord_tufts_loses_well():
    t = won("tufts", "sneaky:9", "couch")
    assert t.scores == (4, 0) and t.at(1, "couch") == {"tufts", "sneaky:9"}
    assert won("tufts", "sneaky:9", "bowl", their_lies=bowl(4)).scores == (4, -6)
    assert won("tufts", "brigadier", "couch").scores == (0, 0)


@plays("cats", "Where should Tabitha lie?")
def test_tabitha_is_worth_five_anywhere():
    assert [Table("sneaky:1", "sneaky:2", lies=f"tabitha@{p}").scores[0] for p in PLACE] == [5, 5 + E.SUN_POINTS, 5 + E.BOWL_POINTS]
    assert Table("sneaky:1", "sneaky:2", lies="tabitha@bowl " + bowl(4)).scores[0] == 5 - 5
    assert won("tabitha", "sneaky:9", "couch").scores == (0, 5)


@plays("cats", "When should I play Empress Pomf?")
def test_the_empress_is_paid_for_who_lay_there():
    t = won("pomf", "sneaky:3", "couch", lies="sneaky:1@couch sneaky:2@couch")
    assert t.scores[0] == 2
    t.h.leave(t.h.lie[0][E.COUCH][0], 0, E.COUCH, sent_by=t.h.lie[0][E.COUCH][1])
    assert t.scores[0] == 2
    t = won("pomf", "sneaky:9", "couch", lies="sneaky:1@couch", their_lies="sneaky:2@couch")
    assert t.scores[0] == 0 and "pomf" in t.at(0, "couch")


@plays("cats", "What if I lose with Sergeant Snuggles?")
def test_snuggles_comes_home_and_makes_room():
    t = won("snuggles", "sneaky:9", "bowl", lies=bowl(5))
    assert "snuggles" in t.at(0, "bowl") and E.holds(t.h, 0) == 6 and not E.sick(t.h, 0)
    assert "snuggles" in won("snuggles", "sneaky:3", "bowl").at(0, "bowl")


@plays("cats", "Which cat gets Biscuit’s 3 more?")
def test_biscuits_gift_is_for_the_next_round_only():
    for answer in ("sneaky:9", "sneaky:3"):
        t = won("biscuit", answer)
        assert number(t, CALM, 0, leads=False) == 3
        assert t.h.leader == 1 and t.trick(CALM, "couch", CALM).h.next == [0, 0]
    t = won("sneaky:9", "biscuit")
    assert t.h.leader == 1 and number(t, CALM, 1) == 3


@plays("cats", "How much does Ottoman make my cats better?")
def test_ottoman_on_the_couch():
    lies = dict(lies="ottoman@couch")
    assert E.couch(Table("sneaky:1", "sneaky:2", **lies).h, 0) == 3 and E.couch(Table("sneaky:1", "sneaky:2", heads=("karen", "nobody"), **lies).h, 0) == 4
    assert E.couch(Table("sneaky:1", "sneaky:2", lies="ottoman@bowl").h, 0) == 0
    assert all("ottoman" in won("ottoman", other, "couch").at(0, "couch") for other in ("sneaky:9", "sneaky:3"))


@plays("cats", "When is Pillow Princess 4 better?")
def test_the_pillow_princess_behind():
    assert number(Table("pillow", "sneaky:1"), "pillow", 0) == CATS["pillow"].number == 6
    assert number(Table("pillow", "sneaky:1", their_lies="sneaky:1@bowl"), "pillow", 0) == 10
    assert number(Table("pillow", "sneaky:1", lies="sneaky:1@bowl"), "pillow", 0) == 6


@plays("cats", "How does Sir Reginald Loafington II count to 4?")
def test_a_full_sunbeam():
    assert Table("sneaky:1", "sneaky:2", lies="loafington@sunbeam " + bowl(3, "sunbeam")).scores[0] == 12
    assert Table("sneaky:1", "sneaky:2", lies="loafington@sunbeam toby@sunbeam " + bowl(1, "sunbeam")).scores[0] == 12
    assert Table("sneaky:1", "sneaky:2", lies="loafington@sunbeam " + bowl(2, "sunbeam")).scores[0] == 6


@plays("cats", "Is Cinnamon Bun worth it at a sick bowl?")
def test_the_bun_at_a_sick_bowl():
    assert Table("sneaky:1", "sneaky:2", lies="cinnamon@bowl " + bowl(4)).scores[0] == 5 - 4
    assert [Table("sneaky:1", "sneaky:2", lies=f"cinnamon@{p}").scores[0] for p in PLACE] == [0, E.SUN_POINTS, 5]


@plays("cats", "When should I play Doctor Naptime?")
def test_the_doctor_empties_the_bowl_won_or_lost():
    for answer in ("sneaky:9", "sneaky:3"):
        t = won("doctor", answer, "couch", lies=bowl(5))
        assert not t.at(0, "bowl") and len(t.h.lie[0][E.SUNBEAM]) == 5 and t.scores[0] == 5 * E.SUN_POINTS
    assert E.BOWL_POINTS - E.SUN_POINTS == 1


@plays("cats", "How big can Marshmallow get?")
def test_marshmallow_among_his_own():
    t = Table("marshmallow", "marshmallow", lies=bowl(4) + " toby@couch", their_lies=bowl(4))
    assert number(t, "marshmallow", 0, "bowl") == 11 + 2 == number(t, "marshmallow", 1, "bowl", leads=False) + 2  # and the couch
    assert number(t, "marshmallow", 0, "couch") == 3 + 4 + 2


@plays("cats", "Does Toby take two places at the bowl?")
def test_toby_is_two_cats():
    t = [Table("sneaky:1", "sneaky:2", lies=f"toby@{p}") for p in PLACE]
    assert [x.scores[0] for x in t] == [0, 2 * E.SUN_POINTS, 2 * E.BOWL_POINTS] and E.couch(t[0].h, 0) == 2
    assert not E.sick(Table("sneaky:1", "sneaky:2", lies="toby@bowl " + bowl(2)).h, 0) and E.sick(Table("sneaky:1", "sneaky:2", lies="toby@bowl " + bowl(3)).h, 0)
    assert "toby" in won("toby", "sneaky:9").at(0, "sunbeam")


@plays("cats", "What is a Scrappy cat with a 10 good for?")
def test_carnage_lands_on_the_couch():
    assert fight("sneaky:9", "carnage") == 1 and fight("carnage", "sneaky:9") == 1
    t = won("carnage", "sneaky:7", "couch", lies="sneaky:1@couch", their_lies="sneaky:2@couch sneaky:3@couch")
    assert t.at(1, "couch") == {"carnage"} and t.at(0, "couch") == {"sneaky:1"}
    assert won("sneaky:7", "carnage", "couch", their_lies="sneaky:2@couch").at(1, "couch") == {"carnage"}


@plays("cats", "How do I get rid of The Yowling Stranger?")
def test_the_stranger_and_who_sends_him_on():
    at = dict(lies="stranger@sunbeam")
    assert number(Table("sneaky:9", "sneaky:1", **at), "sneaky:9", 0) == 6 and number(Table("sneaky:9", "sneaky:1", **at), "sneaky:1", 1, leads=False) == 1
    assert not won("inkblot", "sneaky:1", **at).choose("stranger").h.totals[0][E.BETTER]
    t = won("pancake", "sneaky:1", **at).choose("stranger")
    assert not t.h.totals[0][E.BETTER] and t.cat("stranger", 0) is not None
    t = won("mayhem", "sneaky:9", **at)
    assert "stranger" in t.at(1, "sunbeam") and t.h.totals[1][E.BETTER] == -3
    assert "stranger" in won("stranger", "sneaky:7").at(1, "sunbeam")


@plays("cats", "Who should have Eclipse in the sunbeam?")
def test_eclipse_and_her_sunbeam():
    scores = [Table("sneaky:1", "sneaky:2", lies=f"eclipse@{p} sneaky:3@sunbeam").scores[0] for p in PLACE]
    assert scores == [E.SUN_POINTS, 2, E.SUN_POINTS + E.BOWL_POINTS]
    assert "eclipse" in won("eclipse", "sneaky:7").at(1, "sunbeam")


@plays("cats", "Where do the cats run when Loud Kevin lies down?")
@pytest.mark.parametrize("place,to", [("couch", "sunbeam"), ("sunbeam", "bowl"), ("bowl", "couch")])
def test_kevin_drives_them_one_place_on(place, to):
    t = won("kevin", "sneaky:5", place, lies=f"sneaky:1@{place}", their_lies=f"sneaky:2@{place}")  # the smaller number takes him
    assert t.at(1, place) == {"kevin"} and t.at(1, to) == {"sneaky:2", "sneaky:5"} and t.at(0, place) == {"sneaky:1"}


@plays("cats", "When should The Bedraggled Earl send the cats over?")
def test_the_earl_makes_their_bowl_sick():
    t = won("earl", "sneaky:9", their_lies=bowl(3)).choose("earl")
    assert E.sick(t.h, 1) and len(t.h.lie[1][E.BOWL]) == 5
    t = won("earl", "fluffy:9", their_lies=bowl(3)).choose("earl")
    assert t.at(1, "sunbeam") == {"fluffy:9"} and not E.sick(t.h, 1)


@plays("cats", "Which cats does Eduardo beat?")
def test_whom_eduardo_beats():
    # as the answer: 2 to 8, and what is smaller still; as the lead all but who is 4 or more below
    assert [fight(f"sneaky:{n}", "eduardo") for n in range(10)] == [1] * 9 + [0]
    better = dict(lies="sneaky:0@couch")
    assert [fight("eduardo", f"sneaky:{n}", **better) for n in range(10)] == [1, 1, 1] + [0] * 7  # he is a 6 now


@plays("cats", "When is the swap of Princess Mayhem good for me?")
def test_the_swap_comes_first():
    t = won("mayhem", "sneaky:9", lies="sneaky:1@sunbeam", their_lies="sneaky:2@sunbeam sneaky:3@sunbeam")
    assert t.at(0, "sunbeam") == {"sneaky:2", "sneaky:3", "mayhem", "sneaky:9"} and t.at(1, "sunbeam") == {"sneaky:1"}


@plays("cats", "How do I make their bowl sick with Hairball?")
def test_hairball_at_their_bowl():
    assert E.sick(won("hairball", "sneaky:7", "bowl", their_lies=bowl(1)).h, 1) and not E.sick(won("hairball", "sneaky:7", "bowl").h, 1)
    third = dict(heads=("nobody", "mayhem3"))
    assert E.sick(won("hairball", "sneaky:7", "bowl", their_lies=bowl(4), **third).h, 1) and not E.sick(won("hairball", "sneaky:7", "bowl", their_lies=bowl(3), **third).h, 1)


@plays("cats", "Can I play The Alley Phantom again and again?")
def test_the_phantom_comes_back():
    t = won("phantom", "sneaky:1", "bowl")
    assert [t.h.cats[c].key for c in t.h.hand[0]] == [CALM, "phantom"] and t.at(1, "bowl") == {"sneaky:1"}
    assert won("sleek:9", "phantom").at(0, "sunbeam") == {"sleek:9"}
    assert "phantom" in won("brigadier", "phantom").at(0, "sunbeam")


@plays("cats", "Whose hand do I see with Gary Junior?")
def test_gary_junior_sees_for_the_house_he_lies_in():
    t = won("sneaky:9", "garyjunior")
    assert t.h.seen[0] >> t.cat(CALM, 1) & 1 and not t.h.seen[1]
    E.play(t.h, 4 * t.cat(CALM, 1) + E.COUCH)
    assert not E.unknown(t.h, 0)  # who sits under the blanket is known too


@plays("cats", "They lead under a blanket and no place is lit. Who is it?")
def test_only_one_cat_hides_the_place():
    assert [c.key for c in CATS.values() if c.power.hides_place] == ["unobserved"]
    assert won("unobserved", "carnage", "bowl").at(1, "bowl") == {"unobserved", "carnage"}


@plays("cats", "Is it worth it to send a cat away for 4 points?")
def test_what_inkblot_gains():
    for place, gain in (("sunbeam", 2), ("bowl", 1)):
        t = won("inkblot", "sneaky:3", "couch", lies=f"sneaky:1@{place}")
        was = t.scores[0]
        assert t.choose("sneaky:1").scores[0] == was + gain
    assert won("inkblot", "sneaky:3").choose("sneaky:3").at(0, "sunbeam") == {"inkblot"}  # the one just won


@plays("cats", "Where should The Penumbra Twin lie?")
def test_the_twin_and_the_couch():
    assert [E.couch(Table("sneaky:1", "sneaky:2", lies=f"twin@{p}").h, 0) for p in PLACE] == [2, 1, 1]
    assert [Table("sneaky:1", "sneaky:2", lies=f"twin@{p}").scores[0] for p in PLACE] == [0, E.SUN_POINTS, E.BOWL_POINTS]


@plays("cats", "What happens to the cat that beats Knives?")
def test_who_beats_knives_is_gone():
    t = won("knives", "sneaky:9", "bowl")
    assert t.at(1, "bowl") == {"knives"} and [t.h.cats[c].key for c in t.h.gone] == ["sneaky:9"]
    assert won("knives", "brigadier", "bowl").at(1, "bowl") == {"knives", "brigadier"}


@plays("cats", "When should I play Two Dinners?")
def test_two_dinners_makes_their_bowl_sick():
    full = won("dinners", "sneaky:1", "bowl", lies=bowl(2), their_lies=bowl(4))
    assert E.sick(full.h, 1) and not E.sick(full.h, 0)
    for lead, answer, side in (("dinners", "sneaky:1", 0), ("sneaky:12", "dinners", 0)):  # whoever has him
        t = won(lead, answer, "bowl")
        assert "dinners" in t.at(side, "bowl") and t.scores[1] == E.BOWL_POINTS


@plays("cats", "Does the computer waste a big cat on my small one?")
def test_the_computer_answers_with_the_smallest_cat_that_wins():
    for place in PLACE:
        t = Table("sneaky:1 sneaky:0", "sneaky:12 sneaky:3 sneaky:0")
        E.play(t.h, 4 * t.cat("sneaky:1", 0) + PLACE[place])
        assert t.h.cats[one_trick_ahead(t.h, 1, random.Random(1)) >> 2].number == 3


@plays("cats", "Why does Two Dinners eat at my bowl too?")
def test_two_dinners_in_both_houses():
    t = Table("sneaky:1", "sneaky:2", lies="dinners@bowl", their_lies=bowl(4))
    assert t.scores[0] == E.BOWL_POINTS and E.sick(t.h, 1) and not E.sick(t.h, 0)
    assert Table("sneaky:1", "sneaky:2", lies="dinners@bowl").scores == (E.BOWL_POINTS, E.BOWL_POINTS)


@plays("cats", "Which cat should I wake with Midnight Pancake?")
def test_who_is_woken_gives_up_its_points():
    t = won("pancake", "sneaky:3", lies="tabitha@bowl")
    was = t.scores[0]
    assert t.choose("tabitha").scores[0] == was - 5 - E.BOWL_POINTS and t.cat("tabitha", 0) is not None
    assert CATS["pancake"].power.offers[1] == "Let them sleep"


@plays("cats", "What does Jealous Delilah stop?")
def test_delilah_stops_the_couch_and_not_who_counts_it():
    t = Table("sneaky:1", "sneaky:2", lies="delilah@bowl landlord@bowl", their_lies="ottoman@couch mittens@couch", heads=("nobody", "karen"))
    assert E.couch(t.h, 1) == 0 and t.scores == (2 * E.BOWL_POINTS + 2, 4)


@plays("cats", "Which cat should I steal?")
def test_the_burglar_may_take_the_fluffy_one():
    t = won("burglar", "fluffy:2", "bowl", their_lies="tabitha@bowl")
    assert {t.h.cats[m >> 2].key for m in E.legal(t.h) if m != E.PASS} == {"fluffy:2", "tabitha"} and E.PASS in E.legal(t.h)
    was = t.scores
    assert t.choose("tabitha", "couch").at(0, "bowl") == {"burglar", "tabitha"} and t.scores == (was[0] + 8, was[1] - 8)


@plays("cats", "When is Whispertoes 11?")
def test_whispertoes_leads():
    t = Table("whispertoes", "whispertoes")
    assert number(t, "whispertoes", 0) == 11 and number(t, "whispertoes", 1, leads=False) == 3
    assert fight("whispertoes", "sneaky:9") == 0 and fight("whispertoes", "brigadier") == 1 and E.unseen(t.h, t.cat("whispertoes", 0))


@plays("cats", "Why did The Shadow Loaf beat my cat?")
def test_whom_the_shadow_loaf_beats():
    couch = dict(their_lies="sneaky:0@couch sneaky:0@couch")
    assert fight("shadowloaf", "sneaky:6") == 1 and fight("shadowloaf", "sneaky:6", **couch) == 0
    assert [fight(f"sneaky:{n}", "shadowloaf") for n in range(2, 10)] == [0] * 6 + [1, 1] and fight("scrappy:5", "shadowloaf") == 1


@plays("cats", "How much does Karen’s couch give?")
def test_karens_couch():
    t = Table("sneaky:1", "sneaky:2", their_lies="sneaky:3@couch", heads=("nobody", "karen"))
    assert E.couch(t.h, 1) == 2 and fight("scrappy:3", "sneaky:2", their_lies="sneaky:3@couch", heads=("nobody", "karen")) == 0


@plays("cats", "I won the sunbeam against Sir Reginald and got one cat only. Why?")
def test_reginald_keeps_his_losers():
    t = won("sneaky:9", "sneaky:3", heads=("nobody", "reginald"))
    assert t.at(0, "sunbeam") == {"sneaky:9"} and t.at(1, "sunbeam") == {"sneaky:3"}
    assert won("sneaky:9", "sneaky:3", "bowl", heads=("nobody", "reginald")).at(0, "bowl") == {"sneaky:9", "sneaky:3"}


@plays("cats", "How many cats fit at the bowl of Princess Mayhem the Third?")
def test_the_larger_bowl():
    assert [E.holds(Table("sneaky:1", "sneaky:2", lies=lies, heads=("mayhem3", "nobody")).h, 0) for lies in ("", "snuggles@bowl", "hairball@bowl")] == [7, 9, 5]


@plays("cats", "What can I do against Gary?")
def test_gary_sees_all_of_it():
    t = Table("sneaky:9 sneaky:4", "sneaky:3 sneaky:1", heads=("nobody", "gary")).trick("sneaky:9", "bowl", "sneaky:3")
    assert t.h.seen[1] >> t.cat("sneaky:4", 0) & 1 and any(c.key == "mayhem" for d in DECKS.values() if d.head.key == "gary" for c in d.cats)


@plays("cats", "Does Greg’s 2 better add up?")
def test_gregs_two_is_for_one_round():
    t = Table("sneaky:9 sneaky:8 sneaky:0", "sneaky:1 sneaky:2 sneaky:3", heads=("nobody", "greg"))
    for lead, answer in (("sneaky:9", "sneaky:1"), ("sneaky:2", "sneaky:8")):
        t.trick(lead, "couch", answer)
        assert t.h.next == [0, 2] and t.h.leader == 1


@plays("cats", "Why does my sunbeam give nothing?")
def test_a_sunbeam_worth_nothing():
    zoomies = dict(heads=("nobody", "zoomies"))
    assert Table("sneaky:1", "sneaky:2", lies="sneaky:3@sunbeam", **zoomies).scores[0] == 1
    assert Table("sneaky:1", "sneaky:2", lies="sneaky:3@sunbeam eclipse@sunbeam", **zoomies).scores[0] == 0
    assert won("duchess", "sneaky:3", lies="eclipse@sunbeam", **zoomies).choose("eclipse", "couch").scores[0] == 2
    assert won("pancake", "sneaky:3", lies="eclipse@sunbeam", **zoomies).choose("eclipse").scores[0] == 2


def test_every_cat_and_every_head_has_its_question_and_all_are_played():
    assert unplayed("cats") == ([], [])
    assert {a.card for a in about.read("cats")} >= {c.name for c in (*CATS.values(), *HEADS.values())}
