"""Cats as a pure core: frozen state, one legality rule, one `apply`, one `score`.

Nothing here touches `GameState`, interceptors, the global `random` or `uuid`.
A state is plain frozen data, so a state is its own fork. Same seed and same
actions give the same game in any process. Each card's effects are data
(`CardSpec.effects`), and its printed rules text is rendered from that data
(`render_text`), so the text and the rules cannot disagree.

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
   and Snack; a seat is "behind" when it holds fewer pile cards than the other.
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
7. A hand refills as soon as a trick empties it: as the trick is decided,
   before any of its effects, each hand that holds no card draws 5 from its
   library. Every later draw of the round (a card's win, loss or entry draw, a
   round-end draw) adds to the new hand. At the round's end, after the round-end
   effects, a hand that is still empty draws 5 again. A seat with no card at all
   loses the next trick, no card moves, and that round ends too. A draw from an
   empty library first shuffles the seat's discard into it; with both empty it
   draws nothing.
8. After round 9 the higher total wins; on equal totals, more Attention wins;
   else the game is a draw.
9. Every random step (the deal, a reshuffle) draws from `random.Random` seeded
   from the state's own `seed` and `rng` counter, never from the global
   `random` or a set's order.
10. A Mood played as Counter rewrites the trick's rule with its own test, then
    its second test if it has one; a tie left goes to the Counter, the Mood's
    seat. A Mood played as Pounce is a Value-0 card with no Category.
11. A Trinket played is its seat's card for the round. It attaches to the pile
    it names, at most 2 Trinkets to a pile; with no room it goes to its seat's
    discard. Either way its seat forfeits the trick: the other seat still plays
    its card, wins, and claims that card alone. If both seats play a Trinket,
    no one wins and nothing is claimed. A Trinket's effects count only while it
    is attached; a Trinket card in a pile is a plain card.
12. Each Commander has an effect this core runs (its `effects`), always on for
    its seat.
13. A seat's Attention is its Attention pile cards plus its Attention marks,
    read only to break a tie.
14. The Sneaky value is printed on each card (`CardSpec.sneaky`); it is a stat,
    not rules text.
15. Nap scores 2 a card with no separate maximum: the cap limits the pile, so a
    Nap that holds 8 scores 16.
16. "When this wins" and "when this loses" fire from the trick for the seat
    that played the card. "When this enters your <pile>" and "when claimed" fire
    at the claim for the claimer, whoever played the card. "In your piles"
    effects count for the pile's owner. A card in a hand does nothing. On-win
    and on-lose effects come before the claim; the winner's card's first.
17. A claim with one legal pile is made in the same `apply`, and its `Claimed`
    event says why. The claim decision exists only when two or more piles are
    legal.

Card ids are the seat and the deck index: "s0c07" is seat 0's eighth deck card.
"""

from __future__ import annotations

import random
from dataclasses import dataclass, field, replace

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


# ── Effects: what a card does, as data ──────────────────────────────────────

# When a Triggered effect fires.
WIN = "win"                  # this card won its trick: for the seat that played it
LOSE = "lose"                # this card lost its trick: for the seat that played it
ENTER = "enter"              # this card was claimed into `pile`: for the claimer
CLAIMED = "claimed"          # this card was claimed, into any pile: for the claimer
ROUND_START = "round_start"  # each round's start
ROUND_END = "round_end"      # each round's end, or only the `rounds` named
FILLS = "fills"              # a claim makes the seat's `pile` reach its cap
EACH_CLAIM = "each_claim"    # each claim the seat makes
GAME_END = "game_end"        # counted in the score while its condition holds (piles only grow)
_STANDING_WHEN = frozenset({ROUND_START, ROUND_END, FILLS, EACH_CLAIM, GAME_END})

# What a Triggered effect does.
DRAW, MARK, POINTS, PEEK = "draw", "mark", "points", "peek"

