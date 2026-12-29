"""Yu-Gi-Oh! as a pure core: plain data, one list of moves, one ``take``. The table and its bots play this.

    d = new_duel(decks, seed)          # decks: two lists of card names, each with its extra deck
    d.ask                              # whose decision it is and of what kind; None once ``d.over``
    for move in moves(d): ...          # a move is (verb, card id, picks)
    take(d, move)                      # runs on to the next decision
    d.copy()                           # about 20 microseconds, so a bot can play a position out

How it runs. Nothing waits: what is still to happen lies on ``d.todo``, a stack of (name, arguments) steps, and ``run``
does them until somebody owes a decision. A card never picks for a player: it calls ``choose`` and goes on, with the
pick, in the step it names.

A face-down card answers. After an attack, a summon, a card played or the end of a turn, the other side is asked once
for each thing that happened, and may turn up a set card that fits the moment (``Card.answers``). An answer is a card
played, so it can be answered too: the links lie on ``d.chain`` and work backwards from the last.

Silence tells nothing: a side whose public deck could still hold a fitting card is asked even when it has none. The
seats in ``d.silent`` (a person's) are not shown that empty question; their silence is noted all the same. ``d.plain``
drops the empty questions altogether, for a bot that plays positions out. A seat in ``d.spared`` (a person's) is not asked
on its own turn what it adds to its own card, unless that would win or something of its own is about to go; and at the
end of the other side's turn a seat in ``d.silent`` is asked only about what it could not have hit when it was last asked.

Phases follow from what is done: an attack opens the battle, and a move that belongs before or after a battle closes
it for the turn. ``ends_battle`` says which.

The cards are in ``src/cards/yugioh/core_cards.py``; this file knows none of them by name.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable, NamedTuple, Optional

from src.engine import faults
from src.engine.types import new_id

START_LP, START_HAND, HAND_LIMIT, SLOTS, FIELD_SPELL = 8000, 5, 6, 5, 5
ATK, DEF, SET = "atk", "def", "set"  # how a monster stands; SET is face-down in defence
MONSTER, SPELL, TRAP = "monster", "spell", "trap"
FOREVER = 1 << 20  # a turn that does not come
STAYS = ("continuous", "equip", "field")  # spells and traps that stay on the field after they are played
MASK: Any = (1 << 64) - 1

Move = tuple[str, str, tuple[str, ...]]
PASS: Move = ("pass", "", ())
NO_ONE = "another type"  # named where a type is named: nobody on the field has it, and all that is wanted is the discard


@dataclass(frozen=True, eq=False)
class Card:
    """What a card is and does. Hooks take (duel, seat, card id, ...); a hook left out means it does nothing there."""

    name: str
    kind: str
    sub: str = "normal"  # monster: normal, effect, flip, fusion, token; spell and trap: normal, quick, continuous, ...
    text: str = ""
    held: str = ""  # what it says instead while it holds a monster, called {it}
    atk: int = 0
    df: int = 0
    level: int = 0
    attribute: str = ""
    race: str = ""
    art: int = 0  # the number printed on the card: names its picture
    # Playing it: the lists of targets it may take ([] when it cannot be played now), what it costs, what it does.
    picks: Optional[Callable[..., list]] = None
    do: Optional[Callable[..., None]] = None
    pay: Optional[Callable[..., int]] = None  # life points it costs
    give: Optional[Callable[..., tuple]] = None  # gives something up as it is played; returns the picks to go on with
    discard: Optional[Callable[..., list]] = None  # the hand cards of which one must be discarded to play it
    hits: Optional[Callable[..., tuple]] = None  # the cards it is about to hit, when they are not its targets
    # Answering. Moments: attack, summon, end, spell, trap, stays (a card that stays is played), hit (it is about to be
    # hit itself), saves (its owner's monsters are about to be destroyed), chain (any card is being played).
    answers: frozenset = frozenset()
    from_hand: bool = False  # a monster that answers from the hand
    own_turn: bool = True  # a trap that may also be turned up on its owner's own turn
    # Monsters
    tags: frozenset = frozenset()  # tough, pierce, twice, tires, no_normal, shy (destroyed when aimed at)
    on: dict = field(default_factory=dict)  # normal, tribute, flip, sent, slain, hurt, fought, killed, start, end
    use: Optional[Callable[..., list]] = None  # its own ability on your turn: the lists of targets
    used: Optional[Callable[..., None]] = None  # what the ability does
    each_turn: bool = True  # the ability works once a turn
    call: Optional[Callable[..., bool]] = None  # may be summoned its own way now
    called: Optional[Callable[..., None]] = None  # does that summon
    strength: Optional[Callable[..., int]] = None  # added to its own ATK while face-up
    # While it lies face-up on the field
    aura: Optional[Callable[..., int]] = None  # (d, its seat, seat of the monster, monster) -> ATK added
    lock: Optional[Callable[..., bool]] = None  # (d, its seat, seat of the monster, monster) -> it cannot attack
    guard: Optional[Callable[..., bool]] = None  # (d, its seat, itself, monster) -> the monster cannot be attacked
    gone: Optional[Callable[..., None]] = None  # it left the field (a card that stays)

    def __post_init__(self) -> None:
        def none(*_: Any) -> list:
            return []

        def the_same(d: "Duel", seat: int, cid: str, picks: tuple) -> tuple:
            return picks

        faults.spare(self, self.name, picks=none, pay=0, give=the_same, discard=none, hits=the_same, use=none, call=False,
                     strength=0, aura=0, lock=False, guard=False)

    def __reduce__(self):
        return named, (self.name,)


CARDS: dict[str, Card] = {}


def named(name: str) -> Card:
    return CARDS[name]


class Ask(NamedTuple):
    seat: int
    kind: str  # main, respond, choice
    moves: Optional[list]  # None at a main decision: ``moves`` works them out
    about: Any = None  # respond: the moment; choice: (card id, what for, step, arguments)


class Mon:
    """A monster on the field."""

    __slots__ = ("id", "card", "owner", "pos", "born", "moved", "hits", "plus", "temp", "used", "mark", "home",
                 "tired", "base", "seen")
    card: Card

    def __init__(self, cid: str = "", card: Any = None, owner: int = 0, pos: str = "", turn: int = 0):
        if card is None:  # a copy about to be filled
            return
        self.id, self.card, self.owner, self.pos, self.born = cid, card, owner, pos, turn
        self.moved = turn  # the last turn it arrived, attacked or changed how it stands
        self.hits = 0  # attacks made this turn
        self.plus = self.temp = 0  # ATK added for good, and until the end of the turn
        self.used = 0  # the last turn its ability was used
        self.mark = 0  # a counter some cards keep
        self.home = -1  # the seat it goes back to at the end of the turn
        self.tired = 0  # the last turn it cannot change how it stands
        self.base: Optional[tuple[int, int]] = None  # (atk, def) in place of the printed ones
        self.seen: tuple = ()  # face-down: what it let pass (for a guess at what it is)

    def copy(self) -> "Mon":
        new = Mon.__new__(Mon)
        new.id, new.card, new.owner, new.pos, new.born = self.id, self.card, self.owner, self.pos, self.born
        new.moved, new.hits, new.plus, new.temp, new.used = self.moved, self.hits, self.plus, self.temp, self.used
        new.mark, new.home, new.tired, new.base, new.seen = self.mark, self.home, self.tired, self.base, self.seen
        return new


class Back:
    """A spell or trap on the field."""

    __slots__ = ("id", "card", "owner", "up", "born", "on", "mark", "seen", "offered")
    card: Card

    def __init__(self, cid: str = "", card: Any = None, owner: int = 0, up: bool = False, turn: int = 0):
        if card is None:  # a copy about to be filled
            return
        self.id, self.card, self.owner, self.up, self.born = cid, card, owner, up, turn
        self.on = ""  # the monster it holds
        self.mark = 0  # turns counted
        self.seen: tuple = ()  # face-down: the moments it let pass, each (moment, size), and what a guess ruled out, (NOT, moment)
        self.offered: tuple = ()  # what its owner, a person, was last asked about doing with it (``_offer``)

    def copy(self) -> "Back":
        new = Back.__new__(Back)
        new.id, new.card, new.owner, new.up, new.born = self.id, self.card, self.owner, self.up, self.born
        new.on, new.mark, new.seen, new.offered = self.on, self.mark, self.seen, self.offered
        return new


class Duel:
    __slots__ = ("lp", "hand", "deck", "grave", "gone", "extra", "field", "back", "name", "owner", "lists", "turn",
                 "active", "phase", "summoned", "flags", "todo", "ask", "chain", "moment", "attack", "waiting", "spent",
                 "standing", "over", "seed", "known", "log", "shown", "mover", "plain", "silent", "spared")

    lp: list[int]
    hand: list[list[str]]
    deck: list[list[str]]
    grave: list[list[str]]
    gone: list[list[str]]
    extra: list[list[str]]
    field: list[list[Optional[Mon]]]
    back: list[list[Optional[Back]]]
    name: dict[str, str]
    owner: dict[str, int]
    lists: tuple
    turn: int
    active: int
    phase: str
    summoned: bool
    flags: dict
    todo: list
    ask: Optional[Ask]
    chain: list[list]
    moment: Optional[tuple]
    attack: Optional[list]
    waiting: list
    spent: list[str]
    standing: list[tuple[str, int]]
    over: Optional[tuple]
    seed: Any  # 64 bits
    known: frozenset
    log: Optional[list]
    shown: bool
    mover: int
    plain: bool
    silent: frozenset
    spared: frozenset

    def copy(self) -> "Duel":
        n = Duel.__new__(Duel)
        n.lp = self.lp[:]
        n.hand = [self.hand[0][:], self.hand[1][:]]
        n.deck = [self.deck[0][:], self.deck[1][:]]
        n.grave = [self.grave[0][:], self.grave[1][:]]
        n.gone = [self.gone[0][:], self.gone[1][:]]
        n.extra = [self.extra[0][:], self.extra[1][:]]
        n.field = [[m and m.copy() for m in row] for row in self.field]
        n.back = [[b and b.copy() for b in row] for row in self.back]
        n.name, n.owner = self.name, self.owner  # never changed in place: a token or a new deal makes new ones
        n.flags = self.flags.copy()
        n.lists, n.turn, n.active, n.phase = self.lists, self.turn, self.active, self.phase
        n.summoned, n.todo, n.ask = self.summoned, self.todo[:], self.ask
        n.chain = [link[:] for link in self.chain]
        n.moment, n.attack = self.moment, self.attack and self.attack[:]
        n.waiting, n.spent, n.standing = self.waiting[:], self.spent[:], self.standing[:]
        n.over, n.seed, n.known = self.over, self.seed, self.known
        n.log, n.shown, n.mover, n.plain, n.silent, n.spared = None, False, self.mover, self.plain, self.silent, self.spared
        return n

    # ---- reading
    def card(self, cid: str) -> Card:
        return CARDS[self.name[cid]]

    def mons(self, seat: int) -> list[Mon]:
        return [m for m in self.field[seat] if m is not None]

    def up(self, seat: int) -> list[Mon]:
        return [m for m in self.field[seat] if m is not None and m.pos != SET]

    def backs(self, seat: int) -> list[Back]:
        return [b for b in self.back[seat] if b is not None]

    def mon(self, cid: str) -> Optional[Mon]:
        for row in self.field:
            for m in row:
                if m is not None and m.id == cid:
                    return m
        return None

    def spell(self, cid: str) -> Optional[Back]:
        for row in self.back:
            for b in row:
                if b is not None and b.id == cid:
                    return b
        return None

    def side(self, cid: str) -> int:
        """The seat on whose side of the field the card lies; -1 when it is not on the field."""
        for seat in (0, 1):
            for m in self.field[seat]:
                if m is not None and m.id == cid:
                    return seat
            for b in self.back[seat]:
                if b is not None and b.id == cid:
                    return seat
        return -1

    def room(self, seat: int) -> int:
        """Free monster places."""
        return self.field[seat].count(None)

    def may_come(self, seat: int) -> int:
        """How many monsters may still be summoned to this side: none on the turn its Scapegoat was played."""
        return 0 if self.flag("no_summon", seat) else self.room(seat)

    def back_room(self, seat: int) -> int:
        return self.back[seat][:SLOTS].count(None)

    def flag(self, what: str, seat: int) -> bool:
        """Whether ``what`` holds for ``seat`` this turn."""
        return self.flags.get((what, seat)) == self.turn

    # ---- telling
    def say(self, *event: Any) -> None:
        if self.log is not None:
            self.log.append(event)


# ------------------------------------------------------------------------------------------------ numbers

def attack_of(d: Duel, m: Mon) -> int:
    card = m.card
    v = (m.base[0] if m.base else card.atk) + m.plus + m.temp
    if m.pos == SET:
        return v
    if card.strength is not None:
        v += card.strength(d, d.side(m.id), m)
    if d.standing:
        seat = -1
        for cid, where in d.standing:
            aura = CARDS[d.name[cid]].aura
            if aura is not None:
                if seat < 0:
                    seat = d.side(m.id)
                v += aura(d, where, seat, m)
    return v if v > 0 else 0


def raised_by(d: Duel, m: Mon) -> list[str]:
    """The cards on the field that change its ATK for as long as they lie there."""
    if m.pos == SET:
        return []
    seat = d.side(m.id)
    return [cid for cid, where in d.standing if (aura := CARDS[d.name[cid]].aura) is not None and aura(d, where, seat, m)]


def defence_of(d: Duel, m: Mon) -> int:
    return m.base[1] if m.base else m.card.df


class Clash(NamedTuple):
    """What an attack comes to when nothing answers it."""

    attack: int
    against: int  # the number it meets; 0 for a direct attack
    attacker_falls: bool
    target_falls: bool
    to_attacker: int  # life points the attacking side loses
    to_defender: int


def clash_of(d: Duel, a: Mon, t: Optional[Mon]) -> Clash:
    """The battle of ``a`` against ``t`` (None: a direct attack) as it stands now. A face-down target is worked out
    with what it truly is: only a side that may see it asks."""
    seat = d.side(a.id)
    foe = 1 - seat
    atk = attack_of(d, a)
    if t is not None and "decoy" in t.card.tags:
        big = stand_in(d, t)
        if big:
            t = Mon(big, CARDS[d.name[big]], foe, ATK, d.turn)
    if t is None:
        return Clash(atk, 0, False, False, 0, 0 if d.flag("unhurt", foe) or "painless" in a.card.tags else atk)
    if t.pos == SET and "quiet_kill" in a.card.tags:
        return Clash(atk, 0, False, True, 0, 0)
    a_falls = t_falls = False
    mine = theirs = 0
    if t.pos == ATK:
        val = attack_of(d, t)
        if atk > val:
            t_falls, theirs = True, atk - val
        elif atk < val:
            a_falls, mine = True, val - atk
        elif atk > 0:
            a_falls = t_falls = True
    else:
        val = defence_of(d, t)
        if atk > val:
            t_falls = True
            if "pierce" in a.card.tags:
                theirs = atk - val
        elif atk < val:
            mine = val - atk
    if t_falls and (d.flag("safe", foe) or _stands_firm(d, t, a)):
        t_falls = False
    if a_falls and (d.flag("safe", seat) or _stands_firm(d, a, t)):
        a_falls = False
    if "painless" in a.card.tags:
        mine = theirs = 0
    if "turns_pain" in a.card.tags:
        mine, theirs = 0, theirs + mine
    if "turns_pain" in t.card.tags:
        mine, theirs = mine + theirs, 0
    if d.flag("unhurt", foe):
        theirs = 0
    if d.flag("unhurt", seat):
        mine = 0
    return Clash(atk, val, a_falls, t_falls, mine, theirs)


def stand_in(d: Duel, t: Mon) -> str:
    """Who comes out of the graveyard to meet an attack on this monster; "" when nobody does."""
    seat = d.side(t.id)
    if "decoy" not in t.card.tags or t.pos == SET or seat < 0 or d.may_come(seat) == 0:
        return ""
    dead = [c for c in d.grave[seat] if (card := CARDS[d.name[c]]).race == "Dragon" and card.level >= 7 and "no_special" not in card.tags]
    return max(dead, key=lambda c: (CARDS[d.name[c]].atk, c), default="")


def _stands_firm(d: Duel, m: Mon, other: Mon) -> bool:
    """Battle with ``other`` cannot destroy it."""
    if "tough" in m.card.tags or "fears_light" in m.card.tags and other.card.attribute != "LIGHT":
        return True
    return "stubborn" in m.card.tags and attack_of(d, other) >= 1900


def past_traps(d: Duel, m: Mon) -> bool:
    """Whether traps do nothing to this monster."""
    return "past_traps" in m.card.tags and m.pos != SET


def coming(d: Duel) -> Optional[Clash]:
    """What the attack now declared comes to when nothing more answers it."""
    if d.attack is None or not _attack_on(d):
        return None
    a, t, _, how = d.attack
    c = clash_of(d, d.mon(a), d.mon(t) if t else None)
    if how == "spared":
        return c._replace(to_defender=0)
    if how == "turned":
        return c._replace(to_attacker=c.to_attacker + c.to_defender, to_defender=0)
    return c


def why_no_attack(d: Duel, m: Mon) -> Optional[str]:
    """Why this monster of the active side cannot attack now; None when it can."""
    seat = d.active
    if d.turn == 1:
        return "Nobody attacks on the first turn"
    if d.phase == "after":
        return "The battle is over for this turn"
    if d.flag("no_battle", seat):
        return "You gave up your attacks this turn"
    if m.pos != ATK:
        return "It stands in defence"
    if m.hits >= (2 if "twice" in m.card.tags else 1) + (1 if m.mark == -1 else 0):
        return "It has attacked"
    if d.flags.get(("held", m.id), -1) >= d.turn:
        return "It is frozen until the end of this turn" if m.tired >= d.turn else "It cannot attack this turn"
    if "own_lock" in m.card.tags and m.card.lock(d, seat, seat, m):
        return "It cannot attack alone"
    for cid, where in d.standing:
        card = CARDS[d.name[cid]]
        if card.lock is not None and cid != m.id and card.lock(d, where, seat, m):
            return f"{card.name} holds it back"
    return None


def targets_of(d: Duel, seat: int) -> list[str]:
    """The monsters of ``seat`` that may be attacked."""
    mons = d.mons(seat)
    guards = [g for g in mons if g.pos != SET and g.card.guard is not None]
    if not guards:
        return [m.id for m in mons]
    return [m.id for m in mons if not any(g.card.guard(d, seat, g, m) for g in guards)]


# ------------------------------------------------------------------------------------------------ chance

def rand(d: Duel, n: int) -> int:
    """A number below ``n`` from the duel's own generator (splitmix64)."""
    d.seed = (d.seed + 0x9E3779B97F4A7C15) & MASK
    z = d.seed
    z = ((z ^ (z >> 30)) * 0xBF58476D1CE4E5B9) & MASK
    z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & MASK
    return ((z ^ (z >> 31)) >> 11) % n


