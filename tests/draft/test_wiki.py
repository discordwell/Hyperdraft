"""What the draft's manual says (`src/wiki/draft.py`), played: a stranger learns the game from it. Each section names its test here."""
from __future__ import annotations

import json

import pytest

from src.ai.draft.run import LEAST, Drafting, Refused, Run
from src.cards.cube import BENCH, CUBE
from src.cards.cube.decks import listed
from src.engine import draft_core as D
from src.engine.draft_run import PACKS, SEATS, SIZE, TAKE
from src.wiki import draft as wiki
from tests.draft.scene import Scene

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
    assert len(set(dealt)) == SEATS * PACKS * SIZE, "no card twice"
    opened, ways = list(run.pod.pack), []
    for number in range(PACKS * SIZE // TAKE):
        here = [set(p) for p in run.pod.front]
        assert bool(run.gone()) == (number % (SIZE // TAKE) >= SEATS), "a pack that comes back shows what the others took"
        if number == SEATS:
            assert set(run.gone()) == set(opened) - set(run.pod.pack) - set(run.run.picks[0])
        run.pick(run.pod.pack[:TAKE])
        if number % (SIZE // TAKE) == 0:
            ways.append(next(k for k, p in enumerate(here) if set(run.pod.pack) < p))
    assert ways == [SEATS - 1, 1, SEATS - 1] and len(run.pool) == PACKS * SIZE, "from one neighbour, from the other, from the first again"


def test_the_deck_as_the_wiki_tells_it(drafted):
    run = again(drafted)
    deck = run.run.deck
    assert run.size() == LEAST and run.next_match()
    run.build(deck["spells"][:-1], deck["lands"])
    with pytest.raises(Refused):
        run.next_match()
    run.build(run.pool, {"W": 40, "G": 40})
    assert run.next_match(), "as many as one likes"


def test_the_three_matches_as_the_wiki_tells_it(drafted):
    run, met = again(drafted), []
    for number, won in enumerate((True, None, False)):
        mine, foe = list(run.pool), run.next_foe()
        record = {row["seat"]: row["won"] for row in run.table()}
        assert all(abs(record[foe] - record[0]) <= abs(record[k] - record[0]) for k in (1, 2, 3) if k not in met), "who stands nearest is next"
        run.began(f"m{number}"), run.ended(won)
        met.append(foe)
        if won:
            card = run.beaten()[0]
            run.take(card)
            assert run.pool == mine + [card] and card in run.run.pools[foe], "a copy"
        elif number < 2:
            assert run.run.matches[-1]["took"] in run.run.deck["spells"] and run.pool == mine
        run = again(run.run.kept())     # left, and come back to
    assert sorted(met) == [1, 2, 3] and run.phase == "over" and run.run.matches[-1]["took"] is None
    g = D.new_game((listed("WU"), listed("BR")), 3, ("Thragtusk", None))
    prize = g.prize[0]
    D.apply(g, ("mulligan",))
    assert prize in g.hand[0] and all(prize in known for known in g.known), "the eighth card stays, and both know it"
    s = Scene(hand=["Vorstclaw"] * 8, lands=0)
    s.g.prize = (s.g.hand[0][-1],)
    assert D.keeps(s.g, 0) == 8 and s.end().g.active == 1 and len(s.g.hand[0]) == 8, "and nothing is thrown away for it"


def test_the_start_as_the_wiki_tells_it():
    g = D.new_game((listed("WU"), listed("BR")), 3)
    assert g.life == [D.START_LIFE] * 2 and [len(h) for h in g.hand] == [D.HAND_SIZE] * 2
    D.apply(g, ("mulligan",)), D.apply(g, ("keep",))
    under = g.ask.options[0]
    D.apply(g, ("pick", under)), D.apply(g, ("keep",))
    assert g.lib[0][-1] == under and (g.ask.kind, len(g.hand[0])) == ("main", D.HAND_SIZE - 1), "nothing drawn on the first turn"


def test_a_turn_as_the_wiki_tells_it():
    s = Scene(hand=["Plains", "Island", "Soul Warden"], lands=2, mine=[BEAR]).attack(BEAR)
    assert s.obj(BEAR).tapped and s.life[1] == D.START_LIFE - 7
    s.cast("Soul Warden").do(("land", s.id("Plains", ("hand",))))
    assert not [m for m in D.moves(s.g) if m[0] == "land"], "one land a turn"
    s.end().end()
    assert not s.obj(BEAR).tapped and len(s.g.hand[0]) == 2
    assert not Scene(hand=[BOLT], colours="W").ways(BOLT), "red is paid with red"


def test_casting_as_the_wiki_tells_it():
    s = Scene(hand=[BOLT, "Soul Warden"], mine=["Mogg Fanatic"], colours="RW")
    s.g.wary = 1        # asked every time
    while s.g.active == 0 or s.g.ask.seat == 1:
        D.apply(s.g, ("attack", ()) if s.g.ask.kind == "attack" else D.PASS)
    assert {s.g.obj[m[1]].card.name for m in D.moves(s.g) if m[0] == "cast"} == {BOLT}, "on their turn an instant, and no creature"
    s = Scene(hand=["Claustrophobia"], theirs=["Mogg Fanatic"]).cast("Claustrophobia", "Mogg Fanatic")
    s.do(("act", s.id("Mogg Fanatic"), 0, ("p1",)))
    assert s.life[0] == D.START_LIFE - 1 and s.zone("Claustrophobia") == "grave", "the answer happens first, and a spell without its target not at all"
    s = Scene(hand=["Soul Warden"], their_hand=["Exclude"], their_lands=3).cast("Soul Warden")
    assert s.do(next(m for m in D.moves(s.g) if m[0] == "cast")).zone("Soul Warden") == "grave", "countered, it never came"


def test_the_fight_as_the_wiki_tells_it():
    s = Scene(mine=[BEAR, "Steel Leaf Champion"], theirs=["Thragtusk", "Soul Warden"]).attack(BEAR, "Steel Leaf Champion")
    s.block(("Thragtusk", BEAR), ("Soul Warden", BEAR))
    assert s.life[1] == D.START_LIFE - 5, "nobody blocked the other one"
    while s.g.ask.kind == "choice":
        s.pick("Thragtusk")
    assert s.zone("Thragtusk") == s.zone("Soul Warden") == "grave" and s.obj(BEAR).dmg == 6 and s.obj(BEAR).tapped
    assert s.end().obj(BEAR).dmg == 0
    s = Scene(hand=["Soul Warden"]).cast("Soul Warden")
    assert s.id("Soul Warden") not in D.can_attack(s.g, 0), "not in the turn it came"
    for attacker, hurt in ((BEAR, 0), ("Charging Monstrosaur", 5)):
        s = Scene(hand=[BOLT], mine=[attacker], theirs=["Soul Warden"], colours="R").attack(attacker).block(("Soul Warden", attacker))
        s.cast(BOLT, "Soul Warden")
        s.pass_() if s.g.ask.kind == "respond" else None
        assert s.life[1] == D.START_LIFE - hurt, "the blocker is gone: it stays blocked, unless it has trample"


# One creature was asked to block menace, and then no block could be declared (a match on a phone, 2026-12-25).
def test_the_words_as_the_wiki_tells_them():
    zev = "Kari Zev, Skyship Raider"
    s = Scene(mine=[zev], theirs=[BEAR, "Soul Warden"]).attack(zev)
    foe, a, b = s.id(zev), s.id(BEAR), s.id("Soul Warden")
    assert D.check_blocks(s.g, ((a, foe),)) and not D.check_blocks(s.g, ((a, foe), (b, foe)))
    alone = Scene(mine=[zev], theirs=[BEAR]).attack(zev)
    assert {x for _, x in D.block_pairs(alone.g)} == {alone.id("Ragavan")}, "the monkey beside it may still be blocked"
    for mine, theirs, mine_lives, theirs_lives in (
            ("Attended Knight", "Elvish Visionary", True, False), ("Typhoid Rats", BEAR, False, False), (BEAR, "Selfless Spirit", True, False)):
        s = Scene(mine=[mine], theirs=[theirs]).attack(mine).block((theirs, mine))
        assert (s.count(mine) == 1, s.count(theirs, 1) == 1) == (mine_lives, theirs_lives), mine
    assert D.check_blocks((s := Scene(mine=["Healer's Hawk"], theirs=[BEAR]).attack("Healer's Hawk")).g, ((s.id(BEAR), s.id("Healer's Hawk")),)), "it flies"


def test_where_cards_go_as_the_wiki_tells_it():
    s = Scene(hand=["Raise the Alarm", "Village Rites"], colours="WB").cast("Raise the Alarm").cast("Village Rites")
    s.pick("Soldier") if s.ask.kind == "choice" else None
    assert s.count("Soldier") == 1 and "Soldier" not in s.names("grave"), "a token that leaves is gone"
    s = Scene(hand=["Ephemerate"], mine=["Thraben Inspector+2"]).cast("Ephemerate", "Thraben Inspector")
    assert s.obj("Thraben Inspector").plus == 0 and s.count("Clue") == 1 and s.id("Thraben Inspector") not in D.can_attack(s.g, 0), "a new one"
    zev = "Kari Zev, Skyship Raider"
    s = Scene(hand=[zev], mine=[zev], colours="R").cast(zev)
    assert s.g.obj[s.id(zev, ("bf",))].since == s.g.turn and s.count(zev) == 1, "of two legends the older one goes"
    s = Scene(hand=["Armadillo Cloak", "Swords to Plowshares"], mine=["Soul Warden", "Skullclamp"], colours="GW")
    s.cast("Armadillo Cloak", "Soul Warden").use("Skullclamp", "Soul Warden").cast("Swords to Plowshares", "Soul Warden")
    assert (s.zone("Soul Warden"), s.zone("Skullclamp"), s.zone("Armadillo Cloak")) == ("exile", "bf", "grave")


def test_winning_as_the_wiki_tells_it():
    s = Scene(hand=[BOLT], colours="R", their_life=3).cast(BOLT, "them")
    s._unblocked()
    assert s.g.over == 0
    s = Scene()
    s.g.lib[1].clear()
    while s.g.over is None:
        s.pass_()
    assert s.g.over == 0, "they had to draw and could not"
    s = Scene()
    s.g.life[:] = [0, 0]
    assert D.state_based(s.g) and s.g.over == -1, "nobody wins"


def test_the_signs_as_the_wiki_tells_it():
    assert Scene(mine=["Attended Knight+1"]).size("Attended Knight") == (3, 3), "its counters are in its numbers"


# Only the owner takes a card away for good: balancing the packs had taken eighteen, and the site refused the build (2026-12-22). They
# lie on the bench now.
def test_every_card_is_there_with_its_picture_and_every_section_has_its_test():
    page = wiki.build()
    assert len({*CUBE, *BENCH}) >= 258 and {c.key.name for c in page.cards if not c.apart} == set(CUBE) and all(c.art for c in page.cards)
    assert {e.proof for e in [*page.manual, *page.glossary]} <= {f"tests/draft/test_wiki.py::{name}" for name in globals()}
