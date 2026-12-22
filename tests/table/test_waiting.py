"""The person's request that waits for the opponent comes back when there is something to come back for."""
from __future__ import annotations

import asyncio
import time

from src.server.routes import table
from src.table import store
from tests.table.test_match import begin


async def test_a_person_waiting_while_the_opponents_last_move_is_saved_gets_the_move_at_once(monkeypatch):
    """The steps were all told before the wait began, so no step ends it: it used to run out, 25 seconds, at the end
    of an opponent's turn."""
    match = begin("hearthstone", 3)
    while match.turn_of != "foe":
        match.act(next(a.id for a in reversed(match.legal()) if not a.disabled_reason))
    monkeypatch.setattr(store, "save", lambda *_: time.sleep(0.4))
    seated = table._seated[match.id] = table.Seated(match)
    try:
        seated.drive()
        while match.turn_of == "foe":
            await asyncio.sleep(0.01)
        assert seated.thinking  # its last move is made and is being saved
        started = time.monotonic()
        page = await table.look(match.id, since=len(match.steps) - 1, wait=20)
        assert time.monotonic() - started < 5
        assert page["turn"] == "you" and page["moves"]
    finally:
        del table._seated[match.id]
