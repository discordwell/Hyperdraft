"""What the table of Cats tells who points at it: every number of a place adds up from the sentence beside it, the basket
counts the cats that come, and "you" is who reads, also on a cat of theirs."""
from __future__ import annotations

import random
import re

import pytest
from test_cat_house import Table

from src.ai.cat_house.port import action
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from src.table.games.cats import GAME, WHO

SEATS = ("p1", "p2")
TURNED = {"you": "they", "your": "their", "yours": "theirs", "they": "you", "their": "your", "theirs": "yours"}
words = lambda says: re.findall(r"[\w'+±]+", E.plain(says).lower().replace("even when they lose", ""))  # "they" are cats there
sides = lambda says: [w for w in words(says) if w in TURNED]
signs = lambda says: re.findall(r"\{(\w+):?([^{}]*)\}([^{}]*)", says)
number = lambda text: int(text.replace("−", "-"))


def played(seed: int):
    """A match of two decks by chance, after each move."""
    rng = random.Random(seed)
    a, b = (DECKS[rng.choice(sorted(DECKS))] for _ in SEATS)
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), seed)
    h.events = []
    yield h
    while h.phase != E.OVER:
        E.play(h, rng.choice(E.legal(h)))
        yield h


def test_what_a_place_says_adds_up_to_its_number():
    """The sentence under a place, its plate and the rules are one: each cat lying there brings what the first sentence says,
    but for those the next ones name."""
    told: set[str] = set()
    for h in (h for seed in range(40) for h in played(seed)):
        board = GAME.board(h, "p1")
        for side, who in enumerate(WHO):
            for place, name in enumerate(E.PLACES):
                card = board["cards"][f"{who}_{name}"]
                heading, text = card["name"], card["text"]
                told.add(re.sub(r"\d+", "n", text))
                many = len(h.lie[side][place]) + sum(m.count(" and ") + 1 for m in re.findall(r"([^.]+) counts? (?:as two|here too)", text))
                at = re.fullmatch(rf"{'Your' if who == 'you' else 'Their'} {name}: (?:([+−\d]+))?(?:, )?(?:(−?\d+) points?)?", heading)
                assert at, heading
                if place == E.COUCH:
                    gives = int((re.search(r"cats (\d+) better", text) or [0, 0])[1])
                    soft = int((re.search(r"in a trick, Ottoman (\d+)", text) or [0, gives])[1])
                    assert number(at[1]) == (gives * many + soft - gives if gives else 0) == E.couch(h, side) == board[who]["couch_better"], (heading, text)
                    each = int((re.search(r"worth (\d+) point", text) or [0, 0])[1])
                    assert each * (many if gives else h.totals[side][E.ON_COUCH]) == number(at[2] or "0") == board[who]["points"][name], (heading, text)
                    continue
                points = number(re.search(r"(−?\d+) points?$", heading)[1])
                sick = re.match(r"(\d+) eat at \w+ bowl, and it holds (\d+)", text)
                each = -int(re.search(r"each costs (\d+)", text)[1]) if sick else int(re.match(r"\d+", text)[0])
                assert not sick or (int(sick[1]), int(sick[2])) == (many, E.holds(h, side))
                assert place != E.BOWL or f"holds {E.holds(h, side)}" in text
                own = re.search(r"Cinnamon Bun is worth (\d+)", text)
                assert each * (many - bool(own)) + int(own[1] if own else 0) == points == board[who]["points"][name], (heading, text)
    assert len(told) > 25


def test_the_basket_counts_the_cats_that_come_and_no_other():
    for seed in range(12):
        drew, said = 0, None
        for h in played(seed):
            board = GAME.board(h, "p1")
            basket, comes = board["cards"]["basket"], board["you"]["comes"]
            assert (f"{comes}" in basket["name"]) == bool(comes)
            if h.round <= E.HALF:
                said = comes
            assert board["foe"]["stays"] == [] and board["you"]["stays"] == ([] if comes else sorted((h.cats[c].key, h.cats[c].number) for c in h.library[0])), "who stays, and not in which order"
            drew += sum(e["cats"] for e in h.events if e["kind"] == "draws" and e["side"] == 0)
            h.events = []
        assert drew == said == E.MORE and comes == 0 and re.fullmatch(r"These (three|two) stay in the basket\.|This one stays in the basket\.", basket["text"])


def test_the_clock_and_the_last_round():
    for h in played(3):
        clock = GAME.board(h, "p2")["cards"]["clock"]
        if h.phase != E.OVER:
            left = E.ROUNDS - h.round
            assert clock["name"] == f"Round {h.round} of {E.ROUNDS}" and ("last one" in clock["text"]) == (left == 0)


