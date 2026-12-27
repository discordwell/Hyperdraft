"""Prints how many copies of a few cards the served Magic decks hold (read only)."""
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, "~/wt/next")
from src.decks.netdecks import NETDECKS  # noqa: E402
from src.table.games.mtg import DECKS  # noqa: E402

LOOK = ("Earthbender Ascension", "Ouroboroid", "Doomsday Excruciator", "Qarsi Revenant", "Stock Up", "Accumulate Wisdom")
for key, (name, *_) in DECKS.items():
    held = {e.card_name: e.quantity for e in NETDECKS[key].mainboard}
    print(name, sum(held.values()), {c: held[c] for c in LOOK if c in held})
