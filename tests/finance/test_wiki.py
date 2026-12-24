"""The Finance wiki: whole, true, and in the words the board shows. Each test here plays what its section and its small questions say."""
from __future__ import annotations

import json
import random
import re

from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.server import pictures
from src.wiki import finance as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.finance.table import at, attack, capital, do, hand, size, table


def kinds(f) -> set[str]:
    return {m[0] for m, _ in C.legal(f)}


def test_the_wiki_is_whole_and_says_what_the_board_says():
    page = wiki.build()
    assert proof_faults(page) == []
    terms = client_source("games/finance/terms.json")
    assert {g.term: g.sentence for g in page.glossary} == json.loads(terms)
    assert {c.key.name for c in page.cards} == {n for counts in DECKS.values() for n in counts}
    for art in [c.art for c in page.cards] + [d.art for d in page.decks]:
        assert pictures._find("finance", art.rsplit("/", 1)[1]) is not None, art


def test_borrowing_as_the_wiki_tells_it():
    f = table([("Lone Wolf", 0)], hand=["Fox"], cash=2, tape=[0, 0, 0, 0])
    do(f, "play", "Fox")
    do(f, "borrow", "Fox", 1)                                  # one just played
    assert f.seats[0].cash == 1 and size(f, "Fox")[0] == CARDS["Fox"].attack + 1
    attack(f, "Lone Wolf")
    do(f, "borrow", "Lone Wolf", 2)                            # one that has attacked
    assert f.seats[0].cash == 3 and "repay" not in kinds(f)
    do(f, "end")
    do(f, "end")
    assert f.seats[0].cash == f.seats[0].cash_most and at(f, "Fox").debt == 1
    do(f, "repay", "Fox", 1)
    assert (size(f, "Fox")[0], f.seats[0].cash) == (CARDS["Fox"].attack, f.seats[0].cash_most - 1)
    owed = f.seats[1].debt
    assert f.take(at(f, "Lone Wolf"), 1) and f.seats[1].debt == owed + 2


def test_the_bill_as_the_wiki_tells_it():
    f = table([("Fox", 1), ("Unicorn", 2)], [("Lone Wolf", 1)], tape=[2, 0, 3, 1])
    do(f, "end")
    do(f, "end")
    assert capital(f) == (30 - 3 * 2, 30 - 2)                   # one day: both pay its Rate, each for its own Debt
    f = table([("Unicorn", 5)], tape=[3], capital=(15, 30))
    do(f, "end")
    assert f.winner == 1
    days = C.roll_tape(random.Random(3))
    assert days[:2] == [1, 1] and all(sorted(days[i:i + 6]) == sorted(C.RATES) for i in range(2, 50, 6))
    f = table([("Fox", 1)], ["Hawk"], tape=[1])
    assert f.rate(0) == 2


def test_a_death_as_the_wiki_tells_it():
    f = table([("Unicorn", 0)], [("Fox", 1)], tape=[3, 3], hand=["Umbrella"])
    do(f, "play", "Umbrella", "Unicorn")
    attack(f, "Unicorn", blocks={"Unicorn": "Fox"})
    assert at(f, "Unicorn").damage and at(f, "Fox").damage
    f.kill(at(f, "Fox"))
    f.settle()
    assert capital(f)[1] == 29                                 # 1 a Debt, whatever the Rate
    f.leave(at(f, "Unicorn"), "hand")
    f.settle()
    assert "Umbrella" in [card.name for _, card in f.seats[0].discard]
    f = table([("Unicorn", 3)], ["Fox"], tape=[3])
    attack(f, "Unicorn", blocks={"Unicorn": "Fox"})
    f.leave(at(f, "Unicorn"), "hand")
    f.settle()
    assert capital(f)[0] == 27 and hand(f) == ["Unicorn"]
    f = table(["Unicorn"], ["Fox"], tape=[0])
    attack(f, "Unicorn", blocks={"Unicorn": "Fox"})
    do(f, "end")
    assert at(f, "Unicorn").damage == 0


def test_an_attack_as_the_wiki_tells_it():
    f = table(["Unicorn", "Lone Wolf"], ["Jellyfish", "Fox"], hand=["Fox"])
    do(f, "send", "Unicorn")
    do(f, "send", "Lone Wolf")
    assert C.forecast(f).seats[1].capital == 30 - 2 - 4 and capital(f)[1] == 30
    do(f, "back", "Lone Wolf")
    do(f, "fight")
    do(f, "block", "Jellyfish", "Unicorn")
    assert [m for m, _ in C.legal(f) if m[0] == "block"] == []  # nobody else attacks, and one is enough
    do(f, "done")
    assert capital(f)[1] == 30 and at(f, "Jellyfish").damage == 2
    assert "send" not in kinds(f) and "play" in kinds(f)
    do(f, "play", "Fox")
    do(f, "end")
    assert at(f, "Unicorn").spent and not f.can_block(at(f, "Unicorn"), at(f, "Jellyfish"))
    assert f.can_block(at(f, "Fox", 0), at(f, "Jellyfish"))     # it came a turn ago and may block


