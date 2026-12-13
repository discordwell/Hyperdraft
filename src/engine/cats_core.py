"""Cats as a pure core: frozen state, one legality rule, one `apply`, one `score`.

Nothing here touches `GameState`, interceptors, the global `random` or `uuid`.
A state is plain frozen data, so a state is its own fork. Same seed and same
actions give the same game in any process.

    state = new_game(decks, seed)            # decks: the two (commander_def, card_defs) pairs
    seat, phase = to_move(state)             # None once the game is over
    for action in legal_actions(state): ...
    step = apply(state, action)              # Step(ok, reason, state, events)

The rules as this core runs them
================================

1. Two seats, 0 and 1. Seat 0 is the human's seat against the bot. Each seat
   has a deck and a Commander. Hands start at 5 cards. A game is 9 rounds.
2. Seat 0 leads the odd rounds (1, 3, 5, 7, 9), seat 1 the even ones. The seat
   that does not lead plays first (the Pounce); the lead answers (the Counter).
3. The Pounce card's Category sets the rule. Sleek: highest Value wins.
   Fluffy: highest Value wins; on a tie, fewer pile cards wins. Scrappy: lowest
   Value wins; on a tie, fewer pile cards wins. Sneaky: the hidden Sneaky values
   decide; a card that is not Sneaky uses its printed Value. A Pounce with no
   Category (a Mood, a Snack) sets Sleek. A Mood's Value is 0. Every tie that
   is left goes to the Counter. "Pile cards" are the cards in Territory, Nap
   and Snack.
4. Only the winner's own Snack forces the claim into Snack.
5. Scores: Territory 1 a card, plus 5 at 6 or more cards; Nap 2 a card; Snack
   3 a card while it holds fewer than 5, else 1 a card; plus score bonuses.
   Attention breaks ties only. Caps: Territory 8, Nap 6, Snack 5, Attention none.
6. Where a claim may go (`claim_piles`, which `check`, `legal_actions` and
   `apply` all read). A free claim may go to each of Territory, Nap and Snack
   whose count plus the claimed cards is at most its cap; to Attention only
   when none has room. A forced claim goes to Snack while Snack holds fewer
   cards than its cap (so Snack at 4 takes both cards and stands at 6), else to
   Attention.
7. End of round: first the round-end effects, then every empty hand refills to
   5 from its library. A seat with no card at all loses the next trick, no card
   moves, and that round ends too. A draw from an empty library first shuffles
   the seat's discard into it; with both empty it draws nothing.
8. After round 9 the higher total wins; on equal totals, more Attention wins;
   else the game is a draw.
9. Every random step (the deal, a reshuffle) draws from `random.Random` seeded
   from the state's own `seed` and `rng` counter, never from the global
   `random` or a set's order.
10. A Mood played as Counter rewrites the trick's rule with its own rule, then
    its tie-break. A Mood played as Pounce is a Value-0 card with no Category.
11. A Trinket played is its seat's card for the round. It attaches to the pile
    it names, at most 2 Trinkets to a pile; with no room it goes to its seat's
    discard. Either way its seat forfeits the trick: the other seat still plays
    its card, wins, and claims that card alone. If both seats play a Trinket,
    no one wins and nothing is claimed. A Trinket card in a pile is a plain
    card.
13. A seat's Attention is its Attention pile cards plus its Attention marks,
    read only to break a tie.
15. Nap scores 2 a card with no separate maximum: the cap limits the pile.
16. "When this wins" and "when this loses" fire from the trick for the seat
    that played the card. "When this enters your <pile>" and "when claimed" fire
    at the claim for the claimer. "In your piles" effects count for the pile's
    owner. A card in a hand does nothing. On-win and on-lose effects come
    before the claim.
17. A claim with one legal pile is made in the same `apply`, and its `Claimed`
    event says why. The claim decision exists only when two or more piles are
    legal.

Card ids are the seat and the deck index: "s0c07" is seat 0's eighth deck card.
"""

from __future__ import annotations

import random
from dataclasses import dataclass, replace

ROUNDS = 9
HAND_SIZE = 5

