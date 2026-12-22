"""The Cats `GamePort` over the pure core `src.engine.cats_core` (PLAN §1.3).

The game is a `CatsGame`: a small mutable holder whose `state` is the current
frozen `CatsState`, so `apply` and `redeal` change it in place as the protocol
asks. It also carries what the ladder reads (cards played per seat and a
running digest of the events), never a growing event list, so a fork stays
small. Nothing on it is mutable but the holder, its play counts and the digest
string; the state is frozen and may be shared by a copy.

Seats are `"p1"` (core seat 0) and `"p2"` (core seat 1).

Decisions: a Pounce is `main`, a Counter `respond` and a claim `choice`.

Actions:

- at a Pounce or a Counter, one per hand card in hand order: id `play:<card id>`,
  kind `play_card`, `source` the card id, label the card's name;
- at a claim, one per pile in `cats_core.PILES` order: id `claim:<pile>`, kind
  `choose_pile`, `placement` `pile_<pile>`, label the pile's name. A pile that
  `claim_piles` does not offer carries the core's `check` reason.

`chance` is true for every Counter play and every claim: each can end the round,
and a round's end refills hands from a hidden library. A Pounce only lays the
card down, so it is false.

`view(game, seat)` holds what the seat may see: the round, the phase, the lead,
the trick, its own hand, both seats' piles, attached Trinkets, discards, marks,
bonus and Commanders, every hand and library size, and the other hand's cards
this seat knows (`SeatState.known`). Never the other hand beyond those, either
library's order, or the core's `seed` and `rng`. A core id names the seat and the
deck index, and the decks are public, so an id in the view names its card, and no
id of a card the seat cannot see is in it.

`redeal(game, seat, rng)` deals everything hidden from `seat` again from `rng`
alone. Two pools: the other seat's hand cards that `seat` does not know, with
that seat's library; and `seat`'s own library. Each is sorted by (name, id),
shuffled with `rng` and dealt back at the zones' sizes; known cards stay where
they are. The core's `seed` and `rng` are then reseeded from `rng`.

`canonical(state, seat)` is the same deal with no shuffle (each pool in
(name, id) order, the other hand's known cards first) and `seed` and `rng` set
to 0: one state for every true state that gives the seat one view. The Regular
bot reads only that (`plans.py`).
"""
from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field
from functools import lru_cache
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import cats_core as C

SEATS = ("p1", "p2")
SEAT_INDEX = {name: i for i, name in enumerate(SEATS)}
KIND = {C.POUNCE: "main", C.COUNTER: "respond", C.CLAIM: "choice"}
PLAY_CARD, CHOOSE_PILE = "play_card", "choose_pile"
_PILE_LABEL = {C.TERRITORY: "Territory", C.NAP: "Nap", C.SNACK: "Snack", C.ATTENTION: "Attention"}


@dataclass
class CatsGame:
    """A Cats game for the port: the frozen core state, cards played per seat, and a digest of every event."""

    state: C.CatsState
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""


def new_game(decks, seed: int) -> CatsGame:
    """A dealt game, as `cats_core.new_game` deals it."""
    return CatsGame(C.new_game(decks, seed))


def printed(state: C.CatsState) -> tuple[bool, bool]:
    """Whether each seat's cards use their printed Value under Sneaky, by seat: the core's `sneaky_printed`."""
    return C.sneaky_printed(state, 0), C.sneaky_printed(state, 1)


def play_action(state: C.CatsState, cid: str) -> Action:
    """The action that plays hand card `cid` at the Pounce or the Counter, as `legal` lists it."""
    return Action(f"play:{cid}", state.spec(cid).name, PLAY_CARD, source=cid, chance=state.phase == C.COUNTER)


def claim_action(state: C.CatsState, seat: int, pile: str) -> Action:
    """The action that claims the trick into `pile`, as `legal` lists it, with the core's reason when it is refused."""
    return Action(f"claim:{pile}", _PILE_LABEL[pile], CHOOSE_PILE, placement=f"pile_{pile}", chance=True,
                  disabled_reason=C.check(state, C.Action(C.CLAIM_PILE, seat, pile=pile)))


def core_action(state: C.CatsState, a: Action) -> C.Action | str:
    """The core action a port action asks of the seat to move, or the reason it names none (the server applies a
    bot's move through it)."""
    turn = C.to_move(state)
    if turn is None:
        return "The game is over."
    seat = turn[0]
    if a.kind == PLAY_CARD:
        return C.Action(C.PLAY, seat, card=a.source)
    if a.kind == CHOOSE_PILE:
        return C.Action(C.CLAIM_PILE, seat, pile=(a.placement or "").removeprefix("pile_"))
    return f"There is no action called {a.kind!r}."


