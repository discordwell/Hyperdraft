"""LAB ONLY. Whether the side to move wins this turn whatever is hidden and whatever the other side answers: an exact and/or search (df-pn).
Unknown dark shapes are blanks; what one is gets chosen by the adversary the moment it matters, among the cards that fit it."""
from __future__ import annotations
from typing import Any, Optional
from src.engine.depths_core import (BOAT, MINE, CRUSH, DEPTHS, FLAG_IDS, SURFACE, Boat, Card, Held, Move, Sea, do, moves)

INF = 1000000
END = Move("end")
NOTHING = Card("?", "blank", 99, 99)
FINDERS = ("Periscope Sweep", "Sea Scout", "Star Shell", "Dawn Sortie")


def fits(card: Card, shape: Boat, paid: tuple) -> bool:
    return (card.kind == BOAT or card.kind == MINE) and (card.torpedoes, card.sonar) == paid and card.top <= shape.depth <= card.floor \
        and not card.shows and card.hull > shape.damage


class Judge:
    """One turn of ``att``. ``eye``: whose knowledge counts. When eye == att the other side's shapes are chosen against it; when eye is the
    defender, the attacker's unknown shapes only lie there and its hand is blank."""

    def __init__(self, sea: Sea, att: int, eye: int, budget: int, bound: bool = True):
        self.att, self.eye, self.budget, self.nodes = att, eye, budget, 0
        self.bound = bound
        self.table: dict[Any, tuple[int, int]] = {}
        self.blank: dict[str, Card] = {}
        self.root = self.blind(sea)

    def blind(self, sea: Sea) -> Sea:
        s = sea.copy()
        eye, other = self.eye, 1 - self.eye
        s.sides[eye].library = [Held("?e%d" % i, NOTHING) for i in range(len(s.sides[eye].library))]
        theirs = s.sides[other]
        shapes = [b for b in s.boats.values() if b.side == other and not b.known]
        pool = sorted([h.card for h in theirs.library] + [h.card for h in theirs.hand] + [b.card for b in shapes], key=lambda c: c.name)
        for b in shapes:
            paid = (b.card.torpedoes, b.card.sonar)
            may = [c for c in pool if fits(c, b, paid)]
            guards = any([c.kind == BOAT and "aircraft" not in c.keys for c in may])
            if self.att == eye:
                card = Card("?%d/%d" % paid, BOAT if guards else MINE, paid[0], paid[1], power=0, hull=99, top=b.depth, floor=b.depth)
            else:
                card = Card("?%d/%d" % paid, BOAT if all([c.kind == BOAT for c in may]) else MINE, paid[0], paid[1], power=-99, hull=99, top=b.depth, floor=b.depth)
            b.card, b.extra = card, 0
            self.blank[b.id] = card
        if self.att == eye:
            theirs.library = [Held("?p%d" % i, c) for i, c in enumerate(pool)]
            theirs.hand = []
        else:
            theirs.library = [Held("?p%d" % i, NOTHING) for i in range(len(theirs.library))]
            theirs.hand = [Held("?h%d" % i, NOTHING) for i in range(len(theirs.hand))]
        s._gather_auras()
        return s

    # ---- hidden shapes
    def unknown(self, sea: Sea) -> list[Boat]:
        return [b for b in sea.boats.values() if b.card.name[0] == "?"]

    def guesses(self, sea: Sea, id_: str, only_guards: bool = False, only_visitor: bool = False) -> list[Sea]:
        """The worlds in which the shape is each card it may be."""
        shape = sea.boats[id_]
        side = sea.sides[shape.side]
        pool = [h.card for h in side.library] + [h.card for h in side.hand]
        paid = (shape.card.torpedoes, shape.card.sonar)
        out: list[Sea] = []
        met: set[str] = set()
        for card in pool:
            if card.name in met or not fits(card, shape, paid):
                continue
            met.add(card.name)
            if only_guards and (card.kind != BOAT or "aircraft" in card.keys):
                continue
            if only_visitor and "visitor" not in card.on:
                continue
            left = pool[:]
            left.remove(card)
            ok = True
            for other in self.unknown(sea):
                if other.id != id_ and not any([fits(c, other, (other.card.torpedoes, other.card.sonar)) for c in left]):
                    ok = False
            if not ok:
                continue
            w = sea.copy()
            b = w.boats[id_]
            b.card = card
            b.extra = (sea.turn - b.since + 1) // 2 if card.kind == BOAT and "secret" in card.keys else 0
            ws = w.sides[b.side]
            ws.library, ws.hand = [Held("?p%d" % i, c) for i, c in enumerate(left)], []
            out.append(w)
        return out

    def cover(self, sea: Sea) -> Sea:
        """Shapes that were guessed and are still not known are blanks again."""
        for id_, card in self.blank.items():
            b = sea.boats.get(id_)
            if b is not None and not b.known and b.card.name[0] != "?":
                side = sea.sides[b.side]
                side.library = [Held("?p%d" % i, c) for i, c in enumerate(sorted([h.card for h in side.library] + [h.card for h in side.hand] + [b.card], key=lambda c: c.name))]
                side.hand = []
                b.card, b.extra = card, 0
        return sea

    def touched(self, before: Sea, after: Sea) -> list[str]:
        out: list[str] = []
        for b in self.unknown(before):
            a = after.boats.get(b.id)
            if a is None or a.damage != b.damage or a.known or a.found != b.found:
                out.append(b.id)
        return out

    def visited(self, before: Sea, after: Sea) -> list[str]:
        shapes = self.unknown(before)
        if not shapes:
            return []
        out: list[str] = []
        for b in after.boats.values():
            if b.side == self.att and (b.id not in before.boats or before.boats[b.id].depth != b.depth):
                for u in shapes:
                    if u.depth == b.depth and u.id not in out:
                        out.append(u.id)
        return out

    def outcomes(self, sea: Sea, move: Move) -> list[Sea]:
        """Every position that may come of the move."""
        after = sea.copy()
        do(after, move)
        worlds = [after]
        if self.blank and self.att == self.eye:
            ids = self.touched(sea, after)
            guests = [i for i in self.visited(sea, after) if i not in ids]
            if ids or guests:
                befores = [sea]
                for id_ in ids:
                    befores = [w for b in befores for w in self.guesses(b, id_)]
                full = befores[:]
                for id_ in guests:
                    full += [w for b in befores for w in self.guesses(b, id_, only_visitor=True)]
                worlds = []
                for w in full:
                    a = w.copy()
                    do(a, move)
                    worlds.append(a)
        out: list[Sea] = []
        for w in worlds:
            self.answers(w, out)
        return [self.cover(w) for w in out]

    def answers(self, sea: Sea, out: list[Sea]) -> None:
        if sea.shot is None or sea.winner is not None:
            out.append(sea)
            return
        for m in moves(sea):
            if m.kind == "guard" and sea.boats[m.source].card.name[0] == "?":
                for w in self.guesses(sea, m.source, only_guards=True):
                    do(w, m)
                    out.append(w)
                continue
            a = sea.copy()
            do(a, m)
            if a.shot is not None:
                self.answers(a, out)
            else:
                out.append(a)

    # ---- the search
    def key(self, sea: Sea) -> tuple:
        side = sea.sides[self.att]
        return (tuple(sorted([(b.side, b.card.name, b.depth, b.damage, b.found, b.known, b.loaded, b.moved, b.fresh, b.extra) for b in sea.boats.values()])),
                side.torpedoes, side.sonar, sea.sides[1 - self.att].sonar, side.shots, side.unanswerable, sea.light, sea.lit, sea.cold,
                tuple(sorted([h.card.name for h in side.hand])), tuple(sorted([h.card.name for h in side.standing])), len(side.wreck))

    def likely(self, sea: Sea, m: Move) -> tuple:
        def like(i: Any) -> Any:
            b = sea.boats.get(i)
            return i if b is None else (b.side, b.card.name, b.depth, b.damage, b.found, b.known, b.loaded, b.moved, b.fresh, b.extra)
        src: Any = like(m.source)
        if src == m.source:
            for h in sea.sides[self.att].hand:
                if h.id == m.source:
                    src = h.card.name
        return (m.kind, src, tuple([like(t) for t in m.targets]), m.depth, m.dark)

    def able(self, sea: Sea) -> list[Move]:
        met: set[Any] = set()
        out: list[Move] = []
        for m in moves(sea):
            if m.kind == "end":
                continue
            b = sea.boats.get(m.source)
            if b is not None and b.card.name[0] == "?":
                continue
            k = self.likely(sea, m)
            if k not in met:
                met.add(k)
                out.append(m)
        return out

    def ends(self, sea: Sea) -> bool:
        """Whether ending the turn now wins."""
        if not any(["end" in h.card.on for h in sea.sides[self.att].standing]):
            return False
        a = sea.copy()
        do(a, END)
        return a.winner == self.att

    def first(self, sea: Sea) -> tuple[int, int]:
        """pn, dn of a position not looked into."""
        if sea.winner is not None:
            return (0, INF) if sea.winner == self.att else (INF, 0)
        if self.ends(sea):
            return (0, INF)
        need = sea.boats[FLAG_IDS[1 - self.att]].left
        if self.bound and most(sea, self.att) < need:
            return (INF, 0)
        return (1 + max(0, need - soon(sea, self.att)), 1)

    def look(self, sea: Sea) -> Optional[bool]:
        pn, dn = self.first(sea)
        if pn == 0 or dn == 0:
            return pn == 0
        k = self.key(sea)
        self.table[k] = (pn, dn)
        while pn != 0 and dn != 0 and self.nodes < self.budget:
            pn, dn = self.mid(sea, k, INF, INF, 0)
        return True if pn == 0 else False if dn == 0 else None

    def children(self, sea: Sea) -> list[tuple[Move, list[tuple[Any, Sea]]]]:
        out: list[tuple[Move, list[tuple[Any, Sea]]]] = []
        for m in self.able(sea):
            pack: list[tuple[Any, Sea]] = []
            lost = False
            seen: set[Any] = set()
            for a in self.outcomes(sea, m):
                k = self.key(a) if a.winner is None else a.winner
                if k in seen:
                    continue
                seen.add(k)
                got = self.table.get(k)
                if got is None:
                    got = self.first(a)
                    self.table[k] = got
                if got[1] == 0:
                    lost = True
                    break
                if got[0] != 0:
                    pack.append((k, a))
            if not lost:
                out.append((m, pack))
                if not pack:
                    return [(m, pack)]
        return out

    def mid(self, sea: Sea, k: Any, thp: int, thd: int, depth: int) -> tuple[int, int]:
        self.nodes += 1
        kids = self.children(sea)
        while True:
            pn, pn2, dn, open_ = INF, INF, 0, 0
            best = -1
            for i in range(len(kids)):
                pack = kids[i][1]
                p, d, n = 0, INF, 0
                for ck, _ in pack:
                    cp, cd = self.table[ck]
                    if cp == 0:
                        continue
                    n += 1
                    if cp > p:
                        p = cp
                    if cd < d:
                        d = cd
                if n > 1 and p < INF:
                    p += n - 1
                if d == 0:
                    p = INF
                if p < pn:
                    pn2, pn, best = pn, p, i
                elif p < pn2:
                    pn2 = p
                if d > 0:
                    open_ += 1
                    if d > dn:
                        dn = d
            if pn == 0:
                dn = INF
            elif pn >= INF:
                pn, dn = INF, 0
            else:
                dn = min(INF - 1, dn + open_ - 1)
            self.table[k] = (pn, dn)
            if pn >= thp or dn >= thd or pn == 0 or dn == 0 or self.nodes >= self.budget:
                return pn, dn
            pack = kids[best][1]
            low, low2, at, n = INF + 1, INF + 1, -1, 0
            for j in range(len(pack)):
                cp, cd = self.table[pack[j][0]]
                if cp == 0:
                    continue
                n += 1
                if cd < low:
                    low2, low, at = low, cd, j
                elif cd < low2:
                    low2 = cd
            ck, child = pack[at]
            self.mid(child, ck, min(thp, pn2 + 1 + pn2 // 4) - (n - 1), min(thd - open_ + 1, low2 + 1), depth + 1)

    def plan(self, sea: Sea) -> Optional[Move]:
        """After a proof: the move that wins from here (END when ending does)."""
        if self.ends(sea):
            return END
        for m in self.able(sea):
            ok = True
            for a in self.outcomes(sea, m):
                if a.winner is not None:
                    if a.winner != self.att:
                        ok = False
                    continue
                if self.ends(a):
                    continue
                if self.table.get(self.key(a), (1, 1))[0] != 0:
                    ok = False
                    break
            if ok:
                return m
        return None


def shot_list(sea: Sea, me: int, now: bool) -> tuple[list[tuple[int, bool]], int]:
    """(damage at the enemy Flagship without what earlier shots add, Pack?) of each boat that could fire, at its best depth."""
    flag = sea.boats[FLAG_IDS[1 - me]]
    names = [h.card.name for h in sea.sides[me].hand]
    unlight = "Cold Layer" in names or "Nightfall" in names
    out: list[tuple[int, bool]] = []
    more = 0
    blow = "Emergency Blow" in names
    order = names.count("Dive Order")
    leaders = sum([1 for b in sea.boats.values() if b.side == me and b.card.name == "Pack Leader"]) + (0 if now else names.count("Pack Leader"))
    for b in sea.boats.values():
        if b.side != me or b.card.kind != BOAT or b.card.name[0] == "?":
            continue
        card = b.card
        if now:
            if b.loaded and (not b.fresh or "quick" in card.keys):
                out.append((max(0, sea.reach(b, flag.depth)), "pack" in card.keys))
            continue
        depths = [b.depth]
        if not b.fresh and not b.moved:
            if b.depth > card.top:
                depths.append(b.depth - 1)
            if b.depth < card.floor:
                depths.append(b.depth + 1)
        if blow and card.top == SURFACE:
            depths.append(SURFACE)
        for _ in range(order):
            depths += [min(card.floor, d + 1) for d in depths]
        w = -9
        for d in depths:
            p = card.power + b.extra
            if "raider" in card.keys and d == SURFACE:
                p += 2
            if "pressure" in card.keys:
                p += d
            if unlight or "Whisper Below" in names or (not sea.lit[me][d] and (not b.found or d > b.depth)):
                if "ambush" in card.keys:
                    p += 2
                if not b.is_flag and sea.boats[FLAG_IDS[me]].card.name == "Flagship Umbra":
                    p += 2
            p += leaders - (1 if card.name == "Pack Leader" else 0)
            if "drone" in card.keys:
                p += air(sea, me, names)
            at = p - (0 if "homing" in card.keys else abs(d - flag.depth))
            if card.name == "Hammerhead":
                at = p
            if card.name == "Triton":
                at = max(at, 2)
            w = max(w, at)
        quick = not b.fresh or "quick" in card.keys
        n = 1 if b.loaded and quick else 0
        if card.name == "Shadow Vector" and quick and not b.moved and b.depth > card.top:
            n += 1
        if quick:
            n += names.count("Wolf Admiral")
        if card.name == "The Ace" and quick:
            more += sum([1 for o in sea.boats.values() if o.side != me]) * (n + 1)
        for _ in range(n):
            out.append((w, "pack" in card.keys))
        if n == 0 and quick:
            out.append((-w - 100, "pack" in card.keys))  # only when it is loaded again
    return out, more


def air(sea: Sea, me: int, names: list[str]) -> int:
    light = sea.light + names.count("Dawn Sortie")
    boats = [b.card.name for b in sea.boats.values() if b.side == me]
    return boats.count("Fleet Carrier") + names.count("Fleet Carrier") + light * (boats.count("Fleet Admiral") + names.count("Fleet Admiral"))


def soon(sea: Sea, me: int) -> int:
    """About the damage its loaded boats do to the enemy Flagship from where they lie."""
    shots, _ = shot_list(sea, me, True)
    n = sea.sides[me].shots
    total = 0
    for w, pack in sorted(shots, key=lambda s: s[1]):
        if w > 0:
            total += w + (n if pack else 0)
            n += 1
    flag = sea.boats[FLAG_IDS[1 - me]]
    if not sea.seen(flag):
        total -= 2
    return total


def most(sea: Sea, me: int) -> int:
    """More damage to the enemy Flagship than this cannot be done this turn."""
    flag, side = sea.boats[FLAG_IDS[1 - me]], sea.sides[me]
    boats = [b for b in sea.boats.values() if b.side == me and b.card.name[0] != "?"]
    names = [h.card.name for h in side.hand if h.card.kind != "blank"]
    torpedoes = side.torpedoes + 2 * names.count("Resupply Run") + sum([4 if b.card.name == "Pressure Probe" else 3 if b.card.name == "Old Campaigner" else 1 if "drone" in b.card.keys else 0 for b in boats])
    names = [h.card.name for h in side.hand if h.card.kind != "blank" and h.card.torpedoes <= torpedoes and h.card.sonar <= side.sonar]
    cards = [h.card for h in side.hand if h.card.kind != "blank" and h.card.torpedoes <= torpedoes and h.card.sonar <= side.sonar]
    seen = sea.seen(flag)
    sight = seen or side.sonar >= sea.price(flag) or any([n in FINDERS for n in names])
    total = 0
    if sight or any([b.card.name in ("Triton", "Hammerhead") for b in boats]):
        listed, more = shot_list(sea, me, False)
        shots = [s for s in listed if s[0] > -50]
        again = [(-w - 100, p) for w, p in listed if w <= -50]
        loads = names.count("Quick Reload") + names.count("Emergency Blow")
        for c in cards:
            if c.kind == BOAT and "quick" in c.keys:
                best = c.power + sum([1 for b in boats if b.card.name == "Pack Leader"]) - (0 if c.top <= flag.depth <= c.floor else 1)
                shots.append((best, "pack" in c.keys))
        drones = 3 * names.count("Drone Swarm") + 2 * names.count("Fleet Carrier")
        for _ in range(drones):
            shots.append((1 + air(sea, me, names), False))
        if loads:
            pool = sorted(shots + again, key=lambda s: -s[0])
            top = pool[0][0] if pool else 0
            packs = any([p for _, p in pool])
            shots = shots + [(top, packs)] * loads
        n = side.shots + len(shots) + more
        total += len(shots) * side.shots * names.count('Wolfpack Doctrine')
        doctrine = sum([1 for h in side.standing if "all pack" in h.card.keys]) + names.count("Wolfpack Doctrine")
        packs_ = sorted([w for w, p in shots if p], reverse=True)
        plain = sorted([w for w, p in shots if not p], reverse=True)
        at = n - 1
        for w in packs_:
            total += max(0, w + at * (1 + doctrine))
            at -= 1
        for w in plain:
            total += max(0, w + at * doctrine)
            at -= 1
        total += 4 * names.count("Heavy Torpedo") + (4 * names.count("Ditching Run") if len(boats) > 1 or cards else 0)
        if not seen:
            total += 2 * sum([1 for b in boats if b.card.name == "Hunter-Killer"]) + 2 * names.count("Hunter-Killer")
    if flag.depth > SURFACE:
        total += 3 * names.count("Charge Pattern")
    if "Implosion" in names:
        total += max([0] + [b.left for b in boats if not b.is_flag and b.card.floor == CRUSH] + [c.hull for c in cards if c.kind == BOAT and c.floor == CRUSH])
    twin = 1 + sum([1 for h in side.standing if "dive twice" in h.card.keys]) + names.count("Twin Screws")
    order = names.count("Dive Order")
    crush = sum([1 for h in side.standing if "free dives" in h.card.keys]) + names.count("Crush-Depth Doctrine")
    for b in boats:
        dives = min(b.card.floor - b.depth + (1 if order or "Emergency Blow" in names else 0), (0 if b.moved or b.fresh else 1) + order)
        if b.card.kind != BOAT or dives <= 0:
            continue
        total += dives * crush
        if b.card.name == "Black Demon":
            total += dives * 3 * twin
    if order:
        for c in cards:
            if c.kind == BOAT:
                total += order * (crush + (3 * twin if c.name == "Black Demon" else 0))
    black = sum([1 for h in side.standing if h.card.name == "Black Sea Doctrine"]) + names.count("Black Sea Doctrine")
    if black:
        total += black * (sum([1 for b in sea.boats.values() if b.side == me and b.card.kind == BOAT]) + sum([1 for c in cards if c.kind == BOAT]))
    return total
