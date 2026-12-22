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
from src.engine.pokemon_core import ENERGY, ITEM, POKEMON, STADIUM, SUPPORTER, TOOL, Card, Game, Mon

Move = tuple[str, ...]
Line = tuple[Move, ...]

BLANK = Card("?", "?", "blank")
BLANKS = {f"?{i:03}": BLANK for i in range(200)}
FORMS = {f"!{card.n}": card for card in CARDS.values()}  # what a Pokémon might become
LINES: dict[str, tuple[Card, ...]] = {name: tuple([c for c in CARDS.values() if name in (c.evolves_from, c.root)]) for name in CARDS}
FAR = 9.0  # what is out of reach counts, in moves
IDLE = ("Iono", "Unfair Stamp")  # a hand of blanks for the one that is held
#: What finds which kinds of card, and from where.
FINDS: dict[str, tuple[str, ...]] = {
    "Arven": (ITEM, TOOL), "Irida": (ITEM, "W"), "Secret Box": (ITEM, TOOL, SUPPORTER, STADIUM), "Ultra Ball": (POKEMON,),
    "Nest Ball": ("basic",), "Buddy-Buddy Poffin": ("basic",), "Precious Trolley": ("basic",), "Earthen Vessel": (ENERGY,),
    "Crispin": (ENERGY,), "Hyper Aroma": ("stage 1",),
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


def key(g: Game) -> tuple:
    """What tells a position from another one of the same turn."""
    cards = g.cards
    a = g.asked
    sides: list[Any] = []
    for s in g.seats:
        mons = [(_mon(g, m), m.id if a is not None else "") for m in s.bench]
        if a is None:
            mons.sort()
        sides.append((_mon(g, s.active) if s.active is not None else None, s.active.id if a is not None and s.active is not None else "",
                      tuple(mons), tuple(sorted([cards[c].n for c in s.hand])), tuple(sorted([cards[c].n for c in s.discard])),
                      not s.deck, len(s.prizes), s.attached, s.supporter, s.stadium, s.stadium_used, s.retreated, s.once, s.boost))
    asked = (a.kind, a.source, a.options, a.stop, str(a.data)) if a is not None else None
    return (sides[0], sides[1], g.stadium, g.again, g.turn, asked)


# ---------------------------------------------------------------- the search
class Search:
    """The search of ``me`` in a ``blind`` world, up to the end of turn ``last``."""

    def __init__(self, me: int, last: int, nodes: int):
        self.me, self.last, self.nodes = me, last, nodes
        self.whole = True  # every move there is was looked at: what was not found is not there

    def line(self, g: Game) -> Optional[Line]:
        """How ``me`` surely wins from here, where it is to move."""
        waiting: list[tuple[float, int, Game, Line]] = [(0.0, 0, g, ())]
        met = {key(g)}
        n = 0
        while waiting:
            _, _, here, line = heappop(waiting)
            for move in moves(here, self.me):
                if self.nodes <= 0:
                    self.whole = False
                    return None
                self.nodes -= 1
                after = made(here, move)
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
        return self.settles(here, move, made(here, move))

    def settles(self, here: Game, move: Move, after: Game) -> bool:
        """Whether ``move`` surely wins, whatever they answer and however the coins fall; it leads to ``after``."""
        return self.on_every_coin(here, move) if _tossed(after) else self.wins(after)

    def wins(self, g: Game) -> bool:
        """Whether ``me`` surely wins from here, whoever is to move."""
        if g.over:
            return g.winner == self.me
        if g.turn > self.last:
            return False
        if C.mover(g) != self.me:
            return g.asked is not None and self.on_every_answer(g)
        return self.line(g) is not None

    def on_every_answer(self, g: Game) -> bool:
        after = [made(g, move) for move in C.moves(g)]
        if any([(x.over and x.winner != self.me) or (not x.over and x.turn > self.last) for x in after]):
            return False
        return all([self.wins(x) for x in after])

    def on_every_coin(self, g: Game, move: Move) -> bool:
        for start in COINS:
            tossed = g.copied()
            tossed.rng = start
            C.make(tossed, move)
            _forget(g, tossed)
            if not self.wins(tossed):
                return False
        return True


def _tossed(g: Game) -> bool:
    return any([beat["do"] == "flip" for beat in g.beats])


def winning(g: Game, me: int, nodes: int) -> Optional[Line]:
    """A line of ``me``, whose move it is, that surely wins in this turn. None: there is none, or it was not found."""
    world = blind(g, me)
    if hopeless(world, me):
        return None
    return Search(me, g.turn, nodes).line(world)


def follows(world: Game, me: int, line: Line) -> bool:
    """Whether ``me`` still wins with exactly these moves in this ``blind`` world."""
    search = Search(me, world.turn, 0)
    for i, move in enumerate(line):
        if move not in C.moves(world):
            return False
        if i == len(line) - 1:
            return search.ends(world, move)
        world = made(world, move)
        if world.over or C.mover(world) != me or world.turn > search.last:
            return False
    return False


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


def threatened(g: Game, me: int, nodes: int) -> bool:
    """Whether the other side, whose turn comes or has come, wins in it with nothing but what ``me`` can see."""
    if g.over:
        return g.winner != me
    world = blind(g, me)
    last = g.turn if g.mover != me else g.turn + 1
    return not hopeless(world, 1 - me) and Search(1 - me, last, nodes).wins(world)


def refuge(g: Game, me: int, policy: Policy, nodes: int, looks: int) -> Optional[Line]:
    """How ``me``, whose move it is, may end this turn without lying open to a win in sight: the line ``policy`` finds most
    natural. ``looks``: what each look at their answer may cost. None: there is none, or it was not found."""
    world = blind(g, me)
    waiting: list[tuple[float, int, Game, Line]] = [(0.0, 0, world, ())]
    met = {key(world)}
    met_ends: dict[tuple, bool] = {}
    n = 0
    while waiting:
        far, _, here, line = heappop(waiting)
        listed = [move for move in C.moves(here) if len(move) < 2 or here.asked is not None or here.cards.get(move[1]) is not BLANK]
        scores = policy.scores(here, me, listed)
        top = max(scores)
        likely = [math.exp(x - top) for x in scores]
        total = sum(likely)
        for x, move in sorted(zip(likely, listed), key=lambda pair: -pair[0]):
            if nodes <= 0:
                return None
            nodes -= 1
            after = made(here, move)
            if _tossed(after):
                continue
            if after.over or after.turn != g.turn or C.mover(after) != me:
                k = key(after)
                if k not in met_ends:
                    met_ends[k] = after.winner == me if after.over else (
                        after.turn != g.turn or after.phase != "main") and not threatened(after, me, looks)
                if met_ends[k]:
                    return (*line, move)
                continue
            k = key(after)
            if k not in met:
                met.add(k)
                n += 1
                heappush(waiting, (far + min(4.0, 0.05 - math.log(x / total + 1e-9)), n, after, (*line, move)))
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
    if "Dragapult ex" in names or "Flutter Mane" in names:
        falls += sum([g.left(m) <= 60 for m in foe.bench])
    mons = foe.mons()
    prizes = sorted([g.face(m).prizes for m in mons], reverse=True)
    return len(mons) > falls and sum(prizes[:falls]) + ("Iron Hands ex" in names) < len(s.prizes)


def moves(g: Game, me: int) -> list[Move]:
    """What ``me`` may do that can matter for a win now, one of several moves that come to the same."""
    listed = C.moves(g)
    a = g.asked
    cards = g.cards
    if a is not None:
        if a.source == "Hail Blade":
            return listed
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
    """About how many moves are missing to the attack that takes the last Prize card. What it says only orders the search."""
    s, foe = g.seats[me], g.seats[1 - me]
    cards = g.cards
    targets = foe.mons()
    need = len(s.prizes)
    names: dict[str, int] = {}
    kinds: set[str] = set()
    for c in s.hand:
        card = cards[c]
        names[card.name] = names.get(card.name, 0) + 1
        if card.kind == SUPPORTER and s.supporter:
            continue
        kinds.update(FINDS.get(card.name, ()))
    pieces: list[int] = []  # damage that Abilities can still add
    coming = 0  # Fire Energy that is being given out
    a = g.asked
    if a is not None:  # what was begun and is not done yet
        kinds.update(FINDS.get(a.source, ()))
        if a.source in ("Quick Search", "Boom Boom Groove"):
            kinds.add("any")
        elif a.source == "Adrena-Brain":
            pieces.append(30)
        elif a.source == "Infernal Reign":
            coming = a.data[0]
    for m in s.mons():
        card = cards[m.cards[-1]]
        ability = card.ability
        if ability is None or m.used == g.turn and ability.once:
            continue
        name = card.name
        if name == "Pidgeot ex" and ability.name not in s.once or name == "Thwackey":
            kinds.add("any")
        elif name == "Dusknoir":
            pieces.append(130)
        elif name == "Dusclops":
            pieces.append(50)
        elif name == "Munkidori" and any([cards[e].type == "D" for e in m.energy]):
            pieces.append(30)
    dust = sum(pieces)
    deck = {cards[c].name for c in s.deck if c not in BLANKS} if kinds else set()

    def reach(name: str, kind: str) -> float:
        """How many moves it takes to have this card in the hand."""
        if name in names:
            return 0.0
        if name in deck and (kind in kinds or "any" in kinds):
            return 1.5
        return FAR

    stores = Stores(g, me)
    water, psychic = stores.water, stores.psychic
    held = {cards[c].type for c in s.hand if cards[c].kind == ENERGY}
    pull = FAR
    if len(targets) > 1:
        if not s.supporter:
            pull = 1.0 + reach("Boss's Orders", SUPPORTER)
        pull = min(pull, 1.0 + reach("Prime Catcher", ITEM))
        if g.behind(me):
            pull = min(pull, 1.0 + reach("Counter Catcher", ITEM))
    active = s.active
    if g.asked is not None and g.phase == "attack":
        return _struck(g, me, need)
    swap = FAR
    if active is not None and s.bench:
        swap = 1.0 + min(reach("Switch", ITEM), reach("Prime Catcher", ITEM))
        if not s.retreated and not active.status and not (active.marks and g.mark(active, "held")):
            lacks = g.retreat_cost(active) - len(active.energy)
            swap = min(swap, 1.0 if lacks <= 0 else 2.0 if lacks == 1 and not s.attached and held else FAR)
    boost = stores.training + stores.band
    best = 4 * FAR
    for m in s.mons():
        near = 0.0 if m is active else swap
        for card, more in _forms(g, m, names, reach):
            if card is not cards[m.cards[-1]]:
                tried = m.copied()
                tried.cards = [*m.cards, f"!{card.n}"]
            else:
                tried = m
            step = near + more
            if step < best:
                reds = coming + (3 if card is not cards[m.cards[-1]] and card.name == "Charizard ex" else 0)
                best = min(best, _attack(g, me, tried, card, step, targets, need, pull, held, water, psychic, reds, pieces, boost, stores))
    if dust:
        for t in targets:
            if g.left(t) <= dust and (g.face(t).prizes >= need or len(targets) == 1):
                best = min(best, 1.0)
    return best


def _forms(g: Game, m: Mon, names: dict[str, int], reach: Any) -> list[tuple[Card, float]]:
    """What ``m`` is and can still become this turn, with the moves that takes."""
    now = g.cards[m.cards[-1]]
    out = [(now, 0.0)]
    if g.turn > 2 and m.came < g.turn and m.grew < g.turn:
        for card in LINES.get(now.name, ()):
            if card.evolves_from == now.name:
                far = reach(card.name, POKEMON)
                if card.stage == 1:
                    far = min(far, reach(card.name, "stage 1"))
                if far < FAR:
                    out.append((card, 1.0 + far))
            elif len(m.cards) == 1 and card.root == now.name:
                far = reach(card.name, POKEMON) + reach("Rare Candy", ITEM)
                if far < FAR:
                    out.append((card, 1.5 + far))
    return out


def _attack(g: Game, me: int, m: Mon, card: Card, step: float, targets: list[Mon], need: int, pull: float, held: set[str], water: int,
            psychic: int, reds: int, pieces: list[int], boost: int, stores: Stores) -> float:
    """How far the best attack of ``m`` is from winning, with ``step`` moves to be made before it."""
    s, foe = g.seats[me], g.seats[1 - me]
    if C.why_still(g, me, m) is not None:
        return 4 * FAR
    have = "".join([g.cards[e].type for e in m.energy]) + "R" * reds
    dust = sum(pieces)
    crystal = 1 if m.tool and g.tool(m) == "Sparkling Crystal" and "tera" in card.tags else 0
    best = 4 * FAR
    for a in card.attacks:
        cost = g.cost(me, m, a)
        lacks = max(0, lack(have, cost) - crystal)
        paid = 0.0
        hurt = m
        if lacks:
            paid = float(lacks)
            supply = 0 if s.attached or not held else 1
            if water and "W" in cost:
                supply += water
            if psychic and card.type == "P":
                supply += min(psychic, (g.left(m) - 1) // 20)
            if lacks > supply:
                paid += FAR
        amount = (a.most or a.amount)(g, me, m) if (a.most or a.amount) is not None else a.damage
        if a.name == "Hail Blade":
            amount = 60 * (stores.in_play + water) if stores.water else amount
        elif psychic and a.name in ("Balloon Blast", "Roaring Scream"):
            n = min(psychic, (g.left(m) - 1) // 20)
            if n > 0:
                hurt = m.copied()
                hurt.damage += 20 * n
                amount = (a.most or a.amount)(g, me, hurt)
        aims = a.name in ("Cruel Arrow", "Roaring Scream", "Moonlight Shuriken")
        for t in targets:
            front = t is foe.active
            way = step + paid + (0.0 if front or aims else pull)
            if way >= best:
                continue
            face = g.face(t)
            if front or aims:
                done = g.dealt(me, m, t, amount)
            else:  # as if it stood in front
                done = _in_front(g, me, m, t, amount)
            if a.name == "Ghost Eye":
                done = 70
            if a.name in ("Do the Wave", "Rapid Draw") and g.stadium_name() == "Festival Grounds" and not g.again:
                done *= 2
            short = g.left(t) - done
            if short > 0 and hurt is not m:
                way += 0.3
            if short > 0:
                if short <= boost * 2:
                    way += 1.0
                elif short <= dust:
                    way += 1.5
                elif short <= dust + 2 * boost:
                    way += 2.5
                else:
                    way += FAR * 0.6 + short / 60.0
            prizes = face.prizes + (a.name == "Amp You Very Much")
            if prizes < need and len(targets) > 1:
                way += _more(g, targets, t, need - prizes, pieces, a.name)
            if way < best:
                best = way
    return best


def _more(g: Game, targets: list[Mon], front: Mon, need: int, pieces: list[int], attack: str) -> float:
    """How many moves the Prize cards cost that the one Knock Out in front does not bring."""
    if attack in ("Do the Wave", "Rapid Draw"):
        return 2.0 * need
    behind = {"Phantom Dive": 60, "Hex Hurl": 20, "Moonlight Shuriken": 90}.get(attack, 0)
    left = sorted(pieces)
    way = 0.0
    for m in sorted(targets, key=lambda m: (-g.face(m).prizes, g.left(m))):
        if m is front or need <= 0:
            continue
        hp = g.left(m)
        if hp <= behind:
            behind = 0 if attack == "Moonlight Shuriken" else behind - hp
            way += 0.5
        else:
            piece = next((p for p in left if p >= hp), 0)
            if not piece:
                continue
            left.remove(piece)
            way += 1.2
        need -= g.face(m).prizes
    return way + (FAR + need if need > 0 else 0.0)


def _in_front(g: Game, me: int, m: Mon, t: Mon, amount: int) -> int:
    foe = g.seats[1 - me]
    was = foe.active
    foe.active = t
    done = g.dealt(me, m, t, amount)
    foe.active = was
    return done


def _struck(g: Game, me: int, need: int) -> float:
    """Once the attack is made: how much is missing from what it leaves."""
    foe = g.seats[1 - me]
    got = 0
    least = 400
    for m in foe.mons():
        left = g.left(m)
        if left <= 0:
            got += g.face(m).prizes
        elif left < least:
            least = left
    return 0.5 * max(0, need - got) + least / 400.0
