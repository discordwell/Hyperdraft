"""The rules of Finance: a turn, an attack, a Debt and every card do what they say. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import re

from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
from src.wiki import finance as wiki
from tests.client import client_source
from tests.table.finance_floor import at, capital, do, go, hand, size, struck, table, wander

FREE = [0] * 9


def moves(f, kind: str) -> list[tuple]:
    return [m for m, _ in C.legal(f) if m[0] == kind]


# The rule of the game: Debt is Cash now and Attack, and costs the Rate each evening; it can be paid back from the turn after, and not out of the air.
def test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back():
    f = go(table([("Unicorn", 1)], hand=["Lone Wolf"], cash=3, tape=[2, 3, 3, 3]), ("play", "Lone Wolf"), ("borrow", "Lone Wolf", CARDS["Lone Wolf"].credit))
    wolf, n = CARDS["Lone Wolf"], CARDS["Lone Wolf"].credit
    assert f.seats[0].cash == n and size(f, "Lone Wolf")[0] == wolf.attack + n and moves(f, "send") == [("send", at(f, "Unicorn").id)], "the Wolf came this turn"
    assert {m[1] for m in moves(f, "borrow")} == {at(f, "Unicorn").id} and {m[1] for m in moves(f, "repay")} == {at(f, "Unicorn").id}
    you = table_game("finance").board(f, "p0")["you"]
    go(f, ("end",))
    assert (you["bill"], you["capital_after_bill"]) == (2 * (n + 1), 30 - 2 * (n + 1)) and capital(f)[0] == you["capital_after_bill"]
    cash = go(f, ("end",)).seats[0].cash
    assert go(f, ("repay", "Lone Wolf", n)).seats[0].cash == cash - n and at(f, "Lone Wolf").debt == 0
    assert go(table([("Unicorn", 6)], tape=[2], capital=(12, 30)), ("end",)).winner == 1, "a bill can be the end"


# A turn brings a card and all the Cash again, one more than the last time; a full hand throws away what it draws, and an empty library costs more each time.
def test_what_a_turn_brings():
    f = go(C.new_floor(5, (deck("Bear Raid"), deck("Quick Money")), first=0), ("keep",), ("keep",))
    assert len(f.seats[1].hand) == C.HAND + C.SECOND_MORE and capital(f) == (C.CAPITAL, C.CAPITAL)
    for turn in range(2 * C.CASH_MOST):
        assert f.seats[f.active].cash == min(C.CASH_MOST, C.FIRST_CASH + turn // 2)
        go(f, ("end",))
    f = go(table(hand=["Fox"] * C.HAND_MOST, library=["Hare"], tape=FREE), ("end",), ("end",))
    assert len(hand(f)) == C.HAND_MOST and [card.name for _, card in f.seats[0].discard] == ["Hare"] and capital(f)[0] == 30
    lost = [30 - capital(go(f, ("end",), ("end",)))[0] for _ in range(3)]
    assert lost == [1, 1 + 2, 1 + 2 + 3]


# The cards that are put back at the start do not come again, and lie under the others.
def test_swapping_the_opening_hand():
    f = C.new_floor(5, (deck("Old Money"), deck("Bull Run")), 0)
    away = [cid for cid, _ in f.seats[0].hand[:2]]
    assert [C.apply(f, ("swap", cid)) for cid in away] == [None, None]
    go(f, ("keep",))
    held = [cid for cid, _ in f.seats[0].hand]
    assert f.active == 1 and len(held) == C.HAND and not set(away) & set(held) and [cid for cid, _ in f.seats[0].library[:2]] == away


# One attack a turn; who is not blocked hits their Capital, who is fights the blocker, and heals by the evening; who has attacked cannot block.
def test_an_attack():
    f = struck(table(["Lone Wolf", "Fox"], ["Hedgehog", "Grizzly"], tape=FREE), "Lone Wolf", "Fox", Lone_Wolf="Grizzly")
    assert capital(f)[1] == 30 - CARDS["Fox"].attack and at(f, "Lone Wolf") is None and at(f, "Grizzly").damage == CARDS["Lone Wolf"].attack
    assert not moves(f, "send")
    go(f, ("end",))
    assert at(f, "Grizzly").damage == 0 and at(f, "Fox").spent
    before = capital(f)[0]
    go(f, ("send", "Hedgehog"), ("fight",))
    assert f.phase == "main" and capital(f)[0] == before - CARDS["Hedgehog"].attack, "nobody can block"
    f = struck(table([("Bull Calf", 2)], ["Hare"]), "Bull Calf", Bull_Calf="Hare")
    assert capital(f)[1] == 30 - (CARDS["Bull Calf"].attack + 2 - CARDS["Hare"].health), "what tramples goes through"


# Whoever dies has its Debt fall due at once, 1 each whatever the Rate; one with an Umbrella owes nothing. Both out at once: it is lost by whose turn it is.
def test_what_a_death_costs():
    f = go(table(theirs=[("Fox", 2)], hand=["Forced Sale"], tape=[3]), ("play", "Forced Sale", "Fox"))
    assert capital(f) == (30, 28)
    f = table([("Fox", 2)], hand=["Umbrella"])
    due = lambda: next(c for c in table_game("finance").board(f, "p0")["cards"].values() if c["name"] == "Fox")["due_if_it_dies"]
    assert due() == 2
    go(f, ("play", "Umbrella", "Fox"))
    assert due() == 0
    f = table(capital=(1, 1))
    f.lose(1, 2), f.lose(0, 2), f.settle()
    assert f.winner == 1


# 24: a hurt Bull Calf stood there with no Health left until the next card was played.
def test_a_hurt_bull_calf_dies_when_the_debt_it_lived_on_is_paid_back():
    f = struck(table([("Bull Calf", 2)], ["Lone Wolf"], cash=2), "Bull Calf", Bull_Calf="Lone Wolf")
    assert f.health(at(f, "Bull Calf")) == 1
    before = capital(f)[0]
    go(f, ("repay", "Bull Calf", 1))
    assert at(f, "Bull Calf") is None and capital(f)[0] == before - 1


# 22: two orders that lay in wait for one attacker stopped the match. The first takes what it is for, the second finds nobody and stays.
def test_two_face_down_orders_for_one_trader():
    f = struck(table(["Fox"], hidden=["Riptide", "Poison Pill"]), "Fox")
    assert hand(f) == ["Fox"] and [h.card.name for h in f.seats[1].hidden] == ["Poison Pill"]
    f = go(table(hand=["Grizzly"], hidden=["Undertow", "Piranhas"]), ("play", "Grizzly"))
    assert at(f, "Grizzly", 1).damage == 0 and [h.card.name for h in f.seats[1].hidden] == ["Piranhas"]


# P: a face-down order springs at the moment its words name, and lies still at every other.
def test_a_face_down_order_waits_for_its_own_moment():
    orders = {name: card for name, card in CARDS.items() if card.kind == C.HIDDEN}
    moments = {"When they attack": lambda name: struck(table(["Unicorn"], hidden=[name]), "Unicorn"), "When they play a Trader": lambda name: played("Elephant", hidden=[name]),
               "When they borrow": lambda name: go(table(["Unicorn"], hidden=[name]), ("borrow", "Unicorn", 1))}
    assert len(orders) >= 5
    for name, card in orders.items():
        assert [when for when, happens in moments.items() if not happens(name).seats[1].hidden] == [card.text.split(":")[0]], name


# 24: it had only just come back and still attacked, because it had been lined up before.
def test_a_trader_that_chapter_eleven_sends_away_is_no_longer_lined_up():
    f = go(table(["Fox", "Hare"], hand=["Chapter Eleven"]), ("send", "Fox"), ("send", "Hare"), ("play", "Chapter Eleven", "Fox"))
    assert f.sent == [at(f, "Hare").id]


def every(f) -> list[str]:
    """The id of each dealt card, wherever it is."""
    found = [cid for cid, _ in (f.ask.options if f.ask else ())]
    for s in f.seats:
        found += [cid for cid, _ in s.hand + s.library + s.discard] + [p.id for p in s.floor + s.fixtures + s.hidden] + [cid for p in s.floor for cid, _, _ in p.gear]
    return sorted(cid for cid in found if cid[0] == "s" and "g" not in cid)


# 22: a question left its cards in the library, and a draw took one of them again. Whole matches of random moves.
def test_no_card_is_doubled_or_lost():
    names = list(DECKS)
    for seed, (a, b) in enumerate(zip(names * 2, names[1:] + names[:1] + names[2:] + names[:2])):
        dealt = None
        for f, *_ in wander(seed, a, b, 60):
            dealt = dealt or every(f)
            assert every(f) == dealt


# 23: the first turn has 2 Cash since then, and had 1. A match begun before goes on as it began.
def test_a_match_begun_with_one_cash_goes_on_as_it_began(tmp_path, monkeypatch):
    with monkeypatch.context() as before:
        before.setattr(C, "FIRST_CASH", 1)
        match = Match("0" * 16, Setup("finance", ("Bull Run", "Vulture Fund"), 0, "regular", 1))
        store.save(match, tmp_path)
    again, given = store.load(match.id, tmp_path)[0].game.copied(), []
    again.quiet = True
    while again.phase == "deal":
        go(again, ("keep",))
    while len(given) < 6:
        given.append(again.seats[again.active].cash)
        go(again, ("end",))
    assert given == [1, 1, 2, 2, 3, 3]


# --- The cards ---------------------------------------------------------------------------------------------------------------------------


def n(name: str, i: int = 0) -> int:
    """A number in the words of a card."""
    return int(re.findall(r"\d+", CARDS[name].text)[i])


def played(name: str, *aims: str, **more):
    """The floor after this card is played out of the hand."""
    return go(table(hand=[name], **more), ("play", name, *aims))


def names(f, seat: int | None = None) -> list[str]:
    return [p.card.name for i, s in enumerate(f.seats) for p in s.floor if seat in (None, i)]


def debts(f, seat: int = 0) -> list[int]:
    return [p.debt for p in f.seats[seat].floor]


def grown(name: str, attack: int = 0, health: int = 0) -> tuple[int, int]:
    return CARDS[name].attack + attack, CARDS[name].health + health


def sold(mine: list, *dead: str, theirs: list = (), **more):
    """The floor after a Forced Sale on each of these."""
    return go(table(mine, theirs, hand=["Forced Sale"] * len(dead), **more), *(("play", "Forced Sale", name) for name in dead))


NEXT = ["Day Trader"]  # the next card of either library
ATT = {name: card.attack for name, card in CARDS.items()}
EVERY_CARD = {
    "After Hours": lambda: capital(struck(go(struck(table(["Fox"], hand=["After Hours"]), "Fox"), ("play", "After Hours", "Fox")), "Fox"))[1] == 30 - 2 * ATT["Fox"] - n("Fox"),
    "Anglerfish": lambda: hand(played("Anglerfish", library=["Fox", "Riptide", "Undertow"])) == ["Riptide"],
    "Audit": lambda: not played("Audit", "Monopoly", theirs=["Monopoly"]).seats[1].fixtures and hand(f := played("Audit", "Riptide", hidden=["Riptide"])) == NEXT and not f.seats[1].hidden,
    "Bailout": lambda: (f := played("Bailout", mine=[("Fox", 2), ("Unicorn", 6)])).seats[0].debt == 0 and capital(f) == (30, 30),
    "Bear Cub": lambda: [size(table(["Bear Cub"], [("Fox", d)]), "Bear Cub") for d in (0, 1)] == [grown("Bear Cub"), grown("Bear Cub", n("Bear Cub"))],
    "Bear Market": lambda: (f := table(["Bear Market", "Fox"], ["Grizzly", ("Dove", 1)])) and [size(f, x) for x in ("Grizzly", "Dove", "Fox")] == [grown("Grizzly", -n("Bear Market")), grown("Dove", 1), grown("Fox")],
    "Black Swan": lambda: names(played("Black Swan", mine=[("Fox", 1), "Dove"], theirs=[("Grizzly", 2), "Hare"])) == ["Dove", "Black Swan", "Hare"],
    "Bloodhound": lambda: at(played("Bloodhound", "Landlord", theirs=[("Landlord", 3)]), "Landlord").damage == n("Bloodhound") + 3 * n("Bloodhound", 1),
    "Bluff": lambda: hand(f := go(played("Bluff", "Grizzly", mine=["Fox"], theirs=["Grizzly"]), ("send", "Fox"), ("fight",))) == NEXT and f.phase == "main" and capital(f)[1] < 30,
    "Bull Calf": lambda: size(go(table(["Bull Calf"]), ("borrow", "Bull Calf", 2)), "Bull Calf") == grown("Bull Calf", 2, 2),
    "Buyout": lambda: at(played("Buyout", "Grizzly", theirs=[("Grizzly", 1)]), "Grizzly", 0).debt == 1 + CARDS["Grizzly"].cost,
    "Cash Cow": lambda: (s := go(table([], ["Cash Cow"]), ("end",)).seats[1]).cash == s.cash_most + n("Cash Cow"),
    "Chapter Eleven": lambda: hand(f := played("Chapter Eleven", "Fox", mine=[("Fox", 2)])) == NEXT and (at(f, "Fox").debt, at(f, "Fox").new, capital(f)) == (0, True, (30, 30)),
    "Charging Bull": lambda: capital(struck(table(["Charging Bull", ("Fox", 1), "Weasel"]), "Charging Bull", "Fox", "Weasel"))[1] == 30 - ATT["Charging Bull"] - ATT["Fox"] - 1 - ATT["Weasel"] - n("Charging Bull"),
    "Cheetah": lambda: hand(struck(played("Cheetah"), "Cheetah")) == NEXT,
    "Cockroach": lambda: names(sold(["Cockroach"], "Cockroach")) == ["Baby Roach"],
    "Compound Interest": lambda: debts(f := go(table(["Compound Interest"], [("Fox", 3), "Hare", "Day Trader"], tape=FREE), ("end",), ("end",)), 1) == [3, n("Compound Interest"), 0] and f.seats[1].cash == f.seats[1].cash_most,
    "Crash": lambda: names(f := played("Crash", mine=["Fox"], theirs=["Hedgehog", "Hare"])) == ["Hedgehog"] and at(f, "Hedgehog").damage == n("Crash"),
    "Crocodile": lambda: (f := table(hand=["Riptide"])).cost(CARDS["Crocodile"], 0) - go(f.copied(), ("play", "Riptide")).cost(CARDS["Crocodile"], 0) == n("Crocodile"),
    "Dark Pool": lambda: hand(go(table(["Dark Pool"], hand=["Riptide", "Undertow"]), ("play", "Riptide"), ("play", "Undertow"))) == NEXT,
    "Dead Cat Bounce": lambda: capital(f := struck(played("Dead Cat Bounce", "Elephant", discard=["Elephant"]), "Elephant"))[1] == 30 - ATT["Elephant"] and names(go(f, ("end",))) == [],
    "Default": lambda: capital(played("Default", "Fox", mine=[("Fox", 3)])) == (30, 30 - 3 - n("Default")),
    "Dividend": lambda: [len(hand(played("Dividend", mine=["Hare"] * free + [("Fox", 1)]))) for free in (1, 4)] == [1, n("Dividend")],
    "Dove": lambda: ((f := table(["Dove"], tape=[3])).rate(0), f.rate(1)) == (3 - n("Dove"), 3),
    "Downgrade": lambda: size(f := played("Downgrade", "Grizzly", theirs=["Grizzly"]), "Grizzly") == grown("Grizzly", -n("Downgrade")) and at(f, "Grizzly").credit == 0,
    "Elephant": lambda: table(["Hare", "Dove", ("Fox", 1)]).cost(CARDS["Elephant"], 0) == CARDS["Elephant"].cost - 2 * n("Elephant"),
    "Estate Sale": lambda: hand(sold(["Estate Sale", "Hare", "Fox"], "Hare", "Fox")) == NEXT,
    "Fat Cat": lambda: [capital(go(table(["Fat Cat", ("Fox", d)], tape=FREE, capital=(9, 9)), ("end",)))[0] for d in (0, 1)] == [9 + n("Fat Cat"), 9],
    "Forced Sale": lambda: names(sold([], "Elephant", theirs=["Elephant"])) == [],
    "Foreclose": lambda: [bool(moves(table([], [("Grizzly", d)], ["Foreclose"]), "play")) for d in (n("Foreclose") - 1, n("Foreclose"))] == [False, True] and names(played("Foreclose", "Grizzly", theirs=[("Grizzly", 3)])) == [],
    "Fox": lambda: size(f := played("Short Sale", "Grizzly", mine=["Fox"], theirs=["Grizzly"]), "Fox") == grown("Fox", n("Fox")) and size(go(f, ("end",)), "Fox") == grown("Fox"),
    "Golden Calf": lambda: [size(table(["Golden Calf", ("Fox", 1), "Weasel"], [("Hare", 1)]), x) for x in ("Fox", "Weasel", "Hare")] == [grown("Fox", 1 + n("Golden Calf"), n("Golden Calf", 1)), grown("Weasel"), grown("Hare", 1)],
    "Golden Goose": lambda: [hand(go(table(["Golden Goose", ("Fox", d)], tape=FREE), ("end",))) for d in (0, 1)] == [NEXT, []],
    "Golden Parachute": lambda: hand(f := go(table([("Fox", 2)], hand=["Golden Parachute", "Forced Sale"]), ("play", "Golden Parachute", "Fox"), ("play", "Forced Sale", "Fox"))) == NEXT * n("Golden Parachute") and capital(f) == (30, 30),
    "Grasshopper": lambda: [f.has(at(f, "Grasshopper"), C.SLIPS) for f in (table(["Grasshopper"]), played("Short Sale", "Grizzly", mine=["Grasshopper"], theirs=["Grizzly"]))] == [False, True],
    "Grizzly": lambda: capital(sold(["Grizzly", "Hare"], "Fox", "Dove", "Hare", theirs=["Fox", "Dove"])) == (30, 30 - 2 * n("Grizzly")),
    "Groundhog": lambda: (f := played("Groundhog", tape=[0, 3, 2, 1])).tape[f.day:f.day + 3] == [0, 0, 2],
    "Hare": lambda: capital(struck(played("Hare"), "Hare"))[1] == 30 - ATT["Hare"],
    "Hawk": lambda: ((f := table(["Hawk"], ["Grizzly"])).rate(0), f.rate(1)) == (1 + n("Hawk"),) * 2 and struck(f, "Hawk").phase == "main" and capital(f)[1] == 30 - ATT["Hawk"],
    "Hedgehog": lambda: at(struck(table(["Charging Bull"], ["Hedgehog"]), "Charging Bull", Charging_Bull="Hedgehog"), "Charging Bull").damage == ATT["Hedgehog"] + n("Hedgehog"),
    "Hot Tip": lambda: len((f := played("Hot Tip", library=["Fox", "Hare", "Dove", "Pike"])).ask.options) == n("Hot Tip") and hand(go(f, ("pick", "Hare"))) == ["Hare"] and f.seats[0].library[-1][1].name == "Pike",
    "Hummingbird": lambda: struck(table(["Hummingbird"], ["Grizzly"]), "Hummingbird").seats[0].cash == 10 + n("Hummingbird"),
    "Hyena": lambda: capital(sold(["Hyena", "Hare", "Weasel"], "Fox", "Hare", "Weasel", theirs=["Fox"])) == (30, 30 - 2 * n("Hyena")),
    "Jellyfish": lambda: debts(f := struck(table(["Unicorn"], ["Jellyfish"]), "Unicorn", Unicorn="Jellyfish")) == [n("Jellyfish")] and f.seats[0].cash == 10,
    "Landlord": lambda: capital(go(table([("Fox", 2)], ["Landlord"], tape=FREE), ("end",))) == (30 - 2 * n("Landlord"), 30 + 2 * n("Landlord")),
    "Lemmings": lambda: names(played("Lemmings")) == ["Lemming"] * 3,
    "Loan Shark": lambda: capital(go(table(["Unicorn"], ["Loan Shark"]), ("borrow", "Unicorn", 3))) == (30 - 3 * n("Loan Shark"), 30),
    "Lone Wolf": lambda: [capital(struck(table(["Lone Wolf", "Hare"]), "Lone Wolf", *more))[1] for more in ((), ("Hare",))] == [30 - ATT["Lone Wolf"] - n("Lone Wolf"), 30 - ATT["Lone Wolf"] - ATT["Hare"]],
    "Magpie": lambda: hand(f := go(table(["Magpie", "Hare"]), ("use", "Magpie", "Hare"))) == NEXT and names(f) == ["Magpie"],
    "Margin Call": lambda: [p.damage for p in played("Margin Call", mine=[("Fox", 2)], theirs=[("Landlord", 3), ("Cash Cow", 1), "Hare"]).traders()] == [0, 3, 1, 0],
    "Merger": lambda: size(f := played("Merger", "Dove", "Elephant", mine=[("Dove", 1), ("Elephant", 2)]), "Dove") == grown("Dove", ATT["Elephant"] + 3, CARDS["Elephant"].health) and debts(f) == [3],
    "Monopoly": lambda: capital(struck(table(["Fox", "Hare"], ["Monopoly"]), "Fox", "Hare")) == (30 - 2 * n("Monopoly"), 30 + 2 * n("Monopoly") - ATT["Fox"] - ATT["Hare"]),
    "Night Owl": lambda: hand(played("Night Owl")) == NEXT,
    "Overdraft": lambda: debts(f := played("Overdraft", "Fox", mine=[("Fox", 2)], cash=0)) == [2 + n("Overdraft")] and f.seats[0].cash == n("Overdraft"),
    "Phoenix": lambda: hand(sold(["Phoenix"], "Phoenix")) == ["Phoenix"],
    "Piggy Bank": lambda: size(f := go(table(["Piggy Bank", "Hare"], cash=4), ("end",), ("end",), ("use", "Piggy Bank", "Hare")), "Hare") == grown("Hare", 4, 4) and at(f, "Piggy Bank") is None,
    "Pike": lambda: [f.has(at(f, "Pike"), C.SLIPS) for f in (table(["Pike"]), played("Riptide", mine=["Pike"]))] == [False, True],
    "Pilot Fish": lambda: [(s := go(table(mine, ["Pilot Fish"]), ("end",)).seats[1]).cash - s.cash_most for mine in ([], ["Hare"])] == [n("Pilot Fish"), 0],
    "Piranhas": lambda: at(f := played("Elephant", hidden=["Piranhas"]), "Elephant").damage == n("Piranhas") and not f.seats[1].hidden,
    "Poison Pill": lambda: debts(f := struck(table(["Fox", "Hare"], hidden=["Poison Pill"]), "Fox", "Hare")) == [n("Poison Pill")] * 2 and capital(f)[1] == 30 - ATT["Fox"] - ATT["Hare"],
    "Pump and Dump": lambda: capital(played("Pump and Dump", "Stag", mine=[("Stag", 2)])) == (28, 30 - ATT["Stag"] - 2),
    "Rate Hike": lambda: [(f := played("Rate Hike")).rate(1), go(f, ("end",)).rate(1), go(f, ("end",)).rate(1)] == [1 + n("Rate Hike"), 1 + n("Rate Hike"), 1],
    "Riptide": lambda: hand(struck(table(["Fox", "Charging Bull"], hidden=["Riptide"]), "Fox", "Charging Bull")) == ["Charging Bull"],
    "Rocket Boots": lambda: (f := go(table(hand=["Weasel", "Rocket Boots"]), ("play", "Weasel"), ("play", "Rocket Boots", "Weasel"))).can_attack(at(f, "Weasel")) and at(f, "Weasel").credit == CARDS["Weasel"].credit + CARDS["Rocket Boots"].credit,
    "Short Sale": lambda: [at(played("Short Sale", "Landlord", theirs=[("Landlord", d)]), "Landlord").damage for d in (0, 1)] == [n("Short Sale"), n("Short Sale", 1)],
    "Squirrel": lambda: [size(go(table([], [("Squirrel", d)]), ("end",)), "Squirrel") for d in (0, 1)] == [grown("Squirrel", 1, 1), grown("Squirrel", 1)],
    "Stag": lambda: hand(go(table(["Stag", "Lone Wolf"]), ("borrow", "Lone Wolf", 1), ("borrow", "Stag", 1))) == NEXT,
    "Stock Split": lambda: (names(f := played("Stock Split", "Fox", mine=[("Fox", 2)])), debts(f)) == (["Fox", "Fox"], [1, 1]),
    "Ticker": lambda: hand(go(table(["Ticker"], ["Elephant"], ["Short Sale"] * 3), *[("play", "Short Sale", "Elephant")] * 3)) == NEXT * 2,
    "To the Moon": lambda: debts(f := played("To the Moon", "Fox", mine=[("Fox", 2)])) == [4] and f.seats[0].cash == 10 - CARDS["To the Moon"].cost + 2,
    "Too Big to Fail": lambda: [table(["Too Big to Fail", ("Unicorn", n("Too Big to Fail") - d)], tape=[3]).rate(0) for d in (0, 1)] == [0, 3] and capital(sold(["Too Big to Fail", ("Unicorn", 8)], "Unicorn"))[0] == 30,
    "Toxic Loan": lambda: debts(f := played("Toxic Loan", "Fox", theirs=["Fox"]), 1) == [n("Toxic Loan")] and f.seats[1].cash == 0 and hand(f) == NEXT,
    "Tripwire": lambda: names(f := go(table(["Unicorn"], hidden=["Tripwire"]), ("borrow", "Unicorn", 2))) == [] and capital(f)[0] == 28,
    "Trust Fund": lambda: [size(table(["Trust Fund", ("Fox", 1), "Hare"]), x) for x in ("Fox", "Hare")] == [grown("Fox", 1), grown("Hare", 1, 1)],
    "Umbrella": lambda: debts(f := go(table([("Fox", 2)], hand=["Umbrella", "Forced Sale"]), ("play", "Umbrella", "Fox"), ("play", "Forced Sale", "Fox"))) == [0] and capital(f) == (30, 30) and not at(f, "Fox").gear,
    "Undertow": lambda: names(played("Grizzly", hidden=["Undertow"]), 1) == ["Grizzly"],
    "Vulture": lambda: size(sold(["Vulture"], "Hare", theirs=["Hare"]), "Vulture") == grown("Vulture", 1, 1),
    "Weasel": lambda: [capital(go(table([], ["Fox", "Hare"], ["Weasel", "Forced Sale"]), ("play", "Weasel", "Fox"), ("play", "Forced Sale", dead)))[1] for dead in ("Hare", "Fox")] == [30, 30 - n("Weasel")],
    "Whale": lambda: names(f := played("Whale", theirs=["Fox", "Grizzly"]), 1) == ["Grizzly"] and "Fox" in hand(f, 1),
    "Zombie Company": lambda: capital(sold([("Zombie Company", 5)], "Zombie Company")) == (30, 25),
}
PLAIN = {"Day Trader", "Unicorn"}  # numbers alone


# The promise of BRIEF.md (22): a card does what it prints. Each card once, its numbers read out of its own words; a new card has to be added here.
def test_every_card_does_what_it_prints():
    assert set(EVERY_CARD) | PLAIN == {name for deck in DECKS.values() for name in deck}
    assert [name for name, true in EVERY_CARD.items() if not true()] == []


# 23: a sign on the street was not the wiki's; the page keeps the glossary for itself (`terms.json`).
def test_the_wiki_and_the_page_have_the_same_words():
    assert {g.term: g.sentence for g in wiki.build().glossary} == json.loads(client_source("games/finance/terms.json"))
