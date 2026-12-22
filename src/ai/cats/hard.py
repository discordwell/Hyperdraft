"""The Hard Cats policy: Regular's choice, checked by Regular-on-both-seats rollouts in worlds the seat cannot tell
from the true game (PLAN §1.4, Cats row of §1.7).

Honest by construction. Hard reads the true game twice, both times through what the seat may see:

- `port.canonical(state, seat)`, Regular's one input, which is equal for every true state the seat cannot tell
  apart (`plans.py`);
- `fork_for_seat(game, seat, PORT, rng)`, the planner's world (PLAN §1.4), for its first world. Every other world
  is that world dealt again (`port.redealt`) with a generator drawn from the same `rng`. A deal depends only on the
  seat's view and the generator, so world k is exactly the world `fork_for_seat` deals from the true game with the
  k-th generator (`tests/ai/cats/test_hard.py` checks it).

It draws every world from the bot's `rng` alone. What it keeps between decisions (`Memory`) is read from those
canonical views only: the other seat's cards that came into view since its last decision, the other seat's library
and discard sizes (a smaller one means it drew), and the position each play of the other seat was chosen from, as
this seat saw it. A Hard bot plays one game.

The search plays the other seat as Regular, which costs games against a seat that does not play that way (tuning:
0.937 against random-legal with no check, where Regular scores 0.965). So Hard first asks whether the other seat
plays as Regular does (`read`): for each of its plays this hand, the share of `HARD.hands` hands, dealt from the
seat's view with the cards it played since put back, whose Regular would have played that card, plus `FLOOR`,
against random play's one card in the hand. The log of that ratio, summed over the game (`Memory.evidence`), must
not be below 0 for Hard to search; otherwise Hard plays Regular's choice.

At a Pounce or a Counter whose hand holds cards of two or more names, while the evidence allows:

1. The candidates: Regular's choice, then the other cards of the hand by Regular's own worth of them
   (`plans.play_values`), `HARD.candidates` in all.
2. The worlds: `HARD.steps // (candidates x steps left)` of them, at least `HARD.min_worlds` and at most
   `HARD.max_worlds`, where a round left counts 3 steps (a Pounce, a Counter, a claim). A rollout costs about the
   same per step, so each search costs about the same: few worlds in round 1, many in round 9.
3. Each candidate is played in each world and rolled out to the game's end with Regular on both seats (`rollout`).
   A rollout scores 1 for a win, 0.5 for a draw and 0 for a loss, plus the final score margin / 1000.
4. Regular's choice is played unless another candidate's mean gain over it, world by world, clears 0 by `HARD.sure`
   standard errors; then the candidate with the largest mean gain is. One-ply rollouts are noisy (one puzzle
   position's Regular choice wins 3 to 7 of 11 worlds by the seed), so a gain the worlds cannot tell from noise is
   not played.

A claim is Regular's claim, and a play with one card is that card.

**The wall ceiling.** Hard measures no time: a measured run (the ladder, the tests) spends steps and worlds only,
so it replays. Only the server passes a deadline (`SERVER_CEILING_S` after the decision starts, `bot.Bot`'s
`ceiling`). It is read between worlds, of the search and of the reading of the other seat's plays: past it, a
reading counts the hands it dealt, and the search decides on the worlds it rolled out, or plays Regular's choice
with fewer than `min_worlds`. A search's generators are drawn before its first world, so a cut leaves `rng` where
the whole search would.

Rollouts read the world itself, not a canonical view of it: Regular chooses the same on a world as on the seat's
canonical view of it (it counts the other seat's hidden cards by name, and a claim reads only the claimer's own
cards), and a claim's state after it is the one Regular priced, so a rollout reuses it (`plans.claim_values`).
"""
from __future__ import annotations

import math
import random
import time
from dataclasses import dataclass, field
from typing import Iterator

from src.ai.cats import plans
from src.ai.cats.port import PORT, SEATS, canonical, deck_index, redealt
from src.ai.core.fork import fork_for_seat
from src.engine import cats_core as C


