"""Whether the side to move can win in this turn whatever is drawn, thrown or answered, and how: a search over the orders
of everything it may do, the most promising first.

``blind`` lays out what one seat knows: a card nobody has shown it is a blank, which can be drawn and discarded and does
nothing else; of its own deck it knows the cards that must be in there whatever its Prize cards are. A line counts only if it
wins on heads and on tails, and against every Pokémon the other side may send in.
"""
from __future__ import annotations

import math
from heapq import heappop, heappush
from typing import Any, Optional

from src.ai.pokemon.facts import Stores, lack
from src.ai.pokemon.policy import Policy
from src.cards.pokemon.printed.cards import CARDS
from src.engine import pokemon_core as C
from src.engine.pokemon_core import ENERGY, ITEM, POKEMON, SUPPORTER, Card, Game, Mon

Move = tuple[str, ...]
Line = tuple[Move, ...]

BLANK = Card("?", "?", "blank")
BLANKS = {f"?{i:03}": BLANK for i in range(200)}
FORMS = {f"!{card.n}": card for card in CARDS.values()}  # what a Pokémon might become
LINES: dict[str, tuple[Card, ...]] = {name: tuple([c for c in CARDS.values() if name in (c.evolves_from, c.root)]) for name in CARDS}
FAR = 9.0  # what is out of reach counts, in moves
HOPE = 8.0  # from farther off a win is seldom found (2 of 84), and then soon: a short look is enough
LOOK = 600  # positions looked at for what they can do with one way to end the turn
FOLLOWED = 2000  # positions made to see that a given line still wins
IDLE = ("Iono", "Unfair Stamp")  # a hand of blanks for the one that is held
FINDS: dict[str, tuple[str, ...]] = {  # which kinds of card a card finds in the deck
    "Arven": (ITEM,), "Irida": (ITEM, "W"), "Secret Box": (ITEM, SUPPORTER), "Ultra Ball": (POKEMON,), "Earthen Vessel": (ENERGY,),
    "Crispin": (ENERGY,), "Hyper Aroma": ("stage 1",), "Quick Search": ("any",), "Boom Boom Groove": ("any",),
}


def coins() -> list[int]:
    """Where the core's chance must stand for the next four coins to fall in each of the sixteen ways."""
    found: dict[tuple[bool, ...], int] = {}
    seed = 1
    while len(found) < 16:
        g = Game({}, ([], []), seed)
        start = g.rng
        found.setdefault(tuple([g.rand(2) == 0 for _ in range(4)]), start)
        seed += 1
    return list(found.values())


COINS = coins()


# ---------------------------------------------------------------- what a seat knows
def blind(g: Game, me: int) -> Game:
    """``g`` as ``me`` knows it. The cards it has not seen are blanks; the ones it knows to be in its deck lie under them."""
    w = g.copied()
    w.quiet = False
    w.cards = {**g.cards, **BLANKS, **FORMS}
    blanks = iter(BLANKS)
    for i, s in enumerate(w.seats):
        if i == me:
            if s.looked:
                known = list(s.deck)
            else:  # a name is surely there as often as there are more of it than Prize cards
                hidden: dict[str, list[str]] = {}
                for c in sorted(s.deck + s.prizes):
                    hidden.setdefault(g.cards[c].name, []).append(c)
                known = [c for same in hidden.values() for c in same[len(s.prizes):]]
            if g.asked is not None and g.asked.seat == me:  # the cards that lie turned up before it
                known += [c for c in g.asked.look if c in s.deck and c not in known]
            s.deck = [next(blanks) for _ in s.deck] + sorted(known) if s.deck else []
        else:
            s.hand = [c if c in s.seen else next(blanks) for c in s.hand]
            s.deck = [next(blanks) for _ in s.deck]
        s.prizes = [next(blanks) for _ in s.prizes]
    w.order = {c: float(i if c in BLANKS else 1000 + i) for i, c in enumerate([*BLANKS, *sorted(g.cards)])}
    return w


def made(g: Game, move: Move) -> Game:
    """The position after ``move``; what is drawn is a blank, and may have been any card of the deck."""
    after = g.copied()
    C.make(after, move)
    _forget(g, after)
    return after


