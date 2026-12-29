"""Whoever waits is told as soon as there is something to tell, nothing is done twice, and no press loses a match by a slip.
Each test names its bug (December 2026)."""
from __future__ import annotations

import asyncio
import random
import threading
from dataclasses import replace

import pytest

from src.ai.depths.port import PORT as DEPTHS
from src.ai.finance.port import PORT as FINANCE
from src.ai.yugioh.port import SEATS, DuelGame
from src.engine.cat_house import ROUNDS
from src.engine.hearthstone_core import CARDS as NF_CARDS
from src.server import guests
from src.server.routes import table
from src.table import store
from src.table.game import Dealt, Setup, table_game
from src.table.games.cats import GAME as CATS
from src.table.games.scp import GAME as SCP
from src.table.games.yugioh import GAME as YUGIOH
from src.table.match import Match
from tests.table import depths_sea, finance_floor, nine_fires
from tests.table.cats_house import CALM
from tests.table.cats_house import Table as House
from tests.table.matches import begin, enabled, theirs
from tests.table.mtg_table import do
from tests.table.mtg_table import table as laid
from tests.table.scp_site import At
from tests.yugioh_scene import Scene


@pytest.fixture
def seated(monkeypatch, tmp_path):
    """Sits a match down at the server, which keeps it in a folder of its own."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(table, "_seated", {})

    def sit(match: Match) -> table.Seated:
        table._seated[match.id] = table.Seated(match)
        return table._seated[match.id]
    return sit


def at_their_turn() -> Match:
    match = begin("hearthstone", 3)
    while match.turn_of != "foe":
        match.act(enabled(match)[-1].id)
    return match


# 22: the steps were all told before the wait began, so no step ended it: it ran out, 25 seconds, at the end of an opponent's turn. And again when the
# save failed.
@pytest.mark.parametrize("failure", [None, TypeError("this cannot be written")])
async def test_who_waits_while_the_opponents_last_move_is_saved_gets_the_move_at_once(failure, seated, monkeypatch):
    match, on_disk = at_their_turn(), threading.Event()

    def save(*_):
        now = match.now
        if now.mover == match.you:
            on_disk.wait(20)
        if failure:
            raise failure
        return now
    monkeypatch.setattr(store, "save", save)
    seat = seated(match)
    seat.drive()
    while match.turn_of == "foe":
        await asyncio.sleep(0.005)
    waiting = asyncio.create_task(table.look(match.id, since=len(match.steps) - 1, wait=25))
    await asyncio.sleep(0.02)
    assert not waiting.done()
    on_disk.set()
    page = await asyncio.wait_for(waiting, 10)
    assert page["turn"] == "you" and page["moves"]


# 22: the bot's task ended in the log and the page waited for ever.
@pytest.mark.parametrize("breaks", [1, 99])
async def test_a_bots_turn_that_breaks_goes_on_or_the_person_is_told(breaks, seated, monkeypatch):
    match, left = at_their_turn(), [breaks]
    step = match.foe_step

    def foe_step():
        if left[0]:
            left[0] -= 1
            raise RuntimeError("no thought came")
        return step()
    monkeypatch.setattr(match, "foe_step", foe_step)
    seated(match).drive()
    async with asyncio.timeout(20):
        while (page := await table.look(match.id, since=len(match.steps) - 1, wait=5))["turn"] == "foe":
            pass
    assert page["over"]["broke"] if breaks > 1 else page["turn"] == "you" and page["moves"]


# 22: a page that heard no answer asks again: the second undo took one more move back.
async def test_a_move_or_an_undo_asked_twice_at_one_step_is_done_once(seated):
    match = begin("hearthstone", 3)
    seated(match)
    theirs(match)
    first = match.board()
    for _ in range(2):
        at, toss = len(match.steps) - 1, next(a.id for a in enabled(match) if a.kind == "toss")
        pages = [await table.move(match.id, table.Move(move=toss, at=at)) for _ in range(2)]
        assert pages[0]["steps"] and pages[1]["steps"] == pages[0]["steps"] and pages[1]["refused"] is None
    for left in (1, 0):
        at = len(match.steps) - 1
        pages = [await table.undo(match.id, table.At(at=at)) for _ in range(2)]
        assert len(pages[0]["steps"]) == len(pages[1]["steps"]) == 1 and (match.board() == first) == (left == 0)


# Magic, 24: one press on "Pay 3 life" at 3 life was the end of a match, and nothing takes the end back.
async def test_a_move_that_loses_the_match_is_not_made_until_it_is_sent_again(seated):
    match = laid({"life": 3, "board": ["Swamp"] * 2, "hand": ["Bitter Triumph", "Shock"]}, {"board": ["Bear Cub"]})
    match.id = "4" * 16
    do(match, "Cast Bitter Triumph")
    spares, dies = [a.id for a in match.legal()]
    assert not match.loses([spares])
    seated(match)
    at = len(match.steps) - 1
    told = await table.move(match.id, table.Move(move=dies, at=at, line=[dies]))
    assert told["loses"] and not told["steps"] and match.ended is None
    made = await table.move(match.id, table.Move(move=dies, at=at))
    assert not made["loses"] and made["over"]["won"] is False


# 24: and nobody is warned for nothing: the last trick of a match that is lost whatever one plays is no slip (Cats), and a wrong guess at a face-down
# card loses only where every deal of what is hidden says so (Yu-Gi-Oh!: in a sixth of all it was not true).
def test_a_press_is_said_to_lose_the_match_only_where_it_surely_does_and_another_would_not():
    for seed in range(99):
        match, rng, lost = begin("cats", seed), random.Random(seed), False
        while not match.ended:
            theirs(match)
            if moves := [a.id for a in enabled(match)]:
                assert not all(match.loses([a]) for a in moves)
                lost = lost or len(moves) > 1 and all(match.ahead([a])["lost"] for a in moves)
                match.act(rng.choice(moves))
        if lost:
            break
    assert lost, "no match was lost before its last trick"

    class Laid(type(YUGIOH)):
        def deal(self, setup):
            deck = ["Mirror Force", "Trade-In"] * 6
            scene = Scene(mine=["Luster Dragon"], their_backs=deck[:1], their_deck=deck[1:], life=(1500, 8000))
            scene.d.back[1][0].seen = (("attack", 1000),)  # it let an attack pass: now one may guess at it
            return Dealt(DuelGame(scene.d), SEATS, {SEATS[1]: self.bot(SEATS[1], "goat", "regular", 1)})
    for seed in range(3):
        match = Match("guess", Setup("yugioh", ("warrior", "goat"), 0, "regular", seed), Laid())
        guesses = [a.id for a in match.legal() if a.kind == "guess"]
        assert [match.loses([a]) for a in guesses] == [False, True, False], "nothing they can hold there answers a summon"


# 29: "nothing told me that the card I was holding would win" (SCP). What is foretold to win the match wins it, and where the deal of what is hidden decides, nothing is said.
def test_a_move_that_wins_the_match_is_foretold_and_is_true():
    foretold = 0
    for seed in range(40):
        match, rng = begin("cats", seed), random.Random(seed)
        while not match.ended:
            theirs(match)
            if not (moves := [a.id for a in enabled(match)]):
                continue
            shown = {a: match.preview(a) for a in moves}
            wins = [a for a in moves if shown[a]["won"]]
            move = rng.choice(wins or moves)
            match.act(move)
            if wins:
                assert match.ended and match.ended.winner == match.you
                foretold += 1
            elif match.ended and shown[move]["sure"]:
                assert match.ended.winner != match.you, "it won, and nothing had said so"
        if foretold > 2:
            return
    raise AssertionError("no match was won by a move of one's own")


# 29: "You win" stands beside a card that wins. Said over a trap it is a false promise; and if it were left out only where one does lie there, its absence would give the
# trap away. So with something hidden about it is never said, blocker or not, and it is said where nothing is.
def _nine_fires(*trap):
    game, me, foe = nine_fires.table()
    nine_fires.stand(game, me, next(k for k, d in NF_CARDS.items() if d.kind == "minion" and d.atk > 3))
    side = game.core.sides[foe]
    side.life, side.deck = 1, [game.core.make(k) for k in ("snare", "jaws") * 4]
    nine_fires.lay(game, foe, *trap, down=True)
    return nine_fires.seated(game), "attack:"


def _yugioh(*theirs):
    down, hand = ([c for c in theirs if (c in ("Kuriboh", "Luster Dragon")) == held] for held in (False, True))
    scene = Scene(mine=["Luster Dragon"], their_backs=down, their_hand=hand, their_deck=["Mirror Force", "Trade-In", "Kuriboh"], life=(8000, 900))

    class Laid(type(YUGIOH)):
        def deal(self, setup):
            return Dealt(DuelGame(scene.d), SEATS, {SEATS[1]: self.bot(SEATS[1], "goat", "regular", 1)})
    return Match("won", Setup("yugioh", ("warrior", "goat"), 0, "regular", 1), Laid()), "attack:"


def _standing(match, game, port):
    d = port.decision(game)
    match.now = replace(match.now, game=game, mover=d.seat, moves=port.legal(game, d))
    return match


def _finance(*order):
    match = Match("0" * 16, Setup("finance", ("Bull Run", "Bear Raid"), 0, "regular", 1))
    return _standing(match, finance_floor.table(["Fox"], capital=(30, 1), hidden=order), FINANCE), '["send"'


def _depths(*shape):
    match = depths_sea.match_of("wolfpack", "deep")
    boats = [(0, "Coastal Raider", 0, 4, "seen"), (1, "f1", 0, 1, "seen"), *((1, name, 0, 1, "dark shape") for name in shape)]
    match.now.game.sea = depths_sea.laid(("wolfpack", "deep"), 7, 0, ((10, 10), (10, 10)), ((), ()), ((), ()), *boats)
    return _standing(match, match.now.game, DEPTHS), "fire:"


def _magic(*hand):
    return laid({"hand": ["Lightning Bolt"], "board": ["Mountain"]}, {"hand": hand, "board": ["Island", "Island"] if hand else [], "life": 2}), "cast:"


def _scp(*cell):
    """A monster in the cell is worth the match; what lies there is seen only in the first of the three."""
    at = At(f"{(cell or ('vending',))[0]} 0", stolen="ocean ocean saint", hand="bell")
    if not cell:
        at.s.seen.add(at.id("vending"))

    class Laid(type(SCP)):
        def deal(self, setup):
            dealt = super().deal(setup)
            dealt.game.site = at.s
            return dealt
    return Match("0" * 16, Setup("scp", SCP.first_match()[::-1], 1, "regular", 1), Laid()), "run:"


@pytest.mark.parametrize("scene, blocks, harmless", [
    (_nine_fires, "snare", "jaws"), (_yugioh, "Mirror Force", "Trade-In"), (_yugioh, "Kuriboh", "Luster Dragon"), (_finance, "Riptide", "Tripwire"),
    (_depths, "Bathyscaphe", "Sea Scout"), (_magic, "It'll Quench Ya!", "Island"), (_scp, "folder", "vending")])
def test_that_a_move_wins_is_said_only_where_nothing_hidden_could_stop_it_and_tells_nothing_of_what_lies_there(scene, blocks, harmless):
    def said(*hidden):
        match, start = scene(*hidden)
        me, lines = match.now.mover, []
        for first in (a.id for a in match.now.moves if a.id.startswith(start) and not a.disabled_reason):
            then = [a.id for a in match.moves_after([first], me) if a.kind == "fight"]
            lines.append(match.ahead([first, *then[:1]], me)["won"])
        assert lines, "the scene is not the one"
        return any(lines)
    assert [said(), said(blocks), said(harmless)] == [True, False, False]


# Cats, 29: at 2 points to 18 the last cat came back to the hand with a warning, for Madam Inkblot asks something before the match is over; and every
# answer to that loses as well. Where one of them wins, whoever plays the other cat is warned.
@pytest.mark.parametrize("they_have, warned", [("sleek:5@bowl sleek:4@bowl sleek:3@bowl sleek:5@sunbeam sleek:4@sunbeam", False), ("sleek:5@sunbeam sleek:4@sunbeam", True)])
def test_a_question_before_the_end_spares_nothing_if_every_answer_loses(they_have, warned):
    class Laid(type(CATS)):
        def deal(self, setup):
            return Dealt(House(f"sleek:2 {CALM}", "sleek:1 inkblot", lies=they_have, round=ROUNDS).lead("sleek:2", "sunbeam").h, SEATS, {SEATS[0]: self.bot(SEATS[0], "Snack Rush", "regular", 1)})
    match = Match("last", Setup("cats", ("Snack Rush", "Couch Empire"), 1, "regular", 1), Laid())
    plain, asks = [a.id for a in match.legal()]
    assert match.ahead([plain])["lost"] and not match.ahead([asks])["lost"] and match.moves_after([asks], match.you), "the scene is not the one"
    assert match.loses([plain]) is warned


# 24: a setting can be put on and off for ever. Fourteen requests with a line of 4,000 of those held every thread of the tables for more than a minute.
async def test_a_line_without_end_is_not_played_out(seated):
    match = laid({"board": ["Swamp"]}, {"board": ["Bear Cub"]})
    seated(match)
    at = len(match.steps) - 1
    assert (await table.preview(match.id, table.Move(move="\n".join(["hold"] * 3), at=at)))["ok"]
    assert not (await table.preview(match.id, table.Move(move="\n".join(["hold"] * 4000), at=at)))["ok"]


async def guest_at(game: str) -> table.Seated:
    seat = await table.seat(table.Open(game=game, level="regular", guest="you", seed=5))
    await seat.until(lambda: seat.guest.mine, 20)
    return seat


# 22: Magic's lines took up to 34 of the 4 seconds they were given, after a wait of up to 45: an AI's app gives up on a call after a minute.
async def test_a_game_slow_to_play_out_never_keeps_an_ai_waiting_past_its_call(seated, monkeypatch):
    played_out = threading.Event()
    monkeypatch.setattr(table_game("kindling"), "play_out", lambda *_: played_out.wait(30) and 0.5, raising=False)
    for name, value in (("CALL_S", 1.0), ("WAIT_S", 0.5), ("GLANCE_S", 0.3), ("LEAST_S", 0.1)):
        monkeypatch.setattr(guests, name, value)
    try:
        told = await guests.sit((await guest_at("kindling")).guest.guest.code, "A")
        assert "YOUR MOVE" in told and guests.NO_TIME in told and not played_out.is_set()
    finally:
        played_out.set()


# 22: one guest's line of forty moves stopped every request for 2.6 seconds; with 150 guests trying lines the move of another waited 46 seconds; and a
# call waited as long as all the lines before it took, past the minute after which an app gives up, and was then worked through all the same.
async def test_the_lines_that_visitors_try_hold_up_nobody(seated, monkeypatch):
    let_go, on = threading.Event(), []

    def attempt(self, moves):
        on.append(threading.current_thread())
        return str(on[-1] is not threading.main_thread() and let_go.wait(20))
    monkeypatch.setattr("src.table.guest.Seat.attempt", attempt)
    for name, value in (("CALL_S", 1.0), ("WAIT_S", 0.0), ("GLANCE_S", 0.1), ("LEAST_S", 0.1)):
        monkeypatch.setattr(guests, name, value)
    *others, mine = [await guest_at("kindling") for _ in range(7)]
    trying = [asyncio.create_task(guests.try_moves(s.guest.guest.code, ["any"])) for s in others]
    try:
        await asyncio.wait_for(asyncio.to_thread(int), 10)  # the matches' own threads are free
        before = len(mine.match.log)
        await asyncio.wait_for(guests.play(mine.guest.guest.code, [enabled(mine.match, mine.guest.seat)[0].id]), 10)
        assert len(mine.match.log) > before
        said = await asyncio.wait_for(asyncio.gather(*trying), 10)
        assert all("Ask again" in words for words in said) and not let_go.is_set()
        busy = len(on)
    finally:
        let_go.set()
    await asyncio.sleep(0.05)
    assert len(on) == busy < len(others) and threading.main_thread() not in on