TERRITORY, NAP, SNACK, ATTENTION = "territory", "nap", "snack", "attention"
PILES = (TERRITORY, NAP, SNACK, ATTENTION)
SCORING_PILES = (TERRITORY, NAP, SNACK)
CAPS = {TERRITORY: 8, NAP: 6, SNACK: 5}
TRINKETS_PER_PILE = 2
_PILE_INDEX = {pile: i for i, pile in enumerate(PILES)}

CAT, MOOD, SNACK_CARD, TRINKET, COMMANDER = "cat", "mood", "snack", "trinket", "commander"
CATEGORIES = ("Sleek", "Fluffy", "Scrappy", "Sneaky")

POUNCE, COUNTER, CLAIM, OVER = "pounce", "counter", "claim", "over"
PLAY, CLAIM_PILE = "play", "claim"

FORCED_BY_SNACK = "the winner's own Snack forces the claim into Snack"
FORCED_SNACK_FULL = "the winner's own Snack forces the claim, and Snack is full"
FORCED_NO_ROOM = "no pile but Attention has room"
FORCED_ONE_PILE = "only one pile has room"


# ── Cards ────────────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class CardSpec:
    """What the core reads from a card: its stats and its effects."""

    name: str
    kind: str                       # cat, mood, snack, trinket, commander
    value: int = 0
    category: str | None = None
    sneaky: int | None = None       # the hidden Sneaky value, printed per card
    pile: str | None = None         # the pile a Trinket attaches to
    effects: tuple = ()


_KINDS = (("CATS_CAT", CAT), ("CATS_MOOD", MOOD), ("CATS_SNACK", SNACK_CARD),
          ("CATS_TRINKET", TRINKET), ("CATS_COMMANDER", COMMANDER))


def spec_of(card_def) -> CardSpec:
    """Read a Cats card definition (src/cards/cats/CATS) into a CardSpec."""
    types = {t.name for t in card_def.characteristics.types}
    kind = next(k for type_name, k in _KINDS if type_name in types)
    attaches = getattr(card_def, "cats_attaches_to", None)
    return CardSpec(
        name=card_def.name,
        kind=kind,
        value=int(getattr(card_def, "cats_value", 0) or 0),
        category=getattr(card_def, "cats_category", None),
        sneaky=getattr(card_def, "cats_sneaky_value", None),
        pile=attaches.removeprefix("pile_") if attaches else None,
        effects=tuple(getattr(card_def, "cats_effects", ())),
    )


def card_id(seat: int, index: int) -> str:
    return f"s{seat}c{index:02d}"


# ── State ────────────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class SeatState:
    commander: CardSpec | None
    deck: tuple[CardSpec, ...]                  # card "s<seat>c<i>" is deck[i]
    hand: tuple[str, ...] = ()
    library: tuple[str, ...] = ()               # top first
    discard: tuple[str, ...] = ()
    piles: tuple[tuple[str, ...], ...] = ((), (), (), ())     # in PILES order
    attached: tuple[tuple[str, ...], ...] = ((), (), (), ())  # Trinkets, in PILES order
    marks: int = 0                              # Attention marks
    bonus: int = 0                              # score bonuses gained in play
    known: tuple[str, ...] = ()                 # opponent's hand cards this seat has seen

    def pile(self, name: str) -> tuple[str, ...]:
        return self.piles[_PILE_INDEX[name]]

    def trinkets(self, name: str) -> tuple[str, ...]:
        return self.attached[_PILE_INDEX[name]]


@dataclass(frozen=True)
class Trick:
    pounce: str | None = None
    counter: str | None = None
    rule: str | None = None         # what decides it so far: the Pounce's Category
    winner: int | None = None       # set while the winner owes a claim
    claim: tuple[str, ...] = ()     # the cards that claim takes


@dataclass(frozen=True)
class CatsState:
    round: int
    phase: str                      # pounce, counter, claim, over
    seats: tuple[SeatState, SeatState]
    trick: Trick
    seed: int
    rng: int                        # random steps taken so far

    @property
    def lead(self) -> int:
        return 0 if self.round % 2 else 1

    def spec(self, cid: str) -> CardSpec:
        return self.seats[int(cid[1])].deck[int(cid[3:])]


