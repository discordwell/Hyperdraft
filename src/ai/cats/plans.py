"""The Regular Cats policy: `docs/draft-door/games/cats.md` §2's priorities, computed on the core's rules.

Honest by construction. The policy's one input is the canonical world
(`port.canonical`): the core state with every card hidden from the seat dealt
in (name, id) order with no shuffle, the other hand's known cards first, and the
core's `seed` and `rng` set to 0. It is equal for every true state the seat
cannot tell apart, so nothing here can read the other hand or a library's order.
Where the policy needs the other seat's possible cards it counts the hidden pool
by name (`beaten_by`), never reading the canonical hand as a hand.

Every rule question goes to the core: who wins a trick (`decide_trick`, with the
numbers the trick would see), where a won trick's claim would be forced
(`claim_piles`), what a claim scores (`score`, `apply`), the caps (`cap`) and
whether a seat plays Sneaky cards at printed Value (`port.printed`). No rule is
written again here; Moods as Counter, Sneaky values, Gary and Trinket forfeits
all come from the core. Line numbers below are `cats.md`'s.

**Counter** (`respond`; the Pounce is on the table):

- The cards that win the trick are the candidates; play the one whose loss costs
  least, its keep value (lines 26-29). Under Sleek that is a card that ties, since
  a tie goes to the Counter.
- A win that the core would force into a pile where it loses points counts as a
  loss (line 43: the seat's own Snack at 4). A win whose forced claim scores
  nothing (the own Snack full, so Attention) comes after every win that scores,
  and before giving the trick away.
- If no card wins, throw the card of least keep value; among equals, one that
  draws when it loses (line 30). A win into lost points is thrown last.

**Pounce** (`main`):

- For each hand card, the copies of the other seat's unseen cards that would beat
  it as the Counter. Unseen: the other seat's list minus every card of it this
  seat has seen (in a pile, attached, discarded, played or known in its hand). A
  card that a known hand card beats is beaten by all. Play the card beaten by the
  fewest (lines 33-37; low Scrappy cards and Sneaky bluffs win this count on their
  own); ties go to the lower keep value. Which of their cards beat which of mine
  is read from `decide_trick` once per pair of lists and per order of the two
  seats' pile cards and hand sizes (`_Pair`): the function compares those numbers
  only with each other, so the orders are all it reads of them.
- A Trinket Pounce forfeits, so every card beats it. A card whose win the core
  would force into lost points counts as beaten by all (line 43; play note
  line 160).
- When every card is beaten by more than `THROWAWAY` of the unseen copies, the
  round is a throwaway: play the card of least keep value, as a Counter throws.

**Keep value**: how much a card is worth holding for a later Counter: the share
of the other seat's list, by copies, that it beats when that seat Pounces, read at
`KEEP_PILES` pile cards and `KEEP_HANDS` hand sizes. Computed once per pair of
lists (and the seats' Sneaky reading) and cached.

**Claim** (`choice`, offered only with two or more legal piles): each legal pile
scores the points the claim adds now (the core's total after it, minus before),
plus `DRAW_VALUE` per card in the seat's hand once the round has ended (so a
draw counts, and a draw that stops an empty hand's refill costs), plus
`FORCED_RISK` times the points the seat's hand cards would lose if each later
won a trick the core forces into a pile (line 43: filling the own Snack to 4
while holding own Snacks), plus the expected best points of the claims still to
come. Their number is binomial over
the rounds left with p = `LATER_CLAIM_CHANCE`. Each later claim adds 2 cards and
takes the exact marginal pile values under this seat's caps (`cap`) and pile
scoring (`score`, its per-pile points with plain cards), the best allocation for
each number of claims (lines 39-43). So a sure +6 now beats a possible +4 later.

Constants:

- `THROWAWAY = 0.5`: the share of unseen copies above which a Pounce is thrown.
- `DRAW_VALUE = 1.0`: points per card in hand after a claim's round, while rounds remain.
- `LATER_CLAIM_CHANCE = 0.5`: the chance the seat wins any later round.
- `FORCED_RISK = 0.5`: the weight of a hand card's later forced loss in a claim's value.
- `KEEP_PILES = (0, 0)` and `KEEP_HANDS = (4, 4)`: the numbers keep values are read at.
"""
from __future__ import annotations

