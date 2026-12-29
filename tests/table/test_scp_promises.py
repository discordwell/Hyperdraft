"""What the table of SCP says is so, and what is hidden stays hidden. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
import re
from dataclasses import asdict

import pytest

from src.ai.scp import quick, registry
from src.ai.scp.port import HAND, PORT, SEATS, Game, card_id, move_of, redeal
from src.ai.scp.read import reading
from src.cards.scp.site import CREWS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, THIEVES, Site
from src.table.game import Setup
from src.table.games.scp import GAME, across
from src.table.match import Match
from tests.client import client_source
from tests.table import scp_shown
from tests.table.scp_site import FIVE, At, site

PAIRS = [(g.key, t.key) for g in SITES for t in CREWS]
GUARDS_CARDS = [c for c in C.BOOK.values() if c.side == GUARDS and c.kind != C.BOSS and c is not FRONT]


def offered(at: At, key: str) -> list:
    """The moves the page offers with this card, those it refuses too."""
    game = Game(at.s)
    return [m for m in HAND.legal(game, HAND.decision(game)) if m.source == f"k{at.id(key)}"]


# --- Numbers ------------------------------------------------------------------------------------------------------------------------------


# The numbers of a card in the hand are the printed ones, and its words and its painting its own.
def test_what_is_printed_on_a_card_is_on_the_board():
    for card in (c for c in C.BOOK.values() if c is not FRONT and c.kind != C.BOSS):
        guards = card.side == GUARDS
        at = At(**{"theirs" if guards else "hand": card.key}, guards=guards)
        told = at.board("guards" if guards else "thieves")["cards"][f"k{at.id(card.key)}"]
        numbers = {C.MONSTER: ("need", "worth"), C.CREW: ("power",)}.get(card.kind, ("strength", "bite") if card.door else ()) + ("cost",)
        assert [told.get(what) for what in numbers] == [getattr(card, what) for what in numbers], card.name
        assert told.get("breaks", []) == list(card.breaks) and told["text"] == card.text and told["art"].endswith(f"{card.art}.png")


# A monster in a cell says what it needs by now, whether it can be locked up, and what it takes from whoever carries it out. 23: the guards were not told that
# the thieves had looked at it.
def test_a_monster_in_a_cell_says_what_stands_ready():
    at = At("clockwork 2", "saint 2", "knife 3", guards=True, old=6, hand=FIVE)
    told = at.board("guards")["cards"]
    for place, key in enumerate(("clockwork", "saint", "knife"), 1):
        card = told[f"k{at.id(key)}"]
        assert card["can_lock"] == (at.heat(place) >= card["need"]) == at.can("lock", place), key
        assert card["burns"] == 5 - At(f"{key} 0", hand=FIVE).run(1).cards(), key
        assert not card["known"]
    looked = At("saint 0", crew="ilya").do(("use", "ilya", 1))
    assert looked.board("guards")["cards"][f"k{looked.id('saint')}"]["known"], "the thieves have seen it"


# 23: the hand said 2 on a door that Warden Vela Cross closed for nothing.
def test_a_door_in_the_hand_says_what_closing_it_will_take():
    for boss in (d.boss for d in SITES):
        for key in ("zero", "vault", "guillotine"):
            at = At("zero 0", theirs=key, posts=boss.key, guards=True)
            told = at.board("guards")["cards"][f"k{at.id(key)}"]
            at.do(("door", key, 1)).end().run(1)
            before = at.s.money[GUARDS]
            assert before - at.do("close").s.money[GUARDS] == told["cost"]
            assert told["cost_by"] == ([boss.name] if told["cost"] != told["printed"] else [])


# 28: led by Warden Vela Cross, both doors before a cell said that they close for 0, and nobody could tell whether 2 money is enough for the two.
def test_doors_one_after_the_other_say_what_closing_them_all_takes():
    for boss in (d.boss for d in SITES):
        at = At("zero 0 desk vault", posts=boss.key, crew="sato cross helix", money=40).run(1)
        told = at.board("guards")["cards"]
        for key in ("desk", "vault"):
            before = at.s.money[GUARDS]
            at.do("close")
            assert before - at.s.money[GUARDS] == told[f"k{at.id(key)}"]["cost"], (boss.name, key)
            at.do(next(m for m in at.s.moves() if m[0] == "break"))


# 24: "Close it -1" stood before a door Marshal Rane Cross then broke for nothing, and he stood hidden behind two others.
def test_the_guards_are_told_who_breaks_the_door_they_may_close_and_for_what():
    for crew, door, by in (("sato cross", "desk", "cross"), ("sato helix", "zero", "sato"), ("sato", "desk", None)):
        at = At(f"zero 0 {door}", hand=FIVE, crew=crew).run(1)
        told = at.board("guards")["run"]["closed"]
        assert at.board("thieves")["run"]["closed"] is None
        at.do("close")
        if by is None:
            assert told == {"by": None, "for": None} and not any(m[0] == "break" for m in at.s.moves())
            continue
        money = at.s.money[THIEVES]
        assert told == {"by": f"k{at.id(by)}", "for": money - at.do(("break", by)).s.money[THIEVES]}


# 23: "If it is a lie: 1" stood over The Answer Box, and it took 3. 24: "Burns 0" stood there, it was The Helpful Knife, and their last card burned. Whatever
# may lie there, in a cell, in the office or behind the last door: what is said holds, and of a card they know it is said to the card.
@pytest.mark.parametrize("gear", ["", "safehouse", "benefactor"])
def test_what_opening_a_place_can_take_is_true_of_every_card_that_may_lie_there(gear):
    def lost(s: Site, move: tuple) -> dict[str, int]:
        ahead = s.clone()
        ahead.log = []
        ahead.do(move)
        return {"burns": sum(e["n"] for e in ahead.log if e["what"] == "burn"),
                "money": -sum(e["n"] for e in ahead.log if e["what"] == "money" and e["side"] == THIEVES and e["n"] < 0)}

    for card in GUARDS_CARDS:
        for heat, cards, money, score in ((0, 4, 2, 0), (0, 1, 9, 0), (1, 1, 0, 8), (3, 4, 9, 0), (3, 4, 2, 8), (5, 0, 0, 0)):
            for place, known in ((2, False), (2, True), (OFFICE, False)):
                at = At("", f"{card.key} {heat}" if place else "", theirs="" if place else card.key, hand="cross " * cards, crew=gear, money=money)
                s, c = at.s, at.id(card.key)
                s.score[THIEVES], s.cells[OFFICE].doors = score, []
                s.seen |= {c} if known else set()
                board = at.board()
                here = board["cells"][1] if place else board["office"]
                stands = [(here["takes"], lost(s, ("run", place)))]
                if gear and place and card.kind != MONSTER:
                    assert [x["name"] for x in here["lies_by"]] == [C.BOOK[gear].name] * (gear == "safehouse" or money > 0)
                s.run = C.Run(place, [])
                s.run.met, s.run.heat = 1, 0 if place else heat
                stands.append((at.board()["run"]["takes"], lost(s, ("open",))))
                for told, took in stands:
                    for what in ("burns", "money"):
                        assert told[what][0] <= took[what] <= told[what][1] and (not known or told[what] == [took[what]] * 2), (card.name, heat, cards, told, took)


# 29: "0-2" stood at The Blindfold Theater, and walking on burned 3: it puts 1 heat on what is behind it, and one cannot turn back after it. A door that is
# walked through says what opening the place can take once that is done, and how many cards are left then to take it from.
@pytest.mark.parametrize("door", [c.key for c in GUARDS_CARDS if c.door in (C.ALARM, C.SHOT)])
def test_a_door_one_walks_through_says_what_lies_behind_it_can_take_then(door):
    for card in ("zero", "saint", "knife", "answerbox"):
        for heat, hand in ((0, 5), (1, 5), (3, 6), (C.MOST_HEAT, 6)):
            s = At(f"{card} {heat} {door}+", hand="cross " * hand).run(1).s
            told, ahead = GAME.board(Game(s), "thieves")["run"]["on"], s.clone()
            ahead.log = []
            ahead.do(("take",))
            if ahead.run is not None:
                assert (told["hand"], told["heat"]) == (len(ahead.hand[THIEVES]), ahead.cells[1].heat), (door, heat)
                ahead.do(("open",))
            behind = ahead.log[next(i for i, e in enumerate(ahead.log) if e["what"] == "open"):]
            burned = sum(e["n"] for e in behind if e["what"] == "burn")
            assert told["takes"]["burns"][0] <= burned <= told["takes"]["burns"][1], (door, card, heat, told, burned)
    assert At(f"zero 1 desk {door}", hand=FIVE).run(1).board("guards")["run"]["on"] is None, "an open door asks for nothing"


# 29: "0-3" stood over a cell with 1 heat behind two alarms that nobody of the crew broke: it was up to 5, and the end of them.
@pytest.mark.parametrize("doors", ["lowalarm+", "lowalarm+ lowalarm+", "desk+", "lowalarm+ rook+", "guillotine+ choir+", "guillotine theater+"])
def test_a_place_counts_the_doors_on_the_way_that_one_can_only_walk_through(doors):
    for card in ("zero", "saint", "answerbox"):
        for place in (1, OFFICE):
            at = At(f"{card} 1 {doors}" if place else "", theirs="" if place else card, office="" if place else doors, hand="cross " * 6, crew="", money=0, their_money=0)
            at.s.cells[OFFICE].doors = [d for d in at.s.cells[OFFICE].doors if at.s.cards[d] is not FRONT]
            board, ahead = at.board(), at.s.clone()
            way = (board["cells"][0] if place else board["office"])["way"]
            ahead.log = []
            ahead.do(("run", place))
            for _ in range(9):
                if ahead.run is not None:
                    ahead.do(next(m for m in ahead.moves() if m[0] in ("take", "open")))
            burned = sum(e["n"] for e in ahead.log if e["what"] == "burn")
            assert way["burns"][0] <= burned <= way["burns"][1], (doors, card, place, way, burned)
    assert "way" not in At("zero 1 desk+", hand=FIVE, crew="sato venn kane helix defector", money=20).board()["cells"][0], "somebody breaks it"
    assert "way" not in At("zero 1 lowalarm+ zero+", hand=FIVE, crew="", money=0).board()["cells"][0], "nobody gets in"


# 29: they walked past an open door, and the guards had waited to be asked: too little money, or The Broken Curfew. The thieves are not told what it costs.
def test_the_guards_are_told_why_nobody_asked_them_to_close_a_door():
    for money, move, n in ((1, ("run", 1), 2), (9, ("play", "blackout", 1), 0)):
        at = At("saint 0 zero", hand="cross blackout", their_money=money)
        before, after = Game(at.s), Game(at.s.clone())
        after.site.log = []
        after.site.do(at.move(*move))
        told = {seat: [b for b in GAME.beats(before, after, None, seat) if b["what"] == "unasked"] for seat in SEATS}
        assert [b["n"] for b in told["guards"]] == [n] and told["thieves"] == [], (money, told)


# 29: the guards held a card that would burn more than the thieves had, and nothing said that it would win.
def test_a_monster_that_gets_away_says_so_and_not_what_it_is_worth():
    """29: "+2" stood over The Mirror That Interviews You, and it went back to the guards' hand."""
    for key, scene, how in (("mirror", {}, "slips"), ("ocean", dict(money=2), "stays"), ("ocean", dict(money=3), None), ("saint", dict(hand=FIVE), None)):
        at = At(f"{key} 1", **scene)
        c = at.id(key)
        at.s.seen.add(c)
        assert at.board()["cards"][f"k{c}"]["escapes"] == how, key
        at.run(1)
        assert (at.where(key) != "won") == (how is not None), key


