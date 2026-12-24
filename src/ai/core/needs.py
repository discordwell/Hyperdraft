"""Why a card of the hand cannot be played now, in the few words that stand at it: what both Magic games say alike.

Each game finds out for itself what is in the way (``src/ai/mtg/why.py``, ``src/ai/draft/why.py``) and puts it as one of
these. The reason given is the first a person would name, and it is true to the letter: with it gone, the card is a move,
or something else is in the way."""
from __future__ import annotations

from itertools import combinations_with_replacement
from typing import Callable, Iterable

THEIR_TURN = "Only on your turn"
WAITS = "Not while something waits"         # a spell or an ability has still to happen
FIGHT = "Not during the fight"
MAIN = "Only in your main phase"
ATTACK_FIRST, BLOCK_FIRST = "First say who attacks", "First say who blocks"
NO_AIM = "Nothing to aim it at"
DEFENDS, TAPPED, CAME = "It has defender", "It is tapped", "It came this turn"  # why a creature on the table cannot attack
FORBIDDEN = "A card says it cannot attack"

COLOURS = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green", "C": "colorless"}
_NUMBER = {1: "One land", 2: "Two lands", 3: "Three lands"}
_MOST = 20


def lands_a_turn(n: int) -> str:
    return f"{_NUMBER.get(n, f'{n} lands')} a turn"


def missing(pays: Callable[[tuple[str, ...]], bool], wants: Iterable[str], least: int) -> list[tuple[str, ...]]:
    """What mana would have to be there beside what is: the smallest handfuls that pay, and of these the ones with the most
    of any kind ("*"). ``pays`` says it of a handful of "*" and of the letters in ``wants``; ``least``: fewer are not enough."""
    letters = [c for c in COLOURS if c in set(wants)]
    for n in range(max(least, 1), _MOST):
        for coloured in range(n + 1 if letters else 1):
            found = [some for own in combinations_with_replacement(letters, coloured) if pays(some := ("*",) * (n - coloured) + own)]
            if found:
                return found
    return []


def needs(short: list[tuple[str, ...]], few: bool, lands: Iterable[Iterable[str]], fresh: bool) -> str:
    """``short``, as ``missing`` found it, in words: "Needs 2 more lands", or the colour where a land in sight of its player
    would not do. ``few``: there is less mana than the card costs, whatever its colours. ``lands``: the colours each land
    in sight makes. ``fresh``: none of their mana is spent; where some is, what is short this turn is mana and no land."""
    first, any_does = short[0], {c for some in short for c in some}
    if "*" in first or few and all(any_does.intersection(makes) for makes in lands):
        n = len(first)
        return f"Needs {n} more {'mana' if not fresh else 'land' if n == 1 else 'lands'}"
    if len(first) == 1:
        return "Needs 1 more " + " or ".join(COLOURS[c] for (c,) in short)
    return "Needs " + " and ".join(f"{first.count(c)} more {COLOURS[c]}" for c in COLOURS if c in first)
