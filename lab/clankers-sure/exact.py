"""The counter's own search, apart from the bot: whether a seat surely wins in the turn that is going on, whatever the other
side blocks, with what it cannot see as blanks. Broad and slow: no estimate prunes it but bounds that are meant to be safe."""
from __future__ import annotations

from heapq import heappop, heappush
from typing import Any, Optional

from src.engine import clankers_core as C

BLANK = C.Card("?", "blank", "none")
AGAIN = ("Reactor Shell", "Swarm Surge", "Big Swing")


def sight(s: C.State, me: int) -> C.State:
    """What ``me`` sees: both libraries and the other hand are blanks, but for what was shown."""
    w = C.clone(s)
    names = dict(w.names)
    n = 0
    for i in (0, 1):
        q = w.seats[i]
        lib = []
        for _ in q.lib:
            n += 1
            names[f"?{n}"] = BLANK
            lib.append(f"?{n}")
        q.lib = lib
        if i != me:
            hand = []
            for x in q.hand:
                if x in q.known:
                    hand.append(x)
                else:
                    n += 1
                    names[f"?{n}"] = BLANK
                    hand.append(f"?{n}")
            q.hand = hand
    w.names = names
    return w


def like(r: C.Robot) -> tuple:
    return (r.card.name, r.dmg, r.plus, r.extra, r.turn, r.hits > 0, r.ready, r.fresh, r.quick, r.stuck, r.used,
            tuple([(p.card.name, p.dmg, p.plus, p.extra, p.used) for p in r.parts]))


def key(s: C.State) -> tuple:
    seats = []
    for i in (0, 1):
        q = s.seats[i]
        seats.append((q.life, q.compute, q.programs, q.welded > 0, len(q.spent),
                      tuple(sorted([s.names[x].name for x in q.hand if s.names[x] is not BLANK])),
                      tuple(sorted([like(r) for r in q.floor], key=repr)), tuple(sorted([m.card.name + str(m.used) for m in q.machines])),
                      tuple(sorted({s.names[x].name for x in q.spent}))))
    return (s.phase, s.fought, s.active, s.turn, tuple(sorted([p.card.name for p in s.yard])), tuple([(a.key, a.ctx) for a in s.asks]), tuple(seats))


def more(s: C.State, me: int) -> int:
    """At most this much can still be done to the other workshop after an attack. Generous."""
    q = s.seats[me]
    names = [s.names[x] for x in q.hand] + [p.card for p in s.yard]
    for _, r in C.robots(s):
        names += [r.card] + [p.card for p in r.parts]
    names += [s.names[x] for x in q.spent]
    have = [c.name for c in names]
    if any([n in AGAIN for n in have]):
        return 999
    out = C.overtime(s.turn + 1) + 2 * have.count("Riot Mortar")
    if q.core.name == "BULWARK-9":
        out += len(q.floor) + sum([1 for c in names if c.kind == C.CHASSIS])
    scribes = have.count("Containment Scribe")
    if scribes:
        out += 2 * scribes * (2 * sum([1 for c in names if c.kind == C.PROGRAM]) + have.count("Loop Engine"))
    if "Containment Sergeant" in have:
        out += have.count("Containment Sergeant") * sum([len(r.parts) + 1 for _, r in C.robots(s)])
    if "Joyful Walker" in have:
        out += have.count("Joyful Walker") * len(q.floor)
    return out


