"""The combat model's solvers and score, on pure snapshots (MTG-10 steps 1, 4, 5 and 6).

The block solver and the attack chooser prune (dominated groups, symmetric units, a
bound, alpha-beta cutoffs). Under the default score, which is monotone and zero-sum,
the pruning must not change what they find: a brute-force search over every legal
assignment, with only the plan's rules (no chump out of reach; the crack-back
at the player), finds the same score with as few creatures.
"""
from __future__ import annotations

import itertools
import math
import random

import pytest

from src.ai.mtg import combat
from src.ai.mtg.combat import (
    IN_REACH,
    KEYWORDS,
    WIN,
    Outcome,
    Snapshot,
    Unit,
    _next_turn,
    attack_is_legal,
    attack_targets,
    blocks_are_legal,
    default_score,
    life_value,
    may_block,
    plan_attack,
    plan_blocks,
    resolve,
    snapshot_of,
)
from src.ai.mtg.worth import NOTES, unit_value
from src.cards import ALL_CARDS
from src.engine import Game
from src.engine.types import ZoneType


def unit(uid: str, seat: str, power: int, toughness: int, *keywords: str, mv: int = 0, damage: int = 0,
         attack: bool = True, block: bool = True) -> Unit:
    return Unit(uid, seat, power, toughness, damage, frozenset(keywords), attack, block, mv + power + toughness)


def snap(units, life=(20, 20), walkers=()) -> Snapshot:
    return Snapshot("A", "D", tuple(units), (("A", life[0]), ("D", life[1])), tuple(walkers))


# ---------------------------------------------------------------------------
# A brute-force reference
# ---------------------------------------------------------------------------

def _in_reach(snapshot: Snapshot, attacks) -> bool:
    reach = sum(max(0, snapshot.by_id[a].power) * (2 if "double_strike" in snapshot.by_id[a].keywords else 1)
                for a, t in attacks if t == snapshot.defender)
    return reach >= dict(snapshot.life)[snapshot.defender] - IN_REACH


def _chump_targets(snapshot: Snapshot, attacks) -> set:
    """The targets whose attackers a chump may block: every one when they could leave the player in reach,
    else each planeswalker the attackers at it could take to 0 loyalty."""
    if _in_reach(snapshot, attacks):
        return {t for _a, t in attacks}
    loyalty = {pw: loy for pw, _seat, loy in snapshot.planeswalkers}
    reach = {}
    for a, t in attacks:
        unit = snapshot.by_id[a]
        reach[t] = reach.get(t, 0) + max(0, unit.power) * (2 if "double_strike" in unit.keywords else 1)
    return {t for t, dealt in reach.items() if t in loyalty and dealt >= loyalty[t]}


def _chumped_outside(snapshot: Snapshot, attacks, outcome: Outcome, blocks) -> bool:
    """A chump on an attacker whose target allows none."""
    allowed, target = _chump_targets(snapshot, attacks), dict(attacks)
    return any(b in outcome.dead and a not in outcome.dead and target[a] not in allowed for b, a in blocks)


def reference_blocks(snapshot: Snapshot, attacks, score=default_score):
    """(best score for the defender, blockers used): every legal assignment in every order."""
    targets = set(attack_targets(snapshot))
    attackers = [a for a, t in attacks if t in targets]
    blockers = [u.id for u in snapshot.units if u.seat == snapshot.defender and u.can_block]
    best = None
    for choice in itertools.product([None, *attackers], repeat=len(blockers)):
        groups = {a: [b for b, c in zip(blockers, choice) if c == a] for a in attackers}
        for orders in itertools.product(*(itertools.permutations(g) for g in groups.values())):
            blocks = tuple((b, a) for a, order in zip(groups, orders) for b in order)
            if not blocks_are_legal(snapshot, attacks, blocks):
                continue
            outcome = resolve(snapshot, attacks, blocks)
            if _chumped_outside(snapshot, attacks, outcome, blocks):
                continue
            key = (score(outcome, snapshot.defender), -len(blocks))
            if best is None or key[0] > best[0] + 1e-9 or (math.isclose(key[0], best[0]) and key[1] > best[1]):
                best = key
    return best[0], -best[1]


