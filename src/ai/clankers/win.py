"""Whether a side surely takes the other workshop down in the turn that is going on, and how: a search over the orders of what
it may do, the most promising first. What it cannot see stays unseen: a card still to be drawn is a blank that does nothing.
The blocks are the other side's to choose, so an attack counts only if it wins against the ones that hurt it most."""
from __future__ import annotations

from heapq import heappop, heappush
from typing import Callable, Optional

from src.engine import clankers_core as C

BLANK = C.Card("?", "blank", "none")
#: What is left of a workshop after everything in reach has been counted: from so far no win was found, and a short look is enough.
HOPELESS = 17.0
HELPS = ("build", "built", "program", "prices", "aura")  # what a robot can do in the turn it is built, beside attacking
FORBIDDEN = 1e6
Line = tuple[C.Move, ...]


def in_sight(s: C.State, me: int) -> C.State:
    """A copy of the position as ``me`` sees it: both libraries are blanks, and the other hand but for what was shown."""
    w = C.clone(s)
    names = dict(w.names)
    for i in (0, 1):
        q = w.seats[i]
        q.lib = [f"?{i}{n}" for n in range(len(q.lib))]
        for x in q.lib:
            names[x] = BLANK
        if i != me:
            for n, x in enumerate(q.hand):
                if x not in q.known:
                    q.hand[n] = f"?h{n}"
                    names[f"?h{n}"] = BLANK
    w.names = names
    return w


def winning(s: C.State, me: int, nodes: int, late: Callable[[], bool]) -> Optional[Line]:
    """The moves of ``me`` that surely win this turn, up to its first attack. ``s`` is what it sees (``in_sight``) and it is
    ``me`` to move. ``nodes`` moves are tried at most, until ``late``. None: there is none, or it was not found."""
    return Search(me, s.turn, nodes, late).line(s)


def left(s: C.State, me: int) -> float:
    """What would be left of the other workshop this turn if all that ``me`` has at hand came to something."""
    return Search(me, s.turn, 0, lambda: False).far(s)


class Danger:
    """Whether the other side ``foe``, to move, surely wins its turn from each of several positions: what won from one of them
    is tried first in the next."""

    def __init__(self, foe: int, nodes: int, late: Callable[[], bool]):
        self.foe, self.nodes, self.late = foe, nodes, late
        self.lines: list[Line] = []

    def wins(self, s: C.State) -> bool:
        search = Search(self.foe, s.turn, self.nodes, self.late)
        if any([search.repeats(s, line) for line in self.lines]):
            return True
        line = search.line(s)
        if line is not None:
            self.lines.insert(0, line)
        return line is not None


def ways_out(s: C.State, me: int, danger: Danger, tries: int, most: int) -> list[Line]:
    """Up to ``most`` ways for ``me`` to end this turn without an attack so that ``danger`` is over, those first that leave most
    of its workshop if all that stands across strikes back. ``s`` is what it sees; ``tries`` ends are looked at."""
    waiting: list[tuple[float, int, C.State, Line]] = [(0.0, 0, s, ())]
    met, n = {key(s)}, 0
    out: list[Line] = []
    while waiting and tries > 0 and len(out) < most and not danger.late():
        _, _, here, line = heappop(waiting)
        if C.to_move(here)[1] == "main":
            tries -= 1
            t = C.clone(here)
            C.do(t, ("end",))
            if t.phase == "over" and t.winner == me or t.phase == "main" and not danger.wins(t):
                out.append((*line, ("end",)))
                continue
        for m in _able(here):
            t = C.clone(here)
            C.do(t, m)
            if t.phase == "over" or t.turn != s.turn or t.asks and t.asks[0].seat != me:
                continue
            k = key(t)
            if k not in met:
                met.add(k)
                n += 1
                left = C.struck_back(t) if not t.asks else 0
                heappush(waiting, (0.01 * len(line) - left, n, t, (*line, m)))
    return out