def shuffle(d: Duel, cards: list) -> None:
    for i in range(len(cards) - 1, 0, -1):
        j = rand(d, i + 1)
        cards[i], cards[j] = cards[j], cards[i]


# ------------------------------------------------------------------------------------------------ steps

OPS: dict[str, Callable[..., None]] = {}


def step(f: Callable[..., None]) -> Callable[..., None]:
    """A step that may lie on ``d.todo``, by its function's name."""
    if f.__name__ in OPS:
        raise ValueError(f"two steps are called {f.__name__}")
    OPS[f.__name__] = f if f.__module__ == __name__ else faults.skips(f, _card_of)
    return f


def _card_of(d: Duel, *args: Any) -> str:
    """The card a step of its own is about: the first one it was given."""
    return next((d.name[a] for a in args if isinstance(a, str) and a in d.name), "")


def run(d: Duel) -> None:
    while d.over is None and d.ask is None:
        if d.waiting and not d.chain:
            theirs_last = [w for w in d.waiting if w[0] != d.active][::-1] + [w for w in d.waiting if w[0] == d.active][::-1]
            d.waiting = []
            d.todo += [("trigger", w) for w in theirs_last]
        elif d.todo:
            name, args = d.todo.pop()
            OPS[name](d, *args)
        else:
            d.ask = Ask(d.active, "main", None)


