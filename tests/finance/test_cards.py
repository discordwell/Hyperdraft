"""Every card of Finance does what it prints. One test a card, played on a set floor."""
from __future__ import annotations

import pytest

from src.ai.finance.port import PORT, SEATS
from src.cards.finance.floor import DECKS, RENT, TOO_BIG
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.table.game import Setup
from src.table.games.finance import GAME
from src.table.match import Match
from tests.finance.table import at, attack, capital, do, hand, size, table

def ids(moves):
    return [m for m, _ in moves]


# ---------------------------------------------------------------- anyone's

def test_hedgehog():
    f = table(["Charging Bull"], ["Hedgehog"])
    bull = at(f, "Charging Bull")
    bull.health = 6
    attack(f, "Charging Bull", blocks={"Charging Bull": "Hedgehog"})
    assert f.health(bull) == 6 - CARDS["Hedgehog"].attack - 2


def test_night_owl():
    f = table(hand=["Night Owl"], library=["Fox"])
    do(f, "play", "Night Owl")
    assert hand(f) == ["Fox"]


def test_groundhog():
    f = table(hand=["Groundhog"], tape=[0, 3, 2, 1])
    do(f, "play", "Groundhog")
    assert f.tape[f.day:f.day + 3] == [0, 0, 2]


def at_the_table(f) -> Match:
    """A match that stands as the floor does."""
    match = Match("0" * 16, Setup("finance", ("Bull Run", "Bear Raid"), 0, "regular", 1))
    match._game, match._listed = f, PORT.legal(f, PORT.decision(f))
    match._add(None, "still", "")
    match._publish()
    return match


def owing(tape) -> C.Floor:
    """You hold a Groundhog and the Cash for it, and owe 3 on two Traders that came this turn."""
    f = table([("Elephant", 2), ("Landlord", 1)], hand=["Groundhog"], tape=tape, cash=2)
    for p in f.seats[0].floor:
        p.new, p.fresh = True, p.debt
    return f


def test_groundhog_may_leave_tomorrow_alone():
    """On a dear day before a cheap one it made the cheap one dear, whoever owed."""
    f = table([("Fox", 2)], hand=["Groundhog"], tape=[3, 0, 2, 1])
    match = at_the_table(f)
    hold, leave = [m for m in match.legal() if m.kind == "play"]
    assert [hold.label, leave.label] == ["Play Groundhog: Rate 3 tomorrow", "Play Groundhog: leave the Rate at 0"]
    assert [match.preview(m.id)["board"]["tape"][1]["rate"] for m in (hold, leave)] == [3, 0]
    assert match.act(leave.id) is None
    after = match.game
    assert after.tape[after.day + 1] == 0 and at(after, "Groundhog") is not None
    assert not [e for e in after.log if e["what"] == "tape"]


def test_a_groundhogs_ways_name_the_rates_the_weather_shows():
    f = table(["Dove"], hand=["Groundhog"], tape=[1, 2, 0, 3])  # with a Dove it said "Rate 0 tomorrow" as the weather went to 1
    hold, leave = [m for m in at_the_table(f).legal() if m.kind == "play"]
    assert [hold.label, leave.label] == ["Play Groundhog: Rate 1 tomorrow", "Play Groundhog: leave the Rate at 2"]


def test_groundhog_asks_nothing_where_tomorrow_is_as_today():
    match = at_the_table(table(hand=["Groundhog"], tape=[2, 2, 0, 1]))
    assert [m.label for m in match.legal() if m.kind == "play"] == ["Play Groundhog"]


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("today, tomorrow, after", [(3, 0, 0), (0, 3, 0)])
def test_a_bot_that_owes_takes_the_cheaper_tomorrow(today, tomorrow, after, level):
    f = owing([today, tomorrow, 1, 1])
    bot = GAME.bot(SEATS[0], "Bull Run", level, 3)
    while f.active == 0 and f.phase == "main" and f.seats[0].hand:
        assert PORT.apply(f, bot.decide(f, PORT.decision(f), PORT)).ok
    assert at(f, "Groundhog") is not None and f.tape[2] == after


