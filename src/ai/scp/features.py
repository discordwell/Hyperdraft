"""The Foundation's evaluation and its threat term: the Insurgency's best next turn (PLAN §1.5, §1.7).

Every number is read from the Foundation's side, in the world being scored, into a ``Snap``; the
features are functions of the snap (``values``), and the score is their weighted sum. The race
clocks are those of ``docs/draft-door/games/scp.md`` §4:

    containment       the Foundation's Containment points
    liberation        the Insurgency's Liberation points
    lock_now          the Value it can still lock this turn, with the actions and Funding it has left
    staged            the Value of the rest it can lock next turn: threshold - heat <= 3, Funding for the
                      advances (scp.md §2.1 "fast advance"); half the Value of each other anomaly within 3
                      advances, which waits a turn more
    breach            (Total Breach / 24) cubed: flat at low Breach, steep near 24
    collapse          how near reachable Containment is to 6: (1 - margin / 8) squared, margin = reach - 6
    burnout           how near the next Enhanced Interrogation is to burning the Insurgency's hand out
    exposure          the Insurgency's exposure, while an Interrogation is left in the hand or deck
    funding           Funding, up to 12
    income            the Funding the Foundation's assets add at the start of each of its turns
    rez_shortfall     how far Funding falls short of the rez costs of the face-down layers on the cells
                      that hold a real anomaly
    hand              the Foundation's hand size
    open_hq           the hand again, while HQ's stack would not stop this rig: every later Insurgency turn
                      may strip it (scp.md §2.2 item 7)
    match_point       1 when Containment, this turn's locks and next turn's reach 6
    recovery_ready    a Containment Recovery in hand times the best Value in the discard
    interrogation     Enhanced Interrogations in hand
    sweep             Containment Sweeps in hand
    task_force        a Mobile Task Force installed, while an Interrogation is left (scp.md §2.2 item 5)

``threat`` is the evaluation's loss from the Insurgency's best next turn, computed from the numbers
both seats see (the rig, its Cells, the walls and which are rezzed) and the Foundation's own
knowledge of its cards. The Insurgency's turn is enumerated: some Gains first (each +2 Cells, or a
rig tool's gain per action when it is larger, read from the card), then runs on each cell that holds
a real anomaly not locked this turn, and on HQ, Research and Archives, every order of the walled
targets tried. A run meets the stack in install order: a face-down layer is rezzed when the
Foundation's Funding then covers its rez cost (Funding falls with each rez), else it passes; a rezzed
layer is broken at its cheapest cost if the rig can, else it fires (a barrier ends the run, a sentry
trashes a breaker, the barrier breaker first, or deals damage, a sensor exposes or discards).
Access frees an anomaly (its Value plus the identity's bonus to Liberation, its breach to Total
Breach), trashes a random hand card at HQ, mills at Research, and draws the runner a card at
Archives. Limits: the events in the Insurgency's hand are not read; a trap cell is never run, since
that would be the runner's worse choice; and HQ and Research count their expected effect.
"""
from __future__ import annotations

import itertools
from dataclasses import dataclass, field, replace
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Callable, Optional

from src.ai.core.evaluate import LinearEval
from src.engine import scp
from src.engine.types import CardType

WEIGHTS = Path(__file__).with_name("weights.json")
FEATURE_NAMES = ("containment", "liberation", "lock_now", "staged", "breach", "collapse", "burnout", "exposure",
                 "funding", "income", "rez_shortfall", "hand", "open_hq", "match_point",
                 "recovery_ready", "interrogation", "sweep", "task_force")
FUNDING_CAP = 12
COLLAPSE_RANGE = 8
BURNOUT_RANGE = 5
# A position in which a seat has won, as the threat scores it: far beyond any evaluation, short of
# the planner's WIN for a game that is over.
DECIDED = 1e6

INTERROGATION = "Enhanced Interrogation"
SWEEP = "Containment Sweep"
TASK_FORCE = "Mobile Task Force"
RECOVERY = "Containment Recovery"


def _int(card_def: Any, attr: str) -> int:
    return int(getattr(card_def, f"scp_{attr}", 0) or 0)


@dataclass(frozen=True)
class Anomaly:
    """A real anomaly in a cell: what locking it takes, and what a free costs."""

    cell: int
    value: int
    need: int  # advances still needed to reach its threshold
    breach: int  # what a free adds to Total Breach


