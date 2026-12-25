"""What a card prints against what happened when it was played: for the class tests of Magic's cards and the draft's."""
from __future__ import annotations

import itertools
import re
from dataclasses import dataclass
from typing import Any, Callable, Iterable

from src.wiki.checks import ObjectSnap, Snapshot, split_sentences, verbs_in

_WORD = "flying|trample|haste|vigilance|lifelink|deathtouch|menace|indestructible|first strike|double strike|reach|defender"
_WORDS = rf"((?:(?:{_WORD})(?:, and |, | and )?)+)"
_HAS = re.compile(rf"\b(?:gains?|have|has|with) {_WORDS}|\bgets? \S+ and (?:gains?|have|has) {_WORDS}")
_SIZE = re.compile(r"\bgets? ([+−-]\d+)/([+−-]\d+)")
_NEW = re.compile(r"\b[Cc]reates?\b[^.]*? (\d+)/(\d+) ")
_BECOMES = re.compile(r"\b(?:becomes a|base power and toughness) (\d+)/(\d+)")
_MILL = re.compile(r"\b[Mm]ills? (a|two|three|four)\b")
_BLINK = re.compile(r"\bthen returns? (?:it|that card|those cards) to the battlefield")


@dataclass
class Body:
    size: tuple[int, int]
    printed: tuple[int, int]
    words: frozenset


@dataclass
class Seen:
    """The table at one moment. ``came``: a thing on it -> since when."""
    table: Snapshot
    bodies: dict[str, Body]
    came: dict[str, Any]


Shows = Callable[[Seen, Seen], bool]


def thing(zone: str, owner: Any, damage: int = 0, counters: dict | None = None) -> ObjectSnap:
    return ObjectSnap(zone=zone, owner=str(owner), damage=damage, counters=counters or {})


def _grew(p: int, t: int, each: bool) -> Shows:
    """Somebody is as much larger or smaller as that (or some times that, ``each``); so large a blow is seen by who is gone."""
    def shows(b: Seen, a: Seen) -> bool:
        by = [(body.size[0] - was[0], body.size[1] - was[1]) for i, body in a.bodies.items()
              for was in [b.bodies[i].size if i in b.bodies else body.printed]]
        return any((k * p, k * t) in by for k in range(1, 9 if each else 2)) or t < -6 and bool(set(b.bodies) - set(a.bodies))
    return shows


def _milled(n: int) -> Shows:
    return lambda b, a: n == sum(o.zone == "graveyard" and i in b.table.objects and b.table.objects[i].zone == "library" for i, o in a.table.objects.items())


def promises(text: str) -> list[tuple[str, Shows]]:
    """What a card prints, piece by piece: its verbs with their numbers, what it makes of a creature, its words."""
    text = re.sub(r"\s*\([^)]*\)|\b(?:[Ii]f|Whenever|When|At) [^,.]*,|\bin exile\b", "", text)     # no reminders, no conditions, no moments
    out: list[tuple[str, Shows]] = []
    for said in split_sentences(text):
        if _BLINK.search(said):
            out.append((f"went and came back: {said}", lambda b, a: any(a.came.get(i, at) != at for i, at in b.came.items())))
            continue
        each = "for each" in said
        for verb, n in verbs_in(re.sub(r"\b(?:an?|one|1)\b", "some", said) if each else said):
            out.append((f"{verb.name} ({n}): {said}", lambda b, a, verb=verb, n=n: verb.seen(b.table, a.table, n)))
        for size in _NEW.findall(said):
            out.append((f"a new {size}: {said}", lambda b, a, size=tuple(map(int, size)): any(x.printed == size for i, x in a.bodies.items() if i not in b.table.objects)))
        for size in _BECOMES.findall(said):
            out.append((f"becomes {size}: {said}", lambda b, a, size=tuple(map(int, size)): any(x.size == size for x in a.bodies.values())))
        for by in _SIZE.findall(said):
            out.append((f"gets {by}: {said}", _grew(*(int(n.replace("−", "-")) for n in by), each)))
        for n in _MILL.findall(said):
            out.append((f"mills {n}: {said}", _milled(["a", "two", "three", "four"].index(n) + 1)))
        for word in re.findall(_WORD, " ".join(w for found in _HAS.findall(said) for w in found)):
            out.append((f"{word}: {said}", lambda b, a, word=word: any(word in x.words and (i not in b.bodies or word not in b.bodies[i].words) for i, x in a.bodies.items())))
    return out


def never_shown(names: Iterable[str], text: Callable[[str], str], play: Callable[[str, int], Iterable[tuple[Seen, Seen]]], most: int) -> list[str]:
    """Each card is played from one position after another until all it prints has been seen; what is left after ``most``.

    ``play`` gives (before, after) of the moments that were the card's own."""
    out = []
    for name in names:
        left = [("it does something", lambda b, a: True), *promises(text(name))]
        for before, after in itertools.chain.from_iterable(play(name, n) for n in range(most)):
            if not (left := [(said, shows) for said, shows in left if not shows(before, after)]):
                break
        out += [f"{name}: {said}" for said, _ in left]
    return out
