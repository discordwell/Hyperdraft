"""W12: What happened names every Pokémon a card put on the Bench. D10: the count of Energy that is being given stands at the card's corner.
P11: the Prize cards say which they are, once their owner knows it."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table/games/pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


# W12
swap("index.tsx", "      if (/^Put .* on the Bench$/.test(did)) return `puts${did.slice(3)}`;\n"
     "      if (step.kind === 'pick' && !at && fresh.length) return `puts ${counted(fresh)} on the Bench`; // several alike, taken at once\n",
     "      if (/^Put .* on the Bench$/.test(did)) return step.kind === 'part' ? '' : `puts ${fresh.length ? counted(fresh) : did.slice(4, -13)} on the Bench`; // all that come with the last answer: one of two was left out (2026-12-28)\n"
     "      if (step.kind === 'pick' && !at && fresh.length) return `puts ${counted(fresh)} on the Bench`; // several alike, taken at once\n")
swap("index.tsx", "    case 'pick': case 'part': case 'promote': case 'alone': {\n      if (step.label === 'Ready') return 'is ready';\n",
     "    case 'pick': case 'part': case 'promote': case 'alone': {\n      if (step.label === 'Ready') return 'is ready';\n")
swap("index.tsx", "    case 'stop': return step.label === 'Ready' ? 'is ready' :",
     "    case 'stop': return step.label === 'Ready' ? 'is ready' : came.length ? `puts ${counted(came)} on the Bench` :")
swap("index.tsx", "did = step.label.replace(/ \\((?:Active|Bench \\d+)\\)/g, ''), fresh = step.board.foe.bench.concat(step.board.you.bench).filter((id) => !before.cards[id]).map((id) => step.board.cards[id].name);",
     "did = step.label.replace(/ \\((?:Active|Bench \\d+)\\)/g, ''), fresh = came;")
swap("index.tsx", "  switch (step.kind) {\n    case 'energy': return `attaches",
     "  const came = before.ask?.phase === 'setup' ? [] : step.board.foe.bench.concat(step.board.you.bench).filter((id) => !before.cards[id]?.place).map((id) => step.board.cards[id].name);\n"
     "  switch (step.kind) {\n    case 'energy': return `attaches")

# D10
swap("lay.tsx", "{energy ? <><Bead type={energy} /><b>+{n}</b></> : <b", "{energy ? <b className=\"pk-more-energy\">+{n}</b> /* the beads themselves lie at its foot already */ : <b")
swap("pokemon.css", ".pk-bench .pk-laid:has(.pk-bead) { bottom: 38%; } /* clear of the Energy it comes to and of the minus */\n",
     ".pk-laid:has(.pk-more-energy) { left: -4%; bottom: -5%; } /* at the corner across from the minus: it lay on the name of the attack (2026-12-28) */\n")
swap("pokemon.css", ".pk-laid .pk-bead { --size: calc(38 * var(--u)); }\n", "")
swap("pokemon.css", ".pk-laid .pk-bead + b { font-size: calc(30 * var(--u));", ".pk-more-energy { font-size: calc(34 * var(--u));")
swap("pokemon.css", "  .pk-laid .pk-bead { --size: calc(23 * var(--p)); }\n", "")
swap("pokemon.css", "  .pk-laid .pk-bead + b { font-size: calc(19 * var(--p)); }", "  .pk-more-energy { font-size: calc(21 * var(--p)); }")

# P11
swap("index.tsx", "Take your last one and you win.' :", "Take your last one and you win.' + knows :")
swap("index.tsx", "  const then = preview?.change(`${who}.prizes_left`);\n",
     "  const then = preview?.change(`${who}.prizes_left`), known = side.prize_cards_known;\n"
     "  const knows = known?.length ? ` You have looked through your deck, so you know what they are: ${counted(known)}.` : '';\n")
print("done")
