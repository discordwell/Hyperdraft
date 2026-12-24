"""The SCP bot: it tries each move it has, plays the next few turns out with the quick player on both sides, and keeps
the move that ends best on average.

It never sees what a person in its seat could not: every try runs in a world dealt from its own view (``port.redeal``),
and in it the quick player judges a face-down card by what the other side can see. So a lie is laid when it works on
somebody who can doubt it. All moves meet the same worlds, and the weaker half drops out after each round.
Regular looks no further than the end of its own turn, and its thieves only half the time as far as that; Hard plays the next
four turns out too, two of each side. Before it tries anything Hard looks for a win nothing can stop, and leaves out what
loses in plain sight (``win.py``).
"""
from __future__ import annotations

import random
from dataclasses import dataclass, replace
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision
from src.ai.scp import quick, value
from src.ai.scp.port import SEATS, redeal
from src.ai.scp.win import staying, winning
from src.engine.scp_core import CREW, GUARDS, MONSTER, OFFICE, THIEVES, Site


@dataclass(frozen=True)
class Budget:
    tries: int  # plays of the next turns, over all moves
    ahead: tuple[int, int]  # turns played out after this one, for guards and thieves; -1 stops when this move or break-in is over
    seconds: float = 3.0  # at the table no move takes longer
    sure: int = 0  # positions looked at for a sure win, and as many for a loss in sight, before anything is tried
    care: float = 0.0  # what guards who do not look on to the thieves' answer add for a door before every card they have laid
    whole: float = 0.0  # the share of the thieves' choices that are played out to the end of their turn, whatever ``ahead`` says
    spend: float = 0.0  # what thieves take off for every card they hold beyond ``ROOM``
    store: float = 0.0  # how far the thieves it plays out go for the office as they go for a cell: 0 is never, and turning back at its door
    last: float = 0.0  # how far they go for any card that may be the monster they need to win; 0: only if a monster as they come would do
    heeds: bool = False  # whether both sides in what it plays out go by what the thieves have been shown (see below)


# Regular guards stop before the thieves come, so a bare cell looked as good to them as a guarded one, and a first match had
# no door in it: ``care`` is what they know of it without looking. Looking one turn on instead makes them as good as Hard.
#
# Regular thieves who only ever looked to the end of a break-in had no use for their cards and none for a curtain: they threw
# six cards a match away, came in every other round and opened a lie and a half. ``whole`` and ``spend`` make them come (seven
# rounds in ten, more than two lies); the few tries leave them their mistakes. All choices whole made them too strong.
#
# In what Hard played out nobody ever went into the office: the quick thieves who came out best against the quick guards take nothing
# there. So it did not see the hole one came through six turns running, put its doors before cells whose lies were known, and turned back
# at the Front Desk itself (2026-12-24). ``store`` lets it expect what it met.
#
# Nor did those thieves come for a bare card when it might win them the match, for they went by what a card brings on the whole: so it laid
# two monsters two points from their win, one of them without a door (2026-12-24). ``last`` lets them come.
#
# And in what Hard played out nobody went by what the thieves had been shown. Guards closed a door before a lie they had seen, which let them
# turn back: so its thieves walked into an Answer Box they knew, for the guards would surely close the door. And cards seen in the guards'
# hand were forgotten as soon as one card left it: so it laid as lies two of four it had shown a turn before (both 2026-12-24). ``heeds``
# has those guards leave the door open, and those thieves go by what they saw.
HARD = Budget(4000, (4, 4), sure=3000, store=1.0, last=2.0, heeds=True)
LEVELS = {  # for the guards and for the thieves
    "regular": (Budget(120, (0, -1), 1.0, care=.2), Budget(40, (0, -1), 1.0, whole=.65, spend=.04)),
    "hard": (HARD, HARD),
}
MOST_STEPS = 220
FEWEST = 240  # tries over all moves and rounds before the clock may stop it (0.2 s): with one of each it went by luck
DEAR = 4  # what it costs to break a door that is worth taking away though nothing lies behind it yet: the next monster will
ROOM = 5  # cards in the thieves' hand; one more is the most they may keep, and they draw one as their turn begins


WITH_A_CARD = {"play", "lay", "door", "use", "drop"}


def same(s: Site, m: tuple) -> tuple:
    """Two moves with one key do the same thing: two copies of a card in hand are one choice."""
    if m[0] not in WITH_A_CARD:
        return m
    card, rest = s.cards[m[1]], m[2:]
    if m[0] == "use" and card.key == "archivist":  # the card it puts in the cell comes from the hand
        rest = (rest[0][0], s.cards[rest[0][1]].key)
    elif rest and card.key in ("injury", "briefcase") and m[0] in ("play", "use"):  # so does the one these take
        rest = (s.cards[rest[0]].key,)
    return (m[0], m[1] if m[0] == "use" else card.key, *rest)


