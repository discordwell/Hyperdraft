"""The Scarlet & Violet pool holds whole evolution lines."""

from __future__ import annotations

from src.cards.pokemon.sv_starter import SV_STARTER_CARDS


def test_every_evolution_names_a_card_of_the_pool():
    """Pidgeot ex evolved from "Pidgeotto", which no pool held: it could never be played."""
    missing = {card.name: card.evolves_from for card in SV_STARTER_CARDS.values()
               if card.evolves_from and card.evolves_from not in SV_STARTER_CARDS}
    assert missing == {}
