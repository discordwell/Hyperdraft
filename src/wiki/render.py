"""Build a payload's parts. Every number in manual and glossary text comes from code.

A heading, paragraph, glossary term or glossary sentence is a template. Its
numbers come only through `{NAME}` slots, filled from the game's
rules-constants module (or a mapping, or a class of constants); a name that
holds a digit, such as a card called "SCP-0863", goes through a slot too.
`{{` and `}}` write literal braces. `render` refuses a digit written into a
template and a slot with no constant, naming the template and its text.

Card rules text is not a template: `card` takes it exactly as the card
definition prints it.
"""

from __future__ import annotations

import hashlib
import re
from collections.abc import Iterable, Mapping

from .schema import (
    CardFace,
    CardKey,
    DeckEntry,
    GlossaryEntry,
    ManualSection,
    Question,
    Stat,
    WikiCard,
    WikiDeck,
    text_sha,
)

_TOKEN = re.compile(r"\{\{|\}\}|\{([^{}]*)\}")
_SLOT = re.compile(r"[A-Z][A-Z0-9_]*\Z")
_DIGIT = re.compile(r"\d")


class TemplateError(ValueError):
    """A template wrote a number itself, or named a slot with no constant."""


def constants_of(source: object) -> dict[str, object]:
    """The UPPER_CASE names of a constants module, class or mapping."""
    items = source.items() if isinstance(source, Mapping) else vars(source).items()
    return {k: v for k, v in items if _SLOT.match(k)}


def render(name: str, template: str, constants: object) -> str:
    values = constants_of(constants)
    out: list[str] = []
    literal: list[str] = []
    pos = 0
    for match in _TOKEN.finditer(template):
        literal.append(template[pos:match.start()])
        out.append(template[pos:match.start()])
        token = match.group(0)
        if token in ("{{", "}}"):
            out.append(token[0])
        else:
            slot = match.group(1)
            if not _SLOT.match(slot):
                raise TemplateError(f"template {name!r}: {token} is not a slot (an UPPER_CASE constant): {template!r}")
            if slot not in values:
                raise TemplateError(f"template {name!r}: slot {token} has no constant: {template!r}")
            out.append(str(values[slot]))
        pos = match.end()
    literal.append(template[pos:])
    out.append(template[pos:])
    written = "".join(literal)
    if "{" in written or "}" in written:
        raise TemplateError(f"template {name!r}: a brace opens or closes nothing (write {{{{ or }}}}): {template!r}")
    if _DIGIT.search(written):
        raise TemplateError(
            f"template {name!r}: a digit is written into the template; numbers come through slots: {template!r}"
        )
    return "".join(out)


def section(constants: object, id: str, heading: str, paragraphs: Iterable[str], proof: str,
            questions: Iterable[tuple[str, ...]] = ()) -> ManualSection:
    """`questions`: each a question, its answer, and behind them other words for the question (`Question.also`)."""
    return ManualSection(
        id=id,
        heading=render(f"{id}.heading", heading, constants),
        paragraphs=[render(f"{id}.p{i}", p, constants) for i, p in enumerate(paragraphs, 1)],
        proof=proof,
        questions=[Question(ask=render(f"{id}.q{i}", ask, constants), answer=render(f"{id}.a{i}", answer, constants), also=also)
                   for i, (ask, answer, *also) in enumerate(questions, 1)],
    )


def glossary_entry(constants: object, term: str, sentence: str, proof: str, icon: str | None = None) -> GlossaryEntry:
    shown = render(f"glossary {term}", term, constants)
    return GlossaryEntry(
        term=shown,
        icon=icon,
        sentence=render(f"glossary {shown}", sentence, constants),
        proof=proof,
    )


def card(
    module: str,
    name: str,
    *,
    apart: bool = False,
    rules_text: str,
    cost: str | None,
    type_line: str,
    face_stats: Mapping[str, int | str] | None = None,
    icons: Iterable[str] = (),
    flavor: str = "",
    stats: Mapping[str, int | str] | None = None,
    art: str | None = None,
    group: str = "",
) -> WikiCard:
    return WikiCard(
        key=CardKey(module=module, name=name),
        apart=apart,
        face=CardFace(
            name=name,
            cost=cost,
            type_line=type_line,
            stats=[Stat(label=k, value=v) for k, v in (face_stats or {}).items()],
            icons=list(icons),
        ),
        rules_text=rules_text,
        flavor=flavor,
        stats=[Stat(label=k, value=v) for k, v in (stats or {}).items()],
        text_sha=text_sha(rules_text),
        art=art,
        group=group,
    )


def deck(name: str, counts: Mapping[CardKey, int], line: str = "", art: str | None = None) -> WikiDeck:
    return WikiDeck(name=name, cards=[DeckEntry(key=k, count=c) for k, c in counts.items()], line=line, art=art)


def rules_version(constants: object, cards: Iterable[WikiCard]) -> str:
    """Twelve hex digits that change when a rules constant or a card's printed text changes."""
    h = hashlib.sha256()
    for k, v in sorted(constants_of(constants).items()):
        h.update(f"{k}={v!r}\n".encode())
    for sha in sorted(c.text_sha for c in cards):
        h.update(sha.encode())
    return h.hexdigest()[:12]
