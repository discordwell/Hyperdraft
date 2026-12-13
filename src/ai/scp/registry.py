"""SCP on the ladder (``src.ai.core.bench``): the served decks and the legacy bots.

Caps. PLAN §1.10 sets the turn cap at 1.5 times the longest game measured.
Measured 2026-12-13 with ``scripts.play.scp_tournament.play_game`` (cap 200):
seeds 1000 to 1024, all 24 pairings, each legacy tier on both seats, 600 games
per tier. The longest finished game was 36 half-turns at easy, 44 at medium
and 40 at hard. One medium game never ended (Black-Site Interrogation against
Black Lodge Cell, seed 1014, still running at 200). So ``turns`` is
ceil(1.5 x 44) = 66 half-turns. A legacy bot is called once per half-turn, so
``decisions`` equals ``turns`` and binds only for a port-driven bot.

Bots. ``legacy`` is today's ``hard`` tier, frozen under that name until SCP-8's
swap; ``legacy-medium`` and ``legacy-easy`` are the other tiers. SCP has no
random-legal rung until SCP-6 adds its port.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import random
from collections import Counter
from enum import Enum
from typing import Any

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played
from src.ai.core.fork import game_ids, renumber
from src.ai.scp_adapter import DispatchSCPAIAdapter, SCPAIAdapter
from src.cards.scp import decks as D
from src.engine import scp
from src.engine.game import Game
from src.engine.types import EventType

GAME = "scp"
CAPS = Caps(turns=66, decisions=66)


def _legacy(tier: str):
    return lambda seed, deck: SCPAIAdapter(tier)


BOTS = {"legacy": _legacy("hard"), "legacy-medium": _legacy("medium"), "legacy-easy": _legacy("easy")}


def pairings() -> list[tuple[str, str]]:
    """Each (Foundation deck, Insurgency deck): the Foundation sits in seat 0 and moves first."""
    return [(f, i) for f in D.SCP_FOUNDATION_DECKS for i in D.SCP_INSURGENCY_DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in D.SCP_DECKS[deck][1]()]


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Game:
    """The game ``scp_tournament.play_game`` builds, with one bot per seat.

    The global ``random`` is seeded because today's engine draws its in-game
    choices from it; ``rng_seed`` seeds the state RNG once SCP-3 moves them there.
    """
    random.seed(seed)
    game = Game(mode="scp")
    foundation = game.add_player("Foundation")
    insurgency = game.add_player("Insurgency")
    game.state.rng_seed = seed
    f_identity, f_build = D.SCP_FOUNDATION_DECKS[deck_a]
    i_identity, i_build = D.SCP_INSURGENCY_DECKS[deck_b]
    scp.setup_scp_game(game, foundation, insurgency, foundation_deck=f_build(), insurgency_deck=i_build(),
                       foundation_identity=f_identity, insurgency_identity=i_identity, rng=random.Random(seed))
    tm = game.turn_manager
    tm.set_ai_handler(DispatchSCPAIAdapter({foundation.id: bot_a, insurgency.id: bot_b}))
    tm.set_ai_player(foundation.id)
    tm.set_ai_player(insurgency.id)
    return game


class _Counted:
    """A seat's bot with each ``take_turn`` counted and timed."""

    def __init__(self, bot: Any, seat: int, meter: Meter, calls: list[int]):
        self.bot, self.seat, self.meter, self.calls = bot, seat, meter, calls

    async def take_turn(self, player_id: str, state: Any, game: Game) -> list:
        self.calls[self.seat] += 1
        with self.meter.call(self.seat):
            return await self.bot.take_turn(player_id, state, game)


def play(game: Game, caps: Caps, meter: Meter) -> Played:
    return asyncio.run(_play(game, caps, meter))


async def _play(game: Game, caps: Caps, meter: Meter) -> Played:
    seats = list(game.state.players)
    handler = game.turn_manager.scp_ai_handler
    calls = [0] * len(seats)
    handler.adapters = {pid: _Counted(handler.adapters[pid], seat, meter, calls) for seat, pid in enumerate(seats)}
    turns = 0
    while not game.is_game_over():
        if turns >= caps.turns:
            return Played(None, TURN_CAP, turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, turns, tuple(calls))
        await game.turn_manager.run_turn()
        turns += 1
    wins = [e.payload for e in game.state.event_log if e.type == EventType.SCP_WIN]
    if not wins:
        raise RuntimeError("the SCP game is over with no SCP_WIN event")
    return Played(seats.index(wins[0]["winner"]), wins[0]["reason"], turns, tuple(calls))


def casts(game: Game) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was installed or played (``SCP_INSTALL``)."""
    state = game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        if event.type == EventType.SCP_INSTALL:
            obj = state.objects[event.payload["object_id"]]
            counts[seats.index(obj.owner)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(game: Game) -> list[list[str]]:
    """Per seat: the names of its cards on the board at the end, identity cards left out."""
    state = game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.state.scp_role != "identity":
            names[seats.index(obj.owner)].append(obj.name)
    return [sorted(n) for n in names]


def digest(game: Game) -> str:
    """sha256 of the event log as ``[type name, payload]`` pairs, made plain JSON, with every id renumbered."""
    log = [[event.type.name, _plain(event.payload)] for event in game.state.event_log]
    text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(text.encode("ascii")).hexdigest()


def _plain(value: Any) -> Any:
    """``value`` as JSON: an enum becomes its name, any other non-JSON value its type name."""
    if isinstance(value, Enum):
        return value.name
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {_key(k): _plain(v) for k, v in value.items()}
    return type(value).__name__


def _key(key: Any) -> str:
    plain = _plain(key)
    return plain if isinstance(plain, str) else json.dumps(plain)
