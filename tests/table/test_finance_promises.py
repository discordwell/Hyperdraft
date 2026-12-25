"""What Finance promises at the table: every number that names a price is what is then paid, a refusal says what is missing, and nothing hidden is shown.
Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
from collections import Counter

import pytest

from src.ai.finance.port import PORT, SEATS
from src.cards.finance.floor import DECKS
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table.sides import across
from tests.table.finance_floor import at, capital, do, evenings, go, hand, struck, table, wander
from tests.table.two_readings import faults

GAME = table_game("finance")


def at_the_table(f) -> Match:
    """A match that stands as the floor does."""
    match = Match("0" * 16, Setup("finance", ("Bull Run", "Bear Raid"), 0, "regular", 1))
    match._game, match._listed = f, PORT.legal(f, PORT.decision(f))
    match._add(None, "still", "")
    match._publish()
    return match


# --- What is paid ------------------------------------------------------------------------------------------------------------------------


def comes(f, seat: int) -> tuple[int, int, int]:
    """What really comes for ``seat`` when an attack that is lined up is fought as it stands and nobody does anything more:
    its Capital after the attack, what the Rate then takes from it, and its Capital after that."""
    g = f.copied()
    g.quiet = True
    if g.phase == "main" and g.sent:
        do(g, "fight")
    if g.phase == "block":
        do(g, "done")
    fought, paid, last = g.seats[seat].capital, g.seats[seat].paid, False
    while g.winner is None and not last:
        last = g.active == seat
        do(g, "end")
    return max(0, fought), g.seats[seat].paid - paid, g.seats[seat].capital


total = lambda parts: sum(part["n"] for part in parts)


# 22: the bill beside a block counted the Debt of the blocker that was about to die; and who dies in a fight is marked before it. The board of every move that can be looked at, in matches of random
# moves, against that move made and the turns ended.
def test_every_preview_of_capital_and_bill_is_what_comes():
    seen = 0
    for seed, (a, b) in enumerate((("Bull Run", "Vulture Fund"), ("Bear Raid", "Old Money"), ("The Deep End", "Quick Money"))):
        for f, listed, rng in wander(seed, a, b, 30):
            me = C.to_move(f)
            for move in rng.sample(listed, min(2, len(listed))) if f.turn > 4 else ():
                look = f.copied()
                GAME.foresee(look, move, SEATS[me])
                if look.ask is not None or look.winner is not None or look.phase == "deal":
                    continue
                board = GAME.board(look, SEATS[me])
                stands = (board["attack"] or {}).get("as_it_stands") or board
                if stands is not board:
                    fought = look.copied()
                    fought.quiet = True
                    go(fought, *([("fight",)] if fought.phase == "main" else []))
                    go(fought, *([("done",)] if fought.phase == "block" else []))
                    assert set(stands["die"]) == {p.id for p in look.traders()} - {p.id for p in fought.traders()}, move.label
                for who, seat in (("you", me), ("foe", 1 - me)):
                    told, (capital, bill, left) = stands[who], comes(look, seat)
                    if capital:
                        assert (told["capital"], told["bill"], told["capital_after_bill"]) == (capital, bill, left), (move.label, who)
                        assert total(told["bill_takes"]) == capital - left and total(told.get("fight_takes", ())) == look.seats[seat].capital - capital, (move.label, who)
                        seen += bill > 0
    assert seen > 100


# 24: the flag of today said 0 and 1 was paid, and the slips of the days after left out the Debt that Compound Interest lays on somebody until then. So: the
# Rate and the bill of each day shown, the Cash a card costs, what borrowing gives, what falls due with a Trader, what a draw from an empty library takes.
def test_every_number_that_names_a_price_is_what_the_rules_then_take():
    seen = Counter()
    for seed, (a, b) in enumerate((("Bull Run", "Bear Raid"), ("Bear Raid", "Bull Run"), ("Quick Money", "Bear Raid"), ("Vulture Fund", "Old Money"))):
        for f, listed, rng in wander(seed, a, b, 40):
            if f.phase != "main" or f.ask is not None or f.sent or f.turn < 4 or rng.random() < .5:
                continue
            me = C.to_move(f)
            board, pays = GAME.board(f, SEATS[me]), evenings(f)
            assert board["tape"][0]["your_rate"] is not None, "whose turn it is has yet to pay: today's flag is theirs"
            for i, day in enumerate(board["tape"]):
                for who, seat in (("your", me), ("their", 1 - me)):
                    if (seat, f.day + i) in pays:
                        rate, bill, out = pays[seat, f.day + i]
                        assert (day[f"{who}_bill"], day["you_out" if seat == me else "they_out"]) == (bill, out), (seed, f.turn, i, who)
                        assert rate in (None, day[f"{who}_rate"]), (seed, f.turn, i, who)
                        seen["bills"] += bill > 0
                        seen["a Rate of their own"] += rate not in (None, day["rate"])
            for p in f.traders():
                dies = f.copied()
                dies.log = []
                dies.kill(dies.find(p.id))
                dies.settle()
                if len(dies.traders()) == len(f.traders()) - 1:      # and nobody with it
                    assert board["cards"][p.id]["due_if_it_dies"] == C.takes(dies.log, p.seat).get("due", 0), p.card.name
                    seen["due"] += p.debt > 0
            for move in rng.sample(listed, min(5, len(listed))):
                kind, *more = json.loads(move.id)
                after = f.copied()
                after.log, after.quiet = [], True
                GAME.foresee(after, move, SEATS[me])
                got = sum(e["n"] for e in after.log or () if e["what"] == "cash" and e["seat"] == me and e["n"] > 0)
                if kind == "play":
                    assert f.seats[me].cash - after.seats[me].cash + got == board["cards"][more[0]]["cost"], move.label
                elif kind == "borrow":
                    assert got >= more[1] <= board["cards"][more[0]]["can_borrow"], move.label
                seen[kind] += 1
            dry = f.copied()
            dry.seats[me].library = []
            dry.draw(me)
            assert f.seats[me].capital - dry.seats[me].capital == board["you"]["empty_draw_costs"]
    assert min(seen[k] for k in ("bills", "a Rate of their own", "due", "play", "borrow")) > 8, seen


# 23: -8 stood on their banner, two were blocked, and nothing came: it is what comes if nobody blocks, and says so. 24: "Cards take 10." named none of them.
def test_the_strips_of_a_banner_say_what_takes_it_and_name_the_cards():
    f = go(table(["Lone Wolf"], ["Unicorn"]), ("send", "Lone Wolf"))
    stands = GAME.board(f, "p0")["attack"]
    assert stands["may_block"] == {at(f, "Lone Wolf").id: [at(f, "Unicorn").id]}
    assert stands["as_it_stands"]["foe"]["fight_takes"] == [{"why": "attack", "n": 30 - capital(struck(f.copied()))[1]}]
    go(f, ("fight",), ("block", "Unicorn", "Lone Wolf"))
    assert GAME.board(f, "p0")["attack"]["as_it_stands"]["foe"]["fight_takes"] == []
    f = go(table(["Hyena", "Fox", "Hare"], [("Hedgehog", 1), "Monopoly"], tape=[0] * 4), ("send", "Fox"), ("send", "Hare"), ("fight",), ("block", "Hedgehog", "Fox"))
    at(f, "Hedgehog").damage = CARDS["Hedgehog"].health - 1
    said, before = GAME.board(f, "p1")["attack"]["as_it_stands"]["you"]["fight_takes"], capital(f)[1]
    go(f, ("done",))
    parts = {part["why"]: part for part in said}
    assert set(parts) == {"attack", "due", "cards"} and [card["name"] for card in parts["cards"]["cards"]] == ["Hyena"] and total(said) == before - capital(f)[1]


# 23: a bill was marked as the end only if it took everything by itself: with 10 Capital and bills of 6 and 6 no day was.
def test_a_flag_says_from_which_day_on_the_bills_have_taken_everything():
    f = table([("Unicorn", 6)], tape=[1, 1, 0, 1], capital=(12, 30))
    assert [day["you_out"] for day in GAME.board(f, "p0")["tape"]] == [False, True, True, True]
    assert go(f.copied(), *[("end",)] * 3).winner == 1
    days = lambda f: [(day["day"], day["rate"]) for day in GAME.board(f, "p0")["tape"]]
    f = table(tape=[1, 2, 0, 3, 1])
    assert days(f)[1:] == days(go(f, ("end",), ("end",)))[:-1], "what hangs there for tomorrow is there tomorrow"


# 24: 1 or 2 too low in 363 of 3086 turns: it left out Cash Cow and Pilot Fish.
def test_the_cash_told_for_the_next_turn_counts_what_the_cards_give():
    for mine, theirs in ((["Cash Cow", "Pilot Fish", "Fox"], ["Cash Cow"]), (["Pilot Fish"], ["Pilot Fish", "Hare"]), (["Fox"], [])):
        f = table(mine, theirs, cash=3)
        told = [GAME.board(f, SEATS[0])[who]["cash_next_turn"] for who in ("foe", "you")]
        assert [go(f, ("end",)).seats[seat].cash for seat in (1, 0)] == told


# 24: several Traders sent with one stroke: the board that is shown is the one that stands when all of it is done.
def test_what_a_stroke_over_several_traders_shows_is_what_it_does():
    match = at_the_table(table(["Fox", "Lone Wolf", ("Stag", 1)], ["Monopoly", "Hare"]))
    sends = [a.id for a in match.legal() if a.kind == "send" and not a.disabled_reason]
    shown = match.preview("\n".join(sends))
    for move in sends:
        assert match.act(move) is None
    assert len(sends) == 3 and shown["sure"] and shown["board"] == match.board()


# --- What may be done --------------------------------------------------------------------------------------------------------------------


# 23, a player's second evening: a Debt taken this turn could not be paid back, the table never said so, and the bill of it lost the match.
def test_what_a_trader_may_not_do_says_why():
    f = go(table([("Loan Shark", 2), ("Vulture", 1)], hand=["Hyena"], cash=8), ("play", "Hyena"), ("borrow", "Vulture", 1))
    why = lambda kind, name: {a.x: a.disabled_reason for a in PORT.legal(f, PORT.decision(f)) if a.kind == kind and a.source == at(f, name).id}
    assert why("repay", "Loan Shark") == {1: None, 2: None} and why("repay", "Vulture") == {1: None, 2: C.NEW_DEBT}
    assert why("borrow", "Vulture")[1] and why("repay", "Hyena")[1] and why("send", "Hyena")[None]
    f.seats[0].cash = 0
    assert why("repay", "Loan Shark")[1] not in (None, C.NEW_DEBT) and why("repay", "Vulture")[2] == C.NEW_DEBT
    for a in PORT.legal(f, PORT.decision(f)):
        assert not a.disabled_reason or not PORT.apply(f.copied(), a).ok, a.label


# 24: Merger with one Trader said "Nothing to aim it at". Every order, all gear and all that is used, on an empty floor, a full one, and in between.
def test_a_card_that_cannot_be_played_says_what_is_missing():
    crowd, said = ["Cockroach"] * C.FLOOR_MOST, {}
    for name in sorted({name for d in DECKS.values() for name in d}):
        here = [name] if CARDS[name].use is not None else []
        for mine, theirs in (([], []), (["Fox"], []), ([], ["Fox"]), (["Fox"], ["Fox"]), (crowd, ["Fox"]), (["Fox"], crowd)):
            f = table((mine + here)[-C.FLOOR_MOST:], theirs, hand=[] if here else [name])
            held = [cid for cid, _ in f.seats[0].hand] or [p.id for p in f.seats[0].floor + f.seats[0].fixtures if p.card.name == name]
            said.setdefault(name, set()).update(why for m, why in C.legal(f, refused=True) if m[0] in ("play", "use") and m[1] in held and why)
    assert sum(map(bool, said.values())) > 20 and not [name for name, words in said.items() if C.NO_AIM in words]


# 23: a second blocker was refused without a word, and one let go on another attacker was taken out of the block. 24: the big button said "Let it come" with
# a blocker standing there.
def test_a_block_that_cannot_be_says_why_and_a_blocker_goes_straight_to_another_attacker():
    f = go(table(["Fox", "Lone Wolf"], ["Hedgehog", "Elephant"]), ("send", "Fox"), ("send", "Lone Wolf"), ("fight",))
    fox, wolf, hog, elephant = (at(f, name).id for name in ("Fox", "Lone Wolf", "Hedgehog", "Elephant"))
    go_on = lambda: next(a.label for a in PORT.legal(f, PORT.decision(f)) if a.kind == "done")
    nobody = go_on()
    go(f, ("block", "Hedgehog", "Fox"))
    listed = PORT.legal(f, PORT.decision(f))
    assert "Hedgehog" in go_on() and "Hedgehog" not in nobody
    may_block = GAME.board(f, "p1")["attack"]["may_block"]                 # as long as somebody can, what an attack does is said with "if nobody blocks"
    assert {a: set(ids) for a, ids in may_block.items()} == {fox: {hog, elephant}, wolf: {hog, elephant}}
    at(f, "Hedgehog").spent = at(f, "Elephant").spent = True
    assert not any(GAME.board(f, "p1")["attack"]["may_block"].values())
    at(f, "Hedgehog").spent = at(f, "Elephant").spent = False
    second = next(a for a in listed if a.source == elephant and a.targets == (fox,))
    assert second.disabled_reason and not PORT.apply(f, second).ok
    assert [(a.targets, a.placement) for a in listed if a.source == hog] == [((), "home"), ((wolf,), None)]
    assert PORT.apply(f, next(a for a in listed if a.source == hog and a.targets)).ok and f.blocks == {wolf: hog}


# R, 22: a game never chooses for the player. On a dear day before a cheap one a Groundhog made the cheap one dear, whoever owed (23); with a Dove it named the
# seat's Rate and not the weather's (24). It asks nothing where tomorrow is as today.
def test_groundhog_may_leave_tomorrow_alone_and_names_the_rates_the_weather_shows():
    match = at_the_table(table(["Dove", ("Fox", 2)], hand=["Groundhog"], tape=[3, 0, 2, 1]))
    hold, leave = [m for m in match.legal() if m.kind == "play"]
    assert ("3" in hold.label, "0" in leave.label) == (True, True)
    assert [match.preview(m.id)["board"]["tape"][1]["rate"] for m in (hold, leave)] == [3, 0]
    assert match.act(leave.id) is None and match.game.tape[match.game.day + 1] == 0 and at(match.game, "Groundhog")
    assert len([m for m in at_the_table(table(hand=["Groundhog"], tape=[2, 2, 0, 1])).legal() if m.kind == "play"]) == 1


# 22: a guest asked for our lines with an attacker already lined up, and the search took that for a turn it could not end.
def test_a_guest_is_told_lines_that_can_be_played_with_an_attack_lined_up():
    f = go(table(["Fox", "Lone Wolf"], ["Hedgehog"], ["Short Sale"]), ("send", "Fox"))
    lines = GAME.lines(f, "p0", "Quick Money", 0.2, 1)
    assert lines
    for line in lines:
        g = f.copy()
        assert all(PORT.apply(g, move).ok for move in line)


# --- What is seen ------------------------------------------------------------------------------------------------------------------------


# A face-down order is never named to who has to fear it, and a preview says that it is not sure. R/B, 24: one that never sprang is seen when the match is over.
def test_a_face_down_order_is_not_named_until_it_springs_or_the_match_is_over():
    f = table(["Fox"], hidden=["Riptide", "Tripwire"])
    laid = go(table(hand=["Riptide"]), ("play", "Riptide"))
    for board in (GAME.board(f, SEATS[0]), GAME.board(laid, SEATS[1]), GAME.beats(laid, laid, None, SEATS[1])):
        assert "Riptide" not in repr(board)
    assert "Riptide" not in GAME.tell(GAME.board(f, SEATS[0]))
    end = GAME.at_end(f, SEATS[0])
    assert [end["cards"][c]["name"] for c in end["foe"]["face_down"]] == ["Riptide", "Tripwire"] and "Riptide" in GAME.tell(end)
    look = go(f, ("send", "Fox")).copied()
    result, sure = GAME.foresee(look, next(a for a in PORT.legal(look, PORT.decision(look)) if a.kind == "fight"), "p0")
    assert result.ok and not sure and capital(look)[1] == 30 - CARDS["Fox"].attack and hand(go(f, ("fight",))) == ["Fox"]


# 24: nobody saw a Bluff, a Downgrade or a Dead Cat Bounce work. What a card has done to a Trader stands on that Trader, and on no other.
def test_what_a_card_has_done_to_a_trader_stands_on_it():
    f = go(table([("Fox", 2)], ["Grizzly", "Dove"], hand=["Dead Cat Bounce", "Bluff", "Downgrade"], discard=["Elephant"]),
           ("play", "Dead Cat Bounce", "Elephant"), ("play", "Bluff", "Grizzly"), ("play", "Downgrade", "Dove"))
    for seat in SEATS:
        there = {p.card.name: GAME.board(f, seat)["cards"][p.id] for p in f.traders()}
        with_sign = lambda sign: [name for name, card in there.items() if card[sign]]
        assert (with_sign("dies_at_end_of_turn"), with_sign("cannot_block_this_turn"), with_sign("spent")) == (["Elephant"], ["Grizzly"], [])
        assert {name: (card["attack"], card["health"], card["debt"]) for name, card in there.items()} == {p.card.name: (f.attack(p), f.health(p), p.debt) for p in f.traders()}


# 22: the other side was told that an Umbrella was put on, and never shown the card.
def test_both_seats_see_the_gear_that_is_put_on():
    f = table([("Fox", 2)], hand=["Umbrella"])
    umbrella = f.seats[0].hand[0][0]
    go(f, ("play", "Umbrella", "Fox"))
    assert [(card["name"], card["on"]) for card in (GAME.board(f, seat)["cards"][umbrella] for seat in SEATS)] == [("Umbrella", at(f, "Fox").id)] * 2


# 23: a Crash on four with a Vulture beside them was seen as four bursts with a meal after each: who dies at once is told before what each death sets off.
def test_who_dies_at_once_is_told_before_what_each_death_sets_off():
    f = table(["Vulture", "Hare"], [("Fox", 1), "Dove"], ["Crash"])
    at(f, "Vulture").health += 5
    die = [at(f, name).id for name in ("Hare", "Fox", "Dove")]
    told = [e["what"] for e in go(f, ("play", "Crash")).log]
    assert [e["ids"] for e in f.log if e["what"] == "dead"] == [die]
    assert told.index("dead") < told.index("leave") < told.index("grow") and told.count("grow") == 3


# 24: Grizzly's 3 Capital came out of the dead, like their Debt: what a card does by its text is told with its name.
@pytest.mark.parametrize("name, what, mine, theirs, moves", [
    ("Grizzly", "capital", ["Grizzly"], [("Fox", 3)], [("play", "Foreclose", "Fox")]),
    ("Landlord", "capital", [("Fox", 1)], ["Landlord"], [("end",)]),
    ("Jellyfish", "debt", ["Fox"], ["Jellyfish"], [("send", "Fox"), ("fight",), ("block", "Jellyfish", "Fox"), ("done",)]),
    ("Cash Cow", "cash", [], ["Cash Cow"], [("end",)]),
    ("Lone Wolf", "now", ["Lone Wolf"], [], [("send", "Lone Wolf"), ("fight",)]),
    ("Vulture", "grow", ["Vulture", "Lemming"], [], [("play", "Default", "Lemming")]),
    ("Bloodhound", "hurt", [], ["Fox"], [("play", "Bloodhound", "Fox")]),
    ("Bear Market", "lends", [], ["Fox"], [("play", "Bear Market")]),
])
def test_what_a_card_does_by_its_text_is_told_with_its_name(name, what, mine, theirs, moves):
    f = go(table(mine, theirs, hand=[m[1] for m in moves if m[0] == "play"]), *moves)
    named = {p.id: p.card.name for s in f.seats for p in s.floor + s.fixtures}
    assert name in {named.get(e["by"]) for e in f.log if e["what"] == what and e.get("by")}


# 23: a stranger took "Whenever another Trader of yours dies, they lose 2 Capital" on their Hyena for a gift, and it was 2 of his. On a card across the street
# "you" is who reads it, for every card, and it goes by whom the Trader works for now.
def test_a_card_across_the_street_speaks_to_who_reads_it():
    theirs = {name: card.across or across(card.text) for name, card in CARDS.items()}
    assert [wrong for name, card in CARDS.items() for wrong in faults(card.text, theirs[name])] == []
    said = lambda f, seat: {c["name"]: c.get("across", c.get("text")) for c in GAME.board(f, seat)["cards"].values()}
    f = table(["Dove"], ["Hyena", "Zombie Company"], hand=["Buyout", "Forced Sale"])
    assert said(f, "p0")["Hyena"] == theirs["Hyena"] and said(f, "p1")["Hyena"] == CARDS["Hyena"].text
    assert said(f, "p0") | {"Hyena": "", "Zombie Company": ""} == {name: CARDS[name].text for name in said(f, "p0")} | {"Hyena": "", "Zombie Company": ""}
    play = next(a for a in PORT.legal(f, PORT.decision(f)) if a.kind == "play" and a.targets == (at(f, "Hyena").id,))
    assert "their Hyena" in play.label and "your Hyena" in GAME.heard(f, play)
    go(f, ("play", "Buyout", "Hyena"))
    assert said(f, "p0")["Hyena"] == CARDS["Hyena"].text and said(f, "p1")["Hyena"] == theirs["Hyena"]
    f = go(table(["Dove"], ["Hyena"], hand=["Golden Parachute"]), ("play", "Golden Parachute", "Dove"))      # and what a Trader wears
    wears = lambda seat: next(g.get("across", g["text"]) for c in GAME.board(f, seat)["cards"].values() for g in c.get("gear", ()))
    assert wears("p0") == CARDS["Golden Parachute"].text and wears("p1") == theirs["Golden Parachute"]
