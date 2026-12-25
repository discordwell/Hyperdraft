"""The person's request that waits for the opponent comes back when there is something to come back for."""
from __future__ import annotations

import asyncio
import random
import threading
import time

import pytest
from fastapi.testclient import TestClient

from src.ai.yugioh.port import SEATS, DuelGame
from src.server.routes import table
from src.table import store
from src.table.game import Dealt, Setup
from src.table.games.yugioh import GAME as YUGIOH
from src.table.match import Match
from tests.table.mtg_table import do
from tests.table.mtg_table import table as laid
from tests.table.test_match import begin
from tests.yugioh_scene import Scene


@pytest.mark.parametrize("failure", [None, OSError("the disk is full"), TypeError("this cannot be written")])
async def test_a_person_waiting_while_the_opponents_last_move_is_saved_gets_the_move_at_once(failure, monkeypatch):
    """The steps were all told before the wait began, so no step ends it: it used to run out, 25 seconds, at the end
    of an opponent's turn. It did so again when that save failed (2026-12-22)."""
    match = begin("hearthstone", 3)
    while match.turn_of != "foe":
        match.act(next(a.id for a in reversed(match.legal()) if not a.disabled_reason))

    def save(*_):
        now = match.now
        time.sleep(0.4)
        if failure:
            raise failure
        return now
    monkeypatch.setattr(store, "save", save)
    seated = table._seated[match.id] = table.Seated(match)
    try:
        seated.drive()
        async with asyncio.timeout(60):
            while match.turn_of == "foe":
                await asyncio.sleep(0.01)
        assert seated.thinking  # its last move is made and is being saved
        started = time.monotonic()
        page = await table.look(match.id, since=len(match.steps) - 1, wait=20)
        assert time.monotonic() - started < 5
        assert page["turn"] == "you" and page["moves"]
    finally:
        del table._seated[match.id]


