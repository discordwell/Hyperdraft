"""The Magic draft over HTTP: open three packs with three bots, build forty cards, play the three.

A run is a small file (``src/ai/draft/run.py``: seed, picks, deck, results) beside the matches; its matches are ordinary
matches of the table (``/api/table``) that carry the run's id. Every answer is the same page. Nothing here waits for a
match: the page asks the table how the match that is on has gone.

A person's own AI may sit in their place for the whole run (``AtDraft``): one code opens the packs and every match, its
moves come by ``src/server/guests.py``, and nobody at the page can make one."""
from __future__ import annotations

import asyncio
import json
import logging
import random
import re
import time
import uuid
from collections import OrderedDict
from itertools import islice
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from src.ai.draft.run import NAMES, Drafting, Refused, Run
from src.server.openings import counted
from src.server.quiet import touched
from src.server.routes import table
from src.table import store
from src.table.drafting import Chair
from src.table.game import Setup
from src.table.guest import NAMELESS, Guest, new_code

log = logging.getLogger(__name__)
router = APIRouter(prefix="/draft", tags=["draft"], dependencies=[Depends(touched)])
_ID = re.compile(r"[0-9a-f]{16}")
_open: "OrderedDict[str, Drafting]" = OrderedDict()     # the runs asked for lately; every one is on disk
OPEN_MOST = 200
_locks: dict[str, asyncio.Lock] = {}


def _folder() -> Path:
    return store.FOLDER / "runs"


def _save(run: Run) -> None:
    folder = _folder()
    folder.mkdir(parents=True, exist_ok=True)
    beside = folder / f"{run.id}.new"
    beside.write_text(json.dumps(run.kept()))
    beside.replace(folder / f"{run.id}.json")


def _load(run_id: str) -> Drafting:
    drafting = _open.get(run_id)
    if drafting is None:
        path = _folder() / f"{run_id}.json"
        if not _ID.fullmatch(run_id) or not path.is_file():
            raise HTTPException(status_code=404, detail="This draft is over and gone.")
        try:
            drafting = Drafting(Run.of(json.loads(path.read_text())))
        except OSError:
            log.exception("draft %s could not be read", run_id)
            raise HTTPException(status_code=503, detail=table.LATER)
        except Exception as why:    # cards that are gone, or a file that is empty or cut off
            log.warning("draft %s cannot be read: %r", run_id, why)
            raise HTTPException(status_code=410, detail="The cards have changed since this draft began.")
        _save(drafting.run)     # with its packs, when it was begun before they were kept
    _keep_open(drafting)
    return drafting


def _keep_open(drafting: Drafting) -> None:
    """In memory, until ``OPEN_MOST`` others have been asked about since; it is on disk. One that somebody is at stays whatever
    comes: a second copy of it would write over the first."""
    drafting.asked = time.monotonic()
    _open[drafting.run.id] = drafting
    _open.move_to_end(drafting.run.id)
    for old, there in list(islice(_open.items(), max(0, len(_open) - OPEN_MOST))):
        if time.monotonic() - there.asked <= table.QUIET_S:
            break   # they lie in the order they were asked for: so was everything after it
        if not ((lock := _locks.get(old)) and lock.locked()):
            _open.pop(old, None)


async def _settle(drafting: Drafting) -> None:
    """Enter the result of its match if that is over."""
    run = drafting.run
    if drafting.phase == "play":
        try:
            seated = await table._at(run.matches[-1]["match"])
        except HTTPException as no:
            if no.status_code not in (404, 410):    # not just now: the match is there
                raise
            run.matches.pop()       # it cannot be opened any more, and is dealt again
            await asyncio.to_thread(_save, run)
        else:
            over = seated.now.ended
            if over is not None and seated.guest is not None:       # what it noted there is its notes from here on
                guest, there = _guest_of(drafting), seated.guest.guest
                guest.name, guest.notes = there.name or guest.name, there.notes
                run.guest = guest.kept()
            if over is not None and seated.match.broke:      # nobody lost it: it is dealt again
                run.matches.pop()
                await asyncio.to_thread(_save, run)
            elif over is not None:
                await asyncio.to_thread(drafting.ended, over.winner == seated.match.you)
                await asyncio.to_thread(_save, run)


async def _page(drafting: Drafting) -> dict[str, Any]:
    """The run as it stands."""
    await _settle(drafting)
    guest = _guest_of(drafting)
    return {**await asyncio.to_thread(drafting.page), "guest": guest and guest.shown()}


def _guest_of(drafting: Drafting) -> Optional[Guest]:
    """The AI that drafts here, if one does, as the table remembers it."""
    if drafting.guest is None and drafting.run.guest is not None:
        drafting.guest = Guest.of(drafting.run.guest, played=bool(drafting.run.picks))
    return drafting.guest


class AtDraft:
    """A draft an AI from outside sits at, for its tools what ``table.Seated`` is at a match."""

    def __init__(self, drafting: Drafting):
        self.drafting, self.lock = drafting, _lock(drafting.run.id)
        self.guest = Chair(drafting, _guest_of(drafting))

    async def save(self) -> None:
        self.drafting.run.guest = self.guest.guest.kept()
        await asyncio.to_thread(_save, self.drafting.run)

    def tell(self) -> None:
        """Nobody waits here: the page asks again by itself."""

    async def go_on(self) -> None:
        """Deal the next match once its guest has asked for it."""
        if self.guest.ready:
            await _deal(self.drafting)


