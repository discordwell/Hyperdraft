"""Finance combat for the bot: a model of the engine's combat, a block solver and an attack chooser (PLAN §1.6).

Everything but ``snapshot_of`` (and the two port helpers at the end) is a pure function over a frozen
``Snapshot``. The engine stays the authority: the model only ranks choices, and
``tests/ai/finance/test_combat_differential.py`` checks on seeded positions that ``resolve`` gives what
``finance_actions.apply`` gives.

``resolve``: the engine's combat (``FinanceCombatManager.resolve_combat_damage``)
---------------------------------------------------------------------------------
Attackers in declaration order. A blocked attacker deals its power to its blocker and the blocker its power
to the attacker; with trample, the power above the blocker's toughness also hits the defender. An unblocked
attacker deals its power to the defender's Capital. Damage is marked and persists across turns. A dealt 0 is
no damage. A hit is cut first by the Trader's own reduction (``armor``: Delta Hedger's 1 off every hit;
``guard``: Risk Manager's 1 off combat damage while it blocks), then by its Hedge N, which cuts the first hit
of a turn (``finm/cards.py``, ``_hedge_setup``). A Trader is liquidated the moment its damage reaches its
toughness: the pipeline liquidates it then, not after every fight as the combat manager's docstring says. So
an attacker that died in an earlier fight is no longer attacking when a later one hits, and Latency
Arbitrageur's "attacks alone" extra damage (``extra``) counts only the attackers still alive. A defender at
0 Capital has lost. One blocker blocks one attacker. Alpha Strike's bonus holds only for a lone attacker
(``rules.alpha_strike_bonus``, revoked on a second attacker): before the attack is declared, a Unit's
``lone_power`` is its power if it attacks alone (its bonus read once per card name on a fork, so the card's own
bonus and Direct Market Access are in it); once declared, its ``power`` already holds it. Momentum Ignition's forced attackers join
every attack (``FinanceTurnManager._attack``). The model does not see attack, block, damage or death triggers
other than these, nor a toughness that changes as a lord dies mid-combat; the differential's pool leaves out
the served Traders whose combat shows one (none today).

Values
------
A Trader is worth ``trader_value``: a body that blocks every turn is a damage soak, so its worth grows with
its power and with the toughness it has left (damage persists, so a hurt wall is worth less). Capital lost is
priced by ``capital_cost``: a point costs ``SAFE`` while the seat stays above twice its danger, ``NEAR`` while
above its danger, ``LETHAL`` below it, and losing the game costs ``LOSE``. A seat's danger is the other
seat's whole board power (its next attack, all untapped) plus the seat's own Leverage tick.

The block solver (``block_candidates``, ``best_blocks``)
--------------------------------------------------------
Ranked as ``finance.md`` §2 says a strong player blocks: survive first; never chump (a blocker that dies
while its attacker lives) out of lethal range; kill an attacker or survive its hit; block the biggest attacker
it can stop; mind the damage a wall already carries. Each fight is its own, so a block assignment's worth is
the sum of its fights' worths, with Capital priced at one rate: an assignment problem, solved exactly by the
Hungarian method (``_assign``) at each rate, chumps barred unless the defender is in lethal range. Each
assignment found is then scored whole (``block_score``: Traders' worth gained and lost, and Capital at its
true price), and the best wins; ties go to the earlier candidate. The candidates, in order: no blocks, then
the assignments of the rates ``SAFE``, ``NEAR``, ``LETHAL`` and the one that stops the most damage.

The attack chooser (``rank_attacks``)
-------------------------------------
Each attack is the defender's best blocks played out: the Traders each side loses and the hurt they take, the
Capital that gets through at the defender's price, and the crack-back: on the defender's next turn its Traders
attack into the attacker's Traders left untapped (attackers stay tapped until the attacker's own Pre-Market),
the defender's biggest getting through past one blocker each. Attackers of one profile are tried once: an
attack is a count per profile. When there are more than ``SUBSETS`` such attacks, only the attacks made of
each profile's best ``k`` (by ``lone_power`` and toughness) for every ``k``, each attacker alone, and the
attacks that leave out one profile are tried, so the 11-against-11 board answers within a second.
"""
from __future__ import annotations

