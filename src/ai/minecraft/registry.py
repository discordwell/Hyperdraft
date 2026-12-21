"""Minecraft on the ladder (``src.ai.core.bench``): the 12 starter decks, random-legal and the legacy bot.

Caps. PLAN §1.10 sets the turn cap at 1.5 times the longest game measured. Measured 2026-12-17 through
this registry with no cap in reach, run seed 1: ``bench.run(registry, "legacy", "legacy", 50)`` (100
games over the first 50 of the 144 pairings; 62 ended with an avatar dead and no Bed, 26 with a draw from
an empty library, 12 by oil counters) and ``bench.run(registry, "random", "random", 25)`` (50 games). The
longest game was 83 turns (legacy; the longest random one 51), so ``turns`` is ceil(1.5 x 83) = 125. The
most bot calls in one game (each port decision; each legacy ``take_turn`` and ``choose_blockers``) was
289 (random; 117 in the legacy games), so ``decisions`` is ceil(1.5 x 289) = 434.

Bots.

- ``random`` chooses uniformly among the enabled actions over this file's minimal port (``PORT``), on
  either seat. MC-11's port replaces it.
- ``legacy`` is the served bot, ``MinecraftAIAdapter()``: the server builds it with a difficulty it never
  reads (``modes/mc.py``), and its ``balanced`` preset draws on no RNG, so it takes no seed.

Play, one decision at a time from ``minecraft_legal_actions.start``, each decision answered by its seat:

| Seat's bot | Decision | Answer                                                                        |
|------------|----------|-------------------------------------------------------------------------------|
| port bot   | any      | ``bot.decide(game, decision, PORT)``, then ``apply``; a refusal is an error    |
| legacy     | main     | its whole turn, as ``run_turn`` plays it: ``take_turn`` (it awaits nothing);   |
|            |          | at its ``main`` again (after a port seat's block), ``apply`` of ``end``         |
| legacy     | block    | ``choose_blockers``, then ``apply`` of the block answer                       |

The legacy seats are the turn manager's ``ai_players``, with one dispatcher as its handler that sends
``take_turn`` and ``choose_blockers`` to the seat's bot, so a legacy declaration against a legacy seat is
blocked inside ``declare_attackers``, as the server does. The port seats are ``mc_human_players``, so a
legacy declaration against one waits for its ``block`` decision. A game that ends inside a turn closes
that turn (``end_turn``), as ``run_turn`` does. Every bot call is metered and counted.
"""
from __future__ import annotations

import hashlib
import json
from collections import Counter
from contextlib import nullcontext
from dataclasses import dataclass
from enum import Enum
from typing import Any, Optional

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played, RandomLegal, RefusedAction
from src.ai.core.fork import game_ids, renumber
from src.ai.core.port import Outcome
from src.ai.core.seeds import bot_rng
from src.ai.minecraft_adapter import MinecraftAIAdapter
from src.cards.minecraft import MINECRAFT_STARTER_DECKS
from src.engine import minecraft_legal_actions as A
from src.engine.game import Game
from src.engine.minecraft_turn import run_sync
from src.engine.turn import Phase
from src.engine.types import EventType

GAME = "minecraft"
DECKS = tuple(MINECRAFT_STARTER_DECKS)
CAPS = Caps(turns=125, decisions=434)


class _Port:
    """The least a ladder bot needs, over ``minecraft_legal_actions``: the decision, its legal actions,
    ``apply``, and how a finished game ended. MC-11's ``src/ai/minecraft/port.py`` replaces it."""

    def decision(self, game: Game) -> Optional[A.MCDecision]:
        return A.decision(game)

    def legal(self, game: Game, d: A.MCDecision) -> list[A.MCAction]:
        return A.legal_actions(game, d.seat)

    def apply(self, game: Game, action: A.MCAction) -> A.MCResult:
        return A.apply(game, action)

    def outcome(self, game: Game) -> Optional[Outcome]:
        if not game.is_game_over():
            return None
        return Outcome(game.get_winner(), cause(game), game.state.turn_number)


PORT = _Port()


def cause(game: Game) -> str:
    """How a finished game ended: each loser's reason (``PLAYER_LOSES``), or "draw"."""
    reasons = sorted({str(e.payload.get("reason", "loss")) for e in game.state.event_log
                      if e.type == EventType.PLAYER_LOSES})
    return " and ".join(reasons) or "draw"


BOTS = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "legacy": lambda seed, deck: MinecraftAIAdapter(),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat id. A port bot is kept off the game, so
    no fork copies it; a legacy bot is also the turn manager's handler for its seat (``_Dispatch``)."""

    game: Game
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """The 144 ordered pairings of the starter decks, mirrors included, seat-0 deck first."""
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in MINECRAFT_STARTER_DECKS[deck]()]


def _is_port(bot: Any) -> bool:
    return hasattr(bot, "decide")


