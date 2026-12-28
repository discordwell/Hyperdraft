"""P9: who is about to be Knocked Out keeps its own card under the KO. D5: a Tool is told by its name, and says when it does nothing where it lies.
D6: the last line of the last page is whole."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")
PK = "frontend/src/table/games/pokemon/"


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


# P9
swap(PK + "Mon.tsx", "/** `comes` is who would stand here instead after the previewed move. */",
     "/** `comes` is who would stand here instead after the previewed move. Not where this one is Knocked Out: it is hit, and the \"KO\" lies over its own card (2026-12-28: it lay over Manaphy, who comes in after Dreepy). */")
swap(PK + "Mon.tsx", "  const instead = becomes ?? (comes ? find(comes) : undefined);",
     "  const next = comes && !preview?.fate(id) ? comes : undefined, instead = becomes ?? (next ? find(next) : undefined);")
swap(PK + "Mon.tsx", "data-leaves={comes ? '' : undefined}", "data-leaves={next ? '' : undefined}")

# D5
swap("src/table/games/pokemon.py", "def down(g: Game) -> list[str]:",
     "def idle(tool: str, holder: Card) -> Optional[str]:\n"
     "    \"\"\"Why this Tool does nothing for whoever holds it.\"\"\"\n"
     "    if tool == \"Sparkling Crystal\" and \"tera\" not in holder.tags:\n"
     "        return f\"{holder.name} is not a Tera Pokémon\"\n"
     "    return f\"{holder.name} is not a Basic Pokémon\" if tool == \"Bravery Charm\" and holder.stage else None\n\n\n"
     "def down(g: Game) -> list[str]:")
swap("src/table/games/pokemon.py", "\"tool\": {**printed(g.cards[m.tool]), \"id\": m.tool} if m.tool else None,",
     "\"tool\": {**printed(g.cards[m.tool]), \"id\": m.tool, \"idle\": idle(g.cards[m.tool].name, card)} if m.tool else None,")
swap(PK + "types.ts", "  tool?: (Card & { id: string }) | null;",
     "  /** `idle`: why it does nothing for this Pokémon. */\n  tool?: (Card & { id: string; idle?: string | null }) | null;")
swap(PK + "says.ts", "/** What another card has laid on it until a turn is over:",
     "/** A Tool by its name, and whether it does anything where it lies. */\n"
     "export const toolSays = ({ name, text, idle }: NonNullable<Card['tool']>): string => `${name}: ${text}${idle ? `\\n${idle}: it does nothing here.` : ''}`;\n\n"
     "/** What another card has laid on it until a turn is over:")
swap(PK + "says.ts", "    card.tool && `${card.tool.name}: ${card.tool.text}`,", "    card.tool && toolSays(card.tool),")
swap(PK + "Mon.tsx", "{...(active && card.tool ? told(tool.name, tool.text) : undefined)}",
     "data-idle={card.tool?.idle ? '' : undefined} {...(active && card.tool ? told(tool.name, toolSays(card.tool)) : undefined)}")
swap(PK + "pokemon.css", ".pk-tool .t-painting {", ".pk-tool[data-idle] .t-painting { filter: grayscale(.9) brightness(.8); } /* it does nothing for this one */\n.pk-tool .t-painting {")

# D6
swap(PK + "ending.css", ".pk-final[data-mood=lost] .pk-screen h2:not([data-long]) { font-size: calc(124 * var(--u)); } /* the score stands beside it: below it, what is told of the last blow ran out of the screen */",
     ".pk-final:not([data-mood=none]) .pk-screen h2:not([data-long]) { font-size: calc(118 * var(--u)); } /* the score stands beside it: below it, what is told of the last blow ran out of the screen (2026-12-28) */")
print("done")
