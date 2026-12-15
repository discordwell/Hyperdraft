"""Scripted rules for a line SCP's search provably misses (PLAN §1.7, §1.8 item 4). One rule so far.

**Never run a face-down anomaly that a trap would burn you out on** (scp.md §2.3 item 3; the play note,
``scp.play.md:112``: with one card in hand the legacy bot ran a bare cell at heat 1 and a Reliquary of Bad
Ideas burned it out). Positions: ``scp-trap-bare-cell-one-card`` and its twin ``-real``.

Why the search misses it. The planner searches one dealt world. Where that world deals a real anomaly into
the bare cell, every top line runs it, and the line that draws first and runs after reaches the same
position as the line that runs first and draws after, so the digest merge keeps the one reached first: the
run-first order, since its parent ranks higher. Only the top lines are replayed in the other worlds, so no
line that draws first is ever a candidate, and the bot runs into the trap the other worlds deal. Measured
on ``scp-trap-bare-cell-one-card`` at Hard, bot seed ``seed_for(1, id, 0)``: the plan ran the cell, scored
-1.25e8 (it burns out in one world of eight).

The rule, read from the seat's view alone: while some list the deck belief allows still holds an unseen trap,
a run on a cell whose anomaly is face down is disabled when the worst such trap's damage, with Overseer
Council's bonus while exposed, would exceed the hand. ``TrapGuard`` is the port the Insurgency's bot plans
with: ``PORT`` with that run disabled at every main decision of the search, so a line that draws first and
then runs stays open.
"""
from __future__ import annotations

import dataclasses
from typing import Any, Optional

from src.ai.core.port import Action, Decision
from src.ai.scp import belief
from src.engine import scp
from src.engine.types import CardType, ZoneType

TRAP_RISK = "A trap here would burn you out"

_trap_damage: dict[str, int] = {}


def trap_damage(card: Any) -> int:
    """Cards a trap's access discards from a hand of ten, read by springing it on a bare game (Reliquary 2,
    Honeypot 3, Cerebral Relay 0), with no identity bonus. Kept by name."""
    if card.name not in _trap_damage:
        from src.engine.game import Game

        game = Game(mode="scp")
        foundation, insurgency = game.add_player("Foundation"), game.add_player("Insurgency")
        scp.setup_scp_player(game, foundation, scp.FOUNDATION)
        scp.setup_scp_player(game, insurgency, scp.INSURGENCY)
        for _ in range(10):
            game.create_object(name="card", owner_id=insurgency.id, zone=ZoneType.HAND)
        trap = game.create_object(name=card.name, owner_id=foundation.id, zone=ZoneType.BATTLEFIELD, card_def=card)
        try:
            scp._spring_trap(game, insurgency.id, trap)
        except Exception:  # noqa: BLE001 - a trap that needs more than a bare game deals nothing here
            pass
        _trap_damage[card.name] = 10 - len(scp.hand_ids(game.state, insurgency.id))
    return _trap_damage[card.name]


def worst_trap(game: Any, seat: str) -> int:
    """The most damage an unseen trap of any list the belief allows can deal ``seat`` on access, its bonus
    included; 0 when no allowed list holds an unseen trap."""
    seen = belief.seen(game, seat)
    worst = 0
    for deck, p in belief.posterior(game, seat).items():
        if not p:
            continue
        defs = belief.definitions(deck)
        for name in set(belief.unseen(deck, seen)):
            card = defs[name]
            if card.scp_kind == CardType.SCP_ANOMALY and getattr(card, "scp_trap", False):
                worst = max(worst, trap_damage(card))
    if not worst:
        return 0
    state = game.state
    if int(scp.ensure_scp_state(state, seat).get("exposed", 0)) > 0:
        worst += int(scp.ensure_scp_state(state, scp.opponent_of(state, seat)).get("damage_bonus", 0))
    return worst


def unsafe_runs(game: Any, seat: str) -> frozenset[str]:
    """The placements (``"cell/<id>"``) of the cells ``seat`` may not run: a face-down anomaly in each, and a
    trap the belief allows would deal more damage than its hand holds."""
    state = game.state
    fr = scp.ensure_scp_state(state, scp.opponent_of(state, seat))
    hidden = [c["id"] for c in fr["cells"]
              if c.get("anomaly") and scp.card_hidden_from(state, state.objects[c["anomaly"]], seat)]
    if not hidden or worst_trap(game, seat) <= len(scp.hand_ids(state, seat)):
        return frozenset()
    return frozenset(f"cell/{cell}" for cell in hidden)


class TrapGuard:
    """``port`` with the runs of ``unsafe_runs`` disabled at the Insurgency's main decisions; all else is the port's."""

    def __init__(self, port: Any):
        self.port = port

    def __getattr__(self, name: str) -> Any:
        return getattr(self.port, name)

    def legal(self, game: Any, d: Decision) -> list[Action]:
        actions = self.port.legal(game, d)
        if d.kind != "main" or scp.faction_of(game.state, d.seat) != scp.INSURGENCY:
            return actions
        unsafe: Optional[frozenset[str]] = None
        out = []
        for a in actions:
            if a.kind == "infiltrate" and a.disabled_reason is None and (a.placement or "").startswith("cell/"):
                if unsafe is None:
                    unsafe = unsafe_runs(game, d.seat)
                if a.placement in unsafe:
                    a = dataclasses.replace(a, disabled_reason=TRAP_RISK)
            out.append(a)
        return out
