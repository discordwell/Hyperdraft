"""Minecraft as a pure core: plain state, one legality rule, one ``apply``. The page of rules is ``docs/cards/minecraft.md``.

    w = new_world((deck, deck), seed)     # a deck is a list of card names
    for act in legal(w): ...              # the moves of the seat ``to_move(w)``
    apply(w, act)                         # changes ``w``; ``w.copy()`` is a fork

Two bases of nine squares face each other down three lanes: forest, hills, cave. Mobs stand in the lanes. A hit goes
down its lane until it is used up: the guard it is aimed at, then the base's column from the front square back, then
the player. A mob that has acted is tired and does not guard.

What you mine yourself gets one deeper, and gives more the next time. A worker takes what its lane gives. Where you
mined or struck you stand until your next turn: with no guard there the other side may strike you past your walls.

Light and dark: by day the forest, the hills and both bases are lit; the cave never is; at night nothing is. A torch
lights the lane it stands in, or its square and the squares beside it. Folk come and work where it is lit. Monsters
come where it is dark, an empty square of the other base included.

An act is a tuple: its name, then what it names. Places are ``"lane0"``..``"lane2"``, ``"sq0"``..``"sq8"`` (your base,
front row first) and ``"foe0"``..``"foe8"`` (the other base). A card keeps its id wherever it goes; tokens are ``t1``,
``t2``... Every random step draws from the world's own seed. Cards are ``Card`` values in ``CARDS``, filled by
``src/cards/minecraft/world.py``; what a card does is the functions it names, which change the world through the
helpers below and nothing else.
"""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Any, Callable, Iterable, Optional

from src.engine import faults

