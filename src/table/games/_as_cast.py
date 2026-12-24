"""What a spell on the stack says, once everything that was chosen while it was cast is known (reported 2026-12-24: the X
that an answer hangs on stood nowhere): its X is a number, of several modes only the chosen ones are left, and what hangs on
an additional cost is settled. For both games played by Magic's rules."""
from __future__ import annotations

import re
from typing import Optional

#: "Kicker {4} (You may ...)", "As an additional cost to cast this spell, you may ...": an offer that was taken or not.
_OFFER = re.compile(r"^(?:Kicker\b|As an additional cost to cast this spell, you may ).*(?:\n|$)", re.M)
_WAS_PAID = r"if (?:this spell was kicked|it was kicked|evidence was collected|this spell's additional cost was paid), "
_SETTLED = re.compile(f"^{_WAS_PAID}(?:instead )?", re.I)
_X_IS = re.compile(r"^If X is (\d+) or more, ")
_SENTENCES = re.compile(r"(?<=\.)\s+(?![a-z(])")
#: A number that the paid sentence only puts in place of another.
_NUMBERS = (re.compile(r"(deals )\d+( damage)"), re.compile(r"(gets )[-+]\d+/[-+]\d+()"))


def as_cast(text: str, x: Optional[int] = None, paid: Optional[bool] = None) -> str:
    """``text`` of a spell cast with this X, its additional cost ``paid`` or not; None where it has none."""
    if paid is not None:
        text = "\n".join(line for line in (_settled(line, paid) for line in _OFFER.sub("", text).split("\n")) if line)
    if x is not None:
        text = "\n".join(line for line in (_counted(line, x) for line in text.split("\n")) if line)
    return text


def _settled(line: str, paid: bool) -> str:
    if re.match(r"When\w* ", line) and (hangs := re.search(_WAS_PAID, line)):      # "When this creature enters, if it was kicked, ..."
        return line[:hangs.start()] + line[hangs.end():] if paid else ""
    said: list[str] = []
    for sentence in _SENTENCES.split(line):
        does = _SETTLED.sub("", sentence)
        if does == sentence:
            said.append(sentence)
        elif "instead" not in sentence:
            if not paid:        # and what follows from it goes with it
                break
            said.append(_begins(does))
        elif paid:              # it takes the place of the sentence before it, or of the number in it
            does = re.sub(r" instead\b", "", does)
            said[-1] = next((number.sub(new[0], said[-1], count=1) for number in _NUMBERS
                             if number.search(said[-1]) and (new := number.search(does))), _begins(does))
    return " ".join(said)


def _counted(line: str, x: int) -> str:
    if "where X is" in line:    # another X, which the card itself counts
        return line
    said = []
    for sentence in _SENTENCES.split(line):
        if (least := _X_IS.match(sentence)) is not None:
            if x < int(least[1]):
                continue
            sentence = _begins(sentence[least.end():])
        said.append(re.sub(r"(?<!\{)\bX\b(?!\})", str(x), sentence))
    return " ".join(said)


def _begins(sentence: str) -> str:
    return sentence[:1].upper() + sentence[1:]


def bullets(text: str) -> list[str]:
    """What stands behind each "•" of "Choose one —"."""
    return [line[1:].strip() for line in text.split("\n") if line.startswith("•")]
