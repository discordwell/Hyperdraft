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
    name: str
    cards: list[DeckEntry] = Field(min_length=1)
    line: str = ""
    art: str | None = None


class Question(_Model):
    """A small question about a rule, as a player asks it, and its answer."""

    ask: str = Field(min_length=1)
    answer: str = Field(min_length=1)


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
    """A way to win and what it is built on. Cards stand in square brackets, as in every text of `Hints`."""

    name: str = Field(min_length=1)
    text: str = Field(min_length=1)


class Mistake(_Model):
    wrong: str = Field(min_length=1)
    instead: str = Field(min_length=1)


class Against(_Model):
    deck: str = Field(min_length=1)
    text: str = Field(min_length=1)


class Hints(_Model):
    """What helps, not what holds: see `src/wiki/hints`."""

    play: list[str] = Field(min_length=1)
    ways: list[Way] = Field(min_length=3, max_length=5)
    mistakes: list[Mistake] = Field(min_length=10, max_length=10)
    against: list[Against]


class WikiPayload(_Model):
    game: str
    title: str
    rules_version: str
    manual: list[ManualSection]
    glossary: list[GlossaryEntry]
    cards: list[WikiCard]
    decks: list[WikiDeck]
    hints: Hints | None = None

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
