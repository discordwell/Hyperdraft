"""Hearthstone on the ladder (``src.ai.core.bench``): the served decks, the legacy bot and the new one.

Pairings. The 9 Vanilla class decks, every pair of two different classes (the server never deals a mirror,
``src/server/routes/match.py``), seat 0's deck first in ``HEARTHSTONE_DECKS`` order: 36. Then each variant's
two decks against each other, with the variant's modifiers installed: Riftclash, Stormrift and Frierenrift
Pyromancer (or Frieren) against Cryomancer (or Macht): 3. 39 in all.

The deal is ``tests/test_hearthstone_rng.py``'s ``_play_case``: the global ``random`` seeded with the
game's seed, ``Game(mode="hearthstone")`` with ``state.rng_seed`` the seed, two players at 30 life, the
heroes and Hero Powers, the decks into the libraries, both shuffled, the variant's modifiers installed, and
every opening hand kept (no mulligan until HS-12). The game's RNG picks who goes first.

Bots.

- ``legacy`` is today's hard tier, ``HearthstoneAIAdapter(difficulty="hard")``, frozen under that name until
  HS-13's swap; ``legacy-medium`` is its medium tier.
- ``random`` chooses uniformly among the enabled actions the port lists (``bench.RandomLegal``).
- ``regular`` and ``hard`` are the new bot (``src.ai.hearthstone.bot``).

Play. A game whose bots are all legacy runs as the server runs it: ``start_game``, then ``run_turn`` while
the game lasts, the adapter as the turn manager's AI handler with each seat's tier, each ``take_turn``
metered as one ``main`` call. A game with a port bot starts with ``PORT.start`` and is played a decision at a
time with ``bench.play_port``'s loop and caps; a legacy seat there plays its whole turn at its ``main``
decision with ``take_turn`` on the true game (as the server's legacy bot does), then answers End turn, which
is not applied when its turn has ended the game.

Caps (``CAPS``), measured 2026-12-17 on this registry (HS-9's report, "The registry"), ``turn_number`` counting
each seat's turn. The longest legacy game: 42 turns (legacy against legacy-medium, 39 pairs, run seed 101); 31
over 78 pairs of each of legacy against legacy and against legacy-medium (run seed 7); HS-7's proof-6 games reached
28. So ``turns`` is ceil(1.5 x 42) = 63. The most bot calls in one game: 175 (random against random, 78 pairs,
run seed 7, a 54-turn game); legacy games make one call a turn, and the new bot's 8 games against legacy (run
seed 101) at most 64. So ``decisions`` is ceil(1.5 x 175) = 263.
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
from src.ai.core.port import Action, Decision
from src.ai.core.seeds import bot_rng
from src.ai.hearthstone.port import PORT, run_sync, served
from src.engine.game import Game
from src.engine.types import CardType, EventType, ZoneType

GAME = "hearthstone"
CAPS = Caps(turns=63, decisions=263)

VANILLA = ("Mage", "Warrior", "Hunter", "Paladin", "Priest", "Rogue", "Shaman", "Warlock", "Druid")
VARIANT_PAIRINGS = (("Riftclash Pyromancer", "Riftclash Cryomancer"),
                    ("Stormrift Pyromancer", "Stormrift Cryomancer"),
                    ("Frierenrift Frieren", "Frierenrift Macht"))


def partner(deck: str) -> str:
    """A served opponent of ``deck``: the other deck of its variant, or Warrior (Mage for Warrior) in Vanilla."""
    for a, b in VARIANT_PAIRINGS:
        if deck in (a, b):
            return b if deck == a else a
    return "Warrior" if deck != "Warrior" else "Mage"


def pairings() -> list[tuple[str, str]]:
    vanilla = [(a, b) for i, a in enumerate(VANILLA) for b in VANILLA[i + 1:]]
    return vanilla + list(VARIANT_PAIRINGS)


def deck_list(deck: str) -> list[str]:
    return [card.name for card in served()[deck].cards]


def deal(seed: int, deck_a: str, deck_b: str) -> Game:
    """Seat 0 plays ``deck_a``, seat 1 ``deck_b`` (the module docstring's deal); the game is not started."""
    a, b = served()[deck_a], served()[deck_b]
    if a.variant != b.variant:
        raise ValueError(f"{deck_a} ({a.variant}) and {deck_b} ({b.variant}) are not served against each other")
    game = Game(mode="hearthstone")
    game.state.rng_seed = seed
    seats = [game.add_player("P1", life=30), game.add_player("P2", life=30)]
    for player, deck in zip(seats, (a, b)):
        game.setup_hearthstone_player(player, deck.hero, deck.power)
    for player, deck in zip(seats, (a, b)):
        for card in deck.cards:
            game.add_card_to_library(player.id, card)
    for player in seats:
        game.shuffle_library(player.id)
    if a.install is not None:
        a.install(game)
    game.get_mulligan_decision = lambda pid, hand, count: True
    return game


class _Legacy:
    """The legacy adapter at a port decision: it plays its whole turn on the true game, then answers End turn."""

    def __init__(self, adapter: Any):
        self.adapter = adapter

    def decide(self, game: Game, decision: Decision, port: Any) -> Action:
        if decision.kind != "main":
            raise RefusedAction(f"the legacy bot answers only its turn, not a {decision.kind} decision")
        run_sync(self.adapter.take_turn(decision.seat, game.state, game))
        game.turn_manager.check_state_based_actions()
        return Action("end_turn", "End turn", "end_turn", chance=True)


def _legacy(tier: str):
    def factory(seed: int, deck: str):
        from src.ai.hearthstone_adapter import HearthstoneAIAdapter
        return HearthstoneAIAdapter(difficulty=tier)
    return factory


def _new(tier: str):
    def factory(seed: int, deck: str):
        from src.ai.hearthstone.bot import Bot
        return lambda seat: Bot(seat, tier, bot_rng(seed))
    return factory


BOTS = {
    "legacy": _legacy("hard"),
    "legacy-medium": _legacy("medium"),
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": _new("regular"),
    "hard": _new("hard"),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat id, kept off the game so no fork copies them."""

    game: Game
    bots: dict[str, Any]


def _is_legacy(bot: Any) -> bool:
    return hasattr(bot, "take_turn")


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = deal(seed, deck_a, deck_b)
    seats = list(game.state.players)
    bots = {}
    for seat, made in zip(seats, (bot_a, bot_b)):
        bots[seat] = made if _is_legacy(made) or hasattr(made, "decide") else made(seat)
    return Match(game, bots)


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    if any(_is_legacy(bot) for bot in match.bots.values()):
        random.seed(match.game.state.rng_seed)  # the old bots draw from the process's own generator
    if all(_is_legacy(bot) for bot in match.bots.values()):
        return asyncio.run(_play_legacy(match, caps, meter))
    return _play_port(match, caps, meter)


def _play_port(match: Match, caps: Caps, meter: Meter) -> Played:
    """``bench.play_port``'s loop, but a legacy seat's End turn is not applied once its turn ended the game."""
    game = match.game
    PORT.start(game)
    seats = list(match.bots)
    bots = {seat: _Legacy(bot) if _is_legacy(bot) else bot for seat, bot in match.bots.items()}
    calls = [0] * len(seats)
    while (decision := PORT.decision(game)) is not None:
        turn = game.state.turn_number
        if turn > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, turn, tuple(calls))
        k = seats.index(decision.seat)
        with meter.call(k, decision.kind, turn):
            action = bots[decision.seat].decide(game, decision, PORT)
        calls[k] += 1
        if game.is_game_over() and isinstance(bots[decision.seat], _Legacy):
            break
        result = PORT.apply(game, action)
        if not result.ok:
            raise RefusedAction(f"{decision.seat} chose {action.id} ({action.label}); refused: {result.reason}")
    return _ended(game, seats, calls)


def _ended(game: Game, seats: list[str], calls: list[int]) -> Played:
    outcome = PORT.outcome(game)
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, tuple(calls))


async def _play_legacy(match: Match, caps: Caps, meter: Meter) -> Played:
    """The server's loop: ``run_turn`` while the game lasts, each seat's tier set on one adapter."""
    game, bots = match.game, match.bots
    seats = list(game.state.players)
    calls = [0] * len(seats)
    adapter = next(iter(bots.values()))
    for seat, bot in bots.items():
        adapter.player_difficulties[seat] = bot.difficulty
    take_turn = adapter.take_turn

    async def metered(player_id, state, g):
        k = seats.index(player_id)
        calls[k] += 1
        with meter.call(k, "main", state.turn_number):
            return await take_turn(player_id, state, g)

    adapter.take_turn = metered
    game.turn_manager.hearthstone_ai_handler = adapter
    game.turn_manager.ai_players = set(seats)
    await game.start_game()
    while not game.is_game_over():
        if game.state.turn_number >= caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, game.state.turn_number, tuple(calls))
        await game.turn_manager.run_turn()
    return _ended(game, seats, calls)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played: a spell cast (``SPELL_CAST``), or a minion,
    weapon or Secret put onto the battlefield from the hand."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        if event.type == EventType.SPELL_CAST:
            oid, who = event.payload.get("spell_id"), event.payload.get("caster")
        elif (event.type == EventType.ZONE_CHANGE and event.payload.get("from_zone_type") == ZoneType.HAND
              and event.payload.get("to_zone_type") == ZoneType.BATTLEFIELD):
            oid = event.payload.get("object_id")
            who = state.objects[oid].owner if oid in state.objects else None
        else:
            continue
        if oid in state.objects and who in seats:
            counts[seats.index(who)][state.objects[oid].name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the minions, weapons and Secrets it controls at the end."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if CardType.HERO not in obj.characteristics.types and obj.controller in seats:
            names[seats.index(obj.controller)].append(obj.name)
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