import itertools
import re
from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Optional

from src.engine import finance_actions as A
from src.engine.finance_actions import FinAction
from src.engine.finance_turn import run_sync
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType

SAFE, NEAR, LETHAL = 0.5, 1.0, 3.0
"""What a point of Capital costs a seat above twice its danger, above its danger, and at or below it."""
LOSE = 1e6
SUBSETS = 256
"""The most attacks ``rank_attacks`` tries one by one (PLAN §1.6: at most 2^8)."""

_HEDGE = re.compile(r"\bHedge (\d+)\.")
# Damage a Trader's own text takes off every damage dealt to it (Delta Hedger), and off combat damage while it
# blocks (Risk Manager, whose "remove 1 damage after combat" the engine applies as that).
_ARMOR = re.compile(r"When damage is dealt to this Trader, reduce it by (\d+)")
_GUARD = re.compile(r"When this blocks, remove (\d+) damage from it after combat")
# Damage a lone attacker adds to its unblocked hit (Latency Arbitrageur).
_EXTRA = re.compile(r"When this attacks alone and deals unblocked damage, it deals (\d+) additional damage")


@dataclass(frozen=True)
class Unit:
    """One Trader in a combat, by the engine's effective numbers at the snapshot."""

    id: str
    name: str
    power: int
    toughness: int
    damage: int
    hedge: int  # damage its Hedge can still prevent this turn
    trample: bool
    lone_power: int  # its power if it attacks alone; its power once the attack is declared
    armor: int = 0  # taken off every damage dealt to it
    guard: int = 0  # taken off combat damage dealt to it while it blocks
    extra: int = 0  # added to its unblocked hit when it attacks alone

    @property
    def profile(self) -> tuple:
        return (self.power, self.lone_power, self.toughness, self.damage, self.hedge, self.trample, self.armor,
                self.guard, self.extra)


@dataclass(frozen=True)
class Snapshot:
    """A combat seen from the board: the attacking seat's Traders that attack or may, the defender's blockers,
    each seat's Capital and danger, and what the crack-back reads. Units are in the engine's order (printed
    name, then battlefield position), never by id."""

    attackers: tuple[Unit, ...]       # declared (block decision) or ready to attack (attack decision)
    forced: tuple[str, ...]           # Momentum Ignition's forced attackers, which join every attack
    blockers: tuple[Unit, ...]        # the defender's Traders that may block
    held: tuple[Unit, ...]            # the attacking seat's other untapped Traders: its blockers next turn
    crack: tuple[Unit, ...]           # the defender's Traders: its attackers next turn
    defender_life: int
    attacker_life: int
    defender_danger: int
    attacker_danger: int
    declared: bool


@dataclass(frozen=True)
class Outcome:
    """What ``resolve`` gives: who is liquidated, the damage on every Trader in the fight, the Capital that got
    through, the defender's Capital after it and whether it lost."""

    liquidated: frozenset[str]
    damage: dict[str, int]
    through: int
    defender_life: int
    defender_lost: bool


Blocks = tuple[tuple[str, str], ...]  # (blocker id, attacker id) pairs, attackers in declaration order


# ---------------------------------------------------------------------------
# The snapshot (reads the engine)
# ---------------------------------------------------------------------------

def _traders(state: Any, seat: str) -> list[str]:
    zone = state.zones["battlefield"]
    return [oid for oid in zone.objects if state.objects[oid].controller == seat
            and CardType.FIN_TRADER in state.objects[oid].characteristics.types]


def _leverage(state: Any, seat: str) -> int:
    zone = state.zones["battlefield"]
    return sum(int(state.objects[oid].state.counters.get("leverage", 0) or 0) for oid in zone.objects
               if state.objects[oid].controller == seat)


