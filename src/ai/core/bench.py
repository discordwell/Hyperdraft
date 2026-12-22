"""The ladder harness: paired, seeded, capped games between two bots, judged by PLAN §1.10.

A registry is one module per game, ``src.ai.<game>.registry``, loaded by name
with ``load``. This file imports no game. A registry gives:

    GAME                                     the name ``--game`` takes
    CAPS                                     ``Caps(turns, decisions)``; the registry says how they were set
    pairings() -> list[tuple[str, str]]      every served deck pairing, seat-0 deck first
    deck_list(deck) -> list[str]             the deck's card names, one per copy
    BOTS: dict[str, Factory]                 rung label -> ``factory(bot_seed, deck) -> bot``
    build_match(seed, deck_a, deck_b, bot_a, bot_b) -> game
                                             seat 0 plays ``deck_a`` with ``bot_a``, seat 1 ``deck_b`` with ``bot_b``
    play(game, caps, meter) -> Played        plays to the end or a cap, timing every bot call with ``meter.call(seat)``
    casts(game) -> list[dict[str, int]]      per seat: card name -> times played
    in_play(game) -> list[list[str]]         per seat: card names on the board at the end
    digest(game) -> str                      an id-free digest of the game's event log

A bot is whatever the registry's ``build_match`` takes. A registry with a port
calls ``play_port`` from its ``play``; a port bot answers
``decide(game, decision, port) -> Action``, and its factory may return a
function of the seat that ``build_match`` calls once the seats exist.

Seeds and pairs. Pair ``k`` of a run plays pairing ``k mod P`` at index
``k div P``. The deal of pairing ``(X, Y)`` at ``index`` comes from
``seed_for(run_seed, f"{game}:{X}|{Y}", index)``. A pair is two games on one
deal: A in seat 0 and B in seat 1, then B in seat 0 and A in seat 1. Decks keep
their seats, so A pilots both decks. Bot seeds go by slot, not by seat: bot A
gets ``seed_for(run_seed, f"{game}:{X}|{Y}:a", index)`` in both games of its
pair and bot B gets ``...:b``, so each bot keeps one stream of luck across the
two seats, as the deal is kept, and the two games differ by the seat alone. A
game record's ``bot_seeds`` lists them by seat. In a self-play run, seat 0 holds
A's seed in game 0 and B's in game 1, so the two games differ whenever the bot
draws on its seed. A bot that draws nothing on its seed, such as SCP's legacy
tiers, still plays both games of a self-play pair as one game, as it should;
its floor is read from its run against another rung. Neither a deal nor a bot
seed depends on a bot label. Each game depends only on its key ``(pairing,
index, which game of the pair)``.

Outcomes. A game ends at its end, at ``CAPS.turns`` or at ``CAPS.decisions``
bot calls. Seen from A, a game is a win (1), a loss (0), a draw (0.5) or an
error (an exception, kept with its traceback and never scored). A draw at a
cap names the cap as its cause. A's pair score is the mean of its two games.

Statistics, all deterministic. The share is the mean pair score, with a
percentile bootstrap over pairs (``RESAMPLES`` draws from
``random.Random(seed_for(run_seed, "bootstrap", 0))``). A deck's score is the
mean pair score over the pairs whose pairing holds it; its p-value is an exact
one-sided sign test that A is worse with it, and Holm over the served decks at
``ALPHA`` flags it.

Time. ``Meter`` alone reads a clock, for the report: each bot call's CPU time in
its thread (``time.thread_time``), converted to the reference machine (PLAN §4.2)
through ``src.ai.core.calibration``. A run's meters share one calibration in
the run's thread, taken at its first bot call and again once ``RECALIBRATE_MS``
of the thread's CPU time has passed since, and each call reads through the
latest one. A driver that passes each call's decision kind and turn
(``meter.call(seat, kind, turn)``, as ``play_port`` does) also gets a seat's
whole turn: its ``main`` calls of one turn summed. The numbers sit under the
result's ``timing`` key and reach no game, outcome or verdict.

The result of ``run`` is JSON:

    game, run_seed, caps {turns, decisions}, bots {a, b}, pairs
    games: one record per game: pairing, index, game (0 or 1 of the pair), seed,
        bot_seeds, bots (label by seat), outcome (seen from A), cause, winner (seat
        or None), turns, calls (by seat), casts (by seat), in_play (by seat),
        digest, error
    share {share, low, high, pairs}
    outcomes {win, loss, draw, error}
    decks {deck: {score, pairs, up, down, p, flagged}}
    fire {label: {played: {card: n}, never_played: {deck: [card]}}}
    set_summary, matchup, card_scores   (``scripts/play/custom_set_tournament.py``'s shape)
    timing {labels: {label: {calls, p50_ms, p95_ms}}, reference, cpu_s, cpu_ms_per_game}
        each label's ms are CPU time on the reference machine; cpu_s and
        cpu_ms_per_game are the process's CPU time here. A label whose calls carried
        kind and turn also has turns, turn_p50_ms, turn_p95_ms (a seat's main
        calls of one turn summed, over every such turn) and other_p95_ms (each call
        of any other kind; None when there was none). reference {constant,
        calibration_ms, read_with, running, matches}: the constant's name and value,
        the cloudpickle and Python it was read with and the running ones; a run
        under other versions finishes, its ms marked as not the reference machine's.
"""
from __future__ import annotations

