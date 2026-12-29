"""The learner's seat: what a newcomer has at the page, in words, and nothing a master told anybody.

    python scripts/school/seat.py FOLDER K WAY [late|turn]        (a process that speaks MCP over its own input and output; ``play.py`` starts it)

It is the guest's chair (``src/table/guest.py``) without ``think``, without the lines weighed with every turn, without the question
whether a poor line is meant, and without the handbook. What a line does (``try_moves``) it may ask, for the page shows that too.
The match is played in this process against our bot, so no server is asked and no two learners slow each other's opponent. ``late``: the match is over and only the page is still to be written. ``turn``: it plays the one turn that is on, and the match goes no further (``exam.py``).
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Annotated, Optional

import run as school  # first: it says whose rules are played
from beliefs import Belief, Changed, Struck, changed_page
from telling import as_it_went
from mcp.server import MCPServer
from pydantic import Field

from src.table.guest import Guest, Seat, new_code
from src.table.match import Match

folder, k, way = Path(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
one_turn = "turn" in sys.argv[4:]
path = folder / f"{k}.json"
match: Match = school.stand_up(path)
chair = Seat(match, Guest(new_code(), name="You"))
server = MCPServer("table")
Moves = Annotated[list[str], Field(description="In order, each by its handle from the list of moves, or its exact words")]


def they_play() -> list[str]:
    """The bot's moves, and what is left of a line of the learner's that waited for them."""
    said = []
    while True:
        while match.bot_to_move:
            match.foe_step()
        school.keep(path, match)
        if not chair.rest or match.ended is not None:
            chair.rest = []
            return said
        played, stopped = chair.answered()
        said += [told(played, stopped)] if played or stopped else []


def told(played: list[str], stopped: str | None) -> str:
    return ("You: " + "; ".join(played) + "." if played else "Nothing was played.") + (f" Stopped: {stopped}." if stopped else "")


def where_it_stands(whole: bool = False) -> str:
    said = chair.report(whole)
    if match.ended is None:
        return said
    return f"{said}\n\n{pointed_out() if way in ('pointed', 'shown') else AFTER[way]}".strip()


REVIEW = """Now go back over it before you leave the table. `match_again` tells the whole match from its first turn, as you saw it. Read it, and work out:
1. In which turn was the match decided, and by what? The last turns only show it; look for where it turned.
2. Which of your choices would you make differently, judged by what you could know then and not by how it came out? In which turn could you have seen it? "None" is an answer.
3. For which of the beliefs on your page did this match speak, and against which?
Then call `go_over` once. Your page is a list of beliefs about this game, and only what you change there changes: add a belief, reword one or write down what now speaks for or against it,
strike one that has turned out wrong. Changing nothing is an answer too. One match proves little: a good choice can lose and a bad one can win."""

POINTED = """Somebody who knows this game well has looked over your shoulder and tells you which of your turns gave most away, judged by what could be known then:
{turns}
Go back over it before you leave the table. `match_again` tells the whole match from its first turn, as you saw it. Look at those turns, and work out:
1. What was wrong with the choice, and what should you have seen? A turn can look good and lose the match three turns later.
2. Is it a mistake you would make again in another match? Then say what to look for, so that you notice it in time.
3. For which of the beliefs on your page did this match speak, and against which?
Then call `go_over` once. Your page is a list of beliefs about this game, and only what you change there changes: add a belief, reword one or write down what now speaks for or against it,
strike one that has turned out wrong. Changing nothing is an answer too."""


def pointed_out() -> str:
    """The two turns that cost most (``measure.py``), and for those who are shown it, what would have been better there."""
    import curve
    import measure
    kept = folder / f"{k}.cost.json"
    if not kept.exists():
        school.write(kept, json.dumps(measure.measured(match.setup, match.log)))
    worst = sorted((t for t in curve.turns(school.read(kept)) if t["cost"] >= 4), key=lambda t: -t["cost"])[:2]
    said = []
    for t in worst:
        said.append(f"- your turn {t['turn']}: about {t['cost']:.0f} wins of 100 given away.")
        if way == "shown":
            r = max(t["rows"], key=lambda r: r["cost"])
            said.append(f"    You played: {r['line']}\n    Better was: {r['better']}")
    return POINTED.format(turns="\n".join(said) or "- none of them gave much away: you played it well, and the cards decided.")


AFTER = {
    "none": "", "taught": "",
    "notes": "Before you leave the table, write your page anew with `write_page`: it is all you will have of today when you sit down to your next match.",
    "review": REVIEW, "practice": REVIEW, "pointed": "", "shown": "",
}


@server.tool(structured_output=False)
def look() -> str:
    """The whole position, with every card's text and all your moves."""
    if match.bot_to_move and not one_turn:
        they_play()
    return where_it_stands(True)