def test_what_is_promised_over_a_cell_or_a_door_can_come():
    """29: "+2" for a break-in that could not bring them, as "0-3" the round before where it was up to 5. In every position of whole matches: a monster one knows of gives what stands over it or gets
    away as it says, what opening it takes is taken, and the price on each closed door is the price asked there."""
    seen = {"monsters": 0, "away": 0, "doors": 0}
    for seed in range(24):
        for s in played(seed):
            if s.to_move() != (THIEVES, "main"):
                continue
            board = GAME.board(Game(s), "thieves")
            for p, cell in enumerate(board["cells"], 1):
                card = board["cards"].get(cell["card"] or "", {})
                if card.get("kind") == MONSTER:
                    ahead = s.clone()
                    ahead.log, ahead.run = [], C.Run(p, [])
                    ahead.do(("open",))
                    if ahead.over is not None:  # it burned their last card, and the skull says so
                        continue
                    won = [e["worth"] for e in ahead.log if e["what"] == "steal"]
                    assert won == ([] if card["escapes"] else [card["gets"][1]]), (seed, card["name"])
                    burned = sum(e["n"] for e in ahead.log if e["what"] == "burn")
                    assert cell["takes"]["burns"] == [burned] * 2, (seed, card["name"], cell["takes"])
                    seen["monsters"] += 1
                    seen["away"] += bool(card["escapes"])
                if ("run", p) not in s.moves() or not any(d in s.shut for d in s.cells[p].doors):
                    continue
                ahead = s.clone()
                ahead.money[GUARDS] = 0  # nobody closes another
                ahead.do(("run", p))
                for _ in range(20):
                    if ahead.to_move() == (GUARDS, "close"):
                        ahead.do(("leave",))
                    elif ahead.run is None or ahead.to_move() != (THIEVES, "door"):
                        break
                    else:
                        door = ahead.run.path[ahead.run.at]
                        asked = [ahead.toll(door, x, p) for x in ahead.breakers(door)]
                        if door in s.shut:
                            assert board["cards"][f"k{door}"]["break_for"] == (min(asked) if asked else None), (seed, s.cards[door].name)
                            seen["doors"] += 1
                        if ("take",) not in ahead.moves():
                            break
                        ahead.do(("take",))
    assert min(seen.values()) > 5, seen


