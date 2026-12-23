"""Whether the two readings of a card's words are one another turned round (``frontend/src/table/kit/sides.ts``): as it is
printed, where "you" is whoever plays it, and across the table, where "you" is the one who reads it there."""
from __future__ import annotations

import re

TURNED = {"you": {"they", "them"}, "your": {"their"}, "yours": {"theirs"},
          "they": {"you"}, "them": {"you"}, "their": {"your"}, "theirs": {"yours"}}
#: What only the owner of a card is told to do: "draw a card" is "they draw a card" across the table.
TOLD = {"bet", "break", "destroy", "double", "draw", "gain", "look", "put", "take", "wipe"}


def _words(text: str) -> list[str]:
    return re.findall(r"[+-]?\d+(?:/[+-]?\d+)?|[\w'’-]+", text.lower())


def faults(printed: str, across: str) -> list[str]:
    """What is wrong with ``across`` ("" where nothing changes), word by word: whoever is meant is turned round, whoever is
    told to do something is named, and nothing else is another."""
    said, turned = _words(printed), _words(across)
    named = [w for i, w in enumerate(said) if w in TURNED or (w in TOLD and (i == 0 or said[i - 1] not in {*TURNED, "may"}))]
    if not across:
        return [f"no second reading, and it says {', '.join(named)}: {printed}"] if named else []
    wrong, at = [], 0
    for word in said:
        if word in TOLD and turned[at:at + 1] == ["they"]:
            at += 2 if turned[at + 1:at + 2] == ["can"] else 1
        got = turned[at] if at < len(turned) else "nothing"
        if got not in TURNED.get(word, {word}):
            return [f"{word!r} has become {got!r}: {printed} / {across}"]
        if word in TOLD and turned[at - 1] not in ("they", "can", "you") and (at == 0 or turned[at - 1] != "and"):
            wrong.append(f"nobody is named who should {word}: {across}")
        at += 1
    return wrong + ([f"it goes on with {' '.join(turned[at:])}: {across}"] if at < len(turned) else [])
