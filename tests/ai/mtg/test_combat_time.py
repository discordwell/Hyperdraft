"""``best_attack`` answers within PLAN §1.4's 1 s at p95 on the reference machine (MTG-11 step 2).

The positions are the worst case MTG-10 timed (its report, "Step 8: time"): 8 creatures that can
attack and a planeswalker of the defender's against 6 blockers, both lives drawn from 1 to 20, the
creatures drawn as the differential's synthetic ones are (power 0-6, toughness 1-6, each keyword at
12%, defender, "can't block" and unblockable at 5% each, damage marked on 30%). Each call starts with a
cold fight cache and is read on the reference machine through ``tests.time_bounds.Meter`` (its CPU time
converted by a calibration taken right before it). p95 of 30 calls is the second largest.
"""
from __future__ import annotations

import math
import random

from src.ai.mtg import combat
from src.ai.mtg.combat import KEYWORDS, Snapshot, Unit, plan_attack
from tests.time_bounds import Meter

POSITIONS = range(30)
LIMIT_MS = 1000.0


def _unit(rng: random.Random, uid: str, seat: str, attacker: bool) -> Unit:
    toughness = rng.randint(1, 6)
    keywords = {k for k in sorted(KEYWORDS - {"cant_be_blocked"}) if rng.random() < 0.12}
    defender, cant_block, unblockable = (rng.random() < 0.05 for _ in range(3))
    if unblockable:
        keywords.add("cant_be_blocked")
    power = rng.randint(0, 6)
    return Unit(uid, seat, power, toughness, rng.randint(0, toughness - 1) if rng.random() < 0.3 else 0,
                frozenset(keywords), can_attack=attacker, can_block=not cant_block,
                value=rng.randint(0, 6) + power + toughness, attacks_next_turn=not defender)


def timing_snapshot(seed: int) -> Snapshot:
    """8 creatures of the attacker's that can attack, 6 of the defender's, a planeswalker of the defender's."""
    rng = random.Random(seed)
    units = [_unit(rng, f"a{i}", "A", True) for i in range(8)] + [_unit(rng, f"d{i}", "D", False) for i in range(6)]
    return Snapshot("A", "D", tuple(units), (("A", rng.randint(1, 20)), ("D", rng.randint(1, 20))),
                    (("pw", "D", rng.randint(1, 6)),))


def reference_ms(snapshot: Snapshot) -> float:
    combat._fight.cache_clear()
    meter = Meter()
    with meter.part():
        plan_attack(snapshot)
    return meter.reference_ms


def p95(times: list[float]) -> float:
    return sorted(times)[math.ceil(0.95 * len(times)) - 1]


def test_best_attack_with_eight_attackers_and_a_planeswalker_answers_within_a_second_at_p95():
    times = [reference_ms(timing_snapshot(seed)) for seed in POSITIONS]
    assert p95(times) < LIMIT_MS, sorted(round(t) for t in times)


def test_with_no_work_after_the_empty_attack_the_plan_is_the_empty_attack_and_says_so():
    snapshot = timing_snapshot(0)
    plan = plan_attack(snapshot, work=0)
    assert plan.attacks == () and plan.budget_out and plan.solved == 1


def test_the_budget_keeps_a_lethal_attack_it_meets_first():
    """Attacks are tried in ceiling order, so one that wins through every block is solved before the budget binds."""
    units = [Unit("a", "A", 3, 3, 0, frozenset({"cant_be_blocked"}), True, True, 6.0),
             Unit("b", "A", 1, 1, 0, frozenset(), True, True, 2.0),
             Unit("d", "D", 1, 1, 0, frozenset(), False, True, 2.0)]
    snapshot = Snapshot("A", "D", tuple(units), (("A", 20), ("D", 3)))
    plan = plan_attack(snapshot, work=1)
    assert ("a", "D") in plan.attacks and plan.value == combat.WIN
