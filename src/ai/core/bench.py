"""Measured matches between two bots: the same deals from both seats, seeded, capped.

``scripts/yardstick.py`` is the command; this is what it and the tests stand on. A registry is one module per game,
``src.ai.<game>.registry``, loaded by name with ``load``; nothing here names a game. A registry gives:

    GAME                                     its name
    CAPS                                     ``Caps(turns, decisions)``
    pairings() -> list[tuple[str, str]]      every served deck pairing, seat-0 deck first
    deck_list(deck) -> list[str]             the deck's card names, one per copy
    BOTS: dict[str, Factory]                 label -> ``factory(bot_seed, deck) -> bot``
    build_match(seed, deck_a, deck_b, bot_a, bot_b) -> game
                                             seat 0 plays ``deck_a`` with ``bot_a``, seat 1 ``deck_b`` with ``bot_b``
    play(game, caps, meter) -> Played        plays to the end or a cap, each bot call inside ``meter.call(seat)``
    casts(game) -> list[dict[str, int]]      per seat: card name -> times played
    in_play(game) -> list[list[str]]         per seat: card names on the board at the end
    digest(game) -> str                      an id-free digest of the game's event log

A registry with a port calls ``play_port`` from its ``play``; a port bot answers ``decide(game, decision, port) ->
Action``, and its factory may return a function of the seat that ``build_match`` calls once the seats exist.

``run`` plays seed pairs. Pair ``k`` plays pairing ``k mod P`` at index ``k div P``: two games on one deal, A in seat 0
and B in seat 1, then the other way round. Decks keep their seats, so A plays both. The deal comes from the pairing and
its index, a bot's luck from those and its slot, so no result depends on a label or on another game. Its result is JSON:

    game, run_seed, caps {turns, decisions}, bots {a, b}, pairs
    games: one record per game: pairing, index, game (0 or 1 of the pair), seed, bot_seeds, bots (label by seat),
        outcome (seen from A: win, loss, draw, error), cause, winner (seat or None), turns, calls, casts, in_play
        (by seat), digest, error (the traceback)
    share {share, low, high, pairs}          A's mean pair score, with a bootstrap 95% interval over pairs
    outcomes {win, loss, draw, error}
    set_summary, matchup, card_scores        (``scripts/play/custom_set_tournament.py``'s shape)
    ms {label: {calls, p50, p95}}            CPU ms per bot call, here
"""
from __future__ import annotations

import importlib
import math
import random
import time
import traceback
from collections import Counter, defaultdict
from contextlib import contextmanager
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Callable, Iterator, Mapping, Optional, Sequence, Union

from src.ai.core.seeds import seed_for
from src.engine.faults import raising
from src.ai.core.uncollected import uncollected

if TYPE_CHECKING:
    from src.ai.core.port import Action, Decision, GamePort

RESAMPLES = 10_000
TURN_CAP = "turn cap"
DECISION_CAP = "decision cap"
POINTS = {"win": 1.0, "draw": 0.5, "loss": 0.0}

Factory = Callable[[int, str], Any]
BotSpec = Union[str, tuple[str, Factory]]


@dataclass(frozen=True)
class Caps:
    turns: int
    decisions: int


@dataclass(frozen=True)
class Played:
    """How one game ended: the winner's seat (None for a draw), the cause, the turns and the bot calls per seat."""

    winner: Optional[int]
    cause: str
    turns: int
    calls: tuple[int, ...]


class Meter:
    """The one clock here: the CPU ms of each bot call in its thread, by bot label."""

    def __init__(self, labels: Sequence[str], sink: dict[str, list[float]]):
        self._labels, self._sink = labels, sink

    @contextmanager
    def call(self, seat: int, kind: Optional[str] = None, turn: Optional[int] = None) -> Iterator[None]:
        """``kind`` and ``turn`` are the decision's, for a meter that tells them apart (the yardstick's)."""
        start = time.thread_time()
        try:
            yield
        finally:
            self._sink[self._labels[seat]].append((time.thread_time() - start) * 1000)


class RefusedAction(Exception):
    pass


class RandomLegal:
    """Chooses uniformly among the enabled actions the port lists."""

    def __init__(self, seat: str, rng: random.Random):
        self.seat = seat
        self.rng = rng

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        enabled = [a for a in port.legal(game, decision) if a.disabled_reason is None]
        if not enabled:
            raise RefusedAction(f"{decision.seat} has no enabled action at a {decision.kind} decision")
        return self.rng.choice(enabled)


