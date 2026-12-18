"""Finance on the ladder (``src.ai.core.bench``): the 11 served decks, random-legal, the legacy bots and the
planner bot at Regular and Hard.

Caps. PLAN §1.10 sets the turn cap at 1.5 times the longest game measured.
Measured 2026-12-14 through this registry with uncapped play, run seed 1:
``bench.run(registry, "legacy", "legacy", 50)`` (100 games over the first 50
of the 121 pairings) and ``bench.run(registry, "random", "random", 25)`` (50
games). Every game ended by bankruptcy. The longest legacy game was 85 turns
(the longest random one 41), so ``turns`` is ceil(1.5 x 85) = 128. The most
bot calls in one game (each legacy adapter call; each port decision) was 323
(legacy) and 226 (random), so ``decisions`` is ceil(1.5 x 323) = 485.
Measured again 2026-12-18 with the planner bot (FIN-9), which answers every
response and choice itself, over FIN-9's step 12 runs (run seeds 101 to 105:
Hard against legacy, random and Regular, 50 pairs each; Regular against
Regular, 200 pairs; Hard on both seats of Dark Arbitrage against Quant, 20
pairs; 840 games, none capped): the most bot calls in one game was 336 (Regular
against Regular), so ``decisions`` is ceil(1.5 x 336) = 504; the longest game
was 78 turns, under 85, so ``turns`` stays 128.

Bots.

- ``legacy`` is today's ``hard`` tier, frozen under that name until FIN-10's
  swap; ``legacy-medium`` and ``legacy-easy`` are the other tiers. Each gets
  ``rng=bot_rng(seed)``, so a ladder run replays.
- ``random`` chooses uniformly among the enabled actions of the engine's whole
  list, on either seat: it is asked through ``ENGINE_PORT``.
- ``regular`` and ``hard`` are ``src.ai.finance.bot.Bot`` at those tiers, each
  with ``bot_rng(seed)``, asked through ``PORT``.

Play. A game whose bots are all legacy runs as the server runs it:
``run_turn`` with each seat's ``FinanceAIAdapter`` registered on the turn
manager. A game with a port bot is played one decision at a time from
``finance_actions.start``, each decision asked of its seat:

| Seat's bot | Decision | Answer                                                              |
|------------|----------|---------------------------------------------------------------------|
| random     | any      | ``bot.decide(game, decision, ENGINE_PORT)``, then ``ENGINE_PORT.apply`` |
| port bot   | any      | ``bot.decide(game, decision, PORT)``, then ``PORT.apply``            |
| legacy     | any      | ``finance_actions.legacy_step`` (``legacy_answer``, then apply)      |

``PORT.apply`` answers the other seat's forced decisions after a port bot's
action (``src.ai.finance.port``), so that seat is not asked a respond whose
only enabled action is Pass, or a block with no legal blocker, that follows
one. A legacy seat is in the turn manager's ``ai_players``, so its own choices
are answered as they are made and it never owes a ``choice`` decision. Every
bot call is metered and counted, a port bot's with its decision's kind and
turn, so the meter gives a seat's whole turn.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
from collections import Counter
from dataclasses import dataclass
from enum import Enum
from typing import Any

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played, RandomLegal, RefusedAction
from src.ai.core.fork import game_ids, renumber
from src.ai.core.port import GamePort
from src.ai.core.seeds import bot_rng
from src.ai.finance.port import ENGINE_PORT, PORT
from src.ai.finance_adapter import FinanceAIAdapter
from src.cards.finance import FINANCE_DECKS
from src.engine import finance_actions as A
from src.engine.finance_turn import run_sync
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import EventType

GAME = "finance"
CAPS = Caps(turns=128, decisions=504)


def _legacy(tier: str):
    return lambda seed, deck: FinanceAIAdapter(tier, rng=bot_rng(seed))


def _planner(tier: str):
    from src.ai.finance.bot import Bot

    return lambda seed, deck: lambda seat: Bot(seat, tier, bot_rng(seed))


BOTS = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "legacy": _legacy("hard"), "legacy-medium": _legacy("medium"), "legacy-easy": _legacy("easy"),
    "regular": _planner("regular"), "hard": _planner("hard"),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game, a bot per seat id, and the port each port bot is asked
    through (random-legal's is ``ENGINE_PORT``, every other port bot's ``PORT``). A port bot is kept off
    the game, so no fork copies it; a legacy bot is also the turn manager's adapter for its seat."""

    game: Game
    bots: dict[str, Any]
    ports: dict[str, GamePort]


def pairings() -> list[tuple[str, str]]:
    """The 121 ordered pairings of the served decks, mirrors included, seat-0 deck first."""
    return [(a, b) for a in FINANCE_DECKS for b in FINANCE_DECKS]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in FINANCE_DECKS[deck]()]


def _is_port(bot: Any) -> bool:
    return hasattr(bot, "decide")