def _able(s: C.State) -> list[C.Move]:
    """What the side to move may do beside its attack and the end of its turn, of cards alike in the hand the first."""
    out: list[C.Move] = []
    tried = set()
    for m in C.moves(s):
        kind = m[0]
        if kind in ("send", "back", "fight", "end"):
            continue
        if kind in ("build", "weld", "run", "set up"):
            same = (kind, s.names[m[1]].name, m[2:])
            if same in tried:
                continue
            tried.add(same)
        out.append(m)
    return out


class Search:
    def __init__(self, me: int, turn: int, nodes: int, late: Callable[[], bool]):
        self.me, self.turn, self.nodes, self.late = me, turn, nodes, late
        self.then: list[Line] = []  # what won after an attack, however it was met so far: tried first against the next blocks

    def won(self, s: C.State) -> bool:
        return s.phase == "over" and s.winner == self.me

    def line(self, root: C.State) -> Optional[Line]:
        """How ``me`` wins from here, where it is to move."""
        me = self.me
        start = self.far(root)
        if start > HOPELESS:
            self.nodes = min(self.nodes, 60)
        waiting: list[tuple[float, int, C.State, Line]] = [(start, 0, root, ())]
        met, n = {key(root)}, 0
        while waiting:
            at, _, s, line = heappop(waiting)
            if self.late():
                return None
            if C.to_move(s)[1] == "main":
                then = self.blow(s)
                if then is not None:
                    return line + then
            for m in _able(s):
                if m[0] == "build" and self.idle(s, s.names[m[1]]):
                    continue
                if self.nodes <= 0:
                    return None
                self.nodes -= 1
                t = C.clone(s)
                C.do(t, m)
                if self.won(t):
                    return (*line, m)
                if t.phase == "over" or t.turn != self.turn or t.asks and t.asks[0].seat != me:
                    continue
                k = key(t)
                if k not in met:
                    met.add(k)
                    n += 1
                    # a question it is asked is answered at once: what a card does shows only then
                    heappush(waiting, (at if t.asks else self.far(t) + 0.4 * len(line), n, t, (*line, m)))
        return None

    def idle(self, s: C.State, c: C.Card) -> bool:
        """Whether a robot built after the attack does nothing more this turn."""
        q = s.seats[self.me]
        return s.fought and len(q.floor) > 0 and q.core.name != "BULWARK-9" and not c.acts and ("waits" in c.on or not any([x in c.on for x in HELPS]))

    # ------------------------------------------------------------ the last blow
    def blow(self, s: C.State) -> Optional[Line]:
        """Whether it is won by attacking now, or by ending the turn."""
        me = self.me
        life, rest = s.seats[1 - me].life, after(s, me)
        if 0 < life <= rest:
            t = C.clone(s)
            C.do(t, ("end",))
            if self.won(t):
                return (("end",),)
        if s.fought:
            return None
        can = [r for r in s.seats[me].floor if r.id in s.sent or C.why_no_attack(s, r) is None]
        if not can or life - through(s, me) > rest:
            return None
        for sent in _waves(s, me, can, rest):
            if life - through(s, me, sent) <= rest and self.wins(s, sent):
                return (*[("send", x) for x in sent if x not in s.sent], *[("back", x) for x in s.sent if x not in sent], ("fight",))
        return None

    def wins(self, s: C.State, sent: list[str]) -> bool:
        """Whether this attack wins however it is met."""
        t = C.clone(s)
        t.sent = list(sent)
        C.do(t, ("fight",))
        if t.phase != "block":
            return self.goes_on(t)
        if not self.goes_on(_held(t, {})):
            return False
        cost, blockers = _lanes(t)
        worst = _blocks(t, cost, blockers)
        held = _held(t, worst)
        if self.won(held):
            return True
        if not self.goes_on(held):
            return False
        for i in range(len(t.sent)):  # the fight goes on after it, and what stands then counts: each blocker in each way once
            for j in range(len(blockers)):
                if cost[i][j] < FORBIDDEN and worst.get(t.sent[i]) != blockers[j]:
                    had, cost[i][j] = cost[i][j], -FORBIDDEN
                    blocks = _blocks(t, cost, blockers)
                    cost[i][j] = had
                    if not self.goes_on(_held(t, blocks)):
                        return False
        return True

    def goes_on(self, s: C.State) -> bool:
        """After an attack: it is over, or won with what is left to do."""
        if s.phase == "over":
            return s.winner == self.me
        if self.nodes <= 0 or s.seats[1 - self.me].life > after(s, self.me):
            return False
        for line in self.then:
            if self.repeats(s, line):
                return True
        rest = Search(self.me, self.turn, min(self.nodes, 400), self.late)
        had = rest.nodes
        found = rest.line(s)
        self.nodes -= had - rest.nodes
        if found is not None:
            self.then.insert(0, found)
        return found is not None

    def repeats(self, s: C.State, line: Line) -> bool:
        """Whether these moves win from here too."""
        t = C.clone(s)
        for m in line:
            if m[0] in ("send", "back", "fight"):  # from here a move before it may have ended the match, or asked something
                return self.blow(t) is not None if C.to_move(t) == (self.me, "main") else self.won(t)
            if t.phase == "over" or m not in C.moves(t):
                break
            self.nodes -= 1
            C.do(t, m)
        return self.won(t)

    # ------------------------------------------------------------ what is worth a look first
    def far(self, s: C.State) -> float:
        """What would be left of their workshop if all that is at hand came to something."""
        me = self.me
        q = s.seats[me]
        now = through(s, me) if not s.fought else float(fires(s, me))
        strongest, tired = 0, 0
        for r, p in zip(q.floor, C.powers(s, me)):
            if p > strongest:
                strongest = p
            if p > tired and C.why_no_attack(s, r) is not None:
                tired = p
        have, more = q.compute, 0.0
        if have >= 4 and any([s.names[x].name == "Big Swing" for x in q.hand]):  # as good as an attack that nothing blocks
            now += strongest
            have -= 4
        gains: list[tuple[float, float, int]] = []
        for c, cost in [*((s.names[x], s.names[x].cost) for x in q.hand), *((lying.card, C.YARD_PRICE) for lying in s.yard)]:
            gain = _promise(s, q, c, now, strongest, tired)
            if gain > 0:
                gains.append((gain / (cost + 0.5), gain, cost))
        gains.sort(reverse=True)
        for _, gain, cost in gains:
            if cost <= have:
                have -= cost
                more += gain
        return s.seats[1 - me].life - now - more * 0.8


