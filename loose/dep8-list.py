from src.cards.depths.fleets import CARDS
from src.table.sides import across
for c in CARDS.values():
    if c.text: print(f'{c.name}: {c.across or across(c.text) or "="}')