def _hedge_left(obj: Any, state: Any) -> int:
    found = _HEDGE.search(str(getattr(obj.card_def, "text", "") or ""))
    if found is None or state.turn_data.get(f"finm_hedge_used_{obj.id}_{int(state.turn_number or 0)}"):
        return 0
    return int(found.group(1))


def _text_number(pattern: re.Pattern, obj: Any) -> int:
    found = pattern.search(str(getattr(obj.card_def, "text", "") or ""))
    return int(found.group(1)) if found else 0


def _unit(state: Any, oid: str, lone_power: Optional[int] = None) -> Unit:
    obj = state.objects[oid]
    power = int(get_power(obj, state) or 0)
    return Unit(oid, obj.name, power, int(get_toughness(obj, state) or 0), int(obj.state.damage or 0),
                _hedge_left(obj, state), bool(has_ability(obj, "trample", state)),
                power if lone_power is None else lone_power, _text_number(_ARMOR, obj), _text_number(_GUARD, obj),
                _text_number(_EXTRA, obj))


_LONE_BONUS: dict[tuple[str, bool], int] = {}


def _lone_power(game: Any, seat: str, oid: str) -> int:
    """``oid``'s power once it attacks alone: its power and the bonus its attack gives it alone, read once per
    card name (with and without a Direct Market Access of its seat's, which raises a +3 to +4) on a fork, where it
    attacks alone, and kept for the process: the bonus is the card's own attack trigger."""
    from src.ai.core.fork import fork

    state = game.state
    obj = state.objects[oid]
    dma = any(getattr(state.objects[o].card_def, "_raises_alpha_strike_bonus", False)
              and state.objects[o].controller == seat for o in state.zones["battlefield"].objects)
    key = (obj.name, dma)
    if key not in _LONE_BONUS:
        copy = fork(game)
        run_sync(copy.turn_manager.finance_combat_manager.declare_attackers(seat, [oid]))
        _LONE_BONUS[key] = int(get_power(copy.state.objects[oid], copy.state) or 0) - int(get_power(obj, state) or 0)
    return int(get_power(obj, state) or 0) + _LONE_BONUS[key]


def snapshot_of(game: Any, attacking_seat: str) -> Snapshot:
    """The combat ``attacking_seat`` declares now (at its attack decision) or has declared (at the defender's
    block decision). Before the declaration, each ready Trader with Alpha Strike has its lone power (``_lone_power``) on a
    fork."""
    from src.cards.finance.fina.rules import has_alpha_strike

    state, tm = game.state, game.turn_manager
    combat = tm.finance_combat_manager
    defender = next(pid for pid in state.players if pid != attacking_seat)
    attacking = [oid for oid in tm.attacking_now(tm.fin_turn_state.attackers_declared)
                 if state.objects[oid].controller == attacking_seat]
    declared = bool(attacking)
    if declared:
        ids = A._by_name(tm, attacking)
        attackers = tuple(_unit(state, oid) for oid in ids)
        blockers = tuple(_unit(state, oid) for oid in A._by_name(tm, combat.get_legal_blockers(defender, list(ids))))
    else:
        ids = A._by_name(tm, combat.get_legal_attackers(attacking_seat))
        attackers = tuple(_unit(state, oid, _lone_power(game, attacking_seat, oid)
                                if has_alpha_strike(state.objects[oid], state) else None) for oid in ids)
        blockers = tuple(_unit(state, oid) for oid in A._by_name(tm, combat.get_legal_blockers(defender, [])))
    forced = tuple(oid for oid in state.turn_data.get("fin_forced_attackers", []) if oid in ids)
    held = tuple(_unit(state, oid) for oid in A._by_name(tm, _traders(state, attacking_seat))
                 if oid not in ids and not state.objects[oid].state.tapped)
    crack = tuple(_unit(state, oid) for oid in A._by_name(tm, _traders(state, defender)))
    power_of = lambda seat: sum(max(0, int(get_power(state.objects[o], state) or 0))  # noqa: E731
                                for o in _traders(state, seat))
    return Snapshot(attackers, forced, blockers, held, crack,
                    state.players[defender].life, state.players[attacking_seat].life,
                    power_of(attacking_seat) + _leverage(state, defender),
                    power_of(defender) + _leverage(state, attacking_seat), declared)


