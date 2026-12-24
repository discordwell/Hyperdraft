"""The rules of the cat house, played: every place, every breed, every head and every power does what its words say."""
from __future__ import annotations

import random

import pytest

from src.ai.cat_house import bets
from src.ai.cat_house.bets import bet
from src.ai.cat_house.judge import Judge, features
from src.ai.cat_house.port import PORT, action, cat_id, covered, heard, move_of
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from src.table.game import Setup
from src.table.games.cats import GAME as CATS_TABLE, _more, _shares
from src.table.match import Match

PLACE = {name: i for i, name in enumerate(E.PLACES)}


class Nobody(E.Head):
    text = ""


NOBODY = Nobody("nobody", "Nobody")


def cat(key: str) -> E.Cat:
    """A cat of the pool, or a plain one with no power: "sneaky:5"."""
    if ":" not in key:
        return CATS[key]
    breed, number = key.split(":")
    return E.Cat(key, key, int(number), breed, E.Power())


class Table:
    """Two hands and what already lies in the houses ("fluffy:3@couch"), by the cats' keys; side 0 leads."""

    def __init__(self, mine: str, theirs: str, lies: str = "", their_lies: str = "", heads=("nobody", "nobody"),
                 round: int = 2, later: tuple[str, str] = ("", "")):
        homes = [[tuple(item.split("@")) for item in side.split()] for side in (lies, their_lies)]
        hands, libraries = (mine.split(), theirs.split()), [x.split() for x in later]
        decks = [tuple(cat(k) for k in [*hands[s], *(k for k, _ in homes[s]), *libraries[s]]) for s in (0, 1)]
        named = {**HEADS, "nobody": NOBODY}
        self.h = h = E.deal(((named[heads[0]], decks[0]), (named[heads[1]], decks[1])), 1)
        h.library = [[], []]
        for s in (0, 1):
            n = len(hands[s])
            h.hand[s] = [E.SIDE * s + i for i in range(n)]
            for i, (_, place) in enumerate(homes[s]):
                h.lay(E.SIDE * s + n + i, s, PLACE[place])
            h.library[s] = [E.SIDE * s + n + len(homes[s]) + i for i in range(len(libraries[s]))]
        h.round = round
        h.events = []

    def cat(self, key: str, side: int) -> int:
        return next(c for c in self.h.hand[side] if self.h.cats[c].key == key)

    def trick(self, lead: str, place: str, answer: str) -> "Table":
        E.play(self.h, 4 * self.cat(lead, self.h.leader) + PLACE[place])
        E.play(self.h, 4 * self.cat(answer, 1 - self.h.leader))
        return self

    def choose(self, cat: str, to: str = "couch") -> "Table":
        wanted = next(m for m in E.legal(self.h) if m != E.PASS and self.h.cats[m >> 2].key == cat and m & 3 == PLACE[to])
        E.play(self.h, wanted)
        return self

    def at(self, side: int, place: str) -> set[str]:
        return {self.h.cats[c].key for c in self.h.lie[side][PLACE[place]]}

    @property
    def scores(self) -> tuple[int, int]:
        return E.score(self.h, 0), E.score(self.h, 1)


def fight(lead: str, answer: str, place: str = "sunbeam", **more) -> int:
    """The side that wins the trick, each with one more cat in hand."""
    t = Table(lead + " sneaky:0", answer + " sneaky:0", **more).trick(lead, place, answer)
    return next(e["winner"] for e in t.h.events if e["kind"] == "fight")


# ── The places ───────────────────────────────────────────────────────────────


def test_the_winner_takes_both_cats_home_to_the_place_at_stake():
    t = Table("sneaky:7", "scrappy:5").trick("sneaky:7", "bowl", "scrappy:5")
    assert t.at(0, "bowl") == {"sneaky:7", "scrappy:5"} and t.scores == (6, 0)
    t = Table("sneaky:5", "scrappy:7").trick("sneaky:5", "couch", "scrappy:7")
    assert t.at(1, "couch") == {"sneaky:5", "scrappy:7"} and t.scores == (0, 0)


def test_the_bigger_number_wins_and_a_tie_goes_to_the_lead():
    assert fight("sneaky:6", "sneaky:5") == 0
    assert fight("sneaky:5", "sneaky:6") == 1
    assert fight("sneaky:6", "scrappy:6") == 0


def test_each_cat_on_the_couch_makes_your_cats_one_better():
    assert fight("sneaky:5", "sneaky:7") == 1
    assert fight("sneaky:5", "sneaky:7", lies="sneaky:1@couch sneaky:2@couch") == 0
    assert fight("sneaky:5", "sneaky:7", lies="sneaky:1@couch sneaky:2@couch", their_lies="sneaky:3@couch") == 1


def test_the_sunbeam_pays_two_a_cat_and_the_bowl_three_until_it_is_too_much():
    assert Table("sneaky:5", "sneaky:4", lies="sneaky:1@sunbeam sneaky:2@bowl sneaky:3@bowl").scores == (2 + 6, 0)
    full = Table("sneaky:5", "sneaky:4", lies="sneaky:0@bowl sneaky:1@bowl sneaky:2@bowl sneaky:3@bowl")
    assert full.scores[0] == 12 and not E.sick(full.h, 0)
    full.trick("sneaky:5", "bowl", "sneaky:4")
    assert E.sick(full.h, 0) and full.scores[0] == -6
    assert any(e["kind"] == "sick" and e["side"] == 0 for e in full.h.events)


def test_ten_rounds_the_lead_changes_more_cats_come_after_the_fifth_and_nobody_is_ever_down_to_one():
    d = list(DECKS.values())
    h = E.deal(((d[0].head, d[0].cats), (d[1].head, d[1].cats)), 7)
    rng, rounds = random.Random(7), []
    while h.phase != E.OVER:
        if h.phase == E.LEAD:
            rounds.append(h.round)
            assert min(map(len, h.hand)) == E.HAND + 1 - h.round + (E.MORE if h.round > E.HALF else 0) >= 2
        E.play(h, rng.choice(E.legal(h)))
    assert rounds == list(range(1, 11))


