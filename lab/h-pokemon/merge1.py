"""Door.tsx: my place for the longest words, and the other side's own sentence (`across`) of h-kindling's change, together."""
import re
from pathlib import Path

path = Path("~/wt/h-pokemon/frontend/src/table/Door.tsx")
text = path.read_text()
halves = re.findall(r"<<<<<<< HEAD\n.*?>>>>>>> origin/cards/main\n", text, re.S)
assert len(halves) == 2
text = text.replace(halves[0],
                    "  const { pointed, of } = usePointed(game.tellsPointed), told = pointed ?? deck;\n"
                    "  const lineOf = (d: Deck | undefined) => (!yours && d?.across) || d?.line || '', line = lineOf(told);\n"
                    "  const most = decks.map(lineOf).reduce((all, one) => (one.length > all.length ? one : all), '');\n")
text = text.replace(halves[1],
                    "        <div className=\"t-seat-words\" data-pointed={told === deck ? undefined : ''}><small>{title}</small><strong>{told?.name}</strong>"
                    "{line && <p data-most={most}><span>{line}</span></p>}</div>\n")
path.write_text(text)
print("done")