# ---------------------------------------------------------------------------
# The model
# ---------------------------------------------------------------------------

def _attack_power(snap: Snapshot, unit: Unit, attacking: int) -> int:
    return unit.lone_power if (attacking == 1 and not snap.declared) else unit.power


def _deal(amount: int, unit: Unit, marked: dict[str, int], hedge: dict[str, int], blocking: bool) -> None:
    if amount <= 0:
        return
    amount = max(0, amount - unit.armor - (unit.guard if blocking else 0))
    left = hedge.get(unit.id, 0) if amount > 0 else 0
    if left:
        hedge[unit.id] = 0
        amount = max(0, amount - left)
    marked[unit.id] = marked.get(unit.id, unit.damage) + amount


def resolve(snap: Snapshot, attack: tuple[str, ...], blocks: Blocks) -> Outcome:
    """The engine's combat on ``attack`` (ids, forced attackers added) with ``blocks`` (see the module docstring)."""
    units = {u.id: u for u in snap.attackers + snap.blockers}
    order = [u.id for u in snap.attackers if u.id in set(attack) | set(snap.forced)]
    blocker_of = {attacker: blocker for blocker, attacker in blocks}
    marked: dict[str, int] = {}
    hedge = {u.id: u.hedge for u in snap.attackers + snap.blockers if u.hedge}
    dead: set[str] = set()

    def deal(amount: int, unit: Unit, blocking: bool) -> None:
        _deal(amount, unit, marked, hedge, blocking)
        if unit.toughness <= 0 or marked.get(unit.id, unit.damage) >= unit.toughness:
            dead.add(unit.id)  # the pipeline liquidates a Trader the moment its damage reaches its toughness

    through = 0
    for aid in order:
        attacker = units[aid]
        power = _attack_power(snap, attacker, len(order))
        bid = blocker_of.get(aid)
        if bid is None:
            alone = sum(1 for other in order if other not in dead) == 1
            through += max(0, power) + (attacker.extra if power > 0 and alone else 0)
            continue
        blocker = units[bid]
        deal(power, blocker, True)
        deal(blocker.power, attacker, False)
        if attacker.trample and power > blocker.toughness:
            through += power - blocker.toughness
    damage = {uid: marked.get(uid, units[uid].damage) for uid in order + [b for b, _ in blocks]}
    life = snap.defender_life - through
    return Outcome(frozenset(dead), damage, through, life, life <= 0)


# ---------------------------------------------------------------------------
# Values
# ---------------------------------------------------------------------------

def trader_value(power: int, toughness: int, damage: int) -> float:
    """What a Trader on the board is worth, in Capital: a body, its power and the toughness it has left."""
    left = toughness - damage
    if left <= 0:
        return 0.0
    return 1.0 + max(0, power) + 0.5 * left


def _rate(life: int, danger: int) -> float:
    if life <= danger:
        return LETHAL
    return NEAR if life <= 2 * danger else SAFE


def capital_cost(life: int, lost: int, danger: int) -> float:
    """What losing ``lost`` Capital from ``life`` costs a seat whose danger is ``danger``."""
    if lost <= 0:
        return 0.0
    if life - lost <= 0:
        return LOSE + (lost - life)
    return sum(_rate(life - k - 1, danger) for k in range(lost))


def _value_change(units: tuple[Unit, ...], out: Outcome) -> float:
    """The change in worth of ``units`` across the fight: a liquidated one is lost, a hurt one worth less."""
    total = 0.0
    for u in units:
        if u.id not in out.damage:
            continue
        before = trader_value(u.power, u.toughness, u.damage)
        after = 0.0 if u.id in out.liquidated else trader_value(u.power, u.toughness, out.damage[u.id])
        total += after - before
    return total


