"""What goes over several matches (a draft, a road): a small file each beside the matches, those asked for lately in memory, and a
lock for each.

What stands in memory has its record as ``run`` (an ``id``, and ``kept()``: the whole of it for the file), says in ``phase`` whether a match
is on ("play"), and takes in what came of that: ``match`` is its id at the table, ``called_off()`` lets go of one that has to be dealt again,
``ended(won)`` enters one that was decided."""
from __future__ import annotations

import asyncio
import json
import logging
import re
import time
from collections import OrderedDict
from itertools import islice
from pathlib import Path
from typing import Any, Callable, Generic, Optional, TypeVar

from fastapi import HTTPException

from src.server.routes import table
from src.table import store

log = logging.getLogger(__name__)
_ID = re.compile(r"[0-9a-f]{16}")
T = TypeVar("T")


class Runs(Generic[T]):
    """``folder``: where they lie, under that of the matches. ``stand``: makes one of what its file holds, and raises when it cannot go on
    under today's cards. ``gone`` and ``changed`` are what a person is told where there is none, and where it cannot go on."""

    def __init__(self, folder: str, stand: Callable[[dict[str, Any]], T], *, gone: str, changed: str, most: int = 200):
        self.name, self.stand, self.gone, self.changed, self.most = folder, stand, gone, changed, most
        self.open: "OrderedDict[str, T]" = OrderedDict()  # those asked for lately; every one is on disk
        self.locks: dict[str, asyncio.Lock] = {}

    @property
    def folder(self) -> Path:
        return store.FOLDER / self.name

    def save(self, thing: Any) -> None:
        run, folder = thing.run, self.folder
        folder.mkdir(parents=True, exist_ok=True)
        beside = folder / f"{run.id}.new"
        beside.write_text(json.dumps(run.kept()))
        beside.replace(folder / f"{run.id}.json")

    def load(self, id: str) -> T:
        thing = self.open.get(id)
        if thing is None:
            path = self.folder / f"{id}.json"
            if not _ID.fullmatch(id) or not path.is_file():
                raise HTTPException(status_code=404, detail=self.gone)
            try:
                thing = self.stand(json.loads(path.read_text()))
            except OSError:
                log.exception("%s/%s could not be read", self.name, id)
                raise HTTPException(status_code=503, detail=table.LATER)
            except Exception as why:  # cards that are gone, or a file that is empty or cut off
                log.warning("%s/%s cannot be read: %r", self.name, id, why)
                raise HTTPException(status_code=410, detail=self.changed)
            self.save(thing)  # with whatever an older build did not write down
        self.keep_open(thing)
        return thing

    def keep_open(self, thing: Any) -> None:
        """In memory, until ``most`` others have been asked about since; it is on disk. One that somebody is at stays whatever comes: a
        second copy of it would write over the first."""
        thing.asked = time.monotonic()
        self.open[thing.run.id] = thing
        self.open.move_to_end(thing.run.id)
        for old, there in list(islice(self.open.items(), max(0, len(self.open) - self.most))):
            if time.monotonic() - there.asked <= table.QUIET_S:
                break  # they lie in the order they were asked for: so was everything after it
            if not ((lock := self.locks.get(old)) and lock.locked()):
                self.open.pop(old, None)

    def lock(self, id: str) -> asyncio.Lock:
        if not _ID.fullmatch(id):  # whatever anybody sends would be kept as a name
            raise HTTPException(status_code=404, detail=self.gone)
        if len(self.locks) > 1000:
            for old in [k for k, lock in self.locks.items() if not lock.locked() and k not in self.open]:
                del self.locks[old]
        return self.locks.setdefault(id, asyncio.Lock())

    async def settle(self, thing: Any, heard: Optional[Callable[["table.Seated"], None]] = None) -> None:
        """Enter the result of its match if that is over; ``heard`` first hears of the match that was."""
        if thing.phase != "play":
            return
        try:
            seated = await table._at(thing.match)
        except HTTPException as no:
            if no.status_code not in (404, 410):  # not just now: the match is there
                raise
            thing.called_off()  # it cannot be opened any more, and is dealt again
        else:
            over = seated.now.ended
            if over is None:
                return
            if heard is not None:
                heard(seated)
            if seated.match.broke:  # nobody lost it: it is dealt again
                thing.called_off()
            else:
                await asyncio.to_thread(thing.ended, over.winner == seated.match.you)
        await asyncio.to_thread(self.save, thing)
