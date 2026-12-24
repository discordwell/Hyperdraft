"""Whether the two readings of a card's words are one another turned round (``src/table/sides.py``): as it is printed, where
"you" is whoever plays it, and across the table, where "you" is the one who reads it there. For the test of each game that
has them. It does not know who a "they" is that is no player ("your cats lie down even when they lose"): read the list."""
from __future__ import annotations

import re

from src.table.sides import TOLD

TURNED = {"you": {"they", "them"}, "your": {"their"}, "yours": {"theirs"},
          "they": {"you"}, "them": {"you"}, "their": {"your"}, "theirs": {"yours"}}
_STARTS = {".", ":", ";", "!", "?", ",", "then"}


def _words(text: str) -> list[str]:
    return re.findall(r"[+-]?\d+(?:/[+-]?\d+)?|[\w'’-]+|[.,:;!?]", text.lower())


def faults(printed: str, across: str) -> list[str]:
    """What is wrong with ``across`` ("" where nothing changes), word by word: whoever is meant is turned round, whoever is
    told to do something is named, and nothing else is another."""
    said, turned = _words(printed), _words(across)
    starts = {i for i in range(len(said)) if i == 0 or said[i - 1] in _STARTS}
    told = {i for i, w in enumerate(said) if w in TOLD and (i in starts or said[i - 1] == "first" and i - 1 in starts)}
    if not across:
        named = [w for i, w in enumerate(said) if w in TURNED or i in told]
        return [f"no second reading, and it says {', '.join(named)}: {printed}"] if named else []
    wrong, at = [], 0
    for i, word in enumerate(said):
        if i in told and turned[at - 1:at] != ["first"]:
            if turned[at:at + 1] == ["they"]:
                at += 2 if turned[at + 1:at + 2] == ["can"] else 1
            else:
                wrong.append(f"nobody is named who should {word}: {across}")
        elif word == "first" and i + 1 in told and turned[at:at + 1] == ["they"]:
            at += 1
        got = turned[at] if at < len(turned) else "nothing"
        if got not in TURNED.get(word, {word}):
            return [*wrong, f"{word!r} has become {got!r}: {printed} / {across}"]
        at += 1
    return wrong + ([f"it goes on with {' '.join(turned[at:])}: {across}"] if at < len(turned) else [])
