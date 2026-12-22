"""How a Depths bot judges a position and finds its turn.

It works on copies of the ``Sea`` in which everything it cannot see has been dealt again (``redeal``), so it knows no
more than a person in its seat. A turn is found in two passes: a beam over its own moves, where each shot is answered
as well as the other side can; then, for the best few ends of the turn, the other side's best shots back.
"""
from __future__ import annotations

import math
import random
from typing import Callable, NamedTuple, Optional

from src.engine.depths_core import BOAT, CRUSH, FLAG_IDS, MINE, Boat, Held, Move, Sea, do, moves, to_move

WIN = 1000.0
FUSS = 0.08  # what each move of a line must be good for: no boat goes up and down for nothing


class Effort(NamedTuple):
    """How hard a bot looks."""

    beam: int       # lines kept at each step of its turn
    ends: int       # ends of the turn that are played on into the other side's
    worlds: int     # deals of what it cannot see
    steps: int      # moves in a turn
    ahead: int = 1  # turns of shots it plays on after its own


# ------------------------------------------------------------------ judging
class Taste(NamedTuple):
    """What things are worth, in hull of a Flagship."""

    flag_low: float = 0.06      # more for each hull below 12, squared
    flag_dark: float = 1.5
    flag_loaded: float = 0.4
    flag_stuck: float = 1.2     # seen, and at the lowest depth it reaches: it cannot dive out of sight
    boat: float = 0.5
    power: float = 1.15
    hull: float = 0.55
    reach: float = 0.25         # the damage it could do to the enemy Flagship after one move
    dark: float = 0.6
    loaded: float = 0.25
    near: float = 0.25          # loaded and by its own Flagship, so it can guard it
    card: float = 1.4
    torpedo: float = 0.6
    sonar: float = 0.4


TASTE = Taste()


def boat_value(sea: Sea, boat: Boat) -> float:
    t, card, seen = TASTE, boat.card, sea.seen(boat)
    if card.kind == MINE:
        return 4.0 if any(b.side != boat.side and b.depth == boat.depth for b in sea.boats.values()) else 1.8
    if boat.id in FLAG_IDS:
        left = max(0, boat.left)
        hidden = t.flag_dark if not seen else -t.flag_stuck if boat.depth == card.floor else 0
        return left - t.flag_low * max(0, 12 - left) ** 2 + hidden + (t.flag_loaded if boat.loaded else 0)
    power = sea.power(boat)
    theirs, ours = sea.boats[FLAG_IDS[1 - boat.side]], sea.boats[FLAG_IDS[boat.side]]
    value = t.boat + t.power * power + t.hull * min(boat.left, 8) + card.worth
    value += t.reach * (power if "homing" in card.keys else max(0, power - max(0, abs(boat.depth - theirs.depth) - 1)))
    if "silent" in card.keys:
        value += 0.6
    if not seen:
        value += t.dark
    if boat.loaded:
        value += t.loaded + (t.near if abs(boat.depth - ours.depth) <= 1 else 0)
    return value


def value(sea: Sea, me: int) -> float:
    """The position as it stands, for side ``me``."""
    if sea.winner is not None:
        return WIN if sea.winner == me else -WIN
    t, totals = TASTE, [0.0, 0.0]
    for i, side in enumerate(sea.sides):
        totals[i] = (t.card * len(side.hand) + t.torpedo * (min(side.torpedoes, 7) + 0.3 * max(0, side.torpedoes - 7))
                     + t.sonar * (min(side.sonar, 6) + 0.25 * max(0, side.sonar - 6)))
        for held in side.standing:
            totals[i] += 1.1 * (held.card.torpedoes + held.card.sonar) + held.card.worth
        if side.unanswerable and sea.active == i:  # good only for the shots still to come this turn
            totals[i] += 0.5 * sum(sea.power(b) for b in sea.boats.values() if b.side == i and b.loaded and not b.fresh)
    for boat in sea.boats.values():
        totals[boat.side] += boat_value(sea, boat)
    return totals[me] - totals[1 - me]


# ------------------------------------------------------------------ looking
def _likeness(sea: Sea, id_: str) -> object:
    boat = sea.boats.get(id_)
    if boat is None:
        return id_
    return (boat.side, boat.card.name, boat.depth, boat.damage, boat.found, boat.loaded, boat.moved, boat.fresh,
            boat.extra)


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