def test_a_guest_is_told_that_groundhog_may_leave_tomorrow_alone():
    f = owing([3, 0, 1, 1])
    assert "Play Groundhog: leave the Rate at 0" in GAME.listed(PORT.legal(f, PORT.decision(f)))
    assert GAME.lines(f, SEATS[0], "Bull Run", 5.0, 3)[0][0].label == "Play Groundhog: leave the Rate at 0"


def test_foreclose():
    f = table(theirs=[("Grizzly", 3), ("Weasel", 2)], hand=["Foreclose"])
    assert [m[2] for m in ids(C.legal(f)) if m[0] == "play"] == [(at(f, "Grizzly").id,)]
    do(f, "play", "Foreclose", "Grizzly")
    assert at(f, "Grizzly") is None and capital(f) == (30, 27)


def test_short_sale():
    f = table(theirs=["Landlord", ("Cash Cow", 1)], hand=["Short Sale", "Short Sale"])
    do(f, "play", "Short Sale", "Landlord")
    do(f, "play", "Short Sale", "Cash Cow")
    assert at(f, "Landlord").damage == 2 and at(f, "Cash Cow").damage == 4


def test_forced_sale():
    f = table(theirs=["Elephant"], hand=["Forced Sale"])
    do(f, "play", "Forced Sale", "Elephant")
    assert at(f, "Elephant") is None


def test_umbrella():
    f = table([("Fox", 2)], hand=["Umbrella", "Forced Sale"])
    do(f, "play", "Umbrella", "Fox")
    do(f, "play", "Forced Sale", "Fox")
    fox = at(f, "Fox")
    assert fox.debt == 0 and not fox.has(C.INSURED) and not fox.gear and capital(f) == (30, 30)
    assert "Umbrella" in [card.name for _, card in f.seats[0].discard] and size(f, "Fox")[1] == CARDS["Fox"].health
    f.kill(fox)
    f.settle()
    assert at(f, "Fox") is None


def test_audit():
    f = table(theirs=["Monopoly"], hidden=["Riptide"], hand=["Audit", "Audit"], library=["Fox", "Hare"])
    do(f, "play", "Audit", "Monopoly")
    do(f, "play", "Audit", "Riptide")
    assert not f.seats[1].fixtures and not f.seats[1].hidden and hand(f) == ["Fox", "Hare"]


def test_crash():
    f = table(["Fox"], ["Hedgehog", "Hare"], ["Crash"])
    do(f, "play", "Crash")
    assert [p.card.name for p in f.traders()] == ["Hedgehog"]


# ---------------------------------------------------------------- Bull Run

def test_bull_calf():
    f = table(["Bull Calf"])
    attack0, health0 = size(f, "Bull Calf")
    do(f, "borrow", "Bull Calf", 2)
    assert size(f, "Bull Calf") == (attack0 + 2, health0 + 2)


def test_golden_calf():
    f = table(["Golden Calf", ("Fox", 1), "Weasel"], [("Hare", 1)])
    fox, hare = CARDS["Fox"], CARDS["Hare"]
    assert size(f, "Fox") == (fox.attack + 2, fox.health + 2)
    assert size(f, "Weasel") == (CARDS["Weasel"].attack, CARDS["Weasel"].health)
    assert size(f, "Hare") == (hare.attack + 1, hare.health)


def test_dove():
    f = table(["Dove", ("Fox", 2)], tape=[3, 1, 1, 1])
    assert (f.rate(0), f.rate(1)) == (2, 3)
    do(f, "end")
    assert capital(f)[0] == 26


def test_stag():
    f = table(["Stag", "Lone Wolf"], library=["Fox", "Hare"])
    do(f, "borrow", "Lone Wolf", 1)
    do(f, "borrow", "Stag", 1)
    assert hand(f) == ["Fox"]


def test_charging_bull():
    f = table(["Charging Bull", ("Fox", 1), "Weasel"])
    before = f.attack(at(f, "Charging Bull")) + f.attack(at(f, "Fox")) + f.attack(at(f, "Weasel"))
    attack(f, "Charging Bull", "Fox", "Weasel")
    assert capital(f)[1] == 30 - before - 2


def test_to_the_moon():
    f = table([("Fox", 2)], hand=["To the Moon"])
    do(f, "play", "To the Moon", "Fox")
    assert at(f, "Fox").debt == 4 and f.seats[0].cash == 10 - CARDS["To the Moon"].cost + 2


