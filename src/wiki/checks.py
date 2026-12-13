"""The checks that fail when a wiki says something the code does not do.

Each check returns a list of plain messages, one per fault, naming the card
key, the sentence or the entry. An empty list is a pass. `testing.py` holds
the pytest side (the decorators, the play window and the census over a folder);
this module is pure data in, messages out, except `proof_faults`, which asks
pytest what it collects.
"""

from __future__ import annotations

import re
import subprocess
import sys
from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from pathlib import Path

from .schema import CardKey, WikiPayload

REPO_ROOT = Path(__file__).resolve().parents[2]


# ── How printed text splits into sentences ───────────────────────────────────

_CLOSING_QUOTES = "\"'”’"


def split_sentences(text: str) -> list[str]:
    """The sentences of a card's printed rules text, in order.

    A sentence ends after `.`, `!` or `?` (and any closing quotes) followed by
    a space or the end of the text, and at a line break. Reminder text in
    parentheses stays inside its sentence: nothing inside parentheses ends a
    sentence, a line break inside them reads as a space, and parentheses that
    follow a sentence's end belong to that sentence.
    """
    sentences: list[str] = []
    buf: list[str] = []
    depth = 0

    def flush() -> None:
        sentence = "".join(buf).strip()
        if sentence:
            sentences.append(sentence)
        buf.clear()

    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        i += 1
        if ch in "\r\n":
            if depth:
                buf.append(" ")
            else:
                flush()
            continue
        buf.append(ch)
        if ch == "(":
            depth += 1
            continue
        if ch == ")" and depth:
            depth -= 1
            before = "".join(buf[:-1]).rstrip()
            if depth or not before or before[-1] not in ".!?":
                continue
        elif ch not in ".!?" or depth:
            continue
        while i < n and text[i] in _CLOSING_QUOTES:
            buf.append(text[i])
            i += 1
        if i < n and not text[i].isspace():
            continue
        rest = text[i:].lstrip(" \t")
        if rest.startswith("("):
            continue
        flush()
    flush()
    return sentences


# ── Checks 1 and 2: a behavior test per served card, each sentence covered ───


@dataclass(frozen=True)
class Registration:
    """One card behavior test, as `testing.card_test` and `testing.covers` registered it."""

    key: CardKey
    text_sha: str
    covers: tuple[str, ...]
    test_id: str


def census_faults(payload: WikiPayload, registrations: Iterable[Registration]) -> list[str]:
    by_key: dict[CardKey, list[Registration]] = {}
    for reg in registrations:
        by_key.setdefault(reg.key, []).append(reg)
    faults: list[str] = []
    for card in payload.cards:
        label = f"{card.key.name} ({card.key.module})"
        regs = sorted(by_key.get(card.key, []), key=lambda r: r.test_id)
        if not regs:
            faults.append(f"{label}: no behavior test is registered for it (its text_sha is {card.text_sha})")
            continue
        sentences = split_sentences(card.rules_text)
        covered: set[str] = set()
        for reg in regs:
            if reg.text_sha != card.text_sha:
                faults.append(
                    f"{label}: {reg.test_id} was written for other text "
                    f"(its text_sha is {reg.text_sha}; the printed text's is {card.text_sha})"
                )
            for sentence in reg.covers:
                if sentence in sentences:
                    covered.add(sentence)
                else:
                    faults.append(f"{label}: {reg.test_id} covers {sentence!r}, which is not a sentence of its text")
        faults.extend(f"{label}: no test covers {s!r}" for s in sentences if s not in covered)
    return faults


# ── Check 3: the verb floor ──────────────────────────────────────────────────

# Canonical zone names a probe reports: library, hand, battlefield, graveyard, exile, stack.


@dataclass(frozen=True)
class ObjectSnap:
    zone: str
    owner: str
    damage: int = 0
    counters: Mapping[str, int] = field(default_factory=dict)
    toughness: int | None = None  # a creature's on the battlefield, else None


@dataclass(frozen=True)
class Snapshot:
    """The state the floor compares: life and hand size per player, and every object."""

    life: Mapping[str, int]
    hand: Mapping[str, int]
    objects: Mapping[str, ObjectSnap]


Play = tuple[Snapshot, Snapshot]

