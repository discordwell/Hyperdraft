"""Clankers combat as a pure model, with a block solver and an attack chooser on it (PLAN §1.6).

The snapshot (`snapshot(state)`) reads one combat from the core at an `attack`
or `block` decision. From it on, everything here is a pure function of frozen
records; the core stays the authority, and the model only ranks choices.

**The snapshot.** For each unit on either floor (a chassis or a solo part): its
owner, its effective power, the combat damage it adds as an attacker (the core's
`COMBAT_DAMAGE` bonuses), what its parts' host-attacks triggers will add if it
attacks from this decision (Foundry Bracer's power, Anvil Drone's combat damage;
read from the card data), its effective integrity and the damage marked on it,
its shield counters, each ready armor part on it in object-id order with its N
and the integrity its exhausting takes away (measured on a core clone by
exhausting the part), whether it is ready, its value, its parts, and whether
its attack locks the defender's add-ons (Containment Lance). For the
crack-back it also holds the numbers each unit will have at the next turn's
combat: with every bonus until end of turn or combat gone (`rest_*`), and for
the defender's units with every part ready again at its Boot (`boot_*`), both
read from core clones. Then each Core's integrity, and the attackers and blocks
declared so far.

**The model.** `resolve(snapshot, attackers, blocks)` gives what the core gives:
every hit is computed before any is dealt; each blocked pair trades power (an
attacker deals its power plus its combat-damage bonus), each unblocked attacker
hits the defender's Core; a hit is prevented by the target's shields first,
then by each ready armor part on it in object-id order, which exhausts as it
prevents and takes away the integrity its exhausting takes (none since the
core's row 51: an exhausted add-on keeps its bonuses, so armor never weakens its
host); a unit is destroyed when its damage reaches its integrity, and its parts
go with it. Each unit takes at most one
hit, and no FORGE or ETHOS card ties one unit's numbers to another's being
there, so each pair resolves alone; the block solver confirms its best choices
on core clones in case a card does (CLK-5's Synchronize).

**The value of a unit** is its printed cost plus its parts' costs, since the
cascade scraps the parts with it (`unit_value`; `snapshot` takes another).

**The block solver** (`rank_blocks`, `best_blocks`) enumerates the assignments
of the open attackers to the defender's ready units that are not blocking yet,
blockers of one profile (every number the model reads) tried once each per
attacker, and ranks them by, in this order:

1. survive: the defender's Core stays above 0 (if any assignment does, no lethal
   damage gets through);
2. the least value of chump blockers (a blocker destroyed while its attacker
   lives): none out of lethal range, the cheapest at lethal;
3. the most material gained by the blocks that destroy their attacker (its
   value, less the blocker's if it dies too);
4. the least Core damage plus damage marked on blockers that live
   (clankers.md §2 item 3: "Marked damage stays", "Block only to kill or to stop
   lethal"; so a block that marks as much as it saves is not made, and one whose
   shields or armor take the hit is);
5. ties to the order of the core's `declare_blocker` actions, fewest first.

Each pair resolves alone, so an assignment's numbers are sums over its pairs.
The search first tries only the pairs that can help out of lethal range (a
block that destroys its attacker for a gain, or one that marks less on its
blocker than it keeps off the Core; never a chump): adding any other pair never
ranks an assignment higher, so if the best of these survives, it is the best of
all. Otherwise every pair is tried. Both searches go depth first, the biggest
attacker first, and cut a branch whose best possible rank cannot reach the
best found; past `NODES` (20,000) nodes in one search the best found stand.

`block_solver` then applies each of the best `CONFIRM` (4) assignments to a core
clone, with the confirm, reads the combat's damage, prevent and destroyed events,
ranks them again by what the core did, and returns the best.

**The attack chooser** (`best_attack`) tries each subset of the attacker's ready
units that holds the attackers already declared (at most 256; with more units,
units of one profile are grouped and their number varies, and past 256 the
profiles from the ninth on stay home). For each it adds the host-attacks
triggers' numbers, gets the defender's best blocks from the block solver,
resolves the combat, and scores the crack-back: the defender's surviving units
all ready at its Boot (a lock keeps its add-ons exhausted) and attack the units
that stayed home; the attacker's units stay exhausted. Survival is judged
against the defender's all-in, the worst case for the attacker's Core (an
attack with more units never lets less through the attacker's best blocks).
The race score uses the defender's best counter-attack one level deep: each
subset of its units (all of them up to `COUNTERS`, 16; past it none, all-in,
all-in less each unit, and each unit alone) against the attacker's block
solver, scored by the defender's damage to the attacker's Core plus its
material, a kill first, and the best taken. Only the subsets of the best kind
below get a race score. The order of choice:

1. a subset that ends the game now;
2. subsets after which the all-in crack-back does not kill;
3. the race score (`Race`): the damage to their Core; the material swing in
   this combat, at Cleanup and in the crack-back; and the attacker's own Core
   damage, weighted more steeply near 0 (PLAN §1.5).

`Race` is a parameter of `best_attack` and `make_attack_solver`, so CLK-B2 can
pass its evaluation.

**The solvers for `PlannerBot`.** `attack_solver(world, decision, port)` and
`block_solver(world, decision, port)` read the world `planner.choose` dealt, work
out the whole declaration and return its next core step: the next declare in
the order the core lists them, or the confirm once all are declared. Each is
deterministic and draws no random number. A full declaration is cached by the
snapshot without what is declared, so the steps after the first reuse it.

**Not modeled here** (CLK-B2's): the cards the defender may play from its
hidden hand before its crack-back, plays in the attacker's Reassemble, the
deathclock tick, a draw or choice a combat trigger asks for, statics that read
a host's damage (Patient Frame, in no deck), and the defender's crack-back
beyond one level.
"""
from __future__ import annotations

