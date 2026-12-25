"""The numbers that stand on SCP's table (`src/table/games/scp.py`), each next to the move that shows whether it is true."""
from __future__ import annotations

import itertools
import random
import re

import pytest

from src.ai.scp.port import HAND, SEATS, Game, card_id
from src.cards.scp.site import CREWS, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, ORDER, THIEVES
from src.table.games.scp import GAME, across
from tests.ai.scp.test_rules import hold, is_door, laid, pass_turn, site


def seen(s, seat="guards"):
    return GAME.board(Game(s), seat)


def in_play(s, side: int, name: str) -> int:
    """A card called ``name`` put on ``side``'s table, out of nowhere."""
    s.cards = (*s.cards, next(c for c in C.BOOK.values() if c.name == name))  # a tuple: the compiled rules take nothing else
    s.table[side].append(len(s.cards) - 1)
    return len(s.cards) - 1


# The hand said 2 on a door that Warden Vela Cross closed for nothing (2026-12-23).
@pytest.mark.parametrize("deck", [d.key for d in SITES])
def test_a_door_in_the_hand_says_what_closing_it_will_take(deck):
    s = site(deck)
    door = hold(s, GUARDS, is_door("wall"))
    s.money[GUARDS] = 20
    told = seen(s)["cards"][f"k{door}"]
    laid(s, hold(s, GUARDS, lambda card: card.kind != MONSTER and not card.door), 3, 0, door)
    s.do(("run", 3))
    assert s.to_move() == (GUARDS, "close")
    s.do(("close",))
    assert 20 - s.money[GUARDS] == told["cost"]
    assert (told["cost"] != told["printed"]) == bool(told["cost_by"]) and set(told["cost_by"]) <= {s.cards[s.table[GUARDS][0]].name}


# "Close it -1" stood before a door Marshal Rane Cross then broke for nothing, and he stood hidden behind two others (2026-12-24).
@pytest.mark.parametrize("crew", [["Marshal Rane Cross", "Chief Sato"], ["Chief Sato"], []])
@pytest.mark.parametrize("kind", ["wall", "shot"])
def test_the_guards_are_told_who_breaks_the_door_they_may_close_and_for_what(kind, crew):
    s = site("blackfiles")
    door = hold(s, GUARDS, is_door(kind))
    s.money = [20, 20]
    laid(s, hold(s, GUARDS, lambda card: card.kind != MONSTER and not card.door), 3, 0, door)
    for name in crew:
        in_play(s, THIEVES, name)
    s.do(("run", 3))
    assert s.to_move() == (GUARDS, "close")
    told = seen(s)["run"]["closed"]
    assert seen(s, "thieves")["run"]["closed"] is None
    s.do(("close",))
    assert seen(s)["run"]["closed"] is None  # it is their turn to choose
    before, ways = s.money[THIEVES] + s.run.purse, []
    for m in s.moves():
        if m[0] == "break":
            then = s.clone()
            then.do(m)
            ways.append((before - then.money[THIEVES] - (then.run.purse if then.run else 0), m[1]))
    assert told == ({"by": f"k{min(ways)[1]}", "for": min(ways)[0]} if ways else {"by": None, "for": None})


# A lie at no heat burned nothing at all, and nothing on the table said why (The Crowded Safehouse, 2026-12-23).
def test_a_lie_says_what_it_takes_and_who_changed_that():
    for name, by in (("The Crowded Safehouse", {"cards": -1}), ("The Hostile Benefactor", {"pays": C.BAIL})):
        for heat in (0, 2):
            s = site()
            in_play(s, THIEVES, name)
            laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 2, heat)
            s.money[THIEVES] = 3
            cell = seen(s, "thieves")["cells"][1]
            assert cell["lies_by"] == [{"name": name, **by}]
            before, money = len(s.hand[THIEVES]), s.money[THIEVES]
            s.do(("run", 2))
            took = {"burns": before - len(s.hand[THIEVES]), "money": money - s.money[THIEVES]}
            assert took in [{k: x[k] for k in took} for x in cell["lies"]]


