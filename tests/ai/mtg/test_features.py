"""Magic's evaluation (MTG-11 step 5): the combat score's two properties, the held counter, the role from the
clocks, and that a world's score reads only the seat's view."""
from __future__ import annotations

import dataclasses
import random

import pytest

from src.ai.core.fork import fork_for_seat
from src.ai.mtg.combat import resolve, snapshot_of
from src.ai.mtg.features import ROLES, CombatScore, Evaluation, _weights_file, clocks, role
from src.ai.mtg.port import PORT
from tests.ai.mtg.puzzle_setup import build, load_positions
from tests.ai.mtg.test_combat_differential import SEEDS, _build, _random_attack, position_for

SCORES = {r: CombatScore(_weights_file()["weights"][r]) for r in ROLES}


def _outcomes(seed):
    game, a, d, walker = _build(position_for(seed))
    snapshot = snapshot_of(game, a.id)
    attacks = _random_attack(seed)(game, a, d, walker, snapshot)
    return snapshot, resolve(snapshot, attacks, ())


@pytest.mark.parametrize("plan", ROLES)
def test_the_combat_score_is_zero_sum_and_monotone_on_the_differentials_positions(plan):
    score = SCORES[plan]
    checked = 0
    for seed in SEEDS[:80]:
        snapshot, outcome = _outcomes(seed)
        a, d = snapshot.attacker, snapshot.defender
        assert score(outcome, a) == pytest.approx(-score(outcome, d), abs=1e-9)
        if outcome.lost:
            continue
        alive = [u for u in snapshot.units if u.id not in outcome.dead]
        for unit in alive:   # one more of a seat's creatures dead never scores higher for that seat
            worse = dataclasses.replace(outcome, dead=outcome.dead | {unit.id})
            assert score(worse, unit.seat) <= score(outcome, unit.seat) + 1e-9
            checked += 1
        life = dict(outcome.life)
        if life[a] > 1:      # less life never scores higher
            lower = dataclasses.replace(outcome, life=tuple((p, v - 1 if p == a else v) for p, v in outcome.life))
            assert score(lower, a) < score(outcome, a)
    assert checked > 100


def _position(pid):
    return next(p for p in load_positions() if p["id"] == pid)


def test_a_held_no_more_lies_scores_above_the_same_board_tapped_out():
    """Azorius at its own main phase with No More Lies and Island, Island, Plains: the same board scores more with
    the three lands untapped ({1}{U}{U} up) than tapped."""
    position = _position("mtg-stays-untapped-on-own-turn")
    built = build(position)
    game, seat = built.game, built.seat
    evaluation = Evaluation("control")
    up = evaluation(game, seat)
    for oid in game.state.zones["battlefield"].objects:
        obj = game.state.objects[oid]
        if obj.controller == seat:
            obj.state.tapped = True
    assert up > evaluation(game, seat)


def test_the_clock_reads_beatdown_for_mono_red_ahead_and_control_for_azorius_behind():
    """``mtg-no-overextend-into-wrath``: Mono-Red's Hired Claw and two Squelchers against Azorius at 14 with none."""
    built = build(_position("mtg-no-overextend-into-wrath"))
    game = built.game
    red, azorius = built.seats["p1"], built.seats["p2"]
    mine, theirs = clocks(game, red)
    assert mine < theirs
    assert role(game, red, "beatdown") == "beatdown"
    assert role(game, azorius, "control") == "control"
    assert role(game, red, "control") == "beatdown"     # a control label ahead on the clocks is the beatdown


def test_two_true_states_with_one_view_score_alike_in_one_world():
    """The one-drop twins differ only in Mono-Red's hand and library order; dealt with one seed, the world of each
    scores the same for Azorius."""
    twins = [p for p in load_positions() if p.get("twin") == "one-drop"]
    scores = []
    for position in twins:
        built = build(position)
        PORT.adopt(built.game, built.decision)
        world = fork_for_seat(built.game, built.seat, PORT, random.Random(11))
        scores.append(Evaluation("control")(world, built.seat))
    assert len(scores) == 2 and scores[0] == scores[1]