import itertools
from collections import Counter
from dataclasses import dataclass, replace
from typing import Any, Callable, Iterable, Optional, Sequence

from src.ai.core.port import Action, Decision, GamePort
from src.engine import clankers_core as core

CONFIRM = 4  # the block solver's best assignments confirmed on core clones
NODES = 20_000  # the block solver's search nodes per call; past it, the best found so far stand
COUNTERS = 16  # the defender's counter-attack subsets tried whole; past it, none, all-in, all-in less one, singles
MAX_SUBSETS = 256  # PLAN §1.6
WIN = 1e9

# How often the clone confirmation changed the model's pick, since the module was loaded (read by the tests and
# the report): "decisions" confirmed, "changed" picks.
CONFIRMATIONS: Counter = Counter()


# ── the snapshot ─────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class Armor:
    """A ready armor part: it prevents up to `n` of one hit to its host, then exhausts and takes `loss` integrity."""

    part: str
    n: int
    loss: int


@dataclass(frozen=True)
class Unit:
    id: str
    owner: str
    power: int
    bonus: int  # combat damage it adds as an attacker (the core's COMBAT_DAMAGE bonuses)
    attack_power: int  # what its parts' host-attacks triggers add to its power when it attacks from here
    attack_bonus: int  # and to its combat damage
    integrity: int
    damage: int
    shields: int
    armor: tuple[Armor, ...]
    ready: bool
    value: int
    parts: tuple[str, ...]
    locks: bool  # its attack keeps the defender's add-ons exhausted at the defender's next Boot
    rest_power: int  # at the next combat, with every bonus until end of turn or combat gone
    rest_integrity: int
    rest_armor: tuple[Armor, ...]
    boot_power: int  # the same, with every part of the defender's ready again at its Boot
    boot_integrity: int
    boot_armor: tuple[Armor, ...]

    def profile(self) -> tuple:
        """Every number the model reads: two units of one profile are interchangeable."""
        return (self.owner, self.power, self.bonus, self.attack_power, self.attack_bonus, self.integrity, self.damage,
                self.shields, tuple((a.n, a.loss) for a in self.armor), self.ready, self.value, self.locks,
                self.rest_power, self.rest_integrity, tuple((a.n, a.loss) for a in self.rest_armor),
                self.boot_power, self.boot_integrity, tuple((a.n, a.loss) for a in self.boot_armor))


@dataclass(frozen=True)
class Snapshot:
    order: tuple[str, str]  # the seats, p1 first
    active: str  # the attacking seat
    phase: str  # core.ATTACK (host-attacks triggers still to come) or core.BLOCK (resolved)
    units: tuple[Unit, ...]  # every unit on either floor, in floor order, seat by seat
    cores: tuple[tuple[str, int], ...]  # (seat, Core integrity)
    attackers: tuple[str, ...]  # declared so far, in order
    blocks: tuple[tuple[str, str], ...]  # (blocker, attacker) declared so far, in order

    def unit(self, oid: str) -> Unit:
        return next(u for u in self.units if u.id == oid)

    def core_of(self, seat: str) -> int:
        return dict(self.cores)[seat]

    def other(self, seat: str) -> str:
        return self.order[1] if seat == self.order[0] else self.order[0]


def unit_value(state: core.State, oid: str) -> int:
    """A unit's printed cost plus its parts' costs."""
    return core.card_named(state.objects[oid].card).cost + sum(
        core.card_named(state.objects[p].card).cost for p in state.objects[oid].parts)


