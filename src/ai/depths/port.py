"""Depths as the bot core sees it (PLAN §1.3): ``PORT`` for the bot, ``ENGINE_PORT`` for random-legal play.

Both are ``depths_actions`` in the core's types. A decision maps onto §1.3's kinds: main (Maneuver and
Regroup) -> ``main``, attack -> ``attack``, detect -> ``respond``, intercept -> ``block``, the Surface
discard and a pay offer -> ``choice``.

The actions. One core ``Action`` per ``DepthsAction``, field by field: ``kind``, ``source`` (the card),
``targets``, ``placement`` (the band), ``x``, ``disabled_reason``, ``label``, ``attackers`` (a fire's Vessel)
and ``blocks`` (an interception's (interceptor, attacker) pair). Its ``id`` is the ``DepthsAction``'s own
(an ability's index is in it, ``#<n>``), the same in a game and its forks, and ``apply`` decodes the
action from its fields and that index.

The order. ``ENGINE_PORT`` lists in the engine's order. ``PORT`` lists a main decision's end of phase first,
then the engine's order: the planner breaks ties between equal lines, and plays on once a turn's copies are
spent, by ``legal`` order, and then ends the phase rather than make a free move.

The attack. At an attack decision ``ENGINE_PORT`` lists the engine's per-fire actions. ``PORT`` lists
"No attack" (the engine's ``attack_done`` with nothing staged) and the ``VOLLEYS`` best whole volleys of
the attack chooser (``combat.rank_volleys``), each with every attacker's target and firing band: kind
``volley``, ``attackers`` and ``targets`` in declaration order, ``placement`` the bands joined by
commas. The list is a function of the public board alone, so a line's volley has one id in every world.

The defender. At ``respond`` and ``block`` both ports list the engine's per-item actions. ``apply`` also
takes a whole answer, as a bot's solver gives it: kind ``detections`` (``targets`` the attackers to
detect) or ``interceptions`` (``blocks``). A volley or a whole answer is checked whole first, then applied
as the engine's per-item actions in order, each of which must be accepted, then the ``*_done``.

``chance``: an action after which what the seat may do depends on what it cannot see: a draw into its own
hand or a read of the state RNG. No served card reads the RNG in play. ``CHANCE_CARDS`` names the served
cards whose play or ability draws for the seat that acts, with the moves that draw; the census test
(``tests/ai/depths/test_port.py``) applies every enabled action of seeded positions on a fork and finds
no unmarked one that draws for its seat. A draw for the other seat (a Recon Drone of theirs sunk, a
Diesel Whisper's failed detection) deals it a card the seat could not see anyway, so it is no chance.

``view``: both boards as the server shows them (each Vessel's power, hull and damage, band, tapped,
deployed this turn, detected and detectable, attachments and each ability's use, through
``depths_actions.state_facts``), both seats' charges and the turn's cap, graveyards, hand and library
sizes, the turn's record and the offers owed, and the seat's own hand. No hidden card's id is in it.

``redeal``: the seat's library, and the other seat's hand with its library, dealt again
(``fork.redeal_pools``). No served card moves a card from a public zone back to a hidden one, so nothing
is pinned. Deck lists are public (the Draft page shows the opponent's fleet, ``match_config`` carries both).
"""
from __future__ import annotations

import random
import re
from typing import Any, Literal, Optional

from src.ai.core.fork import redeal_pools
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.depths import combat
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths_actions import DepthsAction
from src.engine.depths_combat import detection_cost

# The whole volleys ``PORT`` lists at an attack decision, beside "No attack".
VOLLEYS = 8
KINDS = {A.MAIN: "main", A.ATTACK: "attack", A.DETECT: "respond", A.INTERCEPT: "block",
         A.DISCARD: "choice", A.PAY: "choice"}
# The served cards whose play or ability draws for the seat that acts, by the moves that draw (their text).
CHANCE_CARDS = {
    "Pressure Hull Veteran": frozenset({"dive", "surface"}),   # "Crush-Dive: draw 1." (any change of depth)
    "Sea Wolf Scout": frozenset({"attack"}),                   # "When this attacks alongside another attacking
}                                                              #  Submarine, draw 1."
_INDEX = re.compile(r":#(\d+)")


def _band_name(value: int) -> str:
    return next(b.name for b in depths.DepthBand if int(b.value) == value)