def test_rocket_boots():
    f = table(hand=["Weasel", "Rocket Boots"])
    do(f, "play", "Weasel")
    do(f, "play", "Rocket Boots", "Weasel")
    p = at(f, "Weasel")
    assert p.credit == CARDS["Weasel"].credit + CARDS["Rocket Boots"].credit and f.can_attack(p)


def test_golden_parachute():
    f = table([("Fox", 2)], hand=["Golden Parachute", "Forced Sale"], library=["Hare", "Dove"])
    do(f, "play", "Golden Parachute", "Fox")
    do(f, "play", "Forced Sale", "Fox")
    assert capital(f) == (30, 30) and hand(f) == ["Hare", "Dove"]


def test_bailout():
    f = table([("Fox", 2), ("Unicorn", 6)], hand=["Bailout"])
    do(f, "play", "Bailout")
    assert f.seats[0].debt == 0 and capital(f) == (30, 30)


def test_too_big_to_fail():
    f = table(["Too Big to Fail", ("Unicorn", TOO_BIG - 1)], ["Dove"], tape=[3, 2, 1, 1])
    assert (f.rate(0), f.rate(1)) == (3, 2)
    do(f, "borrow", "Unicorn", 1)
    assert (f.rate(0), f.rate(1)) == (0, 2)
    do(f, "end")
    assert capital(f)[0] == 30


def test_too_big_to_fail_pays_what_falls_due():
    f = table(["Too Big to Fail", ("Unicorn", TOO_BIG), ("Hare", 2)], hand=["Forced Sale", "Forced Sale"])
    assert f.due(0) == 2
    do(f, "play", "Forced Sale", "Unicorn")
    assert capital(f)[0] == 30
    do(f, "play", "Forced Sale", "Hare")
    assert capital(f)[0] == 28


def test_buyout():
    f = table(theirs=[("Grizzly", 1)], hand=["Buyout"])
    do(f, "play", "Buyout", "Grizzly")
    p = at(f, "Grizzly", 0)
    assert p.debt == 1 + CARDS["Grizzly"].cost and p.owner == 1 and f.seats[0].cash == 10 - CARDS["Buyout"].cost


def test_merger():
    f = table([("Dove", 1), ("Elephant", 2)], hand=["Merger"])
    dove, elephant = CARDS["Dove"], CARDS["Elephant"]
    do(f, "play", "Merger", "Dove", "Elephant")
    p = at(f, "Dove")
    assert len(f.seats[0].floor) == 1 and p.debt == 3 and p.credit == dove.credit + elephant.credit and p.has(C.TRAMPLES)
    assert size(f, "Dove") == (dove.attack + elephant.attack + 3, dove.health + elephant.health) and capital(f) == (30, 30)


# ---------------------------------------------------------------- Bear Raid

def test_bear_cub():
    f = table(["Bear Cub"], ["Fox"])
    small = size(f, "Bear Cub")[0]
    at(f, "Fox").debt = 1
    assert size(f, "Bear Cub")[0] == small + 2


def test_weasel():
    f = table(theirs=["Fox", "Hare"], hand=["Weasel", "Forced Sale", "Forced Sale"])
    do(f, "play", "Weasel", "Fox")
    do(f, "play", "Forced Sale", "Hare")
    assert capital(f)[1] == 30
    do(f, "play", "Forced Sale", "Fox")
    assert capital(f)[1] == 26


def test_toxic_loan():
    f = table(theirs=["Fox"], hand=["Toxic Loan"], library=["Hare"])
    do(f, "play", "Toxic Loan", "Fox")
    assert at(f, "Fox").debt == 3 and f.seats[1].cash == 0 and hand(f) == ["Hare"]


def test_bloodhound():
    f = table(theirs=[("Landlord", 3)], hand=["Bloodhound"])
    do(f, "play", "Bloodhound", "Landlord")
    assert at(f, "Landlord").damage == 4


def test_margin_call():
    f = table([("Fox", 2)], [("Landlord", 3), ("Cash Cow", 1), "Hare"], ["Margin Call"])
    do(f, "play", "Margin Call")
    assert (at(f, "Landlord").damage, at(f, "Cash Cow").damage, at(f, "Hare").damage, at(f, "Fox").damage) == (3, 1, 0, 0)


