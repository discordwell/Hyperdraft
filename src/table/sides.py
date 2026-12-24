"""A card's words turned to whoever reads them across the table.

A card is printed for the one who plays it: "you" is its owner, "they" the other side. On a card of theirs that is the wrong
way round, because there the reader is "you" too. ``across`` writes the other reading by rule. English lets it: "you" and
"they" take the same verb. It cannot know whom a "they" means that is no player, nor how a sentence sounds, so each game's
test checks all its cards (``tests/table/two_readings.py``), somebody reads the list once, and what comes out crooked is
written by hand beside the card. The board sends it as ``across`` with the cards of theirs, and the page picks it
(``frontend/src/table/kit/sides.ts``).
"""
from __future__ import annotations

import re
from functools import lru_cache

_TURNED = {"your": "their", "yours": "theirs", "yourself": "themselves", "they": "you", "them": "you", "their": "your", "theirs": "yours",
           "themselves": "yourself"}
#: After one of these "you" is whom something is done to: "to you", "draws you a card". Else it is who does it: "if you attack".
_WHOM = re.compile(r"(?:^|\W)(?:to|for|from|at|of|with|against|than|by|on|behind|between|beside|past|near|"
                   r"(?:asks?|attacks|brings?|costs?|deals?|draws|earns|gets?|gives?|helps?|hits?|hurts?|leaves?|lets?|makes?|pays?|saves?|sends?|shows?|tells?))\s$", re.I)
#: "than you do", "from you attack": who does something may stand there too.
_DOES = re.compile(r"^\s(?:do|have|can|may|control|own|play|attack|draw|pay|lay|bring|give|lose|win)\b", re.I)
#: What a card tells its owner to do, where nobody is named: "Draw a card." Across the table it is "They draw a card."
TOLD = frozenset((
    "add attach bet bolt break bring build choose copy deal destroy discard double draw exhaust exile find gain give heal hit launch light load look lose make melt move pay "
    "pick play put ready repair return reveal run scrap search shuffle sink swap take throw trade turn weld wipe").split())
_CLAUSE = re.compile(rf"(^|[.:;!?]\s+|,\s+(?:then\s+)?)((?:first\s+)?(?:{'|'.join(sorted(TOLD))})\b)(?!,)", re.I)
_SIDE = re.compile(r"\b(you|yourself|yours?|they|them|theirs?|themselves)\b", re.I)
_QUOTED = re.compile(r"(\"[^\"]*\"|“[^”]*”)")


def _like(word: str, said: str) -> str:
    return word[0].upper() + word[1:] if said[0].isupper() else word


def _turn(text: str) -> str:
    def side(m: re.Match[str]) -> str:
        said = m.group().lower()
        if said == "you":
            whom = _WHOM.search(m.string[:m.start()]) and not _DOES.match(m.string[m.end():])
            return _like("them" if whom else "they", m.group())
        return _like(_TURNED[said], m.group())

    def told(m: re.Match[str]) -> str:
        first = m.group(2)[0].isupper()
        return f"{m.group(1)}\0{'T' if first else 't'}hey {m.group(2)[0].lower()}{m.group(2)[1:]}"

    # Who is told to do something is named first, and that name is kept as it is.
    return re.sub(r"\0", "", "".join(part if part.startswith("\0") else _SIDE.sub(side, part) for part in re.split(r"(\0[Tt]hey)", _CLAUSE.sub(told, text))))


@lru_cache(maxsize=4096)
def across(text: str) -> str:
    """The other reading, or "" where nothing changes. What stands in quotes stays."""
    turned = "".join(part if i % 2 else _turn(part) for i, part in enumerate(_QUOTED.split(text)))
    return "" if turned == text else turned


# ── where the sides have names ───────────────────────────────────────────────────────────────────────────────────────
#: What a card may tell its owner to do, in a game that names its sides.
_ORDERS = TOLD | {"burn", "close", "point", "show", "wreck"}
_SAID = re.compile(rf"(?P<lead>^|[:]\s+|,\s+(?:then\s+)?)(?P<told>(?:{'|'.join(sorted(_ORDERS))})\b)|\b(?P<you>yours?|you)\b", re.I)
_SENTENCE = re.compile(r"(?<=[.!?])\s+")


def told_to(text: str, who: str, other: str) -> str:
    """The words of a card of ``who`` ("the guards") as ``other`` ("the thieves") reads them, or "" where they are the same.
    Every "you" on it is ``who``, and so is whoever it tells to do something; they are named once, and in every sentence
    anew where the card speaks of the other side too."""
    both, named, out = re.search(rf"\b(?:{other}|they|them)\b", text, re.I), False, []

    def said(m: re.Match[str]) -> str:
        nonlocal named
        again, named = named, True
        if m["told"]:
            by = "they" if again else who
            return f"{m['lead']}{_like(by, m['told'])} {m['told'].lower()}"
        word = m["you"].lower()
        if word == "you":
            whom = _WHOM.search(m.string[:m.start()]) and not _DOES.match(m.string[m.end():])
            return _like(("them" if whom else "they") if again else who, m["you"])
        if word == "your":
            return _like("their" if again else f"{who}'", m["you"])
        return "theirs" if again else who if re.search(r"\bof\s$", m.string[:m.start()]) else f"{who}'"

    for sentence in _SENTENCE.split(text):
        named = named and not both
        out.append(_SAID.sub(said, sentence))
    turned = " ".join(out)
    return "" if turned == text else turned