def _promise(s: C.State, q: C.Seat, c: C.Card, now: float, strongest: int, tired: int) -> float:
    """About how much a card may add to the damage of this turn. ``now``: what gets through without it; ``tired``: the power of
    the strongest robot that cannot attack."""
    name = c.name
    if name == "Riot Mortar" and s.fought:
        return 2.0
    if c.kind == C.PROGRAM:
        n = 1.0
        if name == "Reroute Power":
            n = tired + 2.0
        elif name == "Joybomb":
            n = 2.0 * len(q.floor) - 2
        elif name == "Hammer-On":
            n = 2.0
        elif name == "Swarm Surge":
            n = now + tired
        elif name == "Big Swing":
            n = 0.0
        return n + 2 * sum([1 for r in q.floor if r.card.name == "Containment Scribe" and not r.fresh])
    if name in ("Apex Coilgun", "Heavy Assembly") or name == "Reactor Shell" and q.compute >= 6:
        return float(c.power + strongest)
    if name in ("Affection Module", "Sparkbot"):
        return float(c.power + tired)
    if name == "Compounding Buttress":
        return 3.0
    if name == "Anvil Drone":
        return c.power + 2.0
    return float(c.power) if c.quick or c.kind in C.PARTS else 0.0


def after(s: C.State, me: int) -> int:
    """About how much their workshop can still lose this turn beside the attack that comes next, if there is one."""
    q = s.seats[me]
    have = [s.names[x].name for x in q.hand] + [p.card.name for p in s.yard]
    there = []
    for r in q.floor:
        there += [r.card.name, *(p.card.name for p in r.parts)]
    n = C.overtime(s.turn + 1) + 2 * have.count("Riot Mortar")
    n += fires(s, me) + (2 if q.core.name == "BULWARK-9" else 0)
    have += there
    scribes = sum([1 for r in q.floor if r.card.name == "Containment Scribe" and not r.fresh])
    if scribes:
        n += 2 * scribes * (sum([1 for x in q.hand if s.names[x].kind == C.PROGRAM]) + 2 * have.count("Loop Engine"))
    if "Containment Sergeant" in have:
        n += sum([len(r.parts) for _, r in C.robots(s)]) + 1
    if "Joyful Walker" in have:
        n += len(q.floor)
    theirs = [p.card.name for r in s.seats[1 - me].floor for p in r.parts]  # knocked off it lies in the yard
    n += 2 * theirs.count("Riot Mortar")
    have += [x for x in theirs if x == "Reactor Shell"]
    surge, swing = "Swarm Surge" in have and q.compute >= 3, "Big Swing" in have and q.compute >= 4
    again = "Reactor Shell" in have and q.compute >= (3 if "Reactor Shell" in there else 4)
    if surge or swing or again:  # a second attack, or a blow beside the first
        hits = C.powers(s, me)
        if hits:
            more = arms(s, me, q.compute - (4 if swing else 3))
            n += int((sum(hits) if surge else max(hits)) + more + 3) * (2 if "Apex Coilgun" in have else 1)
    return n


