"""The wikis of Nine Fires, Kindling and Pokémon."""
import importlib

import pytest

from src.wiki.checks import proof_faults


# 22: each chapter of the rules names the test that plays it. A name that nobody answers to is a rule that nobody tries any more.
@pytest.mark.parametrize("game", ["hearthstone", "kindling", "pokemon"])
def test_every_chapter_of_the_rules_is_played_by_a_test(game):
    assert proof_faults(importlib.import_module(f"src.wiki.{game}").build()) == []
