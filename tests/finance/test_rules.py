"""The rules of Finance, each played on a set floor."""
from __future__ import annotations

import json
import random
from collections import Counter

import pytest

from src.ai.finance.port import PORT, SEATS
from src.cards.finance.floor import DECKS, deck
from src.engine import finance_core as C
from src.engine.finance_core import CARDS
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
from tests.finance.table import at, attack, capital, do, evenings, hand, size, table


def moves(f, kind):
    return [m for m, _ in C.legal(f) if m[0] == kind]


def test_borrowing_gives_cash_and_attack_up_to_the_credit_and_from_the_turn_it_comes():
    f = table(hand=["Lone Wolf"], cash=3)
    do(f, "play", "Lone Wolf")
    credit = CARDS["Lone Wolf"].credit
    assert [m[2] for m in moves(f, "borrow")] == list(range(1, credit + 1))
    do(f, "borrow", "Lone Wolf", credit)
    assert f.seats[0].cash == credit and size(f, "Lone Wolf")[0] == CARDS["Lone Wolf"].attack + credit
    assert not moves(f, "borrow") and not moves(f, "send")


def test_the_turn_ends_with_the_bill_and_the_board_shows_it_before():
    f = table([("Fox", 2), ("Hare", 1)], tape=[2, 0, 3, 1])
    you = table_game("finance").board(f, "p0")["you"]
    do(f, "end")
    assert (you["bill"], you["capital_after_bill"]) == (6, 24) and capital(f)[0] == 24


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