class CatsPort:
    def decision(self, game: CatsGame) -> Optional[Decision]:
        turn = C.to_move(game.state)
        return None if turn is None else Decision(SEATS[turn[0]], KIND[turn[1]])

    def legal(self, game: CatsGame, d: Decision) -> list[Action]:
        state = game.state
        turn = C.to_move(state)
        if turn is None or SEATS[turn[0]] != d.seat or KIND[turn[1]] != d.kind:
            return []
        seat, phase = turn
        if phase == C.CLAIM:
            return [claim_action(state, seat, p) for p in C.PILES]
        return [play_action(state, cid) for cid in state.seats[seat].hand]

    def apply(self, game: CatsGame, a: Action) -> Result:
        action = core_action(game.state, a)
        if isinstance(action, str):
            return Result(False, action)
        step = C.apply(game.state, action)
        if not step.ok:
            return Result(False, step.reason or "")
        for e in step.events:
            if type(e) in (C.CardPlayed, C.TrinketPlayed):
                plays = game.plays[e.seat]
                name = step.state.spec(e.card).name
                plays[name] = plays.get(name, 0) + 1
        game.digest = hashlib.sha256((game.digest + repr(step.events)).encode()).hexdigest()
        game.state = step.state
        return Result(True, events=tuple(type(e).__name__ for e in step.events))

    def view(self, game: CatsGame, seat: str) -> View:
        state, me = game.state, SEAT_INDEX[seat]
        t = state.trick

        def public(s: C.SeatState) -> dict[str, Any]:
            return {
                "commander": s.commander.name if s.commander else None,
                "piles": {p: list(s.piles[i]) for i, p in enumerate(C.PILES)},
                "attached": {p: list(s.attached[i]) for i, p in enumerate(C.PILES)},
                "discard": list(s.discard),
                "marks": s.marks,
                "bonus": s.bonus,
                "hand_size": len(s.hand),
                "library_size": len(s.library),
            }

        return View.of(seat, {
            "seat": seat,
            "round": state.round,
            "phase": state.phase,
            "lead": SEATS[state.lead],
            "trick": {"pounce": t.pounce, "counter": t.counter, "rule": t.rule,
                      "winner": None if t.winner is None else SEATS[t.winner], "claim": list(t.claim)},
            "hand": list(state.seats[me].hand),
            "known": list(state.seats[me].known),
            "known_by_other": list(state.seats[1 - me].known),
            "seats": {SEATS[i]: public(s) for i, s in enumerate(state.seats)},
        })

    def outcome(self, game: CatsGame) -> Optional[Outcome]:
        result = C.outcome(game.state)
        if result is None:
            return None
        if result.totals[0] != result.totals[1]:
            cause = "higher total"
        elif result.attention[0] != result.attention[1]:
            cause = "more Attention"
        else:
            cause = "draw"
        winner = None if result.winner is None else SEATS[result.winner]
        return Outcome(winner, cause, game.state.round - 1)

    def known_lists(self, game: CatsGame) -> dict[str, list[str]]:
        return {SEATS[i]: [c.name for c in s.deck] for i, s in enumerate(game.state.seats)}

    def redeal(self, fork: CatsGame, seat: str, rng: random.Random) -> None:
        fork.state = redealt(fork.state, SEAT_INDEX[seat], rng)

    def facts(self, game: CatsGame) -> dict[str, Any]:
        return C.to_json(game.state)


PORT = CatsPort()


def _dealt(state: C.CatsState, me: int, rng: Optional[random.Random]) -> C.CatsState:
    """The hidden cards dealt again: shuffled by `rng` (a redeal), or in (name, id) order with `rng` None (canonical)."""
    mine, other = state.seats[me], state.seats[1 - me]
    known = mine.known
    slots = [i for i, cid in enumerate(other.hand) if cid not in known]
    pool = sorted([other.hand[i] for i in slots] + list(other.library), key=deck_index(other.deck, 1 - me)[0].__getitem__)
    own = sorted(mine.library, key=deck_index(mine.deck, me)[0].__getitem__)
    if rng is not None:
        rng.shuffle(pool)
        rng.shuffle(own)
        hand = list(other.hand)
        for i, cid in zip(slots, pool):
            hand[i] = cid
        seed = rng.getrandbits(32)
    else:
        hand = [cid for cid in known if cid in other.hand] + pool[:len(slots)]
        seed = 0
    seats = [None, None]
    seats[me] = C.SeatState(mine.commander, mine.deck, mine.hand, tuple(own), mine.discard, mine.piles, mine.attached,
                            mine.marks, mine.bonus, mine.known)
    seats[1 - me] = C.SeatState(other.commander, other.deck, tuple(hand), tuple(pool[len(slots):]), other.discard,
                                other.piles, other.attached, other.marks, other.bonus, other.known)
    return C.CatsState(state.round, state.phase, tuple(seats), state.trick, seed, 0)


_INDEX_LIMIT = 4096
_index: dict[tuple[int, int], tuple] = {}
_ranks: dict[tuple[tuple[str, ...], int], dict[str, int]] = {}


@lru_cache(maxsize=None)
def _ids(seat: int, size: int) -> tuple[str, ...]:
    return tuple(C.card_id(seat, i) for i in range(size))


def deck_index(deck: tuple, seat: int) -> tuple[dict[str, int], dict[str, C.CardSpec], tuple[str, ...]]:
    """For one seat's deck: each card id's place in (name, id) order, each id's spec, and the names in deck order.

    Cached by the deck object, which every state of one game (and of one fork) shares. Each game builds its
    own deck objects, so the (name, id) order, which the names alone fix, is also cached by the names.
    """
    hit = _index.get((id(deck), seat))
    if hit is not None and hit[0] is deck:
        return hit[1]
    if len(_index) > _INDEX_LIMIT:
        _index.clear()
    names, ids = tuple(c.name for c in deck), _ids(seat, len(deck))
    rank = _ranks.get((names, seat))
    if rank is None:
        if len(_ranks) > _INDEX_LIMIT:
            _ranks.clear()
        order = sorted(range(len(deck)), key=lambda i: (names[i], ids[i]))
        rank = _ranks[(names, seat)] = {ids[i]: r for r, i in enumerate(order)}
    value = (rank, dict(zip(ids, deck)), names)
    _index[(id(deck), seat)] = (deck, value)
    return value


def redealt(state: C.CatsState, seat: int, rng: random.Random) -> C.CatsState:
    """`redeal`'s deal of one state: everything hidden from `seat` dealt again from `rng` alone."""
    return _dealt(state, seat, rng)


def canonical(state: C.CatsState, seat: int) -> C.CatsState:
    """The state with everything hidden from `seat` dealt in (name, id) order: equal for every state with one view."""
    return _dealt(state, seat, None)
