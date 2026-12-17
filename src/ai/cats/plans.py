"""The Regular Cats policy: `docs/draft-door/games/cats.md` §2's priorities, computed on the core's rules.

Honest by construction. The policy's one input is the canonical world
(`port.canonical`): the core state with every card hidden from the seat dealt
in (name, id) order with no shuffle, the other hand's known cards first, and the
core's `seed` and `rng` set to 0. It is equal for every true state the seat
cannot tell apart, so nothing here can read the other hand or a library's order.
Where the policy needs the other seat's possible cards it counts them by name
(`_values`), never reading the canonical hand as a hand.

Every rule question goes to the core: who wins a trick (`decide_trick`, with the
numbers the trick would see), where a won trick's claim would be forced
(`claim_piles`), what a claim scores (`score`, `apply`), the caps (`cap`) and
whether a seat plays Sneaky cards at printed Value (`port.printed`). No rule is
written again here; Moods as Counter, Sneaky values, Gary and Trinket forfeits
all come from the core. Line numbers below are `cats.md`'s.

**The hand plan.** A hand refills only once it is empty (the core's rule 7), so
the cards in hand are the cards the seat plays over the next rounds, one a
round: a Pounce in each round it does not lead, a Counter in each it leads.
Each hand card has two values, both read from `decide_trick` against the other
seat's cards by copies, at the trick's own order of pile cards and hand sizes:

- as a Pounce, the share of the other seat's unseen copies it beats (lines
  33-37). Unseen: the other seat's hand cards this seat does not know, and its
  library. A card that a known card of the other hand beats is worth 0;
- as a Counter, the share of the other seat's cards in hand or library whose
  Pounce it beats (lines 26-29).

A Trinket forfeits, but the other seat then claims one card instead of two and
the Trinket attaches: it is worth `TRINKET` of a win in either role.

The plan of a set of cards is the most trick wins they bring over the rounds
they cover, each card in one round at the value of that round's role; when the
cards outnumber the rounds left, the best of them. What a card is worth holding
is what the plan of the hand loses without it.

**Counter** (`respond`; the Pounce is on the table): each hand card scores its
trick now plus the plan of the rest of the hand, and the highest is played. Its
trick now is 1 for a win; `ZERO_WIN` for a win whose forced claim scores 0;
-1 for a win the core would force into lost points (line 43: the own Snack at
4); `TRINKET` for a Trinket; 0 for a loss; plus `DRAW` when the card draws on
that win or loss. So the card that wins is the one whose absence costs the plan
least (lines 26-29; under Sleek a tie is the Counter's), and with no win the
card thrown is the one the plan needs least, one that draws first among equals
(line 30).

**Pounce** (`main`): each hand card scores its Pounce value now (-1 for a card
whose win the core would force into lost points: line 43, play note line 160)
plus the plan of the rest; the highest is played. Low Scrappy cards and Sneaky
bluffs win the count on their own (lines 33-37), and a round the hand cannot win
is thrown with the card the plan needs least.

Only the winner's own Snack forces its claim (rule 4), and a forced claim only
lowers a trick's worth, so an own Snack's forced claim is priced only once the
Snack would be played, and the choice is then made again (`_pick`).

Ties go to the card worth least now, then to the first in hand order: a strong
card held keeps its value for what the plan cannot see coming (a card drawn, a
card of the other seat's seen).

**Claim** (`choice`, offered only with two or more legal piles): each legal pile
scores the points the claim adds now (the core's total after it, minus before),
plus `DRAW_VALUE` per card in the seat's hand once the round has ended (so a
card's draw counts; an emptied hand has refilled before the claim, rule 7), plus
`FORCED_RISK` times the points the own Snacks in hand would lose if each won a
trick the core forces into Snack (line 43), counting only those the hand has too
few other cards to keep out of a trick before it is spent. Last, the expected
best points of the claims still to come. Their number is binomial over the
rounds left with p = `LATER_CLAIM_CHANCE`. Each later claim adds 2 cards and takes the exact marginal
pile values under this seat's caps (`cap`) and pile scoring (`score`, its
per-pile points with plain cards), the best allocation for each number of claims
(lines 39-43). So a sure +6 now beats a possible +4 later.

Constants:

- `TRINKET = 0.4`: a Trinket played, in trick wins (the other seat's claim halved, a Trinket attached).
- `ZERO_WIN = 0.5`: a win whose claim scores 0, in trick wins (it still denies the other seat its claim).
- `DRAW = 0.02`: a card drawn on a Counter's win or loss, in trick wins; it breaks ties (line 30).
- `DRAW_VALUE = 1.0`: points per card in hand after a claim's round, while rounds remain.
- `LATER_CLAIM_CHANCE = 0.5`: the chance the seat wins any later round.
- `FORCED_RISK = 0.5`: the weight of a held own Snack's later forced loss in a claim's value.
"""
from __future__ import annotations