def reference_attack(snapshot: Snapshot, score=default_score):
    """(best value for the attacker, creatures sent): every attack, the defender's best blocks or none,
    then every crack-back at the player against the attacker's best blocks."""
    able = [u.id for u in snapshot.units if u.seat == snapshot.attacker and u.can_attack]
    targets = attack_targets(snapshot)
    best = None
    for where in itertools.product([None, *targets], repeat=len(able)):
        attacks = tuple((a, t) for a, t in zip(able, where) if t is not None)
        reply = plan_blocks(snapshot, attacks, score)
        value = score(reply.outcome, snapshot.attacker)
        for outcome in (reply.outcome, resolve(snapshot, attacks, ())):
            if reply.outcome.lost or outcome.lost:
                continue
            nxt = _next_turn(snapshot, attacks, outcome)
            value = min(value, score(outcome, snapshot.attacker))
            theirs = [u.id for u in nxt.units if u.seat == nxt.attacker and u.can_attack]
            for size in range(len(theirs) + 1):
                for chosen in itertools.combinations(theirs, size):
                    crack = tuple((c, nxt.defender) for c in chosen)
                    value = min(value, plan_blocks(nxt, crack, score).score)
        if best is None or value > best[0] + 1e-9 or (math.isclose(value, best[0]) and len(attacks) < best[1]):
            best = (value, len(attacks))
    return best


def _random_unit(rng: random.Random, uid: str, seat: str) -> Unit:
    toughness = rng.randint(1, 5)
    keywords = [k for k in sorted(KEYWORDS) if rng.random() < 0.15]
    return unit(uid, seat, rng.randint(0, 5), toughness, *keywords, mv=rng.randint(0, 5),
                damage=rng.randint(0, toughness - 1) if rng.random() < 0.2 else 0,
                attack=rng.random() < 0.85, block=rng.random() < 0.85)


def _random_snapshot(seed: int, most: int) -> Snapshot:
    rng = random.Random(seed)
    units = [_random_unit(rng, f"a{i}", "A") for i in range(rng.randint(0, most))]
    units += [_random_unit(rng, f"d{i}", "D") for i in range(rng.randint(0, most))]
    rng.shuffle(units)
    walkers = (("pw", "D", rng.randint(1, 5)),) if rng.random() < 0.3 else ()
    return snap(units, (rng.randint(1, 20), rng.randint(1, 20)), walkers)


def test_a_chump_saves_a_planeswalker_the_attack_would_kill_out_of_lethal_range():
    """A 5/5 at a 5-loyalty planeswalker, the defender at 20 with a 1/1: chumping keeps the
    planeswalker, which the score prefers. The chump rule counted only the attackers on the
    player, so no chump was tried and the planeswalker died (MTG-10's verifier)."""
    snapshot = snap([unit("a1", "A", 5, 5), unit("d1", "D", 1, 1)], walkers=(("pw", "D", 5),))
    plan = plan_blocks(snapshot, (("a1", "pw"),))
    assert plan.blocks == (("d1", "a1"),)
    assert "pw" not in plan.outcome.dead
    assert plan.score == pytest.approx(reference_blocks(snapshot, (("a1", "pw"),))[0], abs=1e-9)
    # A planeswalker the attack cannot kill is not chumped for.
    calm = snap([unit("a1", "A", 4, 4), unit("d1", "D", 1, 1)], walkers=(("pw", "D", 5),))
    assert plan_blocks(calm, (("a1", "pw"),)).blocks == ()


@pytest.mark.parametrize("seed", range(150))
def test_best_blocks_scores_as_well_as_every_legal_assignment_with_as_few_blockers(seed):
    snapshot = _random_snapshot(seed, 4)
    rng = random.Random(seed + 10_000)
    targets = attack_targets(snapshot)
    attacks = tuple((u.id, rng.choice(targets)) for u in snapshot.units
                    if u.seat == "A" and u.can_attack and rng.random() < 0.8)
    plan = plan_blocks(snapshot, attacks)
    assert blocks_are_legal(snapshot, attacks, plan.blocks)
    assert plan.outcome == resolve(snapshot, attacks, plan.blocks)
    assert not _chumped_outside(snapshot, attacks, plan.outcome, plan.blocks)
    score, used = reference_blocks(snapshot, attacks)
    assert plan.score == pytest.approx(score, abs=1e-9) and len(plan.blocks) == used


