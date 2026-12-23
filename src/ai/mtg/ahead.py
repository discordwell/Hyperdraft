"""What a line comes to once the other side has had its turn (``after``): the line, the rest of the seat's turn, and theirs,
played in a few dealt worlds by two light copies of the bot, up to the seat's next main phase."""
from __future__ import annotations

import math
import random
from dataclasses import replace
from typing import Any, Optional, Sequence

from src.ai.core.fork import Mold, fork_for_seat
from src.ai.core.port import Action
from src.ai.mtg import port as P
from src.ai.mtg import worth as W

SWING = 22.0
MOVES = 160
TALK = False
REPLY = True
_PASS = Action("pass", "Pass", "pass")


def chance(stands: float) -> float:
    if stands < -W.WIN / 2:      # dead on their next turn as things lie, but it still has its own
        stands += W.WIN - 45.0
    return 1.0 / (1.0 + math.exp(-max(-30.0, min(30.0, stands / SWING))))


def weigh(bot: Any, game: Any, lines: Sequence[tuple], worlds: int) -> list[list[float]]:
    """For each line ((shape, action), ...) the chance to win in each world, as it stands at the seat's next main phase."""
    out: list[list[float]] = [[] for _ in lines]
    for _ in range(worlds):
        if bot._late():
            break
        world = fork_for_seat(game, bot.seat, P.PORT, random.Random(bot.rng.getrandbits(64)))
        mold, seed = Mold(world), bot.rng.getrandbits(64)
        got = [after(bot, mold.cast(), *line, seed) for line in lines]
        for mine, x in zip(out, got):
            mine.append(x)
    return out


def after(bot: Any, world: Any, line: tuple, on: bool, seed: int) -> float:
    """``on``: the line turns up a card, so that the rest of the turn is thought through again."""
    seat, foe = bot.seat, P._other(world, bot.seat)
    pair = {}
    for who in (seat, foe):
        pair[who] = type(bot)(who, "hard", random.Random(seed))
        pair[who].tier = replace(pair[who].tier, nodes=12, width=1, depth=4, aims=2, picks=4, attack=800, wins=(12, 2))
    me = pair[seat]
    me.plan = list(line)
    turn = world.state.turn_number
    for _ in range(MOVES):
        d = P.PORT.decision(world)
        if d is None or (world.state.turn_number >= turn + 2 and d.kind == "main" and d.seat == seat) or world.state.turn_number > turn + 2:
            break
        done = d.kind == "main" and d.seat == seat and not me.plan and not on
        move = _PASS if done else pair[d.seat].decide(world, d, P.PORT)
        if TALK:
            print("      ", d.seat[-4:], world.turn_manager.step.name, d.kind, move.label)
        if not P.PORT.apply(world, move).ok:
            P.PORT.apply(world, _PASS)
    if world.is_game_over():
        winner = world.get_winner()
        return 0.5 if winner is None else float(winner == seat)
    eye = W.Eye.of(world, seat)
    P.rush(world, seat)
    if REPLY and world.turn_manager.active_player == seat:
        me.spent = 0
        return chance(me._search(world, eye).value)
    return chance(W.value(world, eye, 800, bot._score()))
