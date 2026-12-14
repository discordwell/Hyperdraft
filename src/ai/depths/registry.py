"""Depths on the ladder (``src.ai.core.bench``): the four served fleets, random-legal and the legacy bot.

Caps. PLAN §1.10 sets the turn cap at 1.5 times the longest game measured. Measured 2026-12-14
through this registry with no cap in reach: 100 legacy-against-legacy games (50 pairs over the 16
pairings, run seed 1; 82 ended with a Flagship sunk, 18 with a draw from an empty library) and 32
random-against-random games (16 pairs). The longest legacy game ran 52 turns (each seat's turn
counts one), so ``turns`` is ceil(1.5 x 52) = 78. The most bot calls in one game was 336 (random
against random; 249 in the legacy games), so ``decisions`` is ceil(1.5 x 336) = 504.

Bots, each given ``bot_rng(seed)``.

- ``random`` chooses uniformly among the enabled actions over this file's minimal port (``PORT``),
  on either seat. DEP-10's port replaces it.
- ``legacy`` is today's hard tier, ``DepthsAIAdapter("hard")``, which plays medium; ``legacy-easy``
  is the easy tier.

Play. A game whose bots are all legacy runs as the server runs one: ``run_turn`` with each adapter
as its seat's handler. A game with a port bot is played one decision at a time from
``depths_actions.start``, each decision asked of its seat: a port bot through ``decide`` and
``PORT.apply``; a legacy bot through ``depths_actions.legacy_answer`` and ``apply``, a main move
the engine refuses asked again, as ``run_turn`` asks it, up to ``LEGACY_ASKS_PER_PHASE``.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
from collections import Counter
from dataclasses import dataclass
from enum import Enum
from typing import Any, Optional

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played, RandomLegal, RefusedAction
from src.ai.core.fork import game_ids, renumber
from src.ai.core.port import Outcome, Result
from src.ai.core.seeds import bot_rng
from src.ai.depths_adapter import DepthsAIAdapter
from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths_actions import DepthsAction, DepthsDecision
from src.engine.game import Game
from src.engine.types import CardType, EventType, ZoneType

GAME = "depths"
# The fleets the Draft door serves (``frontend/src/draft/depths.ts``, ``routes/match.py``).
DECKS = ("SUBS_wolfpack", "SUBS_silent_hunter", "SUBS_carrier", "SUBS_deep_strike")
CAPS = Caps(turns=78, decisions=504)
# ``run_turn``'s asks per main phase (``depths_turn._ACTION_LOOP_CAP``).
LEGACY_ASKS_PER_PHASE = 200


class _Port:
    """The least a ladder bot needs, over ``depths_actions``: the decision, its legal actions and
    ``apply``, and how a finished game ended. DEP-10's ``src/ai/depths/port.py`` replaces it."""

    def decision(self, game: Game) -> Optional[DepthsDecision]:
        return A.decision(game)

    def legal(self, game: Game, d: DepthsDecision) -> list[DepthsAction]:
        return A.legal_actions(game, d.seat)

    def apply(self, game: Game, a: DepthsAction) -> Result:
        ok, reason, events = A.apply(game, a)
        return Result(ok, "" if ok else reason, tuple(e.type.name for e in events))

    def outcome(self, game: Game) -> Optional[Outcome]:
        if not game.is_game_over():
            return None
        return Outcome(game.get_winner(), cause(game), game.state.turn_number)


PORT = _Port()


def cause(game: Game) -> str:
    """How a finished game ended, for the loser (both, in a draw): a Flagship sunk, a fleet wiped
    (no Vessel left in play, hand or library) or a draw from an empty library."""
    state = game.state
    causes = []
    for player in state.players.values():
        if not player.has_lost:
            continue
        flagship = depths.get_flagship(player.id, state)
        if flagship is None or flagship.state.damage >= int(flagship.characteristics.toughness or depths.FLAGSHIP_HULL):
            causes.append("Flagship sunk")
        elif depths.count_vessels(player.id, state) == 0:
            causes.append("fleet wiped")
        else:
            causes.append("drew from an empty library")
    return " and ".join(sorted(set(causes))) or "not over"


def _legacy(tier: str):
    return lambda seed, deck: DepthsAIAdapter(tier, rng=bot_rng(seed))