def _forget(g: Game, after: Game) -> None:
    if after.order is not g.order:  # cards went back into a deck: they lie under the blanks again
        after.order = g.order
        for s in after.seats:
            s.deck.sort(key=g.order.__getitem__)
    for beat in after.beats:
        if beat["do"] != "draw":
            continue
        s = after.seats[beat["seat"]]
        for c in beat["private"]:
            if c not in BLANKS and c in s.hand:  # more was drawn than there are cards
                s.hand.remove(c)
        gone: dict[str, int] = {}
        kept = []
        for c in s.deck:
            name = after.cards[c].name
            if c in BLANKS or gone.get(name, 0) >= beat["n"]:
                kept.append(c)
            else:
                gone[name] = gone.get(name, 0) + 1
        s.deck = kept


# ---------------------------------------------------------------- telling positions apart
def _mon(g: Game, m: Mon) -> tuple:
    turn = g.turn
    return (g.cards[m.cards[-1]].n, len(m.cards), "".join(sorted([g.cards[e].type for e in m.energy])), g.cards[m.tool].n if m.tool else 0,
            m.damage, m.status, m.came == turn, m.grew == turn, m.used == turn, tuple([x for x in m.marks if x[2] >= turn]))


def key(g: Game, over: int = -1) -> tuple:
    """What tells a position from another one of the same turn. The seat ``over`` has ended its turn: its cards that are not
    in play do not count any more."""
    cards = g.cards
    a = g.asked
    sides: list[Any] = []
    for i, s in enumerate(g.seats):
        mons = [(_mon(g, m), m.id if a is not None else "") for m in s.bench]
        if a is None:
            mons.sort()
        sides.append((_mon(g, s.active) if s.active is not None else None, s.active.id if a is not None and s.active is not None else "",
                      tuple(mons), () if i == over else (tuple(sorted([cards[c].n for c in s.hand])), tuple(sorted([cards[c].n for c in s.discard]))),
                      not s.deck, len(s.prizes), s.attached, s.supporter, s.stadium, s.stadium_used, s.retreated, s.once, s.boost))
    asked = (a.kind, a.source, a.options, a.stop, str(a.data)) if a is not None else None
    return (sides[0], sides[1], g.stadium, g.again, g.turn, asked)


# ---------------------------------------------------------------- the search
DEEPEST = 60  # questions of theirs followed one within another


class Search:
    """The search of ``me`` in a ``blind`` world, up to the end of turn ``last``. Each position it makes, wherever, takes one from ``nodes``,
    and with none left there is no win: so it makes no more than ``nodes``, whatever is asked and however often. Until 29 December 2026 only
    those of ``line`` were counted, and a question of theirs in many steps was followed in every order without an end: Hard stood still."""

    def __init__(self, me: int, last: int, nodes: int, now: bool = False, given: bool = False):
        self.me, self.last, self.nodes = me, last, nodes
        self.now = now  # by the last Prize card or Pokémon, and not by the empty deck after the turn
        self.given = given  # the moves are given, and none of its own is looked for
        self.deep = 0

    def made(self, g: Game, move: Move) -> Game:
        self.nodes -= 1
        return made(g, move)

    def line(self, g: Game) -> Optional[Line]:
        """How ``me`` surely wins from here, where it is to move."""
        if self.given:
            return None
        waiting: list[tuple[float, int, Game, Line]] = [(0.0, 0, g, ())]
        met = {key(g)}
        n = 0
        while waiting:
            _, _, here, line = heappop(waiting)
            for move in moves(here, self.me):
                if self.nodes <= 0:
                    return None
                after = self.made(here, move)
                if self.goes_on(after):
                    pass
                elif self.settles(here, move, after):
                    return (*line, move)
                else:
                    continue
                k = key(after)
                if k not in met:
                    met.add(k)
                    n += 1
                    heappush(waiting, (far(after, self.me) + 0.3 * (len(line) + 1), n, after, (*line, move)))
        return None

    def goes_on(self, after: Game) -> bool:
        """Whether it is still for ``me`` to move, and nothing was left to chance."""
        return not after.over and after.turn <= self.last and C.mover(after) == self.me and not _tossed(after)

    def ends(self, here: Game, move: Move) -> bool:
        return self.settles(here, move, self.made(here, move))

    def settles(self, here: Game, move: Move, after: Game) -> bool:
        """Whether ``move`` surely wins, whatever they answer and however the coins fall; it leads to ``after``."""
        return self.on_every_coin(here, move) if _tossed(after) else self.wins(after)

    def wins(self, g: Game) -> bool:
        """Whether ``me`` surely wins from here, whoever is to move."""
        if g.over:
            return g.winner == self.me and not (self.now and g.cause == "deck_out")
        if g.turn > self.last or self.nodes <= 0:
            return False
        if C.mover(g) != self.me:
            return g.asked is not None and self.on_every_answer(g)
        return self.line(g) is not None

    def on_every_answer(self, g: Game) -> bool:
        after = []
        for move in C.moves(g):
            if self.nodes <= 0 or self.deep >= DEEPEST:
                return False
            x = self.made(g, move)
            if (x.over and x.winner != self.me) or (not x.over and x.turn > self.last):
                return False
            after.append(x)
        self.deep += 1
        won = True
        for x in after:
            if not self.wins(x):
                won = False
                break
        self.deep -= 1
        return won

    def on_every_coin(self, g: Game, move: Move) -> bool:
        for start in COINS:
            if self.nodes <= 0:
                return False
            self.nodes -= 1
            tossed = g.copied()
            tossed.rng = start
            C.make(tossed, move)
            _forget(g, tossed)
            if not self.wins(tossed):
                return False
        return True


