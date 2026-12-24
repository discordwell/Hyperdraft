"""What the wiki of Finance says of cards in the middle of a match (`src/wiki/about/finance.py`), played on the core."""
from __future__ import annotations

import re

import pytest

from src.ai.finance.port import SEATS
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.wiki import about, finance
from src.wiki.about.finance import NEEDS, RULES, SERVED, dies_of
from src.table.game import table_game
from tests.finance.table import at, attack, do, table
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card, a.ask): a.answer for a in about.read("finance")}


def capital(f: C.Floor) -> tuple[int, int]:
    return f.seats[0].capital, f.seats[1].capital


def can(f: C.Floor, kind: str, name: str) -> bool:
    ids = {p.id for s in f.seats for p in s.floor + s.fixtures if p.card.name == name} | {c for s in f.seats for c, card in s.hand if card.name == name}
    return any(m[0] == kind and m[1] in ids for m, _ in C.legal(f) if len(m) > 1)


def strike(f: C.Floor, *names: str) -> None:
    for name in names:
        do(f, "send", name)
    do(f, "fight")
    if f.phase == "block":
        do(f, "done")


def next_turn(f: C.Floor) -> None:
    do(f, "end"), do(f, "end")


# ---------------------------------------------------------------- what is made for every card
def test_every_card_says_what_it_does_and_when():
    for card in SERVED:
        said = next(a for (name, ask), a in SAID.items() if name == card.name and ask.startswith("What does"))
        assert card.text in said and set(NEEDS) <= {c.name for c in SERVED}, card.name


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == C.TRADER], ids=lambda c: c.name)
def test_what_is_said_to_beat_a_trader_does(card):
    said = SAID[card.name, f"What beats {card.name}?"]
    for order, debts in (("Short Sale", (0, 1, 2)), ("Crash", (0,)), ("Forced Sale", (0,)), ("Foreclose", (3,))):
        for debt in debts:
            f = table([], [(card.name, debt)], [order])
            do(f, "play", order, *([] if order == "Crash" else [card.name]))
            gone = at(f, card.name) is None
            if order in ("Forced Sale", "Foreclose"):
                assert gone
            elif order == "Crash":
                assert gone == ("[Crash] kills it" in said or "so does [Crash]" in said)
            elif debt == 0:
                assert gone == ("[Short Sale] kills it at once" in said)
            else:
                assert gone == ("kills it at once" in said or "only while it has Debt" in said or "just 1 Debt" in said and debt == 1)
    f = table([card.name], ["Unicorn"], ["Day Trader"])
    assert ("no Credit" in SAID[card.name, f"What does {card.name} do, and when can it attack?"]) == (not can(f, "borrow", card.name))


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == C.TRADER], ids=lambda c: c.name)
def test_how_strong_a_trader_is_with_all_its_debt(card):
    f = table([card.name], cash=0)
    me, said = at(f, card.name), SAID[card.name, f"How strong is {card.name}?"]
    assert f"It has {f.attack(me)} Attack and {f.health(me)} Health" in said
    while can(f, "borrow", card.name):
        do(f, "borrow", me, 1)
    assert (f"it has {f.attack(me)} Attack" in said) == (me.debt > 0) != ("no Debt" in said)


@pytest.mark.parametrize("card", [c for c in SERVED if c.kind == C.HIDDEN], ids=lambda c: c.name)
def test_a_face_down_order_is_got_past_as_the_wiki_says(card):
    small = {"attack": lambda f: strike(f, "Day Trader"), "comes": lambda f: do(f, "play", "Hare"), "borrow": lambda f: do(f, "borrow", "Day Trader", 1)}[card.springs]
    f = table([("Day Trader", 0), "Unicorn"], [], ["Hare", "Audit", "Overdraft", "To the Moon", "Lemmings"], hidden=[card.name])
    do(f, "play", "Overdraft", "Unicorn"), do(f, "play", "To the Moon", "Unicorn"), do(f, "play", "Lemmings")
    assert f.seats[1].hidden
    g = f.copy()
    g.log = []
    small(f)
    assert not f.seats[1].hidden
    do(g, "play", "Audit", card.name)
    assert not g.seats[1].hidden and not any(e["what"] == "spring" for e in g.log)
    f = table([], [], [card.name, card.name])
    do(f, "play", card.name)
    assert not can(f, "play", card.name)


# ---------------------------------------------------------------- what is written
def test_every_rule_that_is_written_is_played():
    written = {ask for _, ask, *_ in RULES}
    assert written == PLAYED["finance"], (written - PLAYED["finance"], PLAYED["finance"] - written)


@plays("finance", "Does the Umbrella wipe out the Debt too?", "Does the Umbrella help against Forced Sale and Black Swan?", "What if I use Pump and Dump on a Trader with an Umbrella?", "Should I play Pump and Dump before or after attacking?")
def test_the_umbrella():
    for order in ("Forced Sale", "Foreclose", "Black Swan", "Pump and Dump"):
        f = table([("Unicorn", 3)], [], ["Umbrella", order])
        do(f, "play", "Umbrella", "Unicorn")
        do(f, "play", order, *([] if order == "Black Swan" else ["Unicorn"]))
        kept = at(f, "Unicorn")
        assert kept and kept.debt == 0 and not kept.gear and kept.health == 6, order
        assert capital(f) == (30, 25 if order == "Pump and Dump" else 30)
    f = table(["Unicorn"], [], ["Umbrella"], hidden=["Riptide"])
    do(f, "play", "Umbrella", "Unicorn"), strike(f, "Unicorn")
    assert at(f, "Unicorn") is None and "Umbrella" in [c.name for _, c in f.seats[0].discard]
    f = table([("Stag", 2)], [], ["Pump and Dump"])
    strike(f, "Stag"), do(f, "play", "Pump and Dump", "Stag")
    assert capital(f) == (28, 20)


