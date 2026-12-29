"""The card games' table over HTTP. The client reads steps from the last one it has seen; nothing is pushed.

``GET /api/table/{id}?since=N&wait=S`` answers at once when there is something after step N, and otherwise holds the
request up to S seconds until there is. That one request is the reload, the reconnect and the opponent's turn arriving
a move at a time. Every answer to a move is the same page, so there is one shape to read (``Page``).

Across from the person sits a bot of ours or an AI from outside (``src/server/guests.py`` is its way in).
"""
from __future__ import annotations

import asyncio
import dataclasses
import logging
import random
import time
import uuid
from typing import Any, Callable, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from src.server import dearest
from src.server.openings import counted
from src.server.quiet import quiet_s, touched
from src.table import store
from src.table.game import GAME_IDS, LEVELS, Setup, table_game
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match, Stale

log = logging.getLogger(__name__)
router = APIRouter(prefix="/table", tags=["table"], dependencies=[Depends(touched)])

IDLE_S = 3600.0  # a match nobody has asked about for an hour leaves memory; it is on disk
SEATED_MOST = 500  # matches in memory; beyond it those nobody has asked about for ``QUIET_S`` go too, the longest first
QUIET_S = 90.0  # longer than any one request holds a match
MAX_WAIT_S = 25.0
LATER = "This cannot be read just now. Try again in a moment."  # said when the disk does not answer


class Seated:
    """A match in memory, the task that plays the bot, the guest if one sits here, and whoever waits for the next step.

    ``now`` is the match as it was last written to the disk, and all a page is ever told: a restart forgets no step that
    somebody has seen."""

    def __init__(self, match: Match, guest: Optional[Guest] = None):
        self.match = match
        self.now = match.now
        self.guest = Seat(match, guest) if guest is not None else None
        self.lock = asyncio.Lock()
        self.news = asyncio.Event()
        self.driver: Optional[asyncio.Task] = None
        self.asked = time.monotonic()

    def tell(self) -> None:
        self.news.set()
        self.news = asyncio.Event()

    def drive(self) -> None:
        """Let the bot play while it is its move, one step at a time, off the event loop."""
        if self.match.bot_to_move and (self.driver is None or self.driver.done()):
            self.driver = asyncio.create_task(self._drive())

    async def go_on(self) -> None:
        """Somebody has moved: tell it, and let the bot answer."""
        self.tell()
        self.drive()

    @property
    def thinking(self) -> bool:
        return self.driver is not None and not self.driver.done()

    async def _drive(self) -> None:
        broke = 0
        try:
            while self.match.bot_to_move:
                try:
                    await asyncio.to_thread(self.match.foe_step)
                    broke = 0
                except Exception:
                    log.exception("the bot's turn broke in match %s", self.match.id)
                    if (broke := broke + 1) == 2:  # the same again
                        await asyncio.to_thread(self.match.break_off)
                await self.save()
                self.tell()
        finally:  # whatever happened, nobody goes on waiting
            asyncio.get_running_loop().call_soon(self.tell)

    async def save(self) -> None:
        """Write the match down; from then on it may be told. Whatever goes wrong with that holds nobody up."""
        try:
            now = await asyncio.to_thread(store.save, self.match, None, self.guest.guest.kept() if self.guest else None)
        except Exception:
            log.exception("match %s could not be written down", self.match.id)
            now = self.match.now
        if now.n >= self.now.n:  # two may save at once and return in any order
            self.now = now

    async def until(self, ready: Callable[[], bool], seconds: float) -> None:
        """Wait for something to happen that makes ``ready`` true, at most so long."""
        deadline = time.monotonic() + seconds
        while not ready() and (left := deadline - time.monotonic()) > 0:
            try:
                await asyncio.wait_for(self.news.wait(), left)
            except asyncio.TimeoutError:
                break


_seated: dict[str, Seated] = {}
_opening: dict[str, asyncio.Task] = {}  # matches being taken up again: whoever else asks meanwhile waits for the same one


async def _at(match_id: str) -> Seated:
    seated = _seated.get(match_id)
    if seated is None:
        opening = _opening.get(match_id)
        if opening is None:
            opening = _opening[match_id] = asyncio.create_task(_open(match_id))
            opening.add_done_callback(lambda _: _opening.pop(match_id, None))
        try:
            seated = await asyncio.shield(opening)
        except Stale:
            raise HTTPException(status_code=410, detail="The game has changed too much for this match to go on.")
        except OSError:
            log.exception("match %s could not be read", match_id)
            raise HTTPException(status_code=503, detail=LATER)
        if seated is None:
            raise HTTPException(status_code=404, detail="This match is over and gone.")
    seated.asked = time.monotonic()
    return seated