def _tossed(g: Game) -> bool:
    return any([beat["do"] == "flip" for beat in g.beats])


def winning(g: Game, me: int, nodes: int, most: int = 99) -> Optional[Line]:
    """A line of ``me``, whose move it is, that surely wins in this turn. None: there is none, or it was not found. One that wins
    now, in at most ``most`` moves, goes before an empty deck that wins after the turn."""
    world = blind(g, me)
    if hopeless(world, me):
        return None
    nodes = nodes if far(world, me) <= HOPE else min(nodes, 400)
    line = Search(me, g.turn, nodes).line(world)
    now = Search(me, g.turn, nodes, now=True).line(world) if line is not None and not world.seats[1 - me].deck else None
    return now if now is not None and len(now) <= most else line


def follows(world: Game, me: int, line: Line) -> bool:
    """Whether ``me`` still wins with exactly these moves in this ``blind`` world."""
    search = Search(me, world.turn, FOLLOWED, given=True)
    for i, move in enumerate(line):
        if move not in C.moves(world):
            return False
        if i == len(line) - 1:
            return search.ends(world, move)
        world = made(world, move)
        if world.over or C.mover(world) != me or world.turn > search.last:
            return False
    return False


def shown(g: Game, me: int, line: Line) -> list[Move]:
    """``line`` up to the first card that turns up."""
    world, out = blind(g, me), []
    for move in line:
        out.append(move)
        world = made(world, move)
        if world.shown >> me & 1:
            break
    return out


def renamed(planned: Game, real: Game, me: int) -> dict[str, str]:
    """Which card came where the plan has another one: a blank that was drawn, or the like of the one it took."""
    out: dict[str, str] = {}
    for was, now in zip(_piles(planned.seats[me]), _piles(real.seats[me])):
        new = [c for c in now if c not in was]
        for c in was:
            if c in now or not new:
                continue
            like = next((x for x in new if real.cards[x].name == planned.cards[c].name), new[0] if c in BLANKS else "")
            if like:
                new.remove(like)
                out[c] = like
    return out


def _piles(s: C.Seat) -> list[list[str]]:
    return [s.hand, [m.id for m in s.mons()], [e for m in s.mons() for e in m.energy]]