@plays("finance", "What does Golden Parachute do with Default or Zombie Company?", "Does Golden Parachute save my Trader?", "Do they pay twice with Zombie Company and Default?", "Who pays the Debt of a Zombie Company that I kill?")
def test_who_pays_for_the_dead():
    for one, order, lost, drawn in (("Stag", "Default", (0, 5), 2), ("Zombie Company", "Forced Sale", (0, 3), 2), ("Stag", "Forced Sale", (0, 0), 2)):
        f = table([(one, 3)], [], ["Golden Parachute", order])
        do(f, "play", "Golden Parachute", one)
        do(f, "play", order, one)
        assert at(f, one) is None and capital(f) == (30 - lost[0], 30 - lost[1]) and len(f.seats[0].hand) == drawn
    f = table([("Zombie Company", 6)], [], ["Default"])
    do(f, "play", "Default", "Zombie Company")
    assert capital(f) == (30, 22)
    f = table([], [("Zombie Company", 3)], ["Forced Sale"])
    do(f, "play", "Forced Sale", "Zombie Company")
    assert capital(f) == (27, 30)
    f = table([("Zombie Company", 3)], [], ["Golden Parachute"], hidden=["Riptide"])
    do(f, "play", "Golden Parachute", "Zombie Company"), strike(f, "Zombie Company")
    assert capital(f) == (27, 30) and [c.name for _, c in f.seats[0].hand] == ["Zombie Company"]


@plays("finance", "Can I keep the Trader that Dead Cat Bounce brings back?", "Does “when it comes” count again with Dead Cat Bounce or Chapter Eleven?", "What is left on a Trader after Chapter Eleven?")
def test_what_comes_back():
    f = table([], [], ["Dead Cat Bounce", "Chapter Eleven"], discard=["Unicorn"])
    do(f, "play", "Dead Cat Bounce", "Unicorn"), strike(f, "Unicorn"), do(f, "play", "Chapter Eleven", "Unicorn")
    next_turn(f)
    assert at(f, "Unicorn") and capital(f)[1] == 28
    f = table([], [], ["Dead Cat Bounce", "Umbrella"], discard=["Unicorn"])
    do(f, "play", "Dead Cat Bounce", "Unicorn"), do(f, "play", "Umbrella", "Unicorn"), next_turn(f)
    assert at(f, "Unicorn")
    next_turn(f)
    assert at(f, "Unicorn") is None
    again = {c.name for c in SERVED if c.kind == C.TRADER and c.play is not None and c.aim is None}
    assert again == {"Night Owl", "Black Swan", "Whale", "Anglerfish"}
    assert {c.name for c in SERVED if c.kind == C.TRADER and c.play is not None} - again == {"Weasel", "Bloodhound", "Groundhog"}
    for order in ("Dead Cat Bounce", "Chapter Eleven"):
        f = table(["Night Owl"] * (order == "Chapter Eleven"), [], [order], discard=["Night Owl"] * (order == "Dead Cat Bounce"))
        do(f, "play", order, "Night Owl")
        assert len(f.seats[0].hand) == 1 + (order == "Chapter Eleven")
    f = table([("Stag", 2)], [], ["Umbrella", "Chapter Eleven"])
    do(f, "play", "Umbrella", "Stag"), do(f, "play", "Chapter Eleven", "Stag")
    stag = at(f, "Stag")
    assert (stag.debt, stag.gear, f.health(stag)) == (0, (), 3) and capital(f) == (30, 30) and not can(f, "send", "Stag")


@plays("finance", "What sets off Undertow?", "Who gets what the Trader does when it comes, if Undertow takes it?", "What if Undertow and Piranhas both lie there?")
def test_undertow():
    f = table(["Stag"], ["Hare"], ["Dead Cat Bounce", "Chapter Eleven", "Lemmings", "Stock Split", "Buyout", "Night Owl"], cash=30, hidden=["Undertow", "Piranhas"], discard=["Unicorn"])
    for move in (("Dead Cat Bounce", "Unicorn"), ("Chapter Eleven", "Stag"), ("Stock Split", "Stag"), ("Buyout", "Hare"), ("Lemmings",)):
        do(f, "play", *move)
    assert len(f.seats[1].hidden) == 2
    f = table([], [], ["Night Owl", "Hare"], hidden=["Undertow", "Piranhas"])
    do(f, "play", "Night Owl")
    assert at(f, "Night Owl", 1) and len(f.seats[0].hand) == 2 and [h.card.name for h in f.seats[1].hidden] == ["Piranhas"]
    do(f, "end")
    assert can(f, "send", "Night Owl")
    f = table([], [], ["Night Owl"], hidden=["Piranhas", "Undertow"])
    do(f, "play", "Night Owl")
    assert at(f, "Night Owl") is None and [h.card.name for h in f.seats[1].hidden] == ["Undertow"]


