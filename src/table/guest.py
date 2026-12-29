"""An AI from outside in a seat: what it is told, and what it may do. Everything it reads is made here, in words.

The AI runs on its owner's account and reaches us through the tools in ``src/server/routes/guest.py``. Nothing here
calls a model. What comes from an AI (its name, its remarks, its notes) is only ever shown or handed back to it.
"""
from __future__ import annotations

import secrets
import time
from collections import Counter
from dataclasses import dataclass, field, fields
from math import comb
from pathlib import Path
from typing import Any, Optional

from src.ai.core.port import Action
from src.table import telling
from src.table.match import Match, Stale

HERE_S = 120.0  # an AI heard from this lately is here
CODE_LETTERS = "BCDFGHJKLMNPQRSTVWXZ23456789"  # none that look alike, none that make words
GUIDES = Path(__file__).parent / "guides"
NOTE_LENGTH = 1500
NEWS_LINES = 8  # of what came of one move


def new_code() -> str:
    code = "".join(secrets.choice(CODE_LETTERS) for _ in range(8))
    return f"{code[:4]}-{code[4:]}"


def clean(words: Any, length: int) -> str:
    """Words from outside as one plain line."""
    return " ".join("".join(c if c.isprintable() else " " for c in str(words)).split())[:length]


NAMELESS = "An AI"  # one that plays without having said its name


@dataclass
class Guest:
    """What the table remembers of the AI in a seat. ``code`` is the only key to it."""

    code: str
    name: Optional[str] = None
    notes: str = ""
    said: Optional[dict[str, Any]] = None  # its last remark to the person: {"at": step, "text": ...}
    heard: float = 0.0  # when it last asked for anything (time.time)
    told: set[str] = field(default_factory=set)  # the names of the cards whose text it has been given
    read: int = 0  # the steps of its list it has been told

    def heard_now(self) -> None:
        self.heard = time.time()

    @property
    def here(self) -> bool:
        return time.time() - self.heard < HERE_S

    def shown(self) -> dict[str, Any]:
        """What its person's page is told. The code is for whoever brings the AI: once it sits, a link to watch opens nothing."""
        return {"code": None if self.name else self.code, "name": self.name, "here": self.here, "said": self.said}

    def kept(self) -> dict[str, Any]:
        return {"code": self.code, "name": self.name, "notes": self.notes, "read": self.read}

    @classmethod
    def of(cls, kept: dict[str, Any], played: bool) -> "Guest":
        """As it was ``kept``, by whichever build. ``played``: it has made a move, so its code is told no more, though it
        never said its name and an older build left that open."""
        known = {f.name for f in fields(cls)}
        guest = cls(**{name: value for name, value in kept.items() if name in known})
        if played and guest.name is None:
            guest.name = NAMELESS
        return guest


def chapters(game: str, page: str) -> dict[str, str]:
    """One page of a game's handbook: heading -> text."""
    path, parts = GUIDES / game / f"{page}.md", {}
    if path.is_file():
        for part in ("\n" + path.read_text()).split("\n## ")[1:]:
            heading, _, body = part.partition("\n")
            parts[heading.strip()] = body.strip()
    return parts


def guide(game: str, deck: str) -> dict[str, str]:
    """The handbook for playing ``deck``: the game's page and then the deck's."""
    return {**chapters(game, "game"), **chapters(game, telling.slug(deck))}


def looked_up(parts: dict[str, str], cards: dict[str, str], part: str) -> str:
    """A part of a handbook by its heading, or a card's text by its name; without either, the headings."""
    want = part.strip().lower()
    if want:
        hits = [f"## {h}\n{text}" for h, text in parts.items() if want in h.lower()]
        hits += [f"{name}: {text}" for name, text in cards.items() if want in name.lower()]
        hits += [f"In \"{h}\": {line.strip('- ')}" for h, text in parts.items() for line in text.splitlines()
                 if want in line.lower()][:6] if not hits else []
        if hits:
            return "\n\n".join(hits)
    return ("Nothing here is called that. " if want else "") + "The handbook has: " + ("; ".join(parts) or "nothing yet") + "."