@pytest.mark.parametrize("breaks", [1, 99])
async def test_a_bots_turn_that_breaks_goes_on_or_the_person_is_told(breaks, monkeypatch, tmp_path):
    """The bot's task ended in the log and the page waited for ever (2026-12-22)."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    match, left = begin("hearthstone", 3), [breaks]
    while match.turn_of != "foe":
        match.act(next(a.id for a in reversed(match.legal()) if not a.disabled_reason))
    step = match.foe_step

    def foe_step():
        if left[0]:
            left[0] -= 1
            raise RuntimeError("no thought came")
        return step()
    monkeypatch.setattr(match, "foe_step", foe_step)
    seated = table._seated[match.id] = table.Seated(match)
    try:
        seated.drive()
        async with asyncio.timeout(60):
            while (page := await table.look(match.id, since=len(match.steps) - 1, wait=5))["turn"] == "foe":
                pass
    finally:
        del table._seated[match.id]
    assert page["over"]["broke"] if breaks > 1 else page["turn"] == "you" and page["moves"]


async def test_a_move_that_loses_the_match_is_not_made_until_it_is_sent_again(monkeypatch):
    """One press on "Pay 3 life" at 3 life was the end of a match, and nothing takes the end back (Magic, 2026-12-24)."""
    monkeypatch.setattr(store, "save", lambda match, *_: match.now)
    match = laid({"life": 3, "board": ["Swamp"] * 2, "hand": ["Bitter Triumph", "Shock"]}, {"board": ["Bear Cub"]})
    do(match, "Cast Bitter Triumph")
    spares, dies = [a.id for a in match.legal()]
    assert not match.loses([spares])
    table._seated[match.id] = table.Seated(match)
    try:
        at = len(match.steps) - 1
        told = await table.move(match.id, table.Move(move=dies, at=at, line=[dies]))
        assert told["loses"] and not told["steps"] and told["over"] is None and match.ended is None
        made = await table.move(match.id, table.Move(move=dies, at=at))
        assert not made["loses"] and made["over"]["won"] is False
    finally:
        del table._seated[match.id]


def test_the_last_move_of_a_match_that_is_lost_whatever_one_does_is_no_slip():
    match = begin("cats", 0)
    rng = random.Random(0)
    while not match.ended:
        while match.foe_step():
            pass
        moves = [a.id for a in match.legal() if not a.disabled_reason]
        if moves:
            slips = [match.loses([a]) for a in moves]
            assert not all(slips)
            match.act(rng.choice(moves))


async def test_a_line_without_end_is_not_played_out(monkeypatch):
    """A setting can be put on and off for ever. Fourteen requests with a line of 4,000 of those, each at its own match, held
    every thread the tables have for more than a minute (2026-12-24)."""
    monkeypatch.setattr(store, "save", lambda match, *_: match.now)
    match = laid({"board": ["Swamp"]}, {"board": ["Bear Cub"]})
    made, make = [], match._make
    monkeypatch.setattr(match, "_make", lambda world, seat, move: made.append(move) or make(world, seat, move))
    table._seated[match.id] = table.Seated(match)
    try:
        at = len(match.steps) - 1
        assert (await table.preview(match.id, table.Move(move="\n".join(["hold"] * 3), at=at)))["ok"] and len(made) == 3
        long = await table.preview(match.id, table.Move(move="\n".join(["hold"] * 4000), at=at))
        assert not long["ok"] and "too long" in long["reason"] and len(made) == 3
        answer = await table.move(match.id, table.Move(move="hold", at=at, line=["hold"] * 4000))
        assert not answer["late"] and not answer["loses"] and answer["refused"] is None and len(made) == 3  # the move itself is made
    finally:
        del table._seated[match.id]


@pytest.mark.parametrize("a_play_out, weighed", [(0.05, True), (30.0, False)])
def test_a_game_slow_to_play_out_never_keeps_an_ai_waiting_past_its_call(a_play_out, weighed, tmp_path, monkeypatch):
    """Magic's lines took up to 34 of the 4 seconds they were given, after a wait of up to 45: the AI's app gives up on
    a call after a minute (2026-12-22)."""
    from src.server import guests
    from src.server.main import app
    from src.table.game import table_game
    asleep = threading.Event()
    monkeypatch.setattr(table_game("kindling"), "play_out", lambda *_: asleep.wait(a_play_out) or 0.5, raising=False)
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "CALL_S", 4.0)
    monkeypatch.setattr(guests, "WAIT_S", 2.0)
    monkeypatch.setattr(guests, "GLANCE_S", 1.0)
    try:
        with TestClient(app) as client:
            page = client.post("/api/table", json={"game": "kindling", "guest": "you", "level": "regular", "seed": 5}).json()
            began = time.monotonic()
            said = client.post("/mcp", headers={"accept": "application/json, text/event-stream"}, json={
                "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {
                    "name": "sit", "arguments": {"code": page["guest"]["code"], "name": "A"}}}).json()
            took = time.monotonic() - began
            asleep.set()
    finally:
        asleep.set()
    told = said["result"]["content"][0]["text"]
    assert "YOUR MOVE" in told and ("WINS" in told) == weighed and (guests.NO_TIME in told) != weighed
    assert took < (3.0 if weighed else 5.0)


def test_lines_are_weighed_until_the_time_is_up_and_not_longer():
    from src.table.thinking import weigh
    from tests.table.test_guest import _Counting, _move
    game = _Counting({f"m{n}": 0.5 for n in range(9)})
    quick = game.play_out
    lines = [(_move(id_),) for id_ in game.worth]
    for a_play_out, seconds in ((0.15, 0.6), (0.02, 0.6)):
        game.__dict__["play_out"] = lambda *given, s=a_play_out: time.sleep(s) or quick(*given)
        began = time.monotonic()
        fared = weigh(game, game, "p1", lines, 1, until=began + seconds)
        assert time.monotonic() - began < seconds + 0.1 and len(fared) == 9 and fared[0].won


async def test_a_move_or_an_undo_asked_twice_at_one_step_is_done_once(tmp_path, monkeypatch):
    """A page that heard no answer asks again (2026-12-22): the second undo took one more move back."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    match = begin("hearthstone", 3)
    seated = table._seated[match.id] = table.Seated(match)
    try:
        while match.foe_step():
            pass
        for _ in range(2):
            at, toss = len(match.steps) - 1, next(a.id for a in match.legal() if a.kind == "toss" and not a.disabled_reason)
            pages = [await table.move(match.id, table.Move(move=toss, at=at)) for _ in range(2)]
            made = [s["n"] for s in pages[0]["steps"]]
            assert made and [s["n"] for s in pages[1]["steps"]] == made and pages[1]["refused"] is None
        assert match.undo_refusal is None and len(match._past) == 2
        at = len(match.steps) - 1
        pages = [await table.undo(match.id, table.At(at=at)) for _ in range(2)]
        assert [len(p["steps"]) for p in pages] == [1, 1] and len(match._past) == 1
    finally:
        del table._seated[match.id]


def test_a_press_is_said_to_lose_the_match_only_where_every_deal_of_what_is_hidden_says_so():
    """A wrong guess at a face-down card costs 1500, and the warning came where the one deal that was looked at made it wrong: in a
    sixth of all it was not true (Yu-Gi-Oh!, 2026-12-24)."""
    class Laid(type(YUGIOH)):
        def deal(self, setup):
            deck = ["Mirror Force", "Trade-In"] * 6
            scene = Scene(mine=["Luster Dragon"], their_backs=deck[:1], their_deck=deck[1:], life=(1500, 8000))
            scene.d.back[1][0].seen = (("attack", 1000),)  # it let an attack pass: now one may guess at it
            return Dealt(DuelGame(scene.d), SEATS, {SEATS[1]: self.bot(SEATS[1], "goat", "regular", 1)})

    for seed in range(3):
        match = Match("guess", Setup("yugioh", ("warrior", "goat"), 0, "regular", seed), Laid())
        guesses = [a.id for a in match.legal() if a.label.startswith("Guess")]
        assert len(guesses) == 3 and not any(match.loses([a]) for a in guesses[::2]), seed
        assert match.loses([guesses[1]]), "nothing they can hold there answers a summon"
