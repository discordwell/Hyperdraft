"""Depths' combat as pure functions over a frozen snapshot (PLAN §1.6): the defender's exact reply and the attack chooser.

The engine stays the authority; this model only ranks choices. ``tests/ai/depths/test_combat.py`` holds
``resolve`` equal to the engine on seeded positions.

``snapshot_of(game, attacking_seat)`` reads every Vessel in play, Flagships included, at a decision: its
power and hull left (a pump triggered at declaration is in the powers once the volley is declared), band,
homing, reach, whether it may attack or intercept now, whether it is detected and its detection price.

``resolve(snapshot, volley, detections, blocks)`` is what ``DepthsCombatManager.assign_damage`` does: shots
in declaration order, each Vessel sunk as soon as its damage reaches its hull. An intercepted attacker
fires at its interceptor from its firing band, then the interceptor fires back from its own band at the
attacker's band with the power it had before, even when the shot sank it, at an attacker still in play.
An attacker whose interceptor an earlier shot sank fires at its declared target. A shot at a Vessel an
earlier shot sank deals nothing. The depth modifier: damage less the bands between firing band and target
(at least 1), none for homing. Damage is the attacker's power as the snapshot reads it.

``best_reply(snapshot, volley)``: the defender's best answer, exact: every 1:1 matching of its legal
interceptors (``intercept_refusal`` but detection: untapped, not deployed this turn, not a Flagship, its
intercept-once unused, within 1 band of the attacker's target, 2 with reach) to the attackers it can
detect within its Sonar or that are detected; the attackers it detects are those it intercepts
(detecting one it does not intercept only spends Sonar). Each matching is scored for the defender by
``exchange``. Exact up to ``EXACT`` attackers and interceptors; above, each attacker in turn takes its
best interceptor (greedy).

``rank_volleys(snapshot)``: the attack chooser. Each ready Vessel (``can_attack``) aims at an opposing
Vessel or the Flagship from the dominated firing band: the target's band when it is at or above the
Vessel's, else its own (homing: its own, the drop does not apply). A volley is built greedily, one shot
at a time, each the shot that most raises the volley's value against ``best_reply`` (less ``TAP`` for each
attacker that will be tapped on the other seat's turn), then improved by moving one shot at a time to
another target or home until nothing improves. Every volley it scored is ranked; overkill on one target is
a worse volley, not a rule. The crack-back is the evaluation's threat, which the planner adds at its
leaves.
"""
from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Optional

from src.engine import depths
from src.engine.depths_combat import attack_refusal, detection_cost, detection_refusal, is_detected
from src.engine.depths_combat import AttackerSpec
from src.engine.queries import get_power, has_ability
from src.engine.types import ZoneType

# Matchings are enumerated exactly up to this many attackers and interceptors (PLAN §1.6).
EXACT = 6
# Sonar spent on detections, in the exchange's units: a Sonar that detects nothing else this turn.
SONAR = 0.5
# What tapping a Vessel to attack costs the volley's ranking: it cannot intercept on the other seat's turn.
TAP = 0.25
# A Flagship's hull: what one point is worth at ``h`` left is ``1 + STEEP / (h * (h + 1))`` (steeper near 0);
# a sunk Flagship is lost.
STEEP = 20.0
LOST = 1000.0


@dataclass(frozen=True)
class Unit:
    """One Vessel in play as combat reads it. ``hull`` is what is left of it; ``value`` what losing it costs
    (power and printed hull); ``price`` the Sonar to detect it now, None when it cannot be detected."""

    id: str
    seat: str
    power: int
    hull: int
    band: int
    homing: bool
    reach: bool
    flagship: bool
    value: float
    can_attack: bool
    can_intercept: bool
    detected: bool
    price: Optional[int]
    tapped: bool = False
    sick: bool = False
    defender: bool = False
    intercepted: bool = False   # its intercept-once is used
    full_price: Optional[int] = None  # the price were it not detected now


@dataclass(frozen=True)
class Snapshot:
    attacker: str
    defender: str
    units: dict
    order: tuple
    sonar: int

    def flagship(self, seat: str) -> Optional[Unit]:
        return next((u for u in self.units.values() if u.flagship and u.seat == seat), None)


Shot = tuple  # (attacker id, target id, firing band value)


@dataclass(frozen=True)
class Outcome:
    damage: dict       # unit id -> damage dealt to it
    sunk: frozenset
    detected: tuple    # the attackers detected
    sonar: int         # Sonar the defender spent


