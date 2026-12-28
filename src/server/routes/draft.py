"""The Magic draft over HTTP: open three packs with three bots, build forty cards, play the three.

A run is a small file (``src/ai/draft/run.py``: seed, picks, deck, results) beside the matches; its matches are ordinary
matches of the table (``/api/table``) that carry the run's id. Every answer is the same page. Nothing here waits for a
match: the page asks the table how the match that is on has gone.

A person's own AI may sit in their place for the whole run (``AtDraft``): one code opens the packs and every match, its
moves come by ``src/server/guests.py``, and nobody at the page can make one."""
from __future__ import annotations

import asyncio
import random
import uuid
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from src.ai.draft.run import NAMES, Drafting, Refused, Run
from src.server.openings import counted
from src.server.quiet import touched
from src.server.routes import table
from src.server.runs import Runs
from src.table import store
from src.table.drafting import Chair
from src.table.game import Setup
from src.table.guest import NAMELESS, Guest, new_code

router = APIRouter(prefix="/draft", tags=["draft"], dependencies=[Depends(touched)])
kept: "Runs[Drafting]" = Runs("runs", lambda told: Drafting(Run.of(told)), gone="This draft is over and gone.",
                              changed="The cards have changed since this draft began.")


async def _settle(drafting: Drafting) -> None:
    """Enter the result of its match if that is over; what an AI noted there is its notes from here on."""
    def heard(seated: "table.Seated") -> None:
        if seated.guest is not None:
            guest, there = _guest_of(drafting), seated.guest.guest
            guest.name, guest.notes = there.name or guest.name, there.notes
            drafting.run.guest = guest.kept()
    await kept.settle(drafting, heard)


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
        self.drafting, self.lock = drafting, kept.lock(drafting.run.id)
        self.guest = Chair(drafting, _guest_of(drafting))

    async def save(self) -> None:
        self.drafting.run.guest = self.guest.guest.kept()
        await asyncio.to_thread(kept.save, self.drafting)

    def tell(self) -> None:
        """Nobody waits here: the page asks again by itself."""

    async def go_on(self) -> None:
        """Deal the next match once its guest has asked for it."""
        if self.guest.ready:
            await _deal(self.drafting)


async def seated(run_id: str) -> "AtDraft | table.Seated":
    """Where the guest of a draft sits now: at the packs and its deck, or in the match that is on."""
    async with kept.lock(run_id):
        drafting = await asyncio.to_thread(kept.load, run_id)
        await _settle(drafting)
        match = await table._at(drafting.match) if drafting.phase == "play" else None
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
    kept.keep_open(drafting)
    await asyncio.to_thread(kept.save, drafting)
    if run.guest:
        await asyncio.to_thread(store.sit, run.guest["code"], draft=run.id)
    return drafting


@router.get("/{run_id}")
async def look(run_id: str) -> dict[str, Any]:
    async with kept.lock(run_id):
        return await _page(await asyncio.to_thread(kept.load, run_id))


@router.post("/{run_id}/pick")
async def pick(run_id: str, ask: Pick) -> dict[str, Any]:
    async with kept.lock(run_id):
        drafting = await asyncio.to_thread(kept.load, run_id)
        if ask.made == len(drafting.run.picks):
            await _do(drafting, drafting.pick, ask.cards)
        return await _page(drafting)


@router.post("/{run_id}/take")
async def take(run_id: str, ask: Take) -> dict[str, Any]:
    """After a match won: one card of the deck that lost it."""
    async with kept.lock(run_id):
        drafting = await asyncio.to_thread(kept.load, run_id)
        await _page(drafting)
        await _do(drafting, drafting.take, ask.card)
        return await _page(drafting)


@router.post("/{run_id}/deck")
async def build(run_id: str, ask: Build) -> dict[str, Any]:
    async with kept.lock(run_id):
        drafting = await asyncio.to_thread(kept.load, run_id)
        await _do(drafting, drafting.build, ask.spells, ask.lands, ask.by_hand)
        return await _page(drafting)


@router.post("/{run_id}/play")
async def play(run_id: str) -> dict[str, Any]:
    """Deal the next match, or give the one that is on: ``match`` is its id at ``/api/table``."""
    async with kept.lock(run_id):
        drafting = await asyncio.to_thread(kept.load, run_id)
        await _page(drafting)
        if drafting.phase != "play":
            _own(drafting)
            await _deal(drafting)
        return {**await _page(drafting), "match": drafting.match}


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
    await asyncio.to_thread(kept.save, drafting)


def _own(drafting: Drafting) -> None:
    if drafting.run.guest:
        raise HTTPException(status_code=409, detail="Your AI drafts and plays here.")


async def _do(drafting: Drafting, what: Any, *args: Any) -> None:
    _own(drafting)
    try:
        await asyncio.to_thread(what, *args)
    except Refused as why:
        raise HTTPException(status_code=409, detail=str(why))
    await asyncio.to_thread(kept.save, drafting)
