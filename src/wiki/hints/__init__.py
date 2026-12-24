"""What a friend who knows a game would tell you about it: how it plays, ways to win, what beginners get wrong, and what
helps against each deck.

One file a game, `src/wiki/hints/<game>.json`, in the shape of `schema.Hints`. A card is named in square brackets by the
name on its face, `[Chief Sato]`, so that any page can link and picture it. Unlike the rules, a hint is an opinion: it is
written by hand out of the rules, the played matches and `src/table/guides/<game>/`, and nothing proves it but reading
those again when a deck changes. `faults` finds what can be found without that: a card or a deck that is not there.
"""
from __future__ import annotations

import re
from pathlib import Path

from src.wiki import schema

HERE = Path(__file__).parent
LEFT = "In no ready deck"     # the draft's cards that are in none of its ten: nobody sits across from those
CARD = re.compile(r"\[([^\[\]]+)\]")


def read(game: str) -> schema.Hints | None:
    file = HERE / f"{game}.json"
    return schema.Hints.model_validate_json(file.read_text(encoding="utf-8")) if file.exists() else None


def texts(hints: schema.Hints) -> list[str]:
    return [*hints.play, *(s for w in hints.ways for s in (w.name, w.text)),
            *(s for m in hints.mistakes for s in (m.wrong, m.instead)), *(a.text for a in hints.against)]


def faults(wiki: schema.WikiPayload, hints: schema.Hints) -> list[str]:
    cards, decks = {c.face.name for c in wiki.cards}, [d.name for d in wiki.decks if d.name != LEFT]
    out = [f"no card is called [{name}]" for text in texts(hints) for name in CARD.findall(text) if name not in cards]
    against = [a.deck for a in hints.against]
    out += [f"no line against {d}" for d in decks if d not in against]
    out += [f"no deck is called {d}" for d in against if d not in decks]
    out += [f"{d} has two lines" for d in {d for d in against if against.count(d) > 1}]
    return out
