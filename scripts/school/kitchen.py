"""Practice between two matches: the learner lays a turn of one of its matches out again and plays on from there, to find out what its page wonders about.

    python scripts/school/kitchen.py FOLDER K        (started by ``play.py`` after match K of a learner who practises)

What it could not see then is dealt anew each time, so it learns what a line is worth and not what lay in the other hand. Across from it
sits the same bot. It is told how things stand after its lines and never how often a line wins: that is what it has to find out.
"""
from __future__ import annotations

import json
import random
import sys
from pathlib import Path
from typing import Annotated, Optional

import run as school  # first: it says whose rules are played
from mcp.server import MCPServer
from pydantic import Field

from beliefs import Belief, Changed, Struck, changed_page
from telling import as_it_went
from src.ai.core.fork import fork_for_seat
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match

LAID, TURNS = 6, 4  # so often it may lay a turn out, and so many turns it plays on from there

folder, k = Path(sys.argv[1]), int(sys.argv[2])
server = MCPServer("kitchen")
Moves = Annotated[list[str], Field(description="In order, each by its handle from the list of moves, or its exact words")]
chair: Optional[Seat] = None
laid: list[dict] = []


def noted() -> None:
    school.write(folder / f"{k}.laid.json", json.dumps(laid))


@server.tool(structured_output=False)
def lay_out(match: Annotated[int, Field(description="Which of your matches")], turn: Annotated[int, Field(description="Which of your turns in it")]) -> str:
    """Lay out the start of one of your turns again. What you could not see is dealt anew, each time you lay it out. The match itself stays as it was."""
    global chair
    if len(laid) >= LAID:
        return f"You have laid out {LAID} turns, and it is late. Bring your page up to date with `change_page`."
    path = folder / f"{match}.json"
    if not path.exists() or match > k:
        return f"You have played {k} matches."
    kept = school.read(path)
    m = school.no_clock(Match("kitchen", school.setup_of(kept)))
    for id in kept["log"]:
        board = m.board(seat=m.guest)
        if m.mover == m.guest and not school.starting(board) and school.turn_of(board) == (turn, "you"):
            break
        m._again(id)
    else:
        return f"Match {match} had no turn {turn} of yours."
    m._game = fork_for_seat(m.game, m.guest, m.rules.port, random.Random(1000 * k + len(laid)))
    m._listed = m._list()
    m._publish()
    chair = Seat(m, Guest(new_code(), name="You"))
    chair.guest.read = len(m.seen[m.guest])
    laid.append({"match": match, "turn": turn, "played": [], "ended": None})
    noted()
    return f"Match {match}, your turn {turn}. You may play {TURNS} turns on from here.\n\n{chair.report(True)}"


@server.tool(structured_output=False)
def try_moves(moves: Moves) -> str:
    """What a line of your moves would do, exactly, without making it."""
    return chair.attempt(moves) if chair else "Nothing is laid out."


@server.tool(structured_output=False)
def play(moves: Moves) -> str:
    """Make your moves in the position you have laid out; the other side answers, and you are told where it leads."""
    if chair is None or not chair.mine:
        return "Nothing is laid out for you to move in."
    m, said = chair.match, []
    played, stopped = chair.make(moves)
    laid[-1]["played"].append(played)
    said.append(("You: " + "; ".join(played) + "." if played else "Nothing was played.") + (f" Stopped: {stopped}." if stopped else ""))
    while m.bot_to_move or chair.rest and m.ended is None:
        if m.bot_to_move:
            m.foe_step()
        else:
            chair.answered()
    board = m.board(seat=m.guest)
    said.append(chair.report())
    if m.ended is not None:
        laid[-1]["ended"] = m.ended.winner == m.guest
    noted()
    if m.ended is None and board.get("turn", 0) >= laid[-1]["turn"] + TURNS:
        said.append("That is as far as you play this one. Lay out a turn again, or bring your page up to date with `change_page`.")
        chair.match.break_off()
    return "\n\n".join(said)


@server.tool(structured_output=False)
def match_again() -> str:
    """Your last match from its first turn, as you saw it."""
    return as_it_went(school.stand_up(folder / f"{k}.json"))


@server.tool(structured_output=False)
def change_page(
    add: Annotated[Optional[list[Belief]], Field(description="New beliefs")] = None,
    change: Annotated[Optional[list[Changed]], Field(description="Beliefs to reword or to write evidence to")] = None,
    strike: Annotated[Optional[list[Struck]], Field(description="Beliefs to take off your page, and why")] = None,
) -> str:
    """What your practice changes on your page. Once, at the end; changing nothing is an answer too."""
    now, wrong = changed_page(school.beliefs(folder, k), folder, k, add, change, strike)
    if wrong:
        return wrong
    kept = school.read(folder / f"{k}.beliefs.json")
    school.write(folder / f"{k}.practised.json", json.dumps({"laid": laid, "before": kept["beliefs"], "struck": [s.model_dump() for s in strike or ()]}, indent=1))
    school.write(folder / f"{k}.beliefs.json", json.dumps({**kept, "struck": kept["struck"] + [s.model_dump() for s in strike or ()], "beliefs": now}, indent=1))
    school.write(folder / f"{k}.page.md", school.as_page(now))
    return "Written. You can leave the table now."


if __name__ == "__main__":
    server.run("stdio")