def test_downgrade():
    f = table(theirs=["Grizzly"], hand=["Downgrade"])
    do(f, "play", "Downgrade", "Grizzly")
    assert size(f, "Grizzly")[0] == CARDS["Grizzly"].attack - 3 and at(f, "Grizzly").credit == 0


def test_compound_interest():
    f = table(["Compound Interest", "Dove"], [("Fox", 3), "Hare", "Hedgehog"], tape=[0, 0, 0, 0])
    do(f, "end")
    do(f, "end")
    assert [at(f, name).debt for name in ("Fox", "Hare", "Hedgehog", "Dove")] == [3, 2, 0, 0] and f.seats[1].cash == f.seats[1].cash_most


def test_bear_market():
    f = table(["Bear Market", "Fox"], ["Grizzly", ("Dove", 1)])
    assert size(f, "Grizzly")[0] == CARDS["Grizzly"].attack - 2 and size(f, "Dove")[0] == CARDS["Dove"].attack + 1
    assert size(f, "Fox")[0] == CARDS["Fox"].attack


def test_grizzly():
    f = table(["Grizzly", "Hare"], ["Fox"], ["Forced Sale", "Forced Sale"])
    do(f, "play", "Forced Sale", "Fox")
    do(f, "play", "Forced Sale", "Hare")
    assert capital(f) == (30, 27)


def test_black_swan():
    f = table([("Fox", 1), "Dove"], [("Grizzly", 2), "Hare"], ["Black Swan"])
    do(f, "play", "Black Swan")
    assert sorted(p.card.name for p in f.traders()) == ["Black Swan", "Dove", "Hare"]


def test_rate_hike():
    f = table(["Dove"], ["Fox"], ["Rate Hike"])
    do(f, "play", "Rate Hike")
    assert f.rate(1) == 3
    do(f, "end")
    assert f.rate(1) == 3
    do(f, "end")
    assert f.rate(1) == 1


# ---------------------------------------------------------------- Old Money

def test_squirrel():
    f = table(theirs=["Squirrel"])
    before = size(f, "Squirrel")
    do(f, "end")
    assert size(f, "Squirrel") == (before[0] + 1, before[1] + 1)
    at(f, "Squirrel").debt = 1
    do(f, "end")
    do(f, "end")
    assert at(f, "Squirrel").health == before[1] + 1


def test_piggy_bank():
    f = table(["Piggy Bank", "Hare"], cash=4)
    do(f, "end")
    do(f, "end")
    assert at(f, "Piggy Bank").mark == 4
    before = size(f, "Hare")
    do(f, "use", "Piggy Bank", "Hare")
    assert size(f, "Hare") == (before[0] + 4, before[1] + 4) and at(f, "Piggy Bank") is None


def test_cash_cow():
    f = table(theirs=["Cash Cow"])
    do(f, "end")
    assert f.seats[1].cash == f.seats[1].cash_most + 1


@pytest.mark.parametrize("debt", [0, 1])
def test_golden_goose_and_fat_cat(debt):
    f = table(["Golden Goose", "Fat Cat", ("Fox", debt)], library=["Hare"], tape=[0, 1, 1, 1])
    do(f, "end")
    assert hand(f) == ([] if debt else ["Hare"]) and capital(f)[0] == (30 if debt else 33)


def test_hawk():
    f = table(["Hawk"], ["Grizzly"])
    assert (f.rate(0), f.rate(1)) == (2, 2)
    do(f, "send", "Hawk")
    do(f, "fight")
    assert f.phase == "main" and capital(f)[1] == 30 - CARDS["Hawk"].attack


def test_landlord():
    f = table([("Fox", 2)], ["Landlord"], tape=[2, 1, 1, 1])
    do(f, "end")
    assert capital(f) == (26, 34)


def test_landlord_on_a_free_day():
    f = table([("Fox", 2), "Too Big to Fail", ("Unicorn", TOO_BIG)], ["Landlord", ("Hare", 1)], tape=[0, 0, 0, 0])
    assert (f.rate(0), f.rate(1)) == (1, 0)
    do(f, "end")
    assert capital(f) == (30 - 2 - TOO_BIG, 30 + 2 + TOO_BIG)