class _Dispatch:
    """The turn manager's one handler: each legacy seat's ``take_turn`` and ``choose_blockers`` go to that
    seat's bot, counted in ``calls`` (by seat, every seat of the game) and timed once ``play`` sets the
    meter."""

    def __init__(self, bots: dict[str, Any], seats: list[str]):
        self.bots, self.seats = bots, seats
        self.calls = [0] * len(seats)
        self.meter: Optional[Meter] = None

    def _timed(self, seat: str, kind: str, turn: int):
        k = self.seats.index(seat)
        self.calls[k] += 1
        return self.meter.call(k, kind, turn) if self.meter is not None else nullcontext()

    async def take_turn(self, player_id, state, game):
        with self._timed(player_id, "main", state.turn_number):
            return await self.bots[player_id].take_turn(player_id, state, game)

    def choose_blockers(self, state, defender_id, attackers):
        with self._timed(defender_id, "block", state.turn_number):
            return self.bots[defender_id].choose_blockers(state, defender_id, attackers)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    """The game the server deals (``routes/match.py``'s Minecraft block, then ``modes/mc.py`` and
    ``Game.start_game``), with ``state.rng_seed`` set before any shuffle: two seats, seat 0 with
    ``deck_a`` and seat 1 with ``deck_b``, each library shuffled, the legacy seats in ``ai_players`` with
    the dispatcher as the handler and the port seats in ``mc_human_players``, then
    ``minecraft_legal_actions.start`` (six cards each, every hand kept, the first turn begun). A bot given
    as a function of the seat (a port bot's factory) is called with its seat."""
    game = Game(mode="minecraft")
    game.state.rng_seed = seed
    players = [game.add_player("Player"), game.add_player("AI Opponent")]
    for player, deck in zip(players, (deck_a, deck_b)):
        game.setup_minecraft_player(player, MINECRAFT_STARTER_DECKS[deck]())
        game.shuffle_library(player.id)
    bots = {}
    for player, made in zip(players, (bot_a, bot_b)):
        if not _is_port(made) and not hasattr(made, "take_turn") and callable(made):
            made = made(player.id)
        bots[player.id] = made
    legacy = {pid: bot for pid, bot in bots.items() if not _is_port(bot)}
    for pid in legacy:
        game.set_ai_player(pid)
    if legacy:
        game.turn_manager.set_ai_handler(_Dispatch(legacy, list(bots)))
    game.state.turn_data["mc_human_players"] = [pid for pid, bot in bots.items() if _is_port(bot)]
    A.start(game)
    return Match(game, bots)


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    game, bots = match.game, match.bots
    state, tm = game.state, game.turn_manager
    seats = list(state.players)
    dispatch: Optional[_Dispatch] = tm.minecraft_ai_handler
    calls = dispatch.calls if dispatch is not None else [0] * len(seats)
    if dispatch is not None:
        dispatch.meter = meter
    played_turn: Optional[tuple[str, int]] = None
    while (d := A.decision(game)) is not None:
        if state.turn_number > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, state.turn_number, tuple(calls))
        bot = bots[d.seat]
        if _is_port(bot):
            k = seats.index(d.seat)
            with meter.call(k, d.kind, state.turn_number):
                action = bot.decide(game, d, PORT)
            calls[k] += 1
            result = A.apply(game, action)
            if not result.ok:
                raise RefusedAction(f"{d.seat} chose {action.id} ({action.label}); refused: {result.reason}")
        elif d.kind == "block":
            blocks = dispatch.choose_blockers(state, d.seat, list(state.minecraft_combat.get("attackers") or []))
            _taken(A.apply(game, A.MCAction("block", d.seat, blocks=tuple(blocks.items()))), d)
        elif played_turn != (d.seat, d.turn):
            played_turn = (d.seat, d.turn)
            run_sync(dispatch.take_turn(d.seat, state, game))
        else:
            _taken(A.apply(game, A.MCAction("end", d.seat)), d)
    if tm.turn_state.phase != Phase.ENDING:
        tm.end_turn()
    return _played(game, seats, tuple(calls))


def _taken(result: A.MCResult, d: A.MCDecision) -> None:
    if not result.ok:
        raise RefusedAction(f"the legacy {d.kind} of {d.seat} was refused: {result.reason}")


def _played(game: Game, seats: list[str], calls: tuple[int, ...]) -> Played:
    outcome = PORT.outcome(game)
    if outcome is None:
        raise RuntimeError("the Minecraft game stopped with no decision and no outcome")
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, calls)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played (``MC_MATERIAL_SPEND``, which every
    play emits from the played card)."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        obj = state.objects.get(event.source or "") if event.type == EventType.MC_MATERIAL_SPEND else None
        if obj is not None and obj.owner in seats:
            counts[seats.index(obj.owner)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the cards it owns on the battlefield at the end."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.owner in seats:
            names[seats.index(obj.owner)].append(obj.name)
    return [sorted(n) for n in names]


def digest(match: Match) -> str:
    """sha256 of the event log as ``[type name, payload]`` pairs, made plain JSON, with every id renumbered."""
    game = match.game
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