# A Counter Mood's tests.
LOWEST, HIGHEST, FEWER_HAND, MORE_PILES, FEWER_PILES = "lowest", "highest", "fewer_hand", "more_piles", "fewer_piles"
_HIGH_WINS = {LOWEST: False, HIGHEST: True, FEWER_HAND: False, MORE_PILES: True, FEWER_PILES: False}


@dataclass(frozen=True)
class Triggered:
    """When `when` happens, do `do` `n` times: draw cards, gain Attention marks or points, or peek."""

    when: str
    do: str
    n: int = 1
    pile: str | None = None          # ENTER and FILLS: the pile
    rounds: tuple[int, ...] = ()     # ROUND_END: only these rounds
    if_behind: bool = False          # only while the seat holds fewer pile cards than the other
    if_full: str | None = None       # only while this pile of the seat's is full


@dataclass(frozen=True)
class PileCap:
    """The seat's `pile` holds `cap` cards."""

    pile: str
    cap: int


@dataclass(frozen=True)
class TrinketCap:
    """Each of the seat's piles holds `cap` Trinkets."""

    cap: int


@dataclass(frozen=True)
class PileScore:
    """The seat's `pile` scores `points` more: flat, per card, or per card of `category`."""

    pile: str
    points: int
    per_card: bool = False
    category: str | None = None      # per card of this Category
    at_least: int | None = None      # only while the pile holds at least this many cards
    below: int | None = None         # only while the pile holds fewer than this many cards
    most: int | None = None          # the bonus is at most this


@dataclass(frozen=True)
class SneakyPrinted:
    """Under Sneaky, the seat's cards use their printed Value."""


@dataclass(frozen=True)
class CounterRule:
    """Played as Counter, this Mood decides the trick by `test`, then `then` on a tie."""

    test: str
    then: str | None = None


_STATIC = (PileCap, TrinketCap, PileScore, SneakyPrinted)


def _is_standing(effect) -> bool:
    """An effect that counts while its card sits in a pile, is attached, or is a Commander."""
    if type(effect) is Triggered:
        return effect.when in _STANDING_WHEN
    return type(effect) in _STATIC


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
    standing: tuple = field(default=(), init=False, repr=False, compare=False)

    def __post_init__(self) -> None:
        object.__setattr__(self, "standing", tuple(e for e in self.effects if _is_standing(e)))


_KINDS = (("CATS_CAT", CAT), ("CATS_MOOD", MOOD), ("CATS_SNACK", SNACK_CARD),
          ("CATS_TRINKET", TRINKET), ("CATS_COMMANDER", COMMANDER))


def spec_of(card_def) -> CardSpec:
    """Read a Cats card definition (src/cards/cats/CATS) into a CardSpec; a CardSpec reads as itself."""
    if isinstance(card_def, CardSpec):
        return card_def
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


def with_effects(card_def, *effects, flavor: str = ""):
    """Give a card definition its effects and flavor, and print its rules text from the effects."""
    card_def.cats_effects = tuple(effects)
    card_def.flavor = flavor
    card_def.text = render_text(spec_of(card_def))
    return card_def


def card_id(seat: int, index: int) -> str:
    return f"s{seat}c{index:02d}"


# ── Rules text, rendered from the effects ───────────────────────────────────

_PILE_WORD = {TERRITORY: "Territory", NAP: "Nap", SNACK: "Snack", ATTENTION: "Attention"}
_TEST_WORDS = {LOWEST: "lowest Value", HIGHEST: "highest Value", FEWER_HAND: "fewer cards in hand",
               MORE_PILES: "more pile cards", FEWER_PILES: "fewer pile cards"}


def _rounds_words(rounds: tuple[int, ...]) -> str:
    if len(rounds) == 1:
        return f"round {rounds[0]}"
    return "rounds " + ", ".join(str(r) for r in rounds[:-1]) + f" and {rounds[-1]}"