@dataclass(frozen=True)
class Layer:
    id: str
    ltype: str
    strength: int
    rez: int
    sub: str


@dataclass
class Snap:
    """The numbers the features and the threat read, from the Foundation's side."""

    my_turn: bool
    ap: int
    funding: int
    income: int
    containment: int
    liberation: int
    breach: int
    reach: float
    anomalies: tuple[Anomaly, ...]
    shortfall_rez: int  # rez costs of the face-down layers on cells holding a real anomaly
    hand: float
    hand_limit: int
    interrogation: float
    sweep: float
    recovery: float  # Recoveries in hand
    best_in_discard: int
    interrogation_left: bool  # an Interrogation in hand or deck
    task_force: bool
    damage_bonus: int
    i_hand: float
    i_ap: int
    i_cells: int
    exposed: int
    free_bonus: int
    mill: int  # cards one Research access mills
    gain_per_ap: int
    library: int
    library_value: int  # anomaly Value in the library
    hand_anomaly_value: int
    rig: tuple[tuple[str, int, int], ...]  # (breaks, power, boost), oldest first
    stacks: dict = field(default_factory=dict)  # target -> tuple[Layer]; "cell/<id>", "hq", ...
    rezzed: frozenset = frozenset()
    lock_value: float = 0.0
    lock_cells: frozenset = frozenset()
    lock_funding: int = 0
    burned_out: bool = False
    insurgency_won: bool = False


# --------------------------------------------------------------------------- reading the game
_tool_gains: dict[str, int] = {}


def _tool_gain(obj: Any) -> int:
    """Cells one activation of a rig tool nets for 1 action, read by running its ability on a bare record."""
    cd = obj.card_def
    if obj.name in _tool_gains:
        return _tool_gains[obj.name]
    gain = 0
    ability = getattr(cd, "scp_ability", None)
    if callable(ability) and _int(cd, "ability_ap") == 1:
        record = {"faction": scp.INSURGENCY, "credits": 0}
        fake = SimpleNamespace(state=SimpleNamespace(scp_state={"x": record}))
        try:
            ability(fake, "x", obj, None)
            gain = record["credits"] - _int(cd, "ability_cost")
        except Exception:  # noqa: BLE001 - an ability that needs a whole game gains no Cells
            gain = 0
    _tool_gains[obj.name] = gain
    return gain


_asset_incomes: dict[str, int] = {}


def _asset_income(obj: Any) -> int:
    """Funding an asset's start-of-turn hook adds, read by running it on a bare record."""
    if obj.name not in _asset_incomes:
        hook = getattr(obj.card_def, "scp_on_turn_start", None)
        income = 0
        if callable(hook):
            record = {"faction": scp.FOUNDATION, "credits": 0}
            try:
                hook(SimpleNamespace(state=SimpleNamespace(scp_state={"x": record})), "x", obj)
                income = record["credits"]
            except Exception:  # noqa: BLE001 - a hook that needs a whole game adds no Funding
                income = 0
        _asset_incomes[obj.name] = income
    return _asset_incomes[obj.name]


def _layers(state: Any, ids: list[str]) -> tuple[Layer, ...]:
    out = []
    for lid in ids:
        layer = state.objects.get(lid)
        if layer is None:
            continue
        cd = layer.card_def
        ltype = getattr(cd, "scp_ltype", "") or ""
        sub = getattr(cd, "scp_sub", None) or scp._DEFAULT_SUB.get(ltype, "expose")
        out.append(Layer(lid, ltype, scp._effective_strength(state, layer), scp._rez_cost(layer), sub))
    return tuple(out)