from functools import lru_cache
from itertools import product
from math import comb
from typing import Callable

from src.ai.cats.port import deck_index, printed
from src.engine import cats_core as C

TRINKET = 0.4
ZERO_WIN = 0.5
DRAW = 0.02
DRAW_VALUE = 1.0
LATER_CLAIM_CHANCE = 0.5
FORCED_RISK = 0.5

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


def play_values(world: C.CatsState, me: int) -> dict[str, float]:
    """At a Pounce or a Counter: each hand card's worth to the policy (the first of each name), its trick now plus
    the plan of the rest of the hand, in trick wins. The Hard bot ranks its candidates by it."""
    keys: dict[str, tuple[float, float]] = {}
    (counter if world.phase == C.COUNTER else pounce)(world, me, keys)
    return {cid: key[0] for cid, key in keys.items()}


def play_choices(world: C.CatsState, me: int) -> list[str]:
    """At a Pounce or a Counter: the cards (the first of each name) the policy plays under some order of the hand.
    The Hard bot reads the other seat's plays against them, since it cannot see that seat's hand order."""
    keys: dict[str, tuple[float, float]] = {}
    (counter if world.phase == C.COUNTER else pounce)(world, me, keys)
    best = max(keys.values())
    return [cid for cid, key in keys.items() if key == best]


# ── Reading the world ────────────────────────────────────────────────────────


def _hand(world: C.CatsState, me: int) -> tuple[list[tuple[str, C.CardSpec]], list[str]]:
    """(card id, spec) for the first hand card of each name, in hand order; and every hand card's name."""
    specs = deck_index(world.seats[me].deck, me)[1]
    names, out = [], []
    for cid in world.seats[me].hand:
        spec = specs[cid]
        if spec.name not in names:
            out.append((cid, spec))
        names.append(spec.name)
    return out, names


def _order(a: int, b: int) -> int:
    return (a > b) - (a < b)


def _numbers(order: int, me: int) -> tuple[int, int]:
    """Two counts by seat whose order, `me`'s against the other's, is `order`: what `decide_trick` reads of them."""
    pair = [0, 0]
    pair[me if order > 0 else 1 - me] = 1 if order else 0
    return tuple(pair)


_BITS = 6  # a field of a packed count: more than the 30 cards of a deck
_FIELD = (1 << _BITS) - 1


class _Pair:
    """What one pair of lists gives, computed once: which of their cards beat each of mine, either way round.

    `decide_trick` compares each seat's pile cards and hand size only with the other seat's (its contract),
    so a trick's winner depends on those numbers only through the two orders. For each of my names and each
    of the nine order pairs, two rows from `decide_trick` over their names: which of their Counters beat my
    Pounce (`beats_pounce`), and which of their Pounces my Counter beats (`counters`).

    Counts of their cards by name are packed into one integer, `_BITS` bits a name (`bit` is a card's
    one); each row is packed the other way round, so that `_dot` reads a count's dot product with a row
    from a single multiplication.
    """

    def __init__(self, me: int, mine: tuple, theirs: tuple, sneaky: tuple[bool, bool]):
        decide = C.decide_trick
        self.theirs = list({c.name: c for c in theirs}.values())
        slot = {c.name: i for i, c in enumerate(self.theirs)}
        self.slot = {C.card_id(1 - me, i): slot[c.name] for i, c in enumerate(theirs)}  # their card id -> its name's slot
        self.bit = {cid: 1 << (_BITS * i) for cid, i in self.slot.items()}
        self.shift = _BITS * (len(self.theirs) - 1)
        distinct = {c.name: c for c in mine}.values()
        self.draws = {(spec.name, when): _draws(spec, when) for spec in distinct for when in (C.WIN, C.LOSE)}
        self.beats_pounce: dict[tuple[str, int, int], tuple[int, ...]] = {}
        self.counters: dict[tuple[str, int, int], tuple[int, ...]] = {}
        self.packed: dict[tuple[str, int, int], tuple[int, int]] = {}
        for piles, hands in product((-1, 0, 1), repeat=2):
            p, h = _numbers(piles, me), _numbers(hands, me)
            for spec in distinct:
                key = (spec.name, piles, hands)
                beats = self.beats_pounce[key] = tuple(
                    int(decide(spec, y, lead=1 - me, piles=p, hands=h, printed=sneaky)[4] != me) for y in self.theirs)
                counters = self.counters[key] = tuple(
                    int(decide(y, spec, lead=me, piles=p, hands=h, printed=sneaky)[4] == me) for y in self.theirs)
                self.packed[key] = self._reversed(beats), self._reversed(counters)

    def _reversed(self, row: tuple[int, ...]) -> int:
        return sum(b << (self.shift - _BITS * i) for i, b in enumerate(row))

    def dot(self, counts: int, row: int) -> int:
        """The sum over their names of a packed count times a packed row's entry."""
        return (counts * row >> self.shift) & _FIELD