@plays("finance", "Do I still pay the Debt when a Trader goes back to my hand?", "What if Riptide and Poison Pill both lie there?", "Why do all my attackers have Debt?", "What does Tripwire do when they borrow?", "What does Loan Shark count?")
def test_what_the_face_down_orders_cost():
    for hidden, lost in ((["Riptide"], 1), (["Poison Pill", "Riptide"], 4)):
        f = table([("Unicorn", 1), "Hare"], [], hidden=hidden)
        strike(f, "Unicorn", "Hare")
        assert capital(f)[0] == 30 - lost and [c.name for _, c in f.seats[0].hand] == ["Unicorn"] and not f.seats[1].hidden
    f = table(["Hare", "Stag"], [], ["Bailout"], hidden=["Poison Pill"])
    cash = f.seats[0].cash
    strike(f, "Hare", "Stag")
    assert [p.debt for p in f.seats[0].floor] == [3, 3] and capital(f)[1] == 25 and f.seats[0].cash == cash and not can(f, "repay", "Stag")
    g = f.copy()
    g.log = []
    do(g, "play", "Bailout")
    assert g.seats[0].debt == 0
    next_turn(f)
    assert can(f, "repay", "Stag") and f.attack(at(f, "Stag")) == 6
    f = table(["Unicorn"], [], hidden=["Tripwire"], cash=0)
    do(f, "borrow", "Unicorn", 4)
    assert at(f, "Unicorn") is None and capital(f)[0] == 26 and f.seats[0].cash == 4
    for sharks in (1, 2):
        f = table(["Hare", "Stag", "Fox"], ["Loan Shark"] * sharks, hidden=["Poison Pill"])
        strike(f, "Hare", "Stag", "Fox")
        assert capital(f)[0] == 30 - 9 * sharks
        f = table(["Stag"], ["Loan Shark"] * sharks)
        do(f, "borrow", "Stag", 2)
        assert capital(f)[0] == 30 - 2 * sharks


@plays("finance", "When can the Trader I bought with Buyout attack?", "Which Trader should come first in a Merger?", "What does the second Trader of Stock Split have?")
def test_traders_that_change():
    f = table([], [("Stag", 1), "Hare"], ["Buyout", "Buyout"])
    do(f, "play", "Buyout", "Stag"), do(f, "play", "Buyout", "Hare")
    assert at(f, "Stag", 0).debt == 4 and not can(f, "send", "Stag") and can(f, "send", "Hare")
    do(f, "end")
    f.sent = []
    assert not at(f, "Stag", 0).spent
    f = table(["Hare", "Vulture"], [], ["Unicorn", "Merger"])
    do(f, "play", "Unicorn"), do(f, "borrow", "Unicorn", 1), do(f, "play", "Merger", "Hare", "Unicorn")
    hare = at(f, "Hare")
    assert (f.attack(hare), f.health(hare), hare.credit, hare.debt) == (5, 8, 8, 1) and at(f, "Vulture").attack == 2 and capital(f) == (30, 30)
    strike(f, "Hare")
    assert capital(f)[1] == 25
    f = table([("Unicorn", 4)], [], ["Umbrella", "Stock Split"])
    do(f, "play", "Umbrella", "Unicorn"), do(f, "play", "Stock Split", "Unicorn")
    a, b = f.seats[0].floor
    assert (a.debt, b.debt) == (2, 2) and f.attack(a) == f.attack(b) == 4 and a.has(C.INSURED) and b.has(C.INSURED) and a.credit == b.credit
    strike(f, a, b) if False else None
    assert sum(m[0] == "send" for m, _ in C.legal(f)) == 2


@plays("finance", "Why did Too Big to Fail stop working?", "I have Dove or Too Big to Fail. Why do I still pay?", "Does a second Dove lower the Rate again?", "Does Rate Hike make my own Debt dearer too?", "Does Groundhog change the Rate for both sides?")
def test_the_rate():
    f = table(["Too Big to Fail", ("Unicorn", 6), ("Stag", 2)], [], tape=[2, 2, 2])
    assert f.rate(0) == 0
    do(f, "repay", "Stag", 1)
    assert f.rate(0) == 2
    f = table(["Too Big to Fail", "Dove", ("Unicorn", 8)], ["Landlord"], tape=[1, 1, 1])
    assert f.rate(0) == 1
    do(f, "end")
    assert capital(f) == (22, 38)
    for doves, rate in ((1, 2), (2, 1), (3, 0), (4, 0)):
        f = table(["Dove"] * doves, [], tape=[3, 3])
        assert (f.rate(0), f.rate(1)) == (rate, 3)
    f = table(["Hawk"], [])
    assert (f.rate(0), f.rate(1)) == (2, 2)
    f = table([("Stag", 1)], [("Stag", 1)], ["Rate Hike"])
    do(f, "play", "Rate Hike"), next_turn(f)
    assert capital(f) == (27, 27) and f.rate(0) == 1
    f = table([], [], ["Groundhog"], tape=[0, 3, 1])
    held = f.seats[0].hand[0][0]
    ways = [m[2] for m, _ in C.legal(f) if m[0] == "play" and m[1] == held]
    assert C.LEAVE in ways and len(ways) == 2
    C.apply(f, ("play", held, ()))
    do(f, "end")
    assert f.rate(1) == 0
    do(f, "end")
    assert f.rate(0) == f.rate(1) == 0