def _attack_triggers(state: core.State, oid: str) -> tuple[int, int, bool]:
    """What the unit's parts' host-attacks triggers add when it attacks: power, combat damage, a lock."""
    power = bonus = 0
    locks = False
    for pid in state.objects[oid].parts:
        for eff in core.all_effects(core.card_named(state.objects[pid].card)):
            if eff.when != core.HOST_ATTACKS:
                continue
            if eff.do == core.POWER and eff.applies == core.HOST:
                power += eff.n
            elif eff.do == core.COMBAT_DAMAGE:
                bonus += eff.n
            elif eff.do == core.LOCK_ADD_ONS:
                locks = True
    return power, bonus, locks


def _armor(state: core.State, oid: str) -> tuple[Armor, ...]:
    """The ready armor parts on a unit, in object-id order, each with what exhausting it takes from the host."""
    found = []
    for pid in sorted(state.objects[oid].parts, key=lambda p: int(p[1:])):
        part = state.objects[pid]
        if part.exhausted:
            continue
        n = sum(e.n for e in core.all_effects(core.card_named(part.card))
                if e.when == core.HOST_DAMAGED and e.do == core.ARMOR)
        if n <= 0:
            continue
        before = core.effective_integrity(state, oid)
        part.exhausted = True
        loss = before - core.effective_integrity(state, oid)
        part.exhausted = False
        found.append(Armor(pid, n, loss))
    return tuple(found)


def _units(state: core.State) -> list[str]:
    return [o for s in state.order for o in state.seats[s].floor if core.is_unit(state, o)]


def snapshot(state: core.State, value: Callable[[core.State, str], int] = unit_value) -> Snapshot:
    """The combat at the state's attack or block decision, read once from the core."""
    attacking = state.phase == core.ATTACK
    rest = core.clone(state)
    rest.temps = []
    boot = core.clone(rest)
    defender = state.order[1] if state.active == state.order[0] else state.order[0]
    for oid in boot.seats[defender].floor:
        boot.objects[oid].exhausted = False
    work = core.clone(state)  # armor is measured by exhausting a part, on copies only
    units = []
    for oid in _units(state):
        obj = state.objects[oid]
        power, bonus, locks = _attack_triggers(state, oid)
        own = obj.owner != defender
        units.append(Unit(
            id=oid, owner=obj.owner,
            power=core.effective_power(state, oid),
            bonus=sum(t.n for t in state.temps if t.obj == oid and t.stat == core.COMBAT_DAMAGE),
            attack_power=power if attacking else 0, attack_bonus=bonus if attacking else 0,
            integrity=core.effective_integrity(state, oid), damage=obj.damage,
            shields=obj.counters.get(core.COUNTER_SHIELD, 0), armor=_armor(work, oid),
            ready=not obj.exhausted, value=value(state, oid), parts=tuple(obj.parts), locks=locks,
            rest_power=core.effective_power(rest, oid), rest_integrity=core.effective_integrity(rest, oid),
            rest_armor=_armor(rest, oid),
            boot_power=core.effective_power(rest if own else boot, oid),
            boot_integrity=core.effective_integrity(rest if own else boot, oid),
            boot_armor=_armor(rest if own else boot, oid)))
    return Snapshot(order=tuple(state.order), active=state.active, phase=state.phase, units=tuple(units),
                    cores=tuple((s, state.seats[s].integrity) for s in state.order),
                    attackers=tuple(state.attackers), blocks=tuple((b, a) for a, b in state.blocks.items()))


# ── the model ────────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class Hit:
    """What one hit does to one unit, resolved alone."""

    marked: int  # damage marked
    shields: int  # shield counters used
    armor: tuple[str, ...]  # armor parts exhausted
    dies: bool


def strike(snap: Snapshot, u: Unit) -> int:
    """What an attacking unit deals: its power and combat-damage bonus, plus its host-attacks triggers' still to come."""
    return u.power + u.bonus + u.attack_power + u.attack_bonus


def take(u: Unit, amount: int, *, armor: Optional[Sequence[Armor]] = None, integrity: Optional[int] = None,
         shields: Optional[int] = None) -> Hit:
    """One hit of `amount` to `u`: shields first, then each ready armor part in object-id order."""
    armor = u.armor if armor is None else armor
    integrity = u.integrity if integrity is None else integrity
    shields = u.shields if shields is None else shields
    if amount <= 0:
        return Hit(0, 0, (), u.damage >= integrity)
    stop = min(shields, amount)
    left = amount - stop
    used, loss = [], 0
    for a in armor:
        if left <= 0:
            break
        left -= min(a.n, left)
        used.append(a.part)
        loss += a.loss
    return Hit(left, stop, tuple(used), u.damage + left >= integrity - loss)


@dataclass(frozen=True)
class CombatResult:
    destroyed: frozenset[str]  # units destroyed and the parts that went with them
    damage: tuple[tuple[str, int], ...]  # (unit, its damage after) for every unit that lives, by id
    armor: frozenset[str]  # armor parts exhausted
    shields: tuple[tuple[str, int], ...]  # (unit, shield counters used), by id
    cores: tuple[tuple[str, int], ...]  # (seat, Core integrity after)
    over: bool


