"""The card games' table over HTTP. The client reads steps from the last one it has seen; nothing is pushed.

``GET /api/table/{id}?since=N&wait=S`` answers at once when there is something after step N, and otherwise holds the
request up to S seconds until there is. That one request is the reload, the reconnect and the opponent's turn arriving
a move at a time. Every answer to a move is the same page, so there is one shape to read (``Page``).
"""
from __future__ import annotations

import asyncio
import dataclasses
import logging
import random
import time
import uuid
from typing import Any, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from src.table import store
from src.table.game import GAME_IDS, LEVELS, Setup, TableGame, table_game
from src.table.match import Match, Stale

log = logging.getLogger(__name__)
router = APIRouter(prefix="/table", tags=["table"])

IDLE_S = 3600.0  # a match nobody has asked about for an hour leaves memory; it is on disk
MAX_WAIT_S = 25.0


class Seated:
    """A match in memory, the task that plays the bot, and whoever waits for the next step."""

    def __init__(self, match: Match):
        self.match = match
        self.lock = asyncio.Lock()
        self.news = asyncio.Event()
        self.driver: Optional[asyncio.Task] = None
        self.asked = time.monotonic()

    def tell(self) -> None:
        self.news.set()
        self.news = asyncio.Event()

    def drive(self) -> None:
        """Let the bot play while it is its move, one step at a time, off the event loop."""
        if self.match.turn_of == "foe" and (self.driver is None or self.driver.done()):
            self.driver = asyncio.create_task(self._drive())

    @property
    def thinking(self) -> bool:
        return self.driver is not None and not self.driver.done()

    async def _drive(self) -> None:
        try:
            while await asyncio.to_thread(self.match.foe_step):
                self.tell()
        except Exception:
            log.exception("the bot's turn broke in match %s", self.match.id)
        finally:
            await asyncio.to_thread(store.save, self.match)
            asyncio.get_running_loop().call_soon(self.tell)


_seated: dict[str, Seated] = {}


async def _at(match_id: str) -> Seated:
    seated = _seated.get(match_id)
    if seated is None:
        try:
            match = await asyncio.to_thread(store.load, match_id)
        except Stale:
            raise HTTPException(status_code=410, detail="The rules have changed since this match began.")
        if match is None:
            raise HTTPException(status_code=404, detail="This match is over and gone.")
        seated = _seated.setdefault(match_id, Seated(match))
        seated.drive()
    seated.asked = time.monotonic()
    return seated


def _forget_idle() -> None:
    now = time.monotonic()
    for match_id, seated in list(_seated.items()):
        if now - seated.asked > IDLE_S and not seated.thinking:
            del _seated[match_id]


async def _page(seated: Seated, since: int) -> dict[str, Any]:
    match = seated.match
    mine = match.turn_of == "you" and not seated.thinking
    moves = await asyncio.to_thread(match.legal) if mine else []
    over = match.ended
    return {
        "id": match.id,
        "game": match.setup.game,
        "level": match.setup.level,
        "decks": _decks_of(match),
        "last": len(match.steps) - 1,
        "steps": [dataclasses.asdict(s) for s in match.steps[max(0, since + 1):]],
        "turn": None if over else ("you" if mine else "foe"),
        "ask": match.ask() if mine else None,
        "moves": [_move(a) for a in moves],
        "undo": {"can": mine and match.undo_refusal is None, "why": match.undo_refusal},
        "over": None if over is None else {
            "won": None if over.winner is None else over.winner == match.you, "cause": over.cause, "turns": over.turns},
    }


def _decks_of(match: Match) -> dict[str, Any]:
    names = {d.id: d for d in match.rules.decks()}
    you = match.setup.you or 0
    return {who: dataclasses.asdict(names[deck]) if (deck := match.setup.decks[seat]) in names else {"id": deck, "name": deck}
            for who, seat in (("you", you), ("foe", 1 - you))}


def _move(a: Any) -> dict[str, Any]:
    return {"id": a.id, "label": a.label, "kind": a.kind, "source": a.source, "targets": list(a.targets),
            "modes": list(a.modes), "placement": a.placement, "x": a.x, "why_not": a.disabled_reason, "chance": a.chance,
            "attackers": list(a.attackers), "blocks": [list(b) for b in a.blocks]}


class Open(BaseModel):
    game: str
    deck: Optional[str] = None  # None: the game's even first match
    foe_deck: Optional[str] = None
    level: str = "hard"
    seed: Optional[int] = None
    options: dict[str, Any] = Field(default_factory=dict)


class Move(BaseModel):
    move: str
    at: int  # the last step the client has seen


class At(BaseModel):
    at: int = -1


@router.get("/games")
async def games() -> dict[str, Any]:
    """Every game on the table, its decks and the pair a newcomer is dealt."""
    listed = []
    for game_id in GAME_IDS:
        rules = await asyncio.to_thread(table_game, game_id)
        if rules is not None:
            you, foe = rules.first_match()
            listed.append({"id": rules.id, "name": rules.name, "decks": [dataclasses.asdict(d) for d in rules.decks()],
                           "first": {"you": you, "foe": foe}, "levels": list(LEVELS)})
    return {"games": listed}