def test_a_card_that_cannot_be_played_says_first_what_one_can_mend():
    s = site()
    dear = hold(s, GUARDS, lambda card: card.kind == ORDER and card.cost > 0)
    why = lambda: next(a.disabled_reason for a in HAND.legal(Game(s), HAND.decision(Game(s))) if a.id == f"no:{dear}")  # noqa: E731
    s.acts, s.money[GUARDS] = 0, 0
    assert why() == f"This costs {s.cards[dear].cost}, and you have 0"  # it said "No actions left"
    s.money[GUARDS] = 20
    assert why() == "No actions left"


# "Break in past one door" went back without a word when it was let go on that door (2026-12-24).
def test_a_card_that_goes_to_a_place_goes_there_or_says_why_not():
    """In matches of random moves: every cell and the office takes such a card or tells its reason, and never both."""
    speak, said = {"blackout", "sideways", "fire", "lockdown", "oracle", "photograph", "press", "coldtrail", "drill", "relocation"}, set()
    for seed in range(60):
        pair, rng = [(g.key, t.key) for g in SITES for t in CREWS][seed % 9], random.Random(seed)
        game = Game(site(*pair, seed))
        for _ in range(150):
            s = game.site
            if s.to_move() is None:
                break
            d, side = HAND.decision(game), s.to_move()[0]
            found = HAND.legal(game, d)
            can = [m for m in found if not m.disabled_reason]
            if s.to_move()[1] == "main":
                for c in s.hand[side]:
                    card, mine = s.cards[c], [m for m in found if m.source == f"k{c}"]
                    if not (card.key in speak or card.kind in ("monster", "trap")) or all(m.disabled_reason for m in mine):
                        continue
                    whole = any(m.id == f"no:{c}" for m in mine)  # it can be laid and not paid for: that is said wherever it is let go
                    for p, cell in enumerate(s.cells):
                        there = [m for m in mine if m.kind != "door" and (m.placement == f"cell/{p}" or {card_id(s, x, side) for x in cell.doors} & set(m.targets))]
                        can_there, whys = any(not m.disabled_reason for m in there), {m.disabled_reason for m in there if m.disabled_reason and not m.targets}
                        assert whole or len(whys) == 1 - can_there, (card.name, p, [m.id for m in there])
                        said |= {(card.key, why) for why in whys}
            assert HAND.apply(game, rng.choice(can)).ok
    dealt = {card.key for d in SITES + CREWS for card in d.cards}
    assert {key for key, _why in said} >= speak & dealt, said


def test_past_a_door_is_a_move_on_that_door():
    s = site()
    door = hold(s, GUARDS, is_door("wall"))
    laid(s, hold(s, GUARDS, lambda card: card.kind == MONSTER), 2, 0, door)
    s.cards = (*s.cards, next(c for c in C.BOOK.values() if c.key == "sideways"))
    s.hand[THIEVES].append(len(s.cards) - 1)
    s.money[THIEVES] = 9
    game = Game(s)
    past = [m for m in HAND.legal(game, HAND.decision(game)) if m.source == f"k{len(s.cards) - 1}" and not m.disabled_reason]
    doors = [cell["doors"][0] for cell in (GAME.board(game, "thieves")["office"], GAME.board(game, "thieves")["cells"][1])]
    assert [(m.targets, m.placement) for m in past] == [((d,), None) for d in doors]


# Archive Sprint takes two of five cards, and the page said "Choose one", twice (2026-12-24).
@pytest.mark.parametrize("key, gone, takes", [("sprint", 0, 2), ("shepherd", 3, 2), ("shepherd", 1, 1)])
def test_a_question_says_how_many_cards_it_takes(key, gone, takes):
    s = site()
    pass_turn(s)
    s.cards = (*s.cards, next(c for c in C.BOOK.values() if c.key == key))
    s.hand[THIEVES].append(len(s.cards) - 1)
    s.money[THIEVES] = 9
    for _ in range(gone):
        s.gone[THIEVES].append(s.deck[THIEVES].pop())
    s.do(("play", len(s.cards) - 1))
    left = []
    while s.asks:
        assert seen(s, "guards")["question"]["left"] is None
        left.append(seen(s, "thieves")["question"]["left"])
        s.do(s.moves()[-1])
    assert left == list(range(takes, 0, -1))


