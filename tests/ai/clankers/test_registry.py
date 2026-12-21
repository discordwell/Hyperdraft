"""Clankers on the ladder: the registry the bench loads by name plays seeded, paired games on the core with no errors."""
from __future__ import annotations

import json
import random

from src.ai.clankers import registry
from src.ai.clankers.port import PORT
from src.ai.core import bench
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import deck


def test_the_bench_loads_the_clankers_registry():
    assert bench.load("clankers") is registry
    assert registry.GAME == "clankers" and set(registry.BOTS) == {"random", "combat"}


def test_the_forge_and_ethos_pairings_are_among_the_ordered_pairings():
    pairs = registry.pairings()
    assert len(pairs) == len(set(pairs)) and len(pairs) == len({d for p in pairs for d in p}) ** 2
    for p in [("CLAN_forge", "CLAN_forge"), ("CLAN_forge", "CLAN_ethos"), ("CLAN_ethos", "CLAN_forge"),
              ("CLAN_ethos", "CLAN_ethos")]:
        assert p in pairs
    for name in ("CLAN_forge", "CLAN_ethos"):
        assert registry.deck_list(name) == list(deck(name)[1]) and len(registry.deck_list(name)) == 60


def test_every_pairing_deals_through_build_match():
    for a, b in registry.pairings():
        match = registry.build_match(7, a, b, registry.BOTS["random"](1, a), registry.BOTS["combat"](2, b))
        state = match.game.state
        assert state.order == ["p1", "p2"] and set(match.bots) == {"p1", "p2"}
        assert core.pending(state) is not None and all(len(state.seats[s].hand) == core.HAND_SIZE
                                                       for s in state.order)
        assert PORT.known_lists(match.game) == {"p1": sorted(registry.deck_list(a)),
                                                "p2": sorted(registry.deck_list(b))}
        assert not hasattr(match.game, "bots")


def _without_timing(result: dict) -> dict:
    return {k: v for k, v in result.items() if k != "timing"}


def test_five_pairs_of_combat_against_random_have_no_error_and_replay_exactly():
    first = bench.run(registry, "combat", "random", 5)
    assert first["outcomes"]["error"] == 0, [g["error"] for g in first["games"] if g["error"]]
    assert first["share"]["pairs"] == 5 and len(first["games"]) == 10
    assert all(g["turns"] <= registry.CAPS.turns and sum(g["calls"]) <= registry.CAPS.decisions
               for g in first["games"])
    assert all(g["casts"] and len(g["digest"]) == 64 for g in first["games"])
    second = bench.run(registry, "combat", "random", 5)
    assert json.dumps(_without_timing(first), sort_keys=True) == json.dumps(_without_timing(second), sort_keys=True)


def test_the_combat_bot_answers_main_and_choice_with_its_own_rng():
    match = registry.build_match(3, "CLAN_ethos", "CLAN_forge", registry.BOTS["combat"](9, "CLAN_ethos"),
                                 registry.BOTS["combat"](9, "CLAN_forge"))
    g, bot, rng = match.game, match.bots["p1"], random.Random(9)
    d = PORT.decision(g)
    assert d.kind == "main"
    assert bot.decide(g, d, PORT) == rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])