@pytest.mark.parametrize("seed", range(150))
def test_the_bound_prunes_nothing_best_blocks_needs(seed, monkeypatch):
    """The ordered search with its bound, which only large searches use, forced on every one."""
    monkeypatch.setattr(combat, "_SMALL_SEARCH", 0)
    test_best_blocks_scores_as_well_as_every_legal_assignment_with_as_few_blockers(seed)


@pytest.mark.parametrize("seed", range(60))
def test_best_attack_values_as_the_unpruned_search_does_with_as_few_creatures(seed):
    snapshot = _random_snapshot(seed, 3)
    plan = plan_attack(snapshot)
    assert attack_is_legal(snapshot, plan.attacks)
    value, size = reference_attack(snapshot)
    assert plan.value == pytest.approx(value, abs=1e-9) and len(plan.attacks) == size


# ---------------------------------------------------------------------------
# The solvers' rules
# ---------------------------------------------------------------------------

def test_a_crack_back_at_a_planeswalker_the_attack_left_unguarded_lowers_the_attacks_value():
    """The attacker's 2/2 could hit for 2, but tapped it leaves its 1-loyalty planeswalker to the defender's 1/1,
    which cannot block and attacks next turn: the crack-back goes at the planeswalker, and staying home wins."""
    units = [unit("a", "A", 2, 2), unit("d", "D", 1, 1, block=False)]
    guarded = snap(units, walkers=(("pw", "A", 1),))
    attack = (("a", "D"),)
    reply = plan_blocks(guarded, attack)
    found = combat._crack_back(_next_turn(guarded, attack, reply.outcome), default_score, None,
                               default_score(reply.outcome, "A"))
    assert found is not None and found[1] == (("d", "pw"),)
    assert found[0] < default_score(reply.outcome, "A")
    assert plan_attack(guarded).attacks == ()
    assert plan_attack(snap(units)).attacks == attack  # with no planeswalker to guard, the 2/2 attacks


def test_past_six_attackers_the_six_most_dangerous_are_solved_and_the_cut_is_reported():
    attackers = [unit(f"a{i}", "A", i + 1, 9) for i in range(8)]
    plan = plan_blocks(snap(attackers + [unit("wall", "D", 0, 9)], life=(20, 40)), tuple((a.id, "D") for a in attackers))
    assert plan.cut
    assert plan.blocks == (("wall", "a7"),)


def test_past_eight_attackers_the_eight_with_most_power_may_attack_and_the_rest_stay_home():
    attackers = [unit(f"a{i}", "A", i + 1, 2) for i in range(10)]
    plan = plan_attack(snap(attackers, life=(20, 100)))
    assert plan.held == ("a0", "a1")
    assert {a for a, _ in plan.attacks} == {f"a{i}" for i in range(2, 10)}


def test_equal_blockers_are_tried_once():
    """Three equal 2/2s against two equal 3/3s at lethal: one ordering of equal units, not 3!·2!."""
    units = [unit("x", "A", 3, 3), unit("y", "A", 3, 3)] + [unit(f"b{i}", "D", 2, 2) for i in range(3)]
    plan = plan_blocks(snap(units, life=(20, 5)), (("x", "D"), ("y", "D")))
    assert plan.leaves <= 10
    assert len(plan.blocks) == 3   # a double block kills one 3/3, the third 2/2 chumps the other


def test_identical_assignments_break_ties_by_the_snapshot_order_not_ids():
    units = [unit("zz", "D", 4, 4), unit("aa", "D", 4, 4), unit("m", "A", 2, 2)]
    assert plan_blocks(snap(units), (("m", "D"),)).blocks == (("zz", "m"),)


# ---------------------------------------------------------------------------
# The default score
# ---------------------------------------------------------------------------

