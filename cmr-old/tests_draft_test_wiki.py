"""The draft as its wiki tells it (`src/wiki/draft.py`), played. Every section of the manual names its test here."""
from __future__ import annotations

import json
import re

import pytest

from src.ai.draft.run import LEAST, NAMES, Drafting, Refused, Run
from src.cards.cube import CUBE
from src.cards.cube.decks import listed
from src.engine import draft_core as D
from src.engine.draft_run import PACKS, SEATS, SIZE, TAKE
from src.wiki import draft as wiki
from src.wiki.checks import proof_faults
from src.table.games._draft_board import HIDDEN, MARKS
from tests.client import client_source
from tests.draft.scene import Scene
from tests.magic_signs import drawn, marked_as_words, told, words

BOLT, BEAR = "Lightning Bolt", "Vorstclaw"      # three damage; a 7/7 with no words


@pytest.fixture(scope="module")
def drafted() -> dict:
    """A run whose packs are empty, as it is kept."""
    run = Drafting(Run("a" * 16, 11))
    while run.pod:
        run.pick(run.pod.pack[:TAKE])
    return run.run.kept()


def again(kept: dict) -> Drafting:
    return Drafting(Run(**json.loads(json.dumps(kept))))


def test_the_packs_as_the_wiki_tells_it():
    run = Drafting(Run("a" * 16, 11))
    dealt = [n for pack in run.pod.packs for n in pack]
    assert len(CUBE) == len(set(CUBE)) and len(dealt) == len(set(dealt)) == SEATS * PACKS * SIZE
    opened, ways, back = list(run.pod.pack), [], []
    for number in range(PACKS * SIZE // TAKE):
        if number % (SIZE // TAKE) == 0:
            here = [list(p) for p in run.pod.front]
        if number == SEATS:
            assert set(run.pod.pack) < set(opened) and len(run.pod.pack) == SIZE - SEATS * TAKE
            assert set(run.gone()) == set(opened) - set(run.pod.pack) - set(run.run.picks[0])
        back.append(bool(run.gone()))
        colours = [row["colours"] for row in run.around()]
        assert all(len(c) == 2 for c in colours) if number >= SIZE // TAKE else not any(colours)
        run.pick(run.pod.pack[:TAKE])
        if number % (SIZE // TAKE) == 0:
            ways.append(next(k for k, p in enumerate(here) if set(run.pod.pack) < set(p)))
    assert ways == [SEATS - 1, 1, SEATS - 1], "from one neighbour, from the other, from the first again"
    assert len(run.pool) == PACKS * SIZE
    assert back == ([False] * SEATS + [True] * (SIZE // TAKE - SEATS)) * PACKS and wiki.constants()["BACK"] == wiki._WORDS[SIZE // TAKE - SEATS]


def test_the_deck_as_the_wiki_tells_it(drafted):
    run = again(drafted)
    assert run.size() == LEAST and run.next_match()
    deck = run.run.deck
    run.build(deck["spells"][:-1], deck["lands"])
    with pytest.raises(Refused):
        run.next_match()
    run.build(run.pool, {"W": 40, "G": 40})
    assert run.size() > LEAST and run.next_match()
    run.build(**deck)
    run.began("m"), run.ended(False)
    run.build(run.pool[:23], {"R": 17})


def test_the_three_matches_as_the_wiki_tells_it(drafted):
    run, met = again(drafted), []
    for number, won in enumerate((True, None, False)):
        mine, foe = list(run.pool), run.next_foe()
        record = {row["seat"]: row["won"] for row in run.table()}
        assert all(abs(record[foe] - record[0]) <= abs(record[k] - record[0]) for k in (1, 2, 3) if k not in met)
        run.began(f"m{number}"), run.ended(won)
        met.append(foe)
        if won:
            theirs = list(run.run.pools[foe])
            card = run.beaten()[0]
            run.take(card)
            assert run.pool == mine + [card] and run.run.pools[foe] == theirs
        elif number < 2:
            took = run.run.matches[-1]["took"]
            assert took in run.run.deck["spells"] and run.pool == mine and run.run.pools[foe][-1] == took
        run = again(run.run.kept())     # left, and come back to
    assert sorted(met) == [1, 2, 3] and run.phase == "over" and run.run.matches[-1]["took"] is None
    assert [m["won"] for m in run.run.matches] == [True, False, False] and len(NAMES) == 3
    run = again(drafted)
    run.began("m"), run.ended(True), run.take(None)
    assert run.phase == "build" and len(run.pool) == PACKS * SIZE


def test_a_card_won_as_the_wiki_tells_it():
    g = D.new_game((listed("WU"), listed("BR")), 3, ("Thragtusk", None))
    prize = g.prize[0]
    assert [len(h) for h in g.hand] == [D.HAND_SIZE + 1, D.HAND_SIZE] and g.obj[prize].card.name == "Thragtusk"
    assert all(prize in known for known in g.known)
    D.apply(g, ("mulligan",))
    assert prize in g.hand[0]


def test_the_start_as_the_wiki_tells_it():
    g = D.new_game((listed("WU"), listed("BR")), 3)
    assert g.life == [D.START_LIFE] * 2 and [len(h) for h in g.hand] == [D.HAND_SIZE] * 2
    for _ in range(2):
        D.apply(g, ("mulligan",))
    D.apply(g, ("keep",))
    under = g.ask.options[:2]
    for one in under:
        D.apply(g, ("pick", one))
    assert tuple(g.lib[0][-2:]) == tuple(under)
    D.apply(g, ("keep",))
    assert (g.active, g.ask.kind, len(g.hand[0])) == (0, "main", D.HAND_SIZE - 2), "nothing drawn on the first turn"


def test_a_turn_as_the_wiki_tells_it():
    s = Scene(hand=["Plains", "Island", "Soul Warden"], lands=2, mine=[BEAR]).attack(BEAR)
    assert s.obj(BEAR).tapped and s.life[1] == D.START_LIFE - 7
    s.cast("Soul Warden")
    s.do(("land", s.id("Plains", ("hand",))))
    assert not [m for m in D.moves(s.g) if m[0] == "land"]
    held = len(s.g.hand[0])
    s.end().end()
    assert not s.obj(BEAR).tapped and len(s.g.hand[0]) == held + 1
    assert not Scene(hand=[BOLT], colours="W").ways(BOLT), "red is paid with red"
    s = Scene(hand=["Island"] * (D.HAND_SIZE + 2))
    while s.g.ask.kind != "choice":
        s.pass_()
    s.pick("Island", "Island")
    assert len(s.g.hand[0]) == D.HAND_SIZE


def test_casting_as_the_wiki_tells_it():
    s = Scene(hand=[BOLT, "Soul Warden"], mine=["Mogg Fanatic"], colours="RW")
    s.g.wary = 1        # asked every time
    while s.g.active == 0 or s.g.ask.seat == 1:
        D.apply(s.g, ("attack", ()) if s.g.ask.kind == "attack" else D.PASS)
    offered = {s.g.obj[m[1]].card.name for m in D.moves(s.g) if m[0] == "cast"}
    assert offered == {BOLT}, "on their turn an instant, and no creature"
    # An answer happens first, and a spell whose target is gone does nothing.
    s = Scene(hand=["Claustrophobia"], theirs=["Mogg Fanatic"]).cast("Claustrophobia", "Mogg Fanatic")
    s.do(("act", s.id("Mogg Fanatic"), 0, ("p1",)))
    assert s.life[0] == D.START_LIFE - 1 and s.zone("Claustrophobia") == "grave" and s.zone("Mogg Fanatic") == "grave"
    # A spell that is countered never happens.
    s = Scene(hand=["Soul Warden"], their_hand=["Exclude"], their_lands=3).cast("Soul Warden")
    s.do(next(m for m in D.moves(s.g) if m[0] == "cast"))
    assert s.zone("Soul Warden") == "grave"
    # Laying a land is nothing to answer.
    s = Scene(hand=["Plains"], their_hand=["Exclude"], their_lands=3)
    s.do(("land", s.id("Plains", ("hand",))))
    assert not s.g.stack and s.g.ask.seat == 0


def test_the_fight_as_the_wiki_tells_it():
    s = Scene(mine=[BEAR, "Steel Leaf Champion"], theirs=["Thragtusk", "Soul Warden"]).attack(BEAR, "Steel Leaf Champion")
    s.block(("Thragtusk", BEAR), ("Soul Warden", BEAR))
    assert s.life == (D.START_LIFE, D.START_LIFE - 5), "nobody blocked the other one"
    while s.g.ask.kind == "choice":
        s.pick("Thragtusk")
    assert s.zone("Thragtusk") == s.zone("Soul Warden") == "grave" and s.zone(BEAR) == "bf"
    assert s.obj(BEAR).tapped and s.obj(BEAR).dmg == 6
    s.end()
    assert s.obj(BEAR).dmg == 0 and not [m for m in D.block_pairs(s.g)]
    assert D.check_blocks(s.g, (("x", "y"), ("x", "z"))) == "A creature blocks one attacker"
    s = Scene(hand=["Soul Warden"]).cast("Soul Warden")
    assert s.id("Soul Warden") not in D.can_attack(s.g, 0)
    # The blocker is killed before the damage: the attacker stays blocked, unless it has trample.
    for attacker, hurt in ((BEAR, 0), ("Charging Monstrosaur", 5)):
        s = Scene(hand=[BOLT], mine=[attacker], theirs=["Soul Warden"], colours="R").attack(attacker).block(("Soul Warden", attacker))
        s.cast(BOLT, "Soul Warden")
        s.pass_() if s.g.ask.kind == "respond" else None
        assert s.life[1] == D.START_LIFE - hurt, attacker


def test_what_people_ask_of_a_fight_is_so_in_the_draft_too():
    """The answers of `src/wiki/magic_asks.py` that `tests/table/test_mtg_rules.py` plays with the other decks."""
    s = Scene(hand=["Forest", BEAR], mine=["Soul Warden"], colours="G", lands=6).attack("Soul Warden")
    s.do(("land", s.id("Forest", ("hand",)))).cast(BEAR)
    assert s.zone(BEAR) == "bf" and s.obj("Soul Warden").tapped, "the second main phase, and what attacked lies tapped"
    s = Scene(hand=[BOLT, BOLT], theirs=["Vorstclaw+-1"], colours="R").cast(BOLT, BEAR)
    assert s.zone(BEAR) == "bf"
    assert s.cast(BOLT, BEAR).zone(BEAR) == "grave", "three and three are six"
    menace = "Kari Zev, Skyship Raider"
    s = Scene(mine=[menace], theirs=[BEAR, "Soul Warden"]).attack(menace)
    foe, a, b = s.id(menace), s.id(BEAR), s.id("Soul Warden")
    assert D.check_blocks(s.g, ((a, foe),)) and not D.check_blocks(s.g, ((a, foe), (b, foe)))
    alone = Scene(mine=[menace], theirs=[BEAR]).attack(menace)
    assert {x for _, x in D.block_pairs(alone.g)} == {alone.id("Ragavan")}, "one creature is not asked to block it, and may still block the monkey beside it"


def test_where_cards_go_as_the_wiki_tells_it():
    s = Scene(hand=["Raise the Alarm", "Village Rites"], colours="WB").cast("Raise the Alarm").cast("Village Rites")
    s.pick("Soldier") if s.ask.kind == "choice" else None
    assert s.count("Soldier") == 1 and "Soldier" not in s.names("grave"), "a token that leaves is gone"
    s = Scene(hand=["Ephemerate"], mine=["Thraben Inspector+2"]).cast("Ephemerate", "Thraben Inspector")
    assert s.obj("Thraben Inspector").plus == 0 and s.count("Clue") == 1 and s.id("Thraben Inspector") not in D.can_attack(s.g, 0)
    s = Scene(hand=["Kari Zev, Skyship Raider"], mine=["Kari Zev, Skyship Raider"], colours="R").cast("Kari Zev, Skyship Raider")
    old, new = s.id("Kari Zev, Skyship Raider", ("grave",)), s.id("Kari Zev, Skyship Raider", ("bf",))
    assert s.g.obj[new].since == s.g.turn and old != new
    s = Scene(hand=["Armadillo Cloak", "Swords to Plowshares"], mine=["Soul Warden", "Skullclamp"], colours="GW")
    s.cast("Armadillo Cloak", "Soul Warden").use("Skullclamp", "Soul Warden").cast("Swords to Plowshares", "Soul Warden")
    assert (s.zone("Soul Warden"), s.zone("Skullclamp"), s.zone("Armadillo Cloak")) == ("exile", "bf", "grave")


def test_winning_as_the_wiki_tells_it():
    s = Scene(hand=[BOLT], colours="R", their_life=3).cast(BOLT, "them")
    s._unblocked()
    assert s.g.over == 0
    s = Scene(hand=["Lone Missionary"]).cast("Lone Missionary")
    assert s.life[0] > D.START_LIFE
    s = Scene()
    s.g.lib[1].clear()
    s.pass_(1)
    while s.g.over is None:
        s.pass_()
    assert (s.g.over, s.g.cause) == (0, "empty library")
    s = Scene(hand=[BOLT], colours="R")
    s.g.life[:] = [0, 0]
    assert D.state_based(s.g) and s.g.over == -1


def test_the_signs_as_the_wiki_tells_it():
    """Every sign the match can draw stands in the chapter, and no other; and what it says of the numbers is so."""
    book = wiki.build()
    has = {HIDDEN.get(word, word) for c in D.CARDS.values() for word in c.kw} | MARKS | {"regenerate", "goes back"}
    printed = "\n".join(c.text.lower() for c in D.CARDS.values())
    here = {word for word in words() if word in has or re.search(rf"\b{word}\b", printed)}
    assert {"shadow", "double strike"} <= here and "ward" not in here
    assert told(book) == drawn("draft", here)
    assert not marked_as_words(book)
    assert Scene(mine=["Attended Knight"]).size("Attended Knight") == (2, 2)
    assert Scene(mine=["Attended Knight+1"]).size("Attended Knight") == (3, 3), "its counters are in its numbers"


def test_the_words_as_the_wiki_tells_them():
    """Each word on a card is played with that card (`tests/draft/cube_*.py`); here they say what the table says on hover."""
    page = wiki.build()
    terms = json.loads(client_source("magic/terms.json"))
    said = {g.term: g.sentence for g in page.glossary}
    own = {term for term, _, _ in wiki.THINGS} | {"+1/+1 counter"}
    assert {t: s for t, s in said.items() if t not in own} == {t: terms[t] for t in terms if t in said}
    assert all(t in terms for t in said if t not in own) and len(said) > len(own)


def test_the_wiki_shows_every_card_and_every_proof_is_there():
    page = wiki.build()
    assert proof_faults(page) == []
    assert {c.key.name for c in page.cards if not c.apart} == set(CUBE) and all(c.art for c in page.cards)
