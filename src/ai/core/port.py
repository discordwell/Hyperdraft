"""The interface each game supplies to the bot core, and the values it trades in.

A game's port is the only way a bot sees or changes a game: it asks for the
decision, lists the legal actions, applies one, and reads the seat's view.
The server's action path calls the same ``apply``. Every value here is frozen,
hashable and JSON-able (``json.dumps(dataclasses.asdict(value))``).
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from functools import cached_property
from typing import TYPE_CHECKING, Any, Literal, Optional, Protocol, get_args

if TYPE_CHECKING:
    import random

    from src.engine.game import Game

DecisionKind = Literal["main", "attack", "block", "respond", "target", "choice", "rez", "break", "mulligan"]
_DECISION_KINDS = frozenset(get_args(DecisionKind))


@dataclass(frozen=True)
class Decision:
    """Whose decision is pending, and what kind it is."""

    seat: str
    kind: DecisionKind

    def __post_init__(self) -> None:
        if self.kind not in _DECISION_KINDS:
            raise ValueError(f"unknown decision kind {self.kind!r}")


@dataclass(frozen=True)
class Action:
    """One thing a seat may do at a decision, complete: no later prompt follows it.

    ``id`` is stable for the same action in the same position. Targets, modes,
    placement and X are fields, so a bot sees the whole action before taking it.
    ``disabled_reason`` is set on an action the seat cannot take now; the client
    shows it as the refusal text.

    ``chance`` marks an action that draws, searches, reveals, flips a coin or
    picks at random: what follows it depends on something the seat cannot see
    yet, so the planner executes a line only up to and including its first
    such action (PLAN §1.4 step 5). The port sets it in ``legal``.
    ``attackers`` names the attacking units of an attack, and ``blocks`` the
    blocks as (blocker id, attacker id) pairs, for the games with combat.
    """

    id: str
    label: str
    kind: str
    source: Optional[str] = None
    targets: tuple[str, ...] = ()
    modes: tuple[int, ...] = ()
    placement: Optional[str] = None
    x: Optional[int] = None
    disabled_reason: Optional[str] = None
    chance: bool = False
    attackers: tuple[str, ...] = ()
    blocks: tuple[tuple[str, str], ...] = ()


@dataclass(frozen=True)
class Result:
    """What ``apply`` did: ``ok`` false with a ``reason`` when it refused the action.

    ``events`` names the engine event types the action caused, in order.
    """

    ok: bool
    reason: str = ""
    events: tuple[str, ...] = ()


@dataclass(frozen=True)
class View:
    """What one seat may see, as canonical JSON (keys sorted), so two equal views compare equal."""

    seat: str
    facts: str

    @classmethod
    def of(cls, seat: str, facts: dict[str, Any]) -> View:
        return cls(seat, json.dumps(facts, sort_keys=True, separators=(",", ":")))

    @cached_property
    def data(self) -> dict[str, Any]:
        return json.loads(self.facts)


@dataclass(frozen=True)
class Outcome:
    """How a finished game ended. ``winner`` is None for a draw."""

    winner: Optional[str]
    cause: str
    turns: int


class GamePort(Protocol):
    """A game that is plain data makes its bots hundreds of times faster with two things more: ``copied()`` on the
    game's class, a whole copy of itself (its ``_core_world_seat`` too), which the core then uses in place of a
    pickle; and ``key(game)`` on the port, a hashable that is equal for equal positions, in place of ``facts``.
    """

    def decision(self, game: Game) -> Optional[Decision]:
        """Whose decision is pending and its kind; None when the game is over."""

    def legal(self, game: Game, d: Decision) -> list[Action]:
        """Every legal action at ``d``, plus the disabled ones with their reason."""

    def apply(self, game: Game, a: Action) -> Result:
        """Take ``a``. The only rules path: the server, the bot and the tests all call it."""

    def view(self, game: Game, seat: str) -> View:
        """What ``seat`` may see. A bot reads only this."""

    def outcome(self, game: Game) -> Optional[Outcome]:
        """The result once the game is over, else None."""

    def known_lists(self, game: Game) -> dict[str, list[str]]:
        """Each seat's public decklist, by card name."""

    def redeal(self, fork: Game, seat: str, rng: random.Random) -> None:
        """Re-deal in place everything hidden from ``seat``, from ``rng`` alone.

        The result depends only on what ``seat`` may see and on ``rng``. Games on
        the shared engine call ``fork.redeal_pools``.
        """

    def facts(self, game: Game) -> dict[str, Any]:
        """The game's own state that ``state_digest`` cannot read from objects and zones; ``{}`` if none.

        JSON values only: dicts with string keys, lists, strings, numbers,
        booleans and None. ``state_digest(game, facts)`` hashes it beside the
        shared state and renumbers its ids in the same walk, so a player id
        here counts as its seat. Pokémon damage counters and Energy, SCP
        credits, AP and heat belong here. A game that is not on the shared
        engine puts its whole position here, with no raw ids in it.
        """
