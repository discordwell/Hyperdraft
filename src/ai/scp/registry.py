"""SCP on the ladder (``src.ai.core.bench``): the served decks, the legacy bots and the new ones.

Caps. PLAN §1.10 sets the turn cap at 1.5 times the longest game measured.
Measured 2026-12-13 with ``scripts.play.scp_tournament.play_game`` (cap 200):
seeds 1000 to 1024, all 24 pairings, each legacy tier on both seats, 600 games
per tier. The longest finished game was 36 half-turns at easy, 44 at medium
and 40 at hard. One medium game never ended (Black-Site Interrogation against
Black Lodge Cell, seed 1014, still running at 200). So ``turns`` is
ceil(1.5 x 44) = 66 half-turns. ``decisions`` counts bot calls: one ``take_turn``
per half-turn in an all-legacy game, which never reaches it; in a game with a
port bot, one call per port decision and per legacy ``act``. The most calls in
one game: 381 over SCP-6's step-9 runs (2026-12-13; 24 pairs each of hard
against random, regular against legacy and hard against legacy, the new bot on
the Foundation only, and 20 pairs of random against random), and 364 over
SCP-7's tuning runs (2026-12-14, run seed 101; 24 pairs of hard against legacy,
24 of regular-foundation against legacy, 14 of hard against random with the new
bot on both factions), each a game drawn at the turn cap. ``decisions`` is
ceil(1.5 x 381) = 572, from the larger.

Bots.

- ``legacy`` is today's ``hard`` tier, frozen under that name until SCP-8's
  swap; ``legacy-medium`` and ``legacy-easy`` are the other tiers.
- ``random`` chooses uniformly among the enabled actions, on either seat.
- ``regular`` and ``hard`` play the new bot (``src.ai.scp.bot``) with either
  faction's deck.
- ``regular-foundation`` and ``hard-foundation`` play the new bot with a
  Foundation deck and legacy ``hard`` with an Insurgency deck;
  ``regular-insurgency`` and ``hard-insurgency`` the other way round. Against
  ``legacy`` such a rung reads one faction: in a pair both games face the same
  legacy bot on the other faction, so the paired share is 0.5 plus half the
  difference between the new bot's score and legacy hard's with that faction's
  deck (the bar per faction, PLAN §4.9 item 16).

Play. A game whose bots are all legacy runs as before: ``run_turn`` with
``DispatchSCPAIAdapter``. A game with a port bot is played one decision at a
time from ``scp_actions.start``, each decision asked of its seat: a port bot
through ``decide`` and ``PORT.apply``, a legacy bot through SCP-4's seams, as
the server asks them (``src/server/modes/scp.py``). With port bots on both seats
every decision goes through ``PORT``. A legacy Insurgency's run asks a port
Foundation for each rez; a sentry that fires inside that run still trashes the
oldest breaker (``scp.infiltrate``, ``scp.py:1010``), until SCP-8 deletes the
legacy bot.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import random
from collections import Counter
from dataclasses import dataclass
from enum import Enum
from typing import Any

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played, RandomLegal, RefusedAction
from src.ai.core.fork import game_ids, renumber
from src.ai.core.seeds import bot_rng
from src.ai.scp.bot import Bot
from src.ai.scp.port import PORT
from src.ai.scp_adapter import DispatchSCPAIAdapter, SCPAIAdapter
from src.cards.scp import decks as D
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.game import Game
from src.engine.scp_actions import SCPAction
from src.engine.types import EventType

GAME = "scp"
CAPS = Caps(turns=66, decisions=572)
LEGACY_ACTS_PER_TURN = SCPAIAdapter.MAX_ACTIONS


def _legacy(tier: str):
    return lambda seed, deck: SCPAIAdapter(tier)


def _new(tier: str, factions: tuple[str, ...] = (scp.FOUNDATION, scp.INSURGENCY)):
    """The new bot with a deck of one of ``factions``, legacy hard with the other faction's deck."""
    def factory(seed: int, deck: str):
        faction = scp.FOUNDATION if deck in D.SCP_FOUNDATION_DECKS else scp.INSURGENCY
        if faction in factions:
            return lambda seat: Bot(seat, tier, bot_rng(seed))
        return SCPAIAdapter("hard")
    return factory


