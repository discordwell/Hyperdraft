"""The Magic draft over HTTP: open three packs with three bots, build forty cards, play the three.

A run is a small file (``src/ai/draft/run.py``: seed, picks, deck, results) beside the matches; its matches are ordinary
matches of the table (``/api/table``) that carry the run's id. Every answer is the same page. Nothing here waits for a
match: the page asks the table how the match that is on has gone."""
from __future__ import annotations

import asyncio
import json
import random
import re
import time
import uuid
from collections import OrderedDict
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from src.ai.draft.run import NAMES, Drafting, Refused, Run
from src.server.routes import table
from src.table import store
from src.table.game import Setup

router = APIRouter(prefix="/draft", tags=["draft"])
_ID = re.compile(r"[0-9a-f]{16}")
KEEP_S = 60 * 24 * 3600
_open: "OrderedDict[str, Drafting]" = OrderedDict()     # the runs asked for lately; every one is on disk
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
            drafting = Drafting(Run(**json.loads(path.read_text())))
        except (Refused, TypeError):
            raise HTTPException(status_code=410, detail="The cards have changed since this draft began.")
        _open[run_id] = drafting
        while len(_open) > 200:
            _open.popitem(last=False)
    _open.move_to_end(run_id)
    return drafting


def _tidy() -> None:
    now = time.time()
    for path in _folder().glob("*.json"):
        if now - path.stat().st_mtime > KEEP_S:
            path.unlink(missing_ok=True)


async def _page(drafting: Drafting) -> dict[str, Any]:
    """The run as it stands, with the result of its match if that is over."""
    run = drafting.run
    if drafting.phase == "play":
        try:
            seated = await table._at(run.matches[-1]["match"])
        except HTTPException:       # the match cannot be opened any more: it is dealt again
            run.matches.pop()
            await asyncio.to_thread(_save, run)
        else:
            over = seated.match.ended
            if over is not None:
                await asyncio.to_thread(drafting.ended, over.winner == seated.match.you)
                await asyncio.to_thread(_save, run)
    return await asyncio.to_thread(drafting.page)


class Begin(BaseModel):
    level: Literal["regular", "hard"] = "regular"
    seed: Optional[int] = None


class Pick(BaseModel):
    cards: list[str] = Field(max_length=4)
    made: int       # how many picks the client has seen made: a second tap of the same pick is not a new one


class Take(BaseModel):
    card: Optional[str] = None      # none of them


class Build(BaseModel):
    spells: list[str] = Field(max_length=60)
    lands: dict[str, int]


@router.post("", dependencies=table.BY_HAND)
async def begin(ask: Begin) -> dict[str, Any]:
    seed = ask.seed if ask.seed is not None else random.SystemRandom().getrandbits(31)
    drafting = await asyncio.to_thread(Drafting, Run(uuid.uuid4().hex[:16], seed, ask.level))
    _open[drafting.run.id] = drafting
    await asyncio.to_thread(_save, drafting.run)
    await asyncio.to_thread(_tidy)
    return await _page(drafting)


def _lock(run_id: str) -> asyncio.Lock:
    if len(_locks) > 1000:
        for old in [k for k, lock in _locks.items() if not lock.locked()]:
            del _locks[old]
    return _locks.setdefault(run_id, asyncio.Lock())


@router.get("/{run_id}")
async def look(run_id: str) -> dict[str, Any]:
    async with _lock(run_id):
        return await _page(await asyncio.to_thread(_load, run_id))


@router.post("/{run_id}/pick", dependencies=table.BY_HAND)
async def pick(run_id: str, ask: Pick) -> dict[str, Any]:
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        if ask.made == len(drafting.run.picks):
            await _do(drafting, drafting.pick, ask.cards)
        return await _page(drafting)


@router.post("/{run_id}/take", dependencies=table.BY_HAND)
async def take(run_id: str, ask: Take) -> dict[str, Any]:
    """After a match won: one card of the deck that lost it."""
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _page(drafting)
        await _do(drafting, drafting.take, ask.card)
        return await _page(drafting)


@router.post("/{run_id}/deck", dependencies=table.BY_HAND)
async def build(run_id: str, ask: Build) -> dict[str, Any]:
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _do(drafting, drafting.build, ask.spells, ask.lands)
        return await _page(drafting)


@router.post("/{run_id}/play", dependencies=table.BY_HAND)
async def play(run_id: str) -> dict[str, Any]:
    """Deal the next match, or give the one that is on: ``match`` is its id at ``/api/table``."""
    async with _lock(run_id):
        drafting = await asyncio.to_thread(_load, run_id)
        await _page(drafting)
        if drafting.phase != "play":
            try:
                ask = await asyncio.to_thread(drafting.next_match)
            except Refused as why:
                raise HTTPException(status_code=409, detail=str(why))
            at = ask["seed"] % 2        # who plays first
            order = (lambda a, b: (a, b)) if at == 0 else (lambda a, b: (b, a))
            seated = await table.deal(Setup("draft", order(*ask["decks"]), at, drafting.run.level, ask["seed"],
                                            {"lists": order(ask["yours"], ask["theirs"]), "prizes": order(*ask["prizes"]), "run": run_id,
                                             "called": order(None, NAMES[ask["foe"] - 1])}))
            drafting.began(seated.match.id)
            await asyncio.to_thread(_save, drafting.run)
        return {**await _page(drafting), "match": drafting.run.matches[-1]["match"]}


async def _do(drafting: Drafting, what: Any, *args: Any) -> None:
    try:
        await asyncio.to_thread(what, *args)
    except Refused as why:
        raise HTTPException(status_code=409, detail=str(why))
    await asyncio.to_thread(_save, drafting.run)