async def seated(run_id: str) -> "AtDraft | table.Seated":
    """Where the guest of a draft sits now: at the packs and its deck, or in the match that is on."""
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _settle(drafting)
        match = await table._at(drafting.run.matches[-1]["match"]) if drafting.phase == "play" else None
        guest, here = _guest_of(drafting), AtDraft(drafting)
        guest.heard_now()
        name = match and match.guest.guest.name or guest.name or NAMELESS     # it may have said it at the match
        if name != guest.name:      # and from its first call on the draft's page tells no code
            guest.name = name
            await here.save()
        return match or here


class Begin(BaseModel):
    level: Literal["regular", "hard"] = "regular"
    seed: Optional[int] = None
    guest: bool = False     # an AI from outside drafts and plays, and the page watches it


class Pick(BaseModel):
    cards: list[str] = Field(max_length=4)
    made: int       # how many picks the client has seen made: a second tap of the same pick is not a new one


class Take(BaseModel):
    card: Optional[str] = None      # none of them


class Build(BaseModel):
    spells: list[str] = Field(max_length=60)
    lands: dict[str, int]
    by_hand: bool = False


@router.post("", dependencies=[Depends(counted)])
async def begin(ask: Begin) -> dict[str, Any]:
    return await _page(await open_run(ask))


async def open_run(ask: Begin) -> Drafting:
    seed = ask.seed if ask.seed is not None else random.SystemRandom().getrandbits(31)
    run = Run(uuid.uuid4().hex[:16], seed, ask.level, guest=Guest(new_code()).kept() if ask.guest else None)
    drafting = await asyncio.to_thread(Drafting, run)
    _keep_open(drafting)
    await asyncio.to_thread(_save, run)
    if run.guest:
        await asyncio.to_thread(store.sit, run.guest["code"], draft=run.id)
    return drafting


def _lock(run_id: str) -> asyncio.Lock:
    if len(_locks) > 1000:
        for old in [k for k, lock in _locks.items() if not lock.locked() and k not in _open]:
            del _locks[old]
    return _locks.setdefault(run_id, asyncio.Lock())


@router.get("/{run_id}")
async def look(run_id: str) -> dict[str, Any]:
    async with _lock(run_id):
        return await _page(await asyncio.to_thread(_load, run_id))


@router.post("/{run_id}/pick")
async def pick(run_id: str, ask: Pick) -> dict[str, Any]:
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        if ask.made == len(drafting.run.picks):
            await _do(drafting, drafting.pick, ask.cards)
        return await _page(drafting)


@router.post("/{run_id}/take")
async def take(run_id: str, ask: Take) -> dict[str, Any]:
    """After a match won: one card of the deck that lost it."""
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _page(drafting)
        await _do(drafting, drafting.take, ask.card)
        return await _page(drafting)


@router.post("/{run_id}/deck")
async def build(run_id: str, ask: Build) -> dict[str, Any]:
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _do(drafting, drafting.build, ask.spells, ask.lands, ask.by_hand)
        return await _page(drafting)


@router.post("/{run_id}/play")
async def play(run_id: str) -> dict[str, Any]:
    """Deal the next match, or give the one that is on: ``match`` is its id at ``/api/table``."""
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _page(drafting)
        if drafting.phase != "play":
            _own(drafting)
            await _deal(drafting)
        return {**await _page(drafting), "match": drafting.run.matches[-1]["match"]}


async def _deal(drafting: Drafting) -> None:
    """Open the next match of the run."""
    try:
        ask = await asyncio.to_thread(drafting.next_match)
    except Refused as why:
        raise HTTPException(status_code=409, detail=str(why))
    at = ask["seed"] % 2        # who plays first
    order = (lambda a, b: (a, b)) if at == 0 else (lambda a, b: (b, a))
    guest = _guest_of(drafting)
    options = {"lists": order(ask["yours"], ask["theirs"]), "prizes": order(*ask["prizes"]), "run": drafting.run.id,
               "called": order(None, NAMES[ask["foe"] - 1])}
    dealt = await table.deal(Setup("draft", order(*ask["decks"]), None if guest else at, drafting.run.level, ask["seed"], options,
                                   at if guest else None), guest and Guest(guest.code, guest.name, guest.notes, heard=guest.heard))
    drafting.began(dealt.match.id)
    await asyncio.to_thread(_save, drafting.run)


def _own(drafting: Drafting) -> None:
    if drafting.run.guest:
        raise HTTPException(status_code=409, detail="Your AI drafts and plays here.")


async def _do(drafting: Drafting, what: Any, *args: Any) -> None:
    _own(drafting)
    try:
        await asyncio.to_thread(what, *args)
    except Refused as why:
        raise HTTPException(status_code=409, detail=str(why))
    await asyncio.to_thread(_save, drafting.run)