# ── The breeds ───────────────────────────────────────────────────────────────


def test_a_sleek_cat_leads_two_better():
    assert fight("sleek:5", "sneaky:7") == 0
    assert fight("sleek:5", "sneaky:8") == 1
    assert fight("sneaky:6", "sleek:5") == 0


def test_a_fluffy_cat_stays_with_its_owner_when_it_loses():
    t = Table("fluffy:3", "sneaky:6").trick("fluffy:3", "sunbeam", "sneaky:6")
    assert t.at(0, "sunbeam") == {"fluffy:3"} and t.at(1, "sunbeam") == {"sneaky:6"}
    t = Table("sneaky:6", "fluffy:3").trick("sneaky:6", "sunbeam", "fluffy:3")
    assert t.at(0, "sunbeam") == {"sneaky:6"} and t.at(1, "sunbeam") == {"fluffy:3"}


def test_when_a_scrappy_cat_leads_the_smaller_number_wins():
    assert fight("scrappy:1", "sneaky:9") == 0
    assert fight("scrappy:9", "sneaky:1") == 1
    assert fight("sneaky:9", "scrappy:1") == 0  # as the answer it is only small
    assert fight("scrappy:3", "sneaky:4", lies="sneaky:0@couch sneaky:1@couch") == 1  # your own couch is in the way


def test_a_cat_led_under_the_blanket_is_hidden_until_it_is_answered():
    t = Table("sneaky:5 sleek:5", "sneaky:7 fluffy:9", later=("sneaky:2", "fluffy:7"))
    E.play(t.h, 4 * t.cat("sneaky:5", 0) + PLACE["couch"])
    view = PORT.view(t.h, "p2").data
    assert view["covered"] and view["lead"] is None and view["place"] == "couch"
    dealt = set()
    for seed in range(20):
        w = t.h.copy()
        E.redeal(w, 1, random.Random(seed))
        dealt.add(w.cats[w.trick.lead].key)
    assert dealt == {"sneaky:5", "sneaky:2"}  # only a Sneaky cat can lie under it, and it may be either


# ── The heads ────────────────────────────────────────────────────────────────


def test_karens_couch_helps_twice():
    assert fight("sneaky:5", "sneaky:9", lies="sneaky:1@couch sneaky:2@couch", heads=("karen", "nobody")) == 0
    assert fight("sneaky:5", "sneaky:9", lies="sneaky:1@couch sneaky:2@couch") == 1


def test_nothing_goes_wrong_in_the_sunbeam_of_reginald():
    t = Table("sneaky:5", "sneaky:9", heads=("reginald", "nobody")).trick("sneaky:5", "sunbeam", "sneaky:9")
    assert t.at(0, "sunbeam") == {"sneaky:5"} and t.at(1, "sunbeam") == {"sneaky:9"}
    t = Table("sneaky:5", "sneaky:9", heads=("reginald", "nobody")).trick("sneaky:5", "bowl", "sneaky:9")
    assert t.at(1, "bowl") == {"sneaky:5", "sneaky:9"}


def test_princess_mayhems_bowl_holds_more():
    room = HEADS["mayhem3"].room
    bowl = " ".join(f"sneaky:{i}@bowl" for i in range(E.BOWL_HOLDS + room))
    assert Table("sneaky:5", "sneaky:4", lies=bowl, heads=("mayhem3", "nobody")).scores[0] == 3 * (E.BOWL_HOLDS + room)
    assert Table("sneaky:5", "sneaky:4", lies=bowl).scores[0] < 0


def test_gary_sees_their_hand_and_who_is_under_the_blanket():
    decks = tuple((HEADS[head], DECKS["Shadow Cats"].cats) for head in ("greg", "gary"))
    h = E.deal(decks, 3)
    assert all(h.seen[1] >> c & 1 for c in h.hand[0]) and not h.seen[0]
    lead = next(c for c in h.hand[0] if E.unseen(h, c))
    E.play(h, 4 * lead + PLACE["bowl"])
    assert not covered(h, 1)


def test_greg_leads_after_a_lost_trick_and_better():
    t = Table("sneaky:6 sneaky:1", "sneaky:4 sneaky:2", heads=("greg", "nobody")).trick("sneaky:6", "couch", "sneaky:4")
    assert t.h.leader == 1 and t.h.next == [0, 0]
    t = Table("sneaky:1 sneaky:6", "sneaky:4 sneaky:2", heads=("greg", "nobody")).trick("sneaky:1", "couch", "sneaky:4")
    assert t.h.leader == 0 and t.h.next == [HEADS["greg"].after_loss, 0]


def test_nobody_naps_next_to_the_zoomies():
    assert Table("sneaky:5", "sneaky:4", lies="sneaky:1@sunbeam sneaky:2@sunbeam", heads=("nobody", "zoomies")).scores == (2, 0)


# ── The powers ───────────────────────────────────────────────────────────────


def beats(key: str, place: str = "sunbeam", leads: bool = True, **more) -> int:
    """The biggest plain number the cat beats there."""
    lead = (lambda n: (key, f"sneaky:{n}")) if leads else (lambda n: (f"sneaky:{n}", key))
    return max((n for n in range(30) if fight(*lead(n), place, **more) == (0 if leads else 1)), default=-1)


def test_powers_that_change_the_fight():
    assert beats("pillow", their_lies="sneaky:1@sunbeam") == beats("pillow") + 4
    assert beats("marshmallow", lies="sneaky:1@sunbeam sneaky:2@sunbeam") == beats("marshmallow") + 4
    assert fight("sneaky:5", "sneaky:4", their_lies="sneaky:1@couch sneaky:2@couch") == 1
    assert fight("sneaky:5", "sneaky:4", their_lies="sneaky:1@couch sneaky:2@couch", lies="delilah@bowl") == 0
    assert beats("whispertoes") == 11 and beats("whispertoes", leads=False) < 4
    assert beats("shadowloaf", leads=False) == 29  # anything that is 8 or better
    assert fight("sneaky:7", "shadowloaf") == 0