def _heat_is_lost(s: Site, p: int) -> bool:
    """Whether heat put on cell ``p`` can do nothing: the thieves have seen that it holds a lie, and the guards have nothing in sight that
    takes the heat to another card, or makes money of it, or counts the cells that have some."""
    cell = s.cells[p]
    if cell.card not in s.seen or s.cards[cell.card].kind == MONSTER:
        return False
    hand, table, laid = ({s.cards[c].key for c in cards} for cards in (s.hand[GUARDS], s.table[GUARDS], [s.cells[q].card for q in s.laid()]))
    return not (hand & {"archivist", "rotation", "relocation"} or "archivist" in table or not cell.heat and "moon" in hand | laid)


def _adds_nothing(s: Site, c: int) -> bool:
    """Whether the crew can do all that ``c`` can: another of the same name is there, or everything it breaks is broken by one as strong.
    Whoever does more than break doors is only measured against its own name."""
    card, there = s.cards[c], [s.cards[x] for x in s.table[THIEVES]]
    if card.key == "king":  # he goes with the first shot he takes, and the next one stands there
        return False
    return any(x.key == card.key for x in there) or bool(card.breaks) and not card.on and all(
        any(kind in x.breaks and x.power >= card.power for x in there) for kind in card.breaks)


def _leads_nowhere(s: Site, place: int) -> bool:
    """Whether a break-in there can only end at a closed door that nobody can pass, and turning back brings nothing either."""
    w = s.clone()
    w.do(("run", place))
    if w.run is None or w.to_move() != (THIEVES, "door") or w.moves() != [("back",)]:
        return False
    w.do(("back",))
    return w.money[THIEVES] <= s.money[THIEVES] and len(w.hand[THIEVES]) <= len(s.hand[THIEVES])


def needless(s: Site, m: tuple) -> bool:
    """A move that spends something on what is known or empty, and so on nothing. Those of a match on Hard (2026-12-24): heat on a lie the
    thieves had seen, The Burning Elevator on a door before an empty cell which the crew went through for nothing, a second Chief Sato, and
    a break-in that stood before the Front Desk with nobody to break it."""
    turn = s.to_move()
    if turn is None or m[0] not in ("heat", "play", "pick", "run"):
        return False
    seat, kind = turn
    if m[0] == "run":
        return _leads_nowhere(s, m[1])
    if m[0] == "heat":
        return _heat_is_lost(s, m[1])
    if m[0] == "pick":  # whom the Embassy sends for
        return kind == "find" and seat == THIEVES and s.cards[m[1]].kind == CREW and _adds_nothing(s, m[1])
    card = s.cards[m[1]]
    if card.key == "drill":
        return _heat_is_lost(s, m[2])
    if card.key == "fire":
        place, n = m[2]
        door = s.cells[place].doors[n]
        ways = [s.toll(door, x, place) for x in s.breakers(door)]
        return place != OFFICE and s.cells[place].card < 0 and (s.hidden_from(THIEVES, door) or bool(ways) and min(ways) < DEAR)
    return card.kind == CREW and _adds_nothing(s, m[1])


def choices(s: Site) -> list[tuple]:
    """The moves worth telling apart. A door before an empty cell counts once for all cells that look alike, no
    turn ends with actions left, for money is always there to take, and nothing is spent on nothing (``needless``)."""
    out, seen = [], set()
    blank = {}
    for p in range(1, len(s.cells)):
        cell = s.cells[p]
        if cell.card < 0:
            blank.setdefault((tuple(s.cards[d].key + str(d in s.shut) for d in cell.doors)), p)
    alike = set(blank.values())
    for m in s.moves():
        if m[0] == "end" and s.acts > 0:
            continue
        if m[0] in ("lay", "door") and m[2] and s.cells[m[2]].card < 0 and m[2] not in alike:
            continue
        key = same(s, m)
        if key not in seen:
            seen.add(key)
            out.append(m)
    return [m for m in out if not needless(s, m)] or out


def behind_doors(s: Site) -> float:
    """The share of the laid cards that have a door before them."""
    laid = s.laid()
    return sum(bool(s.cells[p].doors) for p in laid) / len(laid) if laid else 0.0


def play_on(s: Site, r: random.Random, until: int, care: float = 0.0, mine: int = 0, thief: dict = quick.THIEF,
            net: tuple = value.NET, guard: dict = quick.GUARD) -> float:
    """The guards' chance after the quick player has played both sides up to the start of turn ``until``. A win soon is
    worth a little more than the same win later, or a bot with the match in hand would put it off for ever. The doors
    that stand when turn ``mine`` is over bring an open match nearer to won by ``care``."""
    pick, start, safer = quick.pick, s.turn, 0.0
    for step in range(MOST_STEPS):
        if care and s.turn > mine:
            safer, care = care * behind_doors(s), 0.0
        if s.over is not None:
            late = min(.1, .01 * (s.turn - start) + .001 * step)
            return 1 - late if s.over[0] == GUARDS else late
        if s.turn >= until and s.run is None and not s.asks:
            break
        s.do(pick(s, r, guard, thief))
    chance = value.guards_chance(s, net)
    return chance + safer * (1 - chance)


def reader(s: Site, known: Optional[dict[int, float]]) -> dict:
    """The quick thieves who go by ``known``, the chance of a monster in each cell, for the turn that is on."""
    return quick.THIEF if known is None else {**quick.THIEF, "read": (s.turn, {p: (s.cells[p].laid, chance) for p, chance in known.items()})}


