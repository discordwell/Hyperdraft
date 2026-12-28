"""D9 for the other side too: an attack that touches no Pokémon of the other side is seen as what it is, and no arrow goes from it to one."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


swap("src/table/games/pokemon.py", "    \"\"\"The Ability that this step uses, as a ``strike`` that does no harm.\"\"\"\n",
     "    \"\"\"The Ability that this step uses, or the attack that touches nobody of the other side, as a ``strike`` that does no harm.\"\"\"\n"
     "    begun = next((b for b in after.beats if b[\"do\"] == \"attack\"), None)\n"
     "    if begun is not None and (m := before.mon(begun[\"on\"])) and any(a.name == begun[\"name\"] and not a.harms for a in before.attacks(m)):\n"
     "        at = [before.stadium[0]] if begun[\"name\"] == \"Blazing Destruction\" and before.stadium else []\n"
     "        return {\"kind\": \"strike\", \"by\": m.id, \"name\": begun[\"name\"], \"at\": at, \"n\": 0}\n")
swap("frontend/src/table/games/pokemon/strikes.ts", "  'Boom Boom Groove': {",
     "  Evolution: { lasts: 0.8, runs: 1.6, body: FLOAT, draws: [rise(LEAFLET, '#fff6c9', '#ffcb1f', { many: 14, size: 0.3, turns: 0.6 })], bench: true },\n"
     "  'Come and Get You': { lasts: 0.8, runs: 1.6, body: FLOAT, draws: [rise(GHOST, '#b9a4ec', '#4a2f86', { many: 6, size: 0.4 })] },\n"
     "  'Boom Boom Groove': {")
print("done")
