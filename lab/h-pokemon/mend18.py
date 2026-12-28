"""Damage counters that all fall on one Pokémon, because it is alone on its Bench, are one beat: "60 to Latias ex", and not six times 10."""
from pathlib import Path

path = Path("~/wt/h-pokemon/src/table/games/pokemon.py")
text = path.read_text()
old = """            if what == "damage":
                beat["type"] = TYPES[self._face(before, after, b["by"]).type]
"""
assert text.count(old) == 1
text = text.replace(old, """            if what == "counters" and out and all(out[-1].get(k) == beat.get(k) for k in ("kind", "on", "by")):
                out[-1] |= {"n": out[-1]["n"] + beat["n"], "left": beat["left"]}  # laid one by one, and all on the only one there is
                continue
""" + old)
path.write_text(text)
print("done")