class Exact:
    """``nodes``: how many positions it may open in all. ``short``: whether it ran out, so that a No is not certain."""

    def __init__(self, me: int, nodes: int):
        self.me, self.nodes, self.short = me, nodes, False
        self.known: dict[tuple, Optional[list]] = {}
        self.opened = 0

    def won(self, s: C.State) -> bool:
        return s.phase == "over" and s.winner == self.me

    def solve(self, root: C.State, most: int = 1 << 60) -> Optional[list]:
        """The moves that win from here (the last one an attack that wins whatever blocks it, or goes on in a note), or None."""
        me = self.me
        if root.phase == "over":
            return [] if root.winner == me else None
        k0 = key(root)
        if k0 in self.known:
            return self.known[k0]
        turn = root.turn
        met = {k0}
        n = 0
        heap: list[tuple[float, int, C.State, list]] = [(0.0, 0, root, [])]
        got: Optional[list] = None
        done = 0
        while heap and got is None:
            if self.opened >= self.nodes or done >= most:
                self.short = True
                break
            _, _, s, line = heappop(heap)
            self.opened += 1
            done += 1
            who = C.to_move(s)
            assert who is not None
            if who[0] != me:  # a question to the other side: every answer must win
                ok = True
                for m in C.moves(s):
                    t = C.clone(s)
                    C.do(t, m)
                    if self.solve(t, most) is None:
                        ok = False
                        break
                if ok:
                    got = line + ["whatever they answer"]
                continue
            if who[1] == "main":
                t = C.clone(s)
                C.do(t, ("end",))
                if self.won(t):
                    got = line + ["end"]
                    break
                if not s.fought:
                    for sent in self.waves(s):
                        then = self.attack(s, sent)
                        if then is not None:
                            got = line + ["send " + x for x in sent] + ["fight"] + then
                            break
                    if got is not None:
                        break
            names: set = set()
            for m in C.moves(s):
                if m[0] in ("send", "back", "fight", "end"):
                    continue
                if m[0] in ("build", "weld", "run", "set up"):
                    same = (m[0], s.names[m[1]].name, *m[2:])
                    if same in names:
                        continue
                    names.add(same)
                t = C.clone(s)
                C.do(t, m)
                if self.won(t):
                    got = line + [" ".join(m)]
                    break
                if t.phase == "over" or t.turn != turn:
                    continue
                k = key(t)
                if k in met:
                    continue
                met.add(k)
                if k in self.known:
                    if self.known[k] is not None:
                        got = line + [" ".join(m)] + self.known[k]
                        break
                    continue
                n += 1
                heappush(heap, (self.guess(t) + 0.8 * len(line), n, t, line + [" ".join(m)]))
        if got is not None or not (heap and got is None):
            self.known[k0] = got
        return got

    def guess(self, s: C.State) -> float:
        me = self.me
        hit = 0
        if not s.fought:
            for r, p in zip(s.seats[me].floor, C.powers(s, me)):
                if C.why_no_attack(s, r) is None:
                    hit += p
        return float(s.seats[1 - me].life - hit)

    def waves(self, s: C.State) -> list[list[str]]:
        kinds: dict[tuple, list[str]] = {}
        for r in s.seats[self.me].floor:
            if C.why_no_attack(s, r) is None:
                kinds.setdefault(like(r), []).append(r.id)
        if not kinds:
            return []
        groups = list(kinds.values())
        everyone = [x for g in groups for x in g]
        if more(s, self.me) < 1:
            return [everyone]
        ways = 1
        for g in groups:
            ways *= len(g) + 1
        out: list[list[str]] = [[]]
        if ways <= 64:
            for g in groups:
                out = [w + g[:n] for w in out for n in range(len(g), -1, -1)]
            out = [w for w in out if w]
        else:
            out = [everyone]
            for g in groups:
                out.append([x for x in everyone if x not in g])
                out.append(g)
                if len(g) > 1:
                    out.append([x for x in everyone if x != g[0]])
        return sorted([w for w in out if w], key=lambda w: -len(w))

    def on(self, t: C.State) -> Optional[list]:
        """After an attack: over, or won with what is left to do."""
        if self.won(t):
            return []
        if t.phase == "over" or t.seats[1 - self.me].life > more(t, self.me):
            return None
        return self.solve(t, 3000)

    def attack(self, s: C.State, sent: list[str]) -> Optional[list]:
        t = C.clone(s)
        for x in sent:
            C.do(t, ("send", x))
        C.do(t, ("fight",))
        if t.phase != "block":
            return self.on(t)
        u = C.clone(t)
        C.do(u, ("hold",))
        first = self.on(u)  # they may let everything through
        if first is None:
            return None
        rows, blockers = self.lanes(t)
        worst = cheapest([[rows[x].get(b, 1e6) for b in blockers] + [rows[x][None] if j == i else 1e6 for j in range(len(rows))]
                          for i, x in enumerate(rows)])
        order = list(rows)
        blocks = {order[i]: blockers[j] for i, j in enumerate(worst) if j < len(blockers)}
        then = self.met(t, blocks)
        if then is None:
            return None
        tried = 0
        for blocks in self.answers(t, rows, blockers):
            tried += 1
            if tried > 400:
                break
            if self.met(t, blocks) is None:
                return None
        return ["whatever blocks"] + (then if len(then) >= len(first) else first)

    def met(self, t: C.State, blocks: dict[str, str]) -> Optional[list]:
        u = C.clone(t)
        for x, b in blocks.items():
            C.do(u, ("block", b, x))
        C.do(u, ("hold",))
        return self.on(u)

    def lanes(self, t: C.State) -> tuple[dict[str, dict[Optional[str], float]], list[str]]:
        d = 1 - t.active
        life = t.seats[d].life
        rows: dict[str, dict[Optional[str], float]] = {}
        blockers = [b.id for b in t.seats[d].floor]
        for x in t.sent:
            row: dict[Optional[str], float] = {}
            at = C.find(t, x)[1]
            for b in [None, *blockers]:
                if b is not None and not C.can_block(t, d, C.find(t, b)[1], at):
                    continue
                u = C.clone(t)
                u.sent, u.blocks = [x], {} if b is None else {x: b}
                C.do(u, ("hold",))
                row[b] = float(life - u.seats[d].life)
            rows[x] = row
        return rows, blockers

    def answers(self, t: C.State, rows: dict, blockers: list[str]) -> list[dict[str, str]]:
        """Every way to block, each kind once, the least damage first; at most some thousands."""
        d = 1 - t.active
        kind = {r.id: like(r) for _, r in C.robots(t)}
        out: list[tuple[float, dict[str, str]]] = []
        seen = set()
        order = list(rows)

        def go(i: int, blocks: dict[str, str], n: float) -> None:
            if len(out) > 5000:
                return
            if i == len(order):
                k = tuple(sorted([repr((kind[x], kind[b] if b is not None else None)) for x, b in [(x, blocks.get(x)) for x in order]]))
                if k not in seen:
                    seen.add(k)
                    out.append((n, dict(blocks)))
                return
            x = order[i]
            for b in rows[x]:
                if b is None:
                    go(i + 1, blocks, n + rows[x][None])
                elif b not in blocks.values():
                    go(i + 1, {**blocks, x: b}, n + rows[x][b])
        go(0, {}, 0.0)
        out.sort(key=lambda e: e[0])
        return [b for _, b in out]


