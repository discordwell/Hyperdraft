"""Help with thinking for whoever sits here without our bots' eyes: what our own search would play and why.

Everything starts from a deal of what the seat cannot see, so nothing here knows more than the seat does.
"""
from __future__ import annotations

import random
import time
from collections import Counter
from typing import Any, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action
from src.ai.core.seeds import seed_for
from src.table import telling
from src.table.guest import Seat
from src.table.match import Match

REPLIES = 3  # deals in which the other side's answer is looked at
MOST_MOVES = 40  # of one turn


def play_on(match: Match, game: Any, seat: str, bot: Any, until: float) -> list[Action]:
    """``bot`` plays ``seat``'s moves in ``game`` until the move is somebody else's; the moves it made."""
    port, made = match.rules.port, []
    while len(made) < MOST_MOVES and time.monotonic() < until:
        d = port.decision(game)
        if d is None or d.seat != seat or port.outcome(game) is not None:
            break
        move = bot.decide(game, d, port)
        if not port.apply(game, move).ok:
            break
        made.append(move)
    return made


def think(chair: Seat, seconds: float) -> str:
    match, seat = chair.match, chair.seat
    rules, start = match.rules, time.monotonic()
    foe = next(s for s in match.seats if s != seat)
    seed = seed_for(match.setup.seed, f"think:{len(match.log)}", 0)
    lines = rules.lines(match.game, seat, chair.deck, seconds * 0.6, seed)
    before = match.board(seat=seat)
    said = []
    for n, moves in enumerate(lines, 1):
        shown = match.ahead([m.id for m in moves], seat)
        if not shown["played"]:
            continue
        said.append(f"{n}. {'; '.join(m.label for m in moves)}\n   as moves: {', '.join(telling.short(m.id) for m in moves)}")
        said += [f"   - {c}" for c in telling.changes(before, shown["board"])[:14]]
        if n == 1 and (answer := _answers(match, seat, foe, moves, chair.other_deck, start + seconds, seed)):
            said.append("   " + answer)
    head = ("What our search would play, best first. It sees what you see, guesses the rest, and looks one turn ahead: "
            "it does not know your plan.") if said else "Our search has nothing to say here."
    return "\n".join([head, *said, chair.hidden()]).strip()


def _answers(match: Match, seat: str, foe: str, moves: tuple[Action, ...], deck: str, until: float, seed: int) -> str:
    """What the other side does after the line, over a few deals of its hand, and whether it can win at once."""
    port, seen, lost, dealt = match.rules.port, Counter(), 0, 0
    for n in range(REPLIES):
        if time.monotonic() > until and dealt:
            break
        world = fork_for_seat(match.game, seat, port, random.Random(seed + n))
        for move in moves:
            d = port.decision(world)
            here = next((a for a in port.legal(world, d) if a.id == move.id), None) if d and d.seat == seat else None
            if here is None or not port.apply(world, here).ok:
                break
        d = port.decision(world)
        if port.outcome(world) is not None or d is None or d.seat != foe:
            continue
        try:
            made = play_on(match, world, foe, match.rules.bot(foe, deck, "regular", seed + n), until + 2.0)
        except Exception:  # a bot's fault in a guess is no news for the seat
            continue
        dealt += 1
        over = port.outcome(world)
        lost += over is not None and over.winner == foe
        seen.update({m.label for m in made if m.kind != "end_turn"})
    if not dealt:
        return ""
    usual = ", ".join(f"{label} ({n} of {dealt})" for label, n in seen.most_common(5))
    return (f"They could WIN on their next turn in {lost} of {dealt} guesses at their hand. " if lost else "") + (
        f"Their likely answers: {usual}" if usual else "They would do little.")