@pytest.mark.parametrize("name", DECKS)
def test_every_preview_of_capital_and_bill_is_what_comes(name):
    """The bill beside a block counted the Debt of the blocker that was about to die. So: whole matches of random moves, and
    the board of every move that can be looked at, against that move made and the turns ended."""
    game, seen = table_game("finance"), 0
    for seed, other in enumerate(DECKS):
        f, rng = C.new_floor(seed, (deck(name), deck(other))), random.Random(seed)
        while f.winner is None and f.turn < 40:
            me = C.to_move(f)
            listed = [a for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
            for a in rng.sample(listed, min(4, len(listed))) if f.turn > 4 else ():
                look = f.copied()
                game.foresee(look, a, SEATS[me])
                if look.ask is not None or look.winner is not None or look.phase == "deal":
                    continue
                board = game.board(look, SEATS[me])
                stands = (board["attack"] or {}).get("as_it_stands") or board
                for who, seat in (("you", me), ("foe", 1 - me)):
                    told = stands[who]
                    capital, bill, left = comes(look, seat)
                    if capital:
                        assert (told["capital"], told["bill"], told["capital_after_bill"]) == (capital, bill, left), (a.label, who)
                        seen += bill > 0
                        assert _all(told["bill_takes"]) == capital - left and _all(told.get("fight_takes", ())) == look.seats[seat].capital - capital, (a.label, who)
            made = [a for a in listed if a.kind not in ("end", "back", "unblock")]
            assert PORT.apply(f, rng.choice(made if made and rng.random() < .8 else listed)).ok
    assert seen > 100


def test_every_number_that_names_a_price_is_what_the_rules_then_take():
    """The flag of today said 0 and 1 was paid, and the slips of the days after left out the Debt that Compound Interest lays on
    somebody until then (2026-12-24). So, over matches of random moves: the Rate and the bill of each day shown, the Cash a card
    costs, what borrowing gives, what falls due with a Trader, and what a draw from an empty library takes."""
    game, seen = table_game("finance"), Counter()
    for seed, (name, other) in enumerate(zip([*DECKS, "Bear Raid", "Bear Raid"], ["Bear Raid", "Old Money", "Bear Raid", "Bull Run", "Bear Raid", "Vulture Fund", "Bull Run", "Bear Raid"])):
        f, rng = C.new_floor(seed, (deck(name), deck(other))), random.Random(seed)
        while f.winner is None and f.turn < 40:
            me = C.to_move(f)
            listed = [a for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
            if f.phase == "main" and f.ask is None and not f.sent and f.turn > 3 and rng.random() < .4:
                board, comes = game.board(f, SEATS[me]), evenings(f)
                assert board["tape"][0]["your_rate"] is not None         # whose turn it is has yet to pay: today's flag is theirs
                for i, day in enumerate(board["tape"]):
                    for who, seat in (("your", me), ("their", 1 - me)):
                        if (seat, f.day + i) in comes:
                            rate, bill, out = comes[seat, f.day + i]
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
                for a in rng.sample(listed, min(5, len(listed))):
                    kind, *more = json.loads(a.id)
                    after = f.copied()
                    after.log, after.quiet = [], True
                    game.foresee(after, a, SEATS[me])
                    got = sum(e["n"] for e in after.log or () if e["what"] == "cash" and e["seat"] == me and e["n"] > 0)
                    if kind == "play":
                        assert f.seats[me].cash - after.seats[me].cash + got == board["cards"][more[0]]["cost"], a.label
                    elif kind == "borrow":
                        assert got >= more[1] <= board["cards"][more[0]]["can_borrow"], a.label
                    seen[kind] += 1
                dry = f.copied()
                dry.seats[me].library = []
                dry.draw(me)
                assert f.seats[me].capital - dry.seats[me].capital == board["you"]["empty_draw_costs"]
            made = [a for a in listed if a.kind not in ("end", "back", "unblock")]
            assert PORT.apply(f, rng.choice(made if made and rng.random() < .8 else listed)).ok
    assert min(seen[k] for k in ("bills", "a Rate of their own", "due", "play", "borrow")) > 20, seen


def _all(parts) -> int:
    return sum(part["n"] for part in parts)


def _of(parts, why: str) -> int:
    return next((part["n"] for part in parts if part["why"] == why), 0)


def _lost(f, *move) -> dict[str, int]:
    """What seat 1 lost in a move, by what took it, as the move itself tells it."""
    do(f, *move)
    return C.takes(f.log, 1)


def test_the_strips_of_a_banner_say_what_then_takes_it():
    """-8 stood on their banner, two were blocked, and nothing came (a critic, 2026-12-23): it is what comes if nobody blocks, and says so;
    from the first block on it is what the blocks leave."""
    f = table(["Lone Wolf"], ["Unicorn"])
    do(f, "send", "Lone Wolf")
    stands = table_game("finance").board(f, "p0")["attack"]
    assert stands["may_block"] == {at(f, "Lone Wolf").id: [at(f, "Unicorn").id]}      # so it is not certain
    assert stands["as_it_stands"]["foe"]["fight_takes"] == [{"why": "attack", "n": 4 + 3}]     # it is stronger alone
    open_, blocked = f.copied(), f.copied()
    do(open_, "fight")
    assert _lost(open_, "done") == {"attack": 7}
    do(blocked, "fight")
    do(blocked, "block", "Unicorn", "Lone Wolf")
    assert table_game("finance").board(blocked, "p0")["attack"]["as_it_stands"]["foe"]["fight_takes"] == [] and _lost(blocked, "done") == {}


def test_the_strips_of_a_banner_name_the_debt_of_who_dies_and_what_cards_take():
    f = table([("Unicorn", 0), "Hare"], [("Fox", 3), "Monopoly"], tape=[0, 2, 0, 0])
    do(f, "send", "Unicorn")
    do(f, "send", "Hare")
    do(f, "fight")
    do(f, "block", "Fox", "Hare")
    f.find(f.blocks[at(f, "Hare").id]).damage = 2
    board = table_game("finance").board(f, "p1")
    you, foe = (board["attack"]["as_it_stands"][who]["fight_takes"] for who in ("you", "foe"))
    assert foe == []                                                                    # the rent was paid as they set out
    assert (_of(you, "attack"), _of(you, "due")) == (2, 3) and _lost(f, "done") == {"attack": 2, "due": 3}


def test_the_strips_of_a_banner_name_the_cards_that_take():
    """"Cards take 10." named none of them (a critic, 2026-12-24)."""
    f = table(["Hyena", "Fox", "Hare"], ["Hedgehog", "Monopoly"], tape=[0, 0, 0, 0])
    do(f, "send", "Fox")
    do(f, "send", "Hare")
    do(f, "fight")
    do(f, "block", "Hedgehog", "Fox")
    f.find(f.blocks[at(f, "Fox").id]).damage = CARDS["Hedgehog"].health - 1
    said = table_game("finance").board(f, "p1")["attack"]["as_it_stands"]["you"]["fight_takes"]
    lost = _lost(f, "done")
    named = [part for part in said if part["why"] == "cards"]
    assert lost.pop("Hyena") > 0 and set(lost) == {"attack"}
    assert [[card["name"] for card in part["cards"]] for part in named] == [["Hyena"]]
    assert all(part["n"] == sum(card["n"] for card in part["cards"]) for part in named)


def test_a_flag_says_from_which_day_on_the_bills_have_taken_everything():
    """A bill was marked as the end only if it took everything by itself: with 10 Capital and bills of 6 and 6 no day was."""
    f = table([("Unicorn", 6)], tape=[1, 1, 0, 1], capital=(12, 30))
    board = table_game("finance").board(f, "p0")
    assert [(day["your_bill"], day["you_out"]) for day in board["tape"]] == [(6, False), (6, True), (0, True), (6, True)]
    for _ in range(3):
        do(f, "end")
    assert f.winner == 1


def test_an_insured_trader_owes_nothing_if_it_dies():
    f = table([("Fox", 2)], hand=["Umbrella", "Default"])
    due = lambda: next(c for c in table_game("finance").board(f, "p0")["cards"].values() if c["name"] == "Fox")["due_if_it_dies"]
    assert due() == 2
    do(f, "play", "Umbrella", "Fox")
    assert due() == 0
    f.kill(at(f, "Fox"))
    f.settle()
    assert at(f, "Fox") and capital(f) == (30, 30)


def test_a_blocker_that_dies_takes_its_debt_out_of_the_coming_bill():
    f = table(["Black Swan"], ["Unicorn", ("Fox", 2)], tape=[1, 3, 3, 3], capital=(30, 28))
    f.seats[1].floor[0].debt = 1
    do(f, "send", "Black Swan")
    do(f, "fight")
    do(f, "block", "Fox", "Black Swan")
    board = table_game("finance").board(f, "p1")
    end = board["attack"]["as_it_stands"]
    assert board["you"]["bill"] == 3 and end["you"]["capital"] == 26 and (end["you"]["bill"], end["you"]["capital_after_bill"]) == (1, 25)
    assert end["tape"][1]["your_bill"] == 3 * 1


def test_a_trader_that_dies_with_the_turn_pays_its_debt_and_not_the_rate():
    f = table([("Fox", 1)], hand=["Dead Cat Bounce"], discard=["Hyena"], tape=[3, 1, 1, 1])
    do(f, "play", "Dead Cat Bounce", "Hyena")
    do(f, "borrow", "Hyena", 2)
    you = table_game("finance").board(f, "p0")["you"]
    do(f, "end")
    assert (you["bill"], you["capital_after_bill"]) == (3, 30 - 3 - 2) and capital(f)[0] == 25


def test_the_board_names_the_day_and_rate_of_the_next_bill_of_each_side():
    f = table([("Fox", 2)], [("Hare", 1)], tape=[2, 0, 3, 1])
    board = table_game("finance").board(f, "p0")
    assert (board["you"]["bill_day"], board["you"]["bill"], board["foe"]["bill_day"], board["foe"]["bill"]) == (2, 4, 2, 2)
    do(f, "end")
    board = table_game("finance").board(f, "p0")
    assert (board["you"]["bill_day"], board["you"]["bill"], board["foe"]["bill"]) == (3, 0, 2)
    assert [d["your_rate"] for d in board["tape"]] == [None, 0, 3, 1]


def test_debt_is_repaid_from_the_turn_after():
    f = table([("Unicorn", 1)], tape=[0, 0, 0, 0])
    do(f, "borrow", "Unicorn", 1)
    assert [m[2] for m in moves(f, "repay")] == [1]
    do(f, "end")
    do(f, "end")
    do(f, "repay", "Unicorn", 2)
    assert at(f, "Unicorn").debt == 0


def test_what_a_trader_that_can_be_taken_up_may_not_do_says_why():
    """A player's second evening, 2026-12-23: a Debt taken this turn could not be paid back, the table never said so, and
    the bill of it lost the match."""
    f = table([("Loan Shark", 2), ("Vulture", 1)], hand=["Hyena"], cash=8)
    do(f, "play", "Hyena")
    do(f, "borrow", "Vulture", 1)

    def why(kind, name):
        return {a.x: a.disabled_reason for a in PORT.legal(f, PORT.decision(f)) if a.kind == kind and a.source == at(f, name).id}

    assert why("repay", "Loan Shark") == {1: None, 2: None}
    assert why("repay", "Vulture") == {1: None, 2: C.NEW_DEBT}
    assert why("borrow", "Vulture")[1] and why("repay", "Hyena")[1] and why("send", "Hyena")[None]
    f.seats[0].cash = 0
    assert why("repay", "Loan Shark")[1] not in (None, C.NEW_DEBT) and why("repay", "Vulture")[2] == C.NEW_DEBT
    for a in PORT.legal(f, PORT.decision(f)):
        assert not a.disabled_reason or not PORT.apply(f.copied(), a).ok, a.label


def test_a_dead_traders_debt_falls_due_at_once():
    f = table(theirs=[("Fox", 2)], hand=["Forced Sale"])
    do(f, "play", "Forced Sale", "Fox")
    assert capital(f)[1] == 28


def test_a_seat_can_die_of_its_own_bill():
    f = table([("Unicorn", 6)], capital=(12, 30), tape=[2, 1, 1, 1])
    do(f, "end")
    assert f.winner == 1


def test_attack_blocks_and_damage():
    f = table(["Lone Wolf", "Fox"], ["Hedgehog", "Grizzly"])
    do(f, "send", "Lone Wolf")
    do(f, "send", "Fox")
    do(f, "fight")
    assert C.to_move(f) == 1
    do(f, "block", "Grizzly", "Lone Wolf")
    do(f, "done")
    assert capital(f)[1] == 30 - CARDS["Fox"].attack
    assert at(f, "Lone Wolf") is None and at(f, "Grizzly").damage == CARDS["Lone Wolf"].attack
    assert not moves(f, "send")
    do(f, "end")
    assert at(f, "Grizzly").damage == 0 and at(f, "Fox").spent


def test_a_spent_trader_does_not_block():
    f = table(["Fox"], ["Hare"])
    attack(f, "Fox")
    do(f, "end")
    do(f, "send", "Hare")
    do(f, "fight")
    assert f.phase == "main" and capital(f)[0] == 30 - CARDS["Hare"].attack


def test_what_tramples_goes_through():
    f = table([("Bull Calf", 2)], ["Hare"])
    attack(f, "Bull Calf", blocks={"Bull Calf": "Hare"})
    assert capital(f)[1] == 30 - (CARDS["Bull Calf"].attack + 2 - CARDS["Hare"].health)


def test_a_hurt_bull_calf_dies_when_the_debt_it_lived_on_is_paid_back():
    """It stood there with no Health left until the next card was played (2026-12-24)."""
    f = table([("Bull Calf", 2)], ["Lone Wolf"], cash=2)
    attack(f, "Bull Calf", blocks={"Bull Calf": "Lone Wolf"})
    assert f.health(at(f, "Bull Calf")) == 1
    before = capital(f)[0]
    do(f, "repay", "Bull Calf", 1)
    assert at(f, "Bull Calf") is None and capital(f)[0] == before - 1, "it dies, and the Debt it still had falls due"


def test_a_face_down_order_waits_for_the_other_seats_turn_and_is_not_named():
    f = table(["Fox"], hand=["Riptide"])
    do(f, "play", "Riptide")
    assert "Riptide" not in repr(table_game("finance").beats(f, f, None, "p1"))
    attack(f, "Fox")
    assert len(f.seats[0].hidden) == 1
    board = table_game("finance").board(f, "p1")
    assert "Riptide" not in repr(board) and "Riptide" not in table_game("finance").tell(board)


def test_a_face_down_order_that_never_sprang_is_seen_when_the_match_is_over():
    f, game = table(["Fox"], hidden=["Riptide", "Tripwire"]), table_game("finance")
    lie = [h.id for h in f.seats[1].hidden]
    names = lambda board: [board["cards"][c]["name"] for c in board["foe"]["face_down"]]
    before, end = game.board(f, SEATS[0]), game.at_end(f, SEATS[0])
    assert names(before) == ["A face-down order"] * 2 and names(end) == ["Riptide", "Tripwire"]
    assert end["foe"] == before["foe"] and [end["cards"][c]["called"] for c in lie] == ["their Riptide", "their Tripwire"]
    assert "Face down: their Riptide; their Tripwire" in game.tell(end) and "Riptide" not in repr(game.board(f, SEATS[0]))


def test_the_cash_told_for_the_next_turn_counts_what_the_cards_give():
    """1 or 2 too low in 363 of 3086 turns: it left out Cash Cow and Pilot Fish (found by nine-15, 2026-12-24)."""
    for mine, theirs in ((["Cash Cow", "Pilot Fish", "Fox"], ["Cash Cow"]), (["Pilot Fish"], ["Pilot Fish", "Hare"]), (["Fox"], [])):
        f = table(mine, theirs, cash=3)
        told = {who: table_game("finance").board(f, SEATS[0])[who]["cash_next_turn"] for who in ("you", "foe")}
        do(f, "end")
        assert f.seats[1].cash == told["foe"]
        do(f, "end")
        assert f.seats[0].cash == told["you"] == 4 + mine.count("Cash Cow") + (len(mine) > len(theirs)) * mine.count("Pilot Fish")


def test_two_face_down_orders_on_one_attacker():
    """The first sends it home; the second finds nobody and stays (it crashed once)."""
    f = table(["Fox"], hidden=["Riptide", "Poison Pill"])
    attack(f, "Fox")
    assert hand(f) == ["Fox"] and [h.card.name for h in f.seats[1].hidden] == ["Poison Pill"]


def test_an_empty_library_costs_more_each_time():
    f = table(library=[], their_library=[])
    do(f, "end")
    do(f, "end")
    do(f, "end")
    do(f, "end")
    assert capital(f) == (30 - 1 - 2, 30 - 1 - 2)


def test_gear_goes_to_the_discard_with_its_wearer():
    f = table(["Fox"], hand=["Rocket Boots", "Forced Sale"])
    do(f, "play", "Rocket Boots", "Fox")
    do(f, "play", "Forced Sale", "Fox")
    assert sorted(card.name for _, card in f.seats[0].discard) == ["Forced Sale", "Fox", "Rocket Boots"]


def test_both_seats_see_the_gear_that_is_put_on():
    """The other side was told that an Umbrella was put on, and never shown the card."""
    f = table([("Fox", 2)], hand=["Umbrella"])
    umbrella = f.seats[0].hand[0][0]
    do(f, "play", "Umbrella", "Fox")
    for seat in SEATS:
        card = table_game("finance").board(f, seat)["cards"][umbrella]
        assert (card["name"], card["on"]) == ("Umbrella", at(f, "Fox").id)


def test_swapping_the_opening_hand():
    f = C.new_floor(5, (deck("Old Money"), deck("Bull Run")), 0)
    away = [cid for cid, _ in f.seats[0].hand[:2]]
    for cid in away:
        assert C.apply(f, ("swap", cid)) is None
    assert C.apply(f, ("keep",)) is None and f.active == 1
    held = [cid for cid, _ in f.seats[0].hand]
    assert len(held) == C.HAND and not set(away) & set(held) and [cid for cid, _ in f.seats[0].library[:2]] == away


def ids(f) -> list[str]:
    found = []
    for s in f.seats:
        found += [cid for cid, _ in s.hand + s.library + s.discard]
        found += [p.id for p in s.floor + s.fixtures + s.hidden]
        found += [cid for p in s.floor for cid, _, _ in p.gear]
    return sorted(cid for cid in found + [cid for cid, _ in (f.ask.options if f.ask else ())] if cid[0] == "s" and "g" not in cid)


@pytest.mark.parametrize("first, second", list(zip(DECKS, [*list(DECKS)[1:], next(iter(DECKS))])))
def test_no_card_is_doubled_or_lost_and_no_two_moves_share_words(first, second):
    """Whole matches of random moves. A question once left its cards in the library, and a draw took one of them again."""
    for seed in range(4):
        f, rng = C.new_floor(seed, (deck(first), deck(second))), random.Random(seed)
        every = ids(f)
        while f.winner is None and f.turn < 60:
            legal = [m for m, _ in C.legal(f)]
            if rng.random() < .2:
                labels = [a.label for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
                assert len(labels) == len(set(labels)), sorted(labels)
            assert C.apply(f, rng.choice(legal)) is None
            assert ids(f) == every


def test_the_search_starts_from_an_attack_already_lined_up():
    """A guest asks for our lines with an attacker already lined up; the search once took that for a turn it could not end."""
    f = table(["Fox", "Lone Wolf"], ["Hedgehog"], ["Short Sale"])
    do(f, "send", "Fox")
    game = table_game("finance")
    for line in game.lines(f, "p0", "Quick Money", 0.2, 1):
        g = f.copy()
        for move in line:
            assert PORT.apply(g, move).ok


def test_the_bots_never_name_what_they_cannot_see():
    """The same position with the other side's hidden cards dealt otherwise gives the same decision."""
    f = table(["Fox", ("Hare", 1)], ["Grizzly"], ["Short Sale", "Lone Wolf"], cash=4)
    f.seats[1].hidden = [C.Piece("s9x", CARDS["Riptide"], 1, 1)]
    g = f.copy()
    g.seats[1].hidden = [C.Piece("s9x", CARDS["Undertow"], 1, 1)]
    g.seats[1].library[0] = (g.seats[1].library[0][0], CARDS["Riptide"])
    f.seats[1].library[0] = (f.seats[1].library[0][0], CARDS["Undertow"])
    made = [table_game("finance").bot(SEATS[0], "Quick Money", "hard", 3) for _ in (f, g)]
    for bot in made:
        bot.clock = None
    a, b = (bot.decide(x, PORT.decision(x), PORT).id for bot, x in zip(made, (f, g)))
    assert a == b


def test_a_preview_is_exact_and_not_sure_where_a_face_down_order_lies():
    game = table_game("finance")
    f = table(["Fox"], hidden=["Riptide"])
    do(f, "send", "Fox")
    look = f.copied()
    fight = next(a for a in PORT.legal(look, PORT.decision(look)) if a.kind == "fight")
    result, sure = game.foresee(look, fight, "p0")
    assert result.ok and not sure and capital(look)[1] == 30 - CARDS["Fox"].attack
    do(f, "fight")
    assert hand(f) == ["Fox"] and capital(f)[1] == 30


def test_the_word_for_going_on_says_who_blocks():
    """The big button said "Let it come" with a blocker standing there (a critic, 2026-12-24)."""
    f = table(["Fox", "Hare"], ["Hedgehog", "Night Owl"])
    go_on = lambda: next(a.label for a in PORT.legal(f, PORT.decision(f)) if a.kind == "done")
    do(f, "send", "Fox")
    do(f, "send", "Hare")
    do(f, "fight")
    nobody = go_on()
    do(f, "block", "Hedgehog", "Fox")
    one = go_on()
    do(f, "block", "Night Owl", "Hare")
    assert "Hedgehog" not in nobody and "Hedgehog" in one and "Night Owl" not in one
    assert "Hedgehog" in go_on() and "Night Owl" in go_on()
    do(f, "unblock", "Night Owl")
    do(f, "unblock", "Hedgehog")
    assert go_on() == nobody


def _why_not(f, name: str) -> str | None:
    """What the page says of a card that cannot be played or used now."""
    held = [cid for cid, card in f.seats[0].hand if card.name == name] + [p.id for p in f.seats[0].floor + f.seats[0].fixtures if p.card.name == name]
    return next((why for m, why in C.legal(f, refused=True) if m[0] in ("play", "use") and m[1] in held and why), None)


CROWD = ["Cockroach"] * C.FLOOR_MOST


def test_a_card_with_nothing_to_aim_at_says_what_is_missing():
    """Merger with one Trader said "Nothing to aim it at" (a critic, 2026-12-24). Every order and piece of gear, and all that is used,
    on an empty floor, a full one, one without Debt and one where all of it is there."""
    said = {}
    for name in sorted({name for d in DECKS.values() for name in d}):
        card = CARDS[name]
        here = [name] if card.use is not None else []
        for mine, theirs in (([], []), (["Fox"], []), ([], ["Fox"]), (["Fox"], ["Fox"]), (CROWD, ["Fox"]), (["Fox"], CROWD)):
            f = table((mine + here)[-C.FLOOR_MOST:], theirs, hand=[] if here else [name])
            for p in f.seats[0].floor + f.seats[0].fixtures:
                p.new = False
            if why := _why_not(f, name):
                said.setdefault(name, set()).add(why)
    assert len(said) > 20
    assert not [name for name, words in said.items() if C.NO_AIM in words or "" in words]


@pytest.mark.parametrize("name, mine, theirs, why", [
    ("Merger", [], [], True), ("Merger", ["Fox"], [], True), ("Merger", ["Fox", "Hare"], [], False),
    ("Foreclose", [("Fox", 2)], [("Fox", 2)], True), ("Foreclose", [], [("Unicorn", 3)], False),
    ("Buyout", CROWD, ["Fox"], True), ("Buyout", ["Fox"], [], True), ("Buyout", ["Fox"], ["Fox"], False),
    ("Margin Call", [("Fox", 1)], ["Fox"], True), ("Margin Call", ["Fox"], [("Fox", 1)], False),
])
def test_a_card_is_refused_only_while_something_is_missing(name, mine, theirs, why):
    assert bool(_why_not(table(mine, theirs, hand=[name]), name)) == why


def test_a_block_that_cannot_be_says_why_and_a_blocker_goes_straight_to_another_attacker():
    """A second blocker was refused without a word; a blocker let go on the attacker it blocked was taken out of the block."""
    f = table(["Fox", "Lone Wolf"], ["Hedgehog", "Elephant"])
    fox, wolf, hog, elephant = at(f, "Fox"), at(f, "Lone Wolf"), at(f, "Hedgehog"), at(f, "Elephant")
    for name in ("Fox", "Lone Wolf"):
        do(f, "send", name)
    do(f, "fight")
    do(f, "block", "Hedgehog", "Fox")
    listed = PORT.legal(f, PORT.decision(f))
    second = next(a for a in listed if a.source == elephant.id and a.targets == (fox.id,))
    assert second.disabled_reason and not PORT.apply(f, second).ok
    assert [(a.targets, a.placement) for a in listed if a.source == hog.id] == [((), "home"), ((wolf.id,), None)]
    assert PORT.apply(f, next(a for a in listed if a.source == hog.id and a.targets)).ok
    assert f.blocks == {wolf.id: hog.id}


def test_what_they_do_to_a_card_of_yours_is_told_from_your_side():
    f = table(["Fox"], ["Fox"], hand=["Forced Sale"])
    play = next(a for a in PORT.legal(f, PORT.decision(f)) if a.kind == "play" and a.targets == (at(f, "Fox", 1).id,))
    assert "their Fox" in play.label and "your Fox" in table_game("finance").heard(f, play)


def test_the_bot_keeps_a_second_card_that_would_do_nothing_beside_the_first():
    """Hard laid a second Compound Interest that could never do anything; the same held for a second Too Big to Fail."""
    f = table(["Too Big to Fail", "Fox"], ["Hedgehog"], ["Too Big to Fail"], cash=2)
    f.seats[0].fixtures[0].new = False
    for level in ("regular", "hard"):
        for seed in range(3):
            bot, g = table_game("finance").bot(SEATS[0], "Bull Run", level, seed), f.copied()
            bot.clock = None
            while C.to_move(g) == 0:
                a = bot.decide(g, PORT.decision(g), PORT)
                assert a.kind != "play", (level, seed)
                assert PORT.apply(g, a).ok


@pytest.mark.parametrize("begun", [False, True])
def test_a_match_begun_with_one_cash_on_the_first_turn_goes_on_as_it_began(begun, tmp_path, monkeypatch):
    """The first turn had 1 Cash until 2026-12-23. ``begun``: you have had yours, and the other side has not."""
    seed = next(n for n in range(99) if C.new_floor(n, (deck("Bull Run"), deck("Vulture Fund"))).first == 0)
    with monkeypatch.context() as before:
        before.setattr(C, "FIRST_CASH", 1)
        match = Match("0" * 16, Setup("finance", ("Bull Run", "Vulture Fund"), 0, "regular", seed))
        for kind in ("keep", "end") if begun else ():
            while match.foe_step():
                pass
            assert match.act(next(a.id for a in match.legal() if a.kind == kind)) is None
        store.save(match, tmp_path)
    again, _ = store.load(match.id, tmp_path)
    f, given = again.game.copied(), []
    f.quiet = True
    while f.phase == "deal":
        do(f, "keep")
    while len(given) < 8:
        given.append(f.seats[f.active].cash)
        do(f, "end")
    assert given == ([1, 2, 2, 3, 3, 4, 4, 5] if begun else [1, 1, 2, 2, 3, 3, 4, 4])


def test_what_a_stroke_over_several_traders_shows_is_what_it_does():
    """Several moves looked at together, one after another: the board is the one that stands when they were made."""
    seen = 0
    for seed in range(6):
        match, rng = Match("0" * 16, Setup("finance", ("Bull Run", "Vulture Fund"), 0, "regular", seed)), random.Random(seed)
        while match.ended is None and match.now.game.turn < 16:
            while match.foe_step():
                pass
            mine = [a for a in match.legal() if not a.disabled_reason]
            if match.ended is not None or not mine:
                break
            sends = [a.id for a in mine if a.kind == "send"]
            if len(sends) < 2:
                forth = [a for a in mine if a.kind in ("play", "borrow", "pick")]
                assert match.act(rng.choice(forth or mine).id) is None
                continue
            rng.shuffle(sends)
            shown = match.preview("\n".join(sends))
            for move in sends:
                assert match.act(move) is None
            assert shown["ok"] and (shown["board"] == match.board() or not shown["sure"])
            seen += shown["sure"]
            assert match.act(next(a for a in match.legal() if a.kind == "fight").id) is None
    assert seen > 3