def test_turning_back_says_what_it_brings():
    """29: The Quiet Motorcade paid 3 for it, and nothing at the door said so."""
    at = At("saint 0 zero+", "saint 0 zero+", crew="motorcade").run(1)
    assert (at.board()["run"]["back"], at.board("guards")["run"]["back"]) == (3, 0)
    assert at.do("back").run(2).board()["run"]["back"] == 0, "the first time each turn"


def test_a_lie_says_what_it_takes_besides_cards():
    """29: the picture of The Blank Folder at the curtain said 2 burned cards, and one of the crew was gone as well."""
    for key, scene, also in (("folder", dict(crew="helix"), "crew"), ("folder", {}, None), ("curfew", dict(acts=3), "match"), ("curfew", dict(acts=1), None), ("answerbox", dict(crew="helix"), None)):
        at = At(f"{key} 1 lowalarm+", hand=FIVE, **scene).run(1)
        assert [x["also"] for x in at.board()["run"]["lies"] if x.get("name") == C.BOOK[key].name] == [also], (key, scene)


def test_a_card_that_has_nothing_to_do_says_why():
    """29: Archive Sprint with 3 cards in the deck, and The Burning Elevator with only The Front Desk about, said "There is nothing to use it on"."""
    def small(at): at.s.deck[THIEVES] = at.s.deck[THIEVES][:3]
    def alone(at): at.s.hand[THIEVES] = at.s.hand[THIEVES][:1]
    def nobody(at): at.s.deck[THIEVES] = []
    for key, spoils, why in (("sprint", small, "It looks at 5 cards, and your deck has 3"), ("fire", None, "The Front Desk cannot be wrecked"), ("god", alone, "You hold no other card"),
                             ("shepherd", None, "Your discard pile is empty"), ("embassy", nobody, "Nobody of the crew is left in your deck"), ("coldtrail", None, "There is nothing to use it on")):
        at = At(hand=f"{key} bell")
        if spoils:
            spoils(at)
        assert [m.disabled_reason for m in offered(at, key) if m.placement is None and not m.targets] == [why], key