def block_score(snap: Snapshot, attack: tuple[str, ...], blocks: Blocks) -> float:
    """The defender's score of ``blocks``: its Traders' change in worth, minus the attackers', minus the Capital
    lost at its price."""
    out = resolve(snap, attack, blocks)
    return (_value_change(snap.blockers, out) - _value_change(snap.attackers, out)
            - capital_cost(snap.defender_life, out.through, snap.defender_danger))


# ---------------------------------------------------------------------------
# The block solver
# ---------------------------------------------------------------------------

def _fight(snap: Snapshot, attacker: Unit, blocker: Unit, attacking: int) -> tuple[float, int, bool]:
    """One fight alone, in an attack of ``attacking`` Traders: (the defender's worth change, the Capital the
    block stops, whether it is a chump)."""
    return _fight_of(attacker, blocker, _attack_power(snap, attacker, attacking))


def _hit(amount: int, unit: Unit, blocking: bool) -> int:
    """``unit``'s damage after a hit of ``amount`` in its fight, as ``resolve`` deals it."""
    if amount <= 0:
        return unit.damage
    amount = max(0, amount - unit.armor - (unit.guard if blocking else 0))
    if amount > 0 and unit.hedge:
        amount = max(0, amount - unit.hedge)
    return unit.damage + amount


@lru_cache(maxsize=1 << 16)
def _fight_of(attacker: Unit, blocker: Unit, power: int) -> tuple[float, int, bool]:
    """``attacker`` hitting with ``power`` into ``blocker``, alone: what ``resolve`` gives one blocked fight."""
    def worth(unit: Unit, damage: int) -> float:
        dead = unit.toughness <= 0 or damage >= unit.toughness
        after = 0.0 if dead else trader_value(unit.power, unit.toughness, damage)
        return after - trader_value(unit.power, unit.toughness, unit.damage)

    blocker_damage, attacker_damage = _hit(power, blocker, True), _hit(blocker.power, attacker, False)
    attacker_dead = attacker.toughness <= 0 or attacker_damage >= attacker.toughness
    blocker_dead = blocker.toughness <= 0 or blocker_damage >= blocker.toughness
    through = power - blocker.toughness if attacker.trample and power > blocker.toughness else 0
    return (worth(blocker, blocker_damage) - worth(attacker, attacker_damage), max(0, power) - through,
            blocker_dead and not attacker_dead)


def _assign(weights: list[list[Optional[float]]]) -> list[Optional[int]]:
    """The assignment of rows to columns (each column once, a row may stay unassigned) that maximizes the sum of
    its weights; ``None`` is a barred pair and only weights above 0 are worth taking. The Hungarian method over
    rows x (columns + one "unassigned" column per row); ties go to the earlier column."""
    n, m = len(weights), len(weights[0]) if weights else 0
    if n == 0:
        return []
    width = m + n
    big = 1e9
    cost = [[(big if w is None else -w) for w in row] + [0.0] * n for row in weights]
    u, v = [0.0] * (n + 1), [0.0] * (width + 1)
    p, way = [0] * (width + 1), [0] * (width + 1)
    for i in range(1, n + 1):
        p[0], j0 = i, 0
        minv, used = [float("inf")] * (width + 1), [False] * (width + 1)
        while True:
            used[j0] = True
            i0, delta, j1 = p[j0], float("inf"), 0
            for j in range(1, width + 1):
                if not used[j]:
                    cur = cost[i0 - 1][j - 1] - u[i0] - v[j]
                    if cur < minv[j] - 1e-12:
                        minv[j], way[j] = cur, j0
                    if minv[j] < delta - 1e-12:
                        delta, j1 = minv[j], j
            for j in range(width + 1):
                if used[j]:
                    u[p[j]] += delta
                    v[j] -= delta
                else:
                    minv[j] -= delta
            j0 = j1
            if p[j0] == 0:
                break
        while j0:
            j1 = way[j0]
            p[j0] = p[j1]
            j0 = j1
    out: list[Optional[int]] = [None] * n
    for j in range(1, m + 1):
        if p[j] and weights[p[j] - 1][j - 1] is not None:
            out[p[j] - 1] = j - 1
    return out


