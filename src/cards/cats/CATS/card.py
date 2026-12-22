"""The one builder of a Cats card: a ``cats_core.CardSpec`` becomes the ``CardDefinition``
the decks, the deckbuilder pool and the wiki read.

The definition carries what ``cats_core.spec_of`` reads back (the card type,
``cats_value``, ``cats_category``, ``cats_sneaky_value``, ``cats_attaches_to``
and ``cats_effects``), so ``spec_of(card(spec, ...)) == spec``. Its rules text
is rendered from the effects (``with_effects``) and its flavor is kept apart.
A Cat's and a Snack's power and toughness are its Value.
"""

from __future__ import annotations

from src.engine.cats_core import CAT, COMMANDER, MOOD, SNACK_CARD, TRINKET, CardSpec, with_effects
from src.engine.types import CardDefinition, CardType, Characteristics

_TYPE = {CAT: CardType.CATS_CAT, MOOD: CardType.CATS_MOOD, SNACK_CARD: CardType.CATS_SNACK,
         TRINKET: CardType.CATS_TRINKET, COMMANDER: CardType.CATS_COMMANDER}


def _subtypes(spec: CardSpec) -> set[str]:
    if spec.kind == CAT:
        return {"Cat", spec.category}
    if spec.kind == COMMANDER:
        return {"Cat", "Commander"}
    return {{MOOD: "Mood", SNACK_CARD: "Snack", TRINKET: "Trinket"}[spec.kind]}


def card(spec: CardSpec, *, rarity: str, flavor: str = "") -> CardDefinition:
    """The card definition of ``spec``, in the CATS domain."""
    stat = spec.value if spec.kind in (CAT, SNACK_CARD) else 0
    definition = CardDefinition(
        name=spec.name,
        mana_cost=None,
        characteristics=Characteristics(types={_TYPE[spec.kind]}, subtypes=_subtypes(spec), power=stat, toughness=stat),
        domain="CATS",
        rarity=rarity,
    )
    if spec.kind != COMMANDER:
        definition.cats_value = spec.value
    if spec.kind in (CAT, MOOD, SNACK_CARD):
        definition.cats_category = spec.category
    if spec.sneaky is not None:
        definition.cats_sneaky_value = spec.sneaky
    if spec.pile is not None:
        definition.cats_attaches_to = spec.pile
    return with_effects(definition, *spec.effects, flavor=flavor)