def later(d: Duel, name: str, *args: Any) -> None:
    d.todo.append((name, args))


def choose(d: Duel, seat: int, cid: str, what: str, options: list, then: str, *args: Any, may: bool = False) -> None:
    """Ask ``seat`` for one of ``options``; the step ``then`` runs with ``args`` and the pick. With ``may`` it can
    take none (the pick is then None). With nothing to pick from, nothing happens."""
    if not options:
        return
    if len(options) == 1 and not may:
        later(d, then, *args, options[0])
        return
    listed: list[Move] = [("pick", cid, (o,)) for o in options]
    if may:
        listed.append(("pick", cid, ()))
    d.ask = Ask(seat, "choice", listed, (cid, what, then, args))


@step
def trigger(d: Duel, seat: int, cid: str, when: str, info: tuple) -> None:
    CARDS[d.name[cid]].on[when](d, seat, cid, *info)


def fire(d: Duel, seat: int, cid: str, when: str, *info: Any) -> None:
    """The card's effect for ``when`` waits its turn (after the cards being played have worked)."""
    if when in CARDS[d.name[cid]].on:
        d.waiting.append((seat, cid, when, info))


# ---- life and cards

def hurt(d: Duel, seat: int, n: int, by: str = "") -> None:
    if n <= 0:
        return
    d.lp[seat] = max(0, d.lp[seat] - n)
    d.say("hurt", seat, n, by)
    _settle_life(d)


def hurt_both(d: Duel, n: int, by: str) -> None:
    for seat in (0, 1):
        d.lp[seat] = max(0, d.lp[seat] - n)
        d.say("hurt", seat, n, by)
    _settle_life(d)


def heal(d: Duel, seat: int, n: int, by: str = "") -> None:
    d.lp[seat] += n
    d.say("heal", seat, n, by)


def _settle_life(d: Duel) -> None:
    dead = [seat for seat in (0, 1) if d.lp[seat] <= 0]
    if dead and d.over is None:
        d.over = (None if len(dead) == 2 else 1 - dead[0], "life")


def draw(d: Duel, seat: int, n: int = 1) -> None:
    for _ in range(n):
        if not d.deck[seat]:
            d.over = (1 - seat, "deck")
            return
        cid = d.deck[seat].pop()
        d.hand[seat].append(cid)
        if seat == d.mover:
            d.shown = True
        d.say("draw", seat, cid)


def forget(d: Duel, cid: str) -> None:
    """It lies open, or is mixed in again: there is no more secret for both sides to know."""
    if cid in d.known:
        d.known -= {cid}


def reveal(d: Duel, side: int, cid: str) -> None:
    """A card nobody but ``side`` knew is seen."""
    if side != d.mover and cid not in d.known:
        d.shown = True


def to_hand(d: Duel, seat: int, cid: str) -> None:
    """A card both sides saw goes to a hand."""
    d.hand[seat].append(cid)
    d.known |= {cid}
    d.say("take", seat, cid)


def discard(d: Duel, seat: int, cid: str) -> None:
    d.hand[seat].remove(cid)
    bury(d, cid)
    d.say("discard", seat, cid)


def discard_blind(d: Duel, seat: int) -> Optional[str]:
    """A card of the hand taken at random."""
    if not d.hand[seat]:
        return None
    cid = d.hand[seat][rand(d, len(d.hand[seat]))]
    d.shown = True
    discard(d, seat, cid)
    return cid


def bury(d: Duel, cid: str) -> None:
    forget(d, cid)
    if CARDS[d.name[cid]].sub != "token":
        d.grave[d.owner[cid]].append(cid)
        fire(d, d.owner[cid], cid, "buried")  # from wherever it was


# ---- coming and going on the field

def stand(d: Duel, seat: int, cid: str) -> None:
    """A face-up card's standing effects begin."""
    card = CARDS[d.name[cid]]
    if card.aura is not None or (card.lock is not None and "own_lock" not in card.tags):
        if (cid, seat) not in d.standing:
            d.standing.append((cid, seat))


def _unstand(d: Duel, cid: str) -> None:
    if d.standing:
        d.standing = [s for s in d.standing if s[0] != cid]


COLUMNS = (2, 1, 3, 0, 4)  # where each place of a row lies on the table, from the left: the first card stands in the middle


def next_places(row: list) -> tuple[int, int]:
    """Where the next card from the hand comes to lie: face-up, at the best place there is, and face-down, always further to the
    right. The same place twice when only one is left, (-1, -1) when there is none."""
    free = [i for i in range(len(row)) if row[i] is None]
    for i in free:
        beside = [j for j in free if COLUMNS[j] > COLUMNS[i]]
        if beside:
            return i, min(beside, key=lambda j: COLUMNS[j])
    return (free[0], free[0]) if free else (-1, -1)