def _band(obj) -> int:
    band = obj.state.depth_band
    return int(band.value) if band is not None else 0


def snapshot_of(game, attacking_seat: str) -> Snapshot:
    """Every Vessel in play at this decision, for ``attacking_seat``'s volley against the other seat."""
    state = game.state
    defender = next(pid for pid in state.players if pid != attacking_seat)
    units, order = {}, []
    for oid in state.zones["battlefield"].objects:
        obj = state.objects.get(oid)
        if obj is None or not depths.is_vessel(obj) or obj.state.depth_band is None:
            continue
        flagship = "Flagship" in obj.characteristics.subtypes
        toughness = int(obj.characteristics.toughness or 0)
        power = int(get_power(obj, state) or 0)
        sick = obj.state.summoning_sickness and not has_ability(obj, "haste", state)
        defender_kw = has_ability(obj, "defender", state)
        intercepted = bool(getattr(obj.state, "depths_intercepted", False))
        can_attack = (obj.controller == attacking_seat and not flagship and not obj.state.tapped and not sick
                      and not defender_kw and state.active_player == attacking_seat)
        can_intercept = (obj.controller == defender and not flagship and not obj.state.tapped and not sick
                         and not intercepted)
        refused = detection_refusal(obj, state) is not None
        units[oid] = Unit(
            id=oid, seat=obj.controller, power=power, hull=toughness - int(obj.state.damage or 0),
            band=_band(obj), homing="homing" in (obj.characteristics.keywords or set()),
            reach=has_ability(obj, "reach", state), flagship=flagship,
            value=0.0 if flagship else float(max(power, 0) + toughness),
            can_attack=can_attack, can_intercept=can_intercept, detected=is_detected(obj),
            price=None if refused else detection_cost(obj, state), tapped=bool(obj.state.tapped), sick=bool(sick),
            defender=defender_kw, intercepted=intercepted,
            full_price=None if refused else (depths.detection_cost(obj.state.depth_band)
                                             + has_ability(obj, "silent_running", state)
                                             + depths.detection_cost_raise(state, obj.controller)),
        )
        order.append(oid)
    return Snapshot(attacking_seat, defender, units, tuple(order), int(state.players[defender].sc))


def declared_volley(game) -> tuple:
    """The volley the engine took (``combat_manager.combat.attackers``), as shots in declaration order; an
    attacker no longer in play (Crash-Boat Pilot sacrificed as it attacks) deals nothing and is left out."""
    objects = game.state.objects
    return tuple((spec.vessel_id, spec.target_id, int(spec.firing_depth_band.value))
                 for spec in game.combat_manager.combat.attackers
                 if spec.vessel_id in objects and objects[spec.vessel_id].zone == ZoneType.BATTLEFIELD)


def next_turn(snap: Snapshot, attacker: str, sonar: int) -> Snapshot:
    """The board as ``attacker``'s next turn finds it, if nothing else moves: every Vessel of its untapped
    and ready (the Dive untaps them and ends their sickness), every Vessel of the other seat as it is
    (what attacked stays tapped, what was deployed stays sick), no Vessel detected, ``sonar`` to detect with.
    A Vessel's detection price is today's (its band and keywords)."""
    defender = next(u.seat for u in snap.units.values() if u.seat != attacker) if any(
        u.seat != attacker for u in snap.units.values()) else snap.defender
    units = {}
    for uid, u in snap.units.items():
        price = u.full_price
        if u.seat == attacker:
            units[uid] = replace(u, can_attack=not u.flagship and not u.defender, can_intercept=False,
                                 detected=False, tapped=False, sick=False, price=price)
        else:
            units[uid] = replace(u, can_attack=False, detected=False, price=price,
                                 can_intercept=not u.flagship and not u.tapped and not u.sick and not u.intercepted)
    return Snapshot(attacker, defender, units, snap.order, sonar)


def firing_band(attacker: Unit, target: Unit) -> int:
    """The dominated firing band: the target's when it is at or above the attacker's, else its own."""
    if attacker.homing:
        return attacker.band
    return target.band if target.band <= attacker.band else attacker.band


def shot_damage(power: int, homing: bool, band: int, target: Unit) -> int:
    if power <= 0:
        return 0
    diff = abs(band - target.band)
    return power if homing or diff <= 0 else max(1, power - diff)