@dataclass(frozen=True)
class Action:
    kind: str                       # "play" or "claim"
    seat: int
    card: str | None = None
    pile: str | None = None

    def to_json(self) -> dict:
        return {"kind": self.kind, "seat": self.seat, "card": self.card, "pile": self.pile}


@dataclass(frozen=True)
class Step:
    ok: bool
    reason: str | None
    state: CatsState
    events: tuple = ()


@dataclass(frozen=True)
class Score:
    territory: int
    nap: int
    snack: int
    bonus: int
    attention: int
    total: int


@dataclass(frozen=True)
class Outcome:
    winner: int | None              # None: a draw
    totals: tuple[int, int]
    attention: tuple[int, int]


# ── Events ───────────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class CardPlayed:
    seat: int
    card: str
    role: str                       # pounce or counter


@dataclass(frozen=True)
class TrinketPlayed:
    seat: int
    card: str
    pile: str
    attached: bool                  # False: the pile had no room, so it went to the discard


@dataclass(frozen=True)
class TrickResolved:
    round: int
    pounce: tuple[int, str] | None  # (seat, card); None when no card was played
    counter: tuple[int, str] | None
    rule: str | None                # a Category, or a Counter Mood's test; None on a forfeit
    set_by: str | None              # the Category, or the Mood's name
    values: tuple[int, int] | None  # (Pounce's, Counter's) as compared
    tie: str | None                 # what settled equal values, else None
    winner: int | None              # None: no one wins
    forfeit: bool                   # a Trinket was played, or a seat had no card


@dataclass(frozen=True)
class Claimed:
    seat: int
    pile: str
    cards: tuple[str, ...]
    points: int                     # what the pile's score gained
    forced: str | None              # why no choice was offered, else None


@dataclass(frozen=True)
class Drew:
    seat: int
    count: int
    cause: str                      # the card's name, or "refill"
    card: str | None


@dataclass(frozen=True)
class Shuffled:
    seat: int
    count: int


@dataclass(frozen=True)
class RoundEnded:
    round: int


@dataclass(frozen=True)
class GameEnded:
    winner: int | None
    totals: tuple[int, int]
    attention: tuple[int, int]


# ── Queries ──────────────────────────────────────────────────────────────────


def to_move(state: CatsState) -> tuple[int, str] | None:
    """The seat that owes the next action and its phase, or None when the game is over."""
    if state.phase == POUNCE:
        return 1 - state.lead, POUNCE
    if state.phase == COUNTER:
        return state.lead, COUNTER
    if state.phase == CLAIM:
        return state.trick.winner, CLAIM
    return None


def cap(state, seat: int, pile: str) -> int | None:
    """How many cards a pile of this seat holds; None for Attention, which has no cap."""
    return CAPS.get(pile)


def trinket_cap(state, seat: int) -> int:
    return TRINKETS_PER_PILE


def pile_cards(state, seat: int) -> int:
    """Cards in the seat's three scoring piles."""
    piles = state.seats[seat].piles
    return len(piles[0]) + len(piles[1]) + len(piles[2])


def _played_by_winner(state) -> str:
    trick = state.trick
    return trick.pounce if trick.winner == 1 - state.lead else trick.counter


def _claim_piles(state, seat: int, played: str, n: int) -> tuple[tuple[str, ...], str | None]:
    """Rule 6: the piles a claim of `n` cards may go to, and why it is forced (None when free)."""
    piles = state.seats[seat].piles
    if state.spec(played).kind == SNACK_CARD:
        if len(piles[_PILE_INDEX[SNACK]]) < cap(state, seat, SNACK):
            return (SNACK,), FORCED_BY_SNACK
        return (ATTENTION,), FORCED_SNACK_FULL
    room = tuple(p for p in SCORING_PILES if len(piles[_PILE_INDEX[p]]) + n <= cap(state, seat, p))
    if not room:
        return (ATTENTION,), FORCED_NO_ROOM
    if len(room) == 1:
        return room, FORCED_ONE_PILE
    return room, None