def test_trust_fund():
    f = table(["Trust Fund", ("Fox", 1), "Hare"])
    assert size(f, "Fox") == (CARDS["Fox"].attack + 1, CARDS["Fox"].health)
    assert size(f, "Hare") == (CARDS["Hare"].attack + 1, CARDS["Hare"].health + 1)


def test_dividend():
    f = table(["Hare", "Dove", ("Fox", 1)], hand=["Dividend"], library=["Hawk", "Stag", "Pike"])
    do(f, "play", "Dividend")
    assert hand(f) == ["Hawk", "Stag"]


def test_elephant():
    f = table(["Hare", "Dove", ("Fox", 1)], hand=["Elephant"])
    assert f.cost(CARDS["Elephant"], 0) == CARDS["Elephant"].cost - 2


def test_monopoly():
    f = table(["Fox", "Hare", "Hedgehog"], theirs=["Monopoly"])
    before = capital(f)
    attack(f, "Fox", "Hare")
    paid = 2 * RENT
    dealt = CARDS["Fox"].attack + CARDS["Hare"].attack
    assert capital(f) == (before[0] - paid, before[1] + paid - dealt)
    f = table(["Fox", "Monopoly"])
    attack(f, "Fox")
    assert capital(f)[0] == before[0]


# ---------------------------------------------------------------- Vulture Fund

def test_cockroach():
    f = table(["Cockroach"], hand=["Short Sale"])
    do(f, "play", "Short Sale", "Cockroach")
    assert [p.card.name for p in f.traders()] == ["Baby Roach"]


def test_lemmings():
    f = table(hand=["Lemmings"])
    do(f, "play", "Lemmings")
    assert [p.card.name for p in f.traders()] == ["Lemming"] * 3


def test_vulture():
    f = table(["Vulture", "Hare"], ["Fox"], ["Crash"])
    before = size(f, "Vulture")
    at(f, "Vulture").health += 5
    do(f, "play", "Crash")
    assert at(f, "Vulture").attack == before[0] + 2


def test_the_page_is_told_who_dies_at_once_before_what_each_death_sets_off():
    """A Crash on four with a Vulture beside them was seen as four bursts with a meal after each, 4.7 s (a critic, 2026-12-23)."""
    f = table(["Vulture", "Hare"], [("Fox", 1), "Dove"], ["Crash"])
    at(f, "Vulture").health += 5
    die = [at(f, name).id for name in ("Hare", "Fox", "Dove")]
    do(f, "play", "Crash")
    told = [e["what"] for e in f.log]
    assert [e["ids"] for e in f.log if e["what"] == "dead"] == [die]
    assert told.index("dead") < told.index("leave") < told.index("grow") and told.count("grow") == 3


def test_hyena():
    f = table(["Hyena", "Hare"], ["Fox"], ["Forced Sale", "Forced Sale"])
    do(f, "play", "Forced Sale", "Fox")
    do(f, "play", "Forced Sale", "Hare")
    assert capital(f) == (30, 28)


def test_magpie():
    f = table(["Magpie", ("Hare", 1)], cash=0, library=["Fox"])
    do(f, "use", "Magpie", "Hare")
    assert hand(f) == ["Fox"] and capital(f)[0] == 29


def test_zombie_company():
    f = table([("Zombie Company", 5)], hand=["Forced Sale"])
    do(f, "play", "Forced Sale", "Zombie Company")
    assert at(f, "Zombie Company") is None and capital(f) == (30, 25)


def test_dead_cat_bounce():
    f = table(hand=["Dead Cat Bounce"], discard=["Elephant"])
    do(f, "play", "Dead Cat Bounce", "Elephant")
    attack(f, "Elephant")
    assert capital(f)[1] == 30 - CARDS["Elephant"].attack
    do(f, "end")
    assert at(f, "Elephant") is None


def test_default():
    f = table([("Fox", 3)], hand=["Default"])
    do(f, "play", "Default", "Fox")
    assert at(f, "Fox") is None and capital(f) == (30, 25)


def test_estate_sale():
    f = table(["Estate Sale", "Hare", "Fox"], hand=["Forced Sale", "Forced Sale"], library=["Dove", "Pike"])
    do(f, "play", "Forced Sale", "Hare")
    do(f, "play", "Forced Sale", "Fox")
    assert hand(f) == ["Dove"]


