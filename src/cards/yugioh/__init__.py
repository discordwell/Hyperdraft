"""
Yu-Gi-Oh! cards: the Starter, Classic and Optimized card modules, the eight
offered decks (``decks.YGO_DECKS``) and ``ALL_YGO_CARDS``, the deckbuilder's
pool: every card those decks hold, by name.
"""

from .decks import YGO_DECKS

ALL_YGO_CARDS = {card.name: card for deck in YGO_DECKS.values() for card in [*deck.main, *deck.extra]}