def in_range(snap: Snapshot, interceptor: Unit, shot: Shot) -> bool:
    target = snap.units.get(shot[1])
    if target is None:
        return False
    return abs(target.band - interceptor.band) <= (2 if interceptor.reach else 1)


def resolve(snap: Snapshot, volley, detections=(), blocks=()) -> Outcome:
    """What the engine's combat does with this volley, detections and blocks (the module docstring)."""
    units = snap.units
    volley = [s for s in volley if s[0] in units]
    attacking = {s[0]: s for s in volley}
    detected, spent, budget = [], 0, snap.sonar
    for aid in sorted(set(detections), key=lambda aid: [s[0] for s in volley].index(aid) if aid in attacking else -1):
        unit = units.get(aid)
        if unit is None or aid not in attacking or unit.detected or unit.price is None or aid in detected:
            continue
        if unit.price <= budget - spent:
            spent += unit.price
            detected.append(aid)
    seen = set(detected) | {aid for aid in attacking if units[aid].detected}
    blocked, used = {}, set()
    for iid, aid in blocks:
        interceptor = units.get(iid)
        if (aid in attacking and aid in seen and aid not in blocked and iid not in used and interceptor is not None
                and interceptor.can_intercept and in_range(snap, interceptor, attacking[aid])):
            blocked[aid] = iid
            used.add(iid)
    left = {uid: u.hull for uid, u in units.items()}
    dealt: dict[str, int] = {}
    sunk: set[str] = set()

    def hit(target_id: str, amount: int) -> None:
        if amount <= 0:
            return
        dealt[target_id] = dealt.get(target_id, 0) + amount
        left[target_id] -= amount
        if left[target_id] <= 0:
            sunk.add(target_id)

    for aid, tid, band in volley:
        if aid in sunk:
            continue
        a = units[aid]
        iid = blocked.get(aid)
        if iid is not None and iid not in sunk:
            i = units[iid]
            hit(iid, shot_damage(a.power, a.homing, band, i))
            if aid not in sunk:
                hit(aid, shot_damage(i.power, i.homing, i.band, a))
            continue
        if tid in sunk or tid not in units:
            continue
        hit(tid, shot_damage(a.power, a.homing, band, units[tid]))
    return Outcome(dealt, frozenset(sunk), tuple(detected), spent)


def hull_worth(h: int) -> float:
    """A Flagship's hull of ``h`` as material: each point more worth near 0 (``STEEP``); 0 or less is lost."""
    if h <= 0:
        return -LOST
    return h - STEEP / (h + 1)


def exchange(snap: Snapshot, out: Outcome, seat: str) -> float:
    """What the combat did, for ``seat``: the material each side lost (Vessels by ``value``, each Flagship by
    ``hull_worth``) and the Sonar ``seat`` spent defending."""
    score = 0.0
    for uid in out.sunk:
        unit = snap.units[uid]
        if not unit.flagship:
            score += unit.value if unit.seat != seat else -unit.value
    for unit in snap.units.values():
        if unit.flagship and out.damage.get(unit.id):
            loss = hull_worth(unit.hull) - hull_worth(unit.hull - out.damage[unit.id])
            score += loss if unit.seat != seat else -loss
    if seat == snap.defender:
        score -= SONAR * out.sonar
    return score


def _blockable(snap: Snapshot, volley, detect: bool) -> list[tuple[Shot, list[str]]]:
    """Each attack the defender could intercept (detected, or with ``detect`` detectable within its Sonar
    alone), with its legal interceptors."""
    units = snap.units
    interceptors = [u for u in units.values() if u.seat == snap.defender and u.can_intercept]
    out = []
    for shot in volley:
        a = units.get(shot[0])
        if a is None:
            continue
        if not a.detected and (not detect or a.price is None or a.price > snap.sonar):
            continue
        legal = [i.id for i in interceptors if in_range(snap, i, shot)]
        if legal:
            out.append((shot, legal))
    return out