def test_one_tooth_is_enough_when_it_is_close():
    n = CATS["eduardo"].number
    assert [fight(f"sneaky:{n + d}", "eduardo") for d in (3, 4)] == [1, 0]
    assert [fight("eduardo", f"sneaky:{n + d}") for d in (-3, -4)] == [0, 1]  # he leads: the smaller wins but for that


def test_powers_that_pay():
    assert Table("sneaky:6", "tufts").trick("sneaky:6", "couch", "tufts").scores[1] == 4
    assert Table("sneaky:6", "sneaky:1", lies="tabitha@couch").scores[0] == 5
    t = Table("pomf", "sneaky:1", lies="sneaky:2@sunbeam sneaky:3@sunbeam").trick("pomf", "sunbeam", "sneaky:1")
    assert t.h.bonus[0] == 2
    assert Table("sneaky:6", "sneaky:1", lies="landlord@bowl", their_lies="sneaky:2@couch sneaky:3@couch").scores[0] == 3 + 2
    assert Table("sneaky:6", "sneaky:1", lies="mittens@couch sneaky:2@couch").scores[0] == 4
    three = "loafington@sunbeam sneaky:2@sunbeam sneaky:3@sunbeam"
    assert Table("sneaky:6", "sneaky:1", lies=three).scores[0] == 6
    assert Table("sneaky:6", "sneaky:1", lies=three + " sneaky:4@sunbeam").scores[0] == 12
    assert Table("sneaky:6", "sneaky:1", lies="eclipse@sunbeam sneaky:2@sunbeam").scores[0] == 2
    assert Table("sneaky:6", "sneaky:1", lies="toby@sunbeam").scores[0] == 4


def test_powers_at_the_bowl():
    four = "sneaky:1@bowl sneaky:2@bowl sneaky:3@bowl sneaky:4@bowl"
    assert Table("sneaky:6", "sneaky:0", lies="cinnamon@bowl " + four).scores[0] == 5 - 4
    assert Table("sneaky:6", "sneaky:0", lies="snuggles@bowl " + four).scores[0] == 15
    assert Table("sneaky:6", "sneaky:0", lies="hairball@bowl sneaky:1@bowl sneaky:2@bowl").scores[0] == -3
    both = Table("sneaky:6", "sneaky:0", lies="dinners@bowl", their_lies=four)
    assert both.scores == (3, -5)  # he eats at both houses, and one more is too many next door
    twin = Table("sneaky:4", "sneaky:5", lies="twin@sunbeam")
    assert twin.scores[0] == 2 and E.couch(twin.h, 0) == 1  # she is on the couch as well


def test_powers_that_move_cats():
    assert Table("sneaky:9", "crumpet").trick("sneaky:9", "sunbeam", "crumpet").at(1, "couch") == {"crumpet"}
    t = Table("bartholomew", "sneaky:1", later=("sneaky:3", "")).trick("bartholomew", "sunbeam", "sneaky:1")
    assert t.at(0, "sunbeam") == {"bartholomew", "sneaky:1", "sneaky:3"} and t.h.library[0] == []
    t = Table("doctor", "sneaky:1", lies="sneaky:2@bowl sneaky:3@bowl").trick("doctor", "couch", "sneaky:1")
    assert t.at(0, "sunbeam") == {"sneaky:2", "sneaky:3"} and t.at(0, "couch") == {"doctor", "sneaky:1"}
    t = Table("carnage", "sneaky:1", their_lies="sneaky:2@couch sneaky:3@couch").trick("carnage", "couch", "sneaky:1")
    assert t.at(1, "couch") == {"carnage"}
    t = Table("kevin", "sneaky:1", their_lies="sneaky:2@sunbeam").trick("kevin", "sunbeam", "sneaky:1")
    assert t.at(1, "sunbeam") == {"kevin"} and t.at(1, "bowl") == {"sneaky:1", "sneaky:2"}
    t = Table("mayhem", "sneaky:9", lies="sneaky:1@bowl", their_lies="sneaky:2@bowl sneaky:3@bowl").trick(
        "mayhem", "bowl", "sneaky:9")
    assert t.at(0, "bowl") == {"mayhem", "sneaky:9", "sneaky:2", "sneaky:3"} and t.at(1, "bowl") == {"sneaky:1"}
    t = Table("phantom", "sneaky:1").trick("phantom", "couch", "sneaky:1")
    assert t.at(1, "couch") == {"sneaky:1"} and [t.h.cats[c].key for c in t.h.hand[0]] == ["phantom"]
    t = Table("sneaky:9", "knives").trick("sneaky:9", "couch", "knives")
    assert t.at(0, "couch") == {"knives"} and len(t.h.gone) == 1
    t = Table("biscuit sneaky:0", "sneaky:1 sneaky:2").trick("biscuit", "couch", "sneaky:1")
    assert t.h.next == [3, 0]


