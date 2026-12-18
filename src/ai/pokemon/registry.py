"""Pokémon on the ladder (``src.ai.core.bench``): the two served decks, random-legal, the new bot and the legacy tiers.

Pairings. The door deals Fire to one seat and Water to the other (``routes/match.py``'s Pokémon block), so the
served pairings are Fire against Water and Water against Fire.

Caps. PLAN §1.10: 1.5 times the longest game and 1.5 times the most bot calls in one game, measured through this
registry with the caps lifted on 2026-12-17, run seed 1: ``bench.run(registry, "legacy", "legacy", 50)`` (100
games: 73 ended on Prizes, 25 with no Pokémon in play, 2 on a deck-out; the longest 36 turns, the most calls 35) and
``bench.run(registry, "random", "random", 50)`` (100 games: 88 deck-outs, 12 with no Pokémon in play; the longest
66 turns, the most calls 176). So ``turns`` is ceil(1.5 x 66) = 99 and ``decisions`` ceil(1.5 x 176) = 264. A
legacy seat's call is its whole main phase or one choice; a port seat's is one decision.

Bots.

- ``random`` chooses uniformly among the enabled actions with ``bot_rng(seed)``.
- ``regular`` and ``hard`` are ``bot.Bot(seat, tier, bot_rng(seed))``, the planner bot.
- ``legacy`` is the legacy bot's ``hard`` tier (``src/ai/pokemon/adapter.py``), the served Hard, frozen under that
  name until PKM-9's swap; ``legacy-medium`` and ``legacy-easy`` are its other tiers. The legacy bot draws on the
  global ``random``; each legacy seat owns ``random.Random(bot_seed)``, swapped in for the global one around each of
  its calls and back out after (``_own_random``), so a run replays and leaves the global ``random`` as it found it.

Play. ``build_match`` deals as the server does (each card added with the server's foil roll, each library shuffled,
then ``setup_game``: the opening hands, mulligans, openings, Prizes and the coin), then starts the first turn. Every
decision is asked of its seat through the port:

| Seat's bot | Decision | Answer                                                                              |
|------------|----------|-------------------------------------------------------------------------------------|
| port bot   | any      | ``bot.decide(game, decision, PORT)``, then ``PORT.apply``                           |
| legacy     | main     | its ``take_turn`` on the game, as ``run_turn`` asks it; then the turn ends (``settle``) |
| legacy     | choice   | its ``make_choice`` (the choice's own pick if it names none), then ``PORT.apply``    |

A legacy seat is in the turn manager's ``ai_players``, and its bot is the turn manager's ``pokemon_ai_handler`` only
while one of its calls runs, so no fork copies it: a choice put to it inside its own turn is answered there, through
its ``make_choice``, as the server answers it; one opened by any other move is a port decision of its seat. The
openings: a legacy seat's through its ``make_choice``, a planner bot's through ``Bot.make_choice`` (``plans.opening``),
a random seat's the rule's own (the first Basic Active, the rest benched). Every bot call is metered and counted.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import random
from collections import Counter
from contextlib import contextmanager, nullcontext
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Iterator

from src.ai.core.bench import DECISION_CAP, TURN_CAP, Caps, Meter, Played, RandomLegal, RefusedAction
from src.ai.core.fork import game_ids, renumber
from src.ai.core.port import Action
from src.ai.core.seeds import bot_rng
from src.ai.pokemon.adapter import PokemonAIAdapter
from src.ai.pokemon.port import PORT, in_play as _in_play, settle, start
from src.cards.pokemon.sv_starter import make_fire_deck, make_water_deck
from src.engine.game import Game
from src.engine.pokemon_choices import default_answer
from src.engine.pokemon_turn import TurnEnd
from src.engine.turn_state import _get_rng
from src.engine.types import EventType

GAME = "pokemon"
DECKS = {"fire": make_fire_deck, "water": make_water_deck}
CAPS = Caps(turns=99, decisions=264)
SEAT_NAMES = ("Player", "AI Opponent")


@contextmanager
def _own_random(stream: random.Random) -> Iterator[None]:
    """The global ``random`` draws from ``stream`` inside the block; outside it is as it was."""
    outside = random.getstate()
    random.setstate(stream.getstate())
    try:
        yield
    finally:
        stream.setstate(random.getstate())
        random.setstate(outside)


class Legacy:
    """One seat's legacy bot: a tier of ``PokemonAIAdapter`` and its own random stream."""

    def __init__(self, tier: str, seed: int):
        self.tier = tier
        self.bot = PokemonAIAdapter(difficulty=tier)
        self.stream = random.Random(seed)

    async def take_turn(self, player_id: str, state: Any, game: Any) -> list:
        with _own_random(self.stream):
            return await self.bot.take_turn(player_id, state, game)

    def make_choice(self, player_id: str, choice: Any, state: Any) -> list:
        with _own_random(self.stream):
            return self.bot.make_choice(player_id, choice, state)


