"""The rules as the wiki tells them (`src/wiki/scp.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from src.engine import scp_core as C
from src.engine.scp_core import CREW, GUARDS, MONSTER, OFFICE, ORDER, SHOT, THIEVES, WALL, ALARM
from src.cards.scp.site import CREWS, SITES
from src.wiki import scp as wiki
from src.wiki.checks import proof_faults
from tests.ai.scp.test_rules import hold, is_door, laid, pass_turn, site
from tests.client import client_source

ROOT = Path(__file__).resolve().parents[2]


def test_how_a_match_is_won():
    s = site()
    assert s.seat == GUARDS and s.money == [C.START_MONEY] * 2 and len(s.hand[THIEVES]) == C.START_HAND
    assert len(s.hand[GUARDS]) == C.START_HAND + 1, "the guards go first, and a turn begins with a card"
    s.acts = 20
    c = hold(s, GUARDS, lambda card: card.kind == MONSTER)
    s.score[GUARDS] = C.TARGET[GUARDS] - s.cards[c].worth
    s.do(("lay", c, 1))
    s.cells[1].heat, s.cells[1].laid = s.need(c, 1), 0
    robbed = s.clone()
    s.do(("lock", 1))
    assert s.over == (GUARDS, "locked up")
    robbed.score[THIEVES] = C.TARGET[THIEVES] - s.cards[c].worth
    robbed.take_away(c, 1)
    assert robbed.over == (THIEVES, "stolen")

    late = site()
    late.turn = C.MAX_TURNS
    late.start_turn(GUARDS)
    assert late.over == (THIEVES, "time")

    poor = site()
    poor.burn(len(poor.hand[THIEVES]))
    assert poor.over is None, "an empty hand alone loses nothing"
    poor.burn(1)
    assert poor.over == (GUARDS, "burned out")

    empty = site()
    empty.gone[GUARDS], empty.deck[GUARDS] = empty.deck[GUARDS], []
    was = len(empty.gone[GUARDS])
    empty.draw(GUARDS)
    assert empty.over is None and len(empty.deck[GUARDS]) == was - 1 and not empty.gone[GUARDS]


def test_what_lies_in_a_cell():
    s = site()
    assert len(s.cells) == C.CELLS + 1
    s.acts = 20
    lie, monster = hold(s, GUARDS, lambda card: card.kind == ORDER), hold(s, GUARDS, lambda card: card.kind == MONSTER)
    for c, place in ((lie, 1), (monster, 2)):
        s.do(("lay", c, place))
        s.do(("heat", place))
        assert s.hidden_from(THIEVES, c) and not s.hidden_from(GUARDS, c)
    assert s.cells[1].heat == s.cells[2].heat == 1
    for _ in range(C.DOORS_EACH):
        s.do(("door", hold(s, GUARDS, lambda card: card.kind == C.DOOR), 1))
    spare = hold(s, GUARDS, lambda card: card.kind == C.DOOR)
    assert ("door", spare, 1) not in s.moves(), "there is room for so many doors"


def test_the_guards_turn():
    s = site()
    assert s.acts == C.ACTIONS[GUARDS]
    money, cards = s.money[GUARDS], len(s.hand[GUARDS])
    s.do(("gain",))
    s.do(("draw",))
    assert s.money[GUARDS] == money + C.GAIN and len(s.hand[GUARDS]) == cards + 1 and s.acts == C.ACTIONS[GUARDS] - 2
    c = hold(s, GUARDS, lambda card: card.kind == MONSTER)
    s.do(("lay", c, 1))
    s.do(("heat", 1))
    assert s.cells[1].heat == 1 and s.acts == 0

    s = site()
    s.acts = 20
    c, door = hold(s, GUARDS, lambda card: card.kind == MONSTER), hold(s, GUARDS, is_door("wall"))
    money = s.money[GUARDS]
    s.do(("door", door, 1))
    assert s.money[GUARDS] == money and door not in s.shut and s.hidden_from(THIEVES, door)
    s.do(("lay", c, 1))
    for _ in range(C.MOST_HEAT):
        s.do(("heat", 1))
    assert ("heat", 1) not in s.moves(), "as hot as a card can get"
    assert ("lock", 1) not in s.moves(), "not in the turn it was laid"
    pass_turn(s), pass_turn(s)
    acts = s.acts
    s.do(("lock", 1))
    assert s.score[GUARDS] == s.cards[c].worth and s.cells[1].card == -1 and s.acts == acts - 1


def test_the_thieves_turn():
    s = site()
    laid(s, hold(s, GUARDS, lambda card: card.kind == MONSTER), 1, 0)
    assert s.seat == THIEVES and s.acts == C.ACTIONS[THIEVES]
    crew = hold(s, THIEVES, lambda card: card.kind == CREW)
    s.money[THIEVES] = 20
    s.do(("play", crew))
    assert crew in s.table[THIEVES], "crew stay"
    assert ("run", 1) in s.moves() and ("run", 2) not in s.moves(), "an empty cell cannot be broken into"
    s.do(("run", OFFICE))
    s.do(("back",))
    assert ("run", OFFICE) not in s.moves(), "the office once a turn"
    s.acts, s.cells[1].doors = 5, [s.cells[OFFICE].doors[0]]  # a wall, already closed, before the cell
    s.do(("run", 1))
    s.do(("back",))
    assert ("run", 1) in s.moves(), "the same cell again"


@pytest.mark.parametrize("kind", [WALL, SHOT, ALARM])
def test_what_a_closed_door_does(kind):
    s = next(s for s in (site(g.key) for g in SITES) if any(c.door == kind and not c.on for c in s.cards if c.key != "front"))
    s.money[GUARDS] = 20
    door = hold(s, GUARDS, lambda card: card.door == kind and not card.on)
    laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 2, 0, door)
    s.do(("run", 2))
    s.do(("close",))
    if kind == WALL:
        assert not [m for m in s.moves() if m[0] == "take"], "nobody walks through a wall"
        return
    cards, heat = len(s.hand[THIEVES]), s.cells[2].heat
    n = s.bite(door, 2)
    s.do(("take",))
    if kind == SHOT:
        assert len(s.hand[THIEVES]) == cards - n
    else:
        assert s.cells[2].heat == heat + n


def test_a_break_in():
    s = site("secondchance", "graves")  # nobody here changes what a door does
    s.money = [20, 20]
    door = hold(s, GUARDS, is_door("wall"))
    lie = hold(s, GUARDS, lambda card: card.kind == ORDER)
    laid(s, lie, 3, 0, door)
    crew = hold(s, THIEVES, lambda card: "wall" in card.breaks)
    s.do(("play", crew))

    poor = s.clone()
    poor.money[GUARDS] = 0
    poor.do(("run", 3))
    assert poor.cells[3].card == -1, "guards who cannot pay: the thieves walk through, and the curtain opens at once"

    s.do(("run", 3))
    assert s.to_move() == (GUARDS, "close") and set(s.moves()) == {("close",), ("leave",)}
    money, price = s.money[GUARDS], s.price(door, 3)
    s.do(("close",))
    assert s.money[GUARDS] == money - price and door in s.shut
    assert ("back",) in s.moves()
    money, lacks = s.money[THIEVES], max(0, s.strength(door, 3) - s.cards[crew].power)
    s.do(("break", crew))
    assert s.money[THIEVES] == money - lacks
    assert set(s.moves()) == {("open",), ("back",)}, "after a closed door they may still turn back"
    acts = s.acts
    s.do(("back",))
    assert s.acts == acts and s.cells[3].card == lie
    assert door in s.shut and door in s.cells[3].doors, "a broken door is closed again the next time"


def test_behind_the_curtain():
    s = site()
    laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 2, 2)
    s.do(("gain",))
    cards = len(s.hand[THIEVES])
    s.do(("run", 2))
    assert len(s.hand[THIEVES]) == cards - C.LIE_BURNS - 2 and s.cells[2].card == -1

    front = s.cards[s.cells[OFFICE].doors[0]]
    assert front.door == WALL and s.cells[OFFICE].doors[0] in s.shut and front.name == wiki.FRONT.name
    for kind in (MONSTER, ORDER):
        s = site()
        c = hold(s, GUARDS, lambda card: card.kind == kind and "found" not in card.on)
        pass_turn(s)
        s.hand[GUARDS], s.cells[OFFICE].doors = [c], []
        s.do(("run", OFFICE))
        assert (c in s.won[THIEVES]) == (kind == MONSTER) and (c in s.hand[GUARDS]) == (kind != MONSTER)


def test_the_end_of_a_turn():
    s = site()
    s.draw(GUARDS, 4)
    money = s.money[GUARDS]
    s.do(("end",))
    while s.to_move() == (GUARDS, "drop"):
        s.do(s.moves()[0])
    assert s.seat == THIEVES and len(s.hand[GUARDS]) == C.HAND_LIMIT and s.money[GUARDS] == money
    pass_turn(s)
    assert s.acts == C.ACTIONS[GUARDS], "what was left over is gone"


def test_every_entry_names_a_test():
    assert proof_faults(wiki.build()) == []


def test_every_card_of_every_deck_stands_in_it_with_its_picture():
    payload = wiki.build()
    names = {c.key.name for c in payload.cards}
    assert {c.name for d in SITES + CREWS for c in (d.boss, *d.cards)} <= names
    assert [c.key.name for c in payload.cards if not c.art] == []
    assert len(payload.decks) == len(SITES + CREWS)


def test_the_board_and_the_wiki_mean_the_same_words():
    """A word the board explains means the same in the wiki, and a card's page is where the board says it is."""
    said = client_source("games/scp/words.ts")
    terms = re.findall(r"""^  '?([a-z ]+)'?: (['"])(.+)\2,$""", said.split("TERMS")[1].split("};")[0], re.M)
    there = {g.term.lower(): g.sentence for g in wiki.build().glossary}
    both = [(word, text) for word, _quote, text in terms if word in there and word != "office"]
    assert len(both) >= 6 and [w for w, text in both if there[w] != text] == []
    assert "card-src-cards-scp-${card.side}-" in said and {c.key.module for c in wiki.build().cards} == {
        "src.cards.scp.guards", "src.cards.scp.thieves"}


