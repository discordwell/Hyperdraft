"""The Insurgency's evaluation (PLAN §1.5, §1.7): the race clocks of scp.md §4, read from the Insurgency's side.

A position is scored as the Foundation's next turn will find it. During the Insurgency's turn the
Foundation's snapshot (``features.snapshot``) is moved to the start of that turn: its actions back to 4,
its assets' Funding paid and a card drawn. So ``lock_now`` is the Value the Foundation locks before the
Insurgency moves again, ``staged`` what it may lock the turn after, and ``match_point``, ``burnout`` and
the rest price its next turn, as they do for the Foundation's own bot. To those the Insurgency adds what
the Foundation's evaluation leaves out:

    cells           the Insurgency's Cells, up to CELLS_CAP: what pays for the breaks
    i_hand          the Insurgency's hand, up to I_HAND_CAP: cards to play, and a buffer against damage
    ap_left         actions left in its own turn: each is still worth a Gain
    barrier_breaker 1 when the rig breaks barriers, the only layers that stop a run (scp.md §2.3 item 2)
    sentry_breaker  1 when the rig breaks sentries
    sensor_breaker  1 when the rig breaks sensors
    gain_rate       Cells a Gain yields beyond scp.GAIN_AMOUNT (Black Budget's 3)
    opportunity     while its own turn goes on, what its remaining actions can still take: the Foundation's
                    threat (``features``) with the Insurgency's actions left, the drop in the Foundation's
                    evaluation under the Insurgency's best rest of the turn (runs it can afford, events in
                    hand). It lets a short search see that a breaker just installed opens a run
    supply          the Foundation's reachable Containment above 6, counting back the anomalies in its
                    discard that the Containment Recoveries in its hand and library can re-secure (one each,
                    the best first): "milling a Recovery deck stocks its discard" (scp.md §2.3 item 4)

The weights are the ``insurgency`` plan of ``weights.json``; ``"fit"`` gives each one's reason.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

from src.ai.core.evaluate import LinearEval
from src.ai.scp import features as FT
from src.engine import scp
from src.engine.types import CardType

PLAN = "insurgency"
OWN_FEATURES = ("cells", "i_hand", "ap_left", "barrier_breaker", "sentry_breaker", "sensor_breaker", "gain_rate",
                "supply", "opportunity")
FEATURE_NAMES = FT.FEATURE_NAMES + OWN_FEATURES
CELLS_CAP = 12
I_HAND_CAP = 6
FOUNDATION_EVALUATION = FT.Evaluation.load()


def project(game: Any) -> FT.Snap:
    """The Foundation's snapshot as its next turn starts: during the Insurgency's turn, its actions reset, its
    assets paid and its draw taken; at the Foundation's own turn, as it stands."""
    state = game.state
    s = FT.snapshot(game, scp.foundation_id(state))
    if not s.my_turn:
        s.my_turn, s.ap = True, scp.AP_PER_TURN
        s.funding += s.income
        if s.library:
            s.hand += 1
            s.library -= 1
        value, chosen, spent = FT._best_locks(s.anomalies, s.ap, s.funding)
        s.lock_value, s.lock_cells, s.lock_funding = value, frozenset(a.cell for a in chosen), spent
    return s


def _recoverable(state: Any, fid: str) -> int:
    """The Value Containment Recovery can still bring back: the best anomalies of the Foundation's discard, one
    per Recovery left in its hand and library."""
    recoveries = sum(state.objects[oid].name == FT.RECOVERY
                     for oid in scp.hand_ids(state, fid) + scp.deck_ids(state, fid))
    discarded = sorted((FT._int(state.objects[oid].card_def, "value") for oid in scp.discard_ids(state, fid)
                        if getattr(state.objects[oid].card_def, "scp_kind", None) == CardType.SCP_ANOMALY),
                       reverse=True)
    return sum(discarded[:recoveries])


def values(game: Any, seat: str) -> dict[str, float]:
    state = game.state
    if scp.faction_of(state, seat) != scp.INSURGENCY:
        raise ValueError("the Insurgency's evaluation reads the Insurgency's seat")
    s = project(game)
    out = FT.values(s)
    ir = scp.ensure_scp_state(state, seat)
    breaks = {breaks for breaks, _power, _boost in s.rig}
    active = state.active_player == seat and not ir.get("ending_turn")
    fid = scp.foundation_id(state)
    out.update(
        cells=min(ir["credits"], CELLS_CAP),
        i_hand=min(len(scp.hand_ids(state, seat)), I_HAND_CAP),
        ap_left=ir["ap"] if active else 0,
        barrier_breaker=1.0 if "barrier" in breaks else 0.0,
        sentry_breaker=1.0 if "sentry" in breaks else 0.0,
        sensor_breaker=1.0 if "sensor" in breaks else 0.0,
        gain_rate=s.gain_per_ap - scp.GAIN_AMOUNT,
        supply=max(0.0, s.reach + _recoverable(state, fid) - scp.CONTAINMENT_TARGET),
        opportunity=FOUNDATION_EVALUATION.threat(game, fid) if active and ir["ap"] > 0 else 0.0,
    )
    return out


def _feature(name: str) -> Callable[[Any, str], float]:
    return lambda game, seat: values(game, seat)[name]


FEATURES = {name: _feature(name) for name in FEATURE_NAMES}


class InsurgencyEvaluation:
    """``evaluate(game, seat)``: the ``insurgency`` weights over ``values``, one snapshot a call."""

    def __init__(self, linear: LinearEval):
        self.linear = linear
        self.weights = dict(linear.weights)

    @classmethod
    def load(cls, path: Path = FT.WEIGHTS, plan: str = PLAN) -> InsurgencyEvaluation:
        return cls(LinearEval.load(path, FEATURES, plan))

    def __call__(self, game: Any, seat: str) -> float:
        v = values(game, seat)
        return sum(self.weights[name] * v[name] for name in FEATURE_NAMES)