def claim_piles(state: CatsState) -> tuple[tuple[str, ...], str | None]:
    """The piles the pending claim may go to, and why it is forced (None when the winner chooses)."""
    trick = state.trick
    return _claim_piles(state, trick.winner, _played_by_winner(state), len(trick.claim))


_TURN_WORDS = {POUNCE: "play the Pounce", COUNTER: "play the Counter", CLAIM: "claim a pile"}


def check(state: CatsState, action: Action) -> str | None:
    """A reason a player can read when `action` is not legal now, else None."""
    turn = to_move(state)
    if turn is None:
        return "The game is over."
    seat, phase = turn
    if action.seat != seat:
        return f"It is not your turn: seat {seat} is to {_TURN_WORDS[phase]}."
    if action.kind == PLAY:
        if phase == CLAIM:
            return "Claim a pile for the trick you won first."
        if action.card not in state.seats[seat].hand:
            return "That card is not in your hand."
        return None
    if action.kind == CLAIM_PILE:
        if phase != CLAIM:
            return "There is no trick to claim: play a card."
        piles, _ = claim_piles(state)
        if action.pile in piles:
            return None
        if action.pile not in PILES:
            return f"There is no pile called {action.pile!r}."
        if action.pile == ATTENTION:
            return "Attention takes a claim only when no other pile has room."
        n = len(state.trick.claim)
        return f"Your {action.pile.capitalize()} has no room for {n} more card{'s' if n > 1 else ''}."
    return f"There is no action called {action.kind!r}."


def legal_actions(state: CatsState) -> tuple[Action, ...]:
    """Every legal action of the seat to move (none once the game is over)."""
    turn = to_move(state)
    if turn is None:
        return ()
    seat, phase = turn
    if phase == CLAIM:
        candidates = [Action(CLAIM_PILE, seat, pile=p) for p in PILES]
    else:
        candidates = [Action(PLAY, seat, card=c) for c in state.seats[seat].hand]
    return tuple(a for a in candidates if check(state, a) is None)


def _pile_points(state, seat: int, pile: str) -> int:
    n = len(state.seats[seat].piles[_PILE_INDEX[pile]])
    if pile == TERRITORY:
        return n + (5 if n >= 6 else 0)
    if pile == NAP:
        return 2 * n
    if pile == SNACK:
        return 3 * n if n < 5 else n
    return 0


def score(state: CatsState, seat: int) -> Score:
    """The seat's score: each pile's points, bonuses, Attention (for ties only) and the total."""
    s = state.seats[seat]
    territory = _pile_points(state, seat, TERRITORY)
    nap = _pile_points(state, seat, NAP)
    snack = _pile_points(state, seat, SNACK)
    bonus = s.bonus
    attention = len(s.piles[_PILE_INDEX[ATTENTION]]) + s.marks
    return Score(territory, nap, snack, bonus, attention, territory + nap + snack + bonus)


def _outcome(state) -> Outcome:
    a, b = score(state, 0), score(state, 1)
    totals, attention = (a.total, b.total), (a.attention, b.attention)
    if a.total != b.total:
        winner = 0 if a.total > b.total else 1
    elif a.attention != b.attention:
        winner = 0 if a.attention > b.attention else 1
    else:
        winner = None
    return Outcome(winner, totals, attention)


def outcome(state: CatsState) -> Outcome | None:
    """The result once the game is over (winner None: a draw); None while it is being played."""
    return _outcome(state) if state.phase == OVER else None


# ── Apply ────────────────────────────────────────────────────────────────────


class _Seat:
    """A seat while `apply` changes it; frozen again into a SeatState at the end."""

    __slots__ = ("commander", "deck", "hand", "library", "discard", "piles", "attached", "marks", "bonus", "known")

    def __init__(self, s: SeatState) -> None:
        self.commander = s.commander
        self.deck = s.deck
        self.hand = list(s.hand)
        self.library = list(s.library)
        self.discard = list(s.discard)
        self.piles = [list(p) for p in s.piles]
        self.attached = [list(p) for p in s.attached]
        self.marks = s.marks
        self.bonus = s.bonus
        self.known = list(s.known)

    def freeze(self, opponent_hand: list[str]) -> SeatState:
        return SeatState(
            commander=self.commander,
            deck=self.deck,
            hand=tuple(self.hand),
            library=tuple(self.library),
            discard=tuple(self.discard),
            piles=tuple(tuple(p) for p in self.piles),
            attached=tuple(tuple(p) for p in self.attached),
            marks=self.marks,
            bonus=self.bonus,
            known=tuple(c for c in self.known if c in opponent_hand),
        )