def _pair(world: C.CatsState, me: int, sneaky: tuple[bool, bool]) -> _Pair:
    mine, theirs = world.seats[me].deck, world.seats[1 - me].deck
    key = (me, deck_index(mine, me)[2], deck_index(theirs, 1 - me)[2], sneaky)
    pair = _pairs.get(key)
    if pair is None:
        if len(_pairs) > _CACHE_LIMIT:
            _pairs.clear()
        pair = _pairs[key] = _Pair(me, mine, theirs, sneaky)
    return pair


def _draws(spec: C.CardSpec, when: str) -> bool:
    return any(type(e) is C.Triggered and e.when == when and e.do == C.DRAW for e in spec.effects)


def _forced_gain(world: C.CatsState, me: int, cid: str) -> int | None:
    """The points a trick won with `cid` adds when the core forces its claim into one pile; None when it is free.
    The trick's other card is priced as a second copy of `cid`, at a Counter too."""
    forced = C.forced_claim(world, me, cid, other=cid)
    if forced is None:
        return None
    pile, cards = forced
    seats, s, i = world.seats, world.seats[me], C.PILES.index(pile)
    grown = C.SeatState(s.commander, s.deck, s.hand, s.library, s.discard,
                        s.piles[:i] + (s.piles[i] + cards,) + s.piles[i + 1:], s.attached, s.marks, s.bonus, s.known)
    after = C.CatsState(world.round, world.phase, (grown, seats[1]) if me == 0 else (seats[0], grown), world.trick, 0, 0)
    return C.score(after, me).total - C.score(world, me).total


def _hands_after_both_play(world: C.CatsState) -> tuple[int, int]:
    """Each seat's hand size as the trick resolves, both cards played."""
    a, b = (len(s.hand) for s in world.seats)
    if world.phase == C.POUNCE:
        return a - 1, b - 1
    return (a - 1, b) if world.lead == 0 else (a, b - 1)


def _piles(world: C.CatsState) -> tuple[int, int]:
    return C.pile_cards(world, 0), C.pile_cards(world, 1)


# ── The hand plan ────────────────────────────────────────────────────────────


def _values(world: C.CatsState, me: int, pair: _Pair, orders: tuple[int, int], hand: list[tuple[str, C.CardSpec]]):
    """Each hand card's name -> its Pounce value and its Counter value."""
    other, known, bit, dot = world.seats[1 - me], world.seats[me].known, pair.bit, pair.dot
    hidden = [cid for cid in other.hand if cid not in known] + list(other.library)
    unseen = sum(map(bit.__getitem__, hidden))  # packed counts by name
    held = unseen + sum(bit[cid] for cid in other.hand if cid in known)  # every card it may Pounce
    n_unseen, n_held = len(hidden) or 1, len(other.hand) + len(other.library) or 1
    known_slots = [pair.slot[k] for k in known]
    p, c = {}, {}
    for cid, spec in hand:
        name = spec.name
        if spec.kind == C.TRINKET:
            p[name] = c[name] = TRINKET
            continue
        key = (name, *orders)
        beats, counters = pair.packed[key]
        if any(pair.beats_pounce[key][k] for k in known_slots):
            pv = 0.0
        else:
            pv = 1 - dot(unseen, beats) / n_unseen
        p[name], c[name] = pv, dot(held, counters) / n_held
    return p, c