def fires(s: C.State, me: int) -> int:
    """What the robots of ``me`` that are ready do to the other workshop from home if the turn ends now."""
    n, home = 0, s.seats[me].core.name == "BULWARK-9"
    for r in s.seats[me].floor:
        if r.ready:
            n += 2 * sum([1 for p in r.parts if p.card.name == "Riot Mortar"])
            if home and not r.dmg and not any([p.dmg for p in r.parts]):
                n += 1
    return n


def through(s: C.State, me: int, sent: Optional[list[str]] = None) -> float:
    """What an attack with ``sent``, or with all, gets through at best, each blocker in the way of the hardest hit left."""
    can = [(r, p) for r, p in zip(s.seats[me].floor, C.powers(s, me))
           if (r.id in sent if sent is not None else C.why_no_attack(s, r) is None)]
    hits = []
    for r, p in can:
        twice, needle = 1, False
        if r.card.name == "Crowd Marcher":
            p += len(can) - 1
        for part in r.parts:
            twice *= part.card.on.get("doubles", 1)
            needle = needle or part.card.needle
            if part.card.name == "Anvil Drone":
                p += 2
        hits.append((p * twice, p, twice, needle))
    if not hits:
        return 0.0
    hits.sort(reverse=True)
    cap = 999
    for m in s.seats[1 - me].machines:
        if "cap" in m.card.on:
            cap = m.card.on["cap"]
    n = float(sum([whole if whole < cap else cap for whole, _, _, _ in hits]))
    walls = sorted([(C.body(b), b.body) for b in s.seats[1 - me].floor if C.why_no_block(b) is None], reverse=True)
    for (whole, p, twice, needle), (body, chassis) in zip(hits, walls):
        stands = chassis if needle else body
        left = whole - twice * (p if p < stands else stands)
        n -= (whole if whole < cap else cap) - (left if left < cap else cap)
    return n


def arms(s: C.State, me: int, compute: int) -> float:
    """The power that this much compute can still weld on, about."""
    q, found = s.seats[me], []
    for x in q.hand:
        c = s.names[x]
        if c.power and c.kind in C.PARTS:
            found.append((c.power / (c.cost + 0.5), c.power + (2 if c.name == "Anvil Drone" else 0), c.cost))
    for lying in s.yard:
        if lying.card.power:
            found.append((lying.card.power / 1.5, lying.card.power, 1))
    found.sort(reverse=True)
    n = 0.0
    for _, power, cost in found:
        if cost <= compute:
            compute -= cost
            n += power
    return n


def like(r: C.Robot) -> tuple:
    return (r.card.name, r.dmg, r.plus, r.extra, r.turn, r.hits > 0, r.ready, r.fresh, r.quick, r.stuck, r.used,
            tuple([(p.card.name, p.dmg, p.plus, p.extra, p.used) for p in r.parts]))