def snapshot(game: Any, seat: str) -> Snap:
    state = game.state
    fid, iid = scp.foundation_id(state), scp.insurgency_id(state)
    if seat != fid:
        raise ValueError("the SCP evaluation reads the Foundation's side; the Insurgency's is SCP-7's")
    fr, ir = scp.ensure_scp_state(state, fid), scp.ensure_scp_state(state, iid)
    objs = state.objects
    my_turn = state.active_player == fid and not fr.get("ending_turn")
    anomalies, shortfall_rez, stacks, rezzed = [], 0, {}, set()
    for cell in fr["cells"]:
        layers = _layers(state, cell["layers"])
        stacks[f"cell/{cell['id']}"] = layers
        rezzed.update(x.id for x in layers if getattr(objs[x.id].state, "scp_rezzed", False))
        a = objs.get(cell["anomaly"]) if cell.get("anomaly") else None
        if a is None or getattr(a.card_def, "scp_trap", False) or _int(a.card_def, "value") <= 0:
            continue
        value = _int(a.card_def, "value")
        breach = getattr(a.card_def, "scp_breach_on_free", None)
        need = max(0, _int(a.card_def, "threshold") - int(getattr(a.state, "scp_advancement", 0)))
        anomalies.append(Anomaly(cell["id"], value, need, value if breach is None else int(breach)))
        shortfall_rez += sum(x.rez for x in layers if x.id not in rezzed)
    for name in scp.CENTRALS:
        layers = _layers(state, fr["centrals"][name])
        stacks[name] = layers
        rezzed.update(x.id for x in layers if getattr(objs[x.id].state, "scp_rezzed", False))
    income = sum(_asset_income(objs[oid]) for oid in fr["assets"])
    hand = [objs[oid] for oid in scp.hand_ids(state, fid)]
    library = [objs[oid] for oid in scp.deck_ids(state, fid)]
    names = [o.name for o in hand]
    discard_values = [_int(objs[oid].card_def, "value") for oid in scp.discard_ids(state, fid)
                      if getattr(objs[oid].card_def, "scp_kind", None) == CardType.SCP_ANOMALY]
    rig, gain = [], scp.GAIN_AMOUNT
    for oid in ir["rig"]:
        op = objs.get(oid)
        if op is None:
            continue
        if getattr(op.state, "scp_role", None) == "operative":
            rig.append((op.card_def.scp_breaks, _int(op.card_def, "power"), max(1, _int(op.card_def, "boost") or 1)))
        else:
            gain = max(gain, _tool_gain(op))
    snap = Snap(
        my_turn=my_turn, ap=fr["ap"] if my_turn else 0, funding=fr["credits"], income=income,
        containment=fr["containment_points"], liberation=ir["liberation_points"], breach=fr["total_breach"],
        reach=scp._foundation_reachable_containment(state, fid), anomalies=tuple(anomalies),
        shortfall_rez=shortfall_rez, hand=len(hand), hand_limit=scp.hand_limit(state, fid), interrogation=names.count(INTERROGATION),
        sweep=names.count(SWEEP), recovery=names.count(RECOVERY),
        best_in_discard=max(discard_values, default=0),
        interrogation_left=INTERROGATION in names or any(o.name == INTERROGATION for o in library),
        task_force=any(objs[oid].name == TASK_FORCE for oid in fr["assets"]),
        damage_bonus=int(fr.get("damage_bonus", 0)), i_hand=len(scp.hand_ids(state, iid)),
        i_ap=min(ir["ap"], scp.AP_PER_TURN) if state.active_player == iid else scp.AP_PER_TURN, i_cells=ir["credits"],
        exposed=int(ir.get("exposed", 0)), free_bonus=int(ir.get("free_bonus_lib", 0)),
        mill=2 + int(ir.get("mill_bonus", 0)), gain_per_ap=gain, library=len(library),
        library_value=sum(_int(o.card_def, "value") for o in library
                          if getattr(o.card_def, "scp_kind", None) == CardType.SCP_ANOMALY),
        hand_anomaly_value=sum(_int(o.card_def, "value") for o in hand
                               if getattr(o.card_def, "scp_kind", None) == CardType.SCP_ANOMALY),
        rig=tuple(rig), stacks=stacks, rezzed=frozenset(rezzed),
        burned_out=bool(ir.get("burned_out")),
    )
    if snap.my_turn:
        value, chosen, spent = _best_locks(snap.anomalies, snap.ap, snap.funding)
        snap.lock_value, snap.lock_cells, snap.lock_funding = value, frozenset(a.cell for a in chosen), spent
    return snap


def _best_locks(anomalies: tuple[Anomaly, ...], ap: int, funding: int) -> tuple[int, tuple[Anomaly, ...], int]:
    """The most Value lockable with ``ap`` actions and ``funding``: each lock is its advances plus a contain."""
    best: tuple[int, tuple[Anomaly, ...], int] = (0, (), 0)
    for k in range(1, len(anomalies) + 1):
        for chosen in itertools.combinations(anomalies, k):
            advances = sum(a.need for a in chosen)
            if advances + k <= ap and advances <= funding:
                value = sum(a.value for a in chosen)
                if value > best[0]:
                    best = (value, chosen, advances)
    return best


