"""Combat worked out on paper: who should attack, who should block, and what is left.

A ``Unit`` is a creature as numbers; a fight between one attacker and its blockers does not depend on the others, so
an attack is a sum of fights plus what gets through to the player."""
from __future__ import annotations

from typing import Iterable, Optional, Sequence

from src.ai.draft.value import life_value, permanent_value
from src.engine import draft_core as D

FLY, REACH, FIRST, DOUBLE, DEATH, TRAMPLE, LINK, MENACE, SAFE, SHADOW, FREE, BIG, WATCH, PAST, WALL = (1 << n for n in range(15))
_BITS = {"flying": FLY, "reach": REACH, "first strike": FIRST, "double strike": DOUBLE, "deathtouch": DEATH,
         "trample": TRAMPLE, "lifelink": LINK, "menace": MENACE, "indestructible": SAFE, "shadow": SHADOW,
         "unblockable": FREE, "too big for power 2": BIG, "vigilance": WATCH, "past walls": PAST}


_ODD = FIRST | DOUBLE | DEATH       # words that make one creature against one more than a comparison


class Unit:
    __slots__ = ("id", "p", "t", "f", "worth", "hit")

    def __init__(self, g: D.Game, o: D.Obj, v: D.Seen):
        self.id, self.p, self.t = o.id, max(v.p, 0), v.t - o.dmg
        self.f = 0
        for w in v.kw:
            bit = _BITS.get(w)
            if bit is not None:
                self.f |= bit
        if o.regen:
            self.f |= SAFE
        if "Wall" in o.card.subs:
            self.f |= WALL
        self.worth = permanent_value(g, o, v)       # what its side loses when it dies
        self.hit = 0.0      # what its side gets beside the damage when it hits a player


def units(g: D.Game, ids: Iterable[str]) -> list[Unit]:
    vw = D.view(g)
    out = [Unit(g, g.obj[i], vw[i]) for i in ids if i in vw]
    if g.comes is not None:
        g.comes(g, out)
    return out


def may_block(b: Unit, a: Unit) -> bool:
    f = a.f
    if f & FREE or (f & FLY and not b.f & (FLY | REACH)) or (f & SHADOW) != (b.f & SHADOW) or (f & BIG and b.p <= 2):
        return False
    return not (f & PAST and b.f & WALL)


def fight(a: Unit, bs: tuple[Unit, ...]) -> tuple[int, bool, tuple[Unit, ...], int]:
    """One attacker against its blockers: (damage to the player, it dies, blockers that die, life it links)."""
    if not bs:
        n = a.p * (2 if a.f & DOUBLE else 1)
        return n, False, (), n if a.f & LINK else 0
    if len(bs) == 1 and not (a.f | bs[0].f) & _ODD:
        b = bs[0]
        return (max(0, a.p - b.t) if a.f & TRAMPLE else 0, b.p >= a.t and b.p > 0 and not a.f & SAFE,
                bs if a.p >= b.t and not b.f & SAFE else (), a.p if a.f & LINK else 0)
    hp = [b.t for b in bs]
    left, through, link = a.t, 0, 0
    alive = [True] * len(bs)
    a_alive = True
    order = sorted(range(len(bs)), key=lambda k: -bs[k].worth / max(1, 1 if a.f & DEATH else bs[k].t)) if len(bs) > 1 else [0]
    for first in (True, False):
        strikes = a_alive and (a.f & (FIRST | DOUBLE) if first else (not a.f & FIRST or a.f & DOUBLE))
        hits = [k for k in range(len(bs)) if alive[k] and (bs[k].f & (FIRST | DOUBLE) if first
                                                          else (not bs[k].f & FIRST or bs[k].f & DOUBLE))]
        taken = sum(bs[k].p for k in hits)
        venom = any(bs[k].f & DEATH and bs[k].p for k in hits)
        if strikes and a.p:
            n = a.p
            for k in order:
                if not alive[k]:
                    continue
                need = 1 if a.f & DEATH else hp[k]
                dealt = min(n, need)
                hp[k] -= dealt if not a.f & DEATH or not dealt else hp[k]
                n -= dealt
            if n and a.f & TRAMPLE:
                through += n
            if a.f & LINK:
                link += a.p
        if hits and not a.f & SAFE:
            left -= taken
            if left <= 0 or venom:
                a_alive = False
        for k in range(len(bs)):
            if hp[k] <= 0 and not bs[k].f & SAFE:
                alive[k] = False
    return through, not a_alive, tuple(b for k, b in enumerate(bs) if not alive[k]), link


