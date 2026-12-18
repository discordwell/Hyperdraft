"""Scripted rules for lines SCP's search provably misses (PLAN §1.7, §1.8 item 4). Two rules.

**Contain the moment you can** (the Foundation; SCP-8 step 10). A contain of an anomaly with Value scores
its Value at once and takes it out of reach of the next run; nothing later in the turn is worth more than
the points, and leaving it lets the next run free it. The planner missed it: at SCP's budgets a turn's plans
reach about two actions each, and once a turn's per-turn cap of copies is spent (CORE-5,
``PlannerBot._next_budget``) the rest of the turn is the last plan's line and then the first enabled action
in ``legal`` order, which is Gain. Traced on the ladder (``hard`` against ``random``, run seed 101): a Foundation
advanced an anomaly to its threshold with three actions and took Gain with the fourth, and the next run freed
it. ``contain_first`` is asked before the planner at each of the Foundation's main decisions. Measured on run
seed 101, 48 pairs: against random-legal the new Foundation won 43 of 48 with it and 38 without; against legacy
hard the Foundation's rung read 0.786 with it and 0.661 without.

**Never run a face-down anomaly that a trap would burn you out on** (scp.md §2.3 item 3; the play note,
``scp.play.md:112``: with one card in hand the legacy bot ran a bare cell at heat 1 and a Reliquary of Bad
Ideas burned it out). Positions: ``scp-trap-bare-cell-one-card`` and its twin ``-real``.

Why the search misses it. The planner searches one dealt world and replays only its top ``replay_lines``
lines in the others. Where that world deals a real anomaly into the bare cell, every top line runs it, so no
line that draws first is a candidate, and the bot runs into the trap the other worlds deal. Until CORE-5 the
digest merge also kept the run-first order of a draw and a run, since its parent ranked higher; lines that
take their chance actions in another order are now kept apart. Measured by SCP-7 on
``scp-trap-bare-cell-one-card`` at Hard with 8 worlds, bot seed ``seed_for(1, id, 0)``: the plan ran the cell
and scored -1.25e8 (it burns out in one world of eight). At Hard's 16 search nodes, beam 3 and 3 worlds the
plan merges nothing there; without this guard it runs the cell first at bot seeds 3 and 4 of 0 to 4 and at
Regular's seed 0, on CORE-5's planner (SCP-8 step 9: the 18 positions pass at Hard over bot seeds 0 to 4 and
at Regular with the guard, 108 of 114 without it; over 48 pairs of ``hard-insurgency`` against ``legacy`` on
run seed 101 the shares were equal, 0.542 both).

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


def contain_first(game: Any, decision: Decision, port: Any) -> Optional[Action]:
    """The Foundation's first enabled contain of an anomaly with Value at its main decision, or None."""
    if decision.kind != "main" or scp.faction_of(game.state, decision.seat) != scp.FOUNDATION:
        return None
    for a in port.legal(game, decision):
        if a.kind == "contain" and a.disabled_reason is None and \
                int(getattr(game.state.objects[a.source].card_def, "scp_value", 0) or 0) > 0:
            return a
    return None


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
