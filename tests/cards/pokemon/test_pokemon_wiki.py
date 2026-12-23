"""The Pokémon wiki says what the game does, and the same words as the board."""
from __future__ import annotations

import json
import re
from pathlib import Path

from src.wiki.checks import proof_faults
from src.wiki.pokemon import build

TERMS = Path(__file__).resolve().parents[3] / "frontend/src/table/games/pokemon/terms.ts"


def test_every_rule_and_word_names_a_test_that_plays_it():
    assert proof_faults(build()) == []


def test_the_board_and_the_wiki_explain_a_word_alike():
    wiki = {g.term: g.sentence for g in build().glossary}
    found = re.findall(r"""^  (?:'([^']+)'|([\w-]+)): '((?:[^'\\]|\\.)*)',$""", TERMS.read_text(), re.M)
    board = {a or b: json.loads(f'"{c}"') for a, b, c in found} if found else {}
    assert board and {t: s for t, s in board.items() if t != "Knocks Out"} == wiki