def test_phoenix():
    f = table(["Phoenix"], hand=["Forced Sale"])
    do(f, "play", "Forced Sale", "Phoenix")
    assert hand(f) == ["Phoenix"]


def test_chapter_eleven():
    f = table([("Fox", 2)], hand=["Chapter Eleven"], library=["Hare"])
    at(f, "Fox").damage = 1
    do(f, "play", "Chapter Eleven", "Fox")
    p = at(f, "Fox")
    assert (p.debt, p.damage, p.new) == (0, 0, True) and capital(f)[0] == 30 and hand(f) == ["Hare"]


def test_a_trader_that_chapter_eleven_sends_away_is_no_longer_lined_up():
    """It had only just come back and still attacked, because it had been lined up before (2026-12-24)."""
    f = table(["Fox", "Hare"], hand=["Chapter Eleven"])
    do(f, "send", "Fox")
    do(f, "send", "Hare")
    do(f, "play", "Chapter Eleven", "Fox")
    assert f.sent == [at(f, "Hare").id]


# ---------------------------------------------------------------- Quick Money

def test_hare():
    f = table(hand=["Hare"])
    do(f, "play", "Hare")
    attack(f, "Hare")
    assert capital(f)[1] == 30 - CARDS["Hare"].attack


def test_hummingbird():
    f = table(["Hummingbird"], ["Grizzly"])
    do(f, "send", "Hummingbird")
    do(f, "fight")
    assert f.phase == "main" and capital(f)[1] == 30 - CARDS["Hummingbird"].attack and f.seats[0].cash == 11


def test_grasshopper():
    f = table(["Grasshopper"], ["Grizzly"], ["Audit"], hidden=["Undertow"])
    assert not f.has(at(f, "Grasshopper"), C.SLIPS)
    do(f, "play", "Audit", "Undertow")
    do(f, "send", "Grasshopper")
    do(f, "fight")
    assert f.phase == "main" and capital(f)[1] == 30 - CARDS["Grasshopper"].attack


def test_fox():
    f = table(["Fox"], ["Grizzly"], ["Short Sale"])
    do(f, "play", "Short Sale", "Grizzly")
    assert size(f, "Fox")[0] == CARDS["Fox"].attack + 2
    do(f, "end")
    assert size(f, "Fox")[0] == CARDS["Fox"].attack


@pytest.mark.parametrize("beside, more", [([], 3), (["Hare"], 0)])
def test_lone_wolf(beside, more):
    f = table(["Lone Wolf", *beside])
    attack(f, "Lone Wolf", *beside)
    assert capital(f)[1] == 30 - CARDS["Lone Wolf"].attack - more - sum(CARDS[n].attack for n in beside)


def test_cheetah():
    f = table(hand=["Cheetah"], library=["Fox"])
    do(f, "play", "Cheetah")
    attack(f, "Cheetah")
    assert hand(f) == ["Fox"]


def test_hot_tip():
    f = table(hand=["Hot Tip"], library=["Fox", "Hare", "Dove", "Pike"])
    do(f, "play", "Hot Tip")
    do(f, "pick", "Hare")
    library = [card.name for _, card in f.seats[0].library]
    assert hand(f) == ["Hare"] and library[-1] == "Pike" and sorted(library[:2]) == ["Dove", "Fox"]


def test_after_hours():
    f = table(["Fox"], hand=["After Hours"])
    attack(f, "Fox")
    after = capital(f)[1]
    f.log = []
    do(f, "play", "After Hours", "Fox")
    assert [e["id"] for e in f.log if e["what"] == "ready"] == [at(f, "Fox").id]      # or no picture can say why it may attack again
    attack(f, "Fox")
    assert capital(f)[1] < after


def test_pump_and_dump():
    f = table([("Fox", 2)], hand=["Pump and Dump"])
    n = f.attack(at(f, "Fox"))
    do(f, "play", "Pump and Dump", "Fox")
    assert at(f, "Fox") is None and capital(f) == (28, 30 - n)


def test_stock_split():
    f = table([("Fox", 2)], hand=["Stock Split"])
    do(f, "play", "Stock Split", "Fox")
    assert [(p.card.name, p.debt) for p in f.seats[0].floor] == [("Fox", 1), ("Fox", 1)]