def _when_words(e: Triggered, spec: CardSpec) -> str:
    if e.when == WIN:
        return "when this wins"
    if e.when == LOSE:
        return "when this loses"
    if e.when == ENTER:
        return f"when this enters your {_PILE_WORD[e.pile]}"
    if e.when == CLAIMED:
        return "when claimed"
    if e.when == ROUND_START:
        return "before each round"
    if e.when == ROUND_END:
        return f"after {_rounds_words(e.rounds)}" if e.rounds else "after each round"
    if e.when == FILLS:
        return "when full" if spec.kind == TRINKET and e.pile == spec.pile else f"when your {_PILE_WORD[e.pile]} fills"
    if e.when == EACH_CLAIM:
        return "whenever you claim a trick"
    raise ValueError(f"no trigger words for {e!r}")


def _do_words(e: Triggered) -> str:
    if e.do == DRAW:
        return "draw a card" if e.n == 1 else f"draw {e.n} cards"
    if e.do == MARK:
        return f"gain {e.n} Attention"
    if e.do == POINTS:
        return "gain 1 point" if e.n == 1 else f"gain {e.n} points"
    return "look at your opponent's hand"


def _subject(spec: CardSpec, pile: str) -> str:
    return "It" if spec.kind == TRINKET and pile == spec.pile else f"Your {_PILE_WORD[pile]}"


def _static_sentence(e, spec: CardSpec) -> str:
    if type(e) is PileCap:
        return f"{_subject(spec, e.pile)} holds {e.cap} cards."
    if type(e) is TrinketCap:
        return f"Each of your piles holds {e.cap} Trinkets."
    if type(e) is SneakyPrinted:
        return "Under Sneaky, your cards use their printed Value."
    if type(e) is PileScore:
        words = f"{_subject(spec, e.pile)} scores +{e.points}"
        if e.category:
            words += f" per {e.category} card"
        elif e.per_card:
            words += " per card"
        if e.at_least is not None:
            words += f" at {e.at_least}+ cards"
        if e.below is not None:
            words += f" while under {e.below} cards"
        if e.most is not None:
            words += f", at most +{e.most}"
        return words + "."
    if type(e) is CounterRule:
        then = f", then {_TEST_WORDS[e.then]}" if e.then else ""
        return f"As Counter: {_TEST_WORDS[e.test]} wins{then}."
    raise ValueError(f"no rules text for {e!r}")


def render_text(spec: CardSpec) -> str:
    """The card's rules text, one sentence per effect; triggered effects that share a trigger share a sentence."""
    in_piles = spec.kind in (CAT, MOOD, SNACK_CARD)
    sentences: list = []
    groups: dict = {}
    if spec.kind == TRINKET:
        sentences.append(f"Attaches to your {_PILE_WORD[spec.pile]}.")
    for e in spec.effects:
        if type(e) is not Triggered:
            sentences.append((e,))
            continue
        key = (e.when, e.pile, e.rounds, e.if_behind, e.if_full)
        if key not in groups:
            groups[key] = []
            sentences.append(groups[key])
        groups[key].append(e)
    out = []
    for item in sentences:
        if isinstance(item, str):
            out.append(item)
            continue
        e = item[0]
        prefix = "in your piles: " if in_piles and _is_standing(e) else ""
        if type(e) is not Triggered:
            text = _static_sentence(e, spec)
            out.append(prefix.capitalize() + text[0].lower() + text[1:] if prefix else text)
            continue
        does = " and ".join(_do_words(x) for x in item)
        cond = " if behind" if e.if_behind else ""
        if e.when == GAME_END:  # counted at the end: "gain 3 points if your Nap ends the game full"
            full = f" if your {_PILE_WORD[e.if_full]} ends the game full" if e.if_full else ""
            text = f"{prefix}{does}{cond}{full or ' at game end'}."
        else:
            full = f" if your {_PILE_WORD[e.if_full]} is full" if e.if_full else ""
            text = f"{prefix}{_when_words(e, spec)}, {does}{cond}{full}."
        out.append(text[0].upper() + text[1:])
    return " ".join(out)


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
    known: tuple[str, ...] = ()                 # the other seat's hand cards this seat has seen

    def pile(self, name: str) -> tuple[str, ...]:
        return self.piles[_PILE_INDEX[name]]

    def trinkets(self, name: str) -> tuple[str, ...]:
        return self.attached[_PILE_INDEX[name]]