class _Work:
    """The state while `apply` changes it. Reads like a CatsState for every query above."""

    def __init__(self, state: CatsState) -> None:
        self.round = state.round
        self.phase = state.phase
        self.seats = [_Seat(s) for s in state.seats]
        self.trick = state.trick
        self.seed = state.seed
        self.rng = state.rng
        self.events: list = []

    lead = CatsState.lead
    spec = CatsState.spec

    def random(self) -> random.Random:
        """The next random step's generator, from the state's own seed and counter (rule 9)."""
        rng = random.Random((self.seed << 32) | self.rng)
        self.rng += 1
        return rng

    def freeze(self) -> CatsState:
        a, b = self.seats
        return CatsState(
            round=self.round,
            phase=self.phase,
            seats=(a.freeze(b.hand), b.freeze(a.hand)),
            trick=self.trick,
            seed=self.seed,
            rng=self.rng,
        )


def apply(state: CatsState, action: Action) -> Step:
    """Take a legal action. A refused action returns the same state and the reason."""
    reason = check(state, action)
    if reason is not None:
        return Step(False, reason, state, ())
    w = _Work(state)
    if action.kind == PLAY:
        _play(w, action.seat, action.card)
    else:
        _claim(w, action.pile, None)
    return Step(True, None, w.freeze(), tuple(w.events))


def _play(w: _Work, seat: int, cid: str) -> None:
    w.seats[seat].hand.remove(cid)
    spec = w.spec(cid)
    role = POUNCE if w.phase == POUNCE else COUNTER
    if spec.kind == TRINKET:
        _attach(w, seat, cid, spec)
    else:
        w.events.append(CardPlayed(seat, cid, role))
    if role == POUNCE:
        rule = None if spec.kind == TRINKET else (spec.category or "Sleek")
        w.trick = Trick(pounce=cid, rule=rule)
        w.phase = COUNTER
        return
    w.trick = replace(w.trick, counter=cid)
    _resolve(w)


def _attach(w: _Work, seat: int, cid: str, spec: CardSpec) -> None:
    """Rule 11: a Trinket attaches to its pile, or goes to the discard when that pile has no room."""
    s = w.seats[seat]
    on_pile = s.attached[_PILE_INDEX[spec.pile]]
    room = len(on_pile) < trinket_cap(w, seat)
    (on_pile if room else s.discard).append(cid)
    w.events.append(TrinketPlayed(seat, cid, spec.pile, room))


def _value(w, seat: int, spec: CardSpec, sneaky: bool) -> int:
    if sneaky and spec.sneaky is not None:
        return spec.sneaky
    return spec.value


def _higher(a: int, b: int, pounce: int, counter: int) -> int | None:
    return pounce if a > b else counter if b > a else None


def _decide(w: _Work, pounce_card: str, counter_card: str):
    """The trick's winner, the rule that decided, what set it, the values compared and the tie-break used."""
    pounce, counter = 1 - w.lead, w.lead
    ps, cs = w.spec(pounce_card), w.spec(counter_card)
    rule = w.trick.rule
    sneaky = rule == "Sneaky"
    pv, cv = _value(w, pounce, ps, sneaky), _value(w, counter, cs, sneaky)
    if rule == "Scrappy":
        winner = _higher(cv, pv, pounce, counter)
    else:
        winner = _higher(pv, cv, pounce, counter)
    tie = None
    if winner is None and rule in ("Fluffy", "Scrappy"):
        winner = _higher(pile_cards(w, counter), pile_cards(w, pounce), pounce, counter)
        tie = "fewer pile cards" if winner is not None else None
    if winner is None:
        winner, tie = counter, "the Counter"
    return winner, rule, rule, (pv, cv), tie