def land(d: Duel, seat: int, cid: str, pos: str, how: str, at: int = -1) -> Optional[Mon]:
    """Put a monster on ``seat``'s field, at the first place or at ``at``; it must have left where it was. None when there
    is no place."""
    row = d.field[seat]
    if None not in row:
        return None
    m = Mon(cid, CARDS[d.name[cid]], d.owner[cid], pos, d.turn)
    row[at if at >= 0 else row.index(None)] = m
    if pos != SET:
        forget(d, cid)
        stand(d, seat, cid)
        settle_stance(d, m)
    d.say("land", seat, cid, m.pos, how)
    return m


def settle_stance(d: Duel, m: Mon) -> None:
    """A card may forbid a monster to stand in attack."""
    if m.pos == ATK and d.standing and held_down(d, m):
        m.pos = DEF


def held_down(d: Duel, m: Mon) -> bool:
    return any("kneel" in CARDS[d.name[cid]].tags and m.card.level >= 4 for cid, _ in d.standing)


def arrive(d: Duel, seat: int, cids: tuple[str, ...], how: str) -> None:
    """Face-up monsters just landed: the other side may answer, then their own effects come."""
    if cids:
        d.flags[("came", seat)] = d.turn
        later(d, "landed", seat, cids, how)
        later(d, "moment", "summon", seat, cids, "")


@step
def landed(d: Duel, seat: int, cids: tuple[str, ...], how: str) -> None:
    for cid in cids:
        if ("mute", cid) in d.flags:
            continue
        if how in ("normal", "tribute"):
            fire(d, seat, cid, "normal")
        if how in ("tribute", "flip", "special"):
            fire(d, seat, cid, how)


def summon(d: Duel, seat: int, cid: str, pos: str) -> Optional[Mon]:
    """A special summon from anywhere but the field."""
    if d.may_come(seat) == 0:
        return None
    for zone in (d.hand[seat], d.deck[0], d.deck[1], d.grave[0], d.grave[1], d.extra[seat]):
        if cid in zone:
            zone.remove(cid)
            break
    m = land(d, seat, cid, pos, "special")
    if m is not None and pos != SET:
        arrive(d, seat, (cid,), "special")
    return m


def token(d: Duel, seat: int, name: str, pos: str) -> Optional[Mon]:
    if d.room(seat) == 0:
        return None
    cid = new_id()
    d.name, d.owner = {**d.name, cid: name}, {**d.owner, cid: seat}
    return land(d, seat, cid, pos, "special")


def leave(d: Duel, cid: str) -> Optional[Any]:
    """Lift a card off the field with everything that hangs on it. The caller puts it where it goes."""
    for seat in (0, 1):
        row = d.field[seat]
        for i, m in enumerate(row):
            if m is not None and m.id == cid:
                row[i] = None
                d.flags.pop(("held", cid), None)
                _unstand(d, cid)
                _drop_held(d, cid)
                return m
        backs = d.back[seat]
        for i, b in enumerate(backs):
            if b is not None and b.id == cid:
                backs[i] = None
                _unstand(d, cid)
                if b.card.kind == MONSTER:  # swallowed by the monster it lay with
                    eater = d.mon(b.on) if b.on else None
                    if eater is not None:
                        eater.base = None
                elif b.card.gone is not None and b.up:
                    b.card.gone(d, seat, b)
                return b
    return None


def _drop_held(d: Duel, mon: str) -> None:
    """The cards that hold a monster go when it goes."""
    for row in d.back:
        for b in row:
            if b is not None and b.on == mon:
                b.on = ""
                leave(d, b.id)
                bury(d, b.id)


def destroy(d: Duel, cids: Any, by: str = "effect") -> list[str]:
    """Destroy cards on the field together. Returns those that fell."""
    fell = []
    for cid in cids:
        seat = d.side(cid)
        if seat < 0:
            continue
        what = leave(d, cid)
        if what is None:
            continue
        fell.append(cid)
        if (what.pos == SET) if isinstance(what, Mon) else not what.up:
            reveal(d, seat, cid)
        bury(d, cid)
        d.say("destroy", seat, cid, by)
        if isinstance(what, Mon):
            fire(d, what.owner, cid, "sent")
            fire(d, seat, cid, "fell")
            if by == "battle":
                fire(d, what.owner, cid, "slain")
    return fell


def banish(d: Duel, cid: str) -> None:
    """Off the field (or out of a graveyard or a hand) and out of the game."""
    if cid in d.spent and d.spell(cid) is not None:
        return
    seat = d.side(cid)
    if seat >= 0:
        what = leave(d, cid)
        if (what.pos == SET) if isinstance(what, Mon) else not what.up:
            reveal(d, seat, cid)
    else:
        for zone in (*d.grave, *d.hand, *d.deck):
            if cid in zone:
                zone.remove(cid)
                break
    forget(d, cid)
    if d.card(cid).sub != "token":
        d.gone[d.owner[cid]].append(cid)
    d.say("banish", seat, cid)


def spend(d: Duel, seat: int, cid: str) -> None:
    """A monster goes to the graveyard to pay for something."""
    m = leave(d, cid)
    if m is None:
        return
    bury(d, cid)
    d.say("tribute", seat, cid)
    fire(d, m.owner, cid, "sent")


def bounce(d: Duel, cid: str, *, on_deck: bool = False) -> None:
    """A card on the field goes back to its owner's hand, or on top of the deck: there both sides see it, whichever way it lay.
    One that has been played on this chain goes to the graveyard when that is over, and nowhere else."""
    if cid in d.spent and d.spell(cid) is not None:
        return
    seat = d.side(cid)
    what = leave(d, cid)
    if what is None:
        return
    owner = d.owner[cid]
    if d.card(cid).sub == "token":
        d.say("destroy", owner, cid, "effect")
        return
    down = (what.pos == SET) if isinstance(what, Mon) else not what.up
    if d.card(cid).sub == "fusion":
        d.extra[owner].append(cid)
    elif on_deck:
        d.deck[owner].append(cid)
    else:
        d.hand[owner].append(cid)
    if down and on_deck:
        reveal(d, seat, cid)
    if not down or on_deck:
        d.known |= {cid}
    d.say("bounce", owner, cid, "deck" if on_deck else "hand")


def give(d: Duel, cid: str, seat: int) -> bool:
    """The monster crosses to ``seat``'s side; with no place there nothing happens."""
    now = d.side(cid)
    if now == seat:
        return True
    if now < 0 or d.room(seat) == 0:
        return False
    i = next(i for i, m in enumerate(d.field[now]) if m is not None and m.id == cid)
    m, d.field[now][i] = d.field[now][i], None
    d.field[seat][d.field[seat].index(None)] = m
    if m.pos != SET:
        _unstand(d, cid)
        stand(d, seat, cid)
    d.say("cross", seat, cid)
    return True


def turn_down(d: Duel, m: Mon) -> None:
    """Face-down in defence: it forgets what was done to it, and what holds it falls off."""
    m.pos, m.plus, m.temp, m.mark, m.base = SET, 0, 0, 0, None
    m.used, m.seen, m.tired = 0, (), 0
    d.known |= {m.id}
    _unstand(d, m.id)
    _drop_held(d, m.id)
    d.say("down", d.side(m.id), m.id)


def turn_up(d: Duel, m: Mon, pos: str) -> None:
    """Face-up; its flip effect is the caller's to fire."""
    m.pos = pos
    seat = d.side(m.id)
    reveal(d, seat, m.id)
    forget(d, m.id)
    stand(d, seat, m.id)
    settle_stance(d, m)
    d.say("up", seat, m.id, m.pos)


def negate(d: Duel, seat: int) -> None:
    """The foe's play just below on the chain does nothing, and its card is destroyed."""
    if d.chain and d.chain[-1][1] != seat:
        below = d.chain[-1]
        below[4] = False
        d.say("negate", below[1], below[0])
        if below[2] == "do" and d.spell(below[0]) is not None:
            destroy(d, [below[0]])


# ---- playing a card

def link(d: Duel, seat: int, cid: str, verb: str, picks: tuple, hits: tuple = ()) -> None:
    """Something is being played: it goes on the chain, and the other side may answer it."""
    d.chain.append([cid, seat, verb, picks, True, hits])
    later(d, "chain", 1 - seat, 0)