BOTS = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "legacy": _legacy("hard"),
    "legacy-easy": _legacy("easy"),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat id, kept off the game in a game with a
    port bot, so no fork copies them."""

    game: Game
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """The 16 ordered pairings of the served fleets, mirrors included, seat-0 fleet first."""
    return [(a, b) for a in DECKS for b in DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in SUBS_STARTER_DECKS[deck]()]


def _is_port(bot: Any) -> bool:
    return hasattr(bot, "decide")


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    """The game ``setup_game`` deals from ``seed`` (``state.rng_seed``, set before any shuffle), seat 0
    with ``deck_a`` and seat 1 with ``deck_b``, each with a SUBS Flagship. A bot given as a function
    of the seat (a port bot's factory) is called with its seat. In a game whose bots are all legacy,
    each seat's adapter is its handler on the turn manager, as the server wires it."""
    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    game.state.rng_seed = seed
    tm = game.turn_manager
    asyncio.run(tm.setup_game(game, SUBS_STARTER_DECKS[deck_a](), SUBS_STARTER_DECKS[deck_b](),
                              make_subs_flagship("A Flagship"), make_subs_flagship("B Flagship")))
    bots = {}
    for player, made in zip(seats, (bot_a, bot_b)):
        legacy_shaped = hasattr(made, "choose_maneuver_action")
        bots[player.id] = made(player.id) if callable(made) and not legacy_shaped and not _is_port(made) else made
    if not any(_is_port(bot) for bot in bots.values()):
        for pid, bot in bots.items():
            tm.set_ai_handler(bot, pid)
            tm.set_ai_player(pid)
    return Match(game, bots)


class _Counted:
    """A legacy adapter with each ``choose_*`` call counted and timed for its seat."""

    def __init__(self, bot: Any, seat: int, meter: Meter, calls: list[int]):
        self.bot, self.seat, self.meter, self.calls = bot, seat, meter, calls

    def __getattr__(self, name: str) -> Any:
        method = getattr(self.bot, name)
        if not name.startswith("choose_"):
            return method

        def counted(*args):
            self.calls[self.seat] += 1
            with self.meter.call(self.seat):
                return method(*args)
        return counted


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    if any(_is_port(bot) for bot in match.bots.values()):
        return _Driver(match, caps, meter).play()
    return asyncio.run(_play_legacy(match, caps, meter))


async def _play_legacy(match: Match, caps: Caps, meter: Meter) -> Played:
    game = match.game
    tm, seats = game.turn_manager, list(game.state.players)
    calls = [0] * len(seats)
    for k, pid in enumerate(seats):
        tm.set_ai_handler(_Counted(match.bots[pid], k, meter, calls), pid)
    while not game.is_game_over():
        if game.state.turn_number >= caps.turns:
            return Played(None, TURN_CAP, game.state.turn_number, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, game.state.turn_number, tuple(calls))
        await tm.run_turn()
    return _played(game, seats, calls)


def _played(game: Game, seats: list[str], calls: list[int]) -> Played:
    winner = game.get_winner()
    return Played(None if winner is None else seats.index(winner), cause(game), game.state.turn_number, tuple(calls))


class _Driver:
    """One game with a port bot, a decision at a time; each decision answered by the seat that owes it.

    | Seat's bot | Answer                                                                          |
    |------------|---------------------------------------------------------------------------------|
    | port bot   | ``bot.decide(game, decision, PORT)``, then ``PORT.apply``; a refusal is an error |
    | legacy     | ``depths_actions.legacy_answer``, then ``apply``; a refused main move is asked   |
    |            | again (``run_turn``'s no-op), up to ``LEGACY_ASKS_PER_PHASE`` per main phase     |
    """

    def __init__(self, match: Match, caps: Caps, meter: Meter):
        self.game, self.bots, self.caps, self.meter = match.game, match.bots, caps, meter
        self.seats = list(self.game.state.players)
        self.calls = [0] * len(self.seats)
        self.asks: Counter = Counter()

    def _ask(self, d: DepthsDecision) -> list[DepthsAction]:
        k, bot = self.seats.index(d.seat), self.bots[d.seat]
        self.calls[k] += 1
        with self.meter.call(k):
            if _is_port(bot):
                return [bot.decide(self.game, d, PORT)]
            return A.legacy_answer(self.game, bot, d)

    def play(self) -> Played:
        game = self.game
        A.start(game)
        while (d := A.decision(game)) is not None:
            if game.state.turn_number > self.caps.turns:
                return Played(None, TURN_CAP, self.caps.turns, tuple(self.calls))
            if sum(self.calls) >= self.caps.decisions:
                return Played(None, DECISION_CAP, game.state.turn_number, tuple(self.calls))
            actions = self._ask(d)
            if _is_port(self.bots[d.seat]):
                result = PORT.apply(game, actions[0])
                if not result.ok:
                    raise RefusedAction(f"{d.seat} chose {actions[0].id} ({actions[0].label}); refused: {result.reason}")
                continue
            if d.kind == A.MAIN:
                key = (game.state.turn_number, d.phase)
                self.asks[key] += 1
                if self.asks[key] > LEGACY_ASKS_PER_PHASE:
                    actions = [DepthsAction("end_phase", d.seat)]
            for action in actions:
                A.apply(game, action)
        return _played(game, self.seats, self.calls)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played: cast (``SPELL_CAST``), or
    deployed, laid or attached (from the hand to the battlefield)."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    spells = {CardType.INSTANT, CardType.SORCERY, CardType.ENCHANTMENT}
    for event in state.event_log:
        obj = state.objects.get(event.payload.get("object_id")) if isinstance(event.payload.get("object_id"), str) else None
        if obj is None or obj.owner not in seats:
            continue
        cast = event.type == EventType.SPELL_CAST
        put = (event.type == EventType.ZONE_CHANGE and event.payload.get("from_zone_type") == ZoneType.HAND
               and event.payload.get("to_zone_type") == ZoneType.BATTLEFIELD
               and not obj.characteristics.types & spells)
        if cast or put:
            counts[seats.index(obj.owner)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of its cards on the battlefield at the end, the Flagship left out."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.owner in seats and "Flagship" not in obj.characteristics.subtypes:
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
        return {str(_plain(k)): _plain(v) for k, v in value.items()}
    return type(value).__name__