def key(s: C.State) -> tuple:
    """What counts of a position for the rest of this turn."""
    names = s.names
    return (s.fought, tuple(sorted([p.card.name for p in s.yard])), tuple([(a.key, a.ctx) for a in s.asks]), tuple([
        (q.life, q.compute, q.programs, q.welded > 0, len(q.spent), tuple(sorted([names[x].name for x in q.hand])),
         tuple(sorted([like(r) for r in q.floor])), tuple(sorted([(m.card.name, m.dmg) for m in q.machines]))) for q in s.seats]))


def _waves(s: C.State, me: int, can: list[C.Robot], rest: int) -> list[list[str]]:
    """All that can attack; where something comes after the attack, also all but one kind, and only the strongest: some do more
    from home, or in a second attack."""
    out = [[r.id for r in can]]
    if rest and len(can) > 1:
        mine = {r.id: p for r, p in zip(s.seats[me].floor, C.powers(s, me))}
        kinds: dict[tuple, list[str]] = {}
        for r in can:
            kinds.setdefault(like(r), []).append(r.id)
        best = sorted(out[0], key=lambda x: -mine[x])
        for some in [*([x for x in out[0] if x not in alike] for alike in kinds.values()), *(best[:n] for n in range(1, len(best)))]:
            if some and set(some) not in [set(w) for w in out]:
                out.append(some)
    return out


def _held(t: C.State, blocks: dict[str, str]) -> C.State:
    """The attack fought out against these blocks, in a copy."""
    u = C.clone(t)
    u.blocks = blocks
    C.do(u, ("hold",))
    return u


def _lanes(t: C.State) -> tuple[list[list[float]], list[str]]:
    """What each attacker gets through against each blocker, fought out alone; then as often as there are attackers, unblocked."""
    d = 1 - t.active
    life = t.seats[d].life
    blockers = [b.id for b in t.seats[d].floor if C.why_no_block(b) is None]
    alike = {r.id: like(r) for _, r in C.robots(t)}
    known: dict[tuple, float] = {}  # a crowd of Tinkerlings is fought once
    cost: list[list[float]] = []
    for x in t.sent:
        at = C.find(t, x)[1]
        row = []
        for b in [*blockers, ""]:
            pair = (alike[x], alike[b] if b else ())
            if pair not in known:
                if b and not C.can_block(t, d, C.find(t, b)[1], at):
                    known[pair] = FORBIDDEN
                else:
                    u = C.clone(t)
                    u.sent, u.blocks = [x], {x: b} if b else {}
                    C.do(u, ("hold",))
                    known[pair] = float(life - u.seats[d].life)
            row.append(known[pair])
        cost.append(row[:-1] + [row[-1]] * len(t.sent))
    return cost, blockers


def _blocks(t: C.State, cost: list[list[float]], blockers: list[str]) -> dict[str, str]:
    """The blocks that let the least through."""
    return {t.sent[i]: blockers[j] for i, j in enumerate(_cheapest(cost)) if j < len(blockers)}


def _cheapest(cost: list[list[float]]) -> list[int]:
    """For each row a column of its own, so that the sum is the least (the Hungarian method)."""
    n, m = len(cost), len(cost[0])
    u, v = [0.0] * (n + 1), [0.0] * (m + 1)
    row, way = [0] * (m + 1), [0] * (m + 1)
    for i in range(1, n + 1):
        row[0], at = i, 0
        low, used = [1e18] * (m + 1), [False] * (m + 1)
        while True:
            used[at] = True
            least, to = 1e18, 0
            for j in range(1, m + 1):
                if not used[j]:
                    c = cost[row[at] - 1][j - 1] - u[row[at]] - v[j]
                    if c < low[j]:
                        low[j], way[j] = c, at
                    if low[j] < least:
                        least, to = low[j], j
            for j in range(m + 1):
                if used[j]:
                    u[row[j]] += least
                    v[j] -= least
                else:
                    low[j] -= least
            at = to
            if row[at] == 0:
                break
        while at:
            row[at] = row[way[at]]
            at = way[at]
    out = [0] * n
    for j in range(1, m + 1):
        if row[j]:
            out[row[j] - 1] = j - 1
    return out