def _resolve(w: _Work) -> None:
    trick = w.trick
    pounce, counter = 1 - w.lead, w.lead
    pc, cc = trick.pounce, trick.counter
    p_trinket, c_trinket = w.spec(pc).kind == TRINKET, w.spec(cc).kind == TRINKET
    plays = (pounce, pc), (counter, cc)
    if p_trinket and c_trinket:
        w.events.append(TrickResolved(w.round, *plays, None, None, None, None, None, True))
        _end_round(w)
        return
    if p_trinket or c_trinket:
        winner = counter if p_trinket else pounce
        w.events.append(TrickResolved(w.round, *plays, None, None, None, None, winner, True))
        won = cc if p_trinket else pc
        claim = (won,)
    else:
        winner, rule, set_by, values, tie = _decide(w, pc, cc)
        w.events.append(TrickResolved(w.round, *plays, rule, set_by, values, tie, winner, False))
        won = pc if winner == pounce else cc
        claim = (pc, cc)
    w.trick = Trick(pounce=pc, counter=cc, rule=trick.rule, winner=winner, claim=claim)
    piles, forced = _claim_piles(w, winner, won, len(claim))
    if len(piles) == 1:
        _claim(w, piles[0], forced)
    else:
        w.phase = CLAIM


def _claim(w: _Work, pile: str, forced: str | None) -> None:
    seat, cards = w.trick.winner, w.trick.claim
    before = _pile_points(w, seat, pile)
    w.seats[seat].piles[_PILE_INDEX[pile]].extend(cards)
    w.events.append(Claimed(seat, pile, cards, _pile_points(w, seat, pile) - before, forced))
    _end_round(w)


def _draw(w: _Work, seat: int, n: int, cause: str, card: str | None) -> None:
    s = w.seats[seat]
    drawn = 0
    for _ in range(n):
        if not s.library:
            if not s.discard:
                break
            cards = list(s.discard)
            s.discard.clear()
            w.random().shuffle(cards)
            s.library = cards
            w.events.append(Shuffled(seat, len(cards)))
        s.hand.append(s.library.pop(0))
        drawn += 1
    if drawn:
        w.events.append(Drew(seat, drawn, cause, card))


def _end_round(w: _Work) -> None:
    """Rule 7: round-end effects, refill each empty hand, then the next round or the end."""
    for seat in (0, 1):
        if not w.seats[seat].hand:
            _draw(w, seat, HAND_SIZE, "refill", None)
    w.events.append(RoundEnded(w.round))
    w.round += 1
    w.trick = Trick()
    if w.round > ROUNDS:
        w.phase = OVER
        result = _outcome(w)
        w.events.append(GameEnded(result.winner, result.totals, result.attention))
        return
    _start_round(w)


def _start_round(w: _Work) -> None:
    """Round-start effects; then a seat with no card at all loses this trick and the round ends."""
    holders = [seat for seat in (0, 1) if w.seats[seat].hand]
    if len(holders) == 2:
        w.phase = POUNCE
        return
    winner = holders[0] if holders else None
    w.events.append(TrickResolved(w.round, None, None, None, None, None, None, winner, True))
    _end_round(w)


# ── Building states ──────────────────────────────────────────────────────────


def _specs(decks) -> tuple[list[CardSpec | None], list[tuple[CardSpec, ...]]]:
    commanders = [spec_of(c) if c is not None else None for c, _ in decks]
    return commanders, [tuple(spec_of(c) for c in cards) for _, cards in decks]


def new_game(decks, seed: int) -> CatsState:
    """A dealt game: each deck shuffled from the seed, 5 cards to each hand, round 1."""
    commanders, specs = _specs(decks)
    seats = []
    for seat in (0, 1):
        ids = [card_id(seat, i) for i in range(len(specs[seat]))]
        random.Random((seed << 32) | seat).shuffle(ids)
        seats.append(SeatState(commanders[seat], specs[seat], hand=tuple(ids[:HAND_SIZE]),
                               library=tuple(ids[HAND_SIZE:])))
    w = _Work(CatsState(1, POUNCE, tuple(seats), Trick(), seed, 2))
    _start_round(w)
    return w.freeze()