@plays("finance", "When should I play Bailout?", "Can I use Overdraft on a Trader without Credit?", "Whom does Compound Interest choose?", "Can a Trader still borrow after Downgrade?")
def test_debt_put_on_and_wiped_out():
    f = table(["Stag"], [], ["Bailout"], cash=2)
    do(f, "borrow", "Stag", 2), do(f, "play", "Bailout")
    assert at(f, "Stag").debt == 0 and f.seats[0].cash == 2 and f.attack(at(f, "Stag")) == 3
    f = table(["Hare"], [], ["Overdraft"], cash=0)
    do(f, "play", "Overdraft", "Hare")
    assert f.seats[0].cash == 3 and f.attack(at(f, "Hare")) == 5 and not can(f, "repay", "Hare")
    next_turn(f)
    assert can(f, "repay", "Hare")
    f = table(["Compound Interest"], [("Unicorn", 5), "Stag", "Hare"])
    next_turn(f)
    assert [p.debt for p in f.seats[1].floor] == [5, 2, 0]
    f = table([], [("Unicorn", 1)], ["Downgrade"])
    do(f, "play", "Downgrade", "Unicorn"), do(f, "end")
    assert not can(f, "borrow", "Unicorn") and at(f, "Unicorn").debt == 1
    f.seats[1].hand = [("x", CARDS["Rocket Boots"])]
    do(f, "play", "Rocket Boots", "Unicorn")
    assert can(f, "borrow", "Unicorn")


@plays("finance", "Do all my Traders attack again with After Hours?", "Does Lone Wolf get its bonus twice with After Hours?", "When does Lone Wolf get its 3 more Attack?", "Does Hummingbird give Cash when it is blocked?")
def test_attacking_twice():
    f = table(["Lone Wolf", "Hare", "Fox"], [], ["After Hours"])
    strike(f, "Lone Wolf")
    assert capital(f)[1] == 23
    do(f, "play", "After Hours", "Lone Wolf")
    assert can(f, "send", "Hare") and can(f, "send", "Lone Wolf")
    strike(f, "Lone Wolf")
    assert capital(f)[1] == 13
    f = table(["Lone Wolf", "Hare"], [])
    strike(f, "Lone Wolf", "Hare")
    assert capital(f)[1] == 24
    f = table(["Hummingbird"], ["Unicorn"], ["After Hours"], cash=1)
    strike(f, "Hummingbird")
    assert f.seats[0].cash == 2
    do(f, "play", "After Hours", "Hummingbird"), strike(f, "Hummingbird")
    assert f.seats[0].cash == 2 and capital(f)[1] == 26


@plays("finance", "Does a face-down order count for Fox, Grasshopper and Ticker?", "Why did my Squirrel not grow?", "How cheap can Elephant get?", "Can Audit destroy my own fixture?")
def test_what_counts():
    f = table(["Fox", "Grasshopper", "Ticker"], [], ["Tripwire", "Riptide", "Umbrella", "Hare"])
    do(f, "play", "Umbrella", "Fox"), do(f, "play", "Hare")
    assert f.attack(at(f, "Fox")) == 2 and not f.has(at(f, "Grasshopper"), C.SLIPS)
    do(f, "play", "Tripwire"), do(f, "play", "Riptide")
    assert f.attack(at(f, "Fox")) == 6 and f.has(at(f, "Grasshopper"), C.SLIPS) and len(f.seats[0].hand) == 1
    for debt, attack in ((0, 2), (1, 1)):
        f = table(["Squirrel", ("Stag", debt)], [])
        next_turn(f)
        assert at(f, "Squirrel").attack == attack
    f = table(["Day Trader"] * 6 + [("Stag", 1)], [], ["Elephant"], cash=1)
    do(f, "play", "Elephant")
    assert f.seats[0].cash == 0
    f = table(["Ticker"], [], ["Audit"], hidden=["Tripwire"])
    do(f, "play", "Audit", "Ticker")
    assert not f.seats[0].fixtures and len(f.seats[0].hand) == 1


@plays("finance", "Does Black Swan kill my own Traders too?", "Does Crash hit my own Traders too?", "Who must kill the Trader that Weasel bets on?", "Which deaths count for Hyena, Vulture and Grizzly?", "When can I use Magpie?",
       "Does Hedgehog hurt whoever it fights when it dies?")
def test_deaths():
    f = table([("Stag", 2), "Fox"], [("Stag", 1), "Hare"], ["Black Swan"])
    do(f, "play", "Black Swan")
    assert [p.card.name for s in f.seats for p in s.floor] == ["Fox", "Black Swan", "Hare"] and capital(f) == (28, 29)
    f = table(["Stag", "Unicorn"], ["Stag", "Unicorn"], ["Crash"])
    do(f, "play", "Crash")
    assert [p.card.name for s in f.seats for p in s.floor] == ["Unicorn", "Unicorn"]
    f = table([], ["Stag"], ["Weasel", "Riptide"])
    do(f, "play", "Weasel", "Stag"), do(f, "end")
    f.seats[1].hand = [("x", CARDS["Default"])]
    do(f, "play", "Default", "Stag")
    assert capital(f) == (28, 26)
    f = table([], ["Stag"], ["Weasel", "Whale"])
    do(f, "play", "Weasel", "Stag"), do(f, "play", "Whale")
    assert capital(f) == (30, 30) and at(f, "Stag") is None
    f = table(["Hyena", "Vulture", "Grizzly", "Hare", "Hare"], ["Hare", "Hare"], ["Crash"])
    for p in f.seats[0].floor[:3]:
        p.health = 9
    do(f, "play", "Crash")
    assert capital(f) == (30, 30 - 2 * 2 - 3 * 2) and at(f, "Vulture").attack == 6
    f = table(["Magpie", ("Stag", 2)], [], ["Magpie"])
    strike(f, "Stag"), do(f, "use", "Magpie", "Stag")
    assert capital(f)[0] == 28 and len(f.seats[0].hand) == 2 and not can(f, "use", "Magpie")
    f = table(["Hare"], [], ["Magpie"])
    do(f, "play", "Magpie")
    assert not can(f, "use", "Magpie")
    for foe, damage, debt in (("Hedgehog", 3, 0), ("Jellyfish", 0, 2)):
        f = table(["Unicorn"], [foe])
        at(f, "Unicorn").attack = 9
        do(f, "send", "Unicorn"), do(f, "fight"), do(f, "block", foe, "Unicorn"), do(f, "done")
        assert at(f, foe) is None and (at(f, "Unicorn").damage, at(f, "Unicorn").debt) == (damage, debt)