from dataclasses import replace
from functools import lru_cache
from itertools import compress, product
from math import comb

from src.ai.cats.port import deck_index, printed
from src.engine import cats_core as C

THROWAWAY = 0.5
DRAW_VALUE = 1.0
LATER_CLAIM_CHANCE = 0.5
FORCED_RISK = 0.5
KEEP_PILES = (0, 0)
KEEP_HANDS = (4, 4)

_PLAIN = C.CardSpec("(a later claim's card)", C.CAT)  # stands for a later claim's cards when pricing piles
_CACHE_LIMIT = 4096
_pairs: dict = {}


def choose(world: C.CatsState, me: int) -> tuple[str, str]:
    """The seat's choice in the canonical world: ("play", card id) or ("claim", pile)."""
    seat, phase = C.to_move(world)
    if seat != me:
        raise ValueError(f"seat {me} does not owe the next action; seat {seat} does")
    if phase == C.CLAIM:
        return C.CLAIM_PILE, claim(world, me)
    return C.PLAY, (counter(world, me) if phase == C.COUNTER else pounce(world, me))


# ── Reading the world ────────────────────────────────────────────────────────


def _distinct(world: C.CatsState, me: int) -> list[tuple[str, C.CardSpec]]:
    """(card id, spec) for the first hand card of each name."""
    specs = deck_index(world.seats[me].deck, me)[1]
    seen, out = set(), []
    for cid in world.seats[me].hand:
        spec = specs[cid]
        if spec.name not in seen:
            seen.add(spec.name)
            out.append((cid, spec))
    return out


def _order(a: int, b: int) -> int:
    return (a > b) - (a < b)


def _numbers(order: int, me: int) -> tuple[int, int]:
    """Two counts by seat whose order, `me`'s against the other's, is `order`: what `decide_trick` reads of them."""
    pair = [0, 0]
    pair[me if order > 0 else 1 - me] = 1 if order else 0
    return tuple(pair)


class _Pair:
    """What one pair of lists gives, computed once: keep values, and which of their cards beat each of mine.

    `decide_trick` compares each seat's pile cards and hand size only with the other seat's (its contract),
    so the cards that beat my Pounce depend on those numbers only through the two orders. For each of my
    names and each of the nine order pairs, one row from `decide_trick` says which of their names beat it.
    """

    def __init__(self, me: int, mine: tuple, theirs: tuple, sneaky: tuple[bool, bool]):
        decide = C.decide_trick
        self.theirs = list({c.name: c for c in theirs}.values())
        slot = {c.name: i for i, c in enumerate(self.theirs)}
        self.slot = {C.card_id(1 - me, i): slot[c.name] for i, c in enumerate(theirs)}  # their card id -> its name's slot
        distinct = {c.name: c for c in mine}.values()
        self.keep = {spec.name: sum(decide(p, spec, lead=me, piles=KEEP_PILES, hands=KEEP_HANDS, printed=sneaky)[4] == me
                                    for p in theirs) / len(theirs)
                     for spec in distinct}
        self.rows: dict[tuple[str, int, int], tuple[int, ...]] = {}
        for piles, hands in product((-1, 0, 1), repeat=2):
            p, h = _numbers(piles, me), _numbers(hands, me)
            for spec in distinct:
                self.rows[spec.name, piles, hands] = tuple(
                    int(decide(spec, y, lead=1 - me, piles=p, hands=h, printed=sneaky)[4] != me) for y in self.theirs)


def _pair(world: C.CatsState, me: int, sneaky: tuple[bool, bool]) -> _Pair:
    mine, theirs = world.seats[me].deck, world.seats[1 - me].deck
    key = (me, deck_index(mine, me)[2], deck_index(theirs, 1 - me)[2], sneaky)
    pair = _pairs.get(key)
    if pair is None:
        if len(_pairs) > _CACHE_LIMIT:
            _pairs.clear()
        pair = _pairs[key] = _Pair(me, mine, theirs, sneaky)
    return pair


def _draws_on_lose(spec: C.CardSpec) -> bool:
    return any(type(e) is C.Triggered and e.when == C.LOSE and e.do == C.DRAW for e in spec.effects)