@dataclass(frozen=True)
class Trick:
    pounce: str | None = None
    counter: str | None = None
    rule: str | None = None         # what decides it: the Pounce's Category, or the Counter Mood's test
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
    values: tuple[int, int] | None  # (Pounce's, Counter's) as compared: hidden values under Sneaky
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
    card: str | None                # the card's id; None for a Commander or a refill


@dataclass(frozen=True)
class Shuffled:
    seat: int
    count: int


@dataclass(frozen=True)
class Marked:
    seat: int
    count: int
    cause: str
    card: str | None


@dataclass(frozen=True)
class Scored:
    seat: int
    points: int
    cause: str
    card: str | None


@dataclass(frozen=True)
class Peeked:
    seat: int
    cards: tuple[str, ...]          # the other seat's hand, now known to `seat`
    cause: str
    card: str | None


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


def _active(state, seat: int) -> list:
    """(effect, spec, card id) for each standing effect that counts for the seat:
    its Commander's, its pile cards' (not a Trinket card's) and its attached Trinkets'."""
    out = []
    s = state.seats[seat]
    if s.commander is not None:
        out.extend((e, s.commander, None) for e in s.commander.standing)
    for pile in s.piles:
        for cid in pile:
            spec = state.spec(cid)
            if spec.standing and spec.kind != TRINKET:
                out.extend((e, spec, cid) for e in spec.standing)
    for pile in s.attached:
        for cid in pile:
            spec = state.spec(cid)
            out.extend((e, spec, cid) for e in spec.standing)
    return out


def _cap(active: list, pile: str) -> int | None:
    best = CAPS.get(pile)
    if best is None:
        return None
    for e, _, _ in active:
        if type(e) is PileCap and e.pile == pile and e.cap > best:
            best = e.cap
    return best


def cap(state, seat: int, pile: str) -> int | None:
    """How many cards a pile of this seat holds; None for Attention, which has no cap."""
    return _cap(_active(state, seat), pile)


def trinket_cap(state, seat: int) -> int:
    """How many Trinkets each pile of this seat holds."""
    return max([TRINKETS_PER_PILE] + [e.cap for e, _, _ in _active(state, seat) if type(e) is TrinketCap])


def pile_cards(state, seat: int) -> int:
    """Cards in the seat's three scoring piles."""
    piles = state.seats[seat].piles
    return len(piles[0]) + len(piles[1]) + len(piles[2])


def behind(state, seat: int) -> bool:
    return pile_cards(state, seat) < pile_cards(state, 1 - seat)


def _holds(state, seat: int, e: Triggered, active: list | None = None) -> bool:
    """Whether a Triggered effect's conditions hold for the seat now."""
    if e.rounds and state.round not in e.rounds:
        return False
    if e.if_behind and not behind(state, seat):
        return False
    if e.if_full is not None:
        full = _cap(_active(state, seat) if active is None else active, e.if_full)
        if len(state.seats[seat].piles[_PILE_INDEX[e.if_full]]) < full:
            return False
    return True


def _played_by_winner(state) -> str:
    trick = state.trick
    return trick.pounce if trick.winner == 1 - state.lead else trick.counter