def test_a_turn_as_the_wiki_tells_it():
    f = C.new_floor(5, (deck("Bear Raid"), deck("Quick Money")), first=0)
    do(f, "keep")
    do(f, "keep")
    seen = []
    for _ in range(2 * C.CASH_MOST + 2):
        seen.append(f.seats[f.active].cash)
        do(f, "end")
    assert seen == [min(C.CASH_MOST, C.FIRST_CASH + i // 2) for i in range(2 * C.CASH_MOST + 2)]
    f = table([("Unicorn", 0)], hand=["Fox"] * C.HAND_MOST, cash=5, library=[], tape=[0] * 9)
    do(f, "borrow", "Unicorn", 2)
    assert f.seats[0].cash == 7
    lost = []
    for _ in range(3):
        before = capital(f)[0]
        do(f, "end")
        do(f, "end")
        lost.append(before - capital(f)[0])
    assert lost == [1, 2, 3]
    f = table(hand=["Fox"] * C.HAND_MOST, library=["Hare"] * 3)
    do(f, "end")
    do(f, "end")
    assert len(hand(f)) == C.HAND_MOST and [card.name for _, card in f.seats[0].discard] == ["Hare"]


def test_the_kinds_of_cards_as_the_wiki_tells_it():
    f = table(["Unicorn"], hand=["Rocket Boots", "Riptide", "Riptide", "Ticker"])
    do(f, "play", "Rocket Boots", "Unicorn")
    assert f.room(at(f, "Unicorn")) == CARDS["Unicorn"].credit + CARDS["Rocket Boots"].credit
    do(f, "play", "Riptide")
    assert not [m for m, _ in C.legal(f) if m[0] == "play" and dict(f.seats[0].hand)[m[1]].name == "Riptide"]
    do(f, "play", "Ticker")
    assert at(f, "Ticker") and [p.card.name for p in f.seats[0].hidden] == ["Riptide"]
    f = table(["Unicorn", "Lone Wolf"], ["Fox"], hidden=["Riptide"])
    attack(f, "Unicorn", "Lone Wolf")
    assert not f.seats[1].hidden and hand(f) == ["Lone Wolf"]   # by itself, at the first attack


def test_the_words_on_traders_as_the_wiki_tells_it():
    f = table(hand=["Hare"], theirs=["Fox"])
    do(f, "play", "Hare")
    attack(f, "Hare")
    assert capital(f)[1] == 28
    f = table(["Hummingbird"], ["Fox"])
    attack(f, "Hummingbird")
    assert f.phase == "main" and capital(f)[1] == 28
    f = table([("Bull Calf", 2)], ["Hare"])
    attack(f, "Bull Calf", blocks={"Bull Calf": "Hare"})
    assert capital(f)[1] == 30 - (3 - CARDS["Hare"].health)
    f = table([("Fox", 1)], hand=["Umbrella"])
    do(f, "play", "Umbrella", "Fox")
    f.kill(at(f, "Fox"))
    f.settle()
    assert at(f, "Fox").debt == 0 and capital(f)[0] == 30


def test_the_start_and_the_end_as_the_wiki_tells_it():
    f = C.new_floor(5, (deck("Bear Raid"), deck("Quick Money")), first=0)
    assert [len(s.hand) for s in f.seats] == [C.HAND, C.HAND + C.SECOND_MORE] and capital(f) == (C.CAPITAL, C.CAPITAL)
    f = table([("Unicorn", 2)], ["Fox"], capital=(1, 1), tape=[1])
    f.lose(1, 3)
    f.lose(0, 2)
    f.settle()
    assert f.winner == 0
    f = table(capital=(1, 1))
    f.lose(1, 2)
    f.lose(0, 2)
    f.settle()
    assert f.winner == 1                                       # even: the one whose turn it is not


def test_the_signs_as_the_wiki_tells_it():
    """Whatever the street can draw as a sign stands in the chapter: every one of `signs.tsx`, each word of a Trader, each
    weather, and the strips of a banner."""
    chapter = next(s for s in wiki.build().manual if s.id == "signs")
    told = set(re.findall(r"\{(\w+)", " ".join(chapter.paragraphs)))
    drawing, street = client_source("games/finance/Told.tsx"), client_source("games/finance/signs.tsx")
    table_ = drawing[drawing.index("const SIGNS"):]
    assert told == set(re.findall(r"^  (\w+): ", table_[:table_.index("\n};")], re.M))
    signs = set(re.findall(r"^export (?:function|const) ([A-Z]\w+)", street, re.M)) - {"Drawn", "Fitted", "TapAgain"}  # words, and what holds a drawing
    assert signs and {s for s in signs if f"<{s}" not in drawing} == set()
    words = re.findall(r"^  (\w+): \{ title", street, re.M)
    assert set(C.KEYWORDS) <= set(words) and [w for w in words if f'of="{w}"' not in drawing] == []
    assert {int(r) for r in re.findall(r"flag\((\d)\)", drawing)} == set(C.RATES)
    strips = re.findall(r'className="(fi-(?:gold|black|red))"', client_source("games/finance/Street.tsx"))
    assert len(strips) == 3 and [s for s in strips if f'"{s}"' not in drawing] == []