@dataclass(frozen=True)
class Budget:
    """How much Hard looks at one decision: rollout steps, worlds and candidates. No clock reads it."""

    steps: int
    min_worlds: int
    max_worlds: int
    candidates: int
    hands: int = 12             # hands dealt to read one play of the other seat against Regular
    sure: float = 2.0           # standard errors by which a card's mean gain over Regular's choice must clear 0


# Set on tuning seeds 101 to 104 (CATS-7's report, "Hard as built"). With 3 candidates, round 1 gets 7 worlds and
# rounds 7 to 9 get 20; a Regular rollout costs about 65 us a step on the reference Mac at load 11 to 16, so a search
# costs at most about 45 ms. Against Regular over 150 tuning pairs, one-ply searches with a fixed world count scored
# 0.555 (8 worlds), 0.565 (10) and 0.588 (16), at p95 44, 53 and 87 ms a decision; this budget scored 0.585 over
# 200 pairs with no check of the other seat and 0.550 with it, which is what lifts it against random-legal from
# 0.937 to 0.958 over 150 pairs. A gain must clear 2 standard errors (`sure`): 0.555 over the same 200 pairs, 0.5625
# at 1; at 1 a blunder position's choice turns on the world draw.
HARD = Budget(steps=600, min_worlds=4, max_worlds=20, candidates=3)

STEPS_PER_ROUND = 3
FLOOR = 0.05  # a play no dealt hand explains still counts this much, so one odd play is not proof

# The server's wall ceiling on one Hard decision, in seconds (PLAN §1.4). A guess, five times criterion 5's 50 ms
# at p95 on the reference machine: Hard's own work reads 40-50 ms of wall time at p95 on this Mac at load 12-17
# (CATS-7's runs) and 81-90 ms at load 10-15 (its verifier), so 0.25 s binds only on a host several times slower
# than that, where a person would otherwise wait on the search.
SERVER_CEILING_S = 0.25


@dataclass
class _Play:
    """A card the other seat played this hand, and the position it chose it from as this seat saw it (its hand moved
    into its library; None when it held one card)."""

    card: str
    position: C.CatsState | None
    held: int


@dataclass
class Memory:
    """What the seat has seen of the other seat's plays: this hand's plays, and the evidence that it plays as
    Regular does (a log likelihood ratio against random play, over the whole game)."""

    plays: list[_Play] = field(default_factory=list)
    pending: C.CatsState | None = None   # after this seat's Pounce: the position the other seat Counters from
    pending_held: int = 0
    seen: frozenset = frozenset()        # the other seat's cards in view at this seat's last decision
    sizes: tuple[int, int] | None = None  # the other seat's library and discard sizes then
    evidence: float = 0.0


def _in_view(view: C.CatsState, owner: int) -> frozenset:
    """The owner's cards in piles, attached, in discards or in the trick."""
    prefix = f"s{owner}"
    out = set()
    for s in view.seats:
        for zone in (*s.piles, *s.attached, s.discard):
            out.update(c for c in zone if c.startswith(prefix))
    t = view.trick
    out.update(c for c in (t.pounce, t.counter, *t.claim) if c and c.startswith(prefix))
    return frozenset(out)


def _hand_in_library(view: C.CatsState, other: int, phase: str, trick: C.Trick, *returned: str) -> C.CatsState:
    """The view with the other seat's hand (and `returned` cards) moved into its library, at `phase` and `trick`."""
    s = view.seats[other]
    seats = list(view.seats)
    seats[other] = C.SeatState(s.commander, s.deck, (), s.hand + s.library + returned, s.discard, s.piles,
                               s.attached, s.marks, s.bonus, s.known)
    return C.CatsState(view.round, phase, tuple(seats), trick, 0, 0)