def _claim_piles(state, seat: int, played: str, n: int) -> tuple[tuple[str, ...], str | None]:
    """Rule 6: the piles a claim of `n` cards may go to, and why it is forced (None when free)."""
    piles = state.seats[seat].piles
    active = _active(state, seat)
    if state.spec(played).kind == SNACK_CARD:
        if len(piles[_PILE_INDEX[SNACK]]) < _cap(active, SNACK):
            return (SNACK,), FORCED_BY_SNACK
        return (ATTENTION,), FORCED_SNACK_FULL
    room = tuple(p for p in SCORING_PILES if len(piles[_PILE_INDEX[p]]) + n <= _cap(active, p))
    if not room:
        return (ATTENTION,), FORCED_NO_ROOM
    if len(room) == 1:
        return room, FORCED_ONE_PILE
    return room, None


def claim_piles(state: CatsState) -> tuple[tuple[str, ...], str | None]:
    """The piles the pending claim may go to, and why it is forced (None when the winner chooses)."""
    trick = state.trick
    return _claim_piles(state, trick.winner, _played_by_winner(state), len(trick.claim))


def forced_claim(state: CatsState, seat: int, card: str, other: str | None = None) -> tuple[str, tuple[str, ...]] | None:
    """Where a trick the seat wins with `card` is claimed when rule 6 forces the claim, and the cards it claims;
    None when such a win's claim is the winner's choice.

    The claim takes the trick's cards as `apply` takes them, the Pounce first. The trick's other card is `other`
    when given. Otherwise, at a Counter the seat owes, it is the Pounce on the table, and after a Trinket Pounce
    (rule 11: a forfeit) there is none, so `card` is claimed alone. At a Pounce the Counter is not played yet, so
    it is assumed to be a second copy of `card`: exact for what a pile scores by its count of cards, off only where
    the unknown card's Category or its own pile effects would count, or where it is a Trinket.
    """
    if state.phase == COUNTER and seat == state.lead:
        pounce = state.trick.pounce if other is None else other
        cards = (card,) if state.spec(pounce).kind == TRINKET else (pounce, card)
    else:
        cards = (card, card if other is None else other)
    piles, forced = _claim_piles(state, seat, card, len(cards))
    return None if forced is None else (piles[0], cards)


_TURN_WORDS = {POUNCE: "play the Pounce", COUNTER: "play the Counter", CLAIM: "claim a pile"}


def check(state: CatsState, action: Action) -> str | None:
    """A reason a player can read when `action` is not legal now, else None."""
    turn = to_move(state)
    if turn is None:
        return "The game is over."
    seat, phase = turn
    if action.seat != seat:
        return f"It is not your turn: the other player is to {_TURN_WORDS[phase]}."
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
        return f"Your {_PILE_WORD[action.pile]} has no room for {n} more card{'s' if n > 1 else ''}."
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


def _pile_bonus(state, e: PileScore, cards) -> int:
    n = len(cards)
    if e.at_least is not None and n < e.at_least:
        return 0
    if e.below is not None and n >= e.below:
        return 0
    if e.category:
        points = e.points * sum(1 for cid in cards if state.spec(cid).category == e.category)
    elif e.per_card:
        points = e.points * n
    else:
        points = e.points
    return points if e.most is None else min(points, e.most)


def _pile_points(state, seat: int, pile: str, active: list) -> int:
    cards = state.seats[seat].piles[_PILE_INDEX[pile]]
    n = len(cards)
    if pile == TERRITORY:
        points = n + (5 if n >= 6 else 0)
    elif pile == NAP:
        points = 2 * n
    elif pile == SNACK:
        points = 3 * n if n < 5 else n
    else:
        points = 0
    for e, _, _ in active:
        if type(e) is PileScore and e.pile == pile:
            points += _pile_bonus(state, e, cards)
    return points


def score(state: CatsState, seat: int) -> Score:
    """The seat's score: each pile's points, bonuses, Attention (for ties only) and the total."""
    s = state.seats[seat]
    active = _active(state, seat)
    territory, nap, snack = (_pile_points(state, seat, p, active) for p in SCORING_PILES)
    bonus = s.bonus + sum(
        e.n for e, _, _ in active
        if type(e) is Triggered and e.when == GAME_END and e.do == POINTS and _holds(state, seat, e, active)
    )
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

    def freeze(self, other_hand: list[str]) -> SeatState:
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
            known=tuple(c for c in self.known if c in other_hand),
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

    def next_random(self) -> random.Random:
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