@server.tool(structured_output=False)
def try_moves(moves: Moves) -> str:
    """What a line of your moves would do, exactly, without making it. Try as many lines as you like."""
    return chair.attempt(moves)


@server.tool(structured_output=False)
def play(moves: Moves) -> str:
    """Make your moves in order. It stops when a move is refused or turned something up, and tells you where you stand. Once your turn is
    over the other side plays, and you are told what they did and your next turn."""
    if not chair.mine:
        return "It is not your move.\n\n" + where_it_stands()
    played, stopped = chair.make(moves)
    if one_turn and not chair.mine:
        school.keep(path, match)
        return "That was your turn. You can leave the table now."
    return "\n\n".join([told(played, stopped), *they_play(), where_it_stands()])


if way == "notes":
    @server.tool(structured_output=False)
    def write_page(text: Annotated[str, Field(description=f"The whole page, at most {school.PAGE} characters. It takes the place of the one before")]) -> str:
        """Write your page anew: what you take from match to match. Only once the match is over."""
        if match.ended is None:
            return "The match is not over."
        if len(text) > school.PAGE:
            return f"That is {len(text)} characters, and the page holds {school.PAGE}. Nothing was written: say it shorter."
        school.write(folder / f"{k}.page.md", text.strip() + "\n")
        return "Written. You can leave the table now."


if way in school.LISTS:
    @server.tool(structured_output=False)
    def go_over(
        decided_in_turn: Annotated[int, Field(description="The turn in which the match was decided")],
        decided_by: Annotated[str, Field(description="By what, in a sentence or two")],
        would_do_differently: Annotated[str, Field(description="The choice you would make differently and the turn in which you could have seen it, or: none")],
        add: Annotated[Optional[list[Belief]], Field(description="New beliefs")] = None,
        change: Annotated[Optional[list[Changed]], Field(description="Beliefs on your page to reword or to write evidence to")] = None,
        strike: Annotated[Optional[list[Struck]], Field(description="Beliefs to take off your page, and why")] = None,
    ) -> str:
        """What you make of the match, and what changes on your page. Once, when the match is over."""
        if match.ended is None:
            return "The match is not over."
        now, wrong = changed_page(school.beliefs(folder, k - 1), folder, k, add, change, strike)
        if wrong:
            return wrong
        school.write(folder / f"{k}.beliefs.json", json.dumps({
            "turn": decided_in_turn, "by": decided_by, "differently": would_do_differently, "struck": [s.model_dump() for s in strike or ()],
            "changed": [c.number for c in change or ()], "beliefs": now}, indent=1))
        school.write(folder / f"{k}.page.md", school.as_page(now))
        return "Written. You can leave the table now."

if way in school.LISTS or "late" in sys.argv[4:]:
    @server.tool(structured_output=False)
    def match_again() -> str:
        """The whole match from its first turn, as you saw it. Only once it is over."""
        return as_it_went(match) if match.ended is not None else "The match is not over."


if __name__ == "__main__":
    server.run("stdio")