import importlib
import itertools
import math
import random
import threading
import time
import traceback
from collections import Counter, defaultdict
from contextlib import contextmanager
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Callable, Iterator, Mapping, Optional, Sequence, Union

from src.ai.core.calibration import (READ_WITH, REFERENCE_CALIBRATION_MS, calibration, cpu_ms, running_versions,
                                     versions_match)
from src.ai.core.seeds import seed_for
from src.ai.core.uncollected import uncollected

if TYPE_CHECKING:
    from src.ai.core.port import Action, Decision, GamePort

RESAMPLES = 10_000
ALPHA = 0.05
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


RECALIBRATE_MS = 250.0
"""A calibration is taken again once this much of its thread's CPU time has passed since the last, so a thread whose
speed changes is followed within a quarter second of its work. A calibration costs 1.71 ms of CPU on the reference
machine and more, by the thread's own factor, on a slower one, so calibrating costs 0.7% of a run's CPU on a thread
as fast as the reference machine's and more on a slower one: CORE-4 measured 3% on a Cats Hard run and 3.5-5% on an
SCP legacy run, both on threads 4-6 times slower. It sits outside every call's reading."""


class _Calibration:
    """The latest calibration in one thread: reference ms per ms of CPU here, and the thread's CPU time then; and
    how many calls each thread holds open, so that no calibration is taken inside an open call's reading."""

    def __init__(self) -> None:
        self._thread: Optional[int] = None
        self._per_cpu_ms = 0.0
        self._at = 0.0
        self._open: dict[int, int] = {}

    def calibrate(self) -> None:
        self._per_cpu_ms = REFERENCE_CALIBRATION_MS / cpu_ms(calibration)
        self._thread, self._at = threading.get_ident(), time.thread_time()

    def open(self) -> float:
        """Opens a call in this thread and gives its factor. A call that no other call of this thread holds open
        calibrates first when no calibration is fresh in this thread; a call inside another (SCP's legacy turn
        reaches the port's own call) takes the open call's factor."""
        me = threading.get_ident()
        if not self._open.get(me) and (
                self._thread != me or (time.thread_time() - self._at) * 1000 >= RECALIBRATE_MS):
            self.calibrate()
        self._open[me] = self._open.get(me, 0) + 1
        return self._per_cpu_ms

    def close(self) -> None:
        me = threading.get_ident()
        self._open[me] -= 1
        if not self._open[me]:
            del self._open[me]