@pytest.mark.parametrize("says, theirs", [pytest.param(p.says, p.theirs, id=key) for key, p in
                                          (*((k, c.power) for k, c in CATS.items()), *HEADS.items())])
def test_a_cat_of_theirs_speaks_to_the_reader(says, theirs):
    """Its two readings are one another turned round, in their words and in their signs."""
    named = sides(says) or any("theirs" in also for _, also, _ in signs(says)) or "the couch" in says  # the couches have a colour each
    assert bool(theirs) == bool(named)
    if not theirs:
        return
    turned, read = [TURNED[w] for w in sides(says)], iter(sides(theirs))
    assert all(w in read for w in turned), "whoever is meant is turned round"
    rest = lambda text: [w for w in words(text) if w not in TURNED and w not in ("a", "the")]
    assert rest(says) == rest(theirs), "and nothing else is another"
    assert [(name, re.findall(r"\S*\d\S*|each", also)) for name, also, _ in signs(says)] == [(name, re.findall(r"\S*\d\S*|each", also)) for name, also, _ in signs(theirs)]
    for text in (says, theirs):
        for name, also, after in signs(text):
            of = {"theirs" if w.startswith("they") or w.startswith("their") else "yours" for w in sides(after)}
            if name in ("sofa", "sun", "dish", "room", "quilt", "off", "head", "arrow", "friend", "torn", "behind", "signpost") and len(of) == 1:
                assert ("theirs" in also.split()) == (of == {"theirs"}), f"{{{name}:{also}}} stands before {after!r}"


def test_the_reading_goes_by_the_house_a_cat_works_for():
    t = Table("landlord sneaky:1", "delilah sneaky:2", lies="burglar@bowl", their_lies="mittens@couch", heads=("gary", "nobody"))
    read = lambda seat: {c["key"]: c["says"] for c in GAME.board(t.h, seat)["cards"].values() if c["kind"] == "cat"}
    E._look(t.h)
    mine, theirs = read("p1"), read("p2")
    for key in ("landlord", "burglar"):
        assert (mine[key], theirs.get(key, CATS[key].power.theirs)) == (CATS[key].power.says, CATS[key].power.theirs)
    for key in ("delilah", "mittens"):  # one in a hand that is seen, one in a house
        assert (mine[key], theirs[key]) == (CATS[key].power.theirs, CATS[key].power.says)
    t.trick("landlord", "couch", "delilah")  # he wins her: she works for the first house now
    assert t.at(0, "couch") == {"landlord", "delilah"}
    assert read("p1")["delilah"] == CATS["delilah"].power.says and read("p2")["delilah"] == CATS["delilah"].power.theirs


def test_whoever_is_sent_away_is_told_by_whom():
    """Three cats of a couch ran into the sun, and nothing said that Loud Kevin, just won, had driven them (24 December 2026)."""
    t = Table("landlord sneaky:1", "kevin sneaky:2", lies="crumpet@couch biscuit@couch")
    E.play(t.h, 4 * t.cat("landlord", 0) + E.COUCH)
    before, answer = t.h.copy(), action(t.h, 4 * t.cat("kevin", 1))
    t.h.events = []
    E.play(t.h, 4 * t.cat("kevin", 1))
    for seat in SEATS:
        cards = GAME.board(t.h, seat)["cards"]
        ran = [(cards[b["cat"]]["key"], cards[b["sent_by"]]["key"], b["does"]) for b in GAME.beats(before, t.h, answer, seat) if b["kind"] == "moves"]
        assert ran == [(key, "kevin", "drives") for key in ("crumpet", "biscuit", "landlord")]


def test_nobody_goes_anywhere_without_a_cat_of_the_trick_that_did_it():
    kinds: set[tuple[str, str]] = set()
    for seed in range(120):
        for h in played(seed):
            there = {e.get("cat") for e in h.events}
            for e in h.events:
                if e["kind"] in ("moves", "leaves"):
                    by = h.cats[e["sent_by"]]
                    assert e["sent_by"] in (e["then"].trick.best, e["then"].trick.other) or e["sent_by"] in there
                    assert by.power.does == e["does"]
                    kinds.add((e["kind"], by.key))
            h.events = []
    senders = {key for _, key in kinds}
    assert {"kevin", "doctor", "duchess", "burglar"} <= senders and any(kind == "leaves" for kind, _ in kinds)