def _do(w: _Work, seat: int, e: Triggered, spec: CardSpec, cid: str | None) -> None:
    """Run one Triggered effect for the seat, when its conditions hold."""
    if not _holds(w, seat, e):
        return
    s = w.seats[seat]
    if e.do == DRAW:
        _draw(w, seat, e.n, spec.name, cid)
    elif e.do == MARK:
        s.marks += e.n
        w.events.append(Marked(seat, e.n, spec.name, cid))
    elif e.do == POINTS:
        s.bonus += e.n
        w.events.append(Scored(seat, e.n, spec.name, cid))
    elif e.do == PEEK:
        seen = w.seats[1 - seat].hand
        s.known.extend(c for c in seen if c not in s.known)
        w.events.append(Peeked(seat, tuple(seen), spec.name, cid))


def _fire(w: _Work, cid: str, when: str, seat: int, pile: str | None = None) -> None:
    """The card's own effects that `when` triggers (on its win, loss, entry or claim), for `seat`."""
    spec = w.spec(cid)
    for e in spec.effects:
        if type(e) is Triggered and e.when == when and (pile is None or e.pile == pile):
            _do(w, seat, e, spec, cid)


def _fire_standing(w: _Work, seat: int, when: str, pile: str | None = None, active: list | None = None) -> None:
    """The seat's standing effects that `when` triggers."""
    for e, spec, cid in _active(w, seat) if active is None else active:
        if type(e) is Triggered and e.when == when and (pile is None or e.pile == pile):
            _do(w, seat, e, spec, cid)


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


def _higher(a: int, b: int, first: int, second: int) -> int | None:
    """`first` when a > b, `second` when b > a, None on a tie."""
    return first if a > b else second if b > a else None


def decide_trick(pounce: CardSpec, counter: CardSpec, *, lead: int, piles: tuple[int, int],
                 hands: tuple[int, int], printed: tuple[bool, bool]) -> tuple:
    """Who wins a trick and why: rules 3, 10 and 11, the only copy of them.

    `pounce` and `counter` are the two cards' specs. `lead` is the round's lead,
    the seat that plays the Counter; the other seat played the Pounce. The rest
    are by seat (index 0 and 1), as they stand when the trick resolves, both
    cards already out of the hands:

    - `piles`: each seat's pile cards (`pile_cards`), read by Fluffy's and
      Scrappy's tie and by the pile-count Moods;
    - `hands`: each seat's hand size, read by a fewer-cards-in-hand Mood;
    - `printed`: whether the seat's cards use their printed Value under Sneaky
      (a `SneakyPrinted` effect counts for it), read only under Sneaky.

    It compares each seat's pile cards and hand size only with the other
    seat's, so which seat's number is larger is all it reads of them.

    The Pounce's Category sets the rule (no Category: Sleek); a Counter Mood
    with a `CounterRule` rewrites it; a Trinket forfeits. Returns the fields of
    `TrickResolved` after `round`, `pounce` and `counter`, in its order:
    `(rule, set_by, values, tie, winner, forfeit)`. `winner` is a seat, or None
    when both cards are Trinkets. It reads nothing but its arguments, so a bot
    may ask it about tricks that were never played; `apply` decides every trick
    through it.
    """
    p, c = 1 - lead, lead
    p_trinket, c_trinket = pounce.kind == TRINKET, counter.kind == TRINKET
    if p_trinket or c_trinket:
        return None, None, None, None, (None if p_trinket and c_trinket else c if p_trinket else p), True
    if counter.kind == MOOD:
        mood = next((e for e in counter.effects if type(e) is CounterRule), None)
        if mood is not None:
            return _decide_mood(mood, pounce, counter, p, c, piles, hands)
    rule = pounce.category or "Sleek"
    pv, cv = pounce.value, counter.value
    if rule == "Sneaky":
        if pounce.sneaky is not None and not printed[p]:
            pv = pounce.sneaky
        if counter.sneaky is not None and not printed[c]:
            cv = counter.sneaky
    if rule == "Scrappy":
        winner = _higher(cv, pv, p, c)
    else:
        winner = _higher(pv, cv, p, c)
    tie = None
    if winner is None and rule in ("Fluffy", "Scrappy"):
        winner = _higher(piles[c], piles[p], p, c)
        tie = "fewer pile cards" if winner is not None else None
    if winner is None:
        winner, tie = c, "the Counter"
    return rule, rule, (pv, cv), tie, winner, False