@pytest.mark.parametrize("theirs, wins", [("", True), ("god", False)])
def test_a_card_that_wins_the_match_says_so_while_it_is_held(theirs, wins):
    class Laid(type(GAME)):
        def deal(self, setup):
            dealt = super().deal(setup)
            dealt.game.site = At(theirs="broadcast", hand=theirs, guards=True, their_money=9).s
            return dealt
    match = Match("0" * 16, Setup("scp", PAIRS[0], 0, "regular", 1), Laid())
    assert [match.preview(a.id)["won"] for a in match.legal() if a.kind == "play"] == [wins]


# 29: "+1" stood on The Paperclip Colony in a cell, and carried out it counted 2: she had one already.
def test_a_monster_in_its_cell_says_what_it_will_count():
    for stolen, counts in (("", 1), ("colony", 2), ("colony colony", 3)):
        at = At("colony 0", hand=FIVE, stolen=stolen)
        at.s.seen.add(at.s.cells[1].card)
        board, was = at.board(), at.points
        assert board["cards"][board["cells"][0]["card"]]["gets"][THIEVES] == counts == at.run(1).points - was


# 29: of three doors the first was broken and wrecked, and at the second one only the curtain stood in the row of what is still to come: 5 more to pay behind it.
def test_the_row_of_what_lies_ahead_has_every_door_that_stands():
    at = At("zero 0 lattice+ team+ hallway+", crew="venn", hand=FIVE, money=30).run(1)  # The Silver Lattice is wrecked as it is broken
    assert len(at.board()["run"]["ahead"]) == 2
    at.do(("break", "venn"))
    run = at.board()["run"]
    assert at.id("lattice") not in at.s.cells[1].doors, "it stands there still, and this proves nothing"
    assert run["door"] == f"k{at.id('team')}" and run["ahead"] == [f"k{at.id('hallway')}"]


# 29: "burns 2 cards: The Crowded Safehouse, ." The other was The Twelve-Minute God: it burned before everybody, and was in the hidden hand again.
def test_a_card_that_burns_and_comes_back_is_named_to_the_guards():
    before = Game(At("zero 1", hand="god god").s)
    after = Game(before.site.clone())
    after.site.log = []
    after.site.do(("run", 1))
    told = [b for b in GAME.beats(before, after, None, "guards") if b["what"] == "burn"]
    names = [b["back"][c]["name"] for b in told for c in b["cards"] if c in b.get("back", {})]
    assert names and set(names) == {"The Twelve-Minute God"} and all(c["returns"] for b in told for c in b.get("back", {}).values())


# 29: "Burned: , , " stood over "draws 2 cards": the whole hand had burned, and was drawn again out of the deck that was made of it.
def test_cards_that_burn_and_are_drawn_again_are_named_to_the_guards():
    at = At(hand="god cross sato", money=5)
    at.s.deck[THIEVES], at.s.gone[THIEVES], at.s.log = [], [], []
    before, after = Game(at.s), Game(at.s.clone())
    after.site.log = []
    after.site.do(("play", at.id("god")))
    burn = next(b for b in GAME.beats(before, after, None, "guards") if b["what"] == "burn")
    shown = GAME.board(after, "guards")["cards"]
    assert burn["cards"] and all(shown.get(c, burn.get("back", {}).get(c, {})).get("name") for c in burn["cards"]), "each has a name"
    assert not any(c["returns"] for c in burn.get("back", {}).values())


# 27: two of three new players ended a turn with one card in hand, and lost by The Amnestic Broadcast and by The Helpful Knife as it was locked up. Nothing had
# said that the guards can burn cards in their own turn.
@pytest.mark.parametrize("cell, theirs, money, turn", [
    ("zero 0", "broadcast", 2, [("play", "broadcast")]), ("zero 0", "broadcast", 0, [("gain",), ("play", "broadcast")]), ("knife 0", "", 0, [("heat", 1), ("heat", 1), ("lock", 1)]),
    ("knife 1", "broadcast", 2, [("play", "broadcast"), ("heat", 1), ("lock", 1)])])