def think(s: Site, seat: int, r: random.Random, budget: Budget, clock: Optional[Callable[[], float]] = None,
          known: Optional[dict[int, float]] = None, net: tuple = value.NET, thief: Optional[dict] = None,
          among: Optional[list[tuple]] = None, guard: dict = quick.GUARD) -> tuple[tuple, list[tuple[float, tuple]]]:
    """The best move for ``seat`` and what each was worth to it. Without a ``clock`` it takes all its tries. Thieves who have
    read the laid cards better than ``quick.belief`` does say in ``known`` how likely a monster is in each cell; ``net``
    judges the positions the tries end in; ``thief`` and ``guard`` play them. It chooses ``among`` some of the moves only,
    if they are given."""
    left = choices(s) if among is None else among
    if len(left) == 1:
        return left[0], [(0.5, left[0])]
    sums = {m: 0.0 for m in left}
    tries = {m: 0 for m in left}
    rounds = max(1, len(left).bit_length() - 1)
    each = max(1, budget.tries // rounds)
    until = s.turn + 1 + (0 if seat == THIEVES and budget.whole and r.random() < budget.whole else budget.ahead[seat])
    care = budget.care if seat == GUARDS and s.to_move()[1] == "main" else 0.0
    thief = thief or reader(s, known)
    order = left[:]
    start, done = clock() if clock else 0.0, 0
    while True:
        done += 1
        late = start + budget.seconds * min(1.0, done / rounds)  # each round has its share, so the close ones get time too
        least = max(2, FEWEST // rounds // len(order))
        for n in range(max(2, each // len(order))):
            if clock and n >= least and clock() > late:
                break
            world = s.clone()
            redeal(world, seat, r, known, "shown" in thief)
            luck = r.getrandbits(32)
            for m in order:
                w = world.clone()
                w.do(m)
                v = play_on(w, random.Random(luck), until, care, s.turn, thief, net, guard)
                if seat == THIEVES and budget.spend and w.over is None:
                    v += budget.spend * max(0, len(w.hand[THIEVES]) - ROOM) * (1 - v)
                sums[m] += v if seat == GUARDS else 1 - v
                tries[m] += 1
        order.sort(key=lambda m: -sums[m] / tries[m])
        if len(order) <= 2:
            break
        order = order[:(len(order) + 1) // 2]
    return order[0], sorted(((sums[m] / tries[m], m) for m in left), key=lambda t: -t[0])


# Whoever has ended a turn looks at a house where nothing happens until the first thing they do: that took two seconds, up to eight times a
# turn of theirs (2026-12-24). What comes after it is thought out while the thing before is still seen, and money or a card is not seen for long.
FIRST, NEXT = 0.5, 1.2  # seconds for each, on the table's clock
AT_ONCE = 0.3  # by then the other side has only just moved
BRIEF = ("gain", "draw")


class Bot:
    def __init__(self, seat: str, level: str, rng: random.Random, **changes: Any):
        self.seat, self.level, self.rng = seat, level, rng
        self.budget = replace(LEVELS[level][SEATS.index(seat)], **changes)
        self.clock: Optional[Callable[[], float]] = None  # the table gives it one; a measured match has none
        self.did = ""  # the kind of its last move
        self.thief: dict[str, Any] = {**quick.THIEF, "store": self.budget.store}
        if self.budget.last:
            self.thief["last"] = self.budget.last
        self.guard: dict[str, Any] = quick.GUARD
        if self.budget.heeds:
            self.thief["shown"], self.guard = 1.0, {**quick.GUARD, "leave": 1.0, "warm": 1.0}

    def move(self, s: Site) -> tuple:
        """One that surely wins, if there is one, else the best of those that do not lose in plain sight."""
        chosen = self._chosen(s)
        self.did = chosen[0]
        return chosen

    def _chosen(self, s: Site) -> tuple:
        seat, sure, left, budget = SEATS.index(self.seat), self.budget.sure, choices(s), self.budget
        began = self.clock() if self.clock else 0.0
        if self.clock:
            budget = replace(budget, seconds=min(budget.seconds, FIRST if began < AT_ONCE or self.did in BRIEF else NEXT))
        if sure and len(left) > 1:
            win = winning(s, seat, sure)
            if win is not None:
                return win
            left = staying(s, seat, left, sure)
            if self.clock:
                budget = replace(budget, seconds=budget.seconds - (self.clock() - began))
        return think(s, seat, self.rng, budget, self.clock, thief=self.thief, among=left, guard=self.guard)[0]

    def decide(self, game: Any, decision: Decision, port: Any) -> Action:
        s: Site = game.site
        return port.action(s, self.move(s))


class Quick:
    """The rule-of-thumb player alone: two milliseconds a match, for tests and rough tables of a new card."""

    def __init__(self, seat: str, rng: random.Random):
        self.seat, self.rng = seat, rng

    def decide(self, game: Any, decision: Decision, port: Any) -> Action:
        return port.action(game.site, quick.pick(game.site, self.rng))