def observe(memory: Memory, view: C.CatsState, me: int) -> list[_Play]:
    """Bring the memory up to this decision from the seat's canonical view; return the plays it records now.

    A play is kept while the other hand has drawn nothing since: then its hand at that play is its hand now plus
    the cards it played from then on. Its Counter to this seat's Pounce is the one new card of it in view (bar a
    new Pounce); its Pounce is the trick's when this seat Counters.
    """
    other = 1 - me
    o = view.seats[other]
    sizes = (len(o.library), len(o.discard))
    seen = _in_view(view, other)
    if memory.sizes is not None and (sizes[0] < memory.sizes[0] or sizes[1] < memory.sizes[1]):
        memory.plays.clear()             # it drew: the hand those plays were chosen from is gone
        memory.pending = None
    new = seen - memory.seen
    pounce = view.trick.pounce if view.phase == C.COUNTER else None
    recorded = []
    if memory.pending is not None:
        countered = new - {pounce}
        if len(countered) == 1:
            held = memory.pending_held
            recorded.append(_Play(next(iter(countered)), memory.pending if held > 1 else None, held))
        memory.pending = None
    if pounce is not None:
        held = len(o.hand) + 1
        position = _hand_in_library(view, other, C.POUNCE, C.Trick(), pounce)
        recorded.append(_Play(pounce, position if held > 1 else None, held))
    memory.plays.extend(recorded)
    memory.seen, memory.sizes = seen, sizes
    return recorded


def after_pounce(memory: Memory, view: C.CatsState, me: int, card: str) -> None:
    """This seat Pounced `card`: keep the position the other seat Counters from."""
    other = 1 - me
    post = C.apply(view, C.Action(C.PLAY, me, card=card)).state
    memory.pending = _hand_in_library(post, other, post.phase, post.trick)
    memory.pending_held = len(view.seats[other].hand)


def _with_hand(position: C.CatsState, other: int, hand: list[str]) -> C.CatsState:
    """The position with `hand` in the other seat's hand, in (name, id) order, and the rest of its pool as library."""
    s = position.seats[other]
    held = sorted(hand, key=deck_index(s.deck, other)[0].__getitem__)
    taken = set(held)
    seats = list(position.seats)
    seats[other] = C.SeatState(s.commander, s.deck, tuple(held), tuple(c for c in s.library if c not in taken),
                               s.discard, s.piles, s.attached, s.marks, s.bonus, s.known)
    return C.CatsState(position.round, position.phase, tuple(seats), position.trick, 0, 0)


