"""Whether a side can sink the enemy Flagship this turn, and how: a search over everything it may do, for a line that wins
whatever the other side answers. What it cannot see stays unseen: a card it would draw is a blank, and a dark shape is
whichever of the cards that fit it is worst for the one who looks, decided when it guards, is hit or is found.

The search is a proof-number search: it goes on where the fewest positions are still missing to a proof, and gives up a
position from which even the ``most`` a turn could do would not be enough.
"""
from __future__ import annotations

from typing import Any, Callable, Optional

from src.engine.depths_core import BOAT, CRUSH, FLAG_IDS, MINE, SURFACE, Boat, Card, Held, Move, Sea, do, moves

END = Move("end")
NEVER = 1000000
NONE = -99
BLANK = Card("?", "blank", 99, 99)
EACH = 500  # so many positions are laid out at most for each one that is looked into: in a match it is 4 to 70, once 196
OFTEN = 256  # after so many of them it looks at the clock
SHOWS_IT = ("Periscope Sweep", "Sea Scout", "Star Shell", "Dawn Sortie")  # may find the Flagship


class Spent(Exception):
    """The positions or the time ran out in the middle of a move: what was not proved by then is not proved."""


class Win:
    """The search for one turn, from ``sea`` on. What it has proved holds until the turn is over. ``open_``: nothing is hidden.
    ``short``: it looks for a line without needless moves, and finds fewer."""

    def __init__(self, sea: Sea, open_: bool = False, short: bool = False):
        self.me, self.turn, self.open, self.short = sea.active, sea.turn, open_, short
        self.deck = {held.id for held in sea.sides[self.me].library}  # what it draws from here on is a blank
        self.left = 0  # positions it may still look into
        self.room = 0  # positions it may still lay out: one move may lead to hundreds, where many dark shapes lie together
        self.late: Callable[[], bool] = lambda: False
        self.shapes: dict[str, Card] = {}  # the blank that stands for each dark shape
        self.missing: dict[int, tuple[int, int]] = {}  # by position: about how many to a proof that it wins, and that it does not

    def found(self, sea: Sea, nodes: int, late: Callable[[], bool]) -> bool:
        """Whether a line that surely wins was found in ``nodes`` positions."""
        self.left, self.room, self.late = nodes, nodes * EACH, late
        root = self._as_seen(sea)
        at = place(root)
        self.missing[at] = self._guess(root, 0)
        try:
            while self.missing[at][0] > 0 and self.missing[at][1] > 0 and self._goes_on():
                self._search(root, at, 0, NEVER, NEVER)
        except Spent:
            self.left = 0
        return self.missing[at][0] == 0

    def move(self, sea: Sea) -> Optional[Move]:
        """The next move of the line that was found, whatever the other side has answered; None where none was."""
        self.room, self.late = NEVER, lambda: False
        root = self._as_seen(sea)
        return self._proved(root) if self.missing.get(place(root), (1, 1))[0] == 0 else None

    def _goes_on(self) -> bool:
        return self.left > 0 and not (self.left % 16 == 0 and self.late())

    def _laid(self, n: int) -> None:
        """Counts positions laid out, so that no move and no answer can lead to more than there is room and time for."""
        before, self.room = self.room, self.room - n
        if self.room < 0 or self.room // OFTEN != before // OFTEN and self.late():
            raise Spent

    # -------------------------------------------------------------- what is not known
    def _as_seen(self, sea: Sea) -> Sea:
        """The position with blanks for what the side cannot see. What the other side may hold lies in its library."""
        seen = sea.copy()
        if self.open:
            return seen
        mine, theirs = seen.sides[self.me], seen.sides[1 - self.me]
        mine.library = [Held(f"?{i}", BLANK) for i in range(len(mine.library))]
        mine.hand = [Held(held.id, BLANK) if held.id in self.deck else held for held in mine.hand]
        shapes = shapes_of(seen, 1 - self.me)
        pool = [h.card for h in theirs.library] + [h.card for h in theirs.hand] + [b.card for b in shapes]
        self.shapes = {}
        for b in shapes:
            guards = any([can_guard(c) for c in pool if may_be(c, b)])
            self.shapes[b.id] = Card(f"?{b.card.torpedoes}/{b.card.sonar}", BOAT if guards else MINE, b.card.torpedoes, b.card.sonar,
                                     hull=99, top=b.depth, floor=b.depth)
        for b in shapes:
            b.card, b.extra = self.shapes[b.id], 0
        _hold(seen, 1 - self.me, pool)
        return seen

    def _guesses(self, sea: Sea, id_: str, guards: bool = False) -> list[Sea]:
        """The position with each card that the shape may be, or that may be and can guard."""
        shape, pool = sea.boats[id_], [h.card for h in sea.sides[1 - self.me].library]
        others = [b for b in sea.boats.values() if b.id != id_ and b.card is self.shapes.get(b.id)]
        found, met = [], set()
        for i, card in enumerate(pool):
            if card.name in met or not may_be(card, shape) or guards and not can_guard(card):
                continue
            met.add(card.name)
            left = pool[:i] + pool[i + 1:]
            if not all([any([may_be(c, b) for c in left]) for b in others]):
                continue
            world = sea.copy()
            is_now(world.boats[id_], card, sea.turn)
            _hold(world, 1 - self.me, left)
            found.append(world)
        self._laid(len(found))
        return found

    def _covered(self, sea: Sea) -> Sea:
        """A shape that was guessed at and is still not known is a blank again, and what the other side drew may be any card."""
        theirs = sea.sides[1 - self.me]
        if theirs.hand:
            _hold(sea, 1 - self.me, [h.card for h in theirs.library + theirs.hand])
        for id_, blank in self.shapes.items():
            boat = sea.boats.get(id_)
            if boat is not None and not boat.known and boat.card is not blank:
                _hold(sea, 1 - self.me, [h.card for h in theirs.library] + [boat.card])
                boat.card, boat.extra = blank, 0
        return sea

    def _met(self, before: Sea, after: Sea) -> list[str]:
        """The shapes that a move finds or hits, and those at a depth it comes to that may be listening there."""
        listens = any(["visitor" in h.card.on for h in before.sides[1 - self.me].library])
        came = {b.depth for b in after.boats.values() if b.side == self.me and (b.id not in before.boats or before.boats[b.id].depth != b.depth)}
        met = []
        for id_, blank in self.shapes.items():
            was, now = before.boats.get(id_), after.boats.get(id_)
            if was is not None and was.card is blank and (now is None or now.known or now.damage != was.damage
                                                          or listens and was.depth in came):
                met.append(id_)
        return met

    def _outcomes(self, sea: Sea, move: Move) -> list[Sea]:
        """Every position that the move may lead to, for what the shapes may be and what the other side may answer."""
        worlds = [_after(sea, move)]
        self._laid(1)
        if self.shapes:
            met = self._met(sea, worlds[0])
            if met:
                guessed = [sea]
                for id_ in met:
                    guessed = [w for s in guessed for w in self._guesses(s, id_)]
                    if len(met) > 1:  # two shapes that look alike are this card and that one, or that one and this: it is the same
                        guessed = list({(place(w), tuple([_likeness(w, t) for t in move.targets])): w for w in guessed}.values())
                self._laid(len(guessed))
                worlds = [_after(w, move) for w in guessed]
        ends = []
        while worlds:
            world = worlds.pop()
            if world.shot is None or world.winner is not None:
                ends.append(self._covered(world))
                continue
            for answer in moves(world):
                boat = world.boats.get(answer.source)
                unsure = boat is not None and boat.card is self.shapes.get(boat.id)
                answered = [_after(w, answer) for w in (self._guesses(world, answer.source, True) if unsure else [world])]
                self._laid(len(answered))
                worlds += answered
        return ends

    # -------------------------------------------------------------- the search
    def _guess(self, sea: Sea, made: int) -> tuple[int, int]:
        """How much is missing to a proof, before the position was looked into, after so many moves were ``made``."""
        if sea.winner is not None:
            return (0, NEVER) if sea.winner == self.me else (NEVER, 0)
        if any(["end" in h.card.on for h in sea.sides[self.me].standing]) and _after(sea, END).winner == self.me:
            return 0, NEVER
        need = sea.boats[FLAG_IDS[1 - self.me]].left
        if most(sea) < need:
            return NEVER, 0
        missing = max(0, need - _at_once(sea))
        return 1 + (made + 3 * missing if self.short else missing), 1

    def _tries(self, sea: Sea, made: int) -> list[list[tuple[int, Sea]]]:
        """For each move the positions after it that are not yet proved. A move that wins stands alone, one that may lose is left out."""
        tries = []
        for move in different(sea, moves(sea)):
            if move.kind == "end":
                continue
            open_: dict[int, Sea] = {}
            for after in self._outcomes(sea, move):
                key = place(after)
                if key not in self.missing:
                    self.missing[key] = self._guess(after, made + 1)
                win, loss = self.missing[key]
                if loss == 0:
                    break
                if win > 0:
                    open_[key] = after
            else:
                if not open_:
                    return [[]]
                tries.append(list(open_.items()))
        return tries

    def _search(self, sea: Sea, at: int, made: int, wins: int, losses: int) -> None:
        """Look into a position until its numbers reach these, by going again and again to where the least is missing."""
        self.left -= 1
        tries = self._tries(sea, made)
        while True:
            best, win, next_win, loss, alive = -1, NEVER, NEVER, 0, 0
            for i, after in enumerate(tries):
                need, against = len(after) - 1 if after else 0, NEVER
                hardest = 0
                for key, _ in after:
                    w, l = self.missing[key]
                    if w == 0:
                        need -= 1
                    else:
                        hardest, against = max(hardest, w), min(against, l)
                need = 0 if hardest == 0 else NEVER if against == 0 else min(NEVER, need + hardest)
                if need < win:
                    best, win, next_win = i, need, win
                elif need < next_win:
                    next_win = need
                if against > 0:
                    alive, loss = alive + 1, max(loss, against)
            now = (0, NEVER) if win == 0 else (NEVER, 0) if win >= NEVER else (win, min(NEVER - 1, loss + alive - 1))
            self.missing[at] = now
            if now[0] >= wins or now[1] >= losses or now[0] == 0 or now[1] == 0 or not self._goes_on():
                return
            left = [(self.missing[key][1], key, after) for key, after in tries[best] if self.missing[key][0] > 0]
            weakest = min(range(len(left)), key=lambda i: left[i][0])
            others = min([l for i, (l, _, _) in enumerate(left) if i != weakest] + [NEVER])
            self._search(left[weakest][2], left[weakest][1], made + 1, min(wins, next_win + 1 + next_win // 4) - len(left) + 1,
                         min(losses - alive + 1, others + 1))

    def _proved(self, sea: Sea) -> Optional[Move]:
        """The move of the proof; of several a shot at the Flagship, and the turn's end only where no one move wins now."""
        at_it = (FLAG_IDS[1 - self.me],)
        listed = [move for move in different(sea, moves(sea)) if move.kind != "end"]
        listed.sort(key=lambda m: m.kind != "fire" or m.targets != at_it)
        if _after(sea, END).winner == self.me:
            return next((move for move in listed if all([after.winner == self.me for after in self._outcomes(sea, move)])), END)
        for move in listed:
            if all([after.winner == self.me or self.missing.get(place(after), (1, 1))[0] == 0 for after in self._outcomes(sea, move)]):
                return move
        return None


def doomed(sea: Sea, nodes: int, late: Callable[[], bool] = lambda: False) -> bool:
    """Whether the side to move, if it ends its turn here, surely loses in the next one to what it can see: to the boats it
    knows and the orders in force, without a card or a shape it does not know."""
    me = sea.active
    world = sea.copy()
    for side in world.sides:
        side.library = [Held(f"?{i}", BLANK) for i in range(len(side.library))]
    theirs = world.sides[1 - me]
    theirs.hand = [Held(f"?h{i}", BLANK) for i in range(len(theirs.hand))]
    for b in world.boats.values():
        if b.side != me and not b.known:
            b.card, b.extra = Card("?", BOAT, power=-99, hull=99, top=b.depth, floor=b.depth), 0
    do(world, END)
    if world.winner is not None:
        return world.winner != me
    return Win(world, True).found(world, nodes, late)


def may_be(card: Card, shape: Boat) -> bool:
    """Whether the dark ``shape`` may be this card, by all that the other side has seen of it: what was paid, where it lies, whether it
    has moved this turn, what hit it, and that it fired without being seen."""
    if card.kind != BOAT and (card.kind != MINE or shape.moved):
        return False
    return ((card.torpedoes, card.sonar) == (shape.card.torpedoes, shape.card.sonar) and card.top <= shape.depth <= card.floor
            and not card.shows and card.hull > shape.damage and (shape.loaded or "silent" in card.keys))


def could_be(sea: Sea, shape: Boat) -> list[Card]:
    """Every card that the dark ``shape`` may be: those of its side that the other one has not seen, and that fit."""
    side = sea.sides[shape.side]
    pool = [h.card for h in side.library + side.hand] + [b.card for b in shapes_of(sea, shape.side)]
    return list({card.name: card for card in pool if may_be(card, shape)}.values())


def shapes_of(sea: Sea, side: int) -> list[Boat]:
    """The boats of ``side`` that the other one does not know."""
    return sorted((b for b in sea.boats.values() if b.side == side and not b.known), key=lambda b: (-b.depth, b.contact))


def is_now(shape: Boat, card: Card, turn: int) -> None:
    """In a deal the ``shape`` is this card. It has been dark since its launch, so it has grown at the end of each turn of its side since."""
    shape.card = card
    shape.extra = (turn - shape.since + 1) // 2 if card.kind == BOAT and "secret" in card.keys else 0


def _likeness(sea: Sea, id_: Any) -> Any:
    boat = sea.boats.get(id_)
    if boat is None:
        return id_
    return (boat.side, boat.card.name, boat.depth, boat.damage, boat.found, boat.loaded, boat.moved, boat.fresh,
            boat.extra, boat.called)


def different(sea: Sea, listed: list[Move]) -> list[Move]:
    """One move of each kind: two Drones side by side are one choice, and so are two copies of a card."""
    held = {h.id: h.card.name for h in sea.sides[sea.active].hand}
    met, kept = set(), []
    for move in listed:
        like = (move.kind, held.get(move.source) or _likeness(sea, move.source),
                tuple(_likeness(sea, t) for t in move.targets), move.depth, move.dark)
        if like not in met:
            met.add(like)
            kept.append(move)
    return kept


def place(sea: Sea) -> int:
    """What tells one position of a turn from another. A search holds tens of thousands, so it is a number and not all of it."""
    me = sea.sides[sea.active]
    return hash((tuple(sorted(_likeness(sea, i) for i in sea.boats)), tuple((s.torpedoes, s.sonar, len(s.hand), len(s.standing), s.shots) for s in sea.sides),
            tuple(sorted(h.card.name for h in me.hand)), sea.light, sea.lit, sea.cold, me.unanswerable, sea.active, sea.winner))


def _after(sea: Sea, move: Move) -> Sea:
    after = sea.copy()
    do(after, move)
    return after


def _hold(sea: Sea, side: int, cards: list[Card]) -> None:
    sea.sides[side].library, sea.sides[side].hand = [Held(f"?{i}", card) for i, card in enumerate(cards)], []


def can_guard(card: Card) -> bool:
    """Whether a boat of this card may take a torpedo meant for another, as long as it is loaded."""
    return card.kind == BOAT and "aircraft" not in card.keys


# ------------------------------------------------------------------ how far a turn can go
def _at_once(sea: Sea) -> int:
    """About what its loaded boats take off the enemy Flagship from where they lie."""
    flag, total, fired = sea.boats[FLAG_IDS[1 - sea.active]], 0, 0
    hits = sorted([("pack" in b.card.keys, sea.reach(b, flag.depth)) for b in sea.boats.values()
                   if b.side == sea.active and b.card.kind == BOAT and _may_fire(b) and b.loaded])
    for pack, hit in hits:
        if hit > 0:
            total, fired = total + hit + (fired if pack else 0), fired + 1
    return total - (0 if sea.seen(flag) else 2)


def _may_fire(boat: Boat) -> bool:
    return not boat.fresh or "quick" in boat.card.keys


def _strongest(sea: Sea, boat: Boat, depths: set[int], to: int, dark: bool) -> int:
    """The most its torpedo does at depth ``to``, fired from one of these depths. It is dark wherever it dives to, or anywhere."""
    at, found, best = boat.depth, boat.found, 0
    for depth in depths:
        boat.depth, boat.found = depth, found and depth <= at and not dark
        best = max(best, sea.power(boat) - (0 if "homing" in boat.card.keys else abs(depth - to)))
    boat.depth, boat.found = at, found
    return best


def most(sea: Sea) -> int:
    """No turn of the side to move takes more than this off the enemy Flagship: every boat has the best of all depths and
    nobody in its way, and every card it could pay for is played as if it were the only one. A card that can hurt the
    Flagship, load a boat or make it stronger has to be counted here."""
    me, side = sea.active, sea.sides[sea.active]
    flag = sea.boats[FLAG_IDS[1 - me]]
    boats = [b for b in sea.boats.values() if b.side == me and b.card.kind == BOAT and b.card.name[0] != "?"]
    water = [b.card.name for b in boats]
    purse = (side.torpedoes + 4 * water.count("Pressure Probe") + 3 * water.count("Old Campaigner")
             + len([b for b in boats if "drone" in b.card.keys]) + 2 * len([h for h in side.hand if h.card.name == "Resupply Run"]))
    cards = [h.card for h in side.hand if h.card.torpedoes <= purse and h.card.sonar <= side.sonar]
    hand = [c.name for c in cards]
    ours, force = water + hand, [h.card.name for h in side.standing] + hand
    seen = sea.seen(flag)
    jammers = len([b for b in sea.boats.values() if b.side != me and "jammer" in b.card.keys])  # they may be sunk first
    sight = seen or side.sonar >= sea.price(flag) - jammers or any([name in hand for name in SHOWS_IT])

    order, blow, dark = hand.count("Dive Order"), hand.count("Emergency Blow"), "Whisper Below" in hand
    loads = hand.count("Quick Reload") + blow
    admirals = len([b for b in boats if b.card.name == "Wolf Admiral" and _may_fire(b) and not b.called])  # each loads all the others once
    leaders, doctrine = ours.count("Pack Leader"), sea.standing(me, "all pack") - side.pending
    wing = ours.count("Fleet Carrier") + (sea.light + hand.count("Dawn Sortie")) * ours.count("Fleet Admiral")
    crush, demon = force.count("Crush-Depth Doctrine"), 3 + 3 * force.count("Twin Screws")  # what a dive does
    launched = len([c for c in cards if c.kind == BOAT])
    total = force.count("Black Sea Doctrine") * (len(boats) + launched) + order * (crush * launched + demon * hand.count("Black Demon"))

    shots: list[tuple[int, bool]] = []  # what each torpedo does to the Flagship (less than 0: it cannot reach it), and whether it is a Pack's
    empty = [(NONE, False)]  # the same of the boats that would have to be loaded first
    flagship: list[tuple[int, bool]] = []  # the same of the Flagship, which no order loads
    kills = 0  # shots of The Ace at others
    lit = sea.lit
    if "Nightfall" in hand or "Cold Layer" in hand:
        sea.lit = ((False,) * 5,) * 2
    for boat in boats:
        card, moving, depths = boat.card, not boat.fresh and not boat.moved, {boat.depth}
        if moving:
            depths |= {max(card.top, boat.depth - 1), min(card.floor, boat.depth + 1)}
        if blow:
            depths.add(SURFACE)
        total += min(order + int(moving), card.floor - min(depths)) * (crush + (demon if card.name == "Black Demon" else 0))
        if not _may_fire(boat):
            continue
        for _ in range(order):
            depths |= {min(card.floor, d + 1) for d in depths}
        more = leaders + (wing if "drone" in card.keys else 0) + (jammers if "aircraft" in card.keys else 0)
        hit = _strongest(sea, boat, depths, flag.depth, dark) + more if sight else 2 if card.name == "Triton" else NONE
        if "ram" in card.keys:  # what is left over after a kill hits the Flagship wherever it is
            hit = max(hit, sea.power(boat) + more)
        times = admirals - int(card.name == "Wolf Admiral" and not boat.called) + int(boat.loaded) + int(card.name == "Shadow Vector" and moving)
        if card.name == "The Ace":
            kills += (times + loads) * (len(sea.boats) - len(boats))
        if boat.is_flag:
            flagship = [(hit, "pack" in card.keys)] * times
        else:
            (shots if times else empty).extend([(hit, "pack" in card.keys)] * max(1, times))
    sea.lit = lit
    if sight:
        for c in cards:
            if "quick" in c.keys:
                shots += [(c.power + leaders + side.shots * (1 + doctrine), "pack" in c.keys)] * (1 + admirals)
        shots += [(1 + wing, False)] * (3 * hand.count("Drone Swarm") + 2 * hand.count("Fleet Carrier"))
        total += 4 * hand.count("Heavy Torpedo") + 4 * hand.count("Ditching Run")
    again = max(shots + empty)[0], any([pack for _, pack in shots + empty])
    shots += [again] * loads + flagship
    fired = len(shots) + kills
    for hit, pack in sorted(shots, key=lambda s: (not s[1], -s[0])):
        fired -= 1
        if hit >= 0:
            total += hit + fired * (doctrine + int(pack))
    if not seen:
        total += 2 * ours.count("Hunter-Killer")
    if flag.depth > SURFACE:
        total += 4 * hand.count("Charge Pattern")
    if "Implosion" in hand:
        total += max([b.left for b in boats if not b.is_flag and b.card.floor == CRUSH] + [c.hull for c in cards if c.floor == CRUSH] + [0])
    return total