@step
def chain(d: Duel, seat: int, passes: int) -> None:
    """``seat`` may answer what is on the chain; when both let it be, the chain works backwards."""
    found = answers(d, seat)
    if seat in d.spared and seat == d.active and all(link[1] == seat for link in d.chain) and not _worth_asking(d, seat, passes, found):
        _chain_on(d, seat, passes)  # and nobody notes that it let anything pass: it was not asked
    elif found or _asked_for_show(d, seat, ("chain", 0)):
        later(d, "chain", seat, passes)
        _asks(d, seat, found)
    else:
        _chain_on(d, seat, passes)


def _worth_asking(d: Duel, seat: int, passes: int, found: list[Move]) -> bool:
    """Whether one of these on top of ``seat``'s own cards wins, or something that ``seat`` has on the field goes when it adds nothing."""
    if not found:
        return False
    played = [link[0] for link in d.chain]
    had = [m.id for m in d.mons(seat)] + [b.id for b in d.backs(seat) if b.id not in played]
    left = _come_of(d, seat, passes, found, PASS)
    if left is not None and left.over is None and any(left.side(c) != seat for c in had):
        return True
    ends = [_come_of(d, seat, passes, found, move) for move in found]
    return any(n is not None and n.over is not None and n.over[0] == seat for n in ends)


def _come_of(d: Duel, seat: int, passes: int, found: list[Move], move: Move) -> Optional[Duel]:
    """What the chain comes to when ``seat`` does this and nothing more follows; None where that turns up a hidden card, for being asked would tell of it."""
    n = d.copy()
    n.plain = True
    later(n, "chain", seat, passes)
    n.ask = Ask(seat, "respond", found + [PASS], n.moment)
    take(n, move, seat)
    while not n.shown and n.over is None and n.ask is not None and n.ask.kind == "respond":
        take(n, PASS, seat)
    return None if n.shown else n


def _asked_for_show(d: Duel, seat: int, what: tuple) -> bool:
    """A seat with nothing to answer: whether it is asked all the same."""
    if d.plain or not might_answer(d, seat):
        return False
    if seat in d.silent:
        _let_pass(d, seat, what)
        return False
    return True


def _let_pass(d: Duel, seat: int, what: tuple) -> None:
    """Its face-down cards saw this and stayed down; the other side may draw its own conclusions."""
    for b in d.back[seat]:
        if b is not None and not b.up and b.born < d.turn:
            b.seen = _and_this(b.seen, what)


def _and_this(seen: tuple, what: tuple) -> tuple:
    """What a card has seen, with this. It keeps twelve; when it is full, a greater thing takes the place of the smallest of its kind, and one of a new kind
    that of one it has seen more than once: what it tells is the greatest of each kind."""
    if len(seen) < 12:
        return seen + (what,)
    same = [i for i, (kind, _) in enumerate(seen) if kind == what[0]]
    if same:
        least = min(same, key=lambda i: int(seen[i][1]))
        return seen if seen[least][1] >= what[1] else seen[:least] + (what,) + seen[least + 1:]
    kinds = [kind for kind, _ in seen]
    for i, kind in enumerate(kinds):
        if kind != NOT and kinds.count(kind) > 1:
            return seen[:i] + seen[i + 1:] + (what,)
    return seen


def _chain_on(d: Duel, seat: int, passes: int) -> None:
    if passes == 0:
        later(d, "chain", 1 - seat, 1)
    else:
        later(d, "resolve")


@step
def resolve(d: Duel) -> None:
    if not d.chain:
        for cid in d.spent:
            if d.spell(cid) is not None:
                leave(d, cid)
                bury(d, cid)
        d.spent = []
        return
    cid, seat, verb, picks, alive, _ = d.chain.pop()
    later(d, "resolve")
    card = CARDS[d.name[cid]]
    if not alive:
        d.say("nothing", seat, cid)
        return
    if verb != "do":
        OPS[verb](d, seat, cid, picks)
        return
    if card.kind != MONSTER and card.sub in STAYS:
        if d.spell(cid) is None:
            d.say("nothing", seat, cid)
            return
        stand(d, seat, cid)
    d.say("works", seat, cid)
    if card.do is not None:
        card.do(d, seat, cid, picks)
    if card.sub == "equip" and d.spell(cid) is not None and not d.spell(cid).on:
        leave(d, cid)  # nothing to hold
        bury(d, cid)


@step
def moment(d: Duel, kind: str, actor: int, cids: tuple[str, ...], target: str) -> None:
    """Something happened that the other side may answer. Asked again after each answer, until it lets it be."""
    if kind == "attack" and d.attack is not None:
        target = d.attack[1]  # another may have stepped in
    again = d.moment is not None  # it has just been answered
    d.moment = (kind, actor, cids, target)
    if not _still(d):
        d.moment = None
        return
    seat = 1 - actor
    found = answers(d, seat)
    if kind == "end" and (_own_only(d, seat, found) or seat in d.silent and not again and not _news(d, found)):
        found = []  # nobody is stopped for that; on a turn of its own it can still do it
    if found or _asked_for_show(d, seat, _size(d, kind, cids)):
        later(d, "moment", kind, actor, cids, target)
        _asks(d, seat, found)
    else:
        d.moment = None


def _asks(d: Duel, seat: int, found: list[Move]) -> None:
    d.ask = Ask(seat, "respond", found + [PASS], d.moment)
    if seat in d.silent and not d.plain:
        for b in d.backs(seat):
            its = tuple([one for m in found if m[1] == b.id for one in _offer(d, m)])
            b.offered = its or b.offered


def _offer(d: Duel, move: Move) -> list[tuple]:
    """What a person is offered with this answer, as far as it matters whether it was offered before: each card it hits, and whether that
    lies open. A card that is not as good on its owner's own turn is offered anew every turn."""
    _, cid, picks = move
    card = d.card(cid)
    turn = d.turn if not card.own_turn or "dusk" in card.tags else 0

    def lies_open(c: str) -> bool:
        m, b = d.mon(c), d.spell(c)
        return (m is None or m.pos != SET) and (b is None or b.up)

    return [(p, lies_open(p), turn) for p in picks or ("",)]


def _news(d: Duel, found: list[Move]) -> bool:
    """Whether one of these could hit something that was not there, or not open, when its owner was last asked about it: "Their turn
    ends" came turn after turn for the same Typhoon and the same cards (the owner's critic, 2026-12-25)."""
    before = {b.id: b.offered for s in (0, 1) for b in d.backs(s)}
    return any(one not in before.get(m[1], ()) for m in found for one in _offer(d, m))


def _own_only(d: Duel, seat: int, found: list[Move]) -> bool:
    """Whether all that ``seat`` could do is to hit cards of its own."""
    return all(picks and all(d.side(p) == seat for p in picks) for _, _, picks in found)


def _size(d: Duel, kind: str, cids: tuple[str, ...]) -> tuple[str, int]:
    m = d.mon(cids[0]) if cids else None
    return kind, attack_of(d, m) if m is not None else 0


def _still(d: Duel) -> bool:
    kind, actor, cids, _ = d.moment
    if kind == "attack":
        return d.attack is not None and _attack_on(d)
    if kind == "summon":
        return any(d.side(c) >= 0 for c in cids)
    return True


def _attack_on(d: Duel) -> bool:
    a, t, alive, _ = d.attack
    m = d.mon(a)
    return alive and m is not None and m.pos == ATK and d.side(a) == d.active and (not t or d.side(t) == 1 - d.active)


def fits(d: Duel, seat: int, cid: str, card: Card) -> bool:
    """Whether a card with these answers fits what is happening (its own conditions apart)."""
    on = card.answers
    if d.chain:
        top = d.chain[-1]
        if top[1] == seat:  # nobody answers itself; a card may still be piled on
            return "chain" in on and not any(d.name[l[0]] == card.name for l in d.chain)
        if top[1] != seat and top[4]:
            of = CARDS[d.name[top[0]]]
            if top[2] == "do" and of.kind in on:
                return True
            if "stays" in on and top[2] == "do" and of.kind != MONSTER and of.sub in STAYS:
                return True
        if "saves" in on and top[1] != seat and top[4] and _kills(d, top) and any(
                d.side(c) == seat and d.mon(c) is not None for c in top[5]):
            return True
        if "hit" in on and any(l[1] != seat and l[4] and cid in l[5] for l in d.chain):
            return True
        if "chain" in on and not any(d.name[l[0]] == card.name for l in d.chain):
            return True
    if d.moment is not None:
        kind, actor, _, _ = d.moment
        if kind in on and actor != seat:
            return kind != "attack" or d.attack is not None and _attack_on(d)
    return False