def _decide_mood(mood: CounterRule, ps: CardSpec, cs: CardSpec, p: int, c: int, piles, hands) -> tuple:
    if mood.test in (LOWEST, HIGHEST):
        pv, cv = ps.value, cs.value
    elif mood.test == FEWER_HAND:
        pv, cv = hands[p], hands[c]
    else:
        pv, cv = piles[p], piles[c]
    winner = _higher(pv, cv, p, c) if _HIGH_WINS[mood.test] else _higher(cv, pv, p, c)
    tie = None
    if winner is None and mood.then is not None:
        a, b = ps.value, cs.value
        winner = _higher(a, b, p, c) if _HIGH_WINS[mood.then] else _higher(b, a, p, c)
        tie = _TEST_WORDS[mood.then] if winner is not None else None
    if winner is None:
        winner, tie = c, "the Counter"
    return mood.test, cs.name, (pv, cv), tie, winner, False


def sneaky_printed(state: CatsState, seat: int) -> bool:
    """Whether the seat's cards use their printed Value under Sneaky: a `SneakyPrinted` effect counts for it
    (its Commander's, a pile card's or an attached Trinket's). `decide_trick` reads it as `printed`."""
    return any(type(e) is SneakyPrinted for e, _, _ in _active(state, seat))


def _resolve(w: _Work) -> None:
    lead = w.lead
    pc, cc = w.trick.pounce, w.trick.counter
    ps = w.spec(pc)
    # `printed` is read only under Sneaky, which only a Sneaky Pounce sets; skip `_active` otherwise.
    printed = (sneaky_printed(w, 0), sneaky_printed(w, 1)) if ps.category == "Sneaky" else (False, False)
    call = decide_trick(ps, w.spec(cc), lead=lead, piles=(pile_cards(w, 0), pile_cards(w, 1)),
                        hands=(len(w.seats[0].hand), len(w.seats[1].hand)), printed=printed)
    rule, _, _, _, winner, forfeit = call
    w.events.append(TrickResolved(w.round, (1 - lead, pc), (lead, cc), *call))
    _refill(w)
    if winner is None:
        _end_round(w)
        return
    won = pc if winner == 1 - lead else cc
    lost = None if forfeit else (cc if won == pc else pc)
    claim = (won,) if forfeit else (pc, cc)
    _fire(w, won, WIN, winner)
    if lost is not None:
        _fire(w, lost, LOSE, 1 - winner)
    w.trick = Trick(pounce=pc, counter=cc, rule=rule, winner=winner, claim=claim)
    piles, forced = _claim_piles(w, winner, won, len(claim))
    if len(piles) == 1:
        _claim(w, piles[0], forced)
    else:
        w.phase = CLAIM