def test_the_thieves_are_told_what_the_guards_own_turn_can_burn(cell, theirs, money, turn):
    at = At(f"{cell} desk+", theirs=theirs, their_money=money, hand=FIVE).run(1, "back")
    told = at.board()["night"]
    assert "night" not in at.board("guards")
    at.end()
    at.s.log = []
    burned = sum(e["n"] for e in at.do(*turn).s.log if e["what"] == "burn")
    assert (told["burns"], len(told["by"])) == (burned, len({m[-1] for m in turn if m[0] in ("play", "lock")}))
    assert At("zero 0", theirs="zero").board()["night"] is None


# 24: Archive Sprint takes two of five, and the page said "Choose one", twice. The Press Conference asked with two cards out of nowhere, and the page had no
# strip to hold up for it. What there is to choose from lies open to the one who chooses, and to nobody else.
def test_a_question_says_how_many_cards_it_takes_and_shows_only_cards():
    for key, gone, takes in (("sprint", "", 2), ("shepherd", "bell fire van", 2), ("shepherd", "bell", 1)):
        at, left = At(hand=key, gone=gone).play(key), []
        while at.s.asks:
            theirs, mine = at.board("guards")["question"], at.board()["question"]
            assert (theirs["left"], theirs["cards"]) == (None, []) and len(mine["cards"]) == len({m[1] for m in at.s.moves() if m != ("pick", ("stop", 0))}) > 0
            left.append(mine["left"])
            at.s.do(at.s.moves()[-1])
        assert left == list(range(takes, 0, -1))
    at = At("zero 0", hand="press").play("press", 1)
    asked = at.board("guards")["question"]
    assert (asked["who"], asked["kind"], asked["cards"]) == ("you", "press", [])


# 24: The Midnight Directive gave the guards seven actions, and their dots said "0 left".
def test_the_board_says_how_many_actions_the_next_turn_begins_with():
    more = At(theirs="directive", guards=True).play("directive").end()
    fewer = At("patient 0", hand=FIVE).run(1)
    for at, seat in ((more, "thieves"), (fewer, "thieves")):
        told = at.board(seat)
        assert told["foe"]["actions_next"] != C.ACTIONS[GUARDS] and f"{told['foe']['actions_next']} actions next turn" in GAME.tell(told)
        assert at.end().s.acts == told["foe"]["actions_next"]


# The corridor of a break-in: its doors from the outside in, and the one they stand before.
def test_the_board_shows_the_doors_of_a_break_in_and_where_they_stand():
    run = At("zero 0 desk+ lowalarm+", hand=FIVE).run(1, "take").board()["run"]
    assert len(run["path"]) == 2 and run["door"] == run["path"][1] and run["place"] == "cell/1"


# 23: guards who left a monster lying were told 98 of 100, and robbed. A guest is told what a line is worth to its own side.
def test_a_line_that_ends_the_match_is_worth_all_or_nothing_to_whoever_plays_it():
    wins = At("vending 0", stolen="ocean ocean saint"), "thieves", ("run", 1), 1
    burns = At("zero 0"), "thieves", ("run", 1), 0
    locks = At("saint 3", guards=True, locked="ocean saint"), "guards", ("lock", 1), 1
    for at, seat, move, worth in (wins, burns, locks):
        at.s.seen.update(c.card for c in at.s.cells[1:2])
        assert GAME.try_line(Game(at.s), seat, [HAND.action(at.s, move)], 1) == worth


# --- Moves --------------------------------------------------------------------------------------------------------------------------------


# 22: a fourth door slid back to the hand without a word. 23: "No actions left" stood on a card that also cost more than there was. 24: "Break in past one
# door" went back without a word when it was let go on that door. 22: a monster laid tonight said only that it cannot be locked up, and not that the next turn can.
def test_a_card_that_goes_to_a_place_goes_there_or_says_why_not():
    at = At(theirs="zero zero zero desk", guards=True, acts=9)
    at.do(*[("door", c, 2) for c in at.ids["zero"]])
    told = {m.placement: m.disabled_reason for m in offered(at, "desk") if m.kind == "door"}
    assert told["door/2"] and told["door/1"] is None
    poor = At(theirs="deepwell", guards=True, their_money=0, acts=0)
    assert [m.disabled_reason for m in offered(poor, "deepwell") if m.kind != "lay"] == ["This costs 1, and you have 0"]
    past = At("saint 0", "saint 0 zero", hand="sideways")
    doors = [past.board()["office"]["doors"][0], past.board()["cells"][1]["doors"][0]]
    assert [(m.targets, m.placement) for m in offered(past, "sideways") if not m.disabled_reason] == [((d,), None) for d in doors]
    fresh = At("saint 5", guards=True, old=0)
    told = [(m.placement, m.disabled_reason) for m in HAND.legal(Game(fresh.s), HAND.decision(Game(fresh.s))) if m.kind == "lock"]
    assert [place for place, _why in told] == ["lock/1"] and "turn it was laid" in told[0][1]
    back = At("saint 0", acts=2).run(OFFICE, "back")
    assert [m.placement for m in HAND.legal(Game(back.s), HAND.decision(Game(back.s))) if m.disabled_reason == "No actions left"] == [], "there is one left"
    for crew, why in (("sato", f"It costs {C.BOOK['zero'].strength - C.BOOK['sato'].power}, and you have 0"), ("", "Nobody in your crew breaks a wall")):
        shut = At("saint 0 zero+", crew=crew, money=0).run(1)
        assert [m.disabled_reason for m in HAND.legal(Game(shut.s), HAND.decision(Game(shut.s))) if m.kind == "break"] == [why]
    # wherever one of these is let go, it goes there, or that place has one reason why not
    for key in ("sideways", "blackout", "fire", "oracle", "photograph", "press", "coldtrail", "drill", "relocation", "saint"):
        guards = C.BOOK[key].side == GUARDS
        at = At("zero 1 desk", "", "saint 0 zero+", **{"theirs" if guards else "hand": key}, guards=guards)
        mine = offered(at, key)
        for p, cell in enumerate(at.s.cells):
            doors = {card_id(at.s, x, at.s.seat) for x in cell.doors}
            there = [m for m in mine if m.kind != "door" and (m.placement == f"cell/{p}" or doors & set(m.targets))]
            goes, whys = any(not m.disabled_reason for m in there), {m.disabled_reason for m in there if m.disabled_reason and not m.targets}
            assert len(whys) == 1 - goes, (key, p, [(m.id, m.disabled_reason) for m in there])


