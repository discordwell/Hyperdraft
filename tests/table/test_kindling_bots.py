"""What Kindling's opponent must not do. Above each test: what a player saw it do, and when (December 2026)."""
from __future__ import annotations

import itertools
import random

import pytest

from src.ai.kindling.bot import HARD, REGULAR, Bot
from src.ai.kindling.port import new_game
from src.ai.kindling.quick import pick
from src.ai.kindling.win import winning
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from tests.table.kindling_scene import moves, scene


def plays(st: C.State, effort, seed: int) -> tuple[C.State, list[C.Move]]:
    """The rest of its turn, as it plays it. Whatever it asks of the other side is answered by the first that comes."""
    bot, at, line = Bot("p1", effort, random.Random(seed)), st.copy(), []
    while at.winner is None and at.turn == st.turn:
        mine = C.to_move(at)[0] == 0
        line += [bot.move(at)] if mine else []
        C.do(at, line[-1] if mine else C.moves(at)[0])
    return at, line


def a_front_to_fell() -> C.State:
    """It played Hold Fast whenever it held it, and so never looked at the blow that would have won (22nd)."""
    st = scene("nightreader", "carrion", hand=["holdfast", "mending", "harvest"], bench=["petal"], foe_bench=["munch"], lights=["leaf", "sun", "sun", "sun"], foe_lights=["moon"] * 4)
    st.sides[0].front.hurt, st.sides[1].front.hurt, st.sides[1].candles = 6, 9, 3
    return st


def one_move() -> C.State:
    """The attack fells the one in front, and its bolt one of the bench: Regular missed it (22nd)."""
    st = scene("skyfork", "gryphon", hand=["temper", "sizzle", "deepbreath", "stormglass", "pack"], bench=["bookdrop", "sizzle"], foe_bench=["quillkit", "furnace"], lights=["ember", "ember"])
    st.sides[1].bench[0].hurt, st.sides[1].candles = 3, 2
    return st


def a_turn_of_five() -> C.State:
    """Out of a match of the 22nd: two Firecrackers in the hand, and Jack of Knives a feeding and a growing away. Hard missed it."""
    st = scene("rattle", "carrion", hand=["wake", "rattle", "pack", "cackle", "firecracker", "bargain", "firecracker"], bench=["cackle"], foe_bench=["eightlet", "eightlet", "mossling"],
               foe_lights=["leaf", "moon", "moon", "moon"], turn=6)
    me, foe = st.sides
    me.ghosts = [(f"g{n}", BOOK.cards[c], BOOK.cards[c]) for n, c in enumerate(("cackle", "chainhound"))]
    foe.front.hurt, foe.front.gifts, foe.candles, me.candles = 4, ("glow",), 3, 2
    return st


@pytest.mark.parametrize("position, effort", [(a_front_to_fell, REGULAR), (a_front_to_fell, HARD), (one_move, REGULAR), (a_turn_of_five, HARD)])
def test_the_opponent_plays_the_win_it_holds(position, effort):
    assert all(plays(position(), effort, seed)[0].winner == 0 for seed in range(6))


def test_it_wins_by_the_blow_and_does_not_wait_for_the_empty_deck():
    """Both win, and it ended its turn with the winning blow standing there (a critic saw Hard do so in Nine Fires, 24th). And who thinks ahead
    for it sends the one whose coming wins."""
    st = scene("sizzle", "acornguard", hand=["deepbreath", "firecracker"])
    st.sides[1].candles, st.sides[1].front.hurt, st.sides[1].deck = 1, 2, []
    for move in winning(st, 2000):
        C.do(st, move)
    assert st.winner == 0 and st.cause != "the deck was empty"
    st = scene("downy", "gryphon", bench=["downy", "twinblade", "halberds"])
    st.phase, st.sides[0].front, st.sides[1].front.hurt, st.sides[1].candles = "promote", None, 2, 1  # its own fell in the attack
    C.do(st, pick(st, random.Random(1)))
    assert st.winner == 0


def test_a_win_counts_as_sure_only_by_what_can_be_seen():
    """It planned with cards that lay in the deck (22nd). Promise: a sure win holds against every answer."""
    st = scene("sizzle", "acornguard", hand=["deepbreath"])
    st.sides[1].candles, st.sides[1].front.hurt = 1, 2
    st.sides[0].deck = [(f"d{n}", BOOK.cards["firecracker"]) for n in range(6)]
    assert winning(st, 2000) is None
    st.sides[0].hand.append(("h1", BOOK.cards["firecracker"]))
    assert winning(st, 2000)[-1].kind == "attack"
    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["bookdrop", "acornguard"])
    st.sides[0].front.rage, st.sides[1].candles = 1, 2
    st.sides[1].front.hurt, st.sides[1].bench[0].hurt = 2, 1
    assert winning(st, 2000) is None, "they send the healthy one"
    st.sides[1].bench[1].hurt = 3
    assert winning(st, 2000) == (C.Move("play", "h0", ("x1",)),), "whoever they send falls to the attack"


def test_both_fronts_fall_in_their_turn():
    """Hard stopped here, seven times in 4800 matches: it looked for its own win in what was their move (23rd)."""
    st = scene("furnace", "sizzle", bench=["sizzle"], foe_bench=["furnace"])  # theirs has an attack more than ours
    st.sides[1].bench[0].lights = ("ember",) * 4
    st.active, st.phase, st.sides[0].front, st.sides[1].front = 1, "promote", None, None
    assert C.to_move(st) == (0, "promote") and winning(st, 2000) is None
    assert Bot("p0", HARD, random.Random(1)).move(st) in C.moves(st)


def test_hard_gives_nothing_away():
    """It ended its turn with eight cards in the hand and nobody fed (24th), and changed its front and changed it back (22nd)."""
    st = scene("threesister", "clockwright", hand=["dew", "twiglet", "harvest", "relight", "blossomstone", "holdfast", "mending", "blossomstone"],
               bench=["quillkit", "acornguard"], lights=("leaf", "sun", "sun", "leaf"), foe_lights=("ember", "rain", "rain", "sun"))
    st.sides[1].front.hurt = 3
    assert all(any(m.kind == "feed" for m in plays(st, HARD, seed)[1]) for seed in (0, 1))
    st = scene("flitter", "acornguard", bench=["capelet"])
    there, attack = moves(st, "power")[0], moves(st, "attack")[0]
    after = st.copy()
    C.do(after, there)
    assert Bot("p1", HARD, random.Random(1)).tidied(st, (there, moves(after, "step")[0], attack)) == (attack,)


def test_with_next_to_no_time_hard_is_no_worse_than_regular():
    """On a full machine Hard's clock was over as soon as it was looked at, and it played the first thing that came (24th).
    And neither ends its turn with a blow standing there that costs nothing: Regular did, 5 times of 20 (a new player, 28th)."""
    r = random.Random(17)
    st, until = new_game((r.choice(list(DECKS)), r.choice(list(DECKS))), 17).st, r.randrange(4, 9)
    while st.turn < until or C.to_move(st)[1] != "main":
        C.do(st, pick(st, r))
    fares = dict.fromkeys((REGULAR, HARD), 0.0)
    for effort, seed in itertools.product(fares, (3, 4, 5, 6)):
        bot = Bot("p1", effort, random.Random(seed))
        bot.clock = itertools.count(step=99).__next__
        line = (bot.move(st), *bot._line)
        fares[effort] += sum(bot._fares(st, C.to_move(st)[0], line, deal) for deal in range(60)) / 240  # what comes of it, in many deals
        assert line[-1].kind != "end" or not moves(st, "attack")
    assert fares[HARD] > fares[REGULAR] - 0.03