# --------------------------------------------------------------------------- the features
def values(s: Snap) -> dict[str, float]:
    rest = tuple(a for a in s.anomalies if a.cell not in s.lock_cells)
    staged, chosen, _ = _best_locks(rest, scp.AP_PER_TURN, s.funding - s.lock_funding + s.income)
    staged_next = staged
    staged += sum(a.value for a in rest if a not in chosen and a.need <= scp.AP_PER_TURN - 1) / 2
    margin = s.reach - scp.CONTAINMENT_TARGET
    # The next Interrogation's damage against the hand the Insurgency holds after its draw, scaled by
    # how surely one is in hand (an HQ run in the threat leaves a fraction).
    damage = max(1, s.exposed) + (s.damage_bonus if s.exposed > 0 else 0)
    burnout = max(0.0, BURNOUT_RANGE - (s.i_hand + 1 - damage)) / BURNOUT_RANGE * min(1.0, s.interrogation)
    return {
        "containment": s.containment,
        "liberation": s.liberation,
        "lock_now": s.lock_value,
        "staged": staged,
        "breach": (min(s.breach, scp.BREACH_CATASTROPHE) / scp.BREACH_CATASTROPHE) ** 3,
        "collapse": min(1.0, max(0.0, COLLAPSE_RANGE - margin) / COLLAPSE_RANGE) ** 2,
        "burnout": burnout,
        "exposure": s.exposed if s.interrogation_left else 0,
        "funding": min(s.funding, FUNDING_CAP),
        "income": s.income,
        "rez_shortfall": max(0, s.shortfall_rez - s.funding),
        "hand": min(s.hand, s.hand_limit),
        "open_hq": 0.0 if _holds(s, "hq") else min(s.hand, s.hand_limit),
        "match_point": 1.0 if s.containment + s.lock_value + staged_next >= scp.CONTAINMENT_TARGET else 0.0,
        "recovery_ready": min(1.0, s.recovery) * s.best_in_discard,
        "interrogation": s.interrogation,
        "sweep": s.sweep,
        "task_force": 1.0 if s.task_force and s.interrogation_left else 0.0,
    }


def _holds(s: Snap, target: str) -> bool:
    """Whether ``target``'s stack stops one run of this rig, made after Gains with every other action of a
    turn, the Foundation rezzing what it can pay for."""
    if not s.stacks.get(target):
        return False
    probe = replace(s, i_cells=s.i_cells + (scp.AP_PER_TURN - 1) * s.gain_per_ap)
    return not _meet_stack(probe, target)


def score(s: Snap, weights: dict[str, float]) -> float:
    """The evaluation of a snap, moved by ``DECIDED`` up or down when a seat has won there. The evaluation
    stays in the sum, so when every line loses to some reply the bot still plays the least bad one."""
    v = values(s)
    total = sum(weights[name] * v[name] for name in FEATURE_NAMES)
    if s.burned_out:
        return DECIDED + total
    if s.insurgency_won:
        return -DECIDED + total
    return total


def _feature(name: str) -> Callable[[Any, str], float]:
    return lambda game, seat: values(snapshot(game, seat))[name]


FEATURES = {name: _feature(name) for name in FEATURE_NAMES}


# --------------------------------------------------------------------------- the threat
def _break_cost(rig: tuple[tuple[str, int, int], ...], cells: int, layer: Layer) -> Optional[int]:
    """``scp._can_break``'s arithmetic: the cheapest breaker of the layer's type the Cells can boost."""
    best = None
    for breaks, power, boost in rig:
        if breaks != layer.ltype or power + cells // boost < layer.strength:
            continue
        cost = max(0, layer.strength - power) * boost
        best = cost if best is None else min(best, cost)
    return best


_TRASH_ORDER = {"barrier": 0, "sentry": 1, "sensor": 2}


def _damage(s: Snap, n: int) -> None:
    n += s.damage_bonus if s.exposed > 0 else 0
    if s.i_hand - n < 0:
        s.burned_out = True
    s.i_hand = max(0.0, s.i_hand - n)


def _lose_hand_card(s: Snap) -> None:
    """HQ: one random card of the Foundation's hand, as its expected share of each hand count."""
    if s.hand <= 0:
        return
    keep = (s.hand - 1) / s.hand
    s.reach -= s.hand_anomaly_value * (1 - keep)
    s.hand_anomaly_value *= keep
    s.interrogation *= keep
    s.sweep *= keep
    s.recovery *= keep
    s.hand -= 1