@lru_cache(maxsize=None)
def _roles(rnd: int, me: int, n: int) -> tuple[int, int]:
    """How many Pounces and Counters `me` plays in the `n` rounds after `rnd`, up to the last round."""
    rounds = range(rnd + 1, min(C.ROUNDS, rnd + n) + 1)
    pounces = sum(1 for t in rounds if (0 if t % 2 else 1) != me)  # seat 0 leads the odd rounds
    return pounces, len(rounds) - pounces


def plan(cards: list[tuple[float, float]], pounces: int, counters: int) -> float:
    """The most trick wins `cards` (Pounce value, Counter value) bring over `pounces` and `counters` rounds,
    each card in at most one round.

    Some best plan Pounces only cards whose gap (Pounce value less Counter value) is at least every Counter
    card's: swapping a Pounce card and a Counter card of larger gap gains the difference. So with the cards
    in gap order, the Pounces are the best by Pounce value before some split, the Counters the best by
    Counter value after it.
    """
    return _split_best(sorted(cards, key=_gap, reverse=True), pounces, counters)


def _gap(card: tuple[float, float]) -> float:
    return card[0] - card[1]


def _split_best(by_gap: list[tuple[float, float]], pounces: int, counters: int) -> float:
    pv, cv = [p for p, _ in by_gap], [c for _, c in by_gap]
    best = 0.0
    for split in range(pounces, len(by_gap) - counters + 1):
        value = sum(sorted(pv[:split], reverse=True)[:pounces]) + sum(sorted(cv[split:], reverse=True)[:counters])
        if value > best:
            best = value
    return best


def rest_plans(cards: list[tuple[float, float]], pounces: int, counters: int) -> list[float]:
    """For each card, the `plan` of the other cards: what holding it is worth is the plan of all less this."""
    if len(cards) - 1 != pounces + counters:
        if not pounces + counters:
            return [0.0] * len(cards)
        if pounces + counters == 1:  # one round left: the best other card in its role
            values = [card[0 if pounces else 1] for card in cards]
            first, second = sorted(values, reverse=True)[:2]
            return [second if v == first else first for v in values]
        order = sorted(range(len(cards)), key=lambda i: _gap(cards[i]), reverse=True)
        return [_split_best([cards[j] for j in order if j != i], pounces, counters) for i in range(len(cards))]
    # Every other card is played: their Counter values, plus the `pounces` largest gaps of a Pounce over a
    # Counter. Leaving out a card whose gap is among the largest brings the next gap in.
    total = sum(cv for _, cv in cards)
    gaps = sorted((pv - cv for pv, cv in cards), reverse=True)
    top = sum(gaps[:pounces])
    if not pounces:
        return [total - cv for _, cv in cards]
    cut, next_gap = gaps[pounces - 1], gaps[pounces]
    return [total - cv + (top + next_gap - (pv - cv) if pv - cv >= cut else top) for pv, cv in cards]


def _pick(world: C.CatsState, me: int, hand: list[tuple[str, C.CardSpec]], names: list[str], now: dict[str, float],
          p: dict[str, float], c: dict[str, float], forced: Callable[[str, C.CardSpec, float], float],
          out: dict | None = None) -> str:
    """The card whose trick now plus the plan of the rest of the hand is worth most; ties to the one worth least now.
    `out`, when given, receives each card's (worth, minus its trick now) as the pick is made.

    Only the winner's own Snack forces its claim (rule 4), and a forced claim only ever lowers a trick's
    worth. So `forced` re-prices an own Snack's trick now only once it would be played, and the pick is made
    again; it gives what the eager pricing of every Snack would.
    """
    rest = rest_plans([(p[n], c[n]) for n in names], *_roles(world.round, me, len(names) - 1))
    priced = set()
    while True:
        best, pick = None, None
        for cid, spec in hand:
            value = (round(now[spec.name] + rest[names.index(spec.name)], 9), -now[spec.name])  # equal sums tie
            if out is not None:
                out[cid] = value
            if best is None or value > best:
                best, pick = value, (cid, spec)
        cid, spec = pick
        if spec.kind != C.SNACK_CARD or cid in priced:
            return cid
        priced.add(cid)
        now[spec.name] = forced(cid, spec, now[spec.name])