class _Answers:
    """The turn manager's ``pokemon_ai_handler`` while a legacy call runs: each seat's own legacy bot, and a planner
    bot's opening during the setup."""

    def __init__(self, bots: dict[str, Any]):
        self.bots = bots

    async def take_turn(self, player_id: str, state: Any, game: Any) -> list:
        return await self.bots[player_id].take_turn(player_id, state, game)

    def make_choice(self, player_id: str, choice: Any, state: Any) -> list:
        return self.bots[player_id].make_choice(player_id, choice, state)


def _legacy(tier: str):
    return lambda seed, deck: Legacy(tier, seed)


def _planner(tier: str):
    def factory(seed: int, deck: str):
        from src.ai.pokemon.bot import Bot
        return lambda seat: Bot(seat, tier, bot_rng(seed))
    return factory


BOTS = {
    "random": lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed)),
    "regular": _planner("regular"), "hard": _planner("hard"),
    "legacy": _legacy("hard"), "legacy-medium": _legacy("medium"), "legacy-easy": _legacy("easy"),
}


@dataclass
class Match:
    """What ``build_match`` returns: the game and a bot per seat id, kept off the game so no fork copies them."""

    game: Game
    bots: dict[str, Any]
    calls: list[int] = field(default_factory=lambda: [0, 0])


def pairings() -> list[tuple[str, str]]:
    """Fire against Water and Water against Fire, seat-0 deck first."""
    return [("fire", "water"), ("water", "fire")]


def deck_list(deck: str) -> list[str]:
    return [cd.name for cd in DECKS[deck]()]


@contextmanager
def _answering(game: Game, bots: dict[str, Any]) -> Iterator[None]:
    """The seats' own bots answer inline for the length of the block, then leave the game."""
    tm = game.turn_manager
    tm.pokemon_ai_handler = _Answers(bots)
    try:
        yield
    finally:
        tm.pokemon_ai_handler = None


def _set_bot_seats(game: Game, seats: set[str]) -> None:
    game.turn_manager.ai_players = set(seats)
    game.priority_system.ai_players = set(seats)


def build_match(seed: int, deck_a: str, deck_b: str, bot_a: Any, bot_b: Any) -> Match:
    """Seat 0 plays ``deck_a`` with ``bot_a``, seat 1 ``deck_b`` with ``bot_b``, dealt from ``seed``."""
    game = Game(mode="pokemon")
    game.state.rng_seed = seed
    players = [game.add_player(name) for name in SEAT_NAMES]
    rng = _get_rng(game.state)
    for player, deck in zip(players, (deck_a, deck_b)):
        game.setup_pokemon_player(player, [])
        for card_def in DECKS[deck]():
            game.add_card_to_library(player.id, card_def)
            rng.random()  # the server's foil roll (session.add_cards_to_deck)
        game.shuffle_library(player.id)
    bots = {}
    for player, made in zip(players, (bot_a, bot_b)):
        bots[player.id] = made if isinstance(made, Legacy) or hasattr(made, "decide") else made(player.id)
    openers = {pid: bot for pid, bot in bots.items() if hasattr(bot, "make_choice")}
    _set_bot_seats(game, set(openers))
    with _answering(game, openers):
        asyncio.run(game.turn_manager.setup_game())
    _set_bot_seats(game, {pid for pid, bot in bots.items() if isinstance(bot, Legacy)})
    start(game)
    return Match(game, bots)


def _legacy_choice(game: Game, seat: str, bot: Legacy) -> Action:
    choice = game.state.pending_choice
    ids = [o.get("id") if isinstance(o, dict) else o for o in choice.options]
    picked = [p for p in (bot.make_choice(seat, choice, game.state) or []) if p in ids] or default_answer(choice)
    return Action("legacy", "legacy's answer", "choice", targets=tuple(picked))