def _claim(w: _Work, pile: str, forced: str | None) -> None:
    """The claim, then its effects: each card's entry and claim effects, then the seat's each-claim and fill effects."""
    seat, cards = w.trick.winner, w.trick.claim
    held = w.seats[seat].piles[_PILE_INDEX[pile]]
    active = _active(w, seat)
    full, count, before = _cap(active, pile), len(held), _pile_points(w, seat, pile, active)
    held.extend(cards)
    active = _active(w, seat)
    w.events.append(Claimed(seat, pile, cards, _pile_points(w, seat, pile, active) - before, forced))
    for cid in cards:
        _fire(w, cid, ENTER, seat, pile)
        _fire(w, cid, CLAIMED, seat)
    _fire_standing(w, seat, EACH_CLAIM, active=active)
    if full is not None and count < full <= len(held):
        _fire_standing(w, seat, FILLS, pile, active=active)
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
            w.next_random().shuffle(cards)
            s.library = cards
            w.events.append(Shuffled(seat, len(cards)))
        s.hand.append(s.library.pop(0))
        drawn += 1
    if drawn:
        w.events.append(Drew(seat, drawn, cause, card))


def _refill(w: _Work) -> None:
    """Rule 7: each hand that holds no card draws 5."""
    for seat in (0, 1):
        if not w.seats[seat].hand:
            _draw(w, seat, HAND_SIZE, "refill", None)


def _end_round(w: _Work) -> None:
    """Rule 7: round-end effects, a refill of each hand still empty, then the next round or the end.

    A hand the trick emptied refilled as the trick was decided (`_resolve`), so a draw here adds to it.
    """
    for seat in (0, 1):
        _fire_standing(w, seat, ROUND_END)
    _refill(w)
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
    for seat in (0, 1):
        _fire_standing(w, seat, ROUND_START)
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
    w = _Work(CatsState(1, POUNCE, tuple(SeatState(commanders[s], specs[s]) for s in (0, 1)), Trick(), seed, 0))
    for seat in (0, 1):
        ids = [card_id(seat, i) for i in range(len(specs[seat]))]
        w.next_random().shuffle(ids)
        w.seats[seat].hand, w.seats[seat].library = ids[:HAND_SIZE], ids[HAND_SIZE:]
    _start_round(w)
    return w.freeze()


_SEAT_KEYS = {"hand", "library", "discard", *PILES, "attached", "marks", "bonus"}


def position(decks, *, round: int = 1, seats=({}, {}), pounce: str | None = None, seed: int = 0) -> CatsState:
    """A state from data, at a Pounce (or at the Counter when `pounce` names the Pounce card).

    `decks` are the two (commander or None, cards) pairs, as card definitions or
    CardSpecs; card ids follow each list's order. Each `seats[i]` may hold `hand`,
    `library` (top first), `discard`, a list per pile (`territory`, `nap`, `snack`,
    `attention`), `attached` ({pile: names}) and the counts `marks` and `bonus`. A
    card is named by its name, owned by that seat, or by `(name, owner_seat)`. Each
    name takes the first unused copy from its owner's deck; the deck's unnamed cards
    go below the named library cards, in deck order. No effect fires while building.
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
        built.append((
            tuple(take(e, seat) for e in data.get("hand", ())),
            [take(e, seat) for e in data.get("library", ())],
            tuple(take(e, seat) for e in data.get("discard", ())),
            piles,
            tuple(tuple(a) for a in attached),
        ))
    trick, phase = Trick(), POUNCE
    if pounce is not None:
        seat = 1 if round % 2 else 0
        cid = take(pounce, seat)
        spec = specs[seat][int(cid[3:])]
        if spec.kind == TRINKET:
            raise ValueError("a Trinket Pounce attaches at once: play it with apply")
        trick, phase = Trick(pounce=cid, rule=spec.category or "Sleek"), COUNTER
    out = []
    for seat, (data, (hand, library, discard, piles, attached)) in enumerate(zip(seats, built)):
        library = tuple(library + [card_id(seat, i) for i in unused[seat]])
        out.append(SeatState(commanders[seat], specs[seat], hand, library, discard, piles, attached,
                             data.get("marks", 0), data.get("bonus", 0)))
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
