"""Where bot plays bot in the old matches: one thread with an event loop of its own, for all such games together.

Their engine and their bots compute from one decision to the next without giving way, a whole game with no delay in one
piece of many seconds. In the server's own loop that held up every other page. Here a game belongs to the room's thread
from its first card on: the server's thread asks about it, or acts in it, only through ``at(session.home, ...)``, which
the room does between two decisions, so that no two threads ever touch one game.
"""
from __future__ import annotations

import asyncio
import inspect
import threading
from typing import TYPE_CHECKING, Any, Awaitable, Callable, Optional

from fastapi import HTTPException

if TYPE_CHECKING:
    from .session import GameSession

AT_ONCE = 4  # they share one thread: more would only make each of them slower
LONGEST = 20 * 60  # seconds; the slowest game seen, SCP at five seconds a move, takes eleven minutes
MOST_TURNS = 100  # a Magic game takes about twenty; two decks of nothing but lands went on, ever slower and bigger
KEPT = 4  # games that are over and can still be looked at; one with its replay can hold two hundred megabytes
FULL = "Enough bot games are being played right now. Try again in a few minutes."

_playing: list["GameSession"] = []
_played: list[str] = []
_loop: Optional[asyncio.AbstractEventLoop] = None


def refuse_when_full() -> None:
    if len(_playing) >= AT_ONCE:
        raise HTTPException(status_code=429, detail=FULL)


async def play(session: "GameSession", game: Callable[["GameSession"], Awaitable[None]]) -> None:
    """Play ``game(session)`` in the room, to its end or for ``LONGEST``."""
    global _loop
    if _loop is None:
        _loop = asyncio.new_event_loop()
        threading.Thread(target=_loop.run_forever, name="bot room", daemon=True).start()
    _playing.append(session)
    session.home = _loop
    try:
        await at(_loop, _play, session, game)
    finally:
        _playing.remove(session)
        _forget_the_oldest(session.id)


async def _play(session: "GameSession", game: Callable[["GameSession"], Awaitable[None]]) -> None:
    playing = asyncio.current_task()

    def stop() -> None:
        session.is_finished = True
        playing.cancel()

    clock = asyncio.get_running_loop().call_later(LONGEST, stop)
    try:
        await game(session)
    except asyncio.CancelledError:
        if not session.is_finished:
            raise
    finally:
        clock.cancel()


def _forget_the_oldest(just_played: str) -> None:
    """Keep the last ``KEPT`` games in memory. The replay file of a match stays on the disk."""
    from .routes.bot_game import active_bot_games, completed_replays
    from .session import session_manager

    _played.append(just_played)
    while len(_played) > KEPT:
        oldest = _played.pop(0)
        for shelf in (active_bot_games, completed_replays, session_manager.sessions):
            shelf.pop(oldest, None)


async def at(home: Optional[asyncio.AbstractEventLoop], call: Callable[..., Any], *args: Any) -> Any:
    """``call(*args)``, awaited if it is a coroutine, made in the thread of the loop ``home``; None is the caller's own."""
    async def there() -> Any:
        made = call(*args)
        return await made if inspect.isawaitable(made) else made

    if home is None or home is asyncio.get_running_loop():
        return await there()
    return await asyncio.wrap_future(asyncio.run_coroutine_threadsafe(there(), home))


def long_enough(session: "GameSession") -> bool:
    """Whether a game in the room has had its ``MOST_TURNS``: it ends with no winner."""
    return session.home is not None and session.game.turn_manager.turn_number > MOST_TURNS


async def give_way(session: "GameSession") -> None:
    """Between two decisions of a game in the room: let the other games and whoever asks about this one have a turn."""
    if session.home is not None:
        await asyncio.sleep(0)  # what was asked begins
        await asyncio.sleep(0)  # and is done