def worlds_for(state: C.CatsState, candidates: int, budget: Budget = HARD) -> int:
    """The worlds one search rolls out, from the rounds left and the candidates."""
    steps = STEPS_PER_ROUND * (C.ROUNDS - state.round + 1)
    return max(budget.min_worlds, min(budget.max_worlds, budget.steps // (candidates * steps)))


def rollout(state: C.CatsState, me: int) -> float:
    """Regular on both seats to the game's end: 1 for `me`'s win, 0.5 a draw, 0 a loss, plus the margin / 1000."""
    while (turn := C.to_move(state)) is not None:
        seat, phase = turn
        if phase == C.CLAIM:
            afters: dict = {}
            values = plans.claim_values(state, seat, afters)
            state = afters[max(values, key=values.__getitem__)]
            continue
        hand = state.seats[seat].hand
        card = hand[0] if len(hand) == 1 else plans.choose(state, seat)[1]
        state = C.apply(state, C.Action(C.PLAY, seat, card=card)).state
    result = C.outcome(state)
    won = 0.5 if result.winner is None else float(result.winner == me)
    return won + (result.totals[me] - result.totals[1 - me]) / 1000


class Hard:
    """The Hard policy for one seat: `choose(game)` returns ("play", card id) or ("claim", pile)."""

    def __init__(self, me: int, rng: random.Random, budget: Budget = HARD):
        self.me = me
        self.rng = rng
        self.budget = budget
        self.memory = Memory()

    def choose(self, game, deadline: float | None = None) -> tuple[str, str]:
        """The seat's choice. `deadline`, a `time.perf_counter()` reading, is the server's wall ceiling; None
        everywhere else."""
        me = self.me
        view = canonical(game.state, me)
        for play in observe(self.memory, view, me):
            if play.position is not None:
                self.memory.evidence += self.read(game, play, deadline)
        kind, choice = self._choose(game, view, deadline)
        if view.phase == C.POUNCE:
            after_pounce(self.memory, view, me, choice)
        return kind, choice

    def _choose(self, game, view: C.CatsState, deadline: float | None = None) -> tuple[str, str]:
        me = self.me
        if view.phase != C.CLAIM and len(view.seats[me].hand) == 1:
            return C.PLAY, view.seats[me].hand[0]
        kind, regular = plans.choose(view, me)
        if view.phase == C.CLAIM or self.memory.evidence < 0:
            return kind, regular
        options = self.candidates(view, regular)
        if len(options) == 1:
            return kind, regular
        return kind, self.search(game, options, deadline)

    def read(self, game, play: _Play, deadline: float | None = None) -> float:
        """How much more likely the play is from Regular than from random play: the share of hands dealt now
        (with the cards it played since put back) whose Regular plays that card, against one card in `held`.
        Past `deadline`, the share of the hands dealt so far; nothing when none was."""
        other, plays = 1 - self.me, self.memory.plays
        later = [p.card for p in plays[plays.index(play):]]
        name = play.position.spec(play.card).name
        hits = dealt = 0
        for world in self._deal(game, self._seeds(self.budget.hands), deadline):
            position = _with_hand(play.position, other, list(world.seats[other].hand) + later)
            hits += name in {position.spec(c).name for c in plans.play_choices(canonical(position, other), other)}
            dealt += 1
        return math.log((hits / dealt + FLOOR) * play.held) if dealt else 0.0

    def candidates(self, view: C.CatsState, regular: str) -> list[str]:
        """Regular's choice, then the hand's other names by Regular's worth of them (the first card of each name)."""
        values = plans.play_values(view, self.me)
        name = view.spec(regular).name
        others = sorted((c for c in values if view.spec(c).name != name), key=lambda c: -values[c])
        return [regular] + others[:self.budget.candidates - 1]

    def worlds(self, game, n: int) -> list[C.CatsState]:
        """`n` worlds: one from `fork_for_seat`, the others that world dealt again, each generator from `rng`."""
        return list(self._deal(game, self._seeds(n)))

    def _seeds(self, n: int) -> list[int]:
        return [self.rng.getrandbits(32) for _ in range(n)]

    def _deal(self, game, seeds: list[int], deadline: float | None = None) -> Iterator[C.CatsState]:
        """A world per seed, one at a time: the first from `fork_for_seat`, the others that world dealt again.
        It stops once `deadline` has passed."""
        me, first = self.me, None
        for seed in seeds:
            if deadline is not None and time.perf_counter() >= deadline:
                return
            if first is None:
                first = fork_for_seat(game, SEATS[me], PORT, random.Random(seed)).state
                yield first
            else:
                yield redealt(first, me, random.Random(seed))

    def search(self, game, options: list[str], deadline: float | None = None) -> str:
        """Regular's choice (`options[0]`), unless another option's mean gain over it, world by world, clears 0 by
        `sure` standard errors; then the one with the largest mean gain. Past `deadline`, on the worlds rolled out
        so far, or Regular's choice with fewer than `min_worlds`."""
        me = self.me
        values: list[list[float]] = [[] for _ in options]
        for w in self._deal(game, self._seeds(worlds_for(game.state, len(options), self.budget)), deadline):
            for value, o in zip(values, options):
                value.append(rollout(C.apply(w, C.Action(C.PLAY, me, card=o)).state, me))
        if len(values[0]) < self.budget.min_worlds:
            return options[0]
        best, gain = 0, 0.0
        for i in range(1, len(options)):
            diffs = [a - b for a, b in zip(values[i], values[0])]
            mean = sum(diffs) / len(diffs)
            spread = math.sqrt(sum((d - mean) ** 2 for d in diffs) / (len(diffs) - 1) / len(diffs))
            if mean > gain and mean > self.budget.sure * spread:
                best, gain = i, mean
        return options[best]