class Watch:
    """For one turn of ``me``: which ways to end it lie open to a win of the other side with nothing but what is in sight."""

    def __init__(self, me: int, turn: int, policy: Policy, nodes: int):
        self.me, self.turn, self.policy, self.nodes = me, turn, policy, nodes
        self.ends: dict[tuple, bool] = {}
        self.lines: dict[tuple, Optional[Line]] = {}

    def open(self, g: Game) -> bool:
        """Whether they win in their next turn, ``g`` being how this one was left. No, where the look at it ran out."""
        if g.over:
            return g.winner != self.me
        k = key(g, self.me)
        if k not in self.ends:
            world, foe = blind(g, self.me), 1 - self.me
            if hopeless(world, foe):
                self.ends[k] = False
            else:
                search = Search(foe, self.turn + 1, min(self.nodes, LOOK))
                self.nodes -= search.nodes
                self.ends[k] = search.wins(world)
                self.nodes += search.nodes
        return self.ends[k]

    def mine(self, g: Game) -> bool:
        return not g.over and g.turn == self.turn and C.mover(g) == self.me

    def safe(self, world: Game, move: Move) -> bool:
        """Whether after ``move`` the turn can still be ended, or has been, without lying open."""
        after = made(world, move)
        if _tossed(after):
            return True
        if not self.mine(after):
            return not after.over and after.turn == self.turn and after.phase == "main" or not self.open(after)
        if after.asked is None and not after.again and not self.open(made(after, ("end",))):
            return True
        return self.refuge(after) is not None or self.nodes <= 0

    def refuge(self, world: Game) -> Optional[Line]:
        """How ``me`` may end the turn from here without lying open: the line ``policy`` finds most natural."""
        start = key(world)
        line = self.lines.get(start)
        if start not in self.lines or (line and line[0] not in C.moves(world)):  # the same position with another card of the same name in it
            line = self.lines[start] = self._refuge(world, start)
        return line

    def _refuge(self, world: Game, start: tuple) -> Optional[Line]:
        waiting: list[tuple[float, int, Game, Line]] = [(0.0, 0, world, ())]
        met = {start}
        n = 0
        while waiting:
            far, _, here, line = heappop(waiting)
            listed = [move for move in C.moves(here) if len(move) < 2 or here.asked is not None or here.cards.get(move[1]) is not BLANK]
            scores = self.policy.scores(here, self.me, listed)
            top = max(scores)
            likely = [math.exp(x - top) for x in scores]
            total = sum(likely)
            for x, move in sorted(zip(likely, listed), key=lambda pair: -pair[0]):
                if self.nodes <= 0:
                    return None
                self.nodes -= 1
                after = made(here, move)
                if _tossed(after):
                    continue
                if self.mine(after):
                    k = key(after)
                    if k not in met:
                        met.add(k)
                        n += 1
                        heappush(waiting, (far + min(4.0, 0.05 - math.log(x / total + 1e-9)), n, after, (*line, move)))
                elif (after.over or after.turn > self.turn or after.phase != "main") and not self.open(after):
                    return (*line, move)
        return None


def hopeless(g: Game, me: int) -> bool:
    """Whether no turn of ``me`` could take as many Prize cards as are missing with the cards of this ``blind`` world."""
    s, foe = g.seats[me], g.seats[1 - me]
    if not foe.deck:
        return False
    names = {g.cards[c].name for pile in (s.hand, s.deck, s.prizes) for c in pile} | {g.cards[c].name for m in s.mons() for c in m.cards}
    falls = 1 + sum([g.cards[m.cards[-1]].name in ("Duskull", "Dusclops", "Dusknoir", "Munkidori") for m in s.mons()])
    if "Munkidori" in names:
        falls += 1
    if "Dipplin" in names or "Radiant Greninja" in names or "Seaking" in names:
        falls += 1
    mons = foe.mons()
    if "Dragapult ex" in names or "Flutter Mane" in names:
        falls += sum([g.left(m) <= 60 for m in mons])  # the Active one too: Boss's Orders sends it to the Bench
    prizes = sorted([g.face(m).prizes for m in mons], reverse=True)
    return len(mons) > falls and sum(prizes[:falls]) + ("Iron Hands ex" in names) < len(s.prizes)


