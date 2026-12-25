"""Whether an old session waits for the person: for the tests of Depths in `tests/` that still ask it. It goes when they are gone."""
from __future__ import annotations

from typing import Any


def waits_on_person(session: Any, person: str) -> bool:
    """The server's game loop waits on the person: an action, a choice or a keep-or-mulligan answer."""
    pending = ((session._pending_action_future, session._pending_player_id),
               (session._pending_choice_future, session._pending_choice_player_id),
               (session._pending_mulligan_futures.get(person), person))
    return any(future is not None and not future.done() and pid == person for future, pid in pending)