class Timings(defaultdict):
    """What one run's meters write: ``timings[label]`` lists each call's reference ms, and ``decisions`` holds
    ``(game, seat, label, kind, turn, ms)`` for each call whose driver gave its kind and turn. The run's meters
    share one calibration, so a run of short games calibrates once, not once a game."""

    def __init__(self) -> None:
        super().__init__(list)
        self.decisions: list[tuple[int, int, str, str, int, float]] = []
        self.calibration = _Calibration()
        self._games = itertools.count()

    def new_game(self) -> int:
        return next(self._games)


class Meter:
    """Times each bot call of one game, in ms of CPU time on the reference machine per bot label. The only clock
    the bench reads (see the module docstring's "Time."). A meter on a run's ``Timings`` shares the run's
    calibration; one on any other sink keeps its own."""

    def __init__(self, labels: Sequence[str], sink: dict[str, list[float]]):
        self._labels = labels
        self._sink = sink
        run = isinstance(sink, Timings)
        self._game = sink.new_game() if run else None
        self._calibration = sink.calibration if run else _Calibration()

    @contextmanager
    def call(self, seat: int, kind: Optional[str] = None, turn: Optional[int] = None) -> Iterator[None]:
        per_cpu_ms = self._calibration.open()
        start = time.thread_time()
        try:
            yield
        finally:
            ms = (time.thread_time() - start) * 1000 * per_cpu_ms
            self._calibration.close()
            label = self._labels[seat]
            self._sink[label].append(ms)
            if self._game is not None and kind is not None and turn is not None:
                self._sink.decisions.append((self._game, seat, label, kind, turn, ms))

    @staticmethod
    def cpu_s() -> float:
        return time.process_time()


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
    ms = Timings()
    cpu_start = Meter.cpu_s()
    games = []
    for k in range(pairs):
        x, y = pairings[k % len(pairings)]
        for which in (0, 1):
            seated = (bot_a, bot_b) if which == 0 else (bot_b, bot_a)
            games.append(_play_one(registry, run_seed, x, y, k // len(pairings), which, seated, ms))
    cpu_s = Meter.cpu_s() - cpu_start

    decks = list(dict.fromkeys(d for p in pairings for d in p))
    scored = [(tuple(g0["pairing"]), (POINTS[g0["outcome"]] + POINTS[g1["outcome"]]) / 2)
              for g0, g1 in zip(games[::2], games[1::2]) if "error" not in (g0["outcome"], g1["outcome"])]
    scores = [s for _, s in scored]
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
        "decks": deck_table(scored, decks),
        "fire": _fire(registry, games),
        **_balance(registry, games, decks),
        "timing": _timing(ms, cpu_s, len(games)),
    }


def _timing(ms: Timings, cpu_s: float, games: int) -> dict[str, Any]:
    """``run``'s ``timing`` (the module docstring)."""
    labels = {label: {"calls": len(v), "p50_ms": percentile(sorted(v), 50), "p95_ms": percentile(sorted(v), 95)}
              for label, v in ms.items()}
    turns: dict[tuple[int, int, int], float] = defaultdict(float)
    turn_label: dict[tuple[int, int, int], str] = {}
    others: dict[str, list[float]] = defaultdict(list)
    for game, seat, label, kind, turn, call_ms in ms.decisions:
        if kind == "main":
            turns[game, seat, turn] += call_ms
            turn_label[game, seat, turn] = label
        else:
            others[label].append(call_ms)
    by_label: dict[str, list[float]] = defaultdict(list)
    for key, total in turns.items():
        by_label[turn_label[key]].append(total)
    for label in {label for _, _, label, _, _, _ in ms.decisions}:
        whole = sorted(by_label[label])
        labels[label].update(turns=len(whole), turn_p50_ms=percentile(whole, 50), turn_p95_ms=percentile(whole, 95),
                             other_p95_ms=percentile(sorted(others[label]), 95))
    cloudpickle_version, python = running_versions()
    reference = {"constant": "REFERENCE_CALIBRATION_MS", "calibration_ms": REFERENCE_CALIBRATION_MS,
                 "read_with": {"cloudpickle": READ_WITH[0], "python": ".".join(map(str, READ_WITH[1]))},
                 "running": {"cloudpickle": cloudpickle_version, "python": ".".join(map(str, python))},
                 "matches": versions_match()}
    if not reference["matches"]:
        reference["note"] = ("the running cloudpickle or Python is not what the constant was read with, so these ms "
                             "are not the reference machine's")
    return {"labels": labels, "reference": reference, "cpu_s": cpu_s,
            "cpu_ms_per_game": cpu_s * 1000 / games if games else None}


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


def sign_p(up: int, down: int) -> float:
    """P(Binomial(up + down, 0.5) <= up): exact, one-sided, that the scores lean down."""
    n = up + down
    return sum(math.comb(n, k) for k in range(up + 1)) / 2 ** n


def holm(p: Mapping[str, float], alpha: float = ALPHA) -> set[str]:
    """The decks Holm's step-down rejects: walk the p-values from smallest and stop at the first kept."""
    order = sorted(p, key=lambda deck: (p[deck], deck))
    flagged = set()
    for k, deck in enumerate(order, 1):
        if p[deck] > alpha / (len(order) - k + 1):
            break
        flagged.add(deck)
    return flagged


def deck_table(scored: Sequence[tuple[tuple[str, ...], float]], decks: Sequence[str],
               alpha: float = ALPHA) -> dict[str, dict[str, Any]]:
    """Criterion 2: A's paired share with each served deck, its sign-test p-value and the Holm flag."""
    by_deck: dict[str, list[float]] = {d: [] for d in decks}
    for pairing, score in scored:
        for deck in dict.fromkeys(pairing):
            by_deck[deck].append(score)
    table = {}
    for deck, s in by_deck.items():
        up, down = sum(v > 0.5 for v in s), sum(v < 0.5 for v in s)
        table[deck] = {"score": sum(s) / len(s) if s else None, "pairs": len(s), "up": up, "down": down,
                       "p": sign_p(up, down)}
    flagged = holm({d: row["p"] for d, row in table.items()}, alpha)
    for deck, row in table.items():
        row["flagged"] = deck in flagged
    return table


def _piloted(record: dict[str, Any]) -> Iterator[tuple[int, str, str]]:
    """(seat, bot label, deck) for both seats of a game."""
    for seat in (0, 1):
        yield seat, record["bots"][seat], record["pairing"][seat]


def _fire(registry: Any, games: Sequence[dict[str, Any]]) -> dict[str, Any]:
    """Per bot label: card -> times played, and each piloted deck's cards it never played."""
    played: dict[str, Counter] = defaultdict(Counter)
    seen: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))
    for g in games:
        if g["outcome"] == "error":
            continue
        for seat, label, deck in _piloted(g):
            played[label].update(g["casts"][seat])
            seen[label][deck].update(g["casts"][seat])
    return {
        label: {
            "played": dict(sorted(played[label].items(), key=lambda kv: (-kv[1], kv[0]))),
            "never_played": {deck: sorted(set(registry.deck_list(deck)) - names) for deck, names in seen[label].items()},
        }
        for label in seen
    }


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