def test_every_card_says_what_it_is_for_in_signs_with_the_numbers_of_its_text():
    """The table draws no sentence on a card, only signs and numbers (`uses.json`): none is missing, and no number is another
    than the one its words have."""
    uses = json.loads(client_source("games/scp/uses.json"))
    cards = {c.name: c for d in SITES + CREWS for c in (d.boss, *d.cards)}
    spent = {text: c for c in C.BOOK.values() if (text := c.on.get("spent"))}
    known = {c.name: c.text for c in C.BOOK.values()} | {text: text for text in spent}
    assert set(cards) <= set(uses) and set(uses) == set(known)
    wrong = [(name, n) for name, signs in uses.items() for n in re.findall(r"\d+", signs)
             if n not in re.findall(r"\d+", known[name]) and not (n == "1" and re.search(r"\b(a|one|first)\b", known[name], re.I))]
    assert wrong == []
    assert [name for name, signs in uses.items() if not signs and known[name] and name not in {"The Defector in Blue"} | set(spent)] == []


def test_the_paintings_that_are_fetched_ahead_are_those_of_the_decks():
    """Both decks' paintings are fetched while the curtain hangs (`decks.json`): one that is missing comes up as an empty sheet."""
    ahead = json.loads(client_source("games/scp/decks.json"))
    assert ahead == {d.key: list(dict.fromkeys(c.art for c in (d.boss, *d.cards))) for d in SITES + CREWS}


def test_the_signs_as_the_wiki_tells_them():
    """Every sign the table can draw (`marks.tsx`) has its place in the chapter "The signs", with its number out of the rules: a new one
    fails here until it is told."""
    page = wiki.build()
    told = " ".join(next(s for s in page.manual if s.id == "signs").paragraphs)
    drawn, manual = client_source("games/scp/marks.tsx"), client_source("games/scp/manual.tsx").split("SIGNS")[1]
    names = set(re.findall(r"^  ([a-z]+): <", drawn.split("SIGNS = {")[1].split("} as const")[0], re.M))
    shown = dict(re.findall(r"^  ([a-z]+): (.+),$", manual, re.M))
    used = {a or b for a, b in re.findall(r"on\('([a-z]+)'|is=\"([a-z]+)\"", " ".join(shown.values()))}
    assert len(names) > 25 and names == used
    assert set(re.findall(r"\{([a-z]+)", told)) == set(shown)
    assert not {n.capitalize() for n in shown} & {g.term + end for g in page.glossary for end in ("", "s")}, "it would be marked as a word"
    assert f"{{brick:{C.BOOK['front'].strength}}}" in told and f"{{ash:{C.LIE_BURNS + 1}}}" in told
