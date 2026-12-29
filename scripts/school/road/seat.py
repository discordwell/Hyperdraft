"""The learner's seat on the road: what the page shows a person, in words, and nothing a master told anybody.

    python scripts/school/road/seat.py FOLDER K WAY [late]        (a process that speaks MCP over its own input and output; ``play.py`` starts it)

It is the game's own interface for players who read (``session.ts``) without ``look`` and ``weigh``, which know the odds. What an act
would do (``try_it``) it may ask, for the page shows that too, and it may look a thing up as the page's own wiki has it. ``late``: the
run is over and only the page is still to be written.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Annotated, Optional

import road
import run as school
from beliefs import Belief, Changed, Struck, changed_page
from mcp.server import MCPServer
from pydantic import Field

folder, k, way = Path(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
run = road.open_run(folder.parent.name)[1]
learner = int(folder.name.rpartition("-")[2])
chair = road.sat_down(folder, k)
if chair is None:
    sys.exit("somebody sits there")
server = MCPServer("road")
Acts = Annotated[str, Field(description="One act, or several in order with ; between them, each in the words of the list of actions, as in: play Plate #7; play Cut #3 -> Lousy Watchman 1; end turn")]

REVIEW = """The run is over. Now go back over it before you leave. `run_again` tells the whole run, stop by stop and turn by turn. Read it, and work out:
1. Where was the run decided, and by what? The last fight only shows it: look for where it turned. It may have been a card, a road or a rest long before.
2. Which of your choices would you make differently, judged by what you could know then and not by how it came out? "None" is an answer.
3. For which of the beliefs on your page did this run speak, and against which?
Then call `go_over` once. Your page is a list of beliefs about this game, and only what you change there changes: add a belief, reword one or write down what now speaks for or against it,
strike one that has turned out wrong. Changing nothing is an answer too. One run proves little: a good choice can lose and a bad one can win."""


def over() -> bool:
    return bool(road.kept(folder, k)["over"])


def where_it_stands(said: str) -> str:
    """``said``, and once the run is over what is left to do."""
    if not road.keep(folder, run, learner, k)["over"]:
        return said
    return f"{said}\n\n{REVIEW if way == 'review' else 'The run is over. You can leave now.'}"


@server.tool(structured_output=False)
def show() -> str:
    """Where you stand, with everything the page tells: your deck, your relics, the piles, the map, and what every word means."""
    return where_it_stands(road.ask(folder, k, "show", "--all"))


@server.tool(structured_output=False)
def act(acts: Acts) -> str:
    """Do it. You are told what happened and what is on the page now. It stops where an act cannot be done, or where something new came up that you should see first."""
    if over():
        return "The run is over."
    return where_it_stands(road.ask(folder, k, "act", "--brief", acts))


@server.tool(structured_output=False)
def try_it(act: Annotated[str, Field(description="One act of a fight, in the words of the list of actions")]) -> str:
    """What one act of a fight would do now, without doing it."""
    return road.ask(folder, k, "try", act)


@server.tool(structured_output=False)
def wiki(name: Annotated[str, Field(description="A card, a foe, a relic, a word, or a question")]) -> str:
    """What the game's own wiki says of a thing."""
    return road.ask(folder, k, "wiki", name)


if way == "review":
    @server.tool(structured_output=False)
    def go_over(
        decided_at: Annotated[str, Field(description="The act and stop where the run was decided")],
        decided_by: Annotated[str, Field(description="By what, in a sentence or two")],
        would_do_differently: Annotated[str, Field(description="The choice you would make differently and where you could have seen it, or: none")],
        add: Annotated[Optional[list[Belief]], Field(description="New beliefs")] = None,
        change: Annotated[Optional[list[Changed]], Field(description="Beliefs on your page to reword or to write evidence to")] = None,
        strike: Annotated[Optional[list[Struck]], Field(description="Beliefs to take off your page, and why")] = None,
    ) -> str:
        """What you make of the run, and what changes on your page. Once, when the run is over."""
        if not over():
            return "The run is not over."
        now, wrong = changed_page(school.beliefs(folder, k - 1), folder, k, add, change, strike)
        if wrong:
            return wrong
        school.write(folder / f"{k}.beliefs.json", json.dumps({
            "at": decided_at, "by": decided_by, "differently": would_do_differently, "struck": [s.model_dump() for s in strike or ()],
            "changed": [c.number for c in change or ()], "beliefs": now}, indent=1))
        school.write(folder / f"{k}.page.md", school.as_page(now))
        return "Written. You can leave now."

    @server.tool(structured_output=False)
    def run_again() -> str:
        """The whole run from its first stop. Only once it is over."""
        return road.as_it_went(folder, k) if over() else "The run is not over."


if __name__ == "__main__":
    server.run("stdio")