def resolve(snap: Snapshot, attackers: Iterable[str], blocks: Iterable[tuple[str, str]]) -> CombatResult:
    """The combat's result: `blocks` are (blocker, attacker) pairs, at most one per attacker and per blocker."""
    attackers = list(attackers)
    blocker_of = {a: b for b, a in blocks}
    units = {u.id: u for u in snap.units}
    defender = snap.other(snap.active)
    hits: dict[str, Hit] = {}
    to_core = 0
    for a in attackers:
        ua = units[a]
        b = blocker_of.get(a)
        if b is None:
            to_core += max(0, strike(snap, ua))
            continue
        ub = units[b]
        hits[b] = take(ub, strike(snap, ua))
        hits[a] = take(ua, ub.power)
    return _result(snap, units, hits, {defender: to_core})


def _result(snap: Snapshot, units: dict[str, Unit], hits: dict[str, Hit], to_core: dict[str, int]) -> CombatResult:
    destroyed: set[str] = set()
    for oid, h in hits.items():
        if h.dies:
            destroyed.add(oid)
            destroyed.update(units[oid].parts)
    cores = tuple((s, h - to_core.get(s, 0)) for s, h in snap.cores)
    return CombatResult(
        destroyed=frozenset(destroyed),
        damage=tuple(sorted((u.id, u.damage + (hits[u.id].marked if u.id in hits else 0))
                            for u in snap.units if u.id not in destroyed)),
        armor=frozenset(p for h in hits.values() for p in h.armor),
        shields=tuple(sorted((oid, h.shields) for oid, h in hits.items() if h.shields)),
        cores=cores, over=any(h <= 0 for _, h in cores))


def core_result(before: core.State, after: core.State, events: Iterable[dict]) -> CombatResult:
    """The same record read from what the core did: its damage, prevent and destroyed events and the state after."""
    events = list(events)
    destroyed = frozenset(e["obj"] for e in events if e["kind"] == "destroyed")
    shields: Counter = Counter()
    armor = set()
    for e in events:
        if e["kind"] == "prevent":
            if e["by"] == core.COUNTER_SHIELD:
                shields[e["target"]] += e["amount"]
            else:
                armor.add(e["obj"])
    return CombatResult(
        destroyed=destroyed,
        damage=tuple(sorted((o, after.objects[o].damage) for o in _units(before) if o not in destroyed)),
        armor=frozenset(armor), shields=tuple(sorted(shields.items())),
        cores=tuple((s, after.seats[s].integrity) for s in after.order), over=after.result is not None)


# ── the block solver ─────────────────────────────────────────────────────────


@dataclass(frozen=True)
class BlockScore:
    survives: bool
    chump: int  # value of blockers destroyed while their attacker lives
    gain: int  # value of attackers destroyed by blocks, less blockers that died with them
    cost: int  # Core damage plus damage marked on blockers that live
    through: int  # Core damage



def block_score(snap: Snapshot, seat: str, result: CombatResult, blocks: Sequence[tuple[str, str]]) -> BlockScore:
    """The block solver's rules read from a combat's result, for the defending `seat`."""
    units = {u.id: u for u in snap.units}
    chump = gain = wear = 0
    after = dict(result.damage)
    for b, a in blocks:
        a_dies, b_dies = a in result.destroyed, b in result.destroyed
        if b_dies and not a_dies:
            chump += units[b].value
        if a_dies:
            gain += units[a].value - (units[b].value if b_dies else 0)
        if not b_dies:
            wear += after[b] - units[b].damage
    through = snap.core_of(seat) - dict(result.cores)[seat]
    return BlockScore(dict(result.cores)[seat] > 0, chump, gain, through + wear, through)


@dataclass(frozen=True)
class Ranked:
    blocks: tuple[tuple[str, str], ...]  # the whole assignment: declared and new, (blocker, attacker)
    score: BlockScore
    order: tuple[int, ...]  # the places of its new declares in the core's list


def _open(snap: Snapshot, seat: str) -> tuple[list[str], list[Unit]]:
    blocked = {a for _, a in snap.blocks}
    blocking = {b for b, _ in snap.blocks}
    attackers = [a for a in snap.attackers if a not in blocked]
    blockers = [u for u in snap.units if u.owner == seat and u.ready and u.id not in blocking]
    return attackers, blockers


@dataclass(frozen=True)
class _Pair:
    """One attacker against one blocker, resolved alone: what it adds to the block solver's sums."""

    chump: int  # the blocker's value, if it dies and the attacker lives
    gain: int  # the attacker's value, less the blocker's if it dies too, if the attacker dies
    wear: int  # damage marked on the blocker, if it lives