def _outcome(snapshot, **changes) -> Outcome:
    base = resolve(snapshot, (), ())
    return Outcome(**{**{k: getattr(base, k) for k in ("dead", "damage", "life", "loyalty", "lost")}, **changes},
                   snapshot=snapshot)


def test_the_default_score_is_zero_sum_and_a_loss_is_the_planners_win():
    snapshot = snap([unit("a", "A", 2, 2, mv=2), unit("d", "D", 1, 1)], walkers=(("pw", "D", 3),))
    for outcome in (_outcome(snapshot), _outcome(snapshot, dead=frozenset({"a"})),
                    _outcome(snapshot, life=(("A", 4), ("D", 18)))):
        assert default_score(outcome, "A") == pytest.approx(-default_score(outcome, "D"))
    assert default_score(_outcome(snapshot, lost=frozenset({"D"})), "A") == WIN
    assert default_score(_outcome(snapshot, lost=frozenset({"A"})), "A") == -WIN
    assert default_score(_outcome(snapshot, lost=frozenset({"A", "D"})), "A") == 0.0


def test_the_default_score_counts_creatures_planeswalkers_and_life():
    snapshot = snap([unit("a", "A", 2, 2, mv=2), unit("d", "D", 1, 1, mv=1)], walkers=(("pw", "D", 3),))
    whole = default_score(_outcome(snapshot), "A")
    assert default_score(_outcome(snapshot, dead=frozenset({"d"})), "A") == pytest.approx(whole + 3)
    assert default_score(_outcome(snapshot, dead=frozenset({"a"})), "A") == pytest.approx(whole - 6)
    assert default_score(_outcome(snapshot, dead=frozenset({"pw"})), "A") == pytest.approx(whole + 6)


def test_a_point_of_life_counts_for_more_near_zero():
    steps = [life_value(n + 1) - life_value(n) for n in range(20)]
    assert all(a > b for a, b in zip(steps, steps[1:]))
    assert steps[3] > 3 * steps[17]


# ---------------------------------------------------------------------------
# Reading the engine
# ---------------------------------------------------------------------------

def test_snapshot_of_reads_keywords_value_who_may_attack_and_loyalty():
    game = Game()
    a, d = game.add_player("A"), game.add_player("D")
    game.turn_manager.turn_state.active_player_id = game.state.active_player = a.id

    def put(player, name):
        card = ALL_CARDS[name]
        obj = game.create_object(name=name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
                                 characteristics=card.characteristics, card_def=card)
        obj.entered_zone_at = -1
        obj.state.summoning_sickness = False
        return obj

    revenant, wall, walker = put(a, "Qarsi Revenant"), put(d, "Demon Wall"), put(d, "Vivien Reid")
    walker.state.counters["loyalty"] = 5
    snapshot = snapshot_of(game, a.id)
    by_id = snapshot.by_id
    assert (snapshot.attacker, snapshot.defender) == (a.id, d.id)
    assert by_id[revenant.id].keywords == {"flying", "deathtouch", "lifelink"}
    # The evaluation's unit value (MTG-11): {1}{B}{B}, a 3/3 with flying, deathtouch and lifelink.
    assert by_id[revenant.id].value == unit_value(3, 3, frozenset({"flying", "deathtouch", "lifelink"}), 3) + NOTES["Qarsi Revenant"].stays
    assert (by_id[revenant.id].can_attack, by_id[wall.id].attacks_next_turn) == (True, False)
    assert by_id[wall.id].keywords == {"menace"} and not may_block(snapshot, by_id[wall.id], by_id[revenant.id])
    assert snapshot.planeswalkers == ((walker.id, d.id, 5),)
    assert dict(snapshot.life) == {a.id: 20, d.id: 20}


def test_an_attack_on_a_planeswalker_that_has_left_strikes_nobody():
    """A walker bounced after the attack was declared stopped the bot, and with it the match."""
    snapshot = snap([unit("a", "A", 4, 4), unit("b", "D", 2, 2)])
    plan = plan_blocks(snapshot, (("a", "gone"),), default_score)
    assert dict(plan.outcome.life) == {"A": 20, "D": 20} and not plan.blocks
