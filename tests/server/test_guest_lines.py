"""An AI guest may name lines of forty moves, which take seconds to look at: nobody else's match may stand still for it."""
import asyncio
import threading
import time

from src.server import guests
from src.server.routes import table
from src.table import store
from src.table.guest import Seat
from src.table.match import Match


async def _seated(game="kindling"):
    seated = await table.seat(table.Open(game=game, level="regular", guest="you", seed=2))
    await seated.until(lambda: seated.guest.mine, 20)
    return seated


def test_a_guests_own_lines_do_not_stop_the_server(tmp_path, monkeypatch):
    """They were looked at on the event loop: one line of forty Magic moves stopped every request for 2.6 seconds."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    ahead, on = Match.ahead, []

    def looked(self, *args):
        on.append(threading.current_thread())
        return ahead(self, *args)
    monkeypatch.setattr(Match, "ahead", looked)
    monkeypatch.setattr(guests, "THINK_S", 1.0)

    async def visit():
        seated = await _seated()
        first = next(m for m in seated.match.legal(seated.guest.seat) if not m.disabled_reason)
        assert "YOUR LINE" in await guests.think(seated.guest.guest.code, [[first.id]])
    asyncio.run(visit())
    assert on and threading.main_thread() not in on


def test_guests_who_try_long_lines_leave_the_threads_of_the_matches_free(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    let_go = threading.Event()
    monkeypatch.setattr(Seat, "attempt", lambda self, moves: str(let_go.wait(20)))

    async def visit():
        seats = [await _seated() for _ in range(40)]
        trying = [asyncio.create_task(guests.try_moves(s.guest.guest.code, ["any"])) for s in seats]
        try:
            await asyncio.sleep(0.3)
            began = time.monotonic()
            await asyncio.wait_for(asyncio.to_thread(int), 5)
            assert time.monotonic() - began < 5
        finally:
            let_go.set()
            await asyncio.gather(*trying)
    asyncio.run(visit())


def test_a_guest_is_answered_in_time_however_many_lines_wait_before_its_own(tmp_path, monkeypatch):
    """The lines of guests wait for two threads, and a call waited as long as that took: past the minute after which an
    app gives up, and what it had asked for was worked through all the same."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "CALL_S", 1.0)
    let_go, begun = threading.Event(), []

    def attempt(self, moves):
        begun.append(self)
        return str(let_go.wait(20))
    monkeypatch.setattr(Seat, "attempt", attempt)

    async def visit():
        seats = [await _seated() for _ in range(6)]
        trying = [asyncio.create_task(guests.try_moves(s.guest.guest.code, ["any"])) for s in seats]
        try:
            said = await asyncio.wait_for(asyncio.gather(*trying), 5)
        finally:
            let_go.set()
        assert all("Ask again" in words for words in said)
        await asyncio.sleep(0.3)
        assert len(begun) == 2
    asyncio.run(visit())


def test_a_long_line_is_followed_once_and_not_again_for_each_move(tmp_path, monkeypatch):
    """Forty moves were looked up by playing the line from its start for each of them: 820 moves, six seconds in Magic."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    made, make = [], Match._make
    monkeypatch.setattr(Match, "_make", lambda self, *args: made.append(args) or make(self, *args))

    async def visit():
        seated = await _seated("hearthstone")
        chair = seated.guest
        line = [m.id for m in chair.match.legal(chair.seat) if m.kind == "toss"] * 3
        made.clear()
        assert len(line) > 8 and chair.meant(line) == (line, None)
        assert len(made) == len(line) - 1
    asyncio.run(visit())


def test_a_line_that_begins_with_a_refused_move_is_told_why_and_costs_no_answer(tmp_path, monkeypatch):
    """It was weighed as a line of no moves, and the AI got neither its own line nor ours (2026-12-22)."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "THINK_S", 3.0)

    async def visit():
        seated = await table.seat(table.Open(game="hearthstone", level="regular", guest="you", seed=2))
        chair = seated.guest
        await seated.until(lambda: chair.mine, 20)
        await guests.play(chair.guest.code, ["done"])
        while not (chair.mine and any(m.disabled_reason for m in seated.match.legal(chair.seat))):
            await seated.until(lambda: chair.mine, 20)
        refused = next(m for m in seated.match.legal(chair.seat) if m.disabled_reason)
        said = await guests.think(chair.guest.code, [[refused.id]])
        assert f"Your line 1: {refused.disabled_reason}" in said and "WINS" in said
    asyncio.run(visit())


def test_a_line_that_wins_much_less_often_is_asked_about_once_before_it_is_played(tmp_path, monkeypatch):
    """A small model lost most of what it lost by lines of its own that nobody had weighed (2026-12-22)."""
    from src.table.thinking import Weighed
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "WAIT_S", 0.0)
    wins = {}

    def thought(chair, seconds, own=()):
        lines = {line[0].id: line for line in [*own, *((m,) for m in chair.match.legal(chair.seat))]}
        chair.weighed = len(chair.match.log), sorted((Weighed(line, 100, 100 * wins[i]) for i, line in lines.items() if i in wins), key=lambda w: -w.mean)
        return ""
    monkeypatch.setattr(guests, "think_it_over", thought)

    async def visit():
        seated = await _seated()
        code, match = seated.guest.guest.code, seated.match
        good, fair, bad = [m for m in match.legal(seated.guest.seat) if not m.disabled_reason][:3]
        wins.update({good.id: 0.7, fair.id: 0.65, bad.id: 0.2})
        before = list(match.log)
        said = await guests.play(code, [bad.id])
        assert match.log == before and "20%" in said and good.label in said
        await guests.play(code, [bad.id])
        assert match.log[len(before)] == bad.id
        seated = await _seated()
        good, fair, *_ = [m for m in seated.match.legal(seated.guest.seat) if not m.disabled_reason]
        await guests.play(seated.guest.guest.code, [fair.id])
        assert fair.id in seated.match.log
    asyncio.run(visit())


def test_a_move_is_played_in_seconds_however_many_lines_of_others_are_looked_at(tmp_path, monkeypatch):
    """With 150 guests trying lines, the move of another waited 46 seconds for a look at it before it was made (2026-12-22)."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "GLANCE_S", 0.5)
    monkeypatch.setattr(guests, "WAIT_S", 0.0)
    monkeypatch.setattr(guests, "CALL_S", 12.0)
    let_go = threading.Event()
    monkeypatch.setattr(Seat, "attempt", lambda self, moves: str(let_go.wait(30)))

    async def visit():
        seats = [await _seated() for _ in range(6)]
        *others, mine = seats
        trying = [asyncio.create_task(guests.try_moves(s.guest.guest.code, ["any"])) for s in others]
        try:
            await asyncio.sleep(0.3)
            before = len(mine.match.log)
            playing = asyncio.create_task(guests.play(mine.guest.guest.code, [mine.match.legal(mine.guest.seat)[0].id]))
            await asyncio.sleep(4)
            assert len(mine.match.log) > before
        finally:
            let_go.set()
            await asyncio.gather(*trying, playing)
    asyncio.run(visit())