def moves(g: Game, me: int) -> list[Move]:
    """What ``me`` may do that can matter for a win now, one of several moves that come to the same."""
    listed = C.moves(g)
    a = g.asked
    cards = g.cards
    if a is not None:
        if a.source == "Hail Blade":  # whichever is thrown, it is as hard; and no more than it takes
            enough = g.dealt(me, g.seats[me].active, g.seats[1 - me].active, 60 * a.data[0]) >= g.left(g.seats[1 - me].active)
            return listed[-1:] if enough or len(listed) == 1 else listed[:1]
        if a.kind == "counter":
            return _spread(g, a, listed)
        if a.where == "play":
            return _unlike(g, listed)
        return listed
    s = g.seats[me]
    out: list[Move] = []
    seen: set[tuple] = set()
    k: tuple
    for move in listed:
        what = move[0]
        if what == "end":
            if not g.seats[1 - me].deck:
                out.append(move)
            continue
        if what in ("bench", "evolve", "energy", "play"):
            card = cards[move[1]]
            if card is BLANK or card.name in IDLE:
                continue
            if len(move) > 2:
                m = g.mon(move[2])
                k = (what, card.n, _mon(g, m), m is s.active or m is g.seats[1 - me].active)
                if k in seen:
                    continue
                seen.add(k)
        elif what == "ability":
            m = g.mon(move[1])
            if len(move) > 2:
                on = g.mon(move[2])
                k = (what, _mon(g, m) if m.cards and g.ability(m).once else g.face(m).n, _mon(g, on), on is s.active or on is g.seats[1 - me].active)
            else:
                k = (what, _mon(g, m), m is s.active)
            if k in seen:
                continue
            seen.add(k)
        elif what == "retreat":
            m = g.mon(move[1])
            k = (what, _mon(g, m), "".join([cards[e].type for e in move[2:]]))
            if k in seen:
                continue
            seen.add(k)
        out.append(move)
    out.sort(key=_attacks_first)
    return out


def _attacks_first(move: Move) -> int:
    return 0 if move[0] in ("attack", "end") else 1


def _unlike(g: Game, listed: list[Move]) -> list[Move]:
    out: list[Move] = []
    seen: set[tuple] = set()
    for move in listed:
        if move[0] == "pick":
            m = g.mon(move[1])
            whose = g.owner(m.id)
            k = (_mon(g, m), whose, m is g.seats[whose].active)
            if k in seen:
                continue
            seen.add(k)
        out.append(move)
    return out


def _spread(g: Game, a: C.Ask, listed: list[Move]) -> list[Move]:
    """Damage counters go where they Knock Out, on one after the other; the rest anywhere."""
    left, put = a.data
    dying = [move for move in listed if 0 < g.left(g.mon(move[1])) <= 10 * left]
    begun = [move for move in dying if move[1] in put]
    return begun[:1] or dying or listed[:1]


# ---------------------------------------------------------------- how far it still is
def far(g: Game, me: int) -> float:
    """About how many moves are missing to the attack that takes the last Prize card. It only orders the search."""
    foe = g.seats[1 - me]
    need = len(g.seats[me].prizes)
    if g.phase == "attack":  # what an attack still asks is answered before anything else is tried
        got, least = 0, 400
        for m in foe.mons():
            left = g.left(m)
            if left <= 0:
                got += g.face(m).prizes
            elif left < least:
                least = left
        return 0.5 * max(0, need - got) + least / 400.0 - 2 * FAR
    has = Means(g, me)
    marks = sorted([Mark(g, m, m is foe.active) for m in foe.mons()], key=lambda x: x.order)
    best = 4 * FAR
    if any([x.left <= has.dust and (x.prizes >= need or len(marks) == 1) for x in marks]):
        best = 1.0
    for m in g.seats[me].mons():
        for card, step in has.forms(m):
            if step < best:
                best = min(best, _attack(g, me, m, card, step, marks, need, has))
    return best


class Mark:
    """One of theirs as something to Knock Out."""

    __slots__ = ("mon", "left", "prizes", "front", "order")

    def __init__(self, g: Game, m: Mon, front: bool):
        self.mon, self.left, self.prizes, self.front = m, g.left(m), g.face(m).prizes, front
        self.order = (-self.prizes, self.left)