def best_reply(snap: Snapshot, volley, *, detect: bool = True) -> tuple[tuple, tuple]:
    """The defender's best ``(detections, blocks)`` against ``volley`` (the module docstring). With ``detect``
    false (the interception step, detection done) only the detected attackers are intercepted."""
    options = _blockable(snap, volley, detect)
    if not options:
        return (), ()
    units = snap.units
    exact = len(options) <= EXACT and len({i for _, legal in options for i in legal}) <= EXACT
    best: list = [exchange(snap, resolve(snap, volley), snap.defender), (), ()]

    def consider(blocks: list) -> None:
        detections = tuple(aid for _, aid in blocks if not units[aid].detected)
        out = resolve(snap, volley, detections, blocks)
        if len(out.detected) != len(detections):
            return  # over the Sonar
        score = exchange(snap, out, snap.defender)
        if score > best[0] + 1e-9:
            best[:] = [score, detections, tuple(blocks)]

    if exact:
        def walk(k: int, used: frozenset, blocks: list, sonar: int) -> None:
            if k == len(options):
                if blocks:
                    consider(blocks)
                return
            shot, legal = options[k]
            walk(k + 1, used, blocks, sonar)
            a = units[shot[0]]
            cost = 0 if a.detected else a.price
            if cost > sonar:
                return
            for iid in legal:
                if iid not in used:
                    walk(k + 1, used | {iid}, blocks + [(iid, shot[0])], sonar - cost)
        walk(0, frozenset(), [], snap.sonar)
    else:
        blocks: list = []
        for shot, legal in options:
            trial = [(iid, shot[0]) for iid in legal if all(iid != b[0] for b in blocks)]
            scored = []
            for pair in trial:
                detections = tuple(aid for _, aid in blocks + [pair] if not units[aid].detected)
                out = resolve(snap, volley, detections, blocks + [pair])
                if len(out.detected) == len(detections):
                    scored.append((exchange(snap, out, snap.defender), pair))
            if scored:
                score, pair = max(scored, key=lambda item: item[0])
                if score > best[0] + 1e-9:
                    blocks.append(pair)
                    best[:] = [score, tuple(aid for _, aid in blocks if not units[aid].detected), tuple(blocks)]
    return best[1], best[2]


def volley_value(snap: Snapshot, volley) -> float:
    """The volley's worth to the attacking seat against the defender's best reply, less ``TAP`` per attacker."""
    detections, blocks = best_reply(snap, volley)
    out = resolve(snap, volley, detections, blocks)
    return exchange(snap, out, snap.attacker) - TAP * len(volley)


def _options(snap: Snapshot, attacker: Unit) -> list[Shot]:
    targets = [u for uid in snap.order if (u := snap.units[uid]).seat == snap.defender]
    return [(attacker.id, t.id, firing_band(attacker, t)) for t in targets]


def rank_volleys(snap: Snapshot, limit: int = 8) -> list[tuple[tuple, float]]:
    """The best volleys the chooser met, best first, each with its value (the module docstring)."""
    attackers = [snap.units[uid] for uid in snap.order if snap.units[uid].can_attack]
    if not attackers:
        return []
    scored: dict[tuple, float] = {}

    def value(volley: tuple) -> float:
        key = tuple(sorted(volley, key=lambda s: snap.order.index(s[0])))
        if key not in scored:
            scored[key] = volley_value(snap, key)
        return scored[key]

    shots = {a.id: _options(snap, a) for a in attackers}
    volley: tuple = ()
    current = 0.0
    while True:
        using = {s[0] for s in volley}
        trials = [volley + (s,) for a in attackers if a.id not in using for s in shots[a.id]]
        if not trials:
            break
        best = max(trials, key=value)
        if value(best) <= current + 1e-9:
            break
        volley, current = best, value(best)
    improved = True
    while improved and volley:
        improved = False
        for k, shot in enumerate(volley):
            rest = volley[:k] + volley[k + 1:]
            for alt in [rest] + [rest + (s,) for s in shots[shot[0]] if s != shot]:
                if value(alt) > current + 1e-9:
                    volley, current, improved = alt, value(alt), True
                    break
            if improved:
                break
    ranked = sorted(((v, s) for v, s in scored.items() if v), key=lambda item: (-item[1], _volley_key(snap, item[0])))
    return ranked[:limit]


def _volley_key(snap: Snapshot, volley: tuple) -> tuple:
    return tuple((snap.order.index(a), snap.order.index(t), b) for a, t, b in volley)


def legal_shot(game, shot: Shot) -> bool:
    """Whether the engine takes this shot now (``attack_refusal``)."""
    band = next(b for b in depths.DepthBand if int(b.value) == shot[2])
    return attack_refusal(game.state, AttackerSpec(shot[0], shot[1], band)) is None