async def _open(match_id: str) -> Optional[Seated]:
    """Take a match up again from the disk."""
    kept = await asyncio.to_thread(store.load, match_id)
    if kept is None:
        return None
    match, guest = kept
    seated = Seated(match, Guest.of(guest, played=_guest_played(match)) if guest else None)
    await seated.save()  # as today's rules have it, before anybody is told
    _seated[match_id] = seated
    seated.drive()
    _forget_idle()
    store.sweep_now_and_then()
    return seated


def _guest_played(match: Match) -> bool:
    """A draft's match is dealt when its guest asks for it."""
    return bool(match.setup.options.get("run")) or any(s.by == match.side(match.guest) for s in match.now.seen[match.you])


def _forget_idle() -> None:
    now, over = time.monotonic(), len(_seated) - SEATED_MOST
    for n, (match_id, seated) in enumerate(sorted(_seated.items(), key=lambda one: one[1].asked)):
        if now - seated.asked > (QUIET_S if n < over else IDLE_S) and not seated.thinking:
            del _seated[match_id]


def _owed(seated: Seated) -> bool:
    """The person at the page is to move."""
    return seated.now.mover == seated.match.you and not seated.thinking and not watched(seated)


def _page(seated: Seated, since: int) -> dict[str, Any]:
    """The match as it stands: all of it out of one ``now``, for a move may land while this is written."""
    match, now = seated.match, seated.now
    mine = _owed(seated)
    steps, over = now.seen[match.you], now.ended
    return {
        "id": match.id,
        "game": match.setup.game,
        "level": match.setup.level,
        "decks": _decks_of(match),
        "run": match.setup.options.get("run"),  # the draft or the road this match belongs to
        "last": len(steps) - 1,
        "steps": [dataclasses.asdict(s) for s in steps[max(0, since + 1):]],
        "turn": None if over else ("you" if mine else "foe"),  # in a watched match nobody here is to move
        "watch": watched(seated),
        "moving": match.side(now.mover),
        "guest": _guest(seated),
        "ask": match.rules.hand.decision(now.game).kind if mine else None,
        "moves": [_move(a) for a in now.moves] if mine else [],
        "undo": {"can": mine and now.undo_refusal is None, "why": now.undo_refusal},
        "over": None if over is None else {
            "won": None if over.winner is None else over.winner == match.you, "cause": over.cause, "turns": over.turns,
            "broke": match.broke},
        "dearest": _lost_here(seated),  # there may be a turn to name (``dearest_turn``)
    }


def _lost_here(seated: Seated) -> bool:
    """The match is over, and the person at the page has lost it in a game that names the turn that cost it."""
    return not watched(seated) and dearest.loser(seated.match) == seated.match.you


def _guest(seated: Seated) -> Optional[dict[str, Any]]:
    """The AI's seat as the page shows it: which side, the code that opens it, its name once it has sat down."""
    if seated.guest is None:
        return None
    return {"side": "you" if seated.guest.seat == seated.match.you else "foe", **seated.guest.guest.shown()}


def _decks_of(match: Match) -> dict[str, Any]:
    names = {d.id: d for d in match.rules.decks()}
    you = match.seats.index(match.you)
    called = match.setup.options.get("called") or (None, None)      # an opponent with a name of its own (the draft's)
    decks = {who: dataclasses.asdict(names[deck]) if (deck := match.setup.decks[seat]) in names else {"id": deck, "name": deck}
             for who, seat in (("you", you), ("foe", 1 - you))}
    return {who: {**deck, "name": called[seat] or deck["name"]} for (who, deck), seat in zip(decks.items(), (you, 1 - you))}


def _move(a: Any) -> dict[str, Any]:
    return {"id": a.id, "label": a.label, "kind": a.kind, "source": a.source, "targets": list(a.targets),
            "modes": list(a.modes), "placement": a.placement, "x": a.x, "why_not": a.disabled_reason, "chance": a.chance,
            "attackers": list(a.attackers), "blocks": [list(b) for b in a.blocks]}


