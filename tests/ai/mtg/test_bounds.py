"""No board makes a Magic decision endless: what is looked at has a fixed bound, however many creatures and cards there are.

The table asks for the list of moves for a bot too, inside the server that every other match runs in. Until 2026-12-23 four
flyers and a creature on the ground attacking seven creatures of the bot's took it 25 seconds, and ten an hour and more."""
from __future__ import annotations

import random

import pytest

from src.ai.mtg import combat, port, worth
from src.ai.mtg.port import MAX_LISTED, MAX_TRIED, PORT
from src.engine.combat import CombatManager
from src.engine.types import PendingChoice
from tests.ai.mtg.test_combat_time import _unit
from tests.table.mtg_table import lay

GROUND = ["Llanowar Elves", "Badgermole Cub", "Keen-Eyed Curator", "Formidable Speaker", "Ouroboroid", "Gene Pollinator",
          "Mightform Harmonizer", "Icetill Explorer", "Sentinel of the Nameless City", "Bristly Bill, Spine Sower"]


def attacked(attackers: list[str], blockers: list[str]):
    """The game where all of ``attackers`` attack and the other side says how it blocks."""
    game, _, foe = lay({"board": attackers}, {"board": blockers}, at="begin_combat")
    while (d := PORT.decision(game)).kind != "block":
        everybody = "attack:" + ",".join(f"{a}>{foe}" for a in game.combat_manager._get_legal_attackers(d.seat))
        assert PORT.apply(game, PORT.named(game, everybody) if d.kind == "attack" else PORT.legal(game, d)[0]).ok
    return game, d


@pytest.mark.parametrize("attackers, ways", [
    (["Deep-Cavern Bat"] * 3 + ["Qarsi Revenant", "Mightform Harmonizer"], 2 ** 10),        # nobody can block a flyer
    (["Quantum Riddler", "Marang River Regent", "Harvester of Misery"], 2 ** 10 - 10),      # nor one alone before menace
    (["Burnout Bashtronaut"] * 4 + ["Harvester of Misery"] * 2, None),
])
def test_the_ways_to_block_are_listed_without_trying_what_no_creature_may_do(monkeypatch, attackers, ways):
    game, d = attacked(attackers, GROUND)
    tried, check = [0], CombatManager.check_blocks

    def counted(*args):
        tried[0] += 1
        return check(*args)
    monkeypatch.setattr(CombatManager, "check_blocks", counted)
    moves = PORT.legal(game, d)
    assert tried[0] <= MAX_TRIED
    assert moves[0].id == "block:" and len(moves) == (ways or len(moves)) <= MAX_LISTED


@pytest.mark.parametrize("lands", (4, 40))
def test_evidence_out_of_a_graveyard_of_lands_is_found_without_trying_every_pile(monkeypatch, lands):
    game, _, foe = lay({}, {"board": ["Swamp"] * 4 + ["Forest"] * 3, "hand": ["Analyze the Pollen"],
                            "graveyard": ["Swamp"] * lands + ["Badgermole Cub"] * 4}, active="foe")
    d = PORT.decision(game)
    assert PORT.apply(game, next(a for a in PORT.legal(game, d) if "collect evidence" in a.label)).ok
    tried, check = [0], PendingChoice.validate_selection

    def counted(*args):
        tried[0] += 1
        return check(*args)
    monkeypatch.setattr(PendingChoice, "validate_selection", counted)
    moves = PORT.legal(game, PORT.decision(game))
    assert tried[0] <= 2 * MAX_TRIED
    assert moves and PORT.apply(game, moves[-1]).ok


def test_ten_creatures_a_side_and_a_planeswalker_each_take_a_fixed_number_of_fights(monkeypatch):
    """What the answer to staying home is worth, and which blockers it needs, were looked at to the very end: a minute for
    one position, of the hundred that a decision looks at."""
    rng = random.Random(5)
    units = [_unit(rng, f"a{i}", "A", True) for i in range(10)] + [_unit(rng, f"d{i}", "D", False) for i in range(10)]
    snapshot = combat.Snapshot("A", "D", tuple(units), (("A", 20), ("D", 20)), (("pwD", "D", 4), ("pwA", "A", 4)))
    looked, compose = [0], combat._compose

    def counted(*args, **more):
        looked[0] += 1
        return compose(*args, **more)
    monkeypatch.setattr(combat, "_compose", counted)
    plan = combat.plan_attack(snapshot, worth.SCORE)
    assert combat.attack_is_legal(snapshot, plan.attacks)
    assert looked[0] < 3 * combat.MOST
