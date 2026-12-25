"""What a card prints against what happened when it was played: for the class tests of Magic's cards and the draft's.

A play is (before, after) of one step in which the card itself did something; ``Seen`` is what is compared."""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Callable, Iterable

from src.wiki.checks import ObjectSnap, Snapshot, split_sentences, verb_faults

WORDS = ("flying", "trample", "haste", "vigilance", "lifelink", "deathtouch", "menace", "indestructible", "first strike", "double strike",
         "reach", "defender", "shadow")
_WORD = "|".join(WORDS)
_HAS = re.compile(rf"\b(?:gains?|have|has|with) (?=(?:[+\-/\dX]+ and )?(?:{_WORD})\b)((?:(?:{_WORD})(?:, and |, | and )?)+)")
_SIZE = re.compile(r"\bgets? ([+−-]\d+)/([+−-]\d+)")
_BLINK = re.compile(r"\bthen returns? (?:it|that card|those cards) to the battlefield")


@dataclass
class Seen:
    """``bodies``: a creature on the table -> (power, toughness, its words); ``came``: a thing on the table -> since when."""
    table: Snapshot
    bodies: dict[str, tuple[int, int, frozenset]]
    came: dict[str, Any]


def thing(zone: str, owner: Any, damage: int = 0, counters: dict | None = None) -> ObjectSnap:
    return ObjectSnap(zone=zone, owner=str(owner), damage=damage, counters=counters or {})


def _grew(plays: list[tuple[Seen, Seen]], p: int, t: int) -> bool:
    """Somebody is as much larger or smaller as that; who shrinks may be gone with it."""
    return any((a.bodies[i][0] - b[0], a.bodies[i][1] - b[1]) == (p, t) if i in a.bodies else t < 0 and b[1] <= -t
               for before, a in plays for i, b in before.bodies.items()) or any(
        i not in before.bodies and size[0] >= p > 0 for before, a in plays for i, size in a.bodies.items())


def missing(name: str, text: str, plays: list[tuple[Seen, Seen]]) -> list[str]:
    """What the card prints and no play has shown: its verbs with their numbers, what it adds to a creature, its words."""
    text = re.sub(r"\s*\([^)]*\)|\b[Ii]f [^,.]*,|\bin exile\b", "", text)     # no reminders, no conditions
    out = []
    for sentence in split_sentences(text):
        if _BLINK.search(sentence):
            if not any(i in a.came and a.came[i] != at for b, a in plays for i, at in b.came.items()):
                out.append(f"{name}: nothing went and came back: {sentence!r}")
            continue
        out += verb_faults(name, [sentence], [(b.table, a.table) for b, a in plays])
        out += [f"{name}: nobody got {p}/{t}: {sentence!r}" for p, t in _SIZE.findall(sentence) if not _grew(plays, _n(p), _n(t))]
        for words in _HAS.findall(sentence):
            for word in re.findall(_WORD, words):
                if not any(word in body[2] and word not in b.bodies.get(i, (0, 0, ()))[2] for b, a in plays for i, body in a.bodies.items()):
                    out.append(f"{name}: nobody got {word}: {sentence!r}")
    return out


def _n(signed: str) -> int:
    return int(signed.replace("−", "-"))


def never_shown(names: Iterable[str], text: Callable[[str], str], play: Callable[[str, int], list], most: int) -> list[str]:
    """Each card is played from one position after another until all it prints has been seen; what is left after ``most``."""
    out = []
    for name in names:
        plays: list = []
        for n in range(most):
            if (got := play(name, n)):
                plays += got
                if not (left := missing(name, text(name), plays)):
                    break
        else:
            out += left if plays else [f"{name}: it was never played"]
    return out