class Open(BaseModel):
    game: str
    deck: Optional[str] = None  # None: the game's even first match
    foe_deck: Optional[str] = None
    level: str = "hard"
    guest: Optional[Literal["you", "foe"]] = None  # the side an AI from outside plays; on "you" the page watches it
    seed: Optional[int] = None


class Move(BaseModel):
    move: str
    at: int  # the last step the client has seen
    line: Optional[list[str]] = None  # the moves it begins, itself first, that nobody has been told would lose the match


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
                           "first": {"you": you, "foe": foe}, "levels": list(LEVELS), "road": rules.way is not None})
    return {"games": listed}


@router.post("", dependencies=[Depends(counted)])
async def open_match(ask: Open) -> dict[str, Any]:
    return _page(await seat(ask), -1)


async def seat(ask: Open, options: Optional[dict[str, Any]] = None) -> Seated:
    """Open a match as asked: the decks named or fitting ones, each in the seat it needs or by the toss."""
    rules = await asyncio.to_thread(table_game, ask.game)
    if rules is None:
        raise HTTPException(status_code=404, detail=f"There is no table for {ask.game[:80]}.")
    if ask.level not in LEVELS:
        raise HTTPException(status_code=400, detail=f"The levels are {' and '.join(LEVELS)}.")
    known = {d.id for d in rules.decks()}
    for deck in (ask.deck, ask.foe_deck):
        if deck and deck not in known:
            raise HTTPException(status_code=400, detail=f"There is no deck called {deck[:80]}.")
    first_you, first_foe = rules.first_match()
    if ask.foe_deck and not ask.deck:
        you = _someone(rules, ask.foe_deck, first_you, first_foe)
    else:
        you = ask.deck or first_you
    seed = ask.seed if ask.seed is not None else random.SystemRandom().getrandbits(31)
    answers = next(d.answers for d in rules.decks() if d.id == you) if ask.level == "hard" else ()
    foe = ask.foe_deck or (answers[seed // 2 % len(answers)] if answers else _someone(rules, you, first_you, first_foe) if ask.deck else first_foe)  # the seat goes by the seed's last bit
    mine, theirs = rules.seat_for(you), rules.seat_for(foe)
    if mine is not None and mine == theirs:
        raise HTTPException(status_code=400, detail="Both decks play the same side.")
    at = mine if mine is not None else (1 - theirs if theirs is not None else seed % 2)
    setup = Setup(ask.game, (you, foe) if at == 0 else (foe, you), None if ask.guest == "you" else at, ask.level, seed,
                  options or {}, None if ask.guest is None else at if ask.guest == "you" else 1 - at)
    return await deal(setup)


async def deal(setup: Setup, guest: Optional[Guest] = None) -> Seated:
    """Open the match of a whole setup (a draft's match brings its own lists, and the guest who drafted them)."""
    match = await asyncio.to_thread(Match, uuid.uuid4().hex[:16], setup)
    _forget_idle()
    store.sweep_now_and_then()
    seated = _seated[match.id] = Seated(match, None if setup.guest is None else guest or Guest(new_code()))
    await seated.save()
    seated.drive()
    return seated


def watched(seated: Seated) -> bool:
    """Nobody at this match's page moves in it: the side it shows is a guest's."""
    return seated.match.setup.you is None


def _someone(rules: Any, you: str, *preferred: str) -> str:
    """An opponent for a deck the person picked: one of the first match's two if it may sit across, else any that may."""
    side = rules.seat_for(you)
    others = [d.id for d in rules.decks() if d.id != you and (side is None or rules.seat_for(d.id) != side)]
    return next((d for d in preferred if d in others), others[0] if others else you)


@router.get("/quiet")
async def quiet() -> dict[str, int]:
    """The seconds since a person last did something at a table or in the draft."""
    return {"quiet_s": quiet_s()}


@router.get("/{match_id}")
async def look(match_id: str, since: int = -1, wait: float = 0.0) -> dict[str, Any]:
    seated = await _at(match_id)
    match, sat = seated.match, seated.guest and seated.guest.guest.name
    empty = seated.guest is not None and sat is None

    def news() -> bool:  # a step, the guest sitting down, or the move coming back to the person who asks
        return len(seated.now.seen[match.you]) - 1 > since or (bool(seated.guest.guest.name) if empty else _owed(seated))

    if (empty or not _owed(seated)) and seated.now.ended is None:
        await seated.until(news, min(max(wait, 0.0), MAX_WAIT_S))
    return _page(seated, since)


@router.get("/{match_id}/dearest")
async def dearest_turn(match_id: str, request: Request, wait: float = 0.0) -> dict[str, Any]:
    """The turn that cost the person at the page a match they have lost, and the better way to play it; ``look`` is None where none stands out. While it
    is still being worked out ``ready`` is false, after at most ``wait`` seconds. Nothing is ever said of a match that runs."""
    seated = await _at(match_id)
    if seated.match.ended is None:
        raise HTTPException(status_code=403, detail="The match is not over.")
    if not _lost_here(seated):
        return {"ready": True, "look": None}
    ready, look = await dearest.look_back(seated.match, min(wait, MAX_WAIT_S), request.is_disconnected)
    return {"ready": ready, "look": look and {k: v for k, v in look.items() if k != "told"}}


@router.post("/{match_id}/move")
async def move(match_id: str, ask: Move) -> dict[str, Any]:
    """Make a move. ``refused`` holds the reason when it was not made; ``late`` that the client was behind; ``loses`` that
    it was not made because its ``line`` ends in the mover's defeat: sent without one, it is made."""
    seated = await _at(match_id)
    async with seated.lock:
        late = seated.thinking or watched(seated) or ask.at != len(seated.match.steps) - 1
        refused = None
        if not late:
            try:
                if ask.line and await asyncio.to_thread(seated.match.loses, ask.line):
                    return {**_page(seated, ask.at), "refused": None, "late": False, "loses": True}
                refused = await asyncio.to_thread(seated.match.act, ask.move)
            except Stale:
                late = True
            await seated.save()
            seated.tell()
            seated.drive()
        return {**_page(seated, ask.at), "refused": refused, "late": late, "loses": False}


@router.post("/{match_id}/preview")
async def preview(match_id: str, ask: Move) -> dict[str, Any]:
    seated = await _at(match_id)
    async with seated.lock:
        if seated.thinking or watched(seated) or ask.at != len(seated.match.steps) - 1:
            return {"ok": False, "reason": "late"}
        try:
            return await asyncio.to_thread(seated.match.preview, ask.move)
        except Stale:
            return {"ok": False, "reason": "late"}


@router.post("/{match_id}/undo")
async def undo(match_id: str, ask: At) -> dict[str, Any]:
    """Take the last move back, once for each step it is asked at: a page that heard no answer asks again."""
    seated = await _at(match_id)
    async with seated.lock:
        late = ask.at != len(seated.match.steps) - 1
        refused = None if late else "Not now" if seated.thinking or watched(seated) else await asyncio.to_thread(seated.match.undo)
        if refused is None and not late:
            await seated.save()
            seated.tell()
        return {**_page(seated, ask.at), "refused": refused, "late": late}


@router.post("/{match_id}/again", dependencies=[Depends(counted)])
async def again(match_id: str) -> dict[str, Any]:
    """A rematch: the same decks, level and options, dealt anew."""
    try:
        was = await asyncio.to_thread(store.setup_of, match_id)
    except Stale:
        was = None
    except OSError:
        raise HTTPException(status_code=503, detail=LATER)
    if was is None:
        raise HTTPException(status_code=404, detail="This match is over and gone.")
    if run := was.options.get("run"):  # its decks belong to a draft or a road, which deals its matches itself
        return {"game": was.game, "run": run}
    rules = await asyncio.to_thread(table_game, was.game)
    side = next((s for s in (was.you, was.guest) if s is not None), 0)
    known = {d.id for d in rules.decks()} if rules else set()
    you, foe = (deck if deck in known else None for deck in (was.decks[side], was.decks[1 - side]))
    guest = None if was.guest is None else "foe" if was.you is not None else "you"
    return _page(await seat(Open(game=was.game, deck=you, foe_deck=foe, level=was.level, guest=guest), was.options), -1)


@router.post("/{match_id}/concede")
async def concede(match_id: str, ask: At) -> dict[str, Any]:
    seated = await _at(match_id)
    if watched(seated):
        raise HTTPException(status_code=403, detail="You are watching this match.")
    await asyncio.to_thread(seated.match.concede)
    await seated.save()
    seated.tell()
    return _page(seated, ask.at)
