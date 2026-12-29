"""The wiki payload: one game's manual, glossary, cards and decks.

`GET /api/wiki/<game>` returns a `WikiPayload`. The client's types in
`frontend/src/pages/DraftWiki.tsx` mirror these models field for field.
"""

from __future__ import annotations

import hashlib
import re

from pydantic import BaseModel, ConfigDict, Field, model_validator


def text_sha(text: str) -> str:
    """sha256 of a card's printed rules text, as UTF-8, in hex."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def glossary_slug(term: str) -> str:
    """The id of a term's glossary entry is `glossary-<slug>`.

    Lowercase, each run of characters outside a-z and 0-9 becomes one `-`,
    leading and trailing `-` removed. The client (`glossarySlug`) and FE-1's
    `KeywordTip` use the same rule.
    """
    return re.sub(r"[^a-z0-9]+", "-", term.lower()).strip("-")


class _Model(BaseModel):
    model_config = ConfigDict(extra="forbid")


class CardKey(_Model):
    """A card definition: the module that defines it and its name (names repeat across sets)."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    module: str = Field(min_length=1)
    name: str = Field(min_length=1)


class Stat(_Model):
    label: str
    value: int | str


class CardFace(_Model):
    """What the card itself shows."""

    name: str
    cost: str | None
    type_line: str
    stats: list[Stat]
    icons: list[str]


class WikiCard(_Model):
    key: CardKey
    apart: bool = False
    """It is in no deck: a hero's power, or what other cards bring into play."""
    face: CardFace
    rules_text: str
    flavor: str
    stats: list[Stat]
    text_sha: str
    art: str | None = None
    """The card's picture, as `/api/pic/<art>` takes it."""
    group: str = ""
    """The heading it stands under among the cards."""

    @model_validator(mode="after")
    def _sha_matches_text(self) -> "WikiCard":
        if self.text_sha != text_sha(self.rules_text):
            raise ValueError(f"{self.key.name}: text_sha is not the sha256 of its rules_text")
        return self


class DeckEntry(_Model):
    key: CardKey
    count: int = Field(ge=1)


class WikiDeck(_Model):
    id: str | None = None
    """As the table knows it (`GET /api/table/games`); None for cards that are no deck to be played."""
    name: str
    cards: list[DeckEntry] = Field(min_length=1)
    line: str = ""
    art: str | None = None


class Question(_Model):
    """A small question, as a player asks it, and its answer."""

    ask: str = Field(min_length=1)
    answer: str = Field(min_length=1)
    also: list[str] = []
    """The same in other words, those of somebody who does not know the game's own yet. Nothing shows them, the search finds by them."""


class About(Question):
    """What people ask about one card, or about two together, that its words leave open (`src/wiki/about`)."""

    card: str = Field(min_length=1)
    """The name on its face, where the question stands; or `#` and the id of a chapter of the manual, or `d:` and the id of a deck."""


class ManualSection(_Model):
    id: str = Field(min_length=1)
    heading: str
    paragraphs: list[str]
    proof: str
    questions: list[Question] = []


class GlossaryEntry(_Model):
    term: str = Field(min_length=1)
    icon: str | None
    sentence: str
    proof: str


class Way(_Model):
    """A way to win. ``cards``: what it is built on, by the names on their faces, the ones to look for first."""

    name: str = Field(min_length=1)
    lines: list[str] = Field(min_length=1)
    cards: list[str] = []


class Hints(_Model):
    """What helps, not what holds (`src/wiki/hints`). The form every game of the site has for it: `Hints` in
    `yard/packages/wiki/src/hints.ts`. A card named in a line stands in square brackets."""

    play: list[str] = Field(min_length=1)
    ways: list[Way] = Field(min_length=3, max_length=6)
    mistakes: list[str] = Field(min_length=8, max_length=12)
    """The first sentence of each says what beginners do, the rest what to do instead."""
    helps: dict[str, str]
    """What helps against a deck, by the deck's id."""
    asks: list[Question] = []
    """What a player asks a friend: advice, and no rule."""


class WikiPayload(_Model):
    game: str
    title: str
    rules_version: str
    manual: list[ManualSection]
    glossary: list[GlossaryEntry]
    cards: list[WikiCard]
    decks: list[WikiDeck]
    hints: Hints | None = None
    about: list[About] = []

    @model_validator(mode="after")
    def _consistent(self) -> "WikiPayload":
        faults: list[str] = []
        card_keys = [c.key for c in self.cards]
        for key in sorted({k for k in card_keys if card_keys.count(k) > 1}, key=str):
            faults.append(f"card {key.name} ({key.module}) is listed twice")
        deck_keys = {e.key for d in self.decks for e in d.cards}
        for key in sorted(deck_keys - set(card_keys), key=str):
            faults.append(f"deck card {key.name} ({key.module}) has no card entry")
        for key in sorted({c.key for c in self.cards if not c.apart} - deck_keys, key=str):
            faults.append(f"card {key.name} ({key.module}) is in no served deck")
        for name in sorted({a.card for a in self.about} - {k.name for k in card_keys} - {f"#{s.id}" for s in self.manual} - {f"d:{d.id}" for d in self.decks}):
            faults.append(f"what is asked about {name} has no card")
        slugs = [glossary_slug(g.term) for g in self.glossary]
        for entry, slug in zip(self.glossary, slugs):
            if not slug:
                faults.append(f"glossary term {entry.term!r} has no letter or digit to make a slug")
        for slug in sorted({s for s in slugs if s and slugs.count(s) > 1}):
            faults.append(f"glossary terms share the slug {slug!r}")
        ids = [s.id for s in self.manual]
        for sid in sorted({i for i in ids if ids.count(i) > 1}):
            faults.append(f"manual section id {sid!r} is used twice")
        if faults:
            raise ValueError("; ".join(faults))
        return self