# The Press Conference asked with two cards out of nowhere, so the page held no strip up for it (2026-12-24).
def test_only_a_question_for_a_card_comes_with_cards():
    s = site("nightshift", "wreckers")
    laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 1, 0)
    s.money[GUARDS] = 9
    s.do(("play", hold(s, THIEVES, lambda card: card.key == "press"), 1))
    assert s.to_move() == (GUARDS, "press")
    asked = seen(s)["question"]
    assert asked["kind"] == "press" and asked["cards"] == [] and seen(s, "thieves")["question"]["cards"] == []



# The Mirror That Interviews You lay in the guards' office, and the thieves read "It has gone back to your hand once" (2026-12-24).
def test_every_card_speaks_to_the_side_that_reads_it():
    """Of a card of the other side nothing says "you", and whoever is told to do something is named."""
    said = [(c, text) for c in C.BOOK.values() for text in (c.text, c.on.get("spent", "")) if text]
    for card, text in said:
        turned = across(text, card.side)
        meant = "the guards" if card.side == GUARDS else "the thieves"
        if speaks := re.search(r"\byours?\b|\byou\b", text, re.I) or orders(text):
            assert meant in turned.lower() and not re.search(r"\byours?\b|\byou\b", turned, re.I) and not orders(turned), (speaks, turned)
        else:
            assert turned == "", (text, turned)
    book = {(card.key, text): across(text, card.side) for card, text in said}
    assert book["mirror", C.BOOK["mirror"].on["spent"]] == "It has gone back to the guards' hand once. The next time it is found, it is stolen."
    assert book["vale", C.BOOK["vale"].text] == "When the thieves open a lie, the guards gain 2 money. When they only look at one, the guards draw a card."
    assert book["press", C.BOOK["press"].text] == "The thieves point at a laid card. The guards show it to the thieves, or pay them 4 money."


def orders(text: str) -> list[str]:
    """The sentences and halves of sentences that tell somebody to do something and name nobody: they begin with a bare verb."""
    does = {w for c in C.BOOK.values() for w in re.findall(r"(?:^|\. )([A-Z]\w+)", c.text)} & {
        "Break", "Burn", "Close", "Draw", "Gain", "Look", "Point", "Put", "Show", "Take", "Throw", "Wreck"}
    return re.findall(rf"(?:^|[.:,] )((?:{'|'.join(does)})\b[^.]*)", text, re.I)


def test_the_board_sends_the_other_reading_only_with_cards_of_the_other_side():
    s = site()
    for side, seat in ((GUARDS, "guards"), (THIEVES, "thieves")):
        laid(s, hold(s, GUARDS, lambda card: card.kind == MONSTER), side + 1, 1)
        s.seen |= {s.cells[side + 1].card}
        board = seen(s, seat)
        known = [c for c in board["cards"].values() if not c.get("hidden")] + [{**m, "side": "guards"} for m in board["unseen"]["monsters"]]
        assert any("across" in c for c in known if c["side"] != seat)
        for c in known:
            assert c.get("across", "") == (across(c["text"], SEATS.index(c["side"])) if c["side"] != seat else "")


# The Midnight Directive gave them seven actions, and their dots said "0 left" (2026-12-24).
@pytest.mark.parametrize("late, side", [(3, GUARDS), (-1, GUARDS), (-9, GUARDS), (0, GUARDS), (-2, THIEVES), (0, THIEVES)])
def test_the_board_says_how_many_actions_the_next_turn_begins_with(late, side):
    s = site()
    if side == GUARDS:
        pass_turn(s)
    s.flags[C.LATE[side]] = late
    told = seen(s, SEATS[1 - side])
    assert told["you"]["actions_next"] == 0 < told["you"]["actions"], "their turn is on"
    assert f"{told['foe']['actions_next']} actions next turn" in GAME.tell(told)
    pass_turn(s)
    assert s.acts == told["foe"]["actions_next"]