BOTS = {
    "legacy": _legacy("hard"), "legacy-medium": _legacy("medium"), "legacy-easy": _legacy("easy"),
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": _new("regular"), "hard": _new("hard"),
    "regular-foundation": _new("regular", (scp.FOUNDATION,)), "hard-foundation": _new("hard", (scp.FOUNDATION,)),
    "regular-insurgency": _new("regular", (scp.INSURGENCY,)), "hard-insurgency": _new("hard", (scp.INSURGENCY,)),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat id, kept off the game so no fork copies them."""

    game: Game
    bots: dict[str, Any]


def pairings() -> list[tuple[str, str]]:
    """Each (Foundation deck, Insurgency deck): the Foundation sits in seat 0 and moves first."""
    return [(f, i) for f in D.SCP_FOUNDATION_DECKS for i in D.SCP_INSURGENCY_DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in D.SCP_DECKS[deck][1]()]


def _is_port(bot: Any) -> bool:
    return hasattr(bot, "decide")


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    """The game ``scp_tournament.play_game`` builds, with one bot per seat.

    A bot given as a function of the seat (a port bot's factory) is called with its seat. A game
    whose bots are all legacy also gets ``DispatchSCPAIAdapter`` and both seats marked AI, as before.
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
    bots = {}
    for player, made in ((foundation, bot_a), (insurgency, bot_b)):
        legacy_shaped = hasattr(made, "take_turn")
        bots[player.id] = made(player.id) if callable(made) and not legacy_shaped and not _is_port(made) else made
    if not any(_is_port(bot) for bot in bots.values()):
        tm = game.turn_manager
        tm.set_ai_handler(DispatchSCPAIAdapter(dict(bots)))
        tm.set_ai_player(foundation.id)
        tm.set_ai_player(insurgency.id)
    return Match(game, bots)


class _Counted:
    """A seat's bot with each ``take_turn`` counted and timed."""

    def __init__(self, bot: Any, seat: int, meter: Meter, calls: list[int]):
        self.bot, self.seat, self.meter, self.calls = bot, seat, meter, calls

    async def take_turn(self, player_id: str, state: Any, game: Game) -> list:
        self.calls[self.seat] += 1
        with self.meter.call(self.seat, A.MAIN, state.turn_number):
            return await self.bot.take_turn(player_id, state, game)


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    if any(_is_port(bot) for bot in match.bots.values()):
        return _drive(match, caps, meter)
    return asyncio.run(_play(match.game, caps, meter))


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


class _Driver:
    """One game with a port bot, a decision at a time; each decision answered by the seat that owns it.

    | Seat's bot | Decision   | Answer                                                              |
    |------------|------------|---------------------------------------------------------------------|
    | port bot   | any        | ``bot.decide(game, decision, PORT)``, then ``PORT.apply``             |
    | legacy     | main       | ``bot.act`` until it returns ``(False, [])``, then ``end_turn``       |
    | legacy     | rez        | ``bot.rez_policy(game, runner)(foundation record, layer)``           |
    | legacy     | neutralize | ``bot.neutralize(game, runner)``                                     |
    | legacy     | discard    | ``scp.game_rng(state).choice(hand)``, the draw ``discard_to_max`` makes |

    A legacy Insurgency's ``act`` asks the Foundation's bot at each rez stop of its own run: a port
    Foundation's ``decide`` at that stop, or a legacy Foundation's ``rez_policy``.
    """

    def __init__(self, match: Match, caps: Caps, meter: Meter):
        self.game, self.bots, self.caps, self.meter = match.game, match.bots, caps, meter
        self.seats = list(self.game.state.players)
        self.calls = [0] * len(self.seats)
        for seat, bot in self.bots.items():
            if not _is_port(bot) and not hasattr(bot, "act"):
                raise TypeError(f"{type(bot).__name__} (seat {self.seats.index(seat)}) has neither decide nor act; "
                                "a game with a port bot asks a legacy bot through SCP-4's seams")

    def _port_decide(self, seat: str):
        k = self.seats.index(seat)
        decision = PORT.decision(self.game)
        with self.meter.call(k, decision.kind, self._turn()):
            action = self.bots[seat].decide(self.game, decision, PORT)
        self.calls[k] += 1
        return action

    def _rez_policy(self, runner: str):
        foundation = scp.foundation_id(self.game.state)
        bot = self.bots[foundation]
        if not _is_port(bot):
            return bot.rez_policy(self.game, runner)
        return lambda f_rec, layer: self._port_decide(foundation).kind == "rez"

    def _legacy_turn(self, seat: str) -> None:
        game, k = self.game, self.seats.index(seat)
        rez_policy = None if seat == scp.foundation_id(game.state) else self._rez_policy(seat)
        for _ in range(LEGACY_ACTS_PER_TURN):
            if A.decision(game) != A.SCPDecision(seat, A.MAIN) or self._capped():
                return
            with self.meter.call(k, A.MAIN, self._turn()):
                acted, _events = self.bots[seat].act(game, seat, rez_policy=rez_policy)
            self.calls[k] += 1
            if not acted:
                break
        if A.decision(game) == A.SCPDecision(seat, A.MAIN):
            self._take(SCPAction(seat, "end_turn"))

    def _legacy_answer(self, d: A.SCPDecision) -> SCPAction:
        state, bot = self.game.state, self.bots[d.seat]
        if d.kind == A.DISCARD:
            return SCPAction(d.seat, "discard", scp.game_rng(state).choice(scp.hand_ids(state, d.seat)))
        _seat, _kind, layer_id = scp.run_decision(state)
        runner = scp._runner_of_run(state)
        if d.kind == scp.REZ:
            rez = bot.rez_policy(self.game, runner)(scp.ensure_scp_state(state, d.seat), state.objects[layer_id])
            return SCPAction(d.seat, "rez" if rez else "decline", layer_id)
        if d.kind == scp.NEUTRALIZE:
            return SCPAction(d.seat, "neutralize", bot.neutralize(self.game, runner))
        raise RuntimeError(f"a legacy bot is never asked a {d.kind} decision: its own runs resolve inside act")

    def _take(self, action: SCPAction) -> None:
        ok, reason, _events = A.apply(self.game, action)
        if not ok:
            raise RefusedAction(f"{action.seat} {action.id}; refused: {reason}")

    def _turn(self) -> int:
        return self.game.state.turn_number

    def _capped(self) -> bool:
        return self._turn() > self.caps.turns or sum(self.calls) >= self.caps.decisions

    def play(self) -> Played:
        game = self.game
        ok, reason, _events = A.start(game)
        if not ok:
            raise RuntimeError(f"the SCP game did not start: {reason}")
        while (d := A.decision(game)) is not None:
            if self._turn() > self.caps.turns:
                return Played(None, TURN_CAP, self.caps.turns, tuple(self.calls))
            if sum(self.calls) >= self.caps.decisions:
                return Played(None, DECISION_CAP, self._turn(), tuple(self.calls))
            bot = self.bots[d.seat]
            if _is_port(bot):
                action = self._port_decide(d.seat)
                result = PORT.apply(game, action)
                if not result.ok:
                    raise RefusedAction(f"{d.seat} chose {action.id} ({action.label}); refused: {result.reason}")
            elif d.kind == A.MAIN:
                self._legacy_turn(d.seat)
            else:
                self._take(self._legacy_answer(d))
        outcome = PORT.outcome(game)
        return Played(self.seats.index(outcome.winner), outcome.cause, outcome.turns, tuple(self.calls))


def _drive(match: Match, caps: Caps, meter: Meter) -> Played:
    return _Driver(match, caps, meter).play()


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was installed or played (``SCP_INSTALL``)."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        if event.type == EventType.SCP_INSTALL:
            obj = state.objects[event.payload["object_id"]]
            counts[seats.index(obj.owner)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of its cards on the board at the end, identity cards left out."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.state.scp_role != "identity":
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
