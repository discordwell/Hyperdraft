"""A match in words, for whoever goes over it."""
from __future__ import annotations

from typing import Any

from run import turn_of

LONG = 160  # letters of one line of what a move changed


def as_it_went(match: Any) -> str:
    """The whole match, turn by turn, as the learner saw it."""
    steps, said, turn = match.seen[match.guest], [], None
    begun = steps[0].board
    for step in steps[1:]:
        board = step.board or begun
        now = turn_of(begun)
        if now != turn:
            turn = now
            said.append(f"\n{'YOUR' if now[1] == 'you' else 'THEIR'} TURN {now[0]}")
        if step.label:
            said.append(f"- {step.label}")
            said += [f"    {c[:LONG]}" for c in match.rules.changes(begun, board)[:6]] if step.kind in ("end", "attack") or step.by == "foe" else []
        begun = board
    return "\n".join(said).strip()