class Clash:
    """The defender's best answer to a set of attackers."""

    __slots__ = ("cost", "through", "blocks", "link", "lost", "killed")

    def __init__(self, cost: float, through: int, blocks: tuple[tuple[str, str], ...], link: int, lost: set[str], killed: set[str]):
        self.cost, self.through, self.blocks, self.link, self.lost, self.killed = cost, through, blocks, link, lost, killed


def best_blocks(att: list[Unit], able: list[Unit], life: int, foe_life: int, known: Optional[dict] = None) -> Clash:
    """Blocks that leave the defender best off, by improving one blocker at a time from nothing blocked. ``known`` keeps
    the fights already worked out, for the next call with the same units."""
    n = len(att)
    on: list[tuple[Unit, ...]] = [()] * n
    memo: dict = {} if known is None else known
    whole, foes = life_value(life), life_value(foe_life)

    def one(k: int, bs: tuple[Unit, ...]) -> tuple[int, float, int]:
        a = att[k]
        key = (a, bs)
        got = memo.get(key)
        if got is None:
            if a.f & MENACE and len(bs) == 1:
                through, dies, dead, link = fight(a, ())
                loss = 0.05 + a.hit
            else:
                through, dies, dead, link = fight(a, bs)
                loss = -a.worth if dies else 0.0
                for b in dead:
                    loss += b.worth
                if through > 0:
                    loss += a.hit
            for b in bs:
                if b.f & LINK:
                    through -= min(b.p, a.t)
            got = memo[key] = (through, loss, link)
        return got

    lanes = [one(k, ()) for k in range(n)]      # what each attacker comes to as it is blocked now
    dmg, loss, link = sum(x[0] for x in lanes), sum(x[1] for x in lanes), sum(x[2] for x in lanes)

    def total(changed: dict[int, tuple[Unit, ...]]) -> float:
        """What the defender loses if these lanes were blocked like this."""
        d, out, li = dmg, loss, link
        for k, bs in changed.items():
            was, now = lanes[k], one(k, bs)
            d += now[0] - was[0]
            out += now[1] - was[1]
            li += now[2] - was[2]
        out += whole - life_value(life - d)
        return out + (life_value(foe_life + li) - foes if li else 0.0)

    def settle(changed: dict[int, tuple[Unit, ...]]) -> None:
        nonlocal dmg, loss, link
        for k, bs in changed.items():
            on[k], lanes[k] = bs, one(k, bs)
        dmg, loss, link = sum(x[0] for x in lanes), sum(x[1] for x in lanes), sum(x[2] for x in lanes)

    best = total({})
    options = {b.id: [k for k in range(n) if may_block(b, att[k])] for b in able}
    placed: dict[str, int] = {}
    better = True
    rounds = 0
    while better and rounds < 6:
        better, rounds = False, rounds + 1
        for b in able:
            here = placed.get(b.id)
            for k in options[b.id] + ([None] if here is not None else []):
                if k == here:
                    continue
                trial = {}
                if here is not None:
                    trial[here] = tuple(x for x in on[here] if x is not b)
                if k is not None:
                    trial[k] = on[k] + (b,)
                score = total(trial)
                if score < best - 1e-6:
                    best, better = score, True
                    settle(trial)
                    if k is None:
                        placed.pop(b.id)
                    else:
                        placed[b.id] = k
                    here = k
        # two at once on one attacker: what one blocker alone cannot stop
        free = [b for b in able if b.id not in placed]
        for i, b in enumerate(free):
            for c in free[i + 1:]:
                for k in options[b.id]:
                    if k in options[c.id] and b.id not in placed and c.id not in placed:
                        trial = {k: on[k] + (b, c)}
                        score = total(trial)
                        if score < best - 1e-6:
                            best, better = score, True
                            settle(trial)
                            placed[b.id] = placed[c.id] = k
    return Clash(cost=best, through=dmg, link=link,
                 blocks=tuple((b.id, att[k].id) for k in range(n) for b in on[k] if not (att[k].f & MENACE and len(on[k]) == 1)),
                 lost={att[k].id for k in range(n) if on[k] and fight(att[k], on[k])[1]},
                 killed={b.id for k in range(n) for b in fight(att[k], on[k])[2]})