_NUM = r"(?P<n>\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|x)\b"
# A verb and its object sit in one clause: "draw step, exile target card" holds no draw.
_GAP = r"[^.;,]*?"
_WORDS = {"a": 1, "an": 1, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
          "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10}
# Words just before a verb that make it no effect: "can't be destroyed", "would deal damage".
_NOT_AN_EFFECT = re.compile(
    r"\b(?:can[’']?t|cannot|don[’']?t|doesn[’']?t|didn[’']?t|won[’']?t|isn[’']?t|aren[’']?t|never|would|prevent\w*)\b"
    r"[^.;,]*\Z",
    re.IGNORECASE,
)


def _moves(before: Snapshot, after: Snapshot) -> list[tuple[ObjectSnap | None, ObjectSnap | None]]:
    out = []
    for oid in before.objects.keys() | after.objects.keys():
        b, a = before.objects.get(oid), after.objects.get(oid)
        if (b.zone if b else None) != (a.zone if a else None):
            out.append((b, a))
    return out


def _count_ok(count: int, n: int | None) -> bool:
    return count >= 1 if n is None else count == n


def _per_owner(pairs, test) -> dict[str, int]:
    counts: dict[str, int] = {}
    for b, a in pairs:
        if test(b, a):
            owner = (b or a).owner
            counts[owner] = counts.get(owner, 0) + 1
    return counts


def _life_deltas(before: Snapshot, after: Snapshot) -> list[int]:
    return [after.life.get(p, 0) - before.life.get(p, 0) for p in before.life.keys() | after.life.keys()]


def _dealt(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    if any(d < 0 and (n is None or -d == n) for d in _life_deltas(before, after)):
        return True
    for oid, b in before.objects.items():
        a = after.objects.get(oid)
        if a and a.zone == b.zone and a.damage > b.damage and (n is None or a.damage - b.damage == n):
            return True
        destroyed = a is None or a.zone == "graveyard"
        if b.zone == "battlefield" and b.toughness is not None and destroyed:
            if n is None or b.toughness - b.damage <= n:
                return True
    return False


def _drew(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    drawn = _per_owner(_moves(before, after), lambda b, a: b and a and b.zone == "library" and a.zone == "hand")
    if any(_count_ok(c, n) for c in drawn.values()):
        return True
    grew = [after.hand.get(p, 0) - before.hand.get(p, 0) for p in before.hand.keys() | after.hand.keys()]
    return any(g > 0 and _count_ok(g, n) for g in grew)


def _gained(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    return any(d > 0 and (n is None or d == n) for d in _life_deltas(before, after))


def _lost(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    return any(d < 0 and (n is None or -d == n) for d in _life_deltas(before, after))


def _moved(test: Callable[[ObjectSnap | None, ObjectSnap | None], bool]):
    def seen(before: Snapshot, after: Snapshot, n: int | None) -> bool:
        return any(test(b, a) for b, a in _moves(before, after))
    return seen


def _created(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    new = sum(1 for oid, a in after.objects.items() if oid not in before.objects and a.zone == "battlefield")
    return _count_ok(new, n)


def _countered(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    for oid, b in before.objects.items():
        a = after.objects.get(oid)
        if not a:
            continue
        for kind in b.counters.keys() | a.counters.keys():
            rose = a.counters.get(kind, 0) - b.counters.get(kind, 0)
            if rose > 0 and (n is None or rose == n):
                return True
    return False


def _discarded(before: Snapshot, after: Snapshot, n: int | None) -> bool:
    gone = _per_owner(_moves(before, after), lambda b, a: b and a and b.zone == "hand" and a.zone == "graveyard")
    return any(_count_ok(c, n) for c in gone.values())


@dataclass(frozen=True)
class Verb:
    name: str
    pattern: re.Pattern
    expects: str  # what a play must show; "{n}" reads "some" when the sentence gives no number
    seen: Callable[[Snapshot, Snapshot, int | None], bool]

    def expectation(self, n: int | None) -> str:
        return self.expects.replace("{n}", "some" if n is None else str(n))


def _verb(name: str, pattern: str, expects: str, seen) -> Verb:
    return Verb(name, re.compile(pattern, re.IGNORECASE), expects, seen)


VERBS: tuple[Verb, ...] = (
    _verb("deal N damage", rf"\bdeals?\b(?:\s+{_NUM})?{_GAP}\bdamage\b",
          "a player losing {n} life, an object taking {n} damage, or a creature with {n} or less toughness left "
          "destroyed", _dealt),
    _verb("draw N", rf"\bdraws?\b(?:\s+{_NUM})?{_GAP}\bcards?\b",
          "{n} cards going from a library to its owner's hand, or a hand growing by {n}", _drew),
    _verb("gain N life", rf"\bgains?\s+(?:{_NUM}\s+)?life\b", "a player gaining {n} life", _gained),
    _verb("lose N life", rf"\bloses?\s+(?:{_NUM}\s+)?life\b", "a player losing {n} life", _lost),
    _verb("destroy", r"\bdestroy(?:s|ed)?\b", "an object going from the battlefield to a graveyard",
          _moved(lambda b, a: b and b.zone == "battlefield" and (a is None or a.zone == "graveyard"))),
    _verb("exile", r"\bexiles?\b", "an object going to exile",
          _moved(lambda b, a: b and a and a.zone == "exile")),
    _verb("return to hand", rf"\breturns?\b{_GAP}\bto\s+{_GAP}\bhands?\b",
          "an object going to a hand from somewhere other than a library",
          _moved(lambda b, a: b and a and a.zone == "hand" and b.zone != "library")),
    _verb("create a token", rf"\bcreates?\b(?:\s+{_NUM})?{_GAP}\btokens?\b",
          "{n} new objects on the battlefield", _created),
    # "Add" counts only with a number after it, so "Add {G} for each creature with a counter" is mana, not this.
    _verb("add a counter", rf"\b(?:puts?|places?|adds?(?=\s+(?:\d+|an?|one|two|three|four|five|six|seven|eight|nine"
          rf"|ten)\b))\b(?:\s+{_NUM})?{_GAP}\bcounters?\b",
          "an object's counters of one kind rising by {n}", _countered),
    _verb("discard", rf"\bdiscards?\b(?:\s+{_NUM})?",
          "{n} cards going from a hand to its owner's graveyard", _discarded),
    _verb("search", rf"\bsearch(?:es)?\b{_GAP}\blibrar(?:y|ies)\b",
          "a card going from a library to a hand or the battlefield",
          _moved(lambda b, a: b and a and b.zone == "library" and a.zone in ("hand", "battlefield"))),
)


def verbs_in(sentence: str) -> list[tuple[Verb, int | None]]:
    """The table's verbs a sentence holds as effects, each with its number (None when it gives none)."""
    found: list[tuple[Verb, int | None]] = []
    for verb in VERBS:
        for match in verb.pattern.finditer(sentence):
            if _NOT_AN_EFFECT.search(sentence[: match.start()]):
                continue
            token = match.groupdict().get("n")
            n = None if token is None or token.lower() == "x" else int(token) if token.isdigit() else _WORDS[token.lower()]
            if (verb, n) not in found:
                found.append((verb, n))
    return found


def verb_faults(label: str, sentences: Iterable[str], plays: Sequence[Play]) -> list[str]:
    """For each covered sentence's verbs, a fault when no recorded play shows the matching change."""
    faults: list[str] = []
    for sentence in sentences:
        for verb, n in verbs_in(sentence):
            if not plays:
                faults.append(f"{label}: {sentence!r} says '{verb.name}', but the test recorded no play")
            elif not any(verb.seen(before, after, n) for before, after in plays):
                faults.append(f"{label}: {sentence!r} says '{verb.name}', but no play shows {verb.expectation(n)}")
    return faults


# ── Check 6: every proof exists ──────────────────────────────────────────────


def proof_faults(payload: WikiPayload, root: Path = REPO_ROOT) -> list[str]:
    """A fault for each manual or glossary entry whose proving test pytest does not collect.

    Collects only the files the entries name, in a subprocess, from `root`.
    """
    entries = [(f"manual {s.id!r}", s.proof) for s in payload.manual]
    entries += [(f"glossary {g.term!r}", g.proof) for g in payload.glossary]
    files = sorted({proof.split("::", 1)[0] for _, proof in entries if "::" in proof})
    present = [f for f in files if (root / f).is_file()]
    collected: set[str] = set()
    if present:
        run = subprocess.run(
            [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider", *present],
            cwd=root, capture_output=True, text=True,
        )
        collected = {line.strip() for line in run.stdout.splitlines() if "::" in line}
    faults = []
    for label, proof in entries:
        if "::" not in proof:
            faults.append(f"{label}: its proof {proof!r} is not a pytest id (path::test)")
        elif not any(c == proof or c.startswith((proof + "[", proof + "::")) for c in collected):
            faults.append(f"{label}: its proof {proof} is not collected")
    return faults
