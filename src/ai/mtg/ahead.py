"""What a line comes to once the other side has had its turn (``chance_after``): the line, the rest of the seat's turn and
the whole of theirs, played in a dealt world by two light copies of the bot. The other side casts and attacks with what it
was dealt; the seat blocks, counters, shoots and draws with what the line left it. What stands at the seat's next main
phase is judged by the best it can do there. So an answer kept, a card drawn in time, a creature that will grow or a life
total within reach of their burn count for what they do, and not for a sum we guessed."""
from __future__ import annotations

import math
from typing import Any, Callable, Optional

from src.ai.core.port import Action
from src.ai.mtg import port as P
from src.ai.mtg import worth as W

SWING = 22.0        # ``worth`` that makes a win e times as likely as a loss (``quick.SWING`` is fitted on longer playing)
STILL_TO_MOVE = 45.0    # what it is behind when their attack after next would kill it as things lie, and it has its turn first
MOVES = 160         # decisions of both sides, at most
_PASS = Action("pass", "Pass", "pass")


def chance(stands: float) -> float:
    """The chance to win of a seat that stands so (``worth.value``)."""
    if stands < -W.WIN / 2:
        stands += W.WIN - STILL_TO_MOVE
    return 1.0 / (1.0 + math.exp(-max(-30.0, min(30.0, stands / SWING))))


def chance_after(world: Any, players: dict[str, Any], seat: str, late: Callable[[], bool], line: tuple = (), draws: bool = False,
                 answer: Optional[Action] = None) -> float:
    """``seat``'s chance to win at the first main phase of its next turn, after ``line`` ((shape, action), ...) from its
    main phase now, or after ``answer`` to what it is asked now. ``draws``: the line turns up a card, so the seat thinks
    again after it; otherwise it casts nothing more this turn. ``players``: the light bots, by seat. The world is used up.
    Once it is ``late`` it says how things stand by then."""
    me, own = players[seat], world.turn_manager.active_player == seat
    back = world.state.turn_number + (2 if own else 1)
    me.plan = list(line)
    P.look(world)
    if answer is not None:
        P.PORT.apply(world, answer)
    for _ in range(MOVES):
        d = P.PORT.decision(world)
        if d is None or late() or world.state.turn_number >= back and d.kind == "main" and d.seat == seat:
            break
        done = answer is None and d.kind == "main" and d.seat == seat and not me.plan and not draws
        if not P.PORT.apply(world, _PASS if done else players[d.seat].decide(world, d, P.PORT)).ok:
            P.PORT.apply(world, _PASS)
    if world.is_game_over():
        winner = world.get_winner()
        return 0.5 if winner is None else float(winner == seat)
    return chance(me.prospect(world))