class Means:
    """What ``me`` can still bring to bear this turn, each with the moves it takes."""

    __slots__ = ("g", "me", "names", "kinds", "deck", "pieces", "dust", "reds", "psychic", "boost", "held", "attach", "flows", "lies", "water",
                 "back", "back_costs", "pull", "swap")

    def __init__(self, g: Game, me: int):
        s, cards, a = g.seats[me], g.cards, g.asked
        self.g, self.me = g, me
        self.names: set[str] = set()
        self.kinds: set[str] = set()  # the kinds of card that can still be looked for
        self.pieces: list[int] = []  # the damage of each Ability that can still add some
        self.held = False  # an Energy in the hand
        self.reds = 0  # Fire Energy that is being given out
        self.lies = self.water = 0  # Water that Hail Blade can throw: in play, and in the hand
        for c in s.hand:
            card = cards[c]
            self.names.add(card.name)
            if card.kind == ENERGY:
                self.held = True
                self.water += card.type == "W"
            elif card.kind != SUPPORTER or not s.supporter:
                self.kinds.update(FINDS.get(card.name, ()))
        if a is not None:  # what was begun and is not done yet
            self.kinds.update(FINDS.get(a.source, ()))
            if a.source == "Adrena-Brain":
                self.pieces.append(30)
            elif a.source == "Infernal Reign":
                self.reds = a.data[0]
        self.flows = False  # Water goes from the hand to where it is wanted
        for m in s.mons():
            card = cards[m.cards[-1]]
            self.lies += sum([cards[e].type == "W" for e in m.energy])
            ability = card.ability
            if ability is None or m.used == g.turn and ability.once:
                continue
            name = card.name
            if name == "Baxcalibur":
                self.flows = g.ability(m) is not None
            elif name == "Pidgeot ex" and ability.name not in s.once or name == "Thwackey":
                self.kinds.add("any")
            elif name in ("Dusknoir", "Dusclops"):
                self.pieces.append(130 if name == "Dusknoir" else 50)
            elif name == "Munkidori" and any([cards[e].type == "D" for e in m.energy]):
                self.pieces.append(30)
        self.pieces.sort()
        self.dust = sum(self.pieces)
        self.deck = {cards[c].name for c in s.deck if c not in BLANKS} if self.kinds else set()
        self.back, self.back_costs = 0, 0.0
        if self.flows and len(s.hand) > 2 and self.reach("Superior Energy Retrieval", ITEM) < FAR:
            self.back = min(4, sum([cards[c].name == "Water Energy" for c in s.discard]))
            self.back_costs = 1.0 + self.reach("Superior Energy Retrieval", ITEM)
        self.attach = 0 if s.attached or not self.held and ENERGY not in self.kinds else 1
        stores = Stores(g, me)
        self.psychic, self.boost = stores.psychic, stores.training + stores.band
        self.pull = 1.0 + min(FAR if s.supporter else self.reach("Boss's Orders", SUPPORTER), self.reach("Prime Catcher", ITEM),
                              self.reach("Counter Catcher", ITEM) if g.behind(me) else FAR)
        self.swap = 1.0 + min(self.reach("Switch", ITEM), self.reach("Prime Catcher", ITEM))
        active = s.active
        if active is not None and not s.retreated and not active.status and not (active.marks and g.mark(active, "held")):
            lacks = g.retreat_cost(active) - len(active.energy)
            self.swap = min(self.swap, 1.0 if lacks <= 0 else 2.0 if lacks == 1 and self.attach else FAR)

    def reach(self, name: str, kind: str) -> float:
        """How many moves it takes to have this card in the hand."""
        if name in self.names:
            return 0.0
        return 1.5 if name in self.deck and (kind in self.kinds or "any" in self.kinds) else FAR

    def forms(self, m: Mon) -> list[tuple[Card, float]]:
        """What ``m`` is and can still become this turn, with the moves until it stands in front as that."""
        g = self.g
        now, near = g.cards[m.cards[-1]], 0.0 if m is g.seats[self.me].active else self.swap
        out = [(now, near)]
        if g.turn > 2 and m.came < g.turn and m.grew < g.turn:
            for card in LINES.get(now.name, ()):
                if card.evolves_from == now.name:
                    out.append((card, near + 1.0 + min(self.reach(card.name, POKEMON), self.reach(card.name, f"stage {card.stage}"),
                                                       self.reach(card.name, card.type))))
                elif len(m.cards) == 1:
                    out.append((card, near + 1.5 + self.reach(card.name, POKEMON) + self.reach("Rare Candy", ITEM)))
        return out