def test_a_card_that_gives_actions_next_turn_is_on_the_board_at_once():
    s = site()
    s.cards = (*s.cards, next(c for c in C.BOOK.values() if c.name == "The Midnight Directive"))
    directive = len(s.cards) - 1
    s.hand[GUARDS].append(directive)
    s.money[GUARDS] = 20
    s.do(next(m for m in s.moves() if m[:2] == ("play", directive)))
    pass_turn(s)
    assert seen(s, "thieves")["foe"]["actions_next"] == C.ACTIONS[GUARDS] + 3


@pytest.mark.parametrize("seat", SEATS)
def test_when_the_match_is_over_nothing_is_hidden_any_more(seat):
    """The doors, what lay behind the curtains and the other hand: they turn over as in the other games (2026-12-24)."""
    s = site()
    laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 2, 1, hold(s, GUARDS, is_door("wall")))
    pass_turn(s)
    laid(s, hold(s, GUARDS, lambda card: card.kind == MONSTER), 3, 0)
    s.finish(GUARDS, "burned out")
    before, game = seen(s, seat), Game(s)
    end = GAME.at_end(game, seat)
    assert before["foe"]["hand_size"] > len(before["foe"]["hand"])
    assert not any(card.get("hidden") for card in end["cards"].values())
    assert len(end["foe"]["hand"]) == end["foe"]["hand_size"] == before["foe"]["hand_size"]
    assert [bool(c["card"]) for c in end["cells"]] == [bool(c["card"]) for c in before["cells"]]
    assert seen(s, seat) == before, "the match itself is as it was"


def _lost(s, move) -> dict[str, int]:
    """What the thieves lose by this move, as the rules tell it: the cards that burn or would have to, and money."""
    ahead = s.clone()
    ahead.log = []
    ahead.do(move)
    return {"burns": sum(e["n"] for e in ahead.log if e["what"] == "burn"),
            "money": -sum(e["n"] for e in ahead.log if e["what"] == "money" and e["side"] == THIEVES and e["n"] < 0)}


# "Burns 0" stood on the cell, and behind the curtain lay The Helpful Knife: 2 cards burned, and there was one (2026-12-24).
@pytest.mark.parametrize("card", [c for c in C.BOOK.values() if c.side == GUARDS and c.kind != C.BOSS and c.key != "front"], ids=lambda c: c.key)
@pytest.mark.parametrize("gear", ["", "safehouse", "benefactor"])
def test_what_opening_a_place_can_take_holds_for_every_card_that_may_lie_there(card, gear):
    for heat, cards, money, score, seen_by_them in itertools.product((0, 1, 3, 5), (0, 1, 4), (0, 2, 9), (0, 8), (False, True)):
        s = site()
        s.do(("end",))
        if gear:
            in_play(s, THIEVES, C.BOOK[gear].name)
        s.cards = (*s.cards, card)
        c = len(s.cards) - 1
        s.hand[THIEVES], s.money[THIEVES], s.score[THIEVES] = s.hand[THIEVES][:cards], money, score
        s.cells[OFFICE].doors = []
        for place in (2, OFFICE):
            here = s.clone()
            if place == OFFICE:
                here.hand[GUARDS] = [c]
            else:
                here.cells[place] = C.Cell(c, heat, (), here.turn - 1)
            if seen_by_them:
                here.seen.add(c)
            board = seen(here, "thieves")
            told, lost = (board["cells"][place - 1] if place else board["office"])["takes"], _lost(here, ("run", place))
            for what in ("burns", "money"):
                assert told[what][0] <= lost[what] <= told[what][1], (place, heat, cards, money, score, seen_by_them, told, lost)
                assert not seen_by_them or told[what] == [lost[what]] * 2, (place, told, lost)
            for called in (False, True) if place else (False,):  # at its last door, by the Oracle too; and in an office on its guard
                at_it = here.clone()
                at_it.run = C.Run(place, [])
                at_it.run.met, at_it.run.called, at_it.run.heat = 1, called, 0 if place else heat
                told, lost = seen(at_it, "thieves")["run"]["takes"], _lost(at_it, ("open",))
                for what in ("burns", "money"):
                    assert told[what][0] <= lost[what] <= told[what][1], (place, heat, cards, money, score, called, told, lost)