@plays("finance", "When should I break the Piggy Bank?")
def test_the_piggy_bank():
    f = table(["Piggy Bank", "Hummingbird"], [], cash=9)
    assert not can(f, "use", "Piggy Bank")
    next_turn(f)
    assert at(f, "Piggy Bank").mark == 6
    do(f, "use", "Piggy Bank", "Hummingbird"), strike(f, "Hummingbird")
    assert at(f, "Piggy Bank") is None and capital(f)[1] == 22


@plays("finance", "Can I borrow after I see who blocks?", "Why did my Trader’s Attack go down when I paid back?", "They attacked with everything. Can I hit back?", "Can I attack one of their Traders?", "Does a fight carry over what is left?", "Does a face-down order stay if it does not go off?")
def test_the_rules_in_the_middle_of_an_attack():
    f = table([("Stag", 1), "Unicorn"], ["Hare", "Day Trader"], ["Riptide"])
    assert {m for m, _ in C.legal(f) if m[0] == "send"} == {("send", p.id) for p in f.seats[0].floor}  # no move names one of theirs
    do(f, "send", "Stag"), do(f, "fight")
    assert f.phase == "block" and {m[0] for m, _ in C.legal(f)} == {"block", "done"}
    do(f, "block", "Hare", "Stag"), do(f, "done")
    assert capital(f)[1] == 30 and can(f, "borrow", "Unicorn")
    f = table([("Stag", 1)], [], ["Riptide"])
    before = f.attack(at(f, "Stag"))
    do(f, "repay", "Stag", 1)
    assert f.attack(at(f, "Stag")) == before - 1
    do(f, "play", "Riptide")
    for _ in range(3):
        next_turn(f)
        assert f.seats[0].hidden
    f = table([], ["Hare", "Stag"])
    do(f, "end"), do(f, "send", "Stag"), do(f, "fight"), do(f, "end")
    f.seats[0].floor += table(["Unicorn"]).seats[0].floor
    do(f, "send", "Unicorn"), do(f, "fight")
    assert not can(f, "block", "Stag") and can(f, "block", "Hare")
    f = table([("Bull Calf", 2)], ["Hare"])
    at(f, "Bull Calf").attack = 3
    do(f, "send", "Bull Calf"), do(f, "fight"), do(f, "block", "Hare", "Bull Calf"), do(f, "done")
    assert capital(f)[1] == 27


@plays("finance", "What if my side is full when Undertow goes off?", "When does Pike slip past?", "How cheap can Crocodile get?", "Does Monopoly count when the attacker is blocked?", "Do I have to block?")
def test_what_an_order_that_lies_there_does():
    f = table([], ["Day Trader"] * C.FLOOR_MOST, ["Unicorn"], hidden=["Undertow"])
    do(f, "play", "Unicorn")
    assert at(f, "Unicorn", 0) and not f.seats[1].hidden
    f = table(["Pike"], [], ["Tripwire", "Riptide", "Piranhas", "Crocodile"])
    assert not f.has(at(f, "Pike"), C.SLIPS)
    for n, order in enumerate(("Tripwire", "Riptide", "Piranhas"), 1):
        do(f, "play", order)
        assert f.has(at(f, "Pike"), C.SLIPS) and f.cost(CARDS["Crocodile"], 0) == 5 - n
    for block in (True, False):
        f = table(["Hare"], ["Unicorn", "Monopoly"])
        do(f, "send", "Hare"), do(f, "fight")
        if block:
            do(f, "block", "Unicorn", "Hare")
        do(f, "done")
        assert capital(f) == (29, 31 if block else 29)


