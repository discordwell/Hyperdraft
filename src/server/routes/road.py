"""The road over HTTP (``src/table/road.py``): set out with a deck, choose whom to meet, play, take cards out of the beaten deck, go on.

Its matches are ordinary ones of the table (``/api/table``) that carry the road's id. Every answer is the same page."""
from __future__ import annotations

import asyncio
import random
import uuid
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from src.server.openings import counted
from src.server.quiet import touched
from src.server.routes import table
from src.server.runs import Runs
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table.road import Refused, Road, Walk

router = APIRouter(prefix="/road", tags=["road"], dependencies=[Depends(touched)])


def _stand(told: dict[str, Any]) -> Walk:
    road = Road.of(told)
    return Walk(road, table_game(road.game))


kept: "Runs[Walk]" = Runs("roads", _stand, gone="This road is over and gone.", changed="The cards have changed since this road began.")


class Begin(BaseModel):
    game: str
    deck: str
    seed: Optional[int] = None


class Play(BaseModel):
    foe: int  # which of the two
    level: Optional[Literal["regular", "hard"]] = None  # said with the first match
    at: int  # the stop the client sees: a second press deals no second match


class Take(BaseModel):
    swaps: list[tuple[str, str]] = Field(max_length=20)  # (the card taken, the one given up for it)
    at: int


async def _settled(id: str) -> Walk:
    walk = await asyncio.to_thread(kept.load, id)

    await kept.settle(walk, lambda seated: walk.struck(walk.way.won_by(seated.match.steps[-1].board) or _last_blow(seated.match)))
    return walk


def _last_blow(match: Match) -> Optional[str]:
    """The name of the person's card that made the last move of the match, if one did."""
    steps = match.steps
    last = next((n for n in range(len(steps) - 1, 0, -1) if steps[n].source), 0)
    if steps[last].by != "you":
        return None
    boards = (steps[last].board, steps[last - 1].board)  # it may have left the table with its own blow
    return next((card["name"] for board in boards if (card := board["cards"].get(steps[last].source))), None)


async def _page(walk: Walk) -> dict[str, Any]:
    return await asyncio.to_thread(walk.page)


@router.post("", dependencies=[Depends(counted)])
async def begin(ask: Begin) -> dict[str, Any]:
    rules = await asyncio.to_thread(table_game, ask.game)
    if rules is None or rules.way is None:
        raise HTTPException(status_code=404, detail=f"There is no road for {ask.game[:80]}.")
    if ask.deck not in {d.id for d in rules.decks()}:
        raise HTTPException(status_code=400, detail=f"There is no deck called {ask.deck[:80]}.")
    seed = ask.seed if ask.seed is not None else random.SystemRandom().getrandbits(31)
    walk = await asyncio.to_thread(Walk, Road(id=uuid.uuid4().hex[:16], seed=seed, game=ask.game, deck=ask.deck), rules)
    kept.keep_open(walk)
    await asyncio.to_thread(kept.save, walk)
    return await _page(walk)


@router.get("/{id}")
async def look(id: str) -> dict[str, Any]:
    async with kept.lock(id):
        return await _page(await _settled(id))


@router.post("/{id}/take")
async def take(id: str, ask: Take) -> dict[str, Any]:
    """The cards taken out of the beaten deck, all at once: from here the road goes on."""
    async with kept.lock(id):
        walk = await _settled(id)
        if ask.at == len(walk.run.stops):
            try:
                await asyncio.to_thread(walk.take, ask.swaps)
            except Refused as why:
                raise HTTPException(status_code=409, detail=str(why))
            await asyncio.to_thread(kept.save, walk)
        return await _page(walk)


@router.post("/{id}/play", dependencies=[Depends(counted)])
async def play(id: str, ask: Play) -> dict[str, Any]:
    """Deal the match against one of the two, or give the one that is on: ``match`` is its id at ``/api/table``."""
    async with kept.lock(id):
        walk = await _settled(id)
        if walk.phase != "play":
            if ask.at != len(walk.run.stops):
                raise HTTPException(status_code=409, detail="The road has gone on since.")
            try:
                due = await asyncio.to_thread(walk.next_match, ask.foe, ask.level)
            except Refused as why:
                raise HTTPException(status_code=409, detail=str(why))
            you = due["you"]
            decks, lists = (pair if you == 0 else pair[::-1] for pair in (due["decks"], due["lists"]))
            dealt = await table.deal(Setup(walk.run.game, decks, you, walk.run.level, due["seed"], {"lists": lists, "run": id}))
            walk.began(ask.foe, dealt.match.id)
            await asyncio.to_thread(kept.save, walk)
        return {**await _page(walk), "match": walk.match}
