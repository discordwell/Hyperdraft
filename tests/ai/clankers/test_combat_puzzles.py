"""The seven combat positions of `puzzles.yaml`, built on the core, against the combat solvers (PLAN §1.10,
criterion 4; PUZ-schema's "How a bot passes a position").

Each position is asked as the `combat` rung asks it: `planner.choose` with the
solver on one world dealt from the seat's view, step by step up to the confirm.
The seven `main` positions wait for CLK-B2's deploy search and are skipped.
"""
from __future__ import annotations

import random
from collections import defaultdict

import pytest

from src.ai.clankers import combat as C
from src.ai.clankers.port import PORT
from src.ai.core import planner
from src.ai.core.budget import REGULAR
from tests.ai.clankers import core_puzzles as P

POSITIONS = P.load_positions()
COMBAT = [p for p in POSITIONS if p["decision"] in P.COMBAT]
MAIN = [p for p in POSITIONS if p["decision"] not in P.COMBAT]


def chooser(seed: int):
    rng = random.Random(seed)

    def choose(g, d):
        solver = C.attack_solver if d.kind == "attack" else C.block_solver
        return planner.choose(g, d, PORT, lambda game, seat: 0.0, REGULAR, rng, solver=solver)
    return choose


def test_the_file_holds_the_seven_combat_positions():
    assert [p["id"] for p in COMBAT] == [
        "clankers-hold-one-back", "clankers-block-free-kill", "clankers-block-free-kill-other-hand",
        "clankers-no-chump-with-a-loaded-chassis", "clankers-chump-with-a-solo-part", "clankers-race-a-faster-clock",
        "clankers-hold-back-against-the-crack-back"]


@pytest.mark.parametrize("position", COMBAT, ids=[p["id"] for p in COMBAT])
def test_the_solver_passes_the_position(position):
    built = P.build(position)
    action = P.declaration(built, chooser(1))
    print(f"\n{position['id']}: {P.labelled(action, built)}")
    if built.decision == "attack":
        label = {oid: name for name, oid in built.ids.items()}
        for s in C.rank_attacks(C.snapshot(built.game.state), built.seat, every=True):
            print(f"  {sorted(label[a] for a in s.attackers)}: "
                  f"{'wins now' if s.wins else 'survives' if s.survives else 'dies to the all-in'}, race {s.race:.2f}"
                  f"{'' if s.line is None else f' (dealt {s.line.dealt}, material {s.line.material}, our Core {s.line.life_before} to {s.line.life_after})'}"
                  f"; their counter-attack {sorted(label[c] for c in s.counter)}")
    assert P.passes(position, action, built), P.labelled(action, built)


def test_twins_get_one_declaration():
    groups = defaultdict(list)
    for p in COMBAT:
        if p.get("twin"):
            built = P.build(p)
            groups[p["twin"]].append(P.labelled(P.declaration(built, chooser(2)), built))
    assert groups and all(len(v) > 1 and all(x == v[0] for x in v) for v in groups.values()), dict(groups)


def test_a_declaration_is_the_same_for_any_bot_seed():
    for p in COMBAT:
        built = P.build(p)
        assert len({str(P.labelled(P.declaration(built, chooser(s)), built)) for s in (3, 4, 5)}) == 1, p["id"]


@pytest.mark.parametrize("position", MAIN, ids=[p["id"] for p in MAIN])
def test_main_positions_wait_for_the_deploy_search(position):
    pytest.skip("a main decision: CLK-B2's deploy search answers it")