def test_powers_that_ask_leave_the_choice_to_the_winner():
    t = Table("whiskers", "sneaky:1").trick("whiskers", "couch", "sneaky:1")
    assert t.h.phase == E.PLACE and E.to_move(t.h) == 0
    E.play(t.h, PLACE["bowl"])
    assert t.at(0, "bowl") == {"whiskers", "sneaky:1"}
    t = Table("duchess", "sneaky:1", lies="sneaky:2@bowl").trick("duchess", "couch", "sneaky:1")
    assert t.choose("sneaky:2", "sunbeam").at(0, "sunbeam") == {"sneaky:2"}
    t = Table("burglar", "sneaky:1", their_lies="pomf@sunbeam sneaky:2@bowl").trick("burglar", "couch", "sneaky:1")
    assert t.choose("pomf").at(0, "sunbeam") == {"pomf"}
    t = Table("inkblot", "sneaky:1", lies="stranger@couch").trick("inkblot", "bowl", "sneaky:1")
    points = t.h.bonus[0]
    assert t.choose("stranger").at(0, "couch") == set() and t.h.bonus[0] > points
    t = Table("pancake sneaky:4", "sneaky:1 sneaky:2", their_lies="").trick("pancake", "bowl", "sneaky:1").choose("sneaky:1")
    assert sorted(t.h.cats[c].key for c in t.h.hand[0]) == ["sneaky:1", "sneaky:4"]
    t.trick("sneaky:2", "couch", "sneaky:1")  # a cat from their deck fights for the hand that holds it
    assert t.at(1, "couch") == {"sneaky:1", "sneaky:2"}
    fed = Table("earl", "sneaky:9", their_lies="sneaky:1@bowl sneaky:2@bowl sneaky:3@bowl").trick("earl", "couch", "sneaky:9")
    assert fed.choose("earl").scores == (0, -5) and fed.at(0, "couch") == set()


def test_the_prima_donna_leads_again():
    t = Table("primadonna sneaky:0", "sneaky:1 sneaky:2").trick("primadonna", "couch", "sneaky:1")
    assert t.h.leader == 0 and t.h.round == 3
    t = Table("sneaky:1 sneaky:0", "primadonna sneaky:2").trick("sneaky:1", "couch", "primadonna")
    assert t.h.leader == 1


def test_gary_junior_opens_their_hand():
    t = Table("garyjunior sneaky:0", "sneaky:3 sneaky:4").trick("garyjunior", "couch", "sneaky:3")
    assert PORT.view(t.h, "p1").data["seen"] and not PORT.view(t.h, "p2").data["seen"]


# ── The whole pool ───────────────────────────────────────────────────────────


@pytest.mark.parametrize("seed", range(40))
def test_the_books_agree_with_the_room(seed):
    """What the houses add up as cats come and go is what the cats lying there add up to."""
    rng = random.Random(seed)
    pool = [CATS[k] for k in rng.sample(sorted(CATS), 28)]
    heads = [HEADS[k] for k in rng.sample(sorted(HEADS), 2)]
    h = E.deal(((heads[0], tuple(pool[:14])), (heads[1], tuple(pool[14:]))), seed)
    while h.phase != E.OVER:
        E.play(h, rng.choice(E.legal(h)))
        fresh = h.copy()
        fresh.totals = [[0] * len(h.totals[0]) for _ in range(2)]
        fresh.lie = [[[], [], []], [[], [], []]]
        for side in (0, 1):
            for cat, place in E.cats_at(h, side):
                fresh.lay(cat, side, place)
        assert fresh.totals == h.totals
        assert E.score(h, 0) == sum(E.points(h, 0).values())
        everywhere = [*h.hand[0], *h.hand[1], *h.library[0], *h.library[1], *h.gone,
                      *(c for s in (0, 1) for c, _ in E.cats_at(h, s))]
        on_the_floor = [c for c in (h.trick.lead, h.trick.answer) if c is not None and c not in everywhere]
        assert len(everywhere) + len(on_the_floor) == 28 and len(set(everywhere)) == len(everywhere)


def told(t: Table, lead: str, place: str, answer: str) -> list[dict]:
    """What the page of side 0 is told of the answer to its lead."""
    E.play(t.h, 4 * t.cat(lead, 0) + PLACE[place])
    before = t.h.copy()
    t.h.events = []
    E.play(t.h, 4 * t.cat(answer, 1))
    return CATS_TABLE.beats(before, t.h, None, "p1")


def counted(beat: dict, who: str = "you") -> dict[str, int]:
    return {cid: sum(parts.values()) for cid, parts in beat["gains"][who]}


def test_many_points_at_once_are_counted_by_the_cats_they_come_from():
    """Mittens on a couch with three cats is eight points: told after she has come down, two for each cat."""
    t = Table("mittens sneaky:0", "sneaky:1 sneaky:0", lies="sneaky:1@couch sneaky:2@couch sneaky:3@bowl")
    beats = told(t, "mittens", "couch", "sneaky:1")
    assert [b["kind"] for b in beats[-3:]] == ["lies", "lies", "counts"]
    comes, counts = beats[-2:]
    assert "you.score" not in comes["set"] and counts["set"]["you.score"] == E.score(t.h, 0) == 3 + 8
    assert sorted(counted(counts).values()) == [2, 2, 2, 2] and counts["side"] == "you"

    t = Table("pomf sneaky:0", "sneaky:1 sneaky:0", lies="sneaky:1@sunbeam sneaky:2@sunbeam sneaky:3@sunbeam")
    first = told(t, "pomf", "sunbeam", "sneaky:1")[2]
    assert first["kind"] == "counts" and len(counted(first)) == 3 and set(counted(first).values()) == {1}


def test_one_cat_that_brings_much_brings_it_as_it_comes_down():
    t = Table("sneaky:5 sneaky:0", "sneaky:1 sneaky:0")
    beats = told(t, "sneaky:5", "bowl", "sneaky:1")
    assert [(b["kind"], *counted(b).values()) for b in beats if "gains" in b] == [("lies", 3), ("lies", 3)]
    t = Table("sneaky:5 sneaky:0", "sneaky:1 sneaky:0")
    assert not any("gains" in b for b in told(t, "sneaky:5", "sunbeam", "sneaky:1")), "two points are said by their place"


GOES = ("lies", "moves", "leaves", "visits", "returns")