def cheapest(cost: list[list[float]]) -> list[int]:
    """The assignment of rows to columns of the least sum (as many columns as rows or more)."""
    n, m = len(cost), len(cost[0])
    u, v = [0.0] * (n + 1), [0.0] * (m + 1)
    p, way = [0] * (m + 1), [0] * (m + 1)
    for i in range(1, n + 1):
        p[0] = i
        j0 = 0
        low = [1e18] * (m + 1)
        used = [False] * (m + 1)
        while True:
            used[j0] = True
            i0, delta, j1 = p[j0], 1e18, 0
            for j in range(1, m + 1):
                if not used[j]:
                    cur = cost[i0 - 1][j - 1] - u[i0] - v[j]
                    if cur < low[j]:
                        low[j], way[j] = cur, j0
                    if low[j] < delta:
                        delta, j1 = low[j], j
            for j in range(m + 1):
                if used[j]:
                    u[p[j]] += delta
                    v[j] -= delta
                else:
                    low[j] -= delta
            j0 = j1
            if p[j0] == 0:
                break
        while j0:
            j1 = way[j0]
            p[j0] = p[j1]
            j0 = j1
    out = [0] * n
    for j in range(1, m + 1):
        if p[j]:
            out[p[j] - 1] = j - 1
    return out


class Stop:
    """A way for ``me`` to end this turn so that the other side does not surely win the next with what is in sight."""

    def __init__(self, me: int, opens: int, ends: int):
        self.me, self.opens, self.ends = me, opens, ends
        self.foe = Exact(1 - me, 1 << 60)
        self.tried = 0
        self.short = False

    def safe(self, t: C.State, most: int = 4000) -> bool:
        if t.phase == "over":
            return t.winner == self.me
        self.foe.short = False
        return self.foe.solve(t, most) is None

    def find(self, root: C.State) -> Optional[list]:
        me, turn = self.me, root.turn
        heap: list[tuple[float, int, C.State, list]] = [(0.0, 0, root, [])]
        met = {self.key(root)}
        n = opened = 0
        while heap:
            if opened >= self.opens or self.tried >= self.ends:
                self.short = True
                return None
            _, _, s, line = heappop(heap)
            opened += 1
            who = C.to_move(s)
            assert who is not None
            if who[1] == "main":
                t = C.clone(s)
                C.do(t, ("end",))
                self.tried += 1
                if self.safe(t, 1500) and self.safe(t, 60000):
                    return line + ["end"]
                if not s.fought:
                    for sent in self.foe_waves(s):
                        if self.after_attack(s, sent):
                            return line + ["send " + x for x in sent] + ["fight", "whatever blocks", "end"]
            names: set = set()
            for m in C.moves(s):
                if m[0] in ("send", "back", "fight", "end"):
                    continue
                if m[0] in ("build", "weld", "run", "set up"):
                    same = (m[0], s.names[m[1]].name, *m[2:])
                    if same in names:
                        continue
                    names.add(same)
                t = C.clone(s)
                C.do(t, m)
                if t.phase == "over" or t.turn != turn:
                    continue
                k = self.key(t)
                if k in met:
                    continue
                met.add(k)
                n += 1
                heappush(heap, (-self.stands(t) + 0.01 * len(line), n, t, line + [" ".join(m)]))
        return None

    def foe_waves(self, s: C.State) -> list[list[str]]:
        """All, and each alone: attacks that may take down what would hit back."""
        can = [r.id for r in s.seats[self.me].floor if C.why_no_attack(s, r) is None]
        return ([can] if len(can) > 1 else []) + [[x] for x in can]

    def after_attack(self, s: C.State, sent: list[str]) -> bool:
        t = C.clone(s)
        for x in sent:
            C.do(t, ("send", x))
        C.do(t, ("fight",))
        if t.phase != "block":
            return self.closed(t)
        u = C.clone(t)
        C.do(u, ("hold",))
        if not self.closed(u):
            return False
        ex = Exact(self.me, 1)
        rows, blockers = ex.lanes(t)
        for i, blocks in enumerate(ex.answers(t, rows, blockers)):
            if i > 200:
                break
            u = C.clone(t)
            for x, b in blocks.items():
                C.do(u, ("block", b, x))
            C.do(u, ("hold",))
            if not self.closed(u):
                return False
        return True

    def closed(self, u: C.State) -> bool:
        if u.phase == "over":
            return u.winner == self.me
        if u.asks:
            return False
        C.do(u, ("end",))
        return self.safe(u)

    def key(self, s: C.State) -> tuple:
        return (key(s), s.seats[self.me].bonus)

    def stands(self, s: C.State) -> float:
        """The workshop if what stands there strikes back, and what is in the way."""
        return float(C.struck_back(s)) if s.phase == "main" and not s.asks else -5.0