def _is_legacy(bot: Any) -> bool:
    return hasattr(bot, "choose_play_action")


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    """The game the server deals (``routes/match.py``'s Finance block, then ``modes/finance.py`` and
    ``Game.start_game``), with ``state.rng_seed`` set first, so the shuffles and the game's draws come from
    ``seed``: both seats set up, each deck into its library (with the server's foil roll per card, so the
    shuffle draws where the server's does), each library shuffled, the combat manager wired, the legacy
    seats registered, 5 cards each, then ``finance_actions.start``."""
    game = Game(mode="finance")
    game.state.rng_seed = seed
    players = [game.add_player("Player"), game.add_player("AI Opponent")]
    for player in players:
        game.setup_finance_player(player)
    rng = _get_rng(game.state)
    for player, deck in zip(players, (deck_a, deck_b)):
        for card_def in FINANCE_DECKS[deck]():
            game.add_card_to_library(player.id, card_def)
            rng.random()  # the server's foil roll
        game.shuffle_library(player.id)
    tm = game.turn_manager
    tm.finance_combat_manager = game.combat_manager
    bots, ports = {}, {}
    for player, made in zip(players, (bot_a, bot_b)):
        if _is_legacy(made):
            tm.set_ai_handler(player.id, made)
        elif not _is_port(made) and callable(made):
            made = made(player.id)
        bots[player.id] = made
        if _is_port(made):
            ports[player.id] = ENGINE_PORT if isinstance(made, RandomLegal) else PORT
    run_sync(game.start_game())
    A.start(game)
    return Match(game, bots, ports)


class _Counted:
    """A legacy seat's adapter with each call counted and timed."""

    def __init__(self, bot: Any, seat: int, meter: Meter, calls: list[int]):
        self.bot, self.seat, self.meter, self.calls = bot, seat, meter, calls

    def _call(self, name: str, *args):
        self.calls[self.seat] += 1
        with self.meter.call(self.seat):
            return getattr(self.bot, name)(*args)

    def choose_play_action(self, *args):
        return self._call("choose_play_action", *args)

    def choose_attackers(self, *args):
        return self._call("choose_attackers", *args)

    def choose_blockers(self, *args):
        return self._call("choose_blockers", *args)

    def choose_response_action(self, *args):
        return self._call("choose_response_action", *args)

    def choose_discard(self, *args):
        return self._call("choose_discard", *args)

    def __reduce__(self):
        """A fork of the game holds the adapter alone: the meter and the counts are the true game's run's, and a
        run's ``Timings`` does not pickle."""
        return _uncounted, (self.bot,)


def _uncounted(bot: Any) -> Any:
    return bot


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    if any(_is_port(bot) for bot in match.bots.values()):
        return _drive(match, caps, meter)
    return asyncio.run(_play_legacy(match.game, caps, meter))


def _count_legacy(game: Game, meter: Meter) -> list[int]:
    """Wrap each legacy seat's adapter on the turn manager so every call it gets is counted and timed."""
    tm = game.turn_manager
    seats = list(game.state.players)
    calls = [0] * len(seats)
    for k, pid in enumerate(seats):
        if pid in tm.finance_ai_handlers:
            tm.finance_ai_handlers[pid] = _Counted(tm.finance_ai_handlers[pid], k, meter, calls)
    return calls


async def _play_legacy(game: Game, caps: Caps, meter: Meter) -> Played:
    tm = game.turn_manager
    seats = list(game.state.players)
    calls = _count_legacy(game, meter)
    while not game.is_game_over():
        if game.state.turn_number > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, game.state.turn_number, tuple(calls))
        await tm.run_turn()
    return _played(game, seats, calls)


def _drive(match: Match, caps: Caps, meter: Meter) -> Played:
    game, bots = match.game, match.bots
    seats = list(game.state.players)
    calls = _count_legacy(game, meter)
    while (d := A.decision(game)) is not None:
        turn = game.state.turn_number
        if turn > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, turn, tuple(calls))
        k = seats.index(d.seat)
        bot = bots[d.seat]
        if _is_port(bot):
            port = match.ports[d.seat]
            decision = port.decision(game)
            with meter.call(k, decision.kind, turn):
                action = bot.decide(game, decision, port)
            calls[k] += 1
            result = port.apply(game, action)
            if not result.ok:
                raise RefusedAction(f"{d.seat} chose {action.id} ({action.label}); refused: {result.reason}")
        else:
            A.legacy_step(game, game.turn_manager.finance_ai_handlers[d.seat], d)
    return _played(game, seats, calls)


def _played(game: Game, seats: list[str], calls: list[int]) -> Played:
    outcome = PORT.outcome(game)
    if outcome is None:
        raise RuntimeError("the Finance game stopped with no decision and no outcome")
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, tuple(calls))


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played (``FIN_PLAY_CARD`` of a play or a response)."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        if event.type == EventType.FIN_PLAY_CARD and "card_id" in event.payload:
            obj = state.objects[event.payload["card_id"]]
            counts[seats.index(obj.owner)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the cards it owns on the battlefield at the end."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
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