def _pair(snap: Snapshot, ua: Unit, ub: Unit) -> _Pair:
    hb, ha = take(ub, strike(snap, ua)), take(ua, ub.power)
    return _Pair(ub.value if hb.dies and not ha.dies else 0,
                 (ua.value - (ub.value if hb.dies else 0)) if ha.dies else 0,
                 0 if hb.dies else hb.marked)


def rank_blocks(snap: Snapshot, seat: str, top: int = CONFIRM) -> list[Ranked]:
    """The best `top` assignments, best first, by the block solver's rules on the model (module docstring).

    Each pair resolves alone, so an assignment's numbers are sums over its pairs and its unblocked attackers. The
    search first tries only the pairs that can help out of lethal range: a block that destroys its attacker for a
    gain, or one that marks less on its blocker than it keeps off the Core, never a chump. Adding any other pair to
    an assignment never ranks it higher, so if the best of these survives it is the best of all. Otherwise every
    pair is tried. Both searches are depth first, the biggest attacker first, and cut a branch whose best possible
    rank cannot reach the `top` found so far; past `NODES` nodes the best found so far stand."""
    attackers, blockers = _open(snap, seat)
    units = {u.id: u for u in snap.units}
    fixed = [_pair(snap, units[a], units[b]) for b, a in snap.blocks]
    base = (sum(p.chump for p in fixed), sum(p.gain for p in fixed), sum(p.wear for p in fixed))
    strikes = {a: max(0, strike(snap, units[a])) for a in attackers}
    pairs = {(u.id, a): _pair(snap, units[a], u) for u in blockers for a in attackers}
    index = {key: i for i, key in enumerate((u.id, a) for u in blockers for a in attackers)}
    useful = {k: p for k, p in pairs.items()
              if p.chump == 0 and (p.gain > 0 or (p.gain == 0 and strikes[k[1]] > p.wear))}
    h = snap.core_of(seat)
    found = _search(attackers, blockers, strikes, useful, h, base, index, top)
    if not found or found[0][0][0]:  # the best of the helpful pairs does not survive: try every pair
        found = _search(attackers, blockers, strikes, pairs, h, base, index, top)
    return [Ranked(snap.blocks + new, score, key[-1]) for key, new, score in found]