# --- Words --------------------------------------------------------------------------------------------------------------------------------


# 22: the guards read "1 of your cards burn" when it was the thieves' card. 24: The Mirror lay in the guards' office, and the thieves read "It has gone back to
# your hand once": of a card of the other side nothing says "you", and whoever is told to do something is named.
def test_every_card_speaks_to_the_side_that_reads_it():
    said = [(c, text) for c in C.BOOK.values() for text in (c.text, c.on.get("spent", "")) if text]
    does = {w for c in C.BOOK.values() for w in re.findall(r"(?:^|\. )([A-Z]\w+)", c.text)} & {
        "Break", "Burn", "Close", "Draw", "Gain", "Look", "Point", "Put", "Show", "Take", "Throw", "Wreck"}
    to_you = lambda text: re.search(rf"\byours?\b|\byou\b|(?:^|[.:,] )(?:{'|'.join(does)})\b", text, re.I)  # noqa: E731
    for card, text in said:
        turned = across(text, card.side)
        named = "the guards" if card.side == GUARDS else "the thieves"
        assert named in turned.lower() and not to_you(turned) if to_you(text) else turned == "", (text, turned)
    at = At("mirror 0", hand=FIVE).run(1)
    at.s.seen.add(at.id("mirror"))
    assert "the guards' hand once" in at.board()["cards"][f"k{at.id('mirror')}"]["across"]
    heard, rng = set(), random.Random(3)
    for pair in PAIRS[::5]:
        s = site(*pair, seed=3)
        while s.over is None:
            heard |= {PORT.action(s, m).label for m in s.moves()}
            s.do(rng.choice(s.moves()))
    assert any("of their cards" in label for label in heard)
    assert [label for label in heard if re.search(r"\byour\b|\bthem\b", label)] == []


# 24: "Not a monster" stood over The Concrete Saint as it burned the last card. The page holds its words against this record of every card, opened in every way.
def test_the_record_the_page_is_tested_with_is_what_the_rules_say():
    assert json.loads(client_source("recorded/scp-shown.json")) == json.loads(scp_shown.lines(scp_shown.written())), "write it down anew: python -m tests.table.scp_shown"


# --- What is hidden -----------------------------------------------------------------------------------------------------------------------


def played(seed: int):
    """The positions of a match, half of its moves at random."""
    s, rng = site(*PAIRS[seed * 5 % 16], seed), random.Random(seed)
    while s.over is None:
        yield s
        s.do(rng.choice(s.moves()) if rng.random() < .5 else quick.pick(s, rng))


def dealt_again(s: Site, side: int, seed: int) -> Site:
    """The same match to ``side``, with everything it cannot see dealt anew."""
    world = s.clone()
    redeal(world, side, random.Random(seed))
    return world


# 23: the lies a curtain may hide named the cards that were missing. 24: The Burning Elevator called an unseen door by its number. What a side is told, and
# what it is offered, is the same whatever lies there, and a card laid is not named to the thieves.
def test_nothing_that_is_said_or_offered_hangs_on_what_lies_hidden():
    asked = 0
    for seed in range(12):
        for n, s in enumerate(played(seed)):
            side = s.to_move()[0]
            world = dealt_again(s, side, n)
            here, there = Game(s), Game(world)
            assert s.moves() == [move_of(HAND.action(s, m).id) for m in s.moves()]
            assert HAND.legal(here, HAND.decision(here)) == HAND.legal(there, HAND.decision(there))
            for m in s.moves():
                if m[0] == "lay":
                    assert s.cards[m[1]].name not in PORT.action(s, m).label
            if side == THIEVES and n % 3 == 0:
                assert reading(s) == reading(world) and GAME.odds(here, "thieves") == GAME.odds(there, "thieves")
                assert GAME.unseen(here, "thieves", "guards") == GAME.unseen(there, "thieves", "guards")
                assert GAME.board(here, "thieves") == GAME.board(there, "thieves")
                asked += 1
    assert asked > 100


