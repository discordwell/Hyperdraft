"""The signs both Magic tables draw, by the names their chapters of the wiki use (`magic/told.tsx`)."""
from __future__ import annotations

import re

from tests.client import client_source

#: Printed on every card, and drawn by `Pip`: mana, and the arrow of a card that is tapped for it.
MANA = re.compile(r"[WUBRGXT]|\d+|[WUBRG]/[WUBRG]")


def words() -> list[str]:
    """What a creature has that has a sign: "flying", "can't be blocked"."""
    keys = client_source("magic/signs.tsx").split("const PATHS")[1].split("\n};")[0]
    return [a or b or c for a, b, c in re.findall(r"""^  (?:'([^']+)'|"([^"]+)"|(\w+)): 'M""", keys, re.M)]


def name_of(word: str) -> str:
    return "is" + "".join(w.capitalize() for w in re.split(r"[^a-z]+", word.replace("'", "")) if w)


def drawn(game: str, own_words: set[str]) -> set[str]:
    """Every sign of the table: its own, and those of the words its cards can have."""
    own = client_source(f"games/{game}/manual.tsx").split("SIGNS: Readonly")[1].split("\n};")[0]
    return set(re.findall(r"^  (\w+)[:(]", own, re.M)) | {name_of(w) for w in own_words}


def told(book) -> set[str]:
    """Every sign the chapter tells of, but mana."""
    chapter = next(s for s in book.manual if s.id == "signs")
    return {name for name in re.findall(r"\{([^{}:]+)[^{}]*\}", " ".join(chapter.paragraphs)) if not MANA.fullmatch(name)}


def marked_as_words(book) -> set[str]:
    """Names the page would take for a word of the glossary, before it draws the sign."""
    entries = "|".join(re.escape(g.term.lower()) for g in book.glossary)
    return {name for name in told(book) if re.search(rf"(?<![a-z0-9])(?:{entries})(?:s|es)?(?![a-z0-9])", name.lower())}