def _search(attackers: Sequence[str], blockers: Sequence[Unit], strikes: dict[str, int],
            pairs: dict[tuple[str, str], _Pair], h: int, base: tuple[int, int, int],
            index: dict[tuple[str, str], int], top: int) -> list[tuple[tuple, tuple, BlockScore]]:
    order = sorted(attackers, key=lambda a: -strikes[a])
    n = len(order)
    options = {a: [u for u in blockers if (u.id, a) in pairs] for a in order}
    gain_rest, cost_rest = [0] * (n + 1), [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        a = order[i]
        got = [pairs[(u.id, a)] for u in options[a]]
        gain_rest[i] = gain_rest[i + 1] + max([0] + [p.gain for p in got])
        cost_rest[i] = cost_rest[i + 1] + min([strikes[a]] + [p.wear for p in got])
    best: list[tuple[tuple, tuple, BlockScore]] = []
    nodes = 0

    def dfs(i: int, used: frozenset[str], chump: int, gain: int, wear: int, through: int, new: tuple) -> None:
        nonlocal nodes
        nodes += 1
        if nodes > NODES:
            return
        if i == n:
            score = BlockScore(h - through > 0, chump, gain, through + wear, through)
            key = (not score.survives, chump, -gain, through + wear, len(new), tuple(sorted(index[p] for p in new)))
            if len(best) < top or key < best[-1][0]:
                best.append((key, new, score))
                best.sort(key=lambda x: x[0])
                del best[top:]
            return
        if len(best) == top:
            rest = sorted(strikes[a] for a in order[i:])
            forced = sum(rest[:max(0, len(rest) - (len(blockers) - len(used)))])
            bound = (not h - through - forced > 0, chump, -(gain + gain_rest[i]), through + wear + cost_rest[i])
            if bound > best[-1][0][:4]:
                return
        a = order[i]
        choices: list[tuple[tuple, Optional[str], Optional[_Pair]]] = [((0, 0, 0), None, None)]
        tried = set()
        for u in options[a]:
            if u.id in used or u.profile() in tried:
                continue
            tried.add(u.profile())
            p = pairs[(u.id, a)]
            choices.append(((p.chump, -p.gain, p.wear - strikes[a]), u.id, p))
        choices.sort(key=lambda c: c[0])
        for _, b, p in choices:
            if b is None:
                dfs(i + 1, used, chump, gain, wear, through + strikes[a], new)
            else:
                dfs(i + 1, used | {b}, chump + p.chump, gain + p.gain, wear + p.wear, through, new + ((b, a),))

    dfs(0, frozenset(), *base, 0, ())
    return best


def _rank_key(r: Ranked) -> tuple:
    """Ascending: survives first, then the least chump value, the most gain, the least cost, the fewest declares."""
    s = r.score
    return (not s.survives, s.chump, -s.gain, s.cost, len(r.order), r.order)


def best_blocks(snap: Snapshot, seat: str) -> tuple[tuple[str, str], ...]:
    """The model's best whole assignment for the defending `seat`, declared blocks included."""
    found = rank_blocks(snap, seat, top=1)
    return found[0].blocks if found else snap.blocks


# ── the attack chooser ───────────────────────────────────────────────────────


@dataclass(frozen=True)
class Line:
    """What one attack and its crack-back come to, for the race score."""

    dealt: int  # damage to their Core in this combat
    material: int  # value of their units destroyed, less yours, in this combat, at Cleanup and in the crack-back
    life_before: int  # your Core now
    life_after: int  # your Core after the crack-back
    their_life: int  # their Core after this combat


def harmonic(n: int) -> float:
    return sum(1 / k for k in range(1, n + 1))


@dataclass(frozen=True)
class Race:
    """The attack chooser's race score (PLAN §1.5): damage dealt, the material swing, and your Core with a steeper
    weight near 0. A point of your Core at integrity h costs `1 + life_k / h` points of damage dealt: with the
    default 4, twice as much at 4 or less, where one unblocked chassis of the starter decks (4 to 7 power) ends
    the game, five times at 1, and about one far from 0. One point of unit value (compute) is one point."""

    damage: float = 1.0
    material: float = 1.0
    life_k: float = 4.0

    def life(self, h: int) -> float:
        return h + self.life_k * harmonic(max(h, 0))

    def __call__(self, line: Line) -> float:
        return (self.damage * line.dealt + self.material * line.material
                - (self.life(line.life_before) - self.life(max(line.life_after, 0))))


RACE = Race()


@dataclass(frozen=True)
class Scored:
    attackers: tuple[str, ...]  # the whole attack, in the core's order
    wins: bool  # it ends the game now
    survives: bool  # the all-in crack-back does not kill
    race: Optional[float]  # None when a subset of a better kind exists and this one was not scored
    line: Optional[Line]
    blocks: tuple[tuple[str, str], ...]  # the defender's blocks the model expects
    counter: tuple[str, ...]  # the defender's best counter-attack the model expects


def _groups(units: Sequence[Unit]) -> list[list[Unit]]:
    groups: dict[tuple, list[Unit]] = {}
    for u in units:
        groups.setdefault(u.profile(), []).append(u)
    return list(groups.values())


def _subsets(units: Sequence[Unit], fixed: Sequence[str], cap: int) -> list[tuple[str, ...]]:
    """The subsets of `units` that hold every `fixed` id, at most `cap`: each other unit in or out; past `cap`, units
    of one profile grouped by how many of them go; past that too, each profile all or none, strongest first, and
    the profiles past the eighth stay home."""
    free = [u for u in units if u.id not in fixed]
    if 2 ** len(free) <= cap:
        return [tuple(fixed) + tuple(u.id for u, go in zip(free, bits) if go)
                for bits in itertools.product((False, True), repeat=len(free))]
    groups = sorted(_groups(free), key=lambda g: -(g[0].power + g[0].bonus + g[0].attack_power + g[0].attack_bonus))
    if _count(groups) <= cap:
        options = [range(len(g) + 1) for g in groups]
    else:
        groups = groups[:max(1, cap.bit_length() - 1)]
        options = [(0, len(g)) for g in groups]
    return [tuple(fixed) + tuple(u.id for g, n in zip(groups, counts) for u in g[:n])
            for counts in itertools.product(*options)]


def _count(groups: Sequence[Sequence[Unit]]) -> int:
    n = 1
    for g in groups:
        n *= len(g) + 1
    return n


def _crack_back(snap: Snapshot, seat: str, attackers: Sequence[str], result: CombatResult) -> tuple[Snapshot, int]:
    """The defender's next attack as a snapshot: its surviving units ready, numbers for the next turn; the
    attacker's units that stayed home as blockers. Also the material lost at Cleanup (theirs less yours)."""
    defender = snap.other(seat)
    locked = any(snap.unit(a).locks for a in attackers)
    damage = dict(result.damage)
    units, material = [], 0
    for u in snap.units:
        if u.id in result.destroyed:
            continue
        if u.owner == defender:
            if locked:  # its add-ons stay exhausted, armor used in this combat included
                gone = [a for a in u.rest_armor if a.part in result.armor]
                power, integrity = u.rest_power, u.rest_integrity - sum(a.loss for a in gone)
                armor = tuple(a for a in u.rest_armor if a.part not in result.armor)
            else:
                power, integrity, armor = u.boot_power, u.boot_integrity, u.boot_armor
            ready = True
        else:
            power, integrity, armor = u.rest_power, u.rest_integrity, u.rest_armor
            ready = u.ready and u.id not in attackers
        used = sum(a.loss for a in u.rest_armor if a.part in result.armor)
        if damage[u.id] >= u.rest_integrity - used:  # its bonuses until end of turn end at Cleanup
            material += u.value if u.owner == defender else -u.value
            continue
        units.append(replace(u, power=power, bonus=0, integrity=integrity, armor=armor, damage=damage[u.id],
                             shields=u.shields - dict(result.shields).get(u.id, 0), ready=ready))
    after = Snapshot(order=snap.order, active=defender, phase=core.ATTACK, units=tuple(units),
                     cores=result.cores, attackers=(), blocks=())
    return after, material


def _material(snap: Snapshot, result: CombatResult, seat: str) -> int:
    """Value of the other seat's units destroyed, less `seat`'s."""
    return sum((-u.value if u.owner == seat else u.value) for u in snap.units if u.id in result.destroyed)


def _counter_subsets(theirs: Sequence[Unit]) -> list[tuple[str, ...]]:
    """The defender's counter-attacks tried: every subset of its units, or past `COUNTERS` none, all-in, all-in less
    each unit and each unit alone."""
    ids = tuple(u.id for u in theirs)
    if 2 ** len(ids) <= COUNTERS:
        return [tuple(i for i, go in zip(ids, bits) if go) for bits in itertools.product((False, True), repeat=len(ids))]
    found = [(), ids] + [tuple(i for i in ids if i != one) for one in ids] + [(one,) for one in ids]
    return list(dict.fromkeys(found))


def _strike_back(after: Snapshot, seat: str, attack: tuple[str, ...]) -> CombatResult:
    snap = replace(after, attackers=attack)
    return resolve(snap, attack, best_blocks(snap, seat) if attack else ())


def _counter(after: Snapshot, seat: str) -> tuple[tuple[str, ...], CombatResult]:
    """The defender's best counter-attack, one level deep, against `seat`'s block solver: its damage to `seat`'s
    Core plus its material, a kill first; ties to the fewer attackers."""
    defender = after.active
    best: Optional[tuple] = None
    for attack in _counter_subsets([u for u in after.units if u.owner == defender]):
        result = _strike_back(after, seat, attack)
        h = dict(result.cores)[seat]
        score = WIN if h <= 0 else (after.core_of(seat) - h) + _material(after, result, defender)
        if best is None or (score, -len(attack)) > best[0]:
            best = ((score, -len(attack)), attack, result)
    return best[1], best[2]


@dataclass(frozen=True)
class _Combat:
    attackers: tuple[str, ...]
    blocks: tuple[tuple[str, str], ...]
    result: CombatResult
    wins: bool
    survives: bool
    after: Optional[Snapshot]
    cleanup: int


def _combat(snap: Snapshot, seat: str, attackers: tuple[str, ...]) -> _Combat:
    """One attack against the defender's best blocks, and whether the all-in crack-back would kill."""
    defender = snap.other(seat)
    blocks = best_blocks(replace(snap, attackers=attackers, blocks=()), defender) if attackers else ()
    result = resolve(snap, attackers, blocks)
    if dict(result.cores)[defender] <= 0:
        return _Combat(attackers, blocks, result, True, True, None, 0)
    after, cleanup = _crack_back(snap, seat, attackers, result)
    all_in = tuple(u.id for u in after.units if u.owner == defender)
    survives = dict(_strike_back(after, seat, all_in).cores)[seat] > 0
    return _Combat(attackers, blocks, result, False, survives, after, cleanup)


def _scored(snap: Snapshot, seat: str, c: _Combat, race: Race) -> Scored:
    if c.wins:
        return Scored(c.attackers, True, True, WIN, None, c.blocks, ())
    defender = snap.other(seat)
    counter, counter_result = _counter(c.after, seat)
    line = Line(dealt=snap.core_of(defender) - dict(c.result.cores)[defender],
                material=_material(snap, c.result, seat) + c.cleanup + _material(c.after, counter_result, seat),
                life_before=snap.core_of(seat), life_after=dict(counter_result.cores)[seat],
                their_life=dict(c.result.cores)[defender])
    return Scored(c.attackers, False, c.survives, race(line), line, c.blocks, counter)


def score_attack(snap: Snapshot, seat: str, attackers: Sequence[str], race: Race = RACE) -> Scored:
    """One attack subset, scored as the module docstring says."""
    return _scored(snap, seat, _combat(snap, seat, tuple(attackers)), race)


def rank_attacks(snap: Snapshot, seat: str, race: Race = RACE, *, every: bool = False) -> list[Scored]:
    """The attack subsets that hold the declared attackers, best first; ties to fewer attackers, then core order.
    Only the subsets of the best kind (winning now, else surviving the all-in, else the rest) get a race score
    unless `every` is set; the others carry None."""
    ready = [u for u in snap.units if u.owner == seat and u.ready]
    place = {u.id: i for i, u in enumerate(ready)}
    combats = [_combat(snap, seat, _in_order(s, place)) for s in _subsets(ready, snap.attackers, MAX_SUBSETS)]
    kind = max((c.wins, c.survives) for c in combats)
    scored = [_scored(snap, seat, c, race) if every or (c.wins, c.survives) == kind
              else Scored(c.attackers, c.wins, c.survives, None, None, c.blocks, ()) for c in combats]
    return sorted(scored, key=lambda s: (not s.wins, not s.survives, float("inf") if s.race is None else -s.race,
                                         len(s.attackers), tuple(place[a] for a in s.attackers)))


def _in_order(ids: Iterable[str], place: dict[str, int]) -> tuple[str, ...]:
    return tuple(sorted(set(ids), key=place.__getitem__))


def best_attack(snap: Snapshot, seat: str, race: Race = RACE) -> Scored:
    return rank_attacks(snap, seat, race)[0]


# ── the solvers PlannerBot takes ─────────────────────────────────────────────

_CACHE: dict[Any, Any] = {}
_CACHE_LIMIT = 512


def _store(key: Any, plan: Any) -> None:
    """Keep a whole declaration made with nothing declared yet, so the later steps of the same declaration reuse it."""
    if len(_CACHE) >= _CACHE_LIMIT:
        _CACHE.clear()
    _CACHE[key] = plan


def make_attack_solver(race: Race = RACE) -> Callable[[Any, Decision, GamePort], Action]:
    def attack_solver(world: Any, decision: Decision, port: GamePort) -> Action:
        snap = snapshot(world.state)
        key = ("attack", replace(snap, attackers=()), decision.seat, race)
        plan = _CACHE.get(key)
        if plan is None or not set(snap.attackers) <= set(plan.attackers):
            plan = best_attack(snap, decision.seat, race)
            if not snap.attackers:
                _store(key, plan)
        actions = port.legal(world, decision)
        for a in actions:  # a unit the core will not let attack (CLK-6's "can't attack", the attack tax) is passed
            if a.kind == "declare_attacker" and a.disabled_reason is None and a.source in plan.attackers \
                    and a.source not in snap.attackers:
                return a
        return next(a for a in actions if a.kind == "confirm_attack")
    return attack_solver


attack_solver = make_attack_solver()


def confirm_blocks(state: core.State, snap: Snapshot, seat: str, candidates: Sequence[Ranked]) -> Ranked:
    """The best of `candidates` by what the core does with each, on a clone; ties keep the model's order."""
    best = None
    for rank, cand in enumerate(candidates):
        copy = core.clone(state)
        events = []
        for b, a in cand.blocks:
            if state.blocks.get(a) == b:
                continue
            step = core.apply(copy, core.Action(f"declare_blocker {b} >{a}", "", "declare_blocker"))
            assert step.ok, step.reason
        step = core.apply(copy, core.Action("confirm_blocks", "", "confirm_blocks"))
        assert step.ok, step.reason
        events += step.events
        score = block_score(snap, seat, core_result(state, copy, events), cand.blocks)
        key = (_rank_key(Ranked(cand.blocks, score, cand.order)), rank)
        if best is None or key < best[0]:
            best = (key, cand)
    CONFIRMATIONS["decisions"] += 1
    CONFIRMATIONS["changed"] += best[1] is not candidates[0]
    return best[1]


def block_solver(world: Any, decision: Decision, port: GamePort) -> Action:
    state = world.state
    snap = snapshot(state)
    free = replace(snap, blocks=())
    seat = decision.seat

    def solve(s: Snapshot) -> tuple[tuple[str, str], ...]:
        return confirm_blocks(state, s, seat, rank_blocks(s, seat, top=CONFIRM)).blocks

    key = ("block", free, seat)
    plan = _CACHE.get(key)
    if plan is None or not set(snap.blocks) <= set(plan):
        plan = solve(snap)
        if not snap.blocks:
            _store(key, plan)
    actions = port.legal(world, decision)
    for a in actions:
        if a.kind == "declare_blocker" and (a.source, a.targets[0]) in plan and (a.source, a.targets[0]) not in \
                snap.blocks:
            return a
    return next(a for a in actions if a.kind == "confirm_blocks")