def _forced_gain(world: C.CatsState, me: int, cid: str) -> int | None:
    """The points a trick won with `cid` adds when the core forces its claim into one pile; None when it is free."""
    won = C.CatsState(world.round, C.CLAIM, world.seats, C.Trick(cid, cid, None, me, (cid, cid)), 0, 0)
    piles, forced = C.claim_piles(won)
    if forced is None:
        return None
    seat = world.seats[me]
    i = C.PILES.index(piles[0])
    grown = seat.piles[:i] + (seat.piles[i] + (cid, cid),) + seat.piles[i + 1:]
    seats = list(world.seats)
    seats[me] = replace(seat, piles=grown)
    return C.score(replace(world, seats=tuple(seats)), me).total - C.score(world, me).total


def _forced_loss(world: C.CatsState, me: int, cid: str) -> bool:
    """Whether winning a trick with `cid` makes the core force the claim into a pile where it loses points."""
    gain = _forced_gain(world, me, cid)
    return gain is not None and gain < 0


def _hands_after_both_play(world: C.CatsState) -> tuple[int, int]:
    """Each seat's hand size as the trick resolves, both cards played."""
    a, b = (len(s.hand) for s in world.seats)
    if world.phase == C.POUNCE:
        return a - 1, b - 1
    return (a - 1, b) if world.lead == 0 else (a, b - 1)


def _piles(world: C.CatsState) -> tuple[int, int]:
    return C.pile_cards(world, 0), C.pile_cards(world, 1)


# ── Counter ──────────────────────────────────────────────────────────────────


def _throw(world: C.CatsState, me: int, cards: list[tuple[str, C.CardSpec]], keep: dict[str, float]) -> str:
    """The card of least keep value, one that draws when it loses first among equals; a win into lost points last."""
    ranked = sorted(cards, key=lambda c: (keep[c[1].name], not _draws_on_lose(c[1])))
    for cid, _ in ranked:
        if not _forced_loss(world, me, cid):
            return cid
    return ranked[0][0]


def counter(world: C.CatsState, me: int) -> str:
    pounce_spec = world.spec(world.trick.pounce)
    hand = _distinct(world, me)
    sneaky = printed(world)
    keep = _pair(world, me, sneaky).keep
    piles, hands, decide = _piles(world), _hands_after_both_play(world), C.decide_trick
    wins = [c for c in hand if decide(pounce_spec, c[1], lead=me, piles=piles, hands=hands, printed=sneaky)[4] == me]
    empty = None  # the cheapest win whose forced claim scores nothing: still better than giving the trick away
    for cid, _ in sorted(wins, key=lambda c: keep[c[1].name]):
        gain = _forced_gain(world, me, cid)
        if gain is None or gain > 0:
            return cid
        if gain == 0 and empty is None:
            empty = cid
    return empty or _throw(world, me, hand, keep)


# ── Pounce ───────────────────────────────────────────────────────────────────


def beaten_by(world: C.CatsState, me: int, sneaky: tuple[bool, bool]) -> tuple[dict[str, int], int]:
    """Each hand card id -> the other seat's unseen copies that beat it as the Counter, and all its unseen copies.

    A card that a hand card this seat knows of beats is beaten by all of them.
    """
    pair = _pair(world, me, sneaky)
    other, known = world.seats[1 - me], world.seats[me].known
    counts = [0] * len(pair.theirs)
    for cid in (*(c for c in other.hand if c not in known), *other.library):
        counts[pair.slot[cid]] += 1
    total = sum(counts)
    piles, hands = _piles(world), _hands_after_both_play(world)
    orders = _order(piles[me], piles[1 - me]), _order(hands[me], hands[1 - me])
    known_specs = [world.spec(c) for c in known]
    out = {}
    for cid, spec in _distinct(world, me):
        if any(C.decide_trick(spec, k, lead=1 - me, piles=piles, hands=hands, printed=sneaky)[4] != me
               for k in known_specs):
            out[cid] = total
        else:
            out[cid] = sum(compress(counts, pair.rows[(spec.name, *orders)]))
    return out, total