def differs(shown, is_, path="") -> list[str]:
    """Where a preview says something else than what is, leaving out what it calls unsure."""
    if shown == {"unsure": True}:
        return []
    if isinstance(shown, dict) and isinstance(is_, dict):
        return [d for key in shown for d in (differs(shown[key], is_[key], f"{path}.{key}") if key in is_ else [f"{path}.{key} is gone"])]
    if isinstance(shown, list) and any(isinstance(c, dict) for c in shown):  # cards: those that surely lie there, and up to so many more
        least = sum(not (isinstance(c, dict) and c.get("maybe")) for c in shown)
        return [f"{path}: {c} is not in {is_}" for c in shown if not isinstance(c, dict) and c not in is_] + ([] if least <= len(is_) <= len(shown) else [f"{path}: {shown} is {is_}"])
    return [] if shown == is_ else [f"{path}: {shown} is {is_}"]


# 28: with The Broken Curfew over a closed curtain the page said "2 points", and before a break-in which card would burn: three deals of what is hidden had
# agreed by chance, and a guess stood there as a fact.
def test_what_a_preview_calls_sure_is_so():
    wrong, met = [], 0
    for seed in range(12):
        match, rng = Match("0" * 16, Setup("scp", PAIRS[seed * 5 % 16], 1, "regular", seed)), random.Random(seed)
        match.bots = {}
        while match.ended is None:
            if match.now.mover == "guards":
                s = match.now.game.site
                match.act(PORT.action(s, quick.pick(s, rng)).id, "guards")
                continue
            moves = [a for a in match.legal("thieves") if not a.disabled_reason]
            for a in moves:
                if a.chance and rng.random() < .3:
                    shown = match.preview(a.id, "thieves")["board"]
                    world = match.now.game.copied()
                    assert HAND.apply(world, a).ok
                    wrong += [(seed, a.label, d) for d in differs(shown["you"], GAME.board(world, "thieves")["you"])]
                    met += 1
            match.act(rng.choice(moves).id, "thieves")
    assert met > 200 and wrong == [], (met, len(wrong))