def _meet_rezzed(s: Snap, layer: Layer) -> bool:
    """A rezzed layer met by the run, in place: broken at its cheapest cost, or it fires. False when it
    ends the run."""
    cost = _break_cost(s.rig, s.i_cells, layer)
    if cost is not None:
        s.i_cells -= cost
        return True
    if layer.sub == "end_run":
        return False
    if layer.sub == "neutralize":
        if s.rig:
            rig = list(s.rig)
            rig.remove(min(rig, key=lambda op: (_TRASH_ORDER.get(op[0], 3), -op[1])))
            s.rig = tuple(rig)
        else:
            _damage(s, 1)
    elif layer.sub == "damage2":
        _damage(s, 2)
    elif layer.sub == "expose":
        s.exposed += 1
    elif layer.sub == "discard":
        s.i_hand = max(0.0, s.i_hand - 1)
    return True


def _rez(s: Snap, layer: Layer) -> None:
    s.funding -= layer.rez
    s.rezzed = s.rezzed | {layer.id}


def _meet_stack(s: Snap, target: str) -> bool:
    """Walk ``target``'s stack, in place, the Foundation rezzing each layer it can pay for; True when the
    run gets through to access."""
    for layer in s.stacks.get(target, ()):
        if layer.id not in s.rezzed:
            if s.funding < layer.rez:
                continue
            _rez(s, layer)
        if not _meet_rezzed(s, layer):
            return False
    return True


def _run(s: Snap, target: str) -> None:
    """One run on ``target``, in place: the stack, then access if the run got through."""
    if _meet_stack(s, target):
        _access(s, target)


def _access(s: Snap, target: str) -> None:
    if target == "hq":
        _lose_hand_card(s)
    elif target == "research":
        milled = min(s.mill, s.library)
        if s.library:
            lost = s.library_value * milled / s.library
            s.reach -= lost
            s.library_value -= lost
        s.library -= milled
    elif target == "archives":
        s.i_hand += 1
    else:
        cell = int(target.split("/")[1])
        freed = next(a for a in s.anomalies if a.cell == cell)
        s.anomalies = tuple(a for a in s.anomalies if a.cell != cell)
        s.liberation += freed.value + s.free_bonus
        s.breach += freed.breach
        s.reach -= freed.value
        s.shortfall_rez -= sum(x.rez for x in s.stacks[target] if x.id not in s.rezzed)


def _settle(s: Snap) -> None:
    """``scp.check_scp_win``'s order, for the Insurgency's turn: burnout, then its three wins."""
    if s.burned_out:
        return
    if (s.liberation >= scp.LIBERATION_TARGET or s.breach >= scp.BREACH_CATASTROPHE
            or (s.reach < scp.CONTAINMENT_TARGET and s.i_hand >= 2)):
        s.insurgency_won = True


def replies(s: Snap):
    """Every end of the Insurgency's next turn the threat weighs, as snaps."""
    cells = [f"cell/{a.cell}" for a in s.anomalies if a.cell not in s.lock_cells]
    targets = cells + list(scp.CENTRALS)
    for gains in range(s.i_ap + 1):
        runs = s.i_ap - gains
        for combo in itertools.combinations_with_replacement(targets, runs):
            if any(combo.count(c) > 1 for c in cells):
                continue
            walled = [t for t in combo if s.stacks.get(t)]
            bare = [t for t in combo if not s.stacks.get(t)]
            for order in sorted(set(itertools.permutations(walled))):
                after = replace(s, i_cells=s.i_cells + gains * s.gain_per_ap)
                for target in (*order, *bare):
                    _run(after, target)
                    if after.burned_out:
                        break
                _settle(after)
                yield after


class Evaluation:
    """``evaluate(game, seat)`` and ``threat(game, seat)`` over one set of weights (``weights.json``)."""

    def __init__(self, linear: LinearEval):
        self.linear = linear
        self.weights = dict(linear.weights)

    @classmethod
    def load(cls, path: Path = WEIGHTS, plan: str = "default") -> Evaluation:
        return cls(LinearEval.load(path, FEATURES, plan))

    def __call__(self, game: Any, seat: str) -> float:
        return score(snapshot(game, seat), self.weights)

    def threat(self, game: Any, seat: str) -> float:
        s = snapshot(game, seat)
        base = score(s, self.weights)
        worst = min((score(after, self.weights) for after in replies(s)), default=base)
        return max(0.0, base - worst)
