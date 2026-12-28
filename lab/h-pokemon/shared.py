from pathlib import Path
p = Path("~/hands/SHARED.md")
s = p.read_text().rstrip("\n")
s += """
| Wiki: the round number of a step lies on the first of three cards; Hints: a wide gap between the cards and their words, every mistake with the same grey book; a deck: the count lies on the last word of a card; Words: a sign's note only says again what stands beside it, and covers the next sign | Pokémon W1-W4, W6, all | h-pokemon (wiki/dress.css, src/wiki/entries.py) | in work |
"""
p.write_text(s)