@router.post("")
async def open_match(ask: Open) -> dict[str, Any]:
    rules = await asyncio.to_thread(table_game, ask.game)
    if rules is None:
        raise HTTPException(status_code=404, detail=f"There is no table for {ask.game}.")
    if ask.level not in LEVELS:
        raise HTTPException(status_code=400, detail=f"The levels are {' and '.join(LEVELS)}.")
    known = {d.id: d for d in rules.decks()}
    first_you, first_foe = rules.first_match()
    you = ask.deck or first_you
    foe = ask.foe_deck or (first_foe if ask.deck is None else _someone(rules, you, first_you, first_foe))
    for deck in (you, foe):
        if deck not in known:
            raise HTTPException(status_code=400, detail=f"There is no deck called {deck}.")
    if rules.seat_for(you) is not None and rules.seat_for(you) == rules.seat_for(foe):
        raise HTTPException(status_code=400, detail="Both decks play the same side.")
    return await _deal(rules, you, foe, ask.level, ask.options, ask.seed)


async def _deal(rules: TableGame, you: str, foe: str, level: str, options: dict[str, Any], seed: Optional[int] = None) -> dict[str, Any]:
    """Open a match: the person in the seat their deck needs, or in either by the toss."""
    mine, theirs = rules.seat_for(you), rules.seat_for(foe)
    seed = seed if seed is not None else random.SystemRandom().getrandbits(31)
    seat = mine if mine is not None else (1 - theirs if theirs is not None else seed % 2)
    setup = Setup(rules.id, (you, foe) if seat == 0 else (foe, you), seat, level, seed, options)
    match = await asyncio.to_thread(Match, uuid.uuid4().hex[:16], setup)
    _forget_idle()
    seated = _seated[match.id] = Seated(match)
    await asyncio.to_thread(store.save, match)
    seated.drive()
    return await _page(seated, -1)


def _someone(rules: Any, you: str, *preferred: str) -> str:
    """An opponent for a deck the person picked: one of the first match's two if it may sit across, else any that may."""
    side = rules.seat_for(you)
    others = [d.id for d in rules.decks() if d.id != you and (side is None or rules.seat_for(d.id) != side)]
    return next((d for d in preferred if d in others), others[0] if others else you)


@router.get("/{match_id}")
async def look(match_id: str, since: int = -1, wait: float = 0.0) -> dict[str, Any]:
    seated = await _at(match_id)
    deadline = time.monotonic() + min(max(wait, 0.0), MAX_WAIT_S)
    while len(seated.match.steps) - 1 <= since and seated.thinking and (left := deadline - time.monotonic()) > 0:
        try:
            await asyncio.wait_for(seated.news.wait(), left)
        except asyncio.TimeoutError:
            break
    return await _page(seated, since)


@router.post("/{match_id}/move")
async def move(match_id: str, ask: Move) -> dict[str, Any]:
    """Make a move. ``refused`` holds the reason when it was not made; ``late`` that the client was behind."""
    seated = await _at(match_id)
    async with seated.lock:
        late = seated.thinking or ask.at != len(seated.match.steps) - 1
        refused = None
        if not late:
            try:
                refused = await asyncio.to_thread(seated.match.act, ask.move)
            except Stale:
                late = True
            await asyncio.to_thread(store.save, seated.match)
            seated.tell()
            seated.drive()
        return {**await _page(seated, ask.at), "refused": refused, "late": late}


@router.post("/{match_id}/preview")
async def preview(match_id: str, ask: Move) -> dict[str, Any]:
    seated = await _at(match_id)
    async with seated.lock:
        if seated.thinking or ask.at != len(seated.match.steps) - 1:
            return {"ok": False, "reason": "late"}
        try:
            return await asyncio.to_thread(seated.match.preview, ask.move)
        except Stale:
            return {"ok": False, "reason": "late"}


@router.post("/{match_id}/undo")
async def undo(match_id: str, ask: At) -> dict[str, Any]:
    seated = await _at(match_id)
    async with seated.lock:
        refused = "Not now" if seated.thinking else await asyncio.to_thread(seated.match.undo)
        await asyncio.to_thread(store.save, seated.match)
        return {**await _page(seated, ask.at), "refused": refused}


@router.post("/{match_id}/again")
async def again(match_id: str) -> dict[str, Any]:
    """A rematch: the same decks, level and options, dealt anew."""
    was = (await _at(match_id)).match
    you = was.setup.you or 0
    return await _deal(was.rules, was.setup.decks[you], was.setup.decks[1 - you], was.setup.level, was.setup.options)


@router.post("/{match_id}/concede")
async def concede(match_id: str, ask: At) -> dict[str, Any]:
    seated = await _at(match_id)
    await asyncio.to_thread(seated.match.concede)
    await asyncio.to_thread(store.save, seated.match)
    seated.tell()
    return await _page(seated, ask.at)
