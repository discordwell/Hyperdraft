"""D3: an empty search says what it looked for. D4: a Pokémon of the Bench pulled onto the Active is the retreat too."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


FX = "frontend/src/table/games/pokemon/Fx.tsx"
swap(FX, "      <small>{beat.name}</small>\n      <div><Back /><strong>{beat.seat === 'foe' ? 'Finds nothing' : `Nothing in your ${beat.where === 'discard' ? 'discard pile' : 'deck'} fits`}</strong></div>",
     "      <small>{(beat.seat === 'you' && beat.sought) || beat.name /* Arven had found an Item: \"Nothing in your deck fits\" was said of the Tool (2026-12-28) */}</small>\n"
     "      <div><Back /><strong>{beat.seat === 'foe' ? 'Finds nothing' : `None in your ${beat.where === 'discard' ? 'discard pile' : 'deck'}`}</strong></div>")

INDEX = "frontend/src/table/games/pokemon/index.tsx"
swap(INDEX, "/** What the tray gives (lay.tsx). And an Energy card",
     "/** What the tray gives (lay.tsx). Who waits on the Bench goes in when it is pulled onto the Active, as the Active goes back when it is pulled onto them: "
     "one retreat, from either end (2026-12-28: nothing happened, and nothing said why). And an Energy card")
swap(INDEX, "    return [{ ...m, source: card }];\n  }));\n}",
     "    return [{ ...m, source: card }];\n  }), fromTheBench(all));\n}\n\n"
     "/** Not where an Ability of its own goes to the Active: that is what pulling it there does. */\n"
     "const fromTheBench = (all: Move[]): Move[] => all.flatMap((m) => {\n"
     "  const [goes] = m.targets;\n"
     "  return m.kind === 'retreat' && !m.why_not && !all.some((o) => o.kind === 'ability' && !o.why_not && o.source === goes && o.targets.includes(m.source!))\n"
     "    ? [{ ...m, source: goes, targets: [m.source!] }] : [];\n"
     "});")

TEST = "tests/cards/pokemon/test_printed_cards.py"
swap(TEST, "    assert g.asked and not [b for b in g.beats if b[\"do\"] == \"nothing\"]\n",
     "    assert g.asked and not [b for b in g.beats if b[\"do\"] == \"nothing\"]\n"
     "    # of the two that Arven looks for it says which is not there\n"
     "    g = position([\"Raikou\"], [\"Raikou\"], hand=(\"Arven\",), deck=(\"Fire Energy\", \"Nest Ball\") * 4)\n"
     "    C.make(g, (\"play\", hand_card(g, \"Arven\")))\n"
     "    pick(g)\n"
     "    assert [b[\"sought\"] for b in g.beats if b[\"do\"] == \"nothing\"] == [\"Arven: take a Tool\"]\n")
print("done")