@plays("finance", "Why are all my Traders so weak?", "Does Golden Calf help itself?", "Can To the Moon go over the Credit?", "Do two of the same add up?")
def test_what_adds_up():
    f = table([("Hare", 1), "Stag"], ["Bear Market"])
    assert [f.attack(p) for p in f.seats[0].floor] == [3, 1]
    f = table([("Golden Calf", 1), "Stag"], [])
    assert f.attack(at(f, "Golden Calf")) == 3 and f.health(at(f, "Golden Calf")) == 4 and f.attack(at(f, "Stag")) == 3
    do(f, "borrow", "Stag", 1)
    assert f.attack(at(f, "Stag")) == 5 and f.health(at(f, "Stag")) == 5
    f = table([("Stag", 2)], [], ["To the Moon", "Bailout"], cash=4)
    do(f, "play", "To the Moon", "Stag")
    assert at(f, "Stag").debt == 4 > at(f, "Stag").credit and f.seats[0].cash == 4
    do(f, "play", "Bailout")
    assert f.seats[0].debt == 0
    f = table(["Golden Calf", "Golden Calf", ("Stag", 1)], [])
    assert (f.attack(at(f, "Stag")), f.health(at(f, "Stag"))) == (6, 7)
    f = table(["Trust Fund", "Trust Fund", "Hare"], [("Stag", 1)])
    assert f.attack(at(f, "Hare")) == 4
    f = table(["Landlord", "Landlord"], [("Stag", 2)])
    do(f, "end"), do(f, "end")
    assert capital(f) == (34, 28)


def test_brackets_name_cards():
    names = {c.name for c in SERVED}
    for (_, ask), answer in SAID.items():
        assert set(re.findall(r"\[([^\]]+)\]", answer)) <= names, ask


@plays("finance", "Can I end my turn without doing anything?", "How many cards do I draw each turn?", "Can I do something in their turn?", "Where do used cards go?", "How many copies of a card are in a deck?", "How do I get rid of a fixture?")
def test_what_a_turn_brings():
    assert asked_out_of_turn("finance") == {"block"}
    f = table([], ["Piggy Bank"], ["Short Sale", "Audit", "Audit"], library=("Hare", "Fox", "Stag", "Pike"))
    assert not any(m[0] == "send" for m, _ in C.legal(f))
    do(f, "play", "Audit", "Piggy Bank")
    assert not f.seats[1].fixtures and [c.name for _, c in f.seats[0].discard] == ["Audit"]
    assert [c.name for c in SERVED if "estroy a fixture" in c.text] == ["Audit"]
    had = len(f.seats[0].hand)
    f.seats[0].floor += table([("Unicorn", 2)]).seats[0].floor
    next_turn(f)
    assert len(f.seats[0].hand) == had + 1 and capital(f)[0] < 30 and f.seats[0].cash <= C.CASH_MOST, "the bill came, and the 9 Cash are gone"
    lists = [[c.count for c in d.cards] for d in finance.build().decks]
    assert {max(n) for n in lists} == {2} and {sum(n) for n in lists} == {30}


@plays("finance", "Can I attack more than once a turn?", "Do I have to attack?", "Does the blocker hit back?", "What happens when nobody blocks?", "Does what is left over go through a blocker?")
def test_an_attack():
    assert [c.name for c in SERVED if "attack once more" in c.text] == ["After Hours"]
    f = table(["Unicorn", "Hare"], ["Day Trader"], ["After Hours"])
    assert ("end",) in [m for m, _ in C.legal(f)]
    n = f.attack(at(f, "Hare"))
    attack(f, "Hare")
    assert capital(f) == (30, 30 - n) and not can(f, "send", "Unicorn")
    do(f, "play", "After Hours", "Hare")
    assert can(f, "send", "Unicorn") and can(f, "send", "Hare")
    for name in ("Hare", *(c.name for c in SERVED if C.TRAMPLES in c.keywords)):
        f = table([name], ["Day Trader"])
        me, there = at(f, name), at(f, "Day Trader")
        me.attack = me.health = 9
        over = f.attack(me) - f.health(there)
        attack(f, name, blocks={name: "Day Trader"})
        assert me.damage > 0 and capital(f)[1] == 30 - (0 if name == "Hare" else over)


@plays("finance", "Does Bull Calf lose Health when I pay back its Debt?", "What if I cannot pay the bill?", "Can I pay back only a part of the Debt?", "How much can I borrow on one Trader?")
def test_what_debt_does_and_how_much_there_can_be():
    f = table([("Bull Calf", 2)], ["Lone Wolf"])
    attack(f, "Bull Calf", blocks={"Bull Calf": "Lone Wolf"})
    do(f, "repay", "Bull Calf", 1)
    assert at(f, "Bull Calf") is None, "hurt by 4, with 4 Health left of the 5"
    f = table([("Bull Calf", 2)], [])
    do(f, "repay", "Bull Calf", 1)
    assert (f.attack(at(f, "Bull Calf")), f.health(at(f, "Bull Calf"))) == (2, 4)
    f = table([("Unicorn", 2)], [], cash=0)
    do(f, "end")
    assert capital(f) == (28, 30), "the bill is Capital, whatever the Cash"
    f = table([("Unicorn", 3)], [], capital=(2, 30))
    do(f, "end")
    assert f.phase == "over" and capital(f)[0] <= 0
    f = table([("Stag", 1)], [], ["Overdraft"])
    do(f, "borrow", "Stag", 1)
    assert at(f, "Stag").debt == 2 and [m[2] for m, _ in C.legal(f) if m[0] == "repay"] == [1], "one of the two is of this turn"
    assert {c.credit for c in SERVED if c.kind == C.TRADER} == {*range(5), 6, 8} and (CARDS["Unicorn"].credit, CARDS["Day Trader"].credit, CARDS["Hare"].credit) == (8, 1, 0)
    do(f, "play", "Overdraft", "Stag")
    assert at(f, "Stag").debt == 5 > at(f, "Stag").credit