def step(match: Match, meter: Meter | None = None) -> None:
    """Ask the seat that owes the game's decision for its answer and make it (the table above)."""
    game, bots = match.game, match.bots
    d = PORT.decision(game)
    k = list(game.state.players).index(d.seat)
    bot = bots[d.seat]
    timed = meter.call(k, d.kind, game.state.turn_number) if meter is not None else nullcontext()
    if isinstance(bot, Legacy) and d.kind == "main":
        legacy = {pid: b for pid, b in bots.items() if isinstance(b, Legacy)}
        with timed, _answering(game, legacy):
            asyncio.run(game.turn_manager._run_ai_turn())
        match.calls[k] += 1
        game.turn_manager.pkm_turn_state.ending = TurnEnd.BEFORE_CHECKUP
        settle(game)
        return
    with timed:
        action = _legacy_choice(game, d.seat, bot) if isinstance(bot, Legacy) else bot.decide(game, d, PORT)
    match.calls[k] += 1
    result = PORT.apply(game, action)
    if not result.ok:
        raise RefusedAction(f"{d.seat} chose {action.id} ({action.label}); refused: {result.reason}")


def play(match: Match, caps: Caps, meter: Meter) -> Played:
    game = match.game
    seats = list(game.state.players)
    while PORT.decision(game) is not None:
        turn = game.state.turn_number
        if turn > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(match.calls))
        if sum(match.calls) >= caps.decisions:
            return Played(None, DECISION_CAP, turn, tuple(match.calls))
        step(match, meter)
    outcome = PORT.outcome(game)
    if outcome is None:
        raise RuntimeError("the Pokémon game stopped with no decision and no outcome")
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, tuple(match.calls))


_PLAYS = {EventType.PKM_PLAY_ITEM: "card_name", EventType.PKM_PLAY_SUPPORTER: "card_name",
          EventType.PKM_PLAY_STADIUM: "card_name", EventType.PKM_EVOLVE: "to_name"}


def casts(match: Match) -> list[dict[str, int]]:
    """Per seat: each card name and how many times it was played: a Trainer, a Basic benched (not at the
    opening), an evolution, an Energy attached, an Ability or a Stadium used (by the card's name)."""
    state = match.game.state
    seats = list(state.players)
    counts = [Counter() for _ in seats]
    for event in state.event_log:
        p = event.payload
        player = p.get("player")
        if player not in seats:
            continue
        if event.type in _PLAYS:
            name = p.get(_PLAYS[event.type])
        elif event.type == EventType.PKM_PLAY_BASIC and p.get("reason") != "opening":
            name = p.get("pokemon_name")
        elif event.type == EventType.PKM_ATTACH_ENERGY:
            name = state.objects[p["energy_id"]].name if p.get("energy_id") in state.objects else None
        elif event.type == EventType.PKM_USE_ABILITY:
            source = state.objects.get(p.get("stadium_id") or p.get("pokemon_id") or event.source)
            name = source.name if source is not None else None
        else:
            continue
        if name:
            counts[seats.index(player)][name] += 1
    return [dict(c) for c in counts]


def in_play(match: Match) -> list[list[str]]:
    """Per seat: the names of its Pokémon in play at the end."""
    return [sorted(o.name for o in _in_play(match.game, pid)) for pid in match.game.state.players]


def digest(match: Match) -> str:
    """sha256 of the event log as ``[type name, payload]`` pairs, made plain JSON, with every id renumbered."""
    game = match.game
    log = [[event.type.name, _plain(event.payload)] for event in game.state.event_log]
    text = json.dumps(renumber(log, game_ids(game)), separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(text.encode("ascii")).hexdigest()


def _plain(value: Any) -> Any:
    """``value`` as JSON plus sets: an enum by its name, any other value that is not JSON by its type name."""
    if isinstance(value, Enum):
        return value.name
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, (set, frozenset)):
        # ``renumber`` sorts a set once the ids in it are renumbered, so no order reads a raw id.
        return {json.dumps(_plain(v), sort_keys=True) for v in value}
    if isinstance(value, dict):
        return {_key(k): _plain(v) for k, v in value.items()}
    return type(value).__name__


def _key(key: Any) -> str:
    plain = _plain(key)
    return plain if isinstance(plain, str) else json.dumps(plain)
