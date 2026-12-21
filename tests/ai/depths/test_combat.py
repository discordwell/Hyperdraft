"""Depths' combat model against the engine (PLAN §1.6): on seeded positions at the defender's detection
decision, for the model's best reply and three other replies, ``resolve`` gives what the engine does on a
fork: the damage each Vessel takes, the Vessels sunk, both Flagships' damage. The engine stays the
authority; ``EXCLUDED`` names the effects the model leaves out, with the positions they took out.
The solver's time per call is read on the reference machine (``tests.time_bounds``)."""
from __future__ import annotations

import random
import statistics
import time
from collections import Counter

from src.ai.core.fork import fork
from src.ai.depths import combat
from src.ai.depths.port import ENGINE_PORT, PORT, detections_action, interceptions_action
from src.ai.core.calibration import calibration, cpu_ms
from src.engine import depths_actions as A
from src.engine.types import ZoneType
from tests.test_depths_actions import PAIRINGS, new_game
from tests.time_bounds import at_reference

POSITIONS = 200
# The cards whose effects in combat the model leaves out, with why; a position holding one in play is
# left out of the comparison and counted.
EXCLUDED = {
}


def respond_positions(count: int, seed0: int = 0):
    """Random-legal games through ``ENGINE_PORT`` over the 16 pairings until ``count`` positions at a
    detection decision with a volley declared, each as (game, rng)."""
    found, seed = 0, seed0
    while found < count:
        game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
        while (d := A.decision(game)) is not None and game.state.turn_number <= 80 and found < count:
            if d.kind == A.DETECT and game.combat_manager.combat.attackers and not A._turn(game).spends:
                found += 1
                yield game, random.Random(seed * 1000 + found)
            choice = rng.choice([a for a in ENGINE_PORT.legal(game, ENGINE_PORT.decision(game)) if a.disabled_reason is None])
            assert ENGINE_PORT.apply(game, choice).ok
        seed += 1


def other_replies(snap, volley, rng: random.Random) -> list[tuple]:
    """No reply, and two random ones: a random subset of the attackers the defender can pay to detect, then
    a random legal matching of its interceptors to the detected."""
    replies = [((), ())]
    units = snap.units
    interceptors = [u for u in units.values() if u.seat == snap.defender and u.can_intercept]
    for _ in range(2):
        sonar, detections = snap.sonar, []
        for aid, _t, _b in volley:
            a = units[aid]
            if not a.detected and a.price is not None and a.price <= sonar and rng.random() < 0.6:
                detections.append(aid)
                sonar -= a.price
        seen = set(detections) | {aid for aid, _t, _b in volley if units[aid].detected}
        blocks, used = [], set()
        for shot in volley:
            if shot[0] not in seen or rng.random() < 0.3:
                continue
            legal = [i.id for i in interceptors if i.id not in used and combat.in_range(snap, i, shot)]
            if legal:
                pick = rng.choice(legal)
                used.add(pick)
                blocks.append((pick, shot[0]))
        replies.append((tuple(detections), tuple(blocks)))
    return replies


def engine_outcome(game, snap, reply) -> dict:
    """The reply applied on a fork through the port; what each unit of the snapshot took and which sank."""
    copy = fork(game)
    detections, blocks = reply
    seat = A.decision(copy).seat
    assert PORT.apply(copy, detections_action(seat, detections)).ok
    d = A.decision(copy)
    if d is not None and d.kind == A.INTERCEPT:
        assert PORT.apply(copy, interceptions_action(seat, blocks)).ok
    state = copy.state
    damage = {}
    for uid, unit in snap.units.items():
        obj = state.objects[uid]
        taken = int(obj.state.damage or 0) - (int(obj.characteristics.toughness or 0) - unit.hull)
        if taken:
            damage[uid] = taken
    sunk = frozenset(uid for uid in snap.units if state.objects[uid].zone != ZoneType.BATTLEFIELD)
    return {"damage": damage, "sunk": sunk}


def _excluded(game, snap) -> list[str]:
    return sorted({game.state.objects[uid].name for uid in snap.units} & set(EXCLUDED))


def test_resolve_equals_the_engine_on_seeded_positions():
    seen, left_out, mismatches = Counter(), Counter(), []
    for game, rng in respond_positions(POSITIONS):
        defender = A.decision(game).seat
        attacker = next(p for p in game.state.players if p != defender)
        snap = combat.snapshot_of(game, attacker)
        volley = combat.declared_volley(game)
        names = _excluded(game, snap)
        if names:
            left_out.update(names)
            continue
        for reply in [combat.best_reply(snap, volley), *other_replies(snap, volley, rng)]:
            model = combat.resolve(snap, volley, *reply)
            engine = engine_outcome(game, snap, reply)
            seen["replies"] += 1
            seen["blocked"] += bool(reply[1])
            if ({k: v for k, v in model.damage.items() if v} != engine["damage"]
                    or model.sunk != engine["sunk"]):
                mismatches.append((A.state_facts(game)["turn_number"], [game.state.objects[u].name for u, *_ in volley],
                                   reply, dict(model.damage), sorted(model.sunk), engine))
        seen["positions"] += 1
    print(f"\ncombat differential: {dict(seen)}; left out by name: {dict(left_out)}")
    assert not mismatches, mismatches[:3]
    assert seen["positions"] + sum(left_out.values()) >= POSITIONS and seen["blocked"] > 0


def test_the_solvers_time_per_call_is_recorded():
    """``best_reply`` at 100 detection positions: each call's CPU ms on the reference machine, p50 and p95."""
    times = []
    for game, _rng in respond_positions(100, seed0=40):
        defender = A.decision(game).seat
        attacker = next(p for p in game.state.players if p != defender)
        snap, volley = combat.snapshot_of(game, attacker), combat.declared_volley(game)
        cal = cpu_ms(calibration)
        start = time.thread_time()
        combat.best_reply(snap, volley)
        times.append(at_reference([(cal, (time.thread_time() - start) * 1000)]))
    q = statistics.quantiles(times, n=100)
    print(f"\nbest_reply ms on the reference machine: p50 {q[49]:.3f}, p95 {q[94]:.3f} over {len(times)} calls")
    assert q[94] < 50


def test_the_chooser_ranks_whole_volleys_quickly():
    """``rank_volleys`` at 100 attack positions of random-legal games: its CPU ms on the reference machine."""
    times, count, seed = [], 0, 60
    while count < 100:
        game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
        while (d := A.decision(game)) is not None and game.state.turn_number <= 80 and count < 100:
            if d.kind == A.ATTACK:
                snap = combat.snapshot_of(game, d.seat)
                if any(u.can_attack for u in snap.units.values()):
                    cal = cpu_ms(calibration)
                    start = time.thread_time()
                    combat.rank_volleys(snap)
                    times.append(at_reference([(cal, (time.thread_time() - start) * 1000)]))
                    count += 1
            choice = rng.choice([a for a in ENGINE_PORT.legal(game, ENGINE_PORT.decision(game)) if a.disabled_reason is None])
            assert ENGINE_PORT.apply(game, choice).ok
        seed += 1
    q = statistics.quantiles(times, n=100)
    print(f"\nrank_volleys ms on the reference machine: p50 {q[49]:.3f}, p95 {q[94]:.3f} over {len(times)} calls")
    assert q[94] < 100
