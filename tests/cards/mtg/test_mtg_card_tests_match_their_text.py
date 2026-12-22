"""Every Magic card behavior test in this folder was written for its card's
text as it is now: its text_sha is the definition's, and each sentence it
covers is a sentence of that text (src.wiki.checks.split_sentences)."""

from mtg_card_kit import definition

from src.wiki.checks import split_sentences
from src.wiki.schema import text_sha
from src.wiki.testing import collect

from pathlib import Path


def test_each_card_test_matches_its_cards_text():
    faults = []
    for reg in collect(Path(__file__).parent):
        text = definition(reg.key.module, reg.key.name).text
        if reg.text_sha != text_sha(text):
            faults.append(f"{reg.test_id}: text_sha is not {reg.key.name}'s ({text_sha(text)})")
        sentences = split_sentences(text)
        faults += [f"{reg.test_id}: {s!r} is not a sentence of {reg.key.name}" for s in reg.covers if s not in sentences]
        if not reg.covers:
            faults.append(f"{reg.test_id}: covers no sentence")
    assert faults == []