def ready_blockers(g: D.Game, seat: int, gone: Iterable[str] = ()) -> list[Unit]:
    vw = D.view(g)
    return units(g, [o.id for o in D.creatures(g, seat) if not o.tapped and o.id not in gone
                     and "cannot block" not in vw[o.id].kw])


def next_attackers(g: D.Game, seat: int) -> list[Unit]:
    """Who of ``seat`` could attack on its next turn."""
    vw = D.view(g)
    held = {g.obj[i].att for i in g.bf if g.obj[i].card.makes == "holds"}
    return units(g, [o.id for o in D.creatures(g, seat) if not (o.tapped and ("stays tapped" in o.marks or o.id in held))
                     and "defender" not in vw[o.id].kw and vw[o.id].p > 0])


def strike(att: list[Unit], able: list[Unit], life: int, my_life: int, back: Optional[tuple] = None,
           must: Iterable[str] = (), effort: int = 40) -> tuple[float, tuple[Unit, ...], Optional[Clash]]:
    """The attack that is worth most: (points, attackers, the blocks expected). ``life`` is the defender's.
    ``back`` is (their attackers next turn, my creatures that stay home): what an attack leaves open is counted."""
    must = set(must)
    memo: dict = {}
    fights: dict = {}

    def worth(group: tuple[Unit, ...]) -> tuple[float, Optional[Clash]]:
        key = tuple(u.id for u in group)
        if key in memo:
            return memo[key]
        clash = best_blocks(list(group), able, life, my_life, fights) if group else None
        points = clash.cost if clash else 0.0
        if back is not None:
            theirs, home = back
            away = {u.id for u in group if not u.f & WATCH}
            stay = [u for u in home if u.id not in away and (clash is None or u.id not in clash.lost)]
            come = theirs if clash is None else [u for u in theirs if u.id not in clash.killed]
            left = my_life + (clash.link if clash else 0)
            if come:
                points -= reply(come, stay, left, life - (clash.through if clash else 0), fights)
            if clash and clash.blocks and (taken := taking(group, life, my_life, theirs, [u for u in home if u.id not in away], fights)) is not None:
                points = min(points, taken)
        memo[key] = points, clash
        return memo[key]

    pool = [u for u in att if u.p > 0 or u.id in must]
    base = tuple(u for u in pool if u.id in must)
    starts = [base, tuple(pool)]
    evasive = tuple(u for u in pool if u.id in must or not any(may_block(b, u) for b in able))
    if evasive not in starts:
        starts.append(evasive)
    best_score, best_group = None, base
    for start in starts:
        group, (score, _) = start, worth(start)
        moved = True
        while moved and len(memo) < effort:
            moved = False
            for u in pool:
                if u.id in must:
                    continue
                trial = tuple(x for x in pool if (x is u) != (x in group)) if u not in group else tuple(
                    x for x in group if x is not u)
                if u not in group:
                    trial = tuple(x for x in pool if x in group or x is u)
                got = worth(trial)[0]
                if got > score + 1e-6:
                    group, score, moved = trial, got, True
        if best_score is None or score > best_score + 1e-6:
            best_score, best_group = score, group
    return best_score or 0.0, best_group, worth(best_group)[1]


def taking(att: Sequence[Unit], life: int, foe_life: int, come: list[Unit], stay: list[Unit], known: Optional[dict] = None) -> Optional[float]:
    """What it costs a defender with ``life`` to block nobody and strike back with all of ``come`` at who stayed home.
    None where that cannot decide the match: the attack is deadly itself, or the strike back is too small to be."""
    hits = [fight(a, ()) for a in att]
    dmg, link = sum(h[0] for h in hits), sum(h[3] for h in hits)
    if dmg >= life or sum(u.p * (2 if u.f & DOUBLE else 1) for u in come) < foe_life + link:
        return None
    return life_value(life) - life_value(life - dmg) + sum(a.hit for a in att) - reply(come, stay, foe_life + link, life - dmg, known)