_SEAT_KEYS = {"hand", "library", "discard", *PILES, "attached", "marks", "bonus"}


def position(decks, *, round: int = 1, seats=({}, {}), pounce: str | None = None, seed: int = 0) -> CatsState:
    """A state from data, at a Pounce (or at the Counter when `pounce` names the Pounce card).

    `decks` are the two (commander_def or None, card_defs) pairs; card ids follow each
    list's order. Each `seats[i]` may hold `hand`, `library` (top first), `discard`, a
    list per pile (`territory`, `nap`, `snack`, `attention`), `attached` ({pile: names})
    and the counts `marks` and `bonus`. A card is named by its name, owned by that seat,
    or by `(name, owner_seat)`. Each name takes the first unused copy from its owner's
    deck; the deck's unnamed cards go below the named library cards, in deck order.
    """
    if not 1 <= round <= ROUNDS:
        raise ValueError(f"round {round} is not 1 to {ROUNDS}")
    commanders, specs = _specs(decks)
    unused = [list(range(len(d))) for d in specs]

    def take(entry, seat: int) -> str:
        name, owner = (entry, seat) if isinstance(entry, str) else entry
        for i in unused[owner]:
            if specs[owner][i].name == name:
                unused[owner].remove(i)
                return card_id(owner, i)
        raise ValueError(f"{name!r} is not left in seat {owner}'s deck")

    built = []
    for seat, data in enumerate(seats):
        extra = set(data) - _SEAT_KEYS
        if extra:
            raise ValueError(f"seat {seat}: unknown keys {sorted(extra)}")
        piles = tuple(tuple(take(e, seat) for e in data.get(p, ())) for p in PILES)
        attached = [[] for _ in PILES]
        for pile, names in (data.get("attached") or {}).items():
            for name in names:
                cid = take(name, seat)
                if specs[seat][int(cid[3:])].pile != pile:
                    raise ValueError(f"{name!r} does not attach to {pile}")
                attached[_PILE_INDEX[pile]].append(cid)
        built.append({
            "hand": tuple(take(e, seat) for e in data.get("hand", ())),
            "library": [take(e, seat) for e in data.get("library", ())],
            "discard": tuple(take(e, seat) for e in data.get("discard", ())),
            "piles": piles,
            "attached": tuple(tuple(a) for a in attached),
        })
    trick, phase = Trick(), POUNCE
    if pounce is not None:
        seat = 1 - (0 if round % 2 else 1)
        cid = take(pounce, seat)
        spec = specs[seat][int(cid[3:])]
        if spec.kind == TRINKET:
            raise ValueError("a Trinket Pounce attaches at once: play it with apply")
        trick, phase = Trick(pounce=cid, rule=spec.category or "Sleek"), COUNTER
    out = []
    for seat, (data, b) in enumerate(zip(seats, built)):
        library = tuple(b["library"] + [card_id(seat, i) for i in unused[seat]])
        out.append(SeatState(commanders[seat], specs[seat], b["hand"], library, b["discard"], b["piles"],
                             b["attached"], data.get("marks", 0), data.get("bonus", 0)))
    return CatsState(round, phase, tuple(out), trick, seed, 0)


def to_json(state: CatsState) -> dict:
    """The state as JSON values: dicts with string keys, lists, strings, numbers, booleans and None."""
    def seat(s: SeatState) -> dict:
        return {
            "commander": s.commander.name if s.commander else None,
            "deck": [c.name for c in s.deck],
            "hand": list(s.hand),
            "library": list(s.library),
            "discard": list(s.discard),
            "piles": {p: list(s.piles[i]) for i, p in enumerate(PILES)},
            "attached": {p: list(s.attached[i]) for i, p in enumerate(PILES)},
            "marks": s.marks,
            "bonus": s.bonus,
            "known": list(s.known),
        }

    t = state.trick
    return {
        "round": state.round,
        "phase": state.phase,
        "seed": state.seed,
        "rng": state.rng,
        "trick": {"pounce": t.pounce, "counter": t.counter, "rule": t.rule, "winner": t.winner,
                  "claim": list(t.claim)},
        "seats": [seat(s) for s in state.seats],
    }