def turned_back(before: E.House, beats: list[dict], me: int) -> list[str]:
    """Whose score goes up and down again (or down and up) while cats go somewhere; what is traded has gone before the two of the trick lie down."""
    score, ways, back, trade = {"you": E.score(before, me), "foe": E.score(before, 1 - me)}, {"you": set(), "foe": set()}, [], False
    for last, beat in zip([{"kind": ""}, *beats], beats):
        starts = beat["kind"] not in (*GOES, "counts") or last["kind"] not in (*GOES, "counts")
        if starts or (trade and beat["kind"] not in ("moves", "counts")):
            ways, trade = {"you": set(), "foe": set()}, beat["kind"] == "moves"
        for who, was in score.items():
            score[who] = beat["set"].get(f"{who}.score", was)
            if score[who] != was:
                ways[who].add(score[who] > was)
            if len(ways[who]) == 2:
                back.append(who)
    return back


def test_a_score_waits_until_the_last_cat_lies_down():
    """Ten cats walked from a sick bowl into the sun, which is well for as long as only some of them have left: the number went
    from -8 up to 21 and down to 13 (critic-12a, 24 December 2026)."""
    bowl = " ".join(f"sneaky:{n}@bowl" for n in range(1, 9))
    t = Table("doctor sneaky:0", "sneaky:1 sneaky:0", lies=bowl, heads=("nobody", "zoomies"))  # a cat in the sun is worth less than at a bowl that is well
    before, beats = t.h.copy(), told(t, "doctor", "bowl", "sneaky:1")
    scores = [(b["kind"], b["set"]["you.score"]) for b in beats if "you.score" in b["set"]]
    walk = next(i for i, b in enumerate(beats) if b["kind"] == "moves")
    assert E.score(before, 0) == -8 and t.scores[0] > -8
    assert all("you.score" not in b["set"] for b in beats[walk:] if b["kind"] in GOES), "nobody on the way changes it"
    [counts] = [b for b in beats if b["kind"] == "counts"]
    assert scores[-1] == ("counts", t.scores[0]) and sum(counted(counts).values()) == t.scores[0] - E.score(before, 0)
    assert all(any("you.points" in key for key in b["set"]) for b in beats[walk:] if b["kind"] == "moves"), "the places count along"
    assert not turned_back(before, beats, 0)


def otherwise(t: Table, lead: str, place: str, answer: str) -> dict:
    """What the first beat says the round would have come to for side 0 without one thing at a time."""
    E.play(t.h, 4 * t.cat(lead, 0) + PLACE[place])
    before, move = t.h.copy(), 4 * t.cat(answer, 1)
    said = action(t.h, move)
    t.h.events = []
    E.play(t.h, move)
    without = CATS_TABLE.beats(before, t.h, said, "p1")[0]["without"]
    return without | {"cats": {t.h.cats[c].key: n for c in t.h.cats for cid, n in without["cats"].items() if cat_id(c) == cid}}


def test_a_round_is_played_again_without_one_thing_at_a_time():
    """The last page named the Landlord, who brought one point of seven, and not Maximum Carnage, who had beaten him (critic-12a, 24 December 2026)."""
    t = Table("landlord sneaky:0", "carnage sneaky:0", lies="sneaky:1@couch", their_lies="sneaky:2@couch sneaky:3@couch")
    assert otherwise(t, "landlord", "bowl", "carnage") == {"cats": {"landlord": -6}, "sick": {}, "won": 8} and t.scores == (0, 7)
    t = Table("sneaky:5 sneaky:0", "hairball sneaky:0", lies="sneaky:1@bowl sneaky:2@bowl sneaky:3@bowl", their_lies="sneaky:4@bowl")
    again = otherwise(t, "sneaky:5", "couch", "hairball")
    assert again["cats"] == {} and again["sick"] == {}, "where a power changes nothing it is not named"
    t = Table("whispertoes sneaky:0", "hairball sneaky:0", lies="sneaky:1@bowl sneaky:2@bowl")
    assert otherwise(t, "whispertoes", "bowl", "hairball") == {"cats": {"hairball": 6}, "sick": {"you": 6}, "won": -6} and t.scores == (-4, 0), "6 before, and 12 with enough for everybody"
    h = Table("tabitha sneaky:0", "sneaky:1 sneaky:0").h
    kept = dict(E._CATS)
    assert not E.powerless(h, 0).cats[0].power.says and E._CATS == kept and h.cats[0].power.says, "nobody else forgets what it can do"


@pytest.mark.parametrize("seed", range(40))
def test_what_the_cats_bring_adds_up_to_the_score(seed):
    rng = random.Random(seed)
    pool = [CATS[k] for k in rng.sample(sorted(CATS), 28)]
    heads = [HEADS[k] for k in rng.sample(sorted(HEADS), 2)]
    h = E.deal(((heads[0], tuple(pool[:14])), (heads[1], tuple(pool[14:]))), seed)
    while h.phase != E.OVER:
        before = h.copy()
        h.events = []
        E.play(h, move := rng.choice(E.legal(h)))
        for side, seat in enumerate(("p1", "p2")):
            assert sum(_shares(h, side).values()) + h.bonus[side] == E.score(h, side)
            stands = {who: E.score(before, s) for who, s in (("you", side), ("foe", 1 - side))}
            shown = CATS_TABLE.board(before, seat)
            for beat in (beats := CATS_TABLE.beats(before, h, action(before, move), seat)):
                for path, value in beat["set"].items():
                    at, _, key = path.rpartition(".")
                    (shown[at] if at else shown)[key] = value
                for who, was in stands.items():
                    now = stands[who] = beat["set"].get(f"{who}.score", was)
                    lost = min(_more(before, h, side if who == "you" else 1 - side).values(), default=0) < 0
                    assert now - was < 3 or (lost and "gains" not in beat) or sum(counted(beat, who).values()) >= now - was, "a loss at the same time is not counted out"
                    assert shown[who]["score"] == shown["cards"][f"{who}_points"]["number"]
                    assert beat["kind"] in GOES or shown[who]["score"] == sum(shown[who]["points"].values()), "only while cats go somewhere it waits for the last of them"
            assert stands == {"you": E.score(h, side), "foe": E.score(h, 1 - side)}, "the beats lead to the board"
            assert not beats or before.phase == E.LEAD or set(beats[0]["without"]) == {"cats", "sick"} | ({"won"} if before.phase == E.ANSWER else set())
            assert not turned_back(before, beats, side), "a score goes one way for as long as cats go somewhere"
            ends = CATS_TABLE.board(h, seat)
            assert all(shown[who][key] == ends[who][key] for who in stands for key in ("sick", "points", "bowl_each", "counts", *E.PLACES))