def defence(g: D.Game) -> tuple[tuple[str, str], ...]:
    """The blocks of the side that is attacked: what leaves it best off in this fight, or none at all when taking it wins
    on the way back."""
    seat, foe = 1 - g.active, g.active
    fights: dict = {}
    att = units(g, g.att)
    laid = best_blocks(att, ready_blockers(g, seat), g.life[seat], g.life[foe], fights)
    if not laid.blocks or D.check_blocks(g, laid.blocks) is not None:
        return ()
    come, home = next_attackers(g, seat), ready_blockers(g, foe)
    taken = taking(att, g.life[seat], g.life[foe], come, home, fights)
    if taken is not None:
        come, home = [u for u in come if u.id not in laid.killed], [u for u in home if u.id not in laid.lost]
        back = reply(come, home, g.life[foe] + laid.link, g.life[seat] - laid.through, fights) if come else 0.0
        if taken < laid.cost - back - 1e-6:
            return ()
    return laid.blocks


def reply(come: list[Unit], stay: list[Unit], life: int, their_life: int, known: Optional[dict] = None) -> float:
    """What their best simple attack back costs: everybody who does not die for nothing, or everybody."""
    if not stay:
        dmg = sum(u.p * (2 if u.f & DOUBLE else 1) for u in come)
        return life_value(life) - life_value(life - dmg) + sum(u.hit for u in come)
    everyone = best_blocks(come, stay, life, their_life, known)
    worst = everyone.cost
    free = [u for u in come if u.id not in everyone.lost or not any(may_block(b, u) for b in stay)]
    if free and len(free) < len(come):
        worst = max(worst, best_blocks(free, stay, life, their_life, known).cost)
    return max(0.0, worst)


def most_stopped(att: list[Unit], able: list[Unit]) -> tuple[tuple[str, str], ...]:
    """The blocks that keep the most damage from the defender, whatever they cost: (blocker, attacker) pairs."""
    kinds: dict[tuple, list[Unit]] = {}     # two alike are one choice
    for b in able:
        kinds.setdefault((b.p, b.t, b.f), []).append(b)
    best: dict[tuple, tuple[int, tuple]] = {}

    def saved(a: Unit, group: tuple) -> int:
        bs = tuple(kinds[kind][0] for kind in group)
        return fight(a, ())[0] - fight(a, bs)[0] + sum(min(b.p, a.t) for b in bs if b.f & LINK)

    def on(k: int, left: tuple) -> tuple[int, tuple]:
        """From the ``k``th attacker on, with blockers of these kinds: (damage kept off, (kinds, attacker) pairs)."""
        if k == len(att) or not left:
            return 0, ()
        if (k, left) in best:
            return best[k, left]
        a, most = att[k], on(k + 1, left)
        if len(best) < 4000:
            can = [kind for kind in left if may_block(kinds[kind][0], a)]
            # Of any length: from the ones in sight mypyc would take each group for one of a single kind.
            groups: set[tuple] = set() if a.f & MENACE else {(kind,) for kind in can}
            if a.f & (MENACE | TRAMPLE):
                groups |= {(b, c) for i, b in enumerate(can) for c in can[i + 1:]}
            if a.f & TRAMPLE and len(can) > 2:
                groups.add(tuple(can))
            for group in sorted(groups):
                rest = list(left)
                for kind in group:
                    rest.remove(kind)
                n, more = on(k + 1, tuple(rest))
                n += saved(a, group)
                if n > most[0]:
                    most = n, ((group, a.id), *more)
        best[k, left] = most
        return most

    free = {kind: list(bs) for kind, bs in kinds.items()}
    laid = on(0, tuple(sorted(kind for kind, bs in kinds.items() for _ in bs)))[1]
    return tuple((free[kind].pop().id, a) for group, a in laid for kind in group)