def _key(sea: Sea) -> tuple:
    me = sea.sides[sea.active]
    return (tuple(sorted(_likeness(sea, i) for i in sea.boats)), tuple((s.torpedoes, s.sonar, len(s.hand), len(s.standing), s.shots) for s in sea.sides),
            tuple(sorted(h.card.name for h in me.hand)), sea.light, sea.lit, me.unanswerable, sea.active)


def answered(sea: Sea) -> Sea:
    """The position once the other side has answered the shot under way as well as it can see to."""
    while sea.shot is not None and sea.winner is None:
        who, best = 1 - sea.active, None
        for move in different(sea, moves(sea)):
            after = sea.copy()
            do(after, move)
            if after.shot is not None:  # it looked, and may guard now
                after = answered(after)
            worth = value(after, who)
            if best is None or worth > best[0]:
                best = (worth, after)
        sea = best[1]
    return sea


def shots_back(sea: Sea, limit: int = 6) -> Sea:
    """The side to move fires, one shot after another, while a shot (with the look it needs) improves its position."""
    foe = sea.active
    now = value(sea, foe)
    for _ in range(limit):
        if sea.winner is not None or sea.active != foe:
            break
        best = None
        for move in different(sea, moves(sea)):
            if move.kind == "fire":
                after = sea.copy()
                do(after, move)
                tried = [answered(after)]
            elif move.kind == "look":
                looked = sea.copy()
                do(looked, move)
                target = looked.boats.get(move.targets[0])
                if target is None:
                    continue
                tried = []
                for shot in different(looked, [m for m in moves(looked) if m.kind == "fire" and m.targets == (target.id,)]):
                    after = looked.copy()
                    do(after, shot)
                    tried.append(answered(after))
            else:
                continue
            for after in tried:
                worth = value(after, foe)
                if worth > now + 0.3 and (best is None or worth > best[0]):
                    best = (worth, after)
        if best is None:
            break
        now, sea = best
    return sea


def redeal(sea: Sea, seat: int, rng: random.Random) -> None:
    """Deal everything ``seat`` cannot see again, in place: the enemy's hand, library and unknown boats (each gets a
    card that could have been launched there at the price that was paid), and the order of its own library."""
    theirs = sea.sides[1 - seat]
    shapes = sorted((b for b in sea.boats.values() if b.side != seat and not b.known), key=lambda b: (-b.depth, b.contact))
    hidden = [h.card for h in theirs.library] + [h.card for h in theirs.hand] + [b.card for b in shapes]
    hidden.sort(key=lambda c: c.name)
    for _ in range(20):
        pool = hidden[:]
        rng.shuffle(pool)
        dealt = []
        for shape in shapes:
            paid = shape.card.torpedoes, shape.card.sonar
            card = next((c for c in pool if c.kind in (BOAT, MINE) and (c.torpedoes, c.sonar) == paid
                         and c.floor >= shape.depth >= c.top and not c.shows), None)
            if card is None:
                break
            pool.remove(card)
            dealt.append(card)
        else:
            for shape, card in zip(shapes, dealt):
                shape.card = card
                # A shape has been dark since its launch, so it has grown at the end of each turn of its side since.
                shape.extra = (sea.turn - shape.since + 1) // 2 if card.kind == BOAT and "secret" in card.keys else 0
            break
    else:  # nothing else fits these shapes together
        pool = [h.card for h in theirs.library] + [h.card for h in theirs.hand]
        rng.shuffle(pool)
    theirs.library = [Held(h.id, card) for h, card in zip(theirs.library, pool)]
    theirs.hand = [Held(h.id, card) for h, card in zip(theirs.hand, pool[len(theirs.library):])]
    mine = sea.sides[seat]
    cards = [h.card for h in mine.library]
    rng.shuffle(cards)
    mine.library = [Held(h.id, card) for h, card in zip(mine.library, cards)]
    sea._gather_auras()