def test_they_are_sick_first_and_then_the_points_fall_cat_by_cat():
    """The number was at -5 before anybody had turned green, and nobody saw that Two Dinners at the other house had done it."""
    t = Table("tufts sneaky:0", "dinners sneaky:0", lies="sneaky:1@bowl sneaky:2@bowl sneaky:3@bowl sneaky:4@bowl", their_lies="sneaky:5@bowl")
    dinners, beats = cat_id(t.cat("dinners", 1)), told(t, "tufts", "bowl", "dinners")
    comes, fills, sick, falls = beats[-4:]
    assert [b["kind"] for b in beats[-4:]] == ["lies", "fills", "sick", "falls"]
    assert (comes["cat"], comes["side"]) == (dinners, "foe") and "works" not in comes
    assert fills == {"kind": "fills", "cat": dinners, "side": "you", "place": "bowl", "set": {}}, "whose doing it is, before anybody is sick"
    assert not {"you.sick", "you.score", "you.points"} & set(comes["set"]) and "foe.score" in comes["set"]
    assert sick["set"]["you.sick"] and "you.score" not in sick["set"]
    assert sorted(counted(falls).values()) == [-4, -4, -4, -4, -1] and counted(falls)[dinners] == -1
    assert falls["set"]["you.score"] == E.score(t.h, 0) == 12 + 4 - 17


def test_who_works_from_the_house_across_the_garden_is_named_as_it_begins():
    works = lambda beats: [(b["kind"], w["side"], w["place"]) for b in beats for w in b.get("works", ())]
    delilah = Table("delilah sneaky:0", "sneaky:1 sneaky:0", their_lies="sneaky:2@couch")
    assert works(told(delilah, "delilah", "bowl", "sneaky:1")) == [("lies", "foe", "couch")]
    landlord = Table("sneaky:9 sneaky:0", "sneaky:1 sneaky:0", their_lies="landlord@sunbeam")
    assert works(told(landlord, "sneaky:9", "couch", "sneaky:1")) == [("lies", "you", "couch")] * 2, "each cat on your couch pays him"
    assert works(told(Table("sneaky:9 sneaky:0", "sneaky:1 sneaky:0"), "sneaky:9", "couch", "sneaky:1")) == []
    dinners = Table("tufts sneaky:0", "dinners sneaky:0", their_lies="sneaky:5@bowl")
    assert works(told(dinners, "tufts", "bowl", "dinners"))[-1:] == [("lies", "you", "bowl")]


@pytest.mark.parametrize("answer", ["sneaky:1", *sorted(k for k, c in CATS.items() if c.number < 5)])
def test_the_earls_offer_can_be_taken(answer):
    """It was refused every time, and the match broke when one of the two cats had run off."""
    h = Table("earl", answer).trick("earl", "couch", answer).h
    while h.phase == E.CHOOSE:
        d = PORT.decision(h)
        assert all(PORT.apply(h.copy(), a).ok for a in PORT.legal(h, d))
        assert PORT.apply(h, PORT.legal(h, d)[-1]).ok


def test_a_covered_lead_is_named_to_its_owner_only():
    h = Table("knives unobserved", "sleek:7 sleek:6").h
    said = {a.id: (a.label, heard(h, a)) for a in PORT.legal(h, PORT.decision(h))}
    assert said[f"lead:{cat_id(0)}:bowl"] == ("Knives for the bowl", "Someone under a blanket, for the bowl")
    assert said[f"lead:{cat_id(1)}:bowl"] == ("The Unobserved for the bowl", "Someone under a blanket")
    h.seen[1] = 1  # it was woken from a house in plain sight
    assert heard(h, PORT.legal(h, PORT.decision(h))[0]) == "Knives for the couch"


def test_every_board_and_every_look_ahead_can_be_told_in_words():
    """In a look ahead, whatever something hidden decides is an "unsure" in place of the value."""
    match, rng, unsure = Match("0" * 16, Setup("cats", ("Greg's Diary", "Shadow Cats"), 0, "regular", 4)), random.Random(4), 0
    while match.ended is None:
        while match.foe_step():
            pass
        for move in match.legal():
            shown = match.preview(move.id)
            told = match.rules.tell(shown["board"])
            unsure += not shown["sure"]
            assert "You: " in told and "They: " in told and "unsure" not in told
        if match.legal():
            match.act(rng.choice(match.legal()).id)
    assert unsure


@pytest.mark.parametrize("deck", DECKS)
def test_every_move_offered_has_a_name_of_its_own_and_can_be_made(deck):
    for seed, other in enumerate(DECKS):
        a, b = DECKS[deck], DECKS[other]
        h, rng = E.deal(((a.head, a.cats), (b.head, b.cats)), seed), random.Random(seed)
        while (d := PORT.decision(h)) is not None:
            moves = PORT.legal(h, d)
            assert len({m.id for m in moves}) == len({m.label for m in moves}) == len(moves)
            assert [move_of(h, m) for m in moves] == E.legal(h)
            assert PORT.apply(h, rng.choice(moves)).ok


