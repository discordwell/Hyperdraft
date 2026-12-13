"""The wiki shell's checks, each shown failing on a planted fault and passing on its twin.

The fixture game (`wiki_shell_fixture.py`) is two instants on the shared `Game`
engine. Its cards' behavior tests are the `card_test` tests in this file.
"""

from __future__ import annotations

import pytest
from pydantic import ValidationError

from src.wiki import schema
from tests.wiki import wiki_shell_fixture as FIX


# ── Step 1: the payload ──────────────────────────────────────────────────────


def test_the_fixture_payload_validates():
    payload = FIX.build()
    again = schema.WikiPayload.model_validate(payload.model_dump())
    assert again == payload
    assert [c.key.name for c in again.cards] == ["Ember Jab", "Quick Study"]
    assert again.cards[0].text_sha == schema.text_sha("Deal 3 damage to target player.")


@pytest.mark.parametrize(
    "path",
    [("rules_version",), ("manual", 0, "proof"), ("glossary", 0, "sentence"), ("cards", 0, "text_sha"),
     ("cards", 0, "face", "type_line"), ("decks", 0, "cards", 0, "count")],
)
def test_a_payload_missing_a_required_field_does_not_validate(path):
    data = FIX.build().model_dump()
    node = data
    for step in path[:-1]:
        node = node[step]
    del node[path[-1]]
    with pytest.raises(ValidationError):
        schema.WikiPayload.model_validate(data)


def test_a_card_whose_sha_is_not_its_text_does_not_validate():
    data = FIX.build().model_dump()
    data["cards"][0]["rules_text"] = "Deal 2 damage to target player."
    with pytest.raises(ValidationError, match="text_sha is not the sha256"):
        schema.WikiPayload.model_validate(data)


def test_cards_are_exactly_the_served_decks_cards():
    data = FIX.build().model_dump()
    data["decks"][0]["cards"].pop()  # Quick Study is now in no deck
    with pytest.raises(ValidationError, match="Quick Study .* is in no served deck"):
        schema.WikiPayload.model_validate(data)
    data = FIX.build().model_dump()
    data["cards"].pop()  # the deck still lists Quick Study
    with pytest.raises(ValidationError, match="deck card Quick Study .* has no card entry"):
        schema.WikiPayload.model_validate(data)


@pytest.mark.parametrize(
    "term, slug",
    [("Divine Shield", "divine-shield"), ("First strike", "first-strike"), ("Sneaky", "sneaky"),
     ("+1/+1 counter", "1-1-counter"), ("Pokémon Tool", "pok-mon-tool")],
)
def test_glossary_slug_follows_the_contract_table(term, slug):
    assert schema.glossary_slug(term) == slug


def test_two_terms_with_one_slug_do_not_validate():
    data = FIX.build().model_dump()
    data["glossary"].append({**data["glossary"][0], "term": "damage!"})
    with pytest.raises(ValidationError, match="share the slug 'damage'"):
        schema.WikiPayload.model_validate(data)