MATERIALS = ("wood", "stone", "iron", "redstone", "diamond")
LETTERS = "wsird"
FOREST, HILLS, CAVE = 0, 1, 2
LANES = ("forest", "hills", "cave")
SQUARES = 9  # row * 3 + lane; row 0 faces the lanes
BESIDE = tuple(tuple(q for q in range(SQUARES) if abs(q // 3 - p // 3) + abs(q % 3 - p % 3) == 1) for p in range(SQUARES))

HEALTH = 20
HAND, HAND_LIMIT = 5, 10
LANE_ROOM = 4  # mobs of one side in one lane
DAYS, NIGHTS = 2, 2  # rounds of each, day first
OIL = 8  # this much oil and you are compleated


def cost(text: str) -> tuple[int, int, int, int, int]:
    """``"2w1i"`` as amounts of ``MATERIALS``."""
    out, number = [0] * 5, ""
    for ch in text:
        if ch.isdigit():
            number += ch
        else:
            out[LETTERS.index(ch)] += int(number)
            number = ""
    return tuple(out)  # type: ignore[return-value]


# What one mining of a lane gives, by lane and depth.
GROUND = {
    (FOREST, 1): cost("2w"), (FOREST, 2): cost("3w"), (FOREST, 3): cost("4w"),
    (HILLS, 1): cost("2s"), (HILLS, 2): cost("2s1i"), (HILLS, 3): cost("2s2i"),
    (CAVE, 1): cost("1i1r"), (CAVE, 2): cost("1i2r"), (CAVE, 3): cost("1i2r1d"),
}
VEINS = {at: tuple((i, n) for i, n in enumerate(got) if n) for at, got in GROUND.items()}  # the same, as (material, how many)
DEEPEST = 3
MASONRY, ENCHANTED, SWEEP = 2, 2, 2  # health a Crafting Table adds to a Wall, and attack to an Iron Sword; what an Enchanting Table adds to your strike; a sweep's damage

START = (cost("1w1s"), cost("2w2s"))  # what each side begins with; going second is worth a wood and a stone

FOLK, MONSTER, BLOCK, BUILDING, GEAR, EVENT = "folk", "monster", "block", "building", "gear", "event"
WEAPON, ARMOR, TOOL = "weapon", "armor", "tool"
SLOTS = (WEAPON, ARMOR, TOOL)


@dataclass(frozen=True, eq=False)
class Card:
    """A printed card. A hook left None does nothing; ``m`` is the piece the card has become."""

    name: str
    kind: str
    cost: tuple = (0, 0, 0, 0, 0)
    atk: int = 0
    hp: int = 0
    keys: frozenset = frozenset()  # what the core looks for: "quick", "flies", "holds"... The card's text or a keyword says it
    work: tuple = (0, 0, 0, 0, 0)  # a worker: what it mines on top of the ground
    slot: Optional[str] = None
    text: str = ""
    n: int = 0  # the number its text names, for its hooks
    token: bool = False
    come: Optional[Callable] = None    # (w, m) it comes into play
    ask: Optional[Callable] = None     # (w, m) -> targets to choose from as it comes, then chosen(w, m, target)
    chosen: Optional[Callable] = None
    aim: Optional[Callable] = None     # (w, seat) -> targets an event or a gear card may be played on
    does: Optional[Callable] = None    # (w, seat, target) what an event does
    gone: Optional[Callable] = None    # (w, m) it was destroyed
    turn_begins: Optional[Callable] = None  # (w, m) your turn begins
    turn_ends: Optional[Callable] = None  # (w, m) your turn ends
    struck: Optional[Callable] = None  # (w, m, target, n) it has struck: what it was aimed at, and how hard
    reached: Optional[Callable] = None  # (w, m, n) its strike reached the player with n
    slew: Optional[Callable] = None    # (w, m, victim) its strike destroyed a mob
    hears: Optional[Callable] = None   # (w, m, what, **facts) mined, destroyed, spent, dug, drew, reached
    own: Optional[Callable] = None     # (w, m) -> attack it has on top of its own
    lead: Optional[Callable] = None    # (w, m, other) -> attack it gives another mob of its side

    def __post_init__(self) -> None:
        faults.spare(self, self.name, ask=(), aim=(), own=0, lead=0)

    def __reduce__(self):
        return card, (self.name,)

    @property
    def mob(self) -> bool:
        return self.kind in (FOLK, MONSTER)


CARDS: dict[str, Card] = {}


def card(name: str) -> Card:
    return CARDS[name]


class Piece:
    """A card in the world: a mob in a lane or inside a base, or a block or building on a square."""

    __slots__ = ("id", "card", "owner", "lane", "sq", "atk", "hp", "top", "tired", "moved", "fresh", "pump", "frozen")

    def __init__(self, pid: str, spec: Card, owner: int):
        self.id, self.card, self.owner = pid, spec, owner
        self.lane: Optional[int] = None   # where a mob in the lanes stands
        self.sq: Optional[int] = None     # the square of a piece in a base: its owner's, or for a monster the other's
        self.atk, self.hp, self.top = spec.atk, spec.hp, spec.hp
        self.tired = self.moved = False
        self.fresh = True
        self.pump = 0                     # attack until the turn ends
        self.frozen = False      # stays tired through its next turn

    def copy(self) -> "Piece":
        p = Piece(self.id, self.card, self.owner)
        p.lane, p.sq, p.atk, p.hp, p.top, p.tired, p.moved, p.fresh, p.pump, p.frozen = (
            self.lane, self.sq, self.atk, self.hp, self.top, self.tired, self.moved,
            self.fresh, self.pump, self.frozen)
        return p

    @property
    def inside(self) -> bool:
        """A monster standing in the other side's base."""
        return self.sq is not None and self.card.mob


class Seat:
    __slots__ = ("hp", "oil", "mats", "hand", "library", "grave", "acted", "gear", "depth", "mined", "deaths", "shown", "out")
    hp: int
    oil: int
    mats: list[int]
    hand: list[str]
    library: tuple[str, ...]
    grave: list[str]
    acted: bool
    gear: list[Optional[str]]
    depth: list[int]
    mined: list[bool]
    deaths: int
    shown: frozenset
    out: Optional[int]

    def copy(self) -> "Seat":
        s = Seat.__new__(Seat)
        s.hp, s.oil, s.acted, s.library, s.deaths = self.hp, self.oil, self.acted, self.library, self.deaths
        s.mats, s.hand, s.grave = self.mats[:], self.hand[:], self.grave[:]
        s.gear, s.depth, s.mined = self.gear[:], self.depth[:], self.mined[:]
        s.shown, s.out = self.shown, self.out
        return s


WORLD = ("names", "seats", "pieces", "grid", "torch", "turn", "me", "ask", "over", "cause", "seed", "rolls", "tokens", "shift",
         "fog", "rush", "log", "tally", "prowls", "uses")


class World:
    __slots__ = WORLD
    names: dict[str, str]
    seats: list[Seat]
    pieces: dict[str, Piece]
    grid: list[list[Optional[str]]]
    torch: list[bool]
    turn: int
    me: int
    ask: Optional[Ask]
    over: Optional[int]
    cause: str
    seed: Any
    rolls: int
    tokens: int
    shift: int
    fog: int
    rush: int
    log: Any
    tally: Any
    prowls: list[bool]
    uses: list[tuple[bool, ...]]

    def copy(self) -> "World":
        """A fork. It keeps no log and no tally."""
        w = World.__new__(World)
        w.names = self.names
        w.seats = [self.seats[0].copy(), self.seats[1].copy()]
        w.pieces = {k: p.copy() for k, p in self.pieces.items()}
        w.grid = [self.grid[0][:], self.grid[1][:]]
        w.torch = self.torch[:]
        w.turn, w.me, w.ask, w.over, w.cause = self.turn, self.me, self.ask, self.over, self.cause
        w.seed, w.rolls, w.tokens, w.log, w.tally = self.seed, self.rolls, self.tokens, None, None
        w.shift, w.fog, w.rush, w.prowls, w.uses = self.shift, self.fog, self.rush, self.prowls, self.uses
        return w

    def card(self, cid: str) -> Card:
        return CARDS[self.names[cid]]


@dataclass(frozen=True)
class Ask:
    """A choice a card has put to a seat: its options are targets (or words) for the card's ``chosen``."""

    seat: int
    source: str
    options: tuple[str, ...]


# ── the deal ────────────────────────────────────────────────────────────────

def new_world(decks: tuple[Iterable[str], Iterable[str]], seed: int) -> World:
    w = World.__new__(World)
    w.names, w.seats, w.pieces = {}, [], {}
    w.grid = [[None] * SQUARES, [None] * SQUARES]
    w.torch = [False] * 3
    w.turn, w.me, w.ask, w.over, w.cause = 0, 0, None, None, ""
    w.seed, w.rolls, w.tokens, w.log, w.tally = seed, 0, 0, [], {}
    w.shift, w.fog, w.rush = 0, 0, -1  # rounds the clock was moved; the turn a fog lifts; the turn in which monsters act as they come
    w.prowls = []  # by seat: whether its deck holds monsters
    w.uses = []    # by seat: whether anything its deck or its crafting costs takes this material
    for seat, deck in enumerate(decks):
        ids = []
        for i, name in enumerate(deck):
            cid = f"{'ab'[seat]}{i:02d}"
            w.names[cid] = card(name).name
            ids.append(cid)
        roll(w).shuffle(ids)
        s = Seat.__new__(Seat)
        s.hp, s.oil, s.acted, s.deaths = HEALTH, 0, False, 0
        s.mats, s.grave, s.gear = list(START[seat]), [], [None, None, None]
        s.depth, s.mined, s.shown = [1, 1, 1], [False] * 3, frozenset()  # shown: cards of its hand the other side has seen
        s.out = None  # the lane it stands in since it mined or struck there
        s.hand, s.library = ids[:HAND], tuple(ids[HAND:])
        w.seats.append(s)
        w.prowls.append(any(card(name).kind == MONSTER for name in deck))
        w.uses.append(tuple(any(price[i] for price in [*RECIPES.values(), *(card(name).cost for name in deck)]) for i in range(5)))
    for seat in (0, 1):
        raise_token(w, seat, "Bed", "sq7")
    _begin(w)
    return w


def roll(w: World) -> random.Random:
    """The world's next random stream: the same for the same seed and the same moves."""
    w.rolls += 1
    return random.Random(f"{w.seed}:{w.rolls}")


# ── reading the world ───────────────────────────────────────────────────────

def night_at(w: World, turn: int) -> bool:
    """Whether that turn is a night one, as the clock stands."""
    return (turn // 2 - w.shift) % (DAYS + NIGHTS) >= DAYS


def night(w: World) -> bool:
    return (w.turn // 2 - w.shift) % (DAYS + NIGHTS) >= DAYS


def lane_lit(w: World, lane: int) -> bool:
    return w.turn >= w.fog and (w.torch[lane] or (lane != CAVE and not night(w)))


def torchlit(w: World, lane: int) -> bool:
    """Whether only its torch keeps this lane from the dark."""
    return w.torch[lane] and w.turn >= w.fog and (lane == CAVE or night(w))


def lit_for_folk(w: World, seat: int, lane: int) -> bool:
    return lane_lit(w, lane) or has(w, seat, "beams")


def has(w: World, seat: int, key: str) -> bool:
    """Whether a piece of ``seat`` with this key is in play."""
    for p in w.pieces.values():
        if key in p.card.keys and p.owner == seat:
            return True
    return False


def square_lit(w: World, base: int, sq: int) -> bool:
    if w.turn < w.fog:
        return False
    if not night(w):
        return True
    grid = w.grid[base]
    for q in (sq, *BESIDE[sq]):
        p = grid[q]
        if p is not None and "glows" in w.pieces[p].card.keys:
            return True
    return False


def piece_lit(w: World, m: Piece) -> bool:
    return lane_lit(w, m.lane) if m.lane is not None else square_lit(w, 1 - m.owner if m.card.mob else m.owner, m.sq)


def mobs(w: World, seat: Optional[int] = None, lane: Optional[int] = None) -> list[Piece]:
    return [p for p in w.pieces.values() if p.card.mob and (seat is None or p.owner == seat)
            and (lane is None or p.lane == lane)]


def power(w: World, m: Piece) -> int:
    """What the piece's strike deals now."""
    n = m.atk + m.pump
    if m.card.own:
        n += m.card.own(w, m)
    for p in w.pieces.values():
        if p.card.lead and p.owner == m.owner and p is not m:
            n += p.card.lead(w, p, m)
    return max(0, n)


def gear(w: World, seat: int, slot: str) -> Optional[Card]:
    cid = w.seats[seat].gear[SLOTS.index(slot)]
    return w.card(cid) if cid else None


def forged(w: World, seat: int) -> int:
    """What a Crafting Table adds to a Wall's health and an Iron Sword's attack."""
    return MASONRY if has(w, seat, "masonry") else 0


def enchanted(w: World, seat: int) -> int:
    return ENCHANTED if has(w, seat, "enchants") else 0


def dealt(w: World, seat: int, weapon: Card) -> int:
    """What ``seat``'s own strike deals with this weapon."""
    return weapon.atk + (forged(w, seat) if weapon.token else 0) + enchanted(w, seat)


def fist(w: World, seat: int) -> int:
    """What your own strike deals: 1, or your weapon's."""
    weapon = gear(w, seat, WEAPON)
    return dealt(w, seat, weapon) if weapon else 1 + enchanted(w, seat)


def armor(w: World, seat: int) -> int:
    worn = gear(w, seat, ARMOR)
    return worn.hp if worn else 0


def bed(w: World, seat: int) -> Optional[Piece]:
    return next((w.pieces[p] for p in w.grid[seat] if p and "bed" in w.pieces[p].card.keys), None)


def sleepless(w: World, seat: int) -> Optional[Piece]:
    """The monster in ``seat``'s base that keeps their Bed from waking them."""
    return next((w.pieces[p] for p in w.grid[seat] if p and w.pieces[p].owner != seat and "dreads" in w.pieces[p].card.keys), None)


def column(w: World, seat: int, lane: int, climbs: bool = False) -> list[Piece]:
    """What stands in the way in a base's column, front first."""
    out = []
    for sq in (lane, lane + 3, lane + 6):
        pid = w.grid[seat][sq]
        if pid:
            p = w.pieces[pid]
            if p.owner == seat and not (climbs and p.card.kind == BLOCK and "holds" not in p.card.keys):
                out.append(p)
    return out


def can_guard(guard: Piece, keys: frozenset) -> bool:
    return (not guard.tired and ("flies" not in keys or bool(guard.card.keys & {"flies", "reach"}))
            and not ("scorns" in keys and guard.card.kind == FOLK))


def hidden(w: World, m: Piece) -> bool:
    return "hides" in m.card.keys and not piece_lit(w, m)


def shuns(w: World, m: Piece, seat: int) -> bool:
    """Whether an event of ``seat`` cannot be aimed at it."""
    return m.owner != seat and ("scorns" in m.card.keys or hidden(w, m))


def lane_targets(w: World, seat: int, lane: int, keys: frozenset = frozenset(), free: bool = False) -> list[str]:
    """What a strike of ``seat`` down ``lane`` may be aimed at: a guard while one stands (unless it is ``free`` to
    pass them), else any mob there, the base ("base": its column, then the player), the player if they stand in this
    lane ("you": past the column), or the lane's torch."""
    theirs = [m for m in w.pieces.values() if m.owner != seat and m.lane is not None
              and (m.lane == lane or "sentinel" in m.card.keys) and not hidden(w, m)]
    if not free:
        guards = [m.id for m in theirs if can_guard(m, keys)]
        if guards:
            return guards + [m.id for m in theirs if m.lane == lane and m.id not in guards] if "aims" in keys else guards
    out = ["base"] + (["you"] if w.seats[1 - seat].out == lane else []) + [m.id for m in theirs if m.lane == lane]
    if w.torch[lane]:
        out.append("torch")
    return out


def beside(w: World, m: Piece) -> list[str]:
    """What of the other side stands beside a monster inside its base."""
    grid = w.grid[1 - m.owner]
    return [grid[q] for q in BESIDE[m.sq] if grid[q] and w.pieces[grid[q]].owner != m.owner]


def targets_of(w: World, m: Piece) -> list[str]:
    """What this mob may strike now."""
    if m.tired or m.fresh or power(w, m) <= 0:
        return []
    if m.lane is None:  # inside the other base: what is beside it, or the player
        return ["you"] + beside(w, m)
    keys = m.card.keys
    unseen = "stalks" in keys and not lane_lit(w, m.lane)
    if m.moved and not (unseen or "strides" in keys):
        return []
    return intruders(w, m.owner, m.lane) + lane_targets(w, m.owner, m.lane, keys, unseen)


def intruders(w: World, seat: int, lane: Optional[int] = None) -> list[str]:
    """Monsters inside ``seat``'s base, in one column or anywhere."""
    return [p for sq, p in enumerate(w.grid[seat]) if p and w.pieces[p].owner != seat
            and (lane is None or sq % 3 == lane) and not hidden(w, w.pieces[p])]


def places(w: World, seat: int, spec: Card) -> list[str]:
    """Where ``seat`` may play this card."""
    grid = w.grid[seat]
    if spec.kind in (BLOCK, BUILDING):
        return [f"sq{q}" for q in range(SQUARES) if not grid[q]]
    out = []
    counts = [0, 0, 0]
    for m in w.pieces.values():
        if m.lane is not None and m.owner == seat:
            counts[m.lane] += 1
    want = spec.kind == FOLK
    for lane in range(3):
        if counts[lane] < LANE_ROOM and ("both" in spec.keys or (lit_for_folk(w, seat, lane) if want else not lane_lit(w, lane))):
            out.append(f"lane{lane}")
    if spec.kind == MONSTER and (w.turn < w.fog or night(w)):
        theirs = w.grid[1 - seat]
        out += [f"foe{q}" for q in range(SQUARES) if not theirs[q] and not square_lit(w, 1 - seat, q)]
    return out


RECIPES = {"torch": cost("1w"), "wall": cost("2s"), "sword": cost("1w2i")}  # what each makes is the card "Torch", "Wall", "Iron Sword"
CHEAPER = RECIPES | {"wall": cost("1s"), "sword": cost("1w1i")}  # beside a Crafting Table
MADE = {"torch": "Torch", "wall": "Wall", "sword": "Iron Sword"}


def recipe_cost(w: World, seat: int, recipe: str) -> tuple:
    return (CHEAPER if has(w, seat, "masonry") else RECIPES)[recipe]


def recipe_places(w: World, seat: int, recipe: str) -> list[Optional[str]]:
    if recipe == "sword":  # it is worn, unless something as good is
        weapon = gear(w, seat, WEAPON)
        return [] if weapon and weapon.atk >= card(MADE[recipe]).atk else [None]
    free = [f"sq{q}" for q in range(SQUARES) if not w.grid[seat][q]]
    if recipe == "torch":
        return [f"lane{n}" for n in range(3) if not w.torch[n]] + free
    return free


def affords(s: Seat, price: tuple) -> bool:
    m = s.mats
    return (m[0] >= price[0] and m[1] >= price[1] and m[2] >= price[2] and m[3] >= price[3] and m[4] >= price[4])


def to_move(w: World) -> Optional[int]:
    return None if w.over is not None else w.ask.seat if w.ask else w.me


# ── what a seat may do ──────────────────────────────────────────────────────

def legal(w: World, every: bool = False) -> list[tuple]:
    """The moves of the seat to move. Of several copies of a card in hand only the first is offered, unless ``every``."""
    if w.over is not None:
        return []
    if w.ask:
        return [("choose", o) for o in w.ask.options]
    seat, s = w.me, w.seats[w.me]
    out: list[tuple] = []
    if not s.acted:
        out += [("mine", n) for n in range(3) if not s.mined[n]]
        out += [("hit", n, t) for n in range(3) for t in lane_targets(w, seat, n)]
        out += [("hit", w.pieces[t].sq % 3, t) for t in intruders(w, seat)]
    for m in w.pieces.values():
        if m.owner != seat or not m.card.mob:
            continue
        out += [("strike", m.id, t) for t in targets_of(w, m)]
        if m.lane is not None and not m.fresh and not m.tired:
            if can_work(w, m):
                out.append(("work", m.id))
            if not m.moved:
                out += [("step", m.id, n) for n in (m.lane - 1, m.lane + 1)
                        if 0 <= n <= 2 and len(mobs(w, seat, n)) < LANE_ROOM]
    seen = set()
    for cid in s.hand:
        spec = w.card(cid)
        if (spec.name in seen and not every) or not affords(s, spec.cost):
            continue
        seen.add(spec.name)
        if spec.kind == EVENT:
            out += [("play", cid, t) for t in (spec.aim(w, seat) if spec.aim else (None,)) if not (t in w.pieces and shuns(w, w.pieces[t], seat))]
        elif spec.kind == GEAR:
            out.append(("play", cid, None))
        else:
            out += [("play", cid, p) for p in places(w, seat, spec)]
    for name in RECIPES:
        if affords(s, recipe_cost(w, seat, name)):
            out += [("craft", name, p) for p in recipe_places(w, seat, name)]
    out.append(("end",))
    return out


def can_work(w: World, m: Piece) -> bool:
    return ("worker" in m.card.keys and not w.seats[m.owner].mined[m.lane]
            and not m.moved
            and (m.card.kind == MONSTER or "both" in m.card.keys or lit_for_folk(w, m.owner, m.lane)))


# ── doing it ────────────────────────────────────────────────────────────────

def apply(w: World, act: tuple) -> None:
    """Take a legal act."""
    globals()["_" + act[0]](w, *act[1:])
    if w.over is None:
        _settle(w)


def note(w: World, what: str, **facts: Any) -> None:
    if w.log is not None:
        w.log.append({"is": what, **facts})


def count(w: World, what: str, n: int = 1) -> None:
    if w.tally is not None:
        w.tally[what] = w.tally.get(what, 0) + n


def tell(w: World, what: str, **facts: Any) -> None:
    """Let every card that listens hear what happened."""
    for m in list(w.pieces.values()):
        if m.card.hears and m.id in w.pieces:
            m.card.hears(w, m, what, **facts)


def gain(w: World, seat: int, amounts: tuple) -> None:
    mats = w.seats[seat].mats
    for i, n in enumerate(amounts):
        mats[i] += n
    note(w, "gain", seat=seat, mats=list(amounts))


def pay(w: World, seat: int, amounts: tuple) -> None:
    mats = w.seats[seat].mats
    for i, n in enumerate(amounts):
        mats[i] -= n
    if any(amounts):
        tell(w, "spent", seat=seat, mats=amounts)


def draw(w: World, seat: int, n: int = 1) -> None:
    s = w.seats[seat]
    for _ in range(n):
        if s.library and len(s.hand) < HAND_LIMIT:
            s.hand.append(s.library[0])
            s.library = s.library[1:]
            note(w, "draw", seat=seat)
            tell(w, "drew", seat=seat)


def heal(w: World, seat: int, n: int, by: Optional[Piece] = None) -> None:
    s = w.seats[seat]
    if by and s.hp < HEALTH:
        note(w, "reaches", id=by.id, seat=seat, good=True)
    s.hp = min(HEALTH, s.hp + n)
    note(w, "heal", seat=seat, n=n, by=by and by.id)


def mend(w: World, m: Piece, n: int) -> None:
    """A piece heals, up to the health it came with."""
    if m.hp < m.top:
        m.hp = min(m.top, m.hp + n)
        note(w, "mend", id=m.id, now=m.hp)


def yields(w: World, seat: int, lane: int, m: Optional[Piece] = None) -> tuple:
    """What mining this lane gives ``seat`` now: by the worker ``m``, or by the player."""
    got = GROUND[lane, w.seats[seat].depth[lane]]
    if m is not None:
        got = tuple(x + y for x, y in zip(got, m.card.work))
    return tuple(2 * x for x in got) if has(w, seat, "hunger") else got


def digs(w: World, seat: int, lane: int) -> list[tuple]:
    """What ``seat`` gets by mining this lane themselves, with all that their cards add to it: now, and the time after."""
    after, got = w.copy(), []
    for _ in range(2):
        had = after.seats[seat].mats[:]
        dig_out(after, seat, lane)
        got.append(tuple(now - was for now, was in zip(after.seats[seat].mats, had)))
    return got


def _mine(w: World, lane: int) -> None:
    s = w.seats[w.me]
    s.acted, s.out = True, lane
    dig_out(w, w.me, lane)


def dig_out(w: World, seat: int, lane: int) -> None:
    """You mine the lane, and it gets one deeper."""
    w.seats[seat].mined[lane] = True
    gain(w, seat, yields(w, seat, lane))
    count(w, "mine")
    tell(w, "mined", seat=seat, lane=lane, by=None)
    deepen(w, seat, lane)


def deepen(w: World, seat: int, lane: int) -> None:
    s = w.seats[seat]
    if s.depth[lane] < DEEPEST:
        s.depth[lane] += 1
        note(w, "deeper", seat=seat, lane=lane, depth=s.depth[lane])
        count(w, "dig")
        tell(w, "dug", seat=seat, lane=lane)


def _work(w: World, mid: str) -> None:
    m = w.pieces[mid]
    m.tired = True
    w.seats[m.owner].mined[m.lane] = True
    gain(w, m.owner, yields(w, m.owner, m.lane, m))
    count(w, "work")
    tell(w, "mined", seat=m.owner, lane=m.lane, by=m)


def _step(w: World, mid: str, lane: int) -> None:
    m = w.pieces[mid]
    note(w, "step", id=mid, lane=lane, was=m.lane)
    m.lane, m.moved = lane, True
    count(w, "step")


def _craft(w: World, recipe: str, place: Optional[str]) -> None:
    pay(w, w.me, recipe_cost(w, w.me, recipe))
    count(w, "craft_" + recipe)
    if recipe == "sword":
        w.tokens += 1
        w.names = {**w.names, f"t{w.tokens}": MADE[recipe]}
        wear(w, w.me, f"t{w.tokens}")
    elif recipe == "torch" and place.startswith("lane"):
        w.torch[int(place[4:])] = True
        note(w, "torch", lane=int(place[4:]))
    else:
        made = raise_token(w, w.me, MADE[recipe], place)
        if recipe == "wall":
            made.hp = made.top = made.hp + forged(w, w.me)


def wear(w: World, seat: int, cid: str) -> None:
    """Gear goes on; what was in its slot is gone."""
    s, slot = w.seats[seat], SLOTS.index(w.card(cid).slot)
    _drop(w, seat, slot)
    s.gear[slot] = cid
    note(w, "wear", seat=seat, id=cid, name=w.names[cid])


def _drop(w: World, seat: int, slot: int) -> None:
    s = w.seats[seat]
    cid, s.gear[slot] = s.gear[slot], None
    if cid and not w.card(cid).token:
        s.grave.append(cid)


def _play(w: World, cid: str, where: Optional[str]) -> None:
    seat, s, spec = w.me, w.seats[w.me], w.card(cid)
    pay(w, seat, spec.cost)
    s.hand.remove(cid)
    note(w, "play", id=cid, seat=seat, to=where)
    count(w, "play_" + spec.kind)
    if spec.kind == EVENT:
        s.grave.append(cid)
        spec.does(w, seat, where)
    elif spec.kind == GEAR:
        wear(w, seat, cid)
    else:
        if where.startswith("foe"):
            count(w, "inside")
        put(w, seat, cid, spec, where)


def put(w: World, seat: int, pid: str, spec: Card, place: str) -> Piece:
    """The card comes into play for ``seat`` at ``place`` (as that seat names places)."""
    m = Piece(pid, spec, seat)
    if place.startswith("lane"):
        m.lane = int(place[4:])
    else:
        m.sq = int(place[-1])
        w.grid[1 - seat if place.startswith("foe") else seat][m.sq] = pid
    m.fresh = not ("quick" in spec.keys or spec.kind == MONSTER and w.rush == w.turn and seat == w.me)
    w.pieces[pid] = m
    note(w, "come", id=pid, name=spec.name, seat=seat, place=place)
    if spec.come:
        spec.come(w, m)
    if spec.ask and pid in w.pieces:
        ask(w, seat, pid, spec.ask(w, m))
    return m


def raise_token(w: World, seat: int, name: str, place: str) -> Piece:
    w.tokens += 1
    pid = f"t{w.tokens}"
    if w.names.get(pid) != name:
        w.names = {**w.names, pid: name}
    return put(w, seat, pid, card(name), place)


def room(w: World, seat: int, lane: int) -> bool:
    return len(mobs(w, seat, lane)) < LANE_ROOM


def send_home(w: World, m: Piece) -> None:
    """A mob goes back to its owner's hand (a token, or a card with no room there, is gone)."""
    _leave(w, m)
    s = w.seats[m.owner]
    if not m.card.token:
        (s.hand if len(s.hand) < HAND_LIMIT else s.grave).append(m.id)
        s.shown |= {m.id}
    note(w, "home", id=m.id, name=m.card.name, seat=m.owner)


def to_cave(w: World, m: Piece) -> None:
    """A mob flies to its side's end of the cave, if there is room."""
    if room(w, m.owner, CAVE):
        if m.sq is not None:
            w.grid[1 - m.owner][m.sq] = None
        note(w, "step", id=m.id, lane=CAVE, was=m.lane)
        m.lane, m.sq = CAVE, None


def turncoat(w: World, m: Piece) -> None:
    """A mob in the lanes changes sides for good."""
    m.owner = 1 - m.owner
    m.fresh, m.tired, m.moved, m.frozen = True, False, False, False
    note(w, "turncoat", id=m.id, seat=m.owner)


def become(w: World, m: Piece, spec: Card) -> None:
    """The piece is now this card, as printed."""
    m.card, m.atk, m.hp, m.top = spec, spec.atk, spec.hp, spec.hp
    note(w, "become", id=m.id, name=spec.name)


def weaken(w: World, target: str, n: int) -> None:
    m = w.pieces.get(target)
    if m and m.card.mob:
        m.atk = max(0, m.atk - n)


def rob(w: World, thief: Piece, n: int) -> None:
    """``thief`` takes up to ``n`` of what the other player has most of (the dearer kind on a tie) to its own side."""
    theirs = w.seats[1 - thief.owner].mats
    kind = max(range(5), key=lambda i: (theirs[i], i))
    got = min(n, theirs[kind])
    if not got:
        return
    theirs[kind] -= got
    mats = tuple(got if i == kind else 0 for i in range(5))
    note(w, "rob", by=thief.id, seat=1 - thief.owner, mats=list(mats))
    gain(w, thief.owner, mats)


def discard(w: World, seat: int, cid: str, thief: Piece) -> None:
    """``thief`` tears a card of the hand of ``seat``."""
    s = w.seats[seat]
    if cid in s.hand:
        s.hand.remove(cid)
        s.grave.append(cid)
        note(w, "discard", id=cid, name=w.names[cid], seat=seat, by=thief.id)


def nightfall(w: World) -> None:
    """The night begins this round."""
    if not night(w):
        note(w, "night")
    w.shift = w.turn // 2 - DAYS


def blood(w: World) -> bool:
    """Whether this is the night a Blood Moon brought."""
    return night(w) and w.rush >= 0 and w.turn // 2 - w.rush // 2 < NIGHTS


def fog(w: World) -> None:
    w.fog = w.turn + 2
    note(w, "fog")


def snuff(w: World, by: Piece) -> None:
    """Every torch goes out, in the lanes and in both bases, and whatever else glows breaks."""
    glows = [p for p in w.pieces.values() if "glows" in p.card.keys]
    if any(w.torch) or glows:
        note(w, "gust", id=by.id)
    w.torch = [False] * 3
    for p in glows:
        destroy(w, p)
    note(w, "snuff")


def ask(w: World, seat: int, source: str, options: Iterable[str]) -> None:
    """Put a choice to ``seat``; the ``chosen`` of the card ``source`` hears the answer."""
    options = tuple(options)
    if options:
        w.ask = Ask(seat, source, options)


def deal_hidden(w: World, seat: int, rng: random.Random) -> None:
    """Deal again, from ``rng`` alone, everything ``seat`` cannot see: the other hand and both libraries."""
    mine, theirs = w.seats[seat], w.seats[1 - seat]
    own = sorted(mine.library)
    rng.shuffle(own)
    mine.library = tuple(own)
    slots = [i for i, c in enumerate(theirs.hand) if c not in theirs.shown]
    pool = sorted([theirs.hand[i] for i in slots] + list(theirs.library))
    rng.shuffle(pool)
    for i in slots:
        theirs.hand[i] = pool.pop()
    theirs.library = tuple(pool)
    w.seed, w.rolls = rng.getrandbits(32), 0


def _choose(w: World, option: str) -> None:
    asked, w.ask = w.ask, None
    note(w, "choose", source=asked.source, option=option)
    m = w.pieces[asked.source]
    m.card.chosen(w, m, option)


def damage(w: World, target: str, n: int, seat: int) -> int:
    """``n`` damage from ``seat`` to a piece's id or to "you" (the other player). What was left over."""
    if target == "you":
        hurt(w, 1 - seat, n)
        return 0
    p = w.pieces.get(target)
    if p is None or n <= 0:
        return max(0, n)
    took = min(n, p.hp)
    p.hp -= n
    note(w, "hurt", id=p.id, n=n, left=max(0, p.hp))
    if p.hp <= 0:
        destroy(w, p)
    return n - took


def destroy(w: World, p: Piece) -> None:
    if p.id not in w.pieces:
        return
    _leave(w, p)
    if not p.card.token:
        w.seats[p.owner].grave.append(p.id)
    note(w, "die", id=p.id, name=p.card.name, seat=p.owner)
    count(w, "died_" + p.card.kind)
    if "bed" in p.card.keys:
        count(w, "bed_dug_out")
    if p.card.gone:
        p.card.gone(w, p)
    tell(w, "destroyed", piece=p)


def _leave(w: World, p: Piece) -> None:
    del w.pieces[p.id]
    if p.sq is not None:
        w.grid[1 - p.owner if p.card.mob else p.owner][p.sq] = None


def hurt(w: World, seat: int, n: int, by: Optional[Piece] = None) -> None:
    """Damage to the player. Armor takes its share of a blow, and none of what somebody (``by``) does to them from where it stands."""
    if by is None:
        n -= armor(w, seat)
    if n <= 0 or w.over is not None:
        return
    s = w.seats[seat]
    if by:
        note(w, "reaches", id=by.id, seat=seat)
    s.hp -= n
    note(w, "player", seat=seat, n=n, left=max(0, s.hp), by=by and by.id)
    count(w, "damage", n)


def oil(w: World, seat: int, n: int, by: Piece) -> None:
    w.seats[seat].oil += n
    note(w, "oil", seat=seat, n=n, now=w.seats[seat].oil, by=by.id)


def down_the_lane(w: World, seat: int, lane: int, target: str, n: int, keys: frozenset) -> None:
    """A strike of ``n`` by ``seat``: its aim, then the column behind it, then the player."""
    foe = 1 - seat
    if target != "base":
        stops = "stops" in w.pieces[target].card.keys
        n = damage(w, target, n, seat)
        if stops:
            return
    for p in column(w, foe, lane, "climbs" in keys):
        if n <= 0:
            return
        if "digs" in keys and p.card.kind == BLOCK and "holds" not in p.card.keys:
            destroy(w, p)
            continue
        n = damage(w, p.id, n, seat)
        if "stops" in p.card.keys:
            return
    if n > 0:
        hurt(w, foe, n)


def _strike(w: World, mid: str, target: str) -> None:
    m = w.pieces[mid]
    n, keys = power(w, m), m.card.keys
    m.tired = True
    note(w, "strike", id=mid, target=target, n=n)
    count(w, "strike")
    victim = w.pieces.get(target)
    back = power(w, victim) if victim and victim.card.mob and "ranged" not in keys else 0
    foe = w.seats[1 - m.owner]
    before = foe.hp
    if target == "torch":
        w.torch[m.lane] = False
        note(w, "torch_out", lane=m.lane)
    elif target == "you" or m.lane is None or (victim and victim.sq is not None):
        count(w, "struck_inside" if m.lane is None else "struck_out")
        damage(w, target, n, m.owner)
        if target == "you":
            count(w, "inside_damage" if m.lane is None else "out_damage", n)
    else:
        down_the_lane(w, m.owner, m.lane, target, n, keys)
    through = before - foe.hp  # what reached the player, past the armor
    if through > 0 and "oil" in keys:
        oil(w, 1 - m.owner, through, by=m)
    if victim and "runs" in keys and victim.id not in w.pieces:
        back = 0
        send_home(w, m)
    if victim and victim.card.mob:
        if "deadly" in keys and victim.id in w.pieces:
            destroy(w, victim)
        if back:
            damage(w, m.id, back, 1 - m.owner)
            if "deadly" in victim.card.keys and m.id in w.pieces:
                destroy(w, m)
        if victim.id not in w.pieces and m.card.slew and m.id in w.pieces:
            m.card.slew(w, m, victim)
    if through > 0:
        if m.card.reached:
            m.card.reached(w, m, through)
        tell(w, "reached", by=m)
    if m.card.struck:
        m.card.struck(w, m, target, n)
    if victim and "floats" in victim.card.keys and m.id in w.pieces:
        send_home(w, m)


def _hit(w: World, lane: int, target: str) -> None:
    """Your own strike."""
    seat, s = w.me, w.seats[w.me]
    s.acted = True
    weapon = gear(w, seat, WEAPON)
    keys = weapon.keys if weapon else frozenset()
    n = fist(w, seat)
    note(w, "hit", seat=seat, lane=lane, target=target, n=n)
    count(w, "hit")
    victim = w.pieces.get(target)
    s.out = None if victim and victim.sq is not None else lane
    back = power(w, victim) if victim and victim.card.mob and "ranged" not in keys else 0
    if target == "torch":
        w.torch[lane] = False
        note(w, "torch_out", lane=lane)
    elif target == "you" or (victim and victim.sq is not None):
        damage(w, target, n, seat)
    else:
        down_the_lane(w, seat, lane, target, n, keys)
    if back:
        hurt(w, seat, back)
    if "sweeps" in keys:
        for m in mobs(w, 1 - seat, lane):
            if m is not victim:
                damage(w, m.id, SWEEP, seat)
    tool = gear(w, seat, TOOL)
    if tool and "tunnels" in tool.keys and s.out == lane and not s.mined[lane]:
        dig_out(w, seat, lane)


def _settle(w: World) -> None:
    """Who has fallen, and who wakes in a Bed."""
    down = []
    for seat in (w.me, 1 - w.me):
        s = w.seats[seat]
        if s.oil >= OIL:
            down.append((seat, "compleated"))
        elif s.hp <= 0:
            rest = bed(w, seat)
            if rest is None or sleepless(w, seat):
                down.append((seat, "killed"))
                continue
            _leave(w, rest)
            s.hp, s.deaths = HEALTH, s.deaths + 1
            for slot in range(len(SLOTS)):
                _drop(w, seat, slot)
            note(w, "wake", seat=seat, bed=rest.id)
            count(w, "woke")
    if down:
        w.over = 1 - down[0][0] if len(down) == 1 else 2
        w.cause = down[0][1]


def _end(w: World) -> None:
    for m in list(w.pieces.values()):
        if m.owner == w.me and m.card.turn_ends and m.id in w.pieces:
            m.card.turn_ends(w, m)
    for m in w.pieces.values():
        m.pump = 0
    was = night(w)
    w.turn += 1
    w.me = 1 - w.me
    if was and not night(w):
        note(w, "day")
        for m in list(w.pieces.values()):
            if m.id not in w.pieces or not piece_lit(w, m):
                continue
            if "roosts" in m.card.keys:
                to_cave(w, m)
            elif "burns" in m.card.keys:
                note(w, "burn", id=m.id)
                count(w, "burned")
                destroy(w, m)
    elif night(w) and not was:
        note(w, "night")
    _begin(w)


def _begin(w: World) -> None:
    s = w.seats[w.me]
    s.acted, s.out, s.mined = False, None, [False] * 3
    for m in list(w.pieces.values()):
        if m.owner == w.me:
            m.tired, m.moved, m.fresh = m.frozen, False, False
            m.frozen = False
    note(w, "turn", seat=w.me, night=night(w))
    draw(w, w.me, 1 if w.turn else 0)
    for m in list(w.pieces.values()):
        if m.owner == w.me and m.card.turn_begins and m.id in w.pieces:
            m.card.turn_begins(w, m)
