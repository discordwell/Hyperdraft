"""An AI guest may name lines of forty moves, which take seconds to look at: nobody else's match may stand still for it."""
import asyncio
import threading
import time

from src.server import guests
from src.server.routes import table
from src.table import store
from src.table.guest import Seat
from src.table.match import Match


async def _seated():
    seated = await table.seat(table.Open(game="kindling", level="regular", guest="you", seed=2))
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
