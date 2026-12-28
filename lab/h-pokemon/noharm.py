"""Every attack of the six decks that does no damage of its own, with its words."""
import sys

sys.path.insert(0, "~/wt/h-pokemon")
from src.cards.pokemon.printed.cards import CARDS  # noqa: E402
from src.cards.pokemon.printed.decks import DECKS, deck_list  # noqa: E402

for name in sorted({c for deck in DECKS for c in deck_list(deck)}):
    for a in CARDS[name].attacks:
        if not a.damage:
            print(name, "|", a.name, "|", "amount" if callable(a.amount) else a.amount, "| run" if a.run else "|", a.counters, a.spread, "|", a.text)