def _solve_at(snap: Snapshot, attack: tuple[Unit, ...], fights: list[list[tuple[float, int, bool]]], rate: float,
              allow_chumps: bool) -> Blocks:
    weights = [[None if chump and not allow_chumps else worth + rate * stopped for worth, stopped, chump in row]
               for row in fights]
    picks = _assign(weights)
    return tuple((snap.blockers[j].id, a.id) for a, j in zip(attack, picks) if j is not None)


def _attacking(snap: Snapshot, attack: tuple[str, ...]) -> tuple[Unit, ...]:
    chosen = set(attack) | set(snap.forced)
    return tuple(u for u in snap.attackers if u.id in chosen)


def block_candidates(snap: Snapshot, attack: tuple[str, ...], most: int = 4) -> list[tuple[Blocks, float]]:
    """At most ``most`` distinct block assignments, best first, each with its ``block_score``; no blocks is
    always among them unless ``most`` leaves it out."""
    units = _attacking(snap, attack)
    ids = tuple(u.id for u in units)
    if not snap.blockers or not units:
        return [((), block_score(snap, ids, ()))][:most]
    fights = [[_fight(snap, a, b, len(units)) for b in snap.blockers] for a in units]
    safe = _solve_at(snap, units, fights, SAFE, False)
    nochump = resolve(snap, ids, safe)
    allow = nochump.defender_life <= snap.defender_danger
    found: list[Blocks] = [()]
    for rate, chumps in ((SAFE, False), (NEAR, allow), (LETHAL, allow), (LOSE, True)):
        blocks = safe if (rate, chumps) == (SAFE, False) else _solve_at(snap, units, fights, rate, chumps)
        if blocks not in found:
            found.append(blocks)
    scored = [(blocks, block_score(snap, ids, blocks)) for blocks in found]
    order = sorted(range(len(scored)), key=lambda k: (-scored[k][1], k))
    return [scored[k] for k in order][:most]


def best_blocks(snap: Snapshot, attack: tuple[str, ...]) -> Blocks:
    return block_candidates(snap, attack, 1)[0][0]


# ---------------------------------------------------------------------------
# The attack chooser
# ---------------------------------------------------------------------------

def _crack_back(snap: Snapshot, out: Outcome, attack: tuple[str, ...]) -> int:
    """The Capital the defender's next attack gets through: its Traders left after this fight, each blocked
    by one of the attacker's Traders left untapped, biggest first."""
    attacked = set(attack) | set(snap.forced)
    theirs = sorted((u.power for u in snap.crack if u.id not in out.liquidated and u.power > 0), reverse=True)
    mine = [u for u in snap.held] + [u for u in snap.attackers if u.id not in attacked]
    return sum(theirs[len(mine):])


def attack_score(snap: Snapshot, attack: tuple[str, ...]) -> float:
    """The attacker's score of ``attack`` against the defender's best blocks: worth changed on both sides, the
    Capital that gets through at the defender's price, less the crack-back at the attacker's price."""
    ids = tuple(u.id for u in _attacking(snap, attack))
    blocks = best_blocks(snap, ids) if ids else ()
    out = resolve(snap, ids, blocks)
    hit = capital_cost(snap.defender_life, out.through, snap.defender_danger)
    back = capital_cost(snap.attacker_life, _crack_back(snap, out, ids), snap.attacker_danger)
    return _value_change(snap.attackers, out) - _value_change(snap.blockers, out) + hit - back