def _orders(world: C.CatsState, me: int) -> tuple[int, int]:
    """The orders `decide_trick` reads for this round's trick: pile cards, and hand sizes once both cards are out."""
    piles, hands = _piles(world), _hands_after_both_play(world)
    return _order(piles[me], piles[1 - me]), _order(hands[me], hands[1 - me])


def counter(world: C.CatsState, me: int, out: dict | None = None) -> str:
    hand, names = _hand(world, me)
    pair, orders = _pair(world, me, printed(world)), _orders(world, me)
    p, c = _values(world, me, pair, orders, hand)
    theirs = pair.slot[world.trick.pounce]
    now, wins = {}, set()
    for cid, spec in hand:
        name = spec.name
        if pair.counters[(name, *orders)][theirs]:  # this card wins the trick on the table
            wins.add(name)
            now[name] = 1.0 + (DRAW if pair.draws[name, C.WIN] else 0.0)
        else:
            now[name] = (TRINKET if spec.kind == C.TRINKET else 0.0) + (DRAW if pair.draws[name, C.LOSE] else 0.0)

    def forced(cid: str, spec: C.CardSpec, value: float) -> float:
        gain = _forced_gain(world, me, cid) if spec.name in wins else None
        if gain is None or gain > 0:
            return value
        return (ZERO_WIN if gain == 0 else -1.0) + (DRAW if pair.draws[spec.name, C.WIN] else 0.0)

    return _pick(world, me, hand, names, now, p, c, forced, out)


def pounce(world: C.CatsState, me: int, out: dict | None = None) -> str:
    hand, names = _hand(world, me)
    p, c = _values(world, me, _pair(world, me, printed(world)), _orders(world, me), hand)
    now = {spec.name: p[spec.name] for _, spec in hand}
    return _pick(world, me, hand, names, now, p, c, lambda cid, spec, value: -1.0 if _forced_gain(world, me, cid) < 0
                 else value, out)


# ── Claim ────────────────────────────────────────────────────────────────────


_tables: dict = {}


def _pile_table(world: C.CatsState, me: int, claims: int) -> list[tuple[int, ...]]:
    """Per scoring pile, its points with 0, 2, 4, ... more plain cards: up to `claims` more claims, or its cap.

    It reads only the seat's own piles, attached Trinkets and Commander (their effects set the caps and the
    points), so it is cached by those.
    """
    seat = world.seats[me]
    key = (me, deck_index(seat.deck, me)[2], seat.commander.name if seat.commander else None, seat.piles,
           seat.attached, claims)
    hit = _tables.get(key)
    if hit is None:
        if len(_tables) > 16 * _CACHE_LIMIT:
            _tables.clear()
        hit = _tables[key] = _table(world, me, claims)
    return hit


def _table(world: C.CatsState, me: int, claims: int) -> list[tuple[int, ...]]:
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


def _snack_risk(world: C.CatsState, after: C.CatsState, me: int, rounds: int) -> float:
    """What the own Snacks in hand may lose once the claim that gives `after` is made (line 43).

    A held Snack counts when the hand has too few other cards to keep it out of a trick before it is spent.
    """
    hand, spec = world.seats[me].hand, world.spec
    snacks = [cid for cid in hand if spec(cid).kind == C.SNACK_CARD]
    if not snacks:
        return 0.0
    loss = _forced_gain(after, me, snacks[0])
    must_play = max(0, min(rounds, len(hand)) - (len(hand) - len(snacks)))
    return FORCED_RISK * min(0, loss) * must_play


def claim_values(world: C.CatsState, me: int, afters: dict | None = None) -> dict[str, float]:
    """Each legal pile -> what claiming into it is worth: the points now, the hand it leaves, the claims to come.
    `afters`, when given, receives each pile's state after the claim.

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
        if afters is not None:
            afters[pile] = after
        value = C.score(after, me).total - before
        if rounds:
            value += DRAW_VALUE * len(after.seats[me].hand) + _snack_risk(world, after, me, rounds)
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
