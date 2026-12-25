"""What has been shown is known: a card the thieves saw in the guards' hand lies there still, or where the guards have put a card since. And what
comes of it on Hard, with three more choices it got wrong in matches of a critic (14, 2026-12-24)."""
from __future__ import annotations

import random

import pytest

from src.ai.scp import quick
from src.ai.scp.port import redeal
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, THIEVES, Site
from tests.ai.scp.test_win import standing, turn_of_hard

GOES_BY_IT = {**quick.THIEF, "shown": 1.0}


def shown_four() -> Site:
    """The thieves were in the office and have seen four of the five cards the guards hold, no monster among them."""
    s = standing("nightshift", "wreckers", 5, (0, 0), (11, 3), ("drill broadcast lattice broadcast intake", "redstring helix helix sato"), ("", "sato"),
                 ("coverstory labyrinth labyrinth", "sprint safehouse bell fire press"), {1: ("", 0, -1, "lattice lattice")}, runs=2)
    s.seen.update(s.hand[GUARDS][:4])
    return s


def take(s: Site, key: str) -> int:
    """The first card ``key`` in the guards' deck, out of it."""
    c = next(c for c in s.deck[GUARDS] if s.cards[c].key == key)
    s.deck[GUARDS].remove(c)
    return c


def believed(s: Site, place: int) -> float:
    return quick.belief(s, place, GOES_BY_IT, quick.pool(s))


def test_a_card_they_were_shown_lies_in_the_hand_or_where_one_was_put_since():
    s = shown_four()
    four = set(s.hand[GUARDS][:4])
    s.do(("lay", s.hand[GUARDS][0], 2))
    s.do(("lay", s.hand[GUARDS][-1], 3))
    for seed in range(60):
        w = s.clone()
        redeal(w, THIEVES, random.Random(seed), thief=GOES_BY_IT)
        assert four <= {*w.hand[GUARDS], w.cells[2].card, w.cells[3].card} and w.unplaced() == four


def test_which_of_them_was_put_there_nobody_tells_the_thieves():
    """Whatever the guards lay, it is believed alike, and less than a card out of a hand they know nothing of."""
    beliefs, s = set(), shown_four()
    s.seen.clear()
    s.do(("lay", s.hand[GUARDS][0], 2))
    unknown = believed(s, 2)
    for c in range(5):
        s = shown_four()
        s.do(("lay", s.hand[GUARDS][c], 2))
        assert s.cells[2].card not in s.seen
        beliefs.add(round(believed(s, 2), 9))
    assert len(beliefs) == 1 and beliefs.pop() < .7 * unknown


def test_the_worlds_that_are_dealt_are_the_ones_they_believe_in():
    s, monsters = shown_four(), 0
    s.do(("lay", s.hand[GUARDS][0], 2))
    for seed in range(600):
        w = s.clone()
        redeal(w, THIEVES, random.Random(seed), thief=GOES_BY_IT)
        monsters += w.cards[w.cells[2].card].kind == MONSTER
    assert abs(monsters / 600 - believed(s, 2)) < .06


def test_what_they_see_again_or_what_goes_open_is_no_riddle_any_more():
    s = shown_four()
    first, *rest = s.hand[GUARDS]
    s.do(("lay", first, 2))
    s.do(("play", rest[0]))
    assert s.unplaced() == {first, *rest[1:3]}
    s.seen.update(s.hand[GUARDS])
    assert s.unplaced() == {first} and believed(s, 2) == 0


@pytest.mark.parametrize("seed", range(6))
def test_the_guards_lay_no_lie_the_thieves_have_just_been_shown(seed):
    """Hard laid The Breach Drill and then The Silver Lattice, a turn after the thieves had seen both in its hand. After the first they know as much of the rest."""
    s = shown_four()
    drill, *rest = s.hand[GUARDS][:4]
    s.do(("lay", drill, 2))
    assert not {*rest} & {cell.card for cell in turn_of_hard(s, seed).cells}


@pytest.mark.parametrize("seed", range(6))
def test_the_thieves_do_not_walk_into_a_lie_they_know_in_the_hope_of_a_closed_door(seed):
    """The Answer Box in cell 2 would burn six cards. Hard broke in there, sure the guards would close its door and let it turn back; they left it open."""
    s = standing("blackfiles", "serpent", 12, (0, 0), (3, 1), ("theatre archivist lowalarm rotation relocation saint", "briefcase sato sprint cross lucid defector sprint"),
                 ("archivist", "noname helix motorcade"), ("portrait", "press sideways"), {1: ("", 0, 9, "hallway* vault desk*"), 2: ("answerbox", 3, 11, "lowalarm")})
    s.acts, s.once = 2, {s.table[THIEVES][0]}  # Ilya has looked at it
    for key, side in (("rain", GUARDS), ("mirror", GUARDS), ("static", THIEVES)):
        s.score_up(side, take(s, key))
    assert turn_of_hard(s, seed).cells[2].card >= 0


def test_the_guards_play_the_ward_before_the_monster_it_warms():
    """Three monsters stolen: behind The Aftercare Ward one that needs 3 comes in hot, and is locked up next turn. That wins about half the matches
    from here; Hard drew a card, which wins three of ten."""
    def warm(seed: int) -> bool:
        s = standing("secondchance", "wreckers", 7, (0, 0), (10, 2), ("deepwell heaven labyrinth ward", "helix"), ("", "cross motorcade sato"),
                     ("hallway", "oracle sato fire sprint cross sprint embassy"), {1: ("", 0, 5, "team* guillotine*")}, runs=3)
        s.acts = 2
        s.hand[GUARDS].append(take(s, "patient"))
        for key, side in (("patient", THIEVES), ("clockwork", THIEVES), ("patient", THIEVES), ("vending", GUARDS)):
            s.score_up(side, take(s, key))
        s = turn_of_hard(s, seed)
        return any(cell.heat == 3 and s.cards[cell.card].kind == MONSTER for cell in s.cells if cell.card >= 0)

    assert sum(map(warm, range(6))) >= 5


def test_the_thieves_break_in_while_they_can_pay_for_it():
    """Cell 1 holds a warm card behind two doors, and the guards need little more to lock it up. With the money for both doors Hard took more money, dug a
    tunnel and ended its turn; the Ocean was locked up. After one gain, breaking in wins 85 of 100 from here, and waiting 64."""
    def comes(seed: int) -> bool:
        s = standing("corridor", "graves", 12, (0, 0), (10, 5), ("choir lastdoor anchor rain", "bell bell van"), ("", "redstring van cross sato"),
                     ("lattice", "press blackout noname sprint sprint press sideways"), {1: ("ocean", 2, 11, "vault team*")})
        s.seen.discard(s.cells[1].card)
        for key, side in (("ocean", GUARDS), ("saint", THIEVES), ("rain", THIEVES)):
            s.score_up(side, take(s, key))
        return turn_of_hard(s, seed).cells[1].card < 0

    assert sum(map(comes, range(6))) >= 5
