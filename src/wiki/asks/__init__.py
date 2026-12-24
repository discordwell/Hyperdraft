"""What people ask in the middle of a match: of one card, of a card and another, of the computer they play against.

`src/wiki/asks/<game>.py` has `asked()`, which gives rows `(where, ask, answer, *also)`: `where` is a card's name or, behind a
`#`, the id of a chapter; `also` are other words for the question, which only the search sees. Two kinds of row stand there:

- made, for all cards of the game at once, out of the cards and what the core itself says may not be done ("When can I play
  this card?", "What beats it?"). A new card has its answers without anybody writing them.
- by hand, what follows from the rules only when two things meet, and advice. Each rule among them is played by a test in
  `tests/wiki/test_asks_<game>.py`.

`COMPUTER` is the chapter about the opponent, the same in every game but for what `asked()` puts under `#computer`.
"""
from __future__ import annotations

import importlib
import importlib.util
from collections.abc import Iterable, Iterator

from src.wiki.schema import ManualSection, Question, WikiPayload

Row = tuple[str, ...]
"""Where it stands, the question, its answer, and other words for the question."""

COMPUTER = ManualSection(
    id="computer",
    heading="The computer you play against",
    paragraphs=[
        "It plays by the same rules as you, with a deck that is shuffled like yours, and sees no more than you would in its place. What it cannot see it guesses at.",
        "Regular looks at its own turn. Hard also plays out what you could do after it, and looks for a win that nothing can stop.",
    ],
    proof="tests/wiki/test_computer.py::test_it_plays_the_same_whatever_lies_where_it_cannot_see",
    questions=[
        Question(ask="Does the computer know my cards?", answer="No. It sees what you would see in its place, and guesses the rest: your hand, what lies face down, and what is drawn next.",
                 also=["does the computer see my hand", "does it know what i have in my hand", "can the computer look at my cards", "does the bot cheat", "is the computer cheating",
                       "does it know what my face down card is", "how did it know what i have"]),
        Question(ask="What is the difference between Regular and Hard?", answer="The cards and the rules are the same. Regular looks at its own turn and takes what looks best there. Hard also thinks about "
                 "what you could do next, and does not miss a win that is sure.",
                 also=["regular or hard", "what does hard do differently", "is hard cheating", "does the computer get better cards on hard", "how good is the computer", "how do i make the computer easier",
                       "how do i make it harder", "the computer is too strong", "too easy"]),
        Question(ask="Why did the computer not finish me off?", answer="Either it could not be sure of it, or it saw another way that wins as surely: it does not mind how it wins. On Regular it may also have missed it.",
                 also=["the computer could have won and did not", "he had enough to kill me and just ended his turn", "why did it not attack me", "it could have won", "why did the computer do nothing",
                       "why does it wait", "the computer made a mistake"]),
        Question(ask="Why does the computer take so long?", answer="It thinks about its whole turn, on Hard longer than on Regular. The longer you have waited, the quicker its next moves come.",
                 also=["the computer is slow", "why is it thinking so long", "is it still thinking", "waiting for the computer", "nothing happens in their turn"]),
    ],
)


def rows(game: str) -> Iterator[Row]:
    if importlib.util.find_spec(f"{__name__}.{game}") is not None:
        yield from importlib.import_module(f"{__name__}.{game}").asked()


def put(wiki: WikiPayload) -> WikiPayload:
    """The wiki with what people ask of its cards at the cards, of its rules in their chapters, and the chapter about the computer."""
    by: dict[str, list[Question]] = {}
    for where, ask, answer, *also in rows(wiki.game):
        by.setdefault(where, []).append(Question(ask=ask, answer=answer, also=also))
    more = lambda s: s.model_copy(update={"questions": [*s.questions, *by.pop(f"#{s.id}", [])]})
    manual = [*map(more, wiki.manual), more(COMPUTER)]
    cards = [c.model_copy(update={"questions": by.pop(c.face.name, [])}) for c in wiki.cards]
    if by:
        raise ValueError(f"{wiki.game}: a question stands at {', '.join(by)}, which is no card and no chapter")
    return wiki.model_copy(update={"manual": manual, "cards": cards})


def either(names: Iterable[str], word: str = "or") -> str:
    """"Raikou", "Raikou or Mew ex", "Raikou, Mew ex or Pidgey"."""
    *all_but, last = names
    return f"{', '.join(all_but)} {word} {last}" if all_but else last


def of(names: Iterable[str], most: int = 6, word: str = "or") -> str:
    """The same with each name as a card's, and no more of them than one reads."""
    names = [f"[{n}]" for n in names]
    return either(names if len(names) <= most else [*names[:most], "others"], word)
