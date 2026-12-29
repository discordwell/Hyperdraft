"""The turn that cost a lost match (``src/table/dearest.py``), worked out beside everything else the server does.

One match at a time, in a process of its own that gives way to all others: it takes seconds of a processor, and the server's own threads share one with every
bot that thinks. Only a match that is over is looked back at, only for whoever lost it, only while they ask, and once: what came out is kept beside the match,
also when that is nothing. So whoever asks again, or asks for many, makes nobody work.
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import sys
import time
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Awaitable, Callable, Optional

from src.table import store
from src.table.dearest import unpacked
from src.table.match import Match

log = logging.getLogger(__name__)

ROOT = Path(__file__).resolve().parents[2]
LONGEST_S = 180.0  # for one match on a machine that is busy with others; its own processor time is limited too (``CPU_S`` there)
WAITING_MOST = 20  # matches that wait for their turn; whoever comes then is told that it is not ready, and may ask again
LEFT_S = 5.0  # nobody has asked for so long: they have left the last page, and the work is dropped
HERE_S = 1.0  # so often it is looked whether whoever asked is still there
MOVES_MOST = 2000  # a match of more is none that somebody has played
TRIES = 2  # for a match that was only too slow, on a machine that had no time for it; after that nothing is said of it
SEEN = ("PATH", "PYTHONPATH", "LD_LIBRARY_PATH", "LANG")  # of the server's surroundings: its secrets are nothing to a count of cards

_one = asyncio.Semaphore(1)


@dataclass
class _Work:
    task: asyncio.Task
    asked: int = 0  # by so many at this moment


_at_work: dict[str, _Work] = {}
_too_slow: Counter[str] = Counter()


def loser(match: Match) -> Optional[str]:
    """The seat that lost, where its game names a turn and no bot of ours sat there. None as long as the match runs."""
    over = match.ended
    if over is None or over.winner is None or match.broke:
        return None
    side = next(n for n, seat in enumerate(match.seats) if seat != over.winner)
    return match.seats[side] if match.seats[side] not in match.bots and match.setup.decks[side] in match.rules.dearest else None


async def look_back(match: Match, wait: float, left: Optional[Callable[[], Awaitable[bool]]] = None) -> tuple[bool, Optional[dict[str, Any]]]:
    """Whether it is known by now, within ``wait`` seconds, and what is told to the ``loser``; None where no turn stands out. ``left`` says whether whoever
    asked has gone."""
    seat = loser(match)
    if seat is None:
        return True, None
    told = await asyncio.to_thread(store.look_back, match.id)
    if told is None:
        work = _at_work.get(match.id)
        if work is None:
            if len(_at_work) >= WAITING_MOST:
                return False, None
            work = _at_work[match.id] = _Work(asyncio.create_task(_work(match, seat)))
            work.task.add_done_callback(lambda _: _at_work.pop(match.id, None))
        work.asked += 1
        try:
            until = time.monotonic() + wait
            while not work.task.done() and (more := until - time.monotonic()) > 0 and not (left and await left()):
                await asyncio.wait({work.task}, timeout=min(more, HERE_S))
        finally:
            work.asked -= 1
            asyncio.get_running_loop().call_later(LEFT_S, _drop, work)
        if not work.task.done() or work.task.cancelled():
            return False, None
        if (told := work.task.result()) is None:
            return False, None
    return True, await asyncio.to_thread(unpacked, told, match.seen[seat]) if told else None


def _drop(work: _Work) -> None:
    if not work.asked:
        work.task.cancel()  # nothing, if it is done


async def _work(match: Match, seat: str) -> Optional[dict[str, Any]]:
    """What comes out, which is kept: empty where there is nothing to say, and where the match broke or is too long. None: there was no time for it, and who asks next has it tried again."""
    asked = {"setup": asdict(match.setup), "log": match.log, "side": match.seats.index(seat)}
    told: dict[str, Any] = {}
    try:
        if len(match.log) <= MOVES_MOST:
            async with _one:
                told = await _counted(json.dumps(asked).encode()) or {}
    except asyncio.TimeoutError:
        _too_slow[match.id] += 1
        log.warning("match %s was not looked back at in %d s, for the %d. time", match.id, LONGEST_S, _too_slow[match.id])
        if _too_slow[match.id] < TRIES:
            return None
        del _too_slow[match.id]
    except Exception:
        log.exception("match %s could not be looked back at", match.id)
    try:
        await asyncio.to_thread(store.keep_look, match.id, told)
    except OSError:
        log.exception("what came out of match %s could not be written down", match.id)
    return told


async def _counted(asked: bytes) -> Optional[dict[str, Any]]:
    around = {name: os.environ[name] for name in SEEN if name in os.environ}
    # The seed: a set of names is gone through in the same order every time, so the same match gets the same answer.
    run = await asyncio.create_subprocess_exec(
        "nice", "-n", "19", sys.executable, "-m", "src.table.dearest", cwd=ROOT, env={**around, "PYTHONHASHSEED": "0"},
        stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    try:
        said, wrong = await asyncio.wait_for(run.communicate(asked), LONGEST_S)
    finally:  # too slow, or the server goes down
        if run.returncode is None:
            run.kill()
    if run.returncode:
        raise RuntimeError(f"it ended with {run.returncode}: {wrong.decode(errors='replace')[-2000:]}")
    return json.loads(said)