# 23: The Burning Elevator named the hidden door it wrecked, and Undo gave card, money and action back, so every "?" could be read for nothing. A move that
# leaves its side with another board in another deal of what it cannot see has shown it something, and is not taken back.
def test_what_showed_something_hidden_cannot_be_taken_back():
    cards = [[c for c in C.BOOK.values() if c.side == side and c.kind != C.BOSS and c is not FRONT] for side in (GUARDS, THIEVES)]
    tried: dict[tuple, int] = {}
    for seed in range(40):
        rng = random.Random(seed)
        s = C.deal((SITES[seed % 4].boss, cards[0]), (CREWS[seed // 4 % 4].boss, cards[1]), seed, FRONT)
        for _ in range(120):
            turn = s.to_move()
            if turn is None:
                break
            s.money = [20, 20]
            game, side = Game(s), turn[0]
            moves = [a for a in HAND.legal(game, HAND.decision(game)) if not a.disabled_reason]
            for a in moves:
                what = a.kind, s.cards[int(a.source[1:])].key if a.source and a.kind in ("play", "use") else turn[1], any("/" in t for t in a.targets)
                if tried.get(what, 0) >= (5 if a.kind in ("play", "use") else 60):  # a door broken with an unseen one behind it is rare
                    continue
                tried[what] = tried.get(what, 0) + 1
                after = [game.copied(), *(Game(dealt_again(s, side, deal)) for deal in (1, 2, 3))]
                assert all(HAND.apply(world, a).ok for world in after)
                boards = [GAME.board(world, SEATS[side]) for world in after]
                assert all(b == boards[0] for b in boards) or GAME.shows(game, after[0], SEATS[side], a), a.label
            assert HAND.apply(game, rng.choice(moves)).ok
            s = game.site
    assert {key for kind, key, _ in tried if kind in ("play", "use")} >= {c.key for side in cards for c in side if c.kind in (C.ORDER, C.JOB, C.POST, C.CREW, C.GEAR)}


# 24: The Black Vault opens again at the end of a turn, and lay there as an unseen door though they had seen it close. Shuffled in again it is any card.
def test_a_vault_that_opens_again_is_still_the_door_the_thieves_saw_close():
    at = At("zero 0 vault").run(1)
    assert not at.known("vault")
    at.do("close", "back").end()
    vault = at.id("vault")
    assert vault not in at.s.shut and at.known("vault")
    at.s.wreck(vault)
    at.s.deck[GUARDS].append(at.s.gone[GUARDS].pop())
    assert not at.known("vault")


# 25: a card the thieves had once seen lay open to them in the guards' hand when it was drawn again out of a deck that had been shuffled anew.
def test_a_card_that_is_shuffled_in_again_is_forgotten():
    def played(at): at.play("directive")
    def dropped(at): at.s._do_drop(at.id("directive"))
    def lost_from_the_table(at): at.play("auditor").s.lose_from_table(at.id("auditor"))
    for away, key in ((played, "directive"), (dropped, "directive"), (lost_from_the_table, "auditor")):
        at = At(guards=True, theirs="coverstory directive auditor").play("coverstory")
        assert at.known(key)
        away(at)
        assert at.where(key) == "gone"
        at.s.deck[GUARDS] = []
        at.s.draw(GUARDS, 9)
        assert at.where(key) == "hand" and not at.known(key), key


# 29: the guards see a lie lean on cardboard and a monster breathe. What the thieves are sent as one or the other is laid is the same to the letter, and their page has nothing
# else to go by: neither what it shows, nor what it plays, nor how long it waits. (The computer thinks as long after the one as after the other, too: measured at 54 positions.)
def test_a_monster_and_a_lie_are_laid_alike_for_the_thieves():
    compared = 0
    for seed in range(1, 40):
        m, rng = Match("a" * 16, Setup("scp", ("blackfiles", "graves"), 0, "quick", seed, guest=1)), random.Random(seed)
        for _ in range(70):
            site, ways = m.game.site, [a for a in m.legal(m.mover) if not a.disabled_reason] if m.mover else []
            if not ways:
                break
            lays: dict[tuple[bool, str], str] = {}
            for a in ways if site.to_move() == (GUARDS, "main") else ():
                if a.kind == "lay" and a.source and (c := int(a.source[1:])) not in site.seen:
                    lays[site.cards[c].kind == MONSTER, a.id.split(":")[2]] = a.id
            for at in {at for monster, at in lays if monster and (False, at) in lays}:
                sent = [Match.replay("a" * 16, m.setup, [*m.log, lays[monster, at]]).seen[m.guest] for monster in (True, False)]
                assert json.dumps([asdict(s) for s in sent[0]], sort_keys=True) == json.dumps([asdict(s) for s in sent[1]], sort_keys=True), (seed, at)
                compared += 1
            pick = quick.pick(site, rng)
            m.act(next((a.id for a in ways if move_of(a.id) == pick), ways[0].id), m.mover)
        if compared > 12:
            return
    raise AssertionError(compared)


# 29: a card seen in the office lay there with its back up after the guards had laid another one, and a new player took it for the one that was gone. It may be either, and the
# office says so to the thieves for as long as it is so.
def test_what_was_seen_in_the_office_and_lost_sight_of_is_not_forgotten():
    at = At(theirs="saint zero mold", guards=True)
    at.s.seen.add(at.id("saint"))
    named = lambda: [m["name"] for m in at.board()["office"]["maybe"]]
    assert named() == [], "it lies there open"
    at.do(("lay", "mold", 1))
    assert named() == ["The Concrete Saint"] and "maybe" not in at.board("guards")["office"]
    assert f"k{at.id('saint')}" not in json.dumps(at.board()), "and not where it is"
    at.s.seen.add(at.id("saint"))
    assert named() == [], "seen again"


# 29: The Borrowed Lock lay beside the leader and the office door had a red cross, though the way past it was offered as soon as they stood there. A lock is good for one door.
@pytest.mark.parametrize("crew, doors, past", [("", "wall+", [False]), ("borrowedlock", "wall+", [True]), ("borrowedlock", "wall+ wall+", [True, False]), ("borrowedlock venn", "wall+", [False])])
def test_a_door_somebody_gets_past_is_not_said_to_be_shut_to_them(crew, doors, past):
    wall = next(c.key for c in C.BOOK.values() if c.door == C.WALL and c is not FRONT and not c.on)
    at = At(f"zero 0 {doors.replace('wall', wall)}", crew=crew)
    cards = at.board()["cards"]
    assert [cards[d].get("past", False) for d in at.board()["cells"][0]["doors"]] == past
    if not at.s.breakers(at.id(wall)):
        assert at.run(1).can("way", "borrowedlock") == past[0] if crew else not any(m[0] == "way" for m in at.run(1).s.moves())
    assert not any("past" in card for card in at.board("guards")["cards"].values())


# 29: a post held over a full cell, to be laid there, would have been played upstairs for its price. While another cell is free it says why it does not go there.
def test_a_post_does_not_go_to_a_full_cell():
    said = lambda *cells: [m.placement for m in offered(At(*cells, theirs="anchor", guards=True), "anchor") if m.disabled_reason]
    assert said("zero 0") == ["cell/1"] and said(*["zero 0"] * 4) == []


# 24: at the end the doors, the curtains and the other hand turn over, as in the other games.
def test_when_the_match_is_over_nothing_is_hidden_any_more():
    at = At("zero 1 desk", "saint 0", theirs="mold", hand="sato")
    at.s.finish(GUARDS, "burned out")
    for seat in SEATS:
        end = GAME.at_end(Game(at.s), seat)
        assert not any(card.get("hidden") for card in end["cards"].values()) and len(end["foe"]["hand"]) == 1
        assert [bool(c["card"]) for c in end["cells"]] == [True, True, *[False] * (len(end["cells"]) - 2)]
