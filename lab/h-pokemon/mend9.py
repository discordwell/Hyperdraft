"""P10: what comes to the hand without a question, the only kind there was, is shown. D9: an attack that touches nobody of theirs has no arrow at them.
W11: looking back at the end, those who have lost stand again."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")
PK = "frontend/src/table/games/pokemon/"


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


# P10
swap("src/table/games/pokemon.py", "                if beat[\"seat\"] == \"you\" and what in (\"find\", \"recover\", \"discard\", \"draw\"):\n",
     "                if what == \"find\" and beat[\"seat\"] == \"you\" and action.id == \"|\".join(self.only(before) or ()):  # nobody was asked: a Tool came with Arven's Item, and nothing said where from (2026-12-28)\n"
     "                    out.append({**beat, \"kind\": \"look\", \"sought\": before.asked.prompt, \"arts\": [picture(after.cards[c]) for c in shown or ()]})\n"
     "                    continue\n"
     "                if beat[\"seat\"] == \"you\" and what in (\"find\", \"recover\", \"discard\", \"draw\"):\n")
swap(PK + "types.ts", "  /** And what for: \"Arven: take a Tool\". */",
     "  /** And what for: \"Arven: take a Tool\". Of a card that is looked at: it was the only kind there is, and has been taken. */")
swap(PK + "Fx.tsx", ": beat.missed ? 'The top of your deck: nothing to take' : 'The top of your deck';",
     ": beat.sought ?? (beat.missed ? 'The top of your deck: nothing to take' : 'The top of your deck');")

# D9
swap("src/engine/pokemon_core.py", "    anywhere: bool = False  # it may strike a Benched Pokémon as well as the Active\n",
     "    anywhere: bool = False  # it may strike a Benched Pokémon as well as the Active\n"
     "    harms: bool = True  # not those that touch no Pokémon of theirs\n")
for card, name in (("Charmander", "Blazing Destruction"), ("Duskull", "Come and Get You"), ("Technical Machine: Evolution", "Evolution")):
    path = TOP / "src/cards/pokemon/printed/effects.py"
    text = path.read_text()
    at = text.index(f'attack("{card}", "{name}", ')
    end = text.index("\n", at)
    line = text[at:end]
    assert line.endswith(")"), line
    path.write_text(text[:at] + line[:-1] + ", harms=False)" + text[end:])
swap("src/table/games/pokemon.py", "                if a.anywhere:\n", "                if not a.harms:\n                    known[\"harmless\"] = True\n                if a.anywhere:\n")
swap(PK + "types.ts", "  /** What another card has laid on", "  /** What another card has laid on") if False else None
swap(PK + "Mon.tsx", "      {mine && target && createPortal(", "      {mine && target && !a.harmless && createPortal(")

# W11
swap(PK + "index.tsx", "  const won = table.over && !table.lookingBack ? table.over.won : null;",
     "  const won = table.ended?.won ?? null; // put away, the last page leaves the table as it stood: who had lost lay flat there and could not be read (2026-12-28)")
print("done")