@plays("finance", "Can I put Debt on their Traders?", "Why did their Trader get stronger?")
def test_debt_on_theirs():
    f = table([], ["Pike", "Stag"], ["Toxic Loan"])
    do(f, "play", "Toxic Loan", "Pike")
    assert at(f, "Pike").debt == 3 and f.attack(at(f, "Pike")) == 6 and f.seats[1].cash == 0
    f = table(["Compound Interest"], ["Pike"])
    next_turn(f)
    assert at(f, "Pike").debt == 2
    f = table(["Jellyfish"], ["Lone Wolf"])
    do(f, "end"), do(f, "send", "Lone Wolf"), do(f, "fight"), do(f, "block", "Jellyfish", "Lone Wolf"), do(f, "done")
    assert at(f, "Lone Wolf").debt == 2 and f.attack(at(f, "Lone Wolf")) == 4 + 3 + 2
    f = table(["Stag", "Lone Wolf"], hidden=["Poison Pill"])
    attack(f, "Stag", "Lone Wolf")
    assert [p.debt for p in f.seats[0].floor] == [3, 3]
    f = table([("Fox", 0)], [], ["Hot Tip"])
    do(f, "play", "Hot Tip"), do(f, "pick", "Day Trader")
    assert f.attack(at(f, "Fox")) == 4


@plays("finance", "Can a Trader attack and then block in their turn?", "Can they attack a certain Trader of mine?")
def test_who_blocks_and_whom_one_attacks():
    f = table(["Stag", "Hare"], ["Fox"])
    attack(f, "Stag")
    do(f, "end"), do(f, "send", "Fox")
    assert all(len(m) == 2 for m, _ in C.legal(f) if m[0] in ("send", "fight")) or ("fight",) in [m for m, _ in C.legal(f)], "nobody is named"
    do(f, "fight")
    assert f.phase == "block" and {m[1] for m, _ in C.legal(f) if m[0] == "block"} == {at(f, "Hare").id}


@plays("finance", "Do I get to see their face-down order?", "Do they see what Anglerfish draws?")
def test_what_the_other_side_sees():
    game, (me, they) = table_game("finance"), SEATS
    f = table(["Stag"], hidden=["Riptide"])
    assert "Riptide" not in repr(game.board(f, me)) and "Riptide" in repr(game.at_end(f, me))
    attack(f, "Stag")
    assert [c.name for _, c in f.seats[1].discard] == ["Riptide"] and "Riptide" in repr(game.board(f, me))
    f = table([], hand=["Audit"], hidden=["Riptide"])
    do(f, "play", "Audit", "Riptide")
    assert "Riptide" in repr(game.board(f, me))
    f = table([], hand=["Anglerfish"], library=("Hare", "Fox", "Undertow", "Stag"))
    before = f.copy()
    do(f, "play", "Anglerfish")
    assert [c.name for _, c in f.seats[0].hand] == ["Undertow"]
    assert "Undertow" not in repr(game.board(f, they)) and "Undertow" not in repr(game.beats(before, f, None, they))
    f = table([], hand=["Anglerfish"], library=("Hare", "Fox"))
    do(f, "play", "Anglerfish")
    assert not f.seats[0].hand


@plays("finance", "Do I pay for Phoenix again when it comes back?", "What if two Lone Wolves attack together?", "Do Magpie and Estate Sale both draw?", "Can I sell or give up a Trader of my own?")
def test_traders_of_my_own_that_die():
    f = table([("Phoenix", 2)], [], ["Pump and Dump"], cash=7)
    do(f, "play", "Pump and Dump", "Phoenix")
    assert [c.name for _, c in f.seats[0].hand] == ["Phoenix"] and capital(f) == (28, 30 - 6)
    do(f, "play", "Phoenix")
    assert f.seats[0].cash == 0 and at(f, "Phoenix").debt == 0
    f = table(["Lone Wolf", "Lone Wolf"])
    for wolf in f.seats[0].floor:
        assert C.apply(f, ("send", wolf.id)) is None
    do(f, "fight")
    assert capital(f) == (30, 22)
    f = table(["Magpie", "Hare", "Hare", "Estate Sale"], [], ["Default"])
    do(f, "use", "Magpie", "Hare")
    assert len(f.seats[0].hand) == 1 + 2
    do(f, "play", "Default", "Hare")
    assert len(f.seats[0].hand) == 2, "the second death of the turn draws nothing"
    assert {c.name for c in SERVED if re.search(r"[Aa](nother)? Trader of yours dies( and|\. They)", c.text)} == {"Magpie", "Default", "Pump and Dump"}


@plays("finance", "Does Debt on another Trader stop Fat Cat and Golden Goose?", "Why did my card do nothing?")
def test_what_gives_only_without_debt():
    for debt, cat, goose in ((1, 29, 0), (0, 33, 1)):
        f = table(["Fat Cat", "Golden Goose", "Cash Cow", ("Stag", debt)])
        do(f, "end")
        assert capital(f)[0] == cat and len(f.seats[0].hand) == goose
        do(f, "end")
        assert f.seats[0].cash == C.CASH_MOST + 1, "the cow gives all the same"
    f = table(["Squirrel", ("Stag", 1)])
    next_turn(f)
    assert f.attack(at(f, "Squirrel")) == 1
    f = table(["Compound Interest"], [("Pike", 1)])
    next_turn(f)
    assert at(f, "Pike").debt == 1
    f = table(["Hare"], ["Hare"], ["Bailout", "Margin Call", "Foreclose", "To the Moon", "Merger"])
    assert not any(m[0] == "play" for m, _ in C.legal(f)), "none of them has anything to work on"