def _kills(d: Duel, link: list) -> bool:
    """Whether this link of the chain is about to destroy what it hits."""
    return link[2] == "destroy_picks" or link[2] == "do" and "kills" in CARDS[d.name[link[0]]].tags


def answers(d: Duel, seat: int) -> list[Move]:
    out: list[Move] = []
    for b in d.back[seat]:
        if b is not None and not b.up and b.born < d.turn and b.card.answers and fits(d, seat, b.id, b.card):
            out += [("answer", b.id, p) for p in playable(d, seat, b.id, b.card)]
    for cid in d.hand[seat]:
        card = CARDS[d.name[cid]]
        if card.answers and (card.from_hand or (card.sub == "quick" and seat == d.active and d.back_room(seat))):
            if fits(d, seat, cid, card):
                out += [("answer", cid, p) for p in playable(d, seat, cid, card)]
    return out


def might_answer(d: Duel, seat: int) -> bool:
    """Whether, for all the other side knows, ``seat`` could answer now: it has a set card (or a hand) that may be a
    copy its public deck still has unseen."""
    downs = [b.id for b in d.back[seat] if b is not None and not b.up and b.born < d.turn]
    if not downs and not d.hand[seat]:
        return False
    for name in dict.fromkeys(d.lists[seat]):
        card = CARDS[name]
        if not card.answers:
            continue
        places = downs if not card.from_hand else (["hand"] if d.hand[seat] else [])
        if card.sub == "quick" and seat == d.active and d.hand[seat]:
            places = places + ["hand"]
        if places and any(fits(d, seat, cid, card) for cid in places) and unseen(d, seat, name) > 0:
            return True
    return False


def unseen(d: Duel, seat: int, name: str) -> int:
    """How many copies of ``name`` the other side has not seen go."""
    out = [c for zone in (d.grave[0], d.grave[1], d.gone[0], d.gone[1]) for c in zone]
    out += [b.id for row in d.back for b in row if b is not None and b.up]
    out += [m.id for row in d.field for m in row if m is not None and m.pos != SET]
    return d.lists[seat].count(name) - sum(1 for c in out if d.name[c] == name and d.owner[c] == seat)


def playable(d: Duel, seat: int, cid: str, card: Card) -> list[tuple]:
    """The lists of targets the card can be played with now; [] when it cannot be played."""
    if card.pay is not None and card.pay(d, seat) >= d.lp[seat]:
        return []
    if card.discard is not None and not [c for c in card.discard(d, seat) if c != cid]:
        return []
    listed = card.picks(d, seat, cid) if card.picks is not None else [()]
    if card.kind == TRAP and listed and listed[0]:
        listed = [p for p in listed if (m := d.mon(p[0])) is None or not past_traps(d, m)]
    return listed


def _begin(d: Duel, seat: int, cid: str, picks: tuple, how: str) -> None:
    """Turn the card up (from the hand it takes a place first), pay for it, and put it on the chain."""
    card = CARDS[d.name[cid]]
    if card.kind == MONSTER:  # answers from the hand
        discard(d, seat, cid)
    else:
        b = d.spell(cid)
        if b is None:
            d.hand[seat].remove(cid)
            b = Back(cid, card, d.owner[cid], True, d.turn)
            row = d.back[seat]
            if card.sub == "field":
                old = row[FIELD_SPELL]
                if old is not None:
                    destroy(d, [old.id])
                row[FIELD_SPELL] = b
            else:
                row[next_places(row[:SLOTS])[0]] = b
        b.up, b.seen = True, ()
        if card.sub not in STAYS:
            d.spent.append(cid)
        forget(d, cid)
    d.say(how, seat, cid, picks)
    if card.pay is not None:
        cost = card.pay(d, seat)
        d.lp[seat] -= cost
        d.say("pay", seat, cost, cid)
    if card.give is not None:
        picks = card.give(d, seat, cid, picks)
    later(d, "on_chain", seat, cid, picks)
    if card.discard is not None:
        choose(d, seat, cid, "discard", card.discard(d, seat), "pay_card", seat)


@step
def pay_card(d: Duel, seat: int, cid: str) -> None:
    discard(d, seat, cid)