class DepthsPort:
    """A ``GamePort`` over ``depths_actions``; ``combat`` is "chooser" (``PORT``) or "engine" (``ENGINE_PORT``)."""

    def __init__(self, *, combat: Literal["chooser", "engine"] = "chooser"):
        self.combat = combat

    # ------------------------------------------------------------------ the decision and its actions
    def decision(self, game: Any) -> Optional[Decision]:
        d = A.decision(game)
        return None if d is None else Decision(d.seat, KINDS[d.kind])

    def legal(self, game: Any, d: Decision) -> list[Action]:
        pending = A.decision(game)
        if pending is None or pending.seat != d.seat:
            return []
        listed = A.legal_actions(game, d.seat)
        if self.combat == "chooser":
            if pending.kind == A.ATTACK and not A._turn(game).volley:
                no_attack = next(a for a in listed if a.kind == "attack_done")
                return [self._action(game, no_attack), *volleys(game, d.seat)]
            if pending.kind == A.MAIN:
                # The end of the phase first: the planner breaks ties, and plays on once its turn's
                # copies are spent, in this order, so a tie or a spent turn does the least.
                listed = [a for a in listed if a.kind == "end_phase"] + [a for a in listed if a.kind != "end_phase"]
        return [self._action(game, a) for a in listed]

    def _action(self, game: Any, a: DepthsAction) -> Action:
        return Action(
            id=a.id, label=a.label, kind=a.kind, source=a.card, targets=tuple(a.targets), placement=a.band,
            x=a.x or None, disabled_reason=a.disabled_reason, chance=_chance(game, a),
            attackers=(a.card,) if a.kind == "fire" else (),
            blocks=((a.card, a.targets[0]),) if a.kind == "intercept" else (),
        )

    # ------------------------------------------------------------------ applying one
    def apply(self, game: Any, a: Action) -> Result:
        d = A.decision(game)
        if d is None:
            return Result(False, "Game is over" if game.is_game_over() else "No decision is pending")
        steps = self._steps(game, d.seat, a)
        if isinstance(steps, str):
            return Result(False, steps)
        events: list = []
        for k, step in enumerate(steps):
            ok, reason, moved = A.apply(game, step)
            if not ok:
                if k:
                    raise RuntimeError(f"{a.id}: its step {step.id} was refused after the whole was checked: {reason}")
                return Result(False, reason)
            events.extend(moved)
        return Result(True, "", tuple(e.type.name for e in events))

    def _steps(self, game: Any, seat: str, a: Action):
        """The engine's actions that take ``a``, in order; or the reason the whole is refused."""
        state, d = game.state, A.decision(game)
        if a.kind == "volley":
            if d.kind != A.ATTACK:
                return "Not now"
            fires = []
            for vessel, target, band in zip(a.attackers, a.targets, (a.placement or "").split(",")):
                fire = DepthsAction("fire", seat, vessel, (target,), band)
                reason = A._combat_refusal(game, d, fire)
                if reason:
                    return reason
                fires.append(fire)
            if len({f.card for f in fires}) != len(fires):
                return "A Vessel named twice"
            return [*fires, DepthsAction("attack_done", seat)]
        if a.kind == "detections":
            if d.kind != A.DETECT:
                return "Not now"
            steps = [DepthsAction("detect", seat, aid) for aid in a.targets]
            price = sum(detection_cost(state.objects[aid], state) for aid in a.targets if aid in state.objects)
            for step in steps:
                reason = A._combat_refusal(game, d, step)
                if reason:
                    return reason
            if price > state.players[seat].sc:
                return f"Needs {price}S, you have {state.players[seat].sc}S"
            return [*steps, DepthsAction("detect_done", seat)]
        if a.kind == "interceptions":
            if d.kind != A.INTERCEPT:
                return "Not now"
            if len({i for i, _ in a.blocks}) != len(a.blocks) or len({t for _, t in a.blocks}) != len(a.blocks):
                return "Each Vessel intercepts once"
            steps = [DepthsAction("intercept", seat, iid, (aid,)) for iid, aid in a.blocks]
            for step in steps:
                reason = A._combat_refusal(game, d, step)
                if reason:
                    return reason
            return [*steps, DepthsAction("intercept_done", seat)]
        match = _INDEX.search(a.id) if a.kind == "activate" else None
        return [DepthsAction(a.kind, seat, a.source, tuple(a.targets), a.placement,
                             int(match.group(1)) if match else 0, a.x or 0)]

    # ------------------------------------------------------------------ reading the game
    def view(self, game: Any, seat: str) -> View:
        state = game.state
        facts = A.state_facts(game)
        board = []
        for row in facts["battlefield"]:
            obj = state.objects[row[0]]
            board.append([row[0], obj.controller, obj.name, obj.characteristics.power, obj.characteristics.toughness,
                          int(obj.state.damage or 0), bool(obj.state.tapped), *row[1:]])
        return View.of(seat, {
            "seat": seat,
            "turn": facts["turn_number"], "active": facts["active"], "order": facts["order"],
            "phase": facts["phase"], "record": facts["turn"], "combat": facts["combat"], "raise": facts["raise"],
            "pools": {pid: [p.tc, p.sc] for pid, p in state.players.items()},
            "cap": depths.DepthsChargeSystem.cap_for_turn(state.turn_number),
            "flagships": {pid: _flagship_hull(state, pid) for pid in state.players},
            "board": board,
            "graveyards": {pid: [state.objects[o].name for o in state.zones[f"graveyard_{pid}"].objects]
                           for pid in state.players},
            "hand_sizes": {pid: len(state.zones[f"hand_{pid}"].objects) for pid in state.players},
            "library_sizes": {pid: len(state.zones[f"library_{pid}"].objects) for pid in state.players},
            "hand": [[oid, state.objects[oid].name] for oid in state.zones[f"hand_{seat}"].objects],
            "offers": [o for o in facts["offers"] if o[0] == seat],
        })

    def outcome(self, game: Any) -> Optional[Outcome]:
        if not game.is_game_over():
            return None
        return Outcome(game.get_winner(), cause(game), game.state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Each seat's fleet list by name, sorted: every card it owns but its Flagship and tokens."""
        lists: dict[str, list[str]] = {pid: [] for pid in game.state.players}
        for obj in game.state.objects.values():
            if (obj.owner in lists and obj.card_def is not None and not getattr(obj.state, "is_token", False)
                    and "Flagship" not in obj.characteristics.subtypes):
                lists[obj.owner].append(obj.name)
        return {pid: sorted(names) for pid, names in lists.items()}

    def redeal(self, fork: Any, seat: str, rng: random.Random) -> None:
        other = next(pid for pid in fork.state.players if pid != seat)
        redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{other}", f"library_{other}"]])

    def facts(self, game: Any) -> dict[str, Any]:
        return A.state_facts(game)


def _flagship_hull(state, seat: str) -> Optional[int]:
    flagship = depths.get_flagship(seat, state)
    return None if flagship is None else int(flagship.characteristics.toughness or 0) - int(flagship.state.damage or 0)


def _chance(game: Any, a: DepthsAction) -> bool:
    """Whether ``a`` draws for the seat that takes it (``CHANCE_CARDS``)."""
    state = game.state
    if a.kind in ("dive", "surface", "cast", "activate", "deploy"):
        obj = state.objects.get(a.card) if isinstance(a.card, str) else None
        return obj is not None and a.kind in CHANCE_CARDS.get(obj.name, ())
    if a.kind == "attack_done":
        staged = [s.vessel_id for s in A._turn(game).volley]
        return _scout_draws(state, staged)
    return False


def _scout_draws(state, attackers) -> bool:
    """A Sea Wolf Scout attacking alongside another attacking Submarine draws."""
    objs = [state.objects[a] for a in attackers if a in state.objects]
    subs = [o for o in objs if "Submarine" in o.characteristics.subtypes]
    return any("attack" in CHANCE_CARDS.get(o.name, ()) for o in subs) and len(subs) >= 2


def volley_action(game: Any, seat: str, volley: tuple) -> Action:
    """A whole volley as ``PORT`` lists it."""
    state = game.state
    bands = [_band_name(band) for _, _, band in volley]
    names = [state.objects[t].name if "Flagship" not in state.objects[t].characteristics.subtypes else "Flagship"
             for _, t, _ in volley]
    label = f"Attack with {len(volley)}" if len(set(names)) > 1 else f"{len(volley)} at {names[0]}"
    return Action(
        id="volley:" + ";".join(f"{a}@{t}/{b}" for (a, t, _), b in zip(volley, bands)),
        label=" ".join(label.split()[:A.MAX_LABEL_WORDS]), kind="volley",
        targets=tuple(t for _, t, _ in volley), placement=",".join(bands),
        attackers=tuple(a for a, _, _ in volley), chance=_scout_draws(state, [a for a, _, _ in volley]),
    )


def volleys(game: Any, seat: str) -> list[Action]:
    """The attack chooser's ``VOLLEYS`` best whole volleys for ``seat`` now."""
    snap = combat.snapshot_of(game, seat)
    return [volley_action(game, seat, volley) for volley, _value in combat.rank_volleys(snap, VOLLEYS)]


def detections_action(seat: str, attackers: tuple) -> Action:
    """A whole detection answer: detect ``attackers``, then done."""
    return Action(id="detections:" + ",".join(attackers), label=f"Detect {len(attackers)}" if attackers else "No detection",
                  kind="detections", targets=tuple(attackers))


def interceptions_action(seat: str, blocks: tuple) -> Action:
    """A whole interception answer: each (interceptor, attacker) pair, then done."""
    return Action(id="interceptions:" + ";".join(f"{i}>{a}" for i, a in blocks),
                  label=f"Intercept {len(blocks)}" if blocks else "No interception", kind="interceptions",
                  blocks=tuple(tuple(b) for b in blocks))


def cause(game: Any) -> str:
    """How a finished game ended, for the loser (both, in a draw): a Flagship sunk, a fleet wiped
    (no Vessel left in play, hand or library) or a draw from an empty library."""
    state = game.state
    causes = []
    for player in state.players.values():
        if not player.has_lost:
            continue
        flagship = depths.get_flagship(player.id, state)
        if flagship is None or flagship.state.damage >= int(flagship.characteristics.toughness or depths.FLAGSHIP_HULL):
            causes.append("Flagship sunk")
        elif depths.count_vessels(player.id, state) == 0:
            causes.append("fleet wiped")
        else:
            causes.append("drew from an empty library")
    return " and ".join(sorted(set(causes))) or "not over"


PORT = DepthsPort()
ENGINE_PORT = DepthsPort(combat="engine")