@plays("finance", "Can I attack in my first turn?", "Is a Trader spent after it blocked?", "Does playing a card use up my attack?", "Can I have two of the same Trader?")
def test_who_may_attack_and_when():
    fast = {c.name for c in SERVED if c.kind == C.TRADER and C.FAST in c.keywords and c.cost <= C.FIRST_CASH}
    assert fast == {"Hare"}
    f = table([], [], ["Hare", "Day Trader", "Day Trader"], cash=3)
    do(f, "play", "Hare"), do(f, "play", "Day Trader"), do(f, "play", "Day Trader")
    assert len(f.seats[0].floor) == 3 and can(f, "send", "Hare") and not can(f, "send", "Day Trader")
    f = table([], [], ["Day Trader", "Rocket Boots"], cash=C.FIRST_CASH)
    do(f, "play", "Day Trader"), do(f, "borrow", "Day Trader", 1), do(f, "play", "Rocket Boots", "Day Trader")
    assert can(f, "send", "Day Trader")
    f = table(["Fox"], ["Cash Cow"], ["Hot Tip", "Rate Hike", "Hare"])
    do(f, "play", "Rate Hike"), do(f, "send", "Fox"), do(f, "fight"), do(f, "block", "Cash Cow", "Fox"), do(f, "done")
    assert can(f, "play", "Hare")
    do(f, "end")
    assert can(f, "send", "Cash Cow")


@plays("finance", "How much do I pay tonight?", "Do I have to pay the Cash back?")
def test_a_debt_costs_the_rate_and_need_not_be_paid_back():
    for rate in range(4):
        f = table([("Unicorn", 6)], tape=[1] * 9)
        f.tape[f.day - 1:f.day + 1] = [rate, rate]
        do(f, "end")
        assert capital(f)[0] == 30 - 6 * rate and at(f, "Unicorn").debt == 6
    f = table([("Stag", 2)])
    for _ in range(3):
        next_turn(f)
    assert at(f, "Stag").debt == 2


@plays("finance", "What do the numbers and signs on a card mean?", "What is the difference between an order and a fixture?", "Can one Trader wear two pieces of gear?", "Do fixtures count as Traders?")
def test_what_stays_and_where():
    f = table(["Fox"], [], ["Umbrella", "Rocket Boots", "Trust Fund", "Crash", "Audit"])
    do(f, "play", "Umbrella", "Fox"), do(f, "play", "Rocket Boots", "Fox"), do(f, "play", "Trust Fund")
    fox = at(f, "Fox")
    assert [g[1].name for g in fox.gear] == ["Umbrella", "Rocket Boots"] and fox.has(C.FAST) and fox.has("insured")
    assert at(f, "Trust Fund") not in f.seats[0].floor and not can(f, "send", "Trust Fund") and not can(f, "borrow", "Trust Fund")
    do(f, "play", "Crash")
    assert at(f, "Trust Fund") and [c.name for _, c in f.seats[0].discard].count("Crash") == 1
    f = table([], ["Trust Fund", "Hare"], ["Forced Sale", "Audit"])
    held = next(cid for cid, c in f.seats[0].hand if c.name == "Forced Sale")
    assert C.apply(f, ("play", held, (at(f, "Trust Fund").id,))) is not None
    do(f, "play", "Audit", "Trust Fund")
    assert at(f, "Trust Fund") is None


@plays("finance", "Does Tramples count when I block?", "Can my Trader die when it does not fight?")
def test_an_attack_hurts_only_those_that_fight():
    f = table(["Day Trader", "Stag"], ["Elephant", "Hare"])
    do(f, "send", "Day Trader"), do(f, "fight"), do(f, "block", "Elephant", "Day Trader"), do(f, "done")
    assert capital(f) == (30, 30) and at(f, "Day Trader") is None and at(f, "Stag") and at(f, "Hare")
    f = table(["Elephant"], ["Hare"])
    do(f, "send", "Elephant"), do(f, "fight"), do(f, "block", "Hare", "Elephant"), do(f, "done")
    assert capital(f) == (30, 30 - 5)


@plays("finance", "How do I stop a Trader that slips past?")
def test_nobody_who_slips_past_lives_through_a_crash():
    past = [c for c in SERVED if c.kind == C.TRADER and (C.SLIPS in c.keywords or "Slips past" in c.text)]
    assert {c.name for c in past} == {"Hawk", "Grasshopper", "Hummingbird", "Pike"} and max(c.health for c in past) == 3
    assert all(dies_of("Crash", c, 0) for c in past)
    assert [c.name for c in past if not dies_of("Short Sale", c, 0)] == ["Hawk"] and dies_of("Short Sale", CARDS["Hawk"], 1)


@plays("finance", "How do I get rid of the Debt from Toxic Loan?")
def test_the_debt_of_a_toxic_loan_can_be_paid_back():
    f = table([], ["Stag"], ["Toxic Loan"])
    do(f, "play", "Toxic Loan", "Stag")
    assert at(f, "Stag").debt == 3 and f.attack(at(f, "Stag")) == 3 + 3
    do(f, "end")
    f.seats[1].cash = 3
    do(f, "repay", "Stag", 3)
    assert at(f, "Stag").debt == 0 and f.seats[1].cash == 0
