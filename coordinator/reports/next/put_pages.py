"""Lays the sections of pages.txt at the end of the games' pages (once: a section that is there already is replaced)."""
import re
from pathlib import Path

DOCS = Path("~/wt/next/docs/cards")
text = (Path(__file__).parent / "pages.txt").read_text(encoding="utf-8")
MENDS = [
    ("which more thinking does in none of the other games.", "which more thinking did in none of the games where it was counted."),
    ("The Black Files hold one Black Vault: without it they lost up to 32 of 100 more, with two they won too much.",
     "The Black Files hold one Black Vault: with it they won 11 to 32 more of 100 against each deck of thieves, and with two more still."),
    ("What a side has drawn by the end tells who won, since who lives longer draws more.", "What a side has drawn by the end lets out who won, since the winner drew last."),
]
for a, b in MENDS:
    assert text.count(a) == 1, a
    text = text.replace(a, b)
for part in re.split(r"^=== ", text, flags=re.M)[1:]:
    game, body = part.split("\n", 1)
    page = DOCS / f"{game}.md"
    old = page.read_text(encoding="utf-8")
    old = old.split("\n## For whoever builds on\n")[0].rstrip("\n")
    if game == "yugioh":
        old = old.replace("The first match is Warriors against Goat Control.", "The first match is Warriors against Dragons.")
        assert "Warriors against Dragons." in old
    page.write_text(old + "\n\n" + body.strip("\n") + "\n", encoding="utf-8")
    print(game, len(body.split()), "words")