def _engine_turn(game: Any) -> int:
    return game.state.turn_number


def play_port(game: Any, port: GamePort, bots: Mapping[str, Any], caps: Caps, meter: Meter,
              turn: Callable[[Any], int] = _engine_turn) -> Played:
    """Ask the bot of each decision's seat for an action and apply it, to the end or a cap.

    ``bots`` maps seat id to bot in seat order. ``turn(game)`` is the number of
    the turn in progress (the engine's ``state.turn_number`` by default); a
    decision past ``caps.turns`` ends the game at the turn cap.
    """
    seats = list(bots)
    calls = [0] * len(seats)
    while (decision := port.decision(game)) is not None:
        if turn(game) > caps.turns:
            return Played(None, TURN_CAP, caps.turns, tuple(calls))
        if sum(calls) >= caps.decisions:
            return Played(None, DECISION_CAP, turn(game), tuple(calls))
        seat = seats.index(decision.seat)
        with meter.call(seat, decision.kind, turn(game)), uncollected():
            action = bots[decision.seat].decide(game, decision, port)
        calls[seat] += 1
        result = port.apply(game, action)
        if not result.ok:
            raise RefusedAction(f"{decision.seat} chose {action.id} ({action.label}); refused: {result.reason}")
    outcome = port.outcome(game)
    if outcome is None:
        raise RuntimeError("the port gives no decision and no outcome")
    winner = None if outcome.winner is None else seats.index(outcome.winner)
    return Played(winner, outcome.cause, outcome.turns, tuple(calls))


def load(game: str) -> Any:
    return importlib.import_module(f"src.ai.{game}.registry")


def _bot(registry: Any, spec: BotSpec) -> tuple[str, Factory]:
    if isinstance(spec, str):
        if spec not in registry.BOTS:
            raise KeyError(f"{registry.GAME} has no bot {spec!r}; it has {sorted(registry.BOTS)}")
        return spec, registry.BOTS[spec]
    return spec