def _attacks(snap: Snapshot, most: int = SUBSETS) -> list[tuple[str, ...]]:
    """The attacks tried: every count per profile when there are at most ``most``, else the bounded family of the
    module docstring. Each is the ids of its attackers in the engine's order; the forced ones join it."""
    free = [u for u in snap.attackers if u.id not in snap.forced]
    groups: dict[tuple, list[Unit]] = {}
    for u in free:
        groups.setdefault(u.profile, []).append(u)
    profiles = list(groups)
    sizes = [len(groups[p]) for p in profiles]
    total = 1
    for s in sizes:
        total *= s + 1
    if total <= most:
        counts = list(itertools.product(*(range(s + 1) for s in sizes)))
    else:
        rank = sorted(range(len(profiles)), key=lambda k: (-profiles[k][1], -profiles[k][2], k))
        counts = set()
        for k in range(len(rank) + 1):
            counts.add(tuple(sizes[i] if i in rank[:k] else 0 for i in range(len(profiles))))
            counts.add(tuple(sizes[i] if i not in rank[:k] else 0 for i in range(len(profiles))))
        for i in range(len(profiles)):
            counts.add(tuple(1 if j == i else 0 for j in range(len(profiles))))
            counts.add(tuple(0 if j == i else sizes[j] for j in range(len(profiles))))
        counts = sorted(counts)
    attacks = []
    for count in counts:
        chosen = {u.id for p, c in zip(profiles, count) for u in groups[p][:c]}
        attacks.append(tuple(u.id for u in free if u.id in chosen))
    return attacks


def rank_attacks(snap: Snapshot, most: int = SUBSETS) -> list[tuple[tuple[str, ...], float]]:
    """Every attack tried (``_attacks``), with its ``attack_score``, best first; ties go to the smaller attack,
    then the earlier one."""
    scored = [(attack, attack_score(snap, attack)) for attack in _attacks(snap, most)]
    order = sorted(range(len(scored)), key=lambda k: (-scored[k][1], len(scored[k][0]), k))
    return [scored[k] for k in order]


# ---------------------------------------------------------------------------
# The port's combat lists
# ---------------------------------------------------------------------------

def _names(game: Any, ids) -> str:
    return game.turn_manager._name(ids[0]) if ids else ""


def attack_actions(game: Any, seat: str, most: int) -> list[FinAction]:
    """No attack, then the ``most`` best attacks ``rank_attacks`` finds, as the engine's ``attack`` actions."""
    snap = snapshot_of(game, seat)
    out = [FinAction("attack", seat, label="No attack")]
    for attack, _score in rank_attacks(snap):
        if attack and len(out) <= most:
            label = f"Attack with {_names(game, attack)}" if len(attack) == 1 else f"Attack with {len(attack)} Traders"
            out.append(FinAction("attack", seat, attackers=attack, label=label))
    return out


def block_actions(game: Any, seat: str, most: int) -> list[FinAction]:
    """No blocks, then the ``most`` best assignments ``block_candidates`` finds, as the engine's ``block``
    actions (pairs in the attackers' declaration order)."""
    tm = game.turn_manager
    snap = snapshot_of(game, tm.fin_turn_state.active_player_id)
    attack = tuple(u.id for u in snap.attackers)
    out = [FinAction("block", seat, label="No blocks")]
    for blocks, _score in block_candidates(snap, attack, most + 1):
        if blocks and len(out) <= most:
            out.append(block_action(game, seat, snap, blocks))
    return out


def block_action(game: Any, seat: str, snap: Snapshot, blocks: Blocks) -> FinAction:
    order = {u.id: k for k, u in enumerate(snap.attackers)}
    pairs = tuple(sorted(((attacker, blocker) for blocker, attacker in blocks), key=lambda pair: order[pair[0]]))
    tm = game.turn_manager
    if not pairs:
        return FinAction("block", seat, label="No blocks")
    label = (f"Block {tm._name(pairs[0][0])} with {tm._name(pairs[0][1])}" if len(pairs) == 1
             else f"Block with {len(pairs)} Traders")
    return FinAction("block", seat, blocks=pairs, label=A._words(label))