def test_bluff():
    f = table(["Fox"], ["Grizzly"], ["Bluff"], library=["Hare"])
    do(f, "play", "Bluff", "Grizzly")
    do(f, "send", "Fox")
    do(f, "fight")
    assert f.phase == "main" and capital(f)[1] < 30 and hand(f) == ["Hare"]


def test_overdraft():
    f = table([("Fox", 2)], hand=["Overdraft"], cash=0)
    do(f, "play", "Overdraft", "Fox")
    assert at(f, "Fox").debt == 5 and f.seats[0].cash == 3


def test_ticker():
    f = table(["Ticker"], ["Elephant"], ["Short Sale", "Short Sale", "Short Sale"], library=["Hare", "Dove"])
    do(f, "play", "Short Sale", "Elephant")
    assert hand(f) == ["Short Sale", "Short Sale"]
    do(f, "play", "Short Sale", "Elephant")
    do(f, "play", "Short Sale", "Elephant")
    assert hand(f) == ["Hare", "Dove"]


# ---------------------------------------------------------------- The Deep End

def test_loan_shark():
    f = table(["Unicorn"], ["Loan Shark"])
    do(f, "borrow", "Unicorn", 3)
    assert capital(f) == (27, 30)
    f = table(["Loan Shark"], ["Hare"], ["Toxic Loan"])
    do(f, "play", "Toxic Loan", "Hare")
    assert capital(f) == (30, 27)


def test_anglerfish():
    f = table(hand=["Anglerfish"], library=["Fox", "Riptide", "Undertow"])
    do(f, "play", "Anglerfish")
    assert hand(f) == ["Riptide"]


@pytest.mark.parametrize("beside, more", [([], 1), (["Hare"], 0)])
def test_pilot_fish(beside, more):
    f = table(beside, ["Pilot Fish"])
    do(f, "end")
    assert f.seats[1].cash == f.seats[1].cash_most + more


def test_jellyfish():
    f = table(["Fox"], ["Jellyfish"])
    attack(f, "Fox", blocks={"Fox": "Jellyfish"})
    assert at(f, "Fox").debt == 2


def test_crocodile_and_pike():
    f = table(["Pike"], ["Grizzly"], ["Crocodile", "Riptide"])
    assert f.cost(CARDS["Crocodile"], 0) == 5 and not f.has(at(f, "Pike"), C.SLIPS)
    do(f, "play", "Riptide")
    assert f.cost(CARDS["Crocodile"], 0) == 4 and f.has(at(f, "Pike"), C.SLIPS)


def test_whale():
    f = table(theirs=[("Fox", 1), "Grizzly"], hand=["Whale"])
    do(f, "play", "Whale")
    assert [p.card.name for p in f.seats[1].floor] == ["Grizzly"] and "Fox" in hand(f, 1) and capital(f)[1] == 29


def test_dark_pool():
    f = table(["Dark Pool"], hand=["Riptide", "Undertow"], library=["Fox", "Hare"])
    do(f, "play", "Riptide")
    do(f, "play", "Undertow")
    assert hand(f) == ["Fox"]


def test_piranhas():
    f = table(["Fox"], hand=["Charging Bull"], hidden=["Piranhas"])
    do(f, "play", "Charging Bull")
    assert at(f, "Charging Bull") is None and at(f, "Fox") is not None and not f.seats[1].hidden


def test_what_undertow_takes_the_piranhas_leave_alone():
    f = table(hand=["Grizzly"], hidden=["Undertow", "Piranhas"])
    do(f, "play", "Grizzly")
    assert at(f, "Grizzly", 1).damage == 0 and [h.card.name for h in f.seats[1].hidden] == ["Piranhas"]


def test_riptide():
    f = table(["Fox", ("Charging Bull", 2)], hidden=["Riptide"])
    attack(f, "Fox", "Charging Bull")
    assert hand(f) == ["Charging Bull"] and capital(f)[0] == 28


def test_tripwire():
    f = table(["Unicorn"], hidden=["Tripwire"])
    do(f, "borrow", "Unicorn", 2)
    assert at(f, "Unicorn") is None and capital(f)[0] == 28 and f.seats[0].cash == 12