def differs(shown, is_, path="") -> list[str]:
    """Where a preview says for sure what is not so."""
    if isinstance(shown, dict) and shown.get("unsure"):
        return []
    if isinstance(shown, dict) and isinstance(is_, dict):
        return [d for k in shown if k in is_ and k != "bets" for d in differs(shown[k], is_[k], f"{path}.{k}")]
    if isinstance(shown, list) and isinstance(is_, list) and len(shown) == len(is_):
        return [d for i, v in enumerate(shown) for d in differs(v, is_[i], f"{path}.{i}")]
    if isinstance(shown, list) and isinstance(is_, list) and {"unsure": True} in shown:  # who may come as well makes it longer: who is named in it is there
        return [f"{path}: {one} is not in {is_}" for one in shown if one != {"unsure": True} and one not in is_]
    return [] if shown == is_ else [f"{path}: {shown} is {is_}"]


@pytest.mark.parametrize("seed", range(12))
def test_what_a_preview_calls_sure_is_so(seed):
    """Three deals of what is hidden agreed by chance, and a guess was shown as a fact: against a cat under the blanket,
    and when a cat brings a friend, 16 previews in 100 had such a number."""
    names = [n for n in DECKS if n not in ("Greg's Diary", "Naptime Tyrants")]
    decks = names[seed % len(names)], ("Shadow Cats", "Couch Empire")[seed % 2]
    match, rng = Match("0" * 16, Setup("cats", decks, 0, "regular", seed)), random.Random(seed)
    while match.ended is None:
        while match.foe_step():
            pass
        if not match.legal():
            break
        move = rng.choice(match.legal())
        shown = match.preview(move.id)["board"]
        match.act(move.id)
        assert differs(shown, match.board()) == [], move.label


def test_a_bet_counts_every_cat_that_may_come_and_no_more():
    """What a lead may bring lies between what it brings against each cat they may hold."""
    t = Table("brigadier sneaky:0", "toby sleek:9 fluffy:2", later=("", "biscuit"))
    found = bet(t.h, 0, t.cat("brigadier", 0), E.BOWL)
    assert [(key, beats) for key, _, beats in found["rivals"]] == [
        ("sleek:9", False), ("biscuit", False), ("fluffy:2", False), ("toby", False)]
    assert found["lost"] is None and found["won"]["you"]["points"] == [3, 3, 6] and found["won"]["foe"]["points"] == [0, 3, 6]
    t.h.seen[0] = sum(1 << c for c in t.h.hand[1])  # all of their hand is known: the deck is out of it
    assert len(bet(t.h, 0, t.cat("brigadier", 0), E.BOWL)["rivals"]) == 3


def test_a_lead_promises_what_their_likely_best_answer_leaves():
    """Four of the six leads a player won brought less than had stood over the cat: the middle of all they might answer
    with. Whatever is hidden is dealt again here, and they answer as well as they can."""
    as_good = better = deals = 0
    for seed in range(40):
        rng, names = random.Random(seed), list(DECKS.values())
        a, b = rng.choice(names), rng.choice(names)
        h = E.deal(((a.head, a.cats), (b.head, b.cats)), seed)
        while h.round < 4 + seed % 6:
            E.play(h, rng.choice(E.legal(h)))
        while h.phase != E.LEAD:
            E.play(h, rng.choice(E.legal(h)))
        me, lead = h.leader, rng.choice(E.legal(h))
        found, was = bet(h, me, lead >> 2, lead & 3), bets._worth(h, me)
        told = tuple(found["answered"][who][what] for who in ("you", "foe") for what in ("points", "better"))
        for _ in range(12):
            deal = h.copy()
            E.redeal(deal, me, rng)
            E.play(deal, lead)
            comes = []
            for answer in E.legal(deal):
                then = deal.copy()
                E.play(then, answer)
                comes.append(bets.swing(tuple(x - y for x, y in zip(bets.ends(then, me)[0], was))))
            deals, as_good, better = deals + 1, as_good + (min(comes) <= bets.swing(told)), better + (min(comes) < bets.swing(told))
    assert as_good / deals > bets.LIKELY - 0.05, "they mostly hold an answer as good as that"
    assert better / deals < bets.LIKELY + 0.05, "and mostly none that is better"


def test_a_lead_is_sure_of_what_is_seen():
    t = Table("brigadier sneaky:0", "toby sleek:9 fluffy:2", later=("", "biscuit"))
    t.h.seen[0] = sum(1 << c for c in t.h.hand[1])  # all of their hand is known: it is their best answer, with no guess in it
    found = bet(t.h, 0, t.cat("brigadier", 0), E.BOWL)["answered"]
    ends = []
    for key in ("toby", "sleek:9", "fluffy:2"):
        then = Table("brigadier sneaky:0", "toby sleek:9 fluffy:2", later=("", "biscuit")).trick("brigadier", "bowl", key)
        ends.append((then.scores[0] - then.scores[1], *then.scores))
    assert (found["you"]["points"], found["foe"]["points"]) == min(ends)[1:]


def test_the_other_side_hears_of_its_own_couch():
    t = Table("burglar", "sneaky:0", their_lies="sleek:5@couch").trick("burglar", "bowl", "sneaky:0")
    take = next(a for a in PORT.legal(t.h, PORT.decision(t.h)) if "sleek:5" in a.label)
    assert take.label == "Take sleek:5 from their couch" and heard(t.h, take) == "Take sleek:5 from your couch"


def test_the_judge_of_one_match_says_what_its_features_weigh():
    """``Judge`` adds up for speed what ``features`` names for learning: the two must stay one thing."""
    names = list(DECKS.values())
    for seed in range(12):
        rng, weigh = random.Random(seed), random.Random(seed)
        a, b = names[seed % len(names)], names[(seed * 5 + 1) % len(names)]
        h, met = E.deal(((a.head, a.cats), (b.head, b.cats)), seed), []
        while h.phase != E.OVER:
            if h.phase == E.LEAD:
                met.append(h.copy())
            E.play(h, rng.choice(E.legal(h)))
        weights = {name: weigh.uniform(-1, 1) for at in met for name in features(at)}
        for at in met:
            odds = sum(weights[name] * x for name, x in features(at).items())
            assert Judge(at, weights).odds(at) == pytest.approx(odds)


