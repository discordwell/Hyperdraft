"""Whether a side can sink the enemy Flagship this turn, and how: a search over everything it may do, for a line that wins
whatever the other side answers. What it cannot see stays unseen: a card it would draw is a blank, and a dark shape is
whichever of the cards that fit it is worst for the one who looks, decided when it guards, is hit or is found.

The search is a proof-number search: it goes on where the fewest positions are still missing to a proof, and gives up a
position from which even the ``most`` a turn could do would not be enough.
"""
from __future__ import annotations

from typing import Any, Callable, Optional

from src.ai.depths.think import END, different, _key
from src.engine.depths_core import (BOAT, CRUSH, FLAG_IDS, MINE, SURFACE, Boat, Card, Held, Move, Sea, do,
                                    moves)

NEVER = 1000000
NONE = -99
BLANK = Card("?", "blank", 99, 99)
SHOWS_IT = ("Periscope Sweep", "Sea Scout", "Star Shell", "Dawn Sortie")  # may find the Flagship


class Win:
    """The search for one turn. ``move`` is asked before each move of it: what was proved holds until the turn is over."""

    def __init__(self, sea: Sea):
        self.me, self.turn = sea.active, sea.turn
        self.left = 0  # positions it may still look into
        self.late: Callable[[], bool] = lambda: False
        self.shapes: dict[str, Card] = {}  # the blank that stands for each dark shape
        self.missing: dict[Any, tuple[int, int]] = {}  # by position: about how many to a proof that it wins, and that it does not

    def move(self, sea: Sea, nodes: int, late: Callable[[], bool] = lambda: False) -> Optional[Move]:
        """The next move of a line that surely wins, or None: there is none, or ``nodes`` positions did not show it."""
        root = self._as_seen(sea)
        key = _place(root)
        if self.missing.get(key, (1, 1))[0] > 0:
            self.left, self.late = nodes, late
            first = self._guess(root)
            self.missing[key] = first
            while self.missing[key][0] > 0 and self.missing[key][1] > 0 and self._goes_on():
                self._search(root, key, NEVER, NEVER)
            if self.missing[key][0] > 0:
                return None
        return self._proved(root)

    def _goes_on(self) -> bool:
        return self.left > 0 and not (self.left % 16 == 0 and self.late())

    # -------------------------------------------------------------- what is not known
    def _as_seen(self, sea: Sea) -> Sea:
        """The position with blanks for what the side cannot see. What the other side may hold lies in its library."""
        seen = sea.copy()
        mine, theirs = seen.sides[self.me], seen.sides[1 - self.me]
        mine.library = [Held(f"?{i}", BLANK) for i in range(len(mine.library))]
        shapes = [b for b in seen.boats.values() if b.side != self.me and not b.known]
        pool = [h.card for h in theirs.library] + [h.card for h in theirs.hand] + [b.card for b in shapes]
        self.shapes = {}
        for b in shapes:
            guards = any([_can_guard(c) for c in pool if _fits(c, b)])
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
            if card.name in met or not _fits(card, shape) or guards and not _can_guard(card):
                continue
            met.add(card.name)
            left = pool[:i] + pool[i + 1:]
            if not all([any([_fits(c, b) for c in left]) for b in others]):
                continue
            world = sea.copy()
            boat = world.boats[id_]
            boat.card = card
            boat.extra = (sea.turn - boat.since + 1) // 2 if "secret" in card.keys and card.kind == BOAT else 0
            _hold(world, 1 - self.me, left)
            found.append(world)
        return found

    def _covered(self, sea: Sea) -> Sea:
        """A shape that was guessed at and is still not known is a blank again."""
        for id_, blank in self.shapes.items():
            boat = sea.boats.get(id_)
            if boat is not None and not boat.known and boat.card is not blank:
                _hold(sea, 1 - self.me, [h.card for h in sea.sides[1 - self.me].library] + [boat.card])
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
        if self.shapes:
            met = self._met(sea, worlds[0])
            if met:
                guessed = [sea]
                for id_ in met:
                    guessed = [w for s in guessed for w in self._guesses(s, id_)]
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
                worlds += [_after(w, answer) for w in (self._guesses(world, answer.source, True) if unsure else [world])]
        return ends

    # -------------------------------------------------------------- the search
    def _guess(self, sea: Sea) -> tuple[int, int]:
        """How much is missing to a proof, before the position was looked into."""
        if sea.winner is None and any(["end" in h.card.on for h in sea.sides[self.me].standing]):
            sea = _after(sea, END) if _after(sea, END).winner == self.me else sea
        if sea.winner is not None:
            return (0, NEVER) if sea.winner == self.me else (NEVER, 0)
        need = sea.boats[FLAG_IDS[1 - self.me]].left
        if most(sea) < need:
            return NEVER, 0
        return 1 + max(0, need - _at_once(sea)), 1

    def _tries(self, sea: Sea) -> list[list[tuple[Any, Sea]]]:
        """For each move the positions after it that are not yet proved. A move that wins stands alone, one that may lose is left out."""
        tries = []
        for move in different(sea, moves(sea)):
            if move.kind == "end":
                continue
            open_: dict[Any, Sea] = {}
            for after in self._outcomes(sea, move):
                key = _place(after)
                if key not in self.missing:
                    self.missing[key] = self._guess(after)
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

    def _search(self, sea: Sea, place: Any, wins: int, losses: int) -> None:
        """Look into a position until its numbers reach these, by going again and again to where the least is missing."""
        self.left -= 1
        tries = self._tries(sea)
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
            self.missing[place] = now
            if now[0] >= wins or now[1] >= losses or now[0] == 0 or now[1] == 0 or not self._goes_on():
                return
            left = [(self.missing[key][1], key, after) for key, after in tries[best] if self.missing[key][0] > 0]
            weakest = min(range(len(left)), key=lambda i: left[i][0])
            others = min([l for i, (l, _, _) in enumerate(left) if i != weakest] + [NEVER])
            self._search(left[weakest][2], left[weakest][1], min(wins, next_win + 1 + next_win // 4) - len(left) + 1,
                         min(losses - alive + 1, others + 1))

    def _proved(self, sea: Sea) -> Optional[Move]:
        """The move of the proof."""
        for move in [END] + different(sea, moves(sea)):
            if move is END:
                if _after(sea, END).winner == self.me:
                    return move
            elif move.kind != "end" and all([self.missing.get(_place(after), (1, 1))[0] == 0 or after.winner == self.me
                                             for after in self._outcomes(sea, move)]):
                return move
        return None


def _place(sea: Sea) -> tuple:
    return (_key(sea), sea.cold, sea.winner)


def _after(sea: Sea, move: Move) -> Sea:
    after = sea.copy()
    do(after, move)
    return after


def _hold(sea: Sea, side: int, cards: list[Card]) -> None:
    sea.sides[side].library, sea.sides[side].hand = [Held(f"?{i}", card) for i, card in enumerate(cards)], []


def _fits(card: Card, shape: Boat) -> bool:
    """Whether the shape may be this card."""
    return (card.kind in (BOAT, MINE) and (card.torpedoes, card.sonar) == (shape.card.torpedoes, shape.card.sonar)
            and card.top <= shape.depth <= card.floor and not card.shows and card.hull > shape.damage)


def _can_guard(card: Card) -> bool:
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
    sight = seen or side.sonar >= sea.price(flag) or any([name in hand for name in SHOWS_IT])

    order, blow, dark = hand.count("Dive Order"), hand.count("Emergency Blow"), "Whisper Below" in hand
    leaders, doctrine = ours.count("Pack Leader"), force.count("Wolfpack Doctrine")
    late = side.shots * hand.count("Wolfpack Doctrine")  # it counts the shots before it too
    wing = ours.count("Fleet Carrier") + (sea.light + hand.count("Dawn Sortie")) * ours.count("Fleet Admiral")
    total = force.count("Black Sea Doctrine") * (len(boats) + len([c for c in cards if c.kind == BOAT]))

    shots: list[tuple[int, bool]] = []  # what each torpedo does to the Flagship (less than 0: it cannot reach it), and whether it is a Pack's
    empty = [(NONE, False)]  # the same of the boats that would have to be loaded first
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
        dives = min(order + int(moving), card.floor - min(depths))
        total += dives * (force.count("Crush-Depth Doctrine") + (3 + 3 * force.count("Twin Screws") if card.name == "Black Demon" else 0))
        if not _may_fire(boat):
            continue
        for _ in range(order):
            depths |= {min(card.floor, d + 1) for d in depths}
        more = leaders + (wing if "drone" in card.keys else 0)
        hit = _strongest(sea, boat, depths, flag.depth, dark) + more if sight else 2 if card.name == "Triton" else NONE
        if "ram" in card.keys:  # what is left over after a kill hits the Flagship wherever it is
            hit = max(hit, sea.power(boat) + more)
        times = hand.count("Wolf Admiral") + int(boat.loaded) + int(card.name == "Shadow Vector" and moving)
        if card.name == "The Ace":
            kills += times * (len(sea.boats) - len(boats))
        (shots if times else empty).extend([(hit, "pack" in card.keys)] * max(1, times))
    sea.lit = lit
    if sight:
        shots += [(c.power + leaders + side.shots * (1 + doctrine), "pack" in c.keys) for c in cards if "quick" in c.keys]
        shots += [(1 + wing, False)] * (3 * hand.count("Drone Swarm") + 2 * hand.count("Fleet Carrier"))
        total += 4 * hand.count("Heavy Torpedo") + 4 * hand.count("Ditching Run")
    again = max(shots + empty)[0], any([pack for _, pack in shots + empty])
    shots += [again] * (hand.count("Quick Reload") + blow)
    fired = len(shots) + kills
    for hit, pack in sorted(shots, key=lambda s: (not s[1], -s[0])):
        fired -= 1
        if hit >= 0:
            total += hit + late + fired * (doctrine + int(pack))
    if not seen:
        total += 2 * ours.count("Hunter-Killer")
    if flag.depth > SURFACE:
        total += 3 * hand.count("Charge Pattern")
    if "Implosion" in hand:
        total += max([b.left for b in boats if not b.is_flag and b.card.floor == CRUSH] + [c.hull for c in cards if c.floor == CRUSH] + [0])
    return total