def test_undertow():
    f = table(hand=["Grizzly"], hidden=["Undertow"])
    do(f, "play", "Grizzly")
    assert at(f, "Grizzly", 1) is not None


def test_poison_pill():
    f = table(["Fox", "Hare"], hidden=["Poison Pill"])
    attack(f, "Fox", "Hare")
    assert at(f, "Fox").debt == 3 and at(f, "Hare").debt == 3
    assert capital(f)[1] == 30 - CARDS["Fox"].attack - CARDS["Hare"].attack


@pytest.mark.parametrize("name, what, mine, theirs, moves", [
    ("Loan Shark", "capital", ["Loan Shark"], [("Fox", 0)], [("play", "Toxic Loan", "Fox")]),
    ("Grizzly", "capital", ["Grizzly"], [("Fox", 3)], [("play", "Foreclose", "Fox")]),
    ("Hyena", "capital", ["Hyena", "Lemming"], [], [("play", "Default", "Lemming")]),
    ("Zombie Company", "capital", [("Zombie Company", 3)], [], [("play", "Foreclose", "Zombie Company")]),
    ("Monopoly", "capital", ["Fox"], ["Monopoly"], [("send", "Fox"), ("fight",)]),
    ("Fat Cat", "capital", ["Fat Cat"], [], [("end",)]),
    ("Landlord", "capital", [("Fox", 1)], ["Landlord"], [("end",)]),
    ("Compound Interest", "debt", ["Fox"], ["Compound Interest"], [("end",)]),
    ("Jellyfish", "debt", ["Fox"], ["Jellyfish"], [("send", "Fox"), ("fight",), ("block", "Jellyfish", "Fox"), ("done",)]),
    ("Pilot Fish", "cash", [], ["Pilot Fish"], [("end",)]),
    ("Cash Cow", "cash", [], ["Cash Cow"], [("end",)]),
    ("Hummingbird", "cash", ["Hummingbird"], [], [("send", "Hummingbird"), ("fight",)]),
    ("Charging Bull", "now", ["Charging Bull", ("Fox", 1)], [], [("send", "Charging Bull"), ("send", "Fox"), ("fight",)]),
    ("Fox", "now", ["Fox"], [], [("play", "Rate Hike")]),
    ("Lone Wolf", "now", ["Lone Wolf"], [], [("send", "Lone Wolf"), ("fight",)]),
    ("Squirrel", "grow", [], ["Squirrel"], [("end",)]),
    ("Vulture", "grow", ["Vulture", "Lemming"], [], [("play", "Default", "Lemming")]),
    ("Hedgehog", "hurt", ["Fox"], ["Hedgehog"], [("send", "Fox"), ("fight",), ("block", "Hedgehog", "Fox"), ("done",)]),
    ("Bloodhound", "hurt", [], ["Fox"], [("play", "Bloodhound", "Fox")]),
    ("Golden Calf", "lends", [("Fox", 1)], [], [("play", "Golden Calf")]),
    ("Trust Fund", "lends", ["Fox"], [], [("play", "Trust Fund")]),
    ("Bear Market", "lends", [], ["Fox"], [("play", "Bear Market")]),
])
def test_what_a_card_does_by_its_text_is_told_with_its_name(name, what, mine, theirs, moves):
    """The page draws it as coming from that card (``by``): Grizzly's 3 Capital came out of the dead, like their Debt."""
    f = table(mine, theirs, hand=[m[1] for m in moves if m[0] == "play"])
    for move in moves:
        do(f, *move)
    assert name in {_name_of(f, e["by"]) for e in f.log if e["what"] == what and e.get("by")}


def _name_of(f, cid):
    everywhere = [(p.id, p.card) for s in f.seats for p in s.floor + s.fixtures] + [c for s in f.seats for c in s.discard + s.hand]
    return dict(everywhere)[cid].name


PLAIN = {"Day Trader", "Unicorn"}  # numbers alone


def test_every_served_card_has_a_test():
    """The names a test plays, read from this file: a new card without one is told here."""
    source = open(__file__).read()
    served = {name for deck in DECKS.values() for name in deck}
    assert not {name for name in served - PLAIN if f'"{name}"' not in source}