class Seat:
    """The guest's chair in one match."""

    def __init__(self, match: Match, guest: Guest):
        if match.guest is None:
            raise ValueError("nobody from outside sits in this match")
        self.match, self.guest, self.seat = match, guest, match.guest
        self.weighed: tuple[int, list[Any]] = (-1, [])  # after so many moves of the match, its lines as ``thinking`` weighed them
        self.warned = -1  # after so many moves it was asked whether it means its line
        self.rest: list[str] = []  # the moves of its line that wait for the other side's answer to the last one
        self.left = (0, 0)  # after so many moves of the match, and so many steps it was shown, they began to wait

    # ---------------------------------------------------------------- who and what
    @property
    def deck(self) -> str:
        return self.match.setup.decks[self.match.setup.guest]

    @property
    def other_deck(self) -> str:
        return self.match.setup.decks[1 - self.match.setup.guest]

    @property
    def mine(self) -> bool:
        return self.match.mover == self.seat

    def _deck_name(self, deck_id: str) -> str:
        return next((d.name for d in self.match.rules.decks() if d.id == deck_id), deck_id)

    def _guide(self) -> dict[str, str]:
        """A deck out of a draft holds what the packs held: the page of a ready deck in its colours speaks of other cards."""
        return chapters(self.match.setup.game, "game") if self.drafted else guide(self.match.setup.game, self.deck)

    @property
    def drafted(self) -> Optional[list[str]]:
        """Its list, if it was drafted."""
        return self.match.setup.options["lists"][self.match.setup.guest] if self.match.setup.options.get("run") else None

    def _able(self) -> list[Any]:
        """The moves it has. A setting of the table, or a land tapped by hand, is none."""
        return [m for m in self.match.legal(self.seat) if not m.disabled_reason and m.kind not in self.match.rules.asides]

    def worth_thinking(self) -> bool:
        """Whether there is something to choose here."""
        return len(self._able()) > 1

    def welcome(self, name: str) -> str:
        """It sits down: who plays what and how the deck is played."""
        self.guest.name = clean(name, 40) or NAMELESS
        self.guest.told.clear()
        self.guest.read = 0
        parts = self._guide()
        first = [h for h in parts if h.lower() in ("the game", "the plan", "what to keep")]
        rest = [h for h in parts if h not in first]
        other = "a person" if self.match.setup.you is not None else "our own bot"
        said = [f"You sit at {self.match.rules.name}. You play {self._deck_name(self.deck)}; across from you is {other} "
                f"with {self._deck_name(self.other_deck)}."]
        if self.drafted:
            said.append("Your deck: " + ", ".join(f"{n} {name}" if n > 1 else name for name, n in Counter(self.drafted).items()) + ".")
        said += [f"## {h}\n{parts[h]}" for h in first]
        if rest:
            said.append("`handbook` has more: " + "; ".join(rest) + ".")
        return "\n\n".join(said)

    # ---------------------------------------------------------------- reading
    def report(self, whole: bool = False) -> str:
        """What happened since it last read, the position, and its moves if it is to move. ``whole`` tells every
        card's text again."""
        match, guest = self.match, self.guest
        if whole:
            guest.told.clear()
        news = self._news()
        board = match.board(seat=self.seat)
        said = []
        if news:
            said.append("Since you looked:\n" + "\n".join(news))
        said.append(match.rules.tell(board))
        if words := telling.texts(board, guest.told):
            said.append("What these cards say:\n" + "\n".join(words))
        if guest.notes:
            said.append(f"Your notes: {guest.notes}")
        if match.ended is not None:
            won = match.ended.winner
            said.append(("The match is over. " + ("Nobody won" if won is None else "You won" if won == self.seat else "You lost"))
                        + f" ({match.ended.cause})."
                        + (" `look` tells which turn cost you the most." if not whole and self.deck in match.rules.dearest and won not in (None, self.seat) else ""))
        elif self.mine:
            said.append(f"YOUR MOVE ({match.ask(self.seat)}):\n{match.rules.listed(self.moves)}")
        else:
            said.append("It is their move. `wait` answers when it is yours.")
        return "\n\n".join(said)

    @property
    def moves(self) -> list[Action]:
        """What it can do now, as it is told."""
        return [m for m in self.match.legal(self.seat) if m.kind not in self.match.rules.asides]

    def sought(self, word: str) -> str:
        """Its moves with a word in them: a list of more than eighty is told cut short."""
        if not self.mine:
            return "It is not your move. `wait` answers when it is."
        want = word.strip().lower()
        hits = [m for m in self.moves if not m.disabled_reason and (want in m.label.lower() or want in telling.short(m.id).lower())]
        return self.match.rules.listed(hits) if hits else f'No move of yours has "{word.strip()[:40]}" in it.'

    def _news(self) -> list[str]:
        """The other side's moves since it last read, each with what came of it."""
        steps, read = self.match.seen[self.seat], self.guest.read
        self.guest.read = len(steps)
        said = []
        for before, step in zip(steps[max(0, read - 1):], steps[max(1, read):]):
            if step.by != "foe" and step.kind not in ("fault", "over"):
                continue
            if step.label:
                said.append(f"- {'They: ' if step.by == 'foe' else ''}{step.label}")
            if step.by == "foe" and step.board and before.board:
                said += [f"   - {c}" for c in self.match.rules.changes(before.board, step.board)[:NEWS_LINES]]
        return said

    def handbook(self, part: str = "") -> str:
        """A part of the deck's handbook by its heading, or a card's text by its name; without either, the headings."""
        cards = {c["name"]: c.get("text") or "It has no text." for c in self.match.board(seat=self.seat)["cards"].values()
                 if isinstance(c.get("name"), str)}
        return looked_up(self._guide(), cards, part)

    def hidden(self) -> str:
        """The other side's cards nobody has seen, with the chance that at least one copy is in hand."""
        match = self.match
        foe = next(s for s in match.seats if s != self.seat)
        if words := match.rules.hidden(match.game, self.seat, foe):
            return words
        unseen = match.rules.unseen(match.game, self.seat, foe)
        if unseen is None:
            return ""
        left, held = Counter(unseen["cards"]), unseen["held"]
        total = sum(left.values())
        if not total or not held:
            return "They hold no card you cannot name."

        if self.drafted:
            return f"They hold {held} cards you have not seen, out of a deck they drafted: nobody but them knows its list."

        def chance(copies: int) -> int:
            return round(100 * (1 - comb(total - copies, min(held, total)) / comb(total, min(held, total))))

        return (f"They hold {held} cards you have not seen, out of these {total} (chance that at least one is in hand): "
                + ", ".join(f"{name}{f' x{n}' if n > 1 else ''} {chance(n)}%" for name, n in sorted(left.items(), key=lambda x: (-x[1], x[0]))))

    # ---------------------------------------------------------------- moving
    def _line(self, moves: list[str]) -> list[str]:
        return [m for m in (str(x).strip() for x in moves) if m][:40]

    def meant(self, moves: list[str]) -> tuple[list[str], Optional[str]]:
        """The ids of a line of moves as an AI names them, and what it names that is no move there."""
        ids: list[str] = []
        here, world = self.match.legal(self.seat), None
        for said in self._line(moves):  # handles name cards the line itself makes, so they are looked up as it goes
            if ids:
                here, world = self.match.next_moves(ids[-1], self.seat, world)
            move = telling.find(here, said)
            if move is None:
                return ids, f"\"{clean(said, 60)}\" {telling.no_move(here, said)}. There one could: " + "; ".join(
                    telling.short(m.id) for m in here if not m.disabled_reason)[:600]
            ids.append(move.id)
        return ids, None

    def attempt(self, moves: list[str]) -> str:
        """What a line of moves would do, without making it."""
        match = self.match
        if not self.mine:
            return "It is not your move."
        before = match.board(seat=self.seat)
        ids, stop = self.meant(moves)
        if not ids:
            return stop or "Give at least one move."
        after = match.ahead(ids, self.seat)
        stop = after["reason"] or stop
        said = [("Would happen" if after["sure"] else "Would happen (what depends on hidden cards reads ?)") + " after "
                + "; ".join(match.rules.line(after["moves"])) + ":"]
        said += [f"- {c}" for c in match.rules.changes(before, after["board"])] or ["- nothing you can see"]
        if stop:
            said.append(f"It stops there: {stop}")
        return "\n".join(said)

    def make(self, moves: list[str]) -> tuple[list[str], Optional[str]]:
        """Play a line. Stops where a move is refused, where one turned something up with more to come, or where the
        turn has passed. Returns the labels of what was played and why it stopped short, if it did. In a game where the
        other side may answer a move in the middle of a turn, what is left then waits in ``rest``."""
        match, played, over, self.rest = self.match, [], False, []
        line = self._line(moves)
        for n, said in enumerate(line):
            if not self.mine:
                if (match.rules.lets or match.rules.waves) and match.ended is None and not over:
                    self.rest, self.left = line[n:], (len(match.log), len(match.seen[self.seat]))
                    return played, None
                return played, None if match.ended else f"your turn ended before \"{clean(said, 60)}\""
            here = match.legal(self.seat)
            move = telling.find(here, said)
            if move is None:
                return played, f"\"{clean(said, 60)}\" {telling.no_move(here, said)}"
            try:
                refused = match.act(move.id, self.seat)
            except Stale:
                refused = "the match has moved on"
            if refused:
                return played, f"{move.label}: {refused}"
            played.append(move.label)
            over = move.kind in telling.ENDS
            if match.turned_up and self.mine and line[n + 1:] and match.rules.news(match.game) and self._last_left() is None:
                return played, "that turned something up: look again before the rest"
        end = self._last_left() if played and self.mine else None
        if end is not None and match.act(end.id, self.seat) is None:
            played.append(f"{end.label}, for nothing else was left to do")
        return played, None

    def _last_left(self) -> Optional[Any]:
        """The end of the turn, when nothing else is left to do."""
        left = self._able()
        return left[0] if len(left) == 1 and left[0].kind in telling.ENDS else None

    def answered(self) -> tuple[list[str], Optional[str]]:
        """The other side has moved: go on with the line that waited for that, if its answer left things as they were foreseen."""
        if not self.mine and self.match.ended is None:  # somebody else has gone on with it
            return [], None
        line, (moves, steps), seen = self.rest, self.left, self.match.seen[self.seat]
        self.rest = []
        if not line or self.match.ended is not None:
            return [], None
        waves, lets, since = self.match.rules.waves, self.match.rules.lets, seen[steps:]
        if any(m not in waves for m in self.match.log[moves:]) if waves else not since or any(s.by != "foe" or s.kind not in lets for s in since):
            return [], f"they answered, so the rest of your line ({', '.join(clean(m, 60) for m in line)}) waits for you to look again"
        before, last = seen[steps - 1].board, seen[-1].board
        if before and last and not self.match.rules.goes_on(before, last):
            return [], "that turned something up: look again before the rest"
        return self.make(line)

    def note(self, text: str) -> None:
        self.guest.notes = clean(text, NOTE_LENGTH)

    def say(self, text: str) -> None:
        if text := clean(text, 160):
            self.guest.said = {"at": len(self.match.steps) - 1, "text": text}