@step
def on_chain(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    card = CARDS[d.name[cid]]
    link(d, seat, cid, "do", picks, card.hits(d, seat, cid, picks) if card.hits is not None else picks)


def aim(d: Duel, seat: int, cid: str, what: str, options: list, then: str, *, may: bool = False) -> None:
    """A monster's effect picks a card and is on the chain with it, so that a card about to be hit can still answer.
    ``then(d, seat, cid, picks)`` does it. Where only cards of ``seat``'s own are left to hit, it may let it be: Raiza put
    his player's own card on the deck, and nobody had been asked (the owner's critic, 2026-12-25)."""
    choose(d, seat, cid, what, options, "aimed", seat, cid, then, may=may or all(d.side(o) == seat for o in options))


@step
def aimed(d: Duel, seat: int, cid: str, then: str, pick: Optional[str]) -> None:
    if pick is not None:
        d.say("aim", seat, cid, pick)
        link(d, seat, cid, then, (pick,), (pick,))


# ---- the battle

@step
def battle(d: Duel) -> None:
    """The attack goes through, unless an answer stopped it."""
    a, t = d.attack[0], d.attack[1]
    attacker = d.mon(a)
    if not _attack_on(d):
        if attacker is not None and d.attack[2] and t and d.side(t) < 0 and attacker.pos == ATK:
            attacker.hits -= 1  # its target is gone: it may attack again
        d.attack = None
        return
    seat = d.active
    foe = 1 - seat
    target = d.mon(t) if t else None
    flipped = False
    if target is not None and target.pos == SET and "quiet_kill" not in attacker.card.tags:
        turn_up(d, target, DEF)
        flipped = True
    c, turned = coming(d), d.attack[3] == "turned"
    d.attack = None
    d.say("clash", a, t, c.attack, c.against, c.to_attacker, c.to_defender)
    if c.to_attacker:
        hurt(d, seat, c.to_attacker, t or a)
        if d.over:
            return
    if c.to_defender:
        hurt(d, foe, c.to_defender, a)
        if d.over:
            return
        fire(d, seat, a, "hurt", target is None)
    if target is not None and c.to_attacker and not turned:
        fire(d, foe, t, "hurt", False)
    later(d, "after_battle", a, t, c.attacker_falls, c.target_falls, flipped)
    if target is not None:
        for me, mine, theirs, won in ((seat, a, t, c.target_falls and not c.attacker_falls), (foe, t, a, c.attacker_falls and not c.target_falls)):
            if "fought" in CARDS[d.name[mine]].on:
                later(d, "trigger", me, mine, "fought", (theirs, won))


@step
def after_battle(d: Duel, a: str, t: str, a_falls: bool, t_falls: bool, flipped: bool) -> None:
    seat, foe = d.active, 1 - d.active
    falls = [cid for cid, down in ((a, a_falls), (t, t_falls)) if down and d.side(cid) >= 0]
    falls = [cid for cid in falls if not _spared(d, cid)]
    fell = destroy(d, falls, "battle")
    if flipped:
        fire(d, foe, t, "flip")
    if t in fell and d.side(a) >= 0:
        fire(d, seat, a, "killed", t)
    if a in fell and d.side(t) >= 0:
        fire(d, foe, t, "killed", a)
    for one, other in ((a, t), (t, a)):
        if one in fell and "takes_along" in CARDS[d.name[one]].tags:
            destroy(d, [other])
    m = d.mon(a)
    if m is not None and m.pos == ATK and ("tires" in m.card.tags or "kneels" in m.card.tags):
        m.pos = DEF
        if "tires" in m.card.tags:
            m.tired = d.turn + 2
        d.say("turn", seat, a, DEF)


def holds_one(d: Duel, cid: str) -> Optional[str]:
    """The monster that this one holds, and loses in its own place."""
    if "eats" not in d.mon(cid).card.tags:
        return None
    return next((b.id for row in d.back for b in row if b is not None and b.on == cid and b.card.kind == MONSTER), None)


def _spared(d: Duel, cid: str) -> bool:
    held = holds_one(d, cid)
    if held is not None:
        destroy(d, [held])
    return held is not None


# ---- the turn

@step
def begin_turn(d: Duel, seat: int) -> None:
    d.turn += 1
    d.active, d.phase, d.summoned = seat, "main", False
    d.moment = d.attack = None
    d.flags = {k: v for k, v in d.flags.items() if v >= d.turn or v < 0}
    d.say("turn_begins", seat, d.turn)
    for m in d.mons(0) + d.mons(1):  # theirs too: one that struck on its own turn may be yours before this one is over
        m.hits = 0
        if m.mark == -1:
            m.mark = 0
    later(d, "start_effects", seat)
    if d.turn > 1:
        draw(d, seat)


@step
def start_effects(d: Duel, seat: int) -> None:
    for b in d.backs(seat):
        if b.up and b.card.kind != MONSTER and "start" in b.card.on:
            fire(d, seat, b.id, "start")
    for m in d.up(seat):
        fire(d, seat, m.id, "start")
    for b in d.backs(1 - seat):
        if b.up and "their_start" in b.card.on:
            fire(d, 1 - seat, b.id, "their_start")
    for cid in d.grave[seat]:
        if "start_in_grave" in CARDS[d.name[cid]].on:
            fire(d, seat, cid, "start_in_grave")


@step
def end_effects(d: Duel, seat: int) -> None:
    later(d, "hand_limit", seat)
    for m in d.up(seat):
        fire(d, seat, m.id, "end")
    for b in d.backs(1 - seat):
        if b.up and "their_end" in b.card.on:
            fire(d, 1 - seat, b.id, "their_end")
    for s in (0, 1):
        for cid in d.grave[s]:
            if ("rises", cid) in d.flags:
                fire(d, s, cid, "end_in_grave")
    for m in d.mons(0) + d.mons(1):
        m.temp = 0
        if m.home >= 0:
            home, m.home = m.home, -1
            if not give(d, m.id, home):
                destroy(d, [m.id])


@step
def hand_limit(d: Duel, seat: int, cid: Optional[str] = None) -> None:
    if cid is not None:
        discard(d, seat, cid)
    if len(d.hand[seat]) > HAND_LIMIT:
        choose(d, seat, "", "limit", list(d.hand[seat]), "hand_limit", seat)
    else:
        later(d, "begin_turn", 1 - seat)


# ------------------------------------------------------------------------------------------------ moves

def tributes(card: Card) -> int:
    return 0 if card.level < 5 else 1 if card.level < 7 else 2


def _tribute_sets(d: Duel, seat: int, n: int) -> list[tuple[str, ...]]:
    if n == 0:
        return [()] if d.room(seat) else []
    mine = [m.id for m in d.field[seat] if m is not None and "no_tribute" not in m.card.tags]
    lent = d.flags.get(("lent", seat))
    lent = [m.id for m in d.field[1 - seat] if m is not None and d.flags.get(("lent", m.id)) == d.turn] if lent else []
    pool = lent + mine
    sets: list[tuple]
    if n == 1:
        sets = [(a,) for a in pool]
    else:
        sets = [(a, b) for i, a in enumerate(pool) for b in pool[i + 1:]]
    if lent:  # it was taken for this: it goes first
        sets = [s for s in sets if lent[0] in s]
    return [s for s in sets if d.room(seat) + sum(1 for c in s if c in mine) > 0]


def moves(d: Duel, every: bool = False) -> list[Move]:
    """Every move at the decision now. Copies of one card in hand count once, unless ``every`` asks for each; with it comes too what does nothing
    on the field and only a person is offered."""
    if d.ask is None:
        return []
    if d.ask.moves is not None:
        return d.ask.moves
    seat, out = d.ask.seat, []
    battle_on = d.phase == "battle"
    seen: set[str] = set()
    for cid in d.hand[seat]:
        name = d.name[cid]
        if name in seen and not every:
            continue
        seen.add(name)
        card = CARDS[name]
        if card.kind == MONSTER:
            if not d.summoned and "no_normal" not in card.tags:
                for t in _tribute_sets(d, seat, tributes(card)):
                    if not d.flag("no_summon", seat):
                        out.append(("summon", cid, t))
                    out.append(("set", cid, t))
            if card.call is not None and not d.flag("no_summon", seat) and card.call(d, seat, cid):
                out.append(("call", cid, ()))
        else:
            room = d.back_room(seat) > 0
            if card.kind == SPELL and (room or card.sub == "field"):
                out += [("play", cid, p) for p in playable(d, seat, cid, card)]
            if room and card.sub != "field":
                out.append(("set", cid, ()))
    for b in d.back[seat]:
        if b is None:
            continue
        if not b.up:
            old = b.born < d.turn
            if b.card.kind == SPELL and (b.card.sub != "quick" or old) or b.card.kind == TRAP and b.card.own_turn and old:
                out += [("play", b.id, p) for p in playable(d, seat, b.id, b.card)]
        elif b.card.use is not None and b.card.kind != MONSTER:
            out += [("use", b.id, p) for p in b.card.use(d, seat, b)]
    for m in d.field[seat]:
        if m is None:
            continue
        if m.pos == SET:
            if m.moved < d.turn and m.tired < d.turn and not d.flag("no_summon", seat):
                out.append(("flip", m.id, ()))
        else:
            if m.card.use is not None and (m.used != d.turn or not m.card.each_turn):
                out += [("use", m.id, p) for p in m.card.use(d, seat, m) if every or p != (NO_ONE,)]
            if m.moved < d.turn and m.hits == 0 and m.tired < d.turn and not (m.pos == DEF and held_down(d, m)):
                if not frozen(d, m):
                    out.append(("turn", m.id, ()))
    for cid in d.grave[seat]:
        card = CARDS[d.name[cid]]
        if "from_grave" in card.tags and card.call(d, seat, cid):
            out.append(("call", cid, ()))
    if not d.flag("guessed", seat):
        out += [("guess", cid, (what,)) for cid in guessable(d, 1 - seat) for what in GUESSES
                if (NOT, what) not in d.spell(cid).seen]
    if d.turn > 1 and d.phase != "after":
        targets = None
        for m in d.field[seat]:
            if m is not None and m.pos == ATK and why_no_attack(d, m) is None:
                if targets is None:
                    targets = targets_of(d, 1 - seat)
                    direct = not d.mons(1 - seat)
                if direct and "no_direct" not in m.card.tags:
                    out.append(("attack", m.id, ()))
                out += [("attack", m.id, (t,)) for t in targets]
    out.append(("end", "", ()))
    return out


def could_hide(d: Duel, seat: int) -> list[str]:
    """The spells and traps a face-down card of ``seat`` may be, for all the other side knows."""
    return [n for n in dict.fromkeys(d.lists[seat])
            if CARDS[n].kind != MONSTER and CARDS[n].sub != "field" and unseen(d, seat, n) > 0]


GUESSES = ("attack", "summon", "neither")  # what a face-down card may be said to answer
GUESS_COST = 1500
NOT = "not"  # in ``Back.seen``: (NOT, "attack") when a guess has shown that it does not answer an attack


def may_be(card: Card, b: Back) -> bool:
    """Whether a face-down card can still be this one after the guesses made at it."""
    return not any(kind == NOT and guessed_right(card, what) for kind, what in b.seen)


def guessable(d: Duel, seat: int) -> list[str]:
    """The face-down cards of ``seat`` that have let an attack or a summon pass, so that the other side may guess at them."""
    return [b.id for b in d.back[seat] if b is not None and not b.up and b.id not in d.known
            and any(kind in GUESSES for kind, _ in b.seen)]


def guessed_right(card: Card, what: str) -> bool:
    return what in card.answers if what != "neither" else not card.answers & {"attack", "summon"}


def _guess(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    """Say what a face-down card of theirs answers, one that has let an attack or a summon pass. Right: it is destroyed.
    Wrong: it stays hidden, and you pay."""
    d.flags[("guessed", seat)] = d.turn
    right = guessed_right(d.card(cid), picks[0])
    d.say("guess", seat, cid, picks[0], right)
    d.shown = True
    if right:
        destroy(d, [cid])
    else:
        d.spell(cid).seen += ((NOT, picks[0]),)
        hurt(d, seat, GUESS_COST, cid)


def frozen(d: Duel, m: Mon) -> bool:
    """A card on the field keeps it from changing how it stands."""
    return any("freeze" in CARDS[d.name[cid]].tags and cid != m.id for cid, _ in d.standing)


def ends_battle(d: Duel, move: Move) -> bool:
    """Whether the move closes a battle that is on: no more attacks this turn."""
    if d.phase != "battle" or d.ask is None or d.ask.kind != "main":
        return False
    verb, cid, _ = move
    if verb in ("attack", "end", "guess"):
        return False
    if verb == "play":
        card = CARDS[d.name[cid]]
        return card.kind == SPELL and card.sub != "quick"
    return True


def take(d: Duel, move: Move, eyes: Optional[int] = None) -> None:
    """Make a move that ``moves`` lists, and run on to the next decision. ``d.shown`` then says whether that turned up
    something hidden from ``eyes``, or from the seat that moved."""
    ask, (verb, cid, picks) = d.ask, move
    d.mover = ask.seat if eyes is None else eyes
    if d.log is not None:
        d.log = []
    d.shown = False
    if ends_battle(d, move):
        d.phase = "after"
    d.ask = None
    if verb == "pass":
        _pass(d, ask)
    elif verb == "pick":
        _, _, then, args = ask.about
        later(d, then, *args, picks[0] if picks else None)
    elif verb == "answer":
        if d.chain:
            d.todo.pop()  # the question itself; the new link asks the other side
        _begin(d, ask.seat, cid, picks, "answer")
    else:
        _MAIN[verb](d, ask.seat, cid, picks)
    run(d)


def _pass(d: Duel, ask: Ask) -> None:
    name, args = d.todo.pop()
    if name == "moment":
        _let_pass(d, ask.seat, _size(d, args[0], args[2]))
        d.moment = None
    else:
        _let_pass(d, ask.seat, ("chain", 0))
        _chain_on(d, *args)


def _summon(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    d.summoned = True
    d.hand[seat].remove(cid)
    for t in picks:
        spend(d, seat, t)
    land(d, seat, cid, ATK, "summon", next_places(d.field[seat])[0])
    arrive(d, seat, (cid,), "tribute" if picks else "normal")


def lay(d: Duel, seat: int, cid: str) -> None:
    """A spell or trap goes face-down on the field."""
    row = d.back[seat]
    row[next_places(row[:SLOTS])[1]] = Back(cid, CARDS[d.name[cid]], d.owner[cid], False, d.turn)
    d.say("lay", seat, cid)


def _set(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    d.hand[seat].remove(cid)
    card = CARDS[d.name[cid]]
    if card.kind == MONSTER:
        d.summoned = True
        for t in picks:
            spend(d, seat, t)
        land(d, seat, cid, SET, "set", next_places(d.field[seat])[1])
    else:
        lay(d, seat, cid)


def _flip(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    m = d.mon(cid)
    m.moved = d.turn
    turn_up(d, m, ATK)
    arrive(d, seat, (cid,), "flip")


def _turn(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    m = d.mon(cid)
    m.moved, m.pos = d.turn, DEF if m.pos == ATK else ATK
    d.say("turn", seat, cid, m.pos)


def _attack(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    d.phase = "battle"
    m, t = d.mon(cid), picks[0] if picks else ""
    m.hits += 1
    m.moved = d.turn
    d.attack = [cid, t, True, ""]
    d.say("attack", seat, cid, t)
    later(d, "battle")
    later(d, "moment", "attack", seat, (cid,), t)
    target = d.mon(t) if t else None
    if target is not None:
        big = stand_in(d, target)
        if big:
            later(d, "steps_in", 1 - seat, big)


@step
def steps_in(d: Duel, seat: int, big: str) -> None:
    """The attack goes at the one that rises instead."""
    if d.attack is not None and summon(d, seat, big, ATK) is not None:
        d.attack[1] = big


def _use(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    m = d.mon(cid)
    if m is not None:
        m.used = d.turn
    d.say("use", seat, cid, picks)
    CARDS[d.name[cid]].used(d, seat, cid, picks)


def _call(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    CARDS[d.name[cid]].called(d, seat, cid)


def _end(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    d.phase = "after"
    later(d, "end_effects", seat)
    later(d, "moment", "end", seat, (), "")


_MAIN: dict[str, Callable[..., None]] = {
    "summon": _summon, "set": _set, "flip": _flip, "turn": _turn, "attack": _attack, "use": _use, "call": _call,
    "end": _end, "guess": _guess, "play": lambda d, seat, cid, picks: _begin(d, seat, cid, picks, "play"),
}


# ------------------------------------------------------------------------------------------------ dealing

def new_duel(decks: tuple, seed: int, first: int = 0, silent: tuple = ()) -> Duel:
    """A dealt duel at its first decision. ``decks`` are two (main, extra) pairs of card names. Ids are given in the
    shuffled order, so an id says nothing about the card."""
    d = Duel.__new__(Duel)
    d.seed = seed & MASK
    d.lp = [START_LP, START_LP]
    d.hand, d.deck, d.grave, d.gone, d.extra = [[], []], [[], []], [[], []], [[], []], [[], []]
    d.field = [[None] * SLOTS, [None] * SLOTS]
    d.back = [[None] * (SLOTS + 1), [None] * (SLOTS + 1)]
    d.name, d.owner, d.flags = {}, {}, {}
    d.lists = tuple(tuple(main) for main, _ in decks)
    d.turn, d.active, d.phase, d.summoned = 0, first, "main", False
    d.todo, d.ask, d.chain, d.moment, d.attack = [], None, [], None, None
    d.waiting, d.spent, d.standing = [], [], []
    d.over, d.known, d.log, d.shown, d.plain = None, frozenset(), [], False, False
    d.silent, d.spared = frozenset(silent), frozenset()
    d.mover = first
    for seat, (main, extra) in enumerate(decks):
        names = list(main)
        shuffle(d, names)
        for zone, listed in ((d.deck[seat], names), (d.extra[seat], extra)):
            for name in listed:
                cid = new_id()
                d.name[cid], d.owner[cid] = name, seat
                zone.append(cid)
        shuffle(d, d.deck[seat])  # so an id does not say where in the deck its card lies
    for seat in (0, 1):
        draw(d, seat, START_HAND)
    d.log = []
    later(d, "begin_turn", first)
    run(d)
    return d


# ------------------------------------------------------------------------------------------------ what a seat knows

def redeal(d: Duel, seat: int, rng: Any, guess: Optional[Callable[..., float]] = None) -> None:
    """Deal everything hidden from ``seat`` again, in place: the other side's ids stay where they are and trade their names.

    ``guess(d, card, back or monster)`` weighs how likely a face-down card is to be ``card``; without it a set card in
    the back row is any spell or trap still unseen, and a set monster any monster."""
    foe = 1 - seat
    d.name = d.name.copy()
    d.deck[seat].sort()  # so that two deals of one position come out the same with the same dice
    rng.shuffle(d.deck[seat])  # it knows what is left there, not in what order
    known = d.known
    downs = [b for b in d.back[foe] if b is not None and not b.up and b.id not in known]
    monsters = [m for m in d.field[foe] if m is not None and m.pos == SET and m.id not in known and m.owner == foe]
    loose = [c for c in d.hand[foe] if c not in known] + [c for c in d.deck[foe] if c not in known]
    pool = [d.name[c] for c in loose] + [d.name[b.id] for b in downs] + [d.name[m.id] for m in monsters]
    pool.sort()
    downs.sort(key=lambda b: -sum(1 for kind, _ in b.seen if kind == NOT))  # the one most is known of takes its card first
    for thing, wants_monster in [(b, False) for b in downs] + [(m, True) for m in monsters]:
        kin = [n for n in pool if (CARDS[n].kind == MONSTER) == wants_monster and CARDS[n].sub != "field"]
        fit = kin if wants_monster else [n for n in kin if may_be(CARDS[n], thing)] or kin
        if guess is not None:
            weights = [guess(d, CARDS[n], thing) for n in fit]
            name = rng.choices(fit, weights)[0] if sum(weights) > 0 else rng.choice(fit)
        else:
            name = rng.choice(fit)
        pool.remove(name)
        d.name[thing.id], thing.card = name, CARDS[name]
    rng.shuffle(pool)
    for cid, name in zip(loose, pool):
        d.name[cid] = name
    d.seed = rng.getrandbits(64)
    if d.ask is not None and d.ask.seat == foe:  # what it may do depends on what it holds
        _ask_again(d)


def _ask_again(d: Duel) -> None:
    if d.ask.kind == "respond":
        d.ask = d.ask._replace(moves=answers(d, d.ask.seat) + [PASS])