def run(registry: Any, a: BotSpec, b: BotSpec, pairs: int, run_seed: int = 1) -> dict[str, Any]:
    """Play ``pairs`` seed pairs of bot A against bot B and measure them (see the module docstring)."""
    bot_a, bot_b = _bot(registry, a), _bot(registry, b)
    pairings = [tuple(p) for p in registry.pairings()]
    ms: dict[str, list[float]] = defaultdict(list)
    games = []
    for k in range(pairs):
        x, y = pairings[k % len(pairings)]
        for which in (0, 1):
            seated = (bot_a, bot_b) if which == 0 else (bot_b, bot_a)
            games.append(_play_one(registry, run_seed, x, y, k // len(pairings), which, seated, ms))

    decks = list(dict.fromkeys(d for p in pairings for d in p))
    scores = [(POINTS[g0["outcome"]] + POINTS[g1["outcome"]]) / 2
              for g0, g1 in zip(games[::2], games[1::2]) if "error" not in (g0["outcome"], g1["outcome"])]
    low, high = bootstrap(scores, seed_for(run_seed, "bootstrap", 0)) if scores else (None, None)
    return {
        "game": registry.GAME,
        "run_seed": run_seed,
        "caps": {"turns": registry.CAPS.turns, "decisions": registry.CAPS.decisions},
        "bots": {"a": bot_a[0], "b": bot_b[0]},
        "pairs": pairs,
        "games": games,
        "share": {"share": sum(scores) / len(scores) if scores else None, "low": low, "high": high,
                  "pairs": len(scores)},
        "outcomes": {o: sum(g["outcome"] == o for g in games) for o in ("win", "loss", "draw", "error")},
        **_balance(registry, games, decks),
        "ms": {label: {"calls": len(v), "p50": percentile(sorted(v), 50), "p95": percentile(sorted(v), 95)}
               for label, v in ms.items()},
    }


def _play_one(registry: Any, run_seed: int, x: str, y: str, index: int, which: int,
              seated: tuple[tuple[str, Factory], tuple[str, Factory]], ms: dict[str, list[float]]) -> dict[str, Any]:
    matchup = f"{registry.GAME}:{x}|{y}"
    seed = seed_for(run_seed, matchup, index)
    by_slot = [seed_for(run_seed, f"{matchup}:{slot}", index) for slot in ("a", "b")]
    bot_seeds = by_slot if which == 0 else by_slot[::-1]
    labels = [label for label, _ in seated]
    record: dict[str, Any] = {
        "pairing": [x, y], "index": index, "game": which, "seed": seed, "bot_seeds": bot_seeds, "bots": labels,
        "outcome": "error", "cause": None, "winner": None, "turns": None, "calls": None,
        "casts": None, "in_play": None, "digest": None, "error": None,
    }
    try:
        with raising():  # a card that breaks makes the game an error, not a quiet miscount
            bots = [make(bot_seeds[s], deck) for s, ((_, make), deck) in enumerate(zip(seated, (x, y)))]
            game = registry.build_match(seed, x, y, bots[0], bots[1])
            played = registry.play(game, registry.CAPS, Meter(labels, ms))
        record.update(
            cause=played.cause, winner=played.winner, turns=played.turns, calls=list(played.calls),
            casts=registry.casts(game), in_play=registry.in_play(game), digest=registry.digest(game),
            outcome="draw" if played.winner is None else "win" if played.winner == which else "loss",
        )
    except Exception:
        record.update(outcome="error", error=traceback.format_exc())
    return record


def bootstrap(scores: Sequence[float], seed: int) -> tuple[float, float]:
    """The 2.5th and 97.5th percentiles of ``RESAMPLES`` resampled means of ``scores``."""
    rng = random.Random(seed)
    n = len(scores)
    means = sorted(sum(rng.choices(scores, k=n)) / n for _ in range(RESAMPLES))
    return percentile(means, 2.5), percentile(means, 97.5)


def percentile(ordered: Sequence[float], q: float) -> Optional[float]:
    """Linear interpolation between the closest ranks of a sorted list."""
    if not ordered:
        return None
    pos = (len(ordered) - 1) * q / 100
    lo = math.floor(pos)
    hi = min(lo + 1, len(ordered) - 1)
    return ordered[lo] + (ordered[hi] - ordered[lo]) * (pos - lo)


def _piloted(record: dict[str, Any]) -> Iterator[tuple[int, str, str]]:
    """(seat, bot label, deck) for both seats of a game."""
    for seat in (0, 1):
        yield seat, record["bots"][seat], record["pairing"][seat]


def _balance(registry: Any, games: Sequence[dict[str, Any]], decks: Sequence[str]) -> dict[str, Any]:
    """``set_summary``, ``matchup`` and ``card_scores`` by deck, in ``custom_set_tournament.aggregate``'s fields."""
    record = {d: {"wins": 0, "losses": 0, "draws": 0, "errors": 0} for d in decks}
    matchup: dict[str, dict[str, int]] = {}
    cards: dict[str, dict[str, int]] = defaultdict(
        lambda: {"games": 0, "deck_copies": 0, "cast": 0, "in_play_at_end": 0, "on_winning_side": 0})
    copies = {d: Counter(registry.deck_list(d)) for d in decks}
    for g in games:
        pairing = g["pairing"]
        if g["outcome"] == "error":
            for deck in pairing:
                record[deck]["errors"] += 1
            continue
        a, b = sorted(pairing)
        m = matchup.setdefault(f"{a} vs {b}", {"wins_a": 0, "wins_b": 0, "draws": 0})
        if g["winner"] is None:
            m["draws"] += 1
        else:
            m["wins_a" if pairing[g["winner"]] == a else "wins_b"] += 1
        for seat, _, deck in _piloted(g):
            record[deck]["draws" if g["winner"] is None else "wins" if g["winner"] == seat else "losses"] += 1
            board = Counter(g["in_play"][seat])
            for name, n in copies[deck].items():
                c = cards[f"{deck}::{name}"]
                c["games"] += 1
                c["deck_copies"] += n
                c["cast"] += g["casts"][seat].get(name, 0)
                c["in_play_at_end"] += board[name]
                c["on_winning_side"] += board[name] if g["winner"] == seat else 0
    set_summary = {}
    for deck, r in record.items():
        played = r["wins"] + r["losses"] + r["draws"]
        set_summary[deck] = {**r, "games_played": played, "winrate": round(r["wins"] / played, 3) if played else 0.0}
    card_scores = {
        ref: {**c,
              "cast_per_game": round(c["cast"] / c["games"], 3),
              "copies_per_game": round(c["deck_copies"] / c["games"], 3),
              "cast_per_copy": round(c["cast"] / c["deck_copies"], 3),
              "win_rate_in_play": round(c["on_winning_side"] / c["in_play_at_end"], 3) if c["in_play_at_end"] else 0.0}
        for ref, c in cards.items()
    }
    return {"set_summary": set_summary, "matchup": matchup, "card_scores": card_scores}
