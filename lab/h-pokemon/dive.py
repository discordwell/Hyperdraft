"""Phantom Dive against one Pokémon on the Bench: how many beats of counters there are, and what they say."""
import sys
sys.path.insert(0, "~/wt/h-pokemon")
from tests.table.test_pokemon_promises import *  # noqa
g = position([("Dragapult ex", "RP", 0)], ["Miraidon ex", "Latias ex"])
from src.table.match import Match, Setup
before = g.copied()
i = next(i for i, a in enumerate(g.attacks(g.seats[0].active)) if a.name == "Phantom Dive")
C.make(g, ("attack", i))
print("asked:", g.asked and g.asked.kind, "only:", GAME.only(g))
def shown(before, after):
    return [(b["kind"], b.get("on"), b.get("n"), b.get("left")) for b in GAME.beats(before, after, type("A", (), {"id": "attack|%d" % i, "kind": "attack"})(), SEATS[1]) if b["kind"] in ("damage", "counters")]
print(shown(before, g))
