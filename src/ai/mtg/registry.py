"""Magic on the ladder (``src.ai.core.bench``): the served decks, the legacy bot and the port bots.

Pairings. Every pair of the 8 served decks (``src.decks.served.ALL_DECKS``), mirrors included,
seat 0's deck first in ``ALL_DECKS`` order: 36.

Bots.

- ``legacy`` is today's hard tier, ``AIEngine(MidrangeStrategy(), "hard")``, the server's
  strategy, frozen under that name until MTG-13's swap; ``legacy-medium`` is its medium tier.
- ``random`` chooses uniformly among the enabled actions the port lists (``bench.RandomLegal``).
- ``regular`` and ``hard`` are the served bot (``src.ai.mtg.bot.Bot``) at its two ``Tier``s.

The deal is ``tests/ai/core/conftest.py``'s: ``Game()``, the decks into the libraries, the
state RNG seeded with the game's seed, both libraries shuffled, and the global ``random`` seeded
from it too (the legacy bot draws its mistakes from it, ``src/ai/engine.py``).

Play.

- A game whose bots are all legacy runs ``TurnManager.run_turn`` with both seats in
  ``ai_players`` and the ``AIEngine`` handlers wired as the conftest wires them, each handler
  call metered. Its mulligan is the engine's default rule (``Game._default_mulligan_decision``),
  not the server's land-count rule.
- A game with a port bot starts with ``PORT.start``, by the table's rule (an ability waits on the stack), and is
  played a decision at a time with ``bench.play_port``'s loop and caps. A legacy seat is in ``ai_players``, so the engine answers
  its pending choices; at its priority, attack, block and mulligan decisions a thin ``_Legacy``
  hands ``AIEngine`` the engine's own legal list and applies its answer by the port's action id
  (an answer the port does not list, such as a cast with the bot's own targets, is applied by its
  id all the same). A legacy answer the engine refuses ("Bitter Triumph: nothing happened") is
  asked again, as ``run_priority_loop`` asks again; the loop's eight-in-a-row rule then passes
  for it. A port bot's refused action is an error, as in ``play_port``.

Caps (``CAPS``), measured 2026-12-14 on this registry (MTG-9's report, "The registry"): legacy
against legacy on all 36 pairings with two seeds each, to a cap of 60 turns (``turn_number``, each
seat's turn counted), and 20 pairs of random against random. 69 of the 72 legacy games finished;
the longest ran 52 turns, so ``turns`` is ceil(1.5 x 52) = 78. The most bot calls in one game was
1,222 (legacy against legacy, Jeskai Control's mirror, drawn at the 60-turn cap; random against
random at most 298), so ``decisions`` is ceil(1.5 x 1,222) = 1,833.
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
from src.ai.mtg.port import PORT, encode
from src.engine.game import Game
from src.engine.types import CardType, EventType, ZoneType

GAME = "mtg"
CAPS = Caps(turns=78, decisions=1833)


def _decks() -> dict[str, Any]:
    from src.decks.served import ALL_DECKS
    return ALL_DECKS


def pairings() -> list[tuple[str, str]]:
    decks = list(_decks())
    return [(a, b) for i, a in enumerate(decks) for b in decks[i:]]


def deck_list(deck: str) -> list[str]:
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck
    return [card.name for card in load_deck(ALL_CARDS, _decks()[deck])]


def deal(seed: int, deck_a: str, deck_b: str) -> Game:
    """The game ``tests/ai/core/conftest.py`` deals: seat 0 plays ``deck_a``, seat 1 ``deck_b``."""
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck

    game = Game()
    seats = [game.add_player("P1"), game.add_player("P2")]
    for player, deck in zip(seats, (deck_a, deck_b)):
        for card in load_deck(ALL_CARDS, _decks()[deck]):
            game.add_card_to_library(player.id, card)
    game.state.rng_seed = seed
    for player in seats:
        game.shuffle_library(player.id)
    return game


class _Legacy:
    """The legacy ``AIEngine`` asked at a port decision: the engine's own legal list in, the port's
    action id out."""

    def __init__(self, engine: Any):
        self.engine = engine

    def decide(self, game: Game, decision: Decision, port: Any) -> Action:
        seat, state = decision.seat, game.state
        if decision.kind == "mulligan":
            keep = game._default_mulligan_decision(game.get_hand(seat), _cursor_taken(game))
            return Action("keep" if keep else "mulligan", "", "keep" if keep else "mulligan")
        if decision.kind in ("main", "respond"):
            legal = game.priority_system.get_legal_actions(seat)
            answer = self.engine.get_action(seat, state, legal)
            return Action(encode(answer), "", "priority")
        if decision.kind == "attack":
            legal = game.combat_manager._get_legal_attackers(seat)
            decls = self.engine.get_attack_declarations(seat, state, legal) or []
            return Action("attack:" + ",".join(f"{d.attacker_id}>{d.defending_player_id}" for d in decls), "", "attack")
        if decision.kind == "block":
            cm = game.combat_manager
            attackers = [a for a in cm.combat_state.attackers if cm._attacks_player_or_their_permanent(a, seat)]
            decls = self.engine.get_block_declarations(seat, state, attackers, cm._get_legal_blockers(seat)) or []
            _accepted, refused = cm.check_blocks(seat, decls)
            kept = [d for d in decls if all(d is not r for r, _ in refused)]
            return Action("block:" + ",".join(f"{d.blocker_id}>{d.blocking_attacker_id}" for d in kept), "", "block")
        mull = (getattr(state, "_mtg_port", None) or {}).get("mull")
        if decision.kind == "choice" and mull and mull["bottom"]:
            picked = game._mulligan_default_bottom(seat, mull["bottom"])
            return Action("choose:" + json.dumps(picked, separators=(",", ":")), "", "choose")
        raise RefusedAction(f"a legacy seat is in ai_players: the engine answers its {decision.kind} decisions")


def _cursor_taken(game: Game) -> int:
    cur = getattr(game.state, "_mtg_port", None) or {}
    return (cur.get("mull") or {}).get("taken", 0)


def _legacy(tier: str):
    def factory(seed: int, deck: str):
        from src.ai import AIEngine
        from src.ai.strategies import MidrangeStrategy
        return AIEngine(MidrangeStrategy(), tier)
    return factory


def _new(tier: str):
    def factory(seed: int, deck: str):
        from src.ai.mtg.bot import Bot
        return lambda seat: Bot(seat, tier, bot_rng(seed), deck=deck)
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


def _is_port(bot: Any) -> bool:
    return hasattr(bot, "decide")


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    game = deal(seed, deck_a, deck_b)
    seats = list(game.state.players)
    bots = {}
    for seat, made in zip(seats, (bot_a, bot_b)):
        legacy = hasattr(made, "get_action")
        bots[seat] = made if legacy or _is_port(made) else made(seat)
    for seat, bot in bots.items():
        if hasattr(bot, "get_action"):
            game.set_ai_player(seat)
    return Match(game, bots)


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    if any(hasattr(bot, "get_action") for bot in match.bots.values()):
        random.seed(match.game.state.rng_seed)  # the old bots draw from the process's own generator
    if all(hasattr(bot, "get_action") for bot in match.bots.values()):
        return asyncio.run(_play_legacy(match, caps, meter))
    return _play_port(match, caps, meter)


async def _play_legacy(match: Match, caps: Caps, meter: Meter) -> Played:
    game, bots = match.game, match.bots
    seats = list(game.state.players)
    calls = [0] * len(seats)

    def metered(seat: str):
        k = seats.index(seat)

        def wrap(fn):
            def call(*args):
                calls[k] += 1
                with meter.call(k):
                    return fn(*args)
            return call
        return wrap

    async def act(pid, state, legal):
        return metered(pid)(bots[pid].get_action)(pid, state, legal)

    game.set_ai_action_handler(act)
    game.set_attack_handler(lambda pid, legal: metered(pid)(bots[pid].get_attack_declarations)(pid, game.state, legal))
    game.set_block_handler(lambda pid, attacks, legal: metered(pid)(bots[pid].get_block_declarations)(
        pid, game.state, attacks, legal))
    await game.start_game()
    while not game.is_game_over():
        if game.state.turn_number >= caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, game.state.turn_number, tuple(calls))
        await game.turn_manager.run_turn()
    return _ended(game, seats, calls)


def _ended(game: Game, seats: list[str], calls: list[int]) -> Played:
    outcome = PORT.outcome(game)
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, tuple(calls))


def _play_port(match: Match, caps: Caps, meter: Meter) -> Played:
    """``bench.play_port``'s loop, but a legacy seat's refused answer is asked again."""
    game = match.game
    PORT.start(game)
    seats = list(match.bots)
    bots = {seat: bot if _is_port(bot) else _Legacy(bot) for seat, bot in match.bots.items()}
    calls = [0] * len(seats)
    while (decision := PORT.decision(game)) is not None:
        if game.state.turn_number > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, game.state.turn_number, tuple(calls))
        k = seats.index(decision.seat)
        bot = bots[decision.seat]
        with meter.call(k, decision.kind, game.state.turn_number):
            action = bot.decide(game, decision, PORT)
        calls[k] += 1
        result = PORT.apply(game, action)
        if not result.ok and not isinstance(bot, _Legacy):
            raise RefusedAction(f"{decision.seat} chose {action.id} ({action.label}); refused: {result.reason}")
    return _ended(game, seats, calls)


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was cast (``CAST``/``SPELL_CAST``) or played as a land."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    seen: set[str] = set()
    for event in state.event_log:
        oid = None
        if event.type in (EventType.CAST, EventType.SPELL_CAST):
            oid = event.payload.get("spell_id") or event.payload.get("card_id") or event.payload.get("object_id") \
                or event.source
            key = f"cast:{id(event)}"
        elif (event.type == EventType.ZONE_CHANGE and event.payload.get("from_zone_type") == ZoneType.HAND
              and event.payload.get("to_zone_type") == ZoneType.BATTLEFIELD):
            oid = event.payload.get("object_id")
            obj = state.objects.get(oid)
            if obj is None or CardType.LAND not in obj.characteristics.types:
                continue
            key = f"land:{id(event)}"
        else:
            continue
        obj = state.objects.get(oid or "")
        if obj is None or key in seen:
            continue
        seen.add(key)
        controller = event.controller or obj.controller
        if controller in seats:
            counts[seats.index(controller)][obj.name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of the permanents it controls at the end."""
    state = match.game.state
    seats = list(state.players)
    names: list[list[str]] = [[] for _ in seats]
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.controller in seats:
            names[seats.index(obj.controller)].append(obj.name)
    return [sorted(n) for n in names]


def digest(match: Match) -> str:
    """sha256 of the event log as ``[type name, payload]`` pairs, made plain JSON, with every id renumbered."""
    game = match.game
    log = [[event.type.name, _plain(event.payload)] for event in game.state.event_log]
    text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(text.encode("ascii")).hexdigest()


def _plain(value: Any) -> Any:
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