def pounce(world: C.CatsState, me: int) -> str:
    sneaky = printed(world)
    keep = _pair(world, me, sneaky).keep
    specs = deck_index(world.seats[me].deck, me)[1]
    beaten, total = beaten_by(world, me, sneaky)
    for cid in sorted(beaten, key=lambda c: (beaten[c], keep[specs[c].name])):
        if beaten[cid] > THROWAWAY * total:
            break
        if not _forced_loss(world, me, cid):
            return cid
    return _throw(world, me, [(cid, specs[cid]) for cid in beaten], keep)


# ── Claim ────────────────────────────────────────────────────────────────────


def _pile_table(world: C.CatsState, me: int, claims: int) -> list[tuple[int, ...]]:
    """Per scoring pile, its points with 0, 2, 4, ... more plain cards: up to `claims` more claims, or its cap."""
    seat = world.seats[me]
    room = [min(claims, max(0, (C.cap(world, me, p) - len(seat.pile(p))) // 2)) for p in C.SCORING_PILES]
    plain = C.card_id(me, len(seat.deck))
    deck = seat.deck + (_PLAIN,)
    rows: list[list[int]] = [[], [], []]
    for k in range(max(room) + 1):
        piles = tuple(cards + (plain,) * (2 * min(k, room[i])) for i, cards in enumerate(seat.piles[:3])) + seat.piles[3:]
        seats = list(world.seats)
        seats[me] = C.SeatState(seat.commander, deck, seat.hand, seat.library, seat.discard, piles, seat.attached,
                                seat.marks, seat.bonus, seat.known)
        s = C.score(C.CatsState(world.round, world.phase, tuple(seats), world.trick, 0, 0), me)
        for i, points in enumerate((s.territory, s.nap, s.snack)):
            if k <= room[i]:
                rows[i].append(points)
    return [tuple(row) for row in rows]


@lru_cache(maxsize=4096)
def _best_by_count(rows: tuple[tuple[int, ...], ...]) -> tuple[int, ...]:
    """The most points m later claims add, for m from 0 to every claim the rows have room for."""
    gains = [[v - row[0] for v in row] for row in rows]
    best: list = [None] * (sum(len(row) - 1 for row in rows) + 1)
    for a, ga in enumerate(gains[0]):
        for b, gb in enumerate(gains[1]):
            for c, gc in enumerate(gains[2]):
                m, total = a + b + c, ga + gb + gc
                if best[m] is None or total > best[m]:
                    best[m] = total
    return tuple(best)


@lru_cache(maxsize=None)
def _binomial(n: int) -> tuple[float, ...]:
    p = LATER_CLAIM_CHANCE
    return tuple(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n + 1))


def expected_later(rows: list[tuple[int, ...]], rounds: int) -> float:
    """The expected best points of the claims still to come over `rounds` rounds, from the piles' rows."""
    if rounds <= 0:
        return 0.0
    best = _best_by_count(tuple(rows))
    most = len(best) - 1
    return sum(w * best[min(k, most)] for k, w in enumerate(_binomial(rounds)))


def claim_values(world: C.CatsState, me: int) -> dict[str, float]:
    """Each legal pile -> what claiming into it is worth: the points now, the hand it leaves, the claims to come.

    For a two-card claim the rows of later claims are read once, from the piles before it, and the chosen
    pile's row then starts one claim further on. A one-card claim (the winner of a Trinket forfeit) leaves
    its pile at an odd count, so its rows are read from the state after it.
    """
    rounds = C.ROUNDS - world.round
    before = C.score(world, me).total
    two = len(world.trick.claim) == 2
    rows = _pile_table(world, me, rounds + 1) if rounds and two else []
    values = {}
    for pile in C.claim_piles(world)[0]:
        after = C.apply(world, C.Action(C.CLAIM_PILE, me, pile=pile)).state
        value = C.score(after, me).total - before
        if rounds:
            value += DRAW_VALUE * len(after.seats[me].hand)
            value += FORCED_RISK * sum(min(0, _forced_gain(after, me, cid) or 0) for cid in world.seats[me].hand)
            if two:
                i = C.SCORING_PILES.index(pile)
                later = [row[1:] if j == i else row for j, row in enumerate(rows)]
            else:
                later = _pile_table(after, me, rounds)
            value += expected_later(later, rounds)
        values[pile] = value
    return values


def claim(world: C.CatsState, me: int) -> str:
    values = claim_values(world, me)
    return max(values, key=values.__getitem__)