class Thinker:
    """The search of one seat. ``late`` is true once its time is up."""

    def __init__(self, seat: int, effort: Effort, rng: random.Random):
        self.seat, self.effort, self.rng = seat, effort, rng

    def world(self, sea: Sea) -> Sea:
        world = sea.copy()
        self.deal(world)
        return world

    def deal(self, sea: Sea) -> None:
        redeal(sea, self.seat, self.rng)

    def turn(self, sea: Sea, late: Callable[[], bool] = lambda: False) -> list[Move]:
        """The moves of the turn from here, the last of them ``end`` unless it wins."""
        return self.lines(sea, 1, late)[0]

    def lines(self, sea: Sea, n: int, late: Callable[[], bool] = lambda: False) -> list[list[Move]]:
        """The best ``n`` ways to go on, best first: a turn of its own, or one answer to a shot."""
        if sea.shot is not None:
            return [[move] for move in self.answers(sea)[:n]]
        root = self.world(sea)
        ends = sorted(self._beam(root, late), key=lambda e: -e[0])[:self.effort.ends]
        if ends[0][2].winner == self.seat:
            return [ends[0][1]]
        others = [self.world(sea) for _ in range(self.effort.worlds - 1)]
        judged = []
        for _, line, after in ends:
            if judged and late():
                break
            worths = [self._played_on(after.copy())]
            worths += [self._played_on(self._replayed(world, line)) for world in others]
            judged.append((sum(worths) / len(worths) - FUSS * len(line), line))
        judged.sort(key=lambda j: -j[0])
        return [line + [Move("end")] for _, line in judged[:n]]

    def _played_on(self, sea: Sea) -> float:
        """What the position is worth after the other side's shots back, and its own after those."""
        for _ in range(self.effort.ahead):
            if sea.winner is None:
                do(sea, Move("end"))
                sea = shots_back(sea)
        return value(sea, self.seat)

    def _replayed(self, world: Sea, line: list[Move]) -> Sea:
        sea = world.copy()
        for move in line:
            if sea.winner is not None or move not in moves(sea):
                break
            do(sea, move)
            sea = answered(sea)
        return sea

    def _beam(self, root: Sea, late: Callable[[], bool]) -> list[tuple[float, list[Move], Sea]]:
        """Every place the turn could stop at that the beam kept: (value, line, position)."""
        me = self.seat
        kept = front = [(value(root, me), [], root)]
        met = {_key(root)}
        for _ in range(self.effort.steps):
            grown = []
            for _, line, sea in front:
                if late():
                    break
                for move in different(sea, moves(sea)):
                    if move.kind == "end":
                        continue
                    after = sea.copy()
                    do(after, move)
                    after = answered(after)
                    key = _key(after)
                    if key not in met:
                        met.add(key)
                        grown.append((value(after, me) - FUSS * (len(line) + 1), line + [move], after))
            if not grown:
                break
            grown.sort(key=lambda g: -g[0])
            kept = kept + grown[:self.effort.beam]
            front = [g for g in grown[:self.effort.beam] if g[2].winner is None]
        return kept

    def answer(self, sea: Sea) -> Move:
        return self.answers(sea)[0]

    def answers(self, sea: Sea) -> list[Move]:
        """Guard, look or let it through, best first by how the rest of the enemy's shots then go."""
        listed = moves(sea)
        if len(listed) == 1:
            return listed
        totals = [0.0] * len(listed)
        for _ in range(self.effort.worlds):
            world = self.world(sea)
            for i, move in enumerate(listed):
                after = world.copy()
                do(after, move)
                after = answered(after)
                totals[i] += value(shots_back(after, 4), self.seat)
        return [listed[i] for i in sorted(range(len(listed)), key=lambda i: (-totals[i], i))]


def play_out(sea: Sea, seat: int, turns: int = 8) -> float:
    """``seat``'s chance to win from here: both sides take the best next move they see for ``turns`` turns, and what
    then stands is judged. Uses ``sea`` up."""
    until = sea.turn + turns
    while sea.winner is None and sea.turn < until:
        me = to_move(sea)
        listed = different(sea, moves(sea)) if sea.shot is None else moves(sea)
        now, best = value(sea, me) + 0.2, None
        for move in listed:
            if move.kind == "end":
                continue
            after = sea.copy()
            do(after, move)
            worth = value(answered(after), me)
            if worth > now or sea.shot is not None and best is None:
                now, best = worth, move
        do(sea, best or Move("end"))
    if sea.winner is not None:
        return float(sea.winner == seat)
    return 1 / (1 + math.exp(-value(sea, seat) / 10))