def ladder(registry: Any, rungs: Sequence[BotSpec], pairs: int, run_seed: int = 1) -> dict[str, Any]:
    """Each rung, weakest first, plays the one below it; a step whose share's upper bound is below 0.50 is inverted."""
    steps = []
    for lower, upper in zip(rungs, rungs[1:]):
        result = run(registry, upper, lower, pairs, run_seed)
        high = result["share"]["high"]
        steps.append({"lower": result["bots"]["b"], "upper": result["bots"]["a"],
                      "inverted": high is None or high < 0.5, "result": result})
    return {"game": registry.GAME, "rungs": [_bot(registry, r)[0] for r in rungs],
            "pairs": pairs, "run_seed": run_seed, "steps": steps}


@dataclass(frozen=True)
class Verdict:
    criterion: str
    status: str  # "pass", "fail" or "not judged"
    detail: str


def bar(vs_legacy: dict[str, Any], vs_random: Optional[dict[str, Any]] = None,
        vs_regular: Optional[dict[str, Any]] = None) -> list[Verdict]:
    """PLAN §1.10's bar for the bot that is ``--a`` in ``vs_legacy``, as far as runs can decide it."""
    def status(ok: bool) -> str:
        return "pass" if ok else "fail"

    def share_text(r: dict[str, Any]) -> str:
        s = r["share"]
        if s["share"] is None:
            return f"no scored pair ({r['bots']['a']} against {r['bots']['b']})"
        return (f"{r['bots']['a']} against {r['bots']['b']}: {s['share']:.3f} "
                f"[{s['low']:.3f}, {s['high']:.3f}] over {s['pairs']} pairs")

    verdicts = []
    s = vs_legacy["share"]
    against_legacy = vs_legacy["bots"]["b"] == "legacy"
    ok = against_legacy and s["share"] is not None and s["pairs"] >= 200 and s["share"] >= 0.60 and s["low"] >= 0.55
    detail = share_text(vs_legacy) + "; needs >= 200 pairs, share >= 0.600, lower bound >= 0.550"
    if not against_legacy:
        detail += "; the run is not against legacy"
    elif not ok and s["share"] is not None and 0.58 <= s["share"] < 0.60 and s["pairs"] < 400:
        detail += "; in the extension band: one extension to 400 pairs, declared before it starts"
    verdicts.append(Verdict("1 against legacy", status(ok), detail))

    flagged = {d: row for d, row in vs_legacy["decks"].items() if row["flagged"]}
    verdicts.append(Verdict("2 every deck", status(not flagged), "no deck flagged" if not flagged else "flagged: " + ", ".join(
        f"{d} {row['score']:.3f} over {row['pairs']} pairs, p {row['p']:.2g}" for d, row in flagged.items())))

    for name, r, needs, passes in (
        ("3a against random-legal", vs_random, "share >= 0.950", lambda s: s["share"] >= 0.95),
        ("3b against Regular", vs_regular, "share >= 0.550, lower bound > 0.500",
         lambda s: s["share"] >= 0.55 and s["low"] > 0.50),
    ):
        if r is None:
            verdicts.append(Verdict(name, "not judged", "no run given"))
            continue
        ok = r["share"]["share"] is not None and passes(r["share"])
        verdicts.append(Verdict(name, status(ok), f"{share_text(r)}; needs {needs}"))

    verdicts.append(Verdict("4 puzzles", "not judged", "not judged here"))

    runs = [r for r in (vs_legacy, vs_random, vs_regular) if r is not None]
    errors = sum(r["outcomes"]["error"] for r in runs)
    times = "; ".join(_call_and_turn_times(label, t) for label, t in vs_legacy["timing"]["labels"].items() if t["calls"])
    reference = vs_legacy["timing"].get("reference")
    machine = "" if reference is None or reference["matches"] else ", not the reference machine's (versions differ)"
    verdicts.append(Verdict("5 errors", status(errors == 0),
                            f"{errors} errors in {len(runs)} runs; ms per call{machine} (not judged here): {times}"))
    return verdicts


def _call_and_turn_times(label: str, t: dict[str, Any]) -> str:
    text = f"{label} p50 {t['p50_ms']:.2f} ms, p95 {t['p95_ms']:.2f} ms"
    if t.get("turns"):
        text += f", a whole turn p50 {t['turn_p50_ms']:.2f} ms, p95 {t['turn_p95_ms']:.2f} ms over {t['turns']} turns"
    return text