@pytest.mark.parametrize("lead, answer, place, more, true", [
    ("biscuit", "kevin", "couch", {}, lambda t: t.h.next == [3, 0] and t.at(0, "sunbeam") == {"biscuit"}),
    ("carnage", "biscuit", "couch", {}, lambda t: t.h.next == [0, 3] and t.at(1, "couch") == {"carnage"}),
    ("doctor", "kevin", "bowl", {"lies": "ottoman@couch"},
     lambda t: t.at(0, "sunbeam") == {"kevin"} and t.at(0, "couch") == {"doctor", "ottoman"}),
    ("kevin", "carnage", "couch", {}, lambda t: t.at(0, "sunbeam") == {"carnage"} and len(t.h.gone) == 1),
    ("bartholomew", "sneaky:1", "sunbeam", {"later": ("biscuit", "")}, lambda t: t.h.next == [3, 0]),
    ("bartholomew", "sneaky:1", "bowl", {"later": ("doctor", "")},
     lambda t: t.at(0, "sunbeam") == {"bartholomew", "sneaky:1", "doctor"}),
])
def test_whoever_lay_down_does_what_it_does_then(lead, answer, place, more, true):
    """Biscuit's gift never came when Loud Kevin, who lay down first, had sent him on: the log said he lay down."""
    t = Table(f"{lead} sneaky:0", f"{answer} sneaky:0", **more).trick(lead, place, answer)
    assert true(t), t.h.lie


def comes_to(h: E.House) -> list[E.House]:
    """Every way the winner may choose, played."""
    if h.phase not in (E.PLACE, E.CHOOSE):
        return [h]
    out = []
    for move in E.legal(h):
        then = h.copy()
        E.play(then, move)
        out += comes_to(then)
    return out


@pytest.mark.parametrize("key", ["whiskers", "duchess", "earl", "inkblot", "pancake", "burglar"])
def test_a_preview_counts_what_the_winner_may_choose(key):
    """The Cat Burglar's theft came unannounced: the preview said +4 for them and nothing for me, and it was +6 and -2."""
    met = opened = 0
    for seed in range(200):
        rng = random.Random(seed)
        pool = [CATS[k] for k in rng.sample(sorted(set(CATS) - {key}), 27)] + [CATS[key]]
        h = E.deal(((HEADS["karen"], tuple(pool[:14])), (HEADS["gary"], tuple(pool[14:]))), seed)
        while h.phase != E.OVER:
            move = rng.choice([m for m in E.legal(h) if m != E.PASS and h.cats[m >> 2].key == key] or E.legal(h)
                              if h.phase in (E.LEAD, E.ANSWER) else E.legal(h))
            if h.phase == E.ANSWER and key in (h.cats[h.trick.lead].key, h.cats[move >> 2].key):
                me = 1 - h.leader
                h.seen = [(1 << 32) - 1] * 2  # nothing is hidden, so what is left open is a choice
                was, after = (E.score(h, me), E.score(h, 1 - me)), h.copy()
                E.play(after, move)
                if h.cats[after.trick.best or 0].power.brings is None and after.phase in (E.PLACE, E.CHOOSE):
                    met += 1
                    shown, side = bet(h, me, move >> 2), after.trick.winner
                    span = shown["won" if side == me else "lost"]
                    you, foe = span["you"]["points"], span["foe"]["points"]
                    ends = [(E.score(w, me) - was[0], E.score(w, 1 - me) - was[1]) for w in comes_to(after)]
                    gain = lambda end: (end[0] - end[1]) * (1 if side == me else -1)
                    best = max(map(gain, ends))
                    assert shown["asks"] == [("foe", "you")[side == me]]
                    assert (you[1], foe[1]) in ends and gain((you[1], foe[1])) == best
                    for end in ends:  # whatever is chosen was shown, unless it is a worse bargain than another one
                        assert you[0] <= end[0] <= you[2] and foe[0] <= end[1] <= foe[2] or gain(end) < best
                    opened += foe[0] < foe[2] or you[0] < you[2]
            E.play(h, move)
    assert met > 20 and opened > met / 4


def test_an_answer_in_sight_shows_what_they_may_do_with_it():
    """Losing to the Earl looked like nothing: that both cats may come to your full bowl was not said."""
    h = Table("earl", "sneaky:9 sneaky:1", their_lies="sneaky:2@bowl sneaky:3@bowl sneaky:4@bowl").h
    E.play(h, 4 * 0 + PLACE["couch"])
    bets = CATS_TABLE.board(h, "p2")["bets"]
    assert bets[cat_id(E.SIDE)]["lost"]["you"]["points"] == [-14, -14, 0]
    assert cat_id(E.SIDE + 1) not in bets  # the Earl does not win against that one: a smaller number does
    assert "they may choose more" in CATS_TABLE.tell(CATS_TABLE.board(h, "p2"))


@pytest.mark.parametrize("other, heads, said", [
    ("sneaky:1", ("nobody", "nobody"), "Both cats to the sunbeam"),
    ("cinnamon", ("nobody", "nobody"), "Mister Whiskers to the sunbeam, Cinnamon Bun goes home"),
    ("sneaky:1", ("nobody", "reginald"), "Mister Whiskers to the sunbeam, sneaky:1 goes home"),
    ("crumpet", ("nobody", "nobody"), "Mister Whiskers to the sunbeam, Crumpet goes home to the couch"),
    ("phantom", ("nobody", "nobody"), "Mister Whiskers to the sunbeam, The Alley Phantom goes back to the hand"),
    ("knives", ("nobody", "nobody"), "Knives to the sunbeam, Mister Whiskers runs off"),
])
def test_a_place_picked_says_who_really_goes_there(other, heads, said):
    """The headline was "You take both cats to the couch" while Cinnamon Bun walked home."""
    h = Table("whiskers", other, heads=heads).trick("whiskers", "couch", other).h
    assert next(a.label for a in PORT.legal(h, PORT.decision(h)) if a.id == "place:sunbeam") == said
