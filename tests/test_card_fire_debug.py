"""Tests for scripts/play/diagnose_card_fire.py, the /card-fire-debug probe (Pokemon)."""

import random

from scripts.play.diagnose_card_fire import (
    CardTelemetry,
    _run_pokemon_diagnostic_game,
    diagnose,
)
from src.ai.pokemon import scoring as scoring_mod


async def _probe(card_name, games, max_turns):
    """Play ``games`` dimir-vs-golgari games and aggregate ``card_name``'s telemetry.

    Game ``index`` is dealt from seed ``20260529 + index`` (library order,
    mulligans and flips), so Voidmage's draw is not luck. The global RNG is
    seeded too, for the bot's noise and the BRV card code.
    """
    random.seed(20260529)
    aggregate = CardTelemetry(card_name=card_name)
    for index in range(games):
        aggregate.merge(await _run_pokemon_diagnostic_game(
            card_name=card_name,
            p1_deck_name="dimir",
            p2_deck_name="golgari",
            p1_bias="lz_engine",
            p2_bias="lz_engine",
            max_turns=max_turns,
            seed=20260529 + index,
        ))
    if aggregate.games_run > 0:
        aggregate.deck_count_p1 //= aggregate.games_run
        aggregate.deck_count_p2 //= aggregate.games_run
    return aggregate


async def test_voidmage_apprentice_fires():
    aggregate = await _probe("Voidmage Apprentice", games=5, max_turns=30)
    _steps, verdict, _patch = diagnose(aggregate)

    assert aggregate.games_run == 5
    assert aggregate.deck_count_p1 == 2
    assert aggregate.drawn_count > 0
    primary_scores = aggregate.primary_scores()
    assert primary_scores and max(primary_scores) > 0
    assert verdict in ("PASS", "WARN")


async def test_step_3_catches_a_scorer_that_returns_minus_100(monkeypatch):
    original_score_basic = scoring_mod._score_basic_play

    def patched_score_basic(adapter, card, state, player_id):
        if getattr(card, "name", "") == "Voidmage Apprentice":
            return -100.0
        return original_score_basic(adapter, card, state, player_id)

    monkeypatch.setattr(scoring_mod, "_score_basic_play", patched_score_basic)
    aggregate = await _probe("Voidmage Apprentice", games=8, max_turns=30)
    steps, verdict, patch = diagnose(aggregate)

    assert aggregate.primary_scores() and min(aggregate.primary_scores()) <= -100
    assert verdict == "FAIL"
    step3 = next((s for s in steps if s.name.startswith("Step 3")), None)
    assert step3 is not None
    assert not step3.passed, step3.detail
    assert patch and ("scorer" in patch.lower() or "_score_" in patch)


async def test_step_0_catches_a_card_in_no_deck():
    aggregate = await _probe("Made Up Card 999", games=1, max_turns=10)
    steps, verdict, patch = diagnose(aggregate)

    assert verdict == "FAIL"
    assert steps and steps[0].name.startswith("Step 0") and not steps[0].passed
    assert patch and any(token in patch.lower()
                         for token in ("spelling", "deck builder", "deck"))