def _attack(g: Game, me: int, m: Mon, card: Card, step: float, marks: list[Mark], need: int, has: Means) -> float:
    """How far the best attack of ``m`` as ``card`` is from winning, with ``step`` moves to be made before it."""
    foe = g.seats[1 - me]
    if C.why_still(g, me, m) is not None:
        return 4 * FAR
    have = "".join([g.cards[e].type for e in m.energy]) + "R" * has.reds
    if card is not g.cards[m.cards[-1]]:
        m = m.copied()
        m.cards.append(f"!{card.n}")
        if card.name == "Charizard ex":
            have += "RRR"
    crystal = 1 if m.tool and g.tool(m) == "Sparkling Crystal" and "tera" in card.tags else 0
    given = min(has.psychic, (g.left(m) - 1) // 20) if has.psychic and card.type == "P" else 0
    best = 4 * FAR
    for a in card.attacks:
        lacks = max(0, lack(have, g.cost(me, m, a)) - crystal)
        paid = float(lacks)
        if lacks:
            wet = has.flows and "W" in a.cost
            if lacks > has.attach + given + (has.water + has.back if wet else 0):
                paid += FAR
            elif wet and lacks > has.attach + has.water:
                paid += has.back_costs
        name, hits = a.name, m
        if name == "Hail Blade":
            amount = 60 * (has.lies + (has.water + has.back if has.flows else 0))
        else:
            if given and name in ("Balloon Blast", "Roaring Scream"):
                hits = m.copied()
                hits.damage += 20 * given
            amount = (a.most or a.amount)(g, me, hits) if (a.most or a.amount) is not None else a.damage
        aims = name in ("Cruel Arrow", "Roaring Scream", "Moonlight Shuriken")
        for x in marks:
            way = step + paid + (0.0 if x.front or aims else has.pull)
            if way >= best:
                continue
            was, foe.active = foe.active, x.mon if not aims else foe.active  # as if it stood in front
            done = g.dealt(me, m, x.mon, amount) if name != "Ghost Eye" else 70
            foe.active = was
            if name in ("Do the Wave", "Rapid Draw") and g.stadium_name() == "Festival Grounds" and not g.again:
                done *= 2
            short = x.left - done
            if short > 0:
                way += (1.0 if short <= 2 * has.boost else 1.5 if short <= has.dust else 2.5 if short <= has.dust + 2 * has.boost
                        else FAR * 0.6 + short / 60.0)
            elif name == "Hail Blade" and amount > 0:  # what it takes that does not lie there yet
                thrown = x.left * amount // (done * 60) + 1 - has.lies
                way += 0.0 if thrown <= 0 else 1.0 if thrown <= has.water else 1.0 + has.back_costs
            prizes = x.prizes + (name == "Amp You Very Much")
            if way < best and prizes < need and len(marks) > 1:
                way += _more(marks, x, need - prizes, has.pieces, name)
            if way < best:
                best = way
    return best


def _more(marks: list[Mark], front: Mark, need: int, pieces: list[int], attack: str) -> float:
    """How many moves the Prize cards cost that the one Knock Out in front does not bring."""
    if attack in ("Do the Wave", "Rapid Draw"):
        return 2.0 * need
    behind = 60 if attack == "Phantom Dive" else 90 if attack == "Moonlight Shuriken" else 20 if attack == "Hex Hurl" else 0
    if not behind and not pieces:
        return FAR + need
    left = pieces[:]
    way = 0.0
    for x in marks:
        if x is front or need <= 0:
            continue
        if x.left <= behind:
            behind = 0 if attack == "Moonlight Shuriken" else behind - x.left
            way += 0.5
        else:
            piece = next((p for p in left if p >= x.left), 0)
            if not piece:
                continue
            left.remove(piece)
            way += 1.2
        need -= x.prizes
    return way + (FAR + need if need > 0 else 0.0)
