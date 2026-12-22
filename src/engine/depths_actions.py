"""Depths' rules path: who decides, what they may do, and one synchronous call that applies a choice.

A caller (a test, a bot, the ladder) drives a whole game with ``start``, then ``decision``,
``legal_actions`` and ``apply``, one decision at a time. ``DepthsTurnManager.run_turn`` drives the
same steps for the server and the legacy bots. Five kinds of decision:

  main       the active seat's Maneuver or Regroup: deploy, mine, attach, cast, dive, surface,
             activate, end_phase (this main phase), end_turn (every main phase left this turn)
  attack     the active seat's volley, at Engagement's start: ``fire`` stages one Vessel's attack,
             ``attack_done`` declares the staged volley
  detect     the defender's detections of the declared volley: ``detect`` chooses one attacker at
             its price, ``detect_done`` resolves the chosen ones
  intercept  the defender's interceptions: ``intercept`` pairs one of its Vessels with an attacker,
             ``intercept_done`` declares them, deals the damage and runs the state-based checks
  discard    the active seat over the hand limit at Surface, one card at a time

``attack_done``, ``detect_done`` and ``intercept_done`` may instead carry the seat's whole answer
(``answer``) as the combat step takes it, the form a legacy bot gives: a volley the engine takes
what it can of, Sonar committed per attacker (less than the price is a failed ping that spends what
it commits), interceptor-attacker pairs the engine takes what it can of. These are not listed.

Between two decisions the whole game is data on the ``Game``: the turn's progress is
``state.depths_turn`` (a ``DepthsTurn``) and the combat is ``game.combat_manager``'s, so
``src.ai.core.fork.fork`` copies a game mid-turn and ``apply`` on the copy plays on.

An offer is a cost a card lets a seat pay for an effect, owed from the moment the card offers it
(Skipjack Drone's "When this is sunk, you may pay {1T} to create a 1/1 Drone token."). A card
records one with ``owe_offer`` (a trigger cannot wait for an answer), only while the seat can pay.
Owed offers come before any other decision, oldest first, as a ``pay`` decision of the seat that
may pay: ``pay`` (refused with the shortfall once the seat cannot pay) or ``decline``. A turn does
not end while one is owed: Surface waits on it before the turn's end.

``apply`` runs every automatic step to the next decision, through Surface into the next turn, so
``decision`` is None only once the game is over. ``run_turn`` stops at the turn's end instead (the
server's per-turn frame); between two of its turns ``decision`` is None and ``start`` (or the next
``run_turn``) begins the next turn.

This module imports only from src.engine.
"""
from __future__ import annotations

import itertools
import json
from dataclasses import dataclass, field, replace
from enum import Enum
from typing import Any, Callable, Optional

from . import faults
from . import depths
from .depths import DepthBand
from .depths_combat import (
    CANT_BE_DETECTED,
    DEFENDER_CANT_ATTACK,
    DEPLOYED_THIS_TURN,
    FLAGSHIP_DOES_NOT_ATTACK,
    NO_BAND,
    NO_SUCH_VESSEL,
    NOT_A_VESSEL,
    NOT_IN_PLAY,
    NOT_YOUR_VESSEL,
    TAPPED,
    AttackerSpec,
    BlockerSpec,
    attack_refusal,
    detection_cost,
    detection_refusal,
    intercept_refusal,
    is_detected,
    legal_targets_for,
)
from .mode_adapter import get_mode_adapter
from .turn import Phase, Step
from .types import CardType, Event, EventType, ZoneType

MAIN, ATTACK, DETECT, INTERCEPT, DISCARD, PAY = "main", "attack", "detect", "intercept", "discard", "pay"
MANEUVER, ENGAGEMENT, REGROUP, SURFACE = "maneuver", "engagement", "regroup", "surface"
MOVES = ("deploy", "mine", "attach", "cast", "dive", "surface", "activate")
ACTION_KINDS = {
    MAIN: MOVES + ("end_phase", "end_turn"),
    ATTACK: ("fire", "attack_done"),
    DETECT: ("detect", "detect_done"),
    INTERCEPT: ("intercept", "intercept_done"),
    DISCARD: ("discard",),
    PAY: ("pay", "decline"),
}
MAX_LABEL_WORDS = 6
BANDS = tuple(DepthBand)
# ``DepthsTurn.step`` values that are not a decision: a turn's or a phase's end, and Surface done but
# for the turn's end, which waits on the owed offers.
ENDED = "ended"
CLOSING = "closing"
_PHASE_OF_STEP = {MANEUVER: MANEUVER, ATTACK: ENGAGEMENT, DETECT: ENGAGEMENT, INTERCEPT: ENGAGEMENT,
                  REGROUP: REGROUP, DISCARD: SURFACE, CLOSING: SURFACE, ENDED: SURFACE}

# Today's action dicts (``DepthsTurnManager``'s, the server's and the legacy bots').
ACTION_END_MANEUVER = "DEPTHS_END_MANEUVER"
ACTION_END_REGROUP = "DEPTHS_END_REGROUP"
ACTION_END_TURN = "DEPTHS_END_TURN"
ACTION_CAST_SPELL = "DEPTHS_CAST_SPELL"
ACTION_DEPLOY_VESSEL = "DEPTHS_DEPLOY_VESSEL"
ACTION_ATTACH = "DEPTHS_ATTACH"
ACTION_DIVE = "DEPTHS_DIVE"
ACTION_SURFACE_VESSEL = "DEPTHS_SURFACE_VESSEL"
ACTION_LAY_MINE = "DEPTHS_LAY_MINE"
ACTION_ACTIVATE_ABILITY = "DEPTHS_ACTIVATE_ABILITY"
ACTION_DECLARE_ATTACKERS = "DEPTHS_DECLARE_ATTACKERS"
ACTION_DETECT = "DEPTHS_DETECT"
ACTION_DECLARE_INTERCEPTORS = "DEPTHS_DECLARE_INTERCEPTORS"
_MOVE_OF_ACTION = {
    ACTION_DEPLOY_VESSEL: "deploy", ACTION_LAY_MINE: "mine", ACTION_ATTACH: "attach",
    ACTION_CAST_SPELL: "cast", ACTION_DIVE: "dive", ACTION_SURFACE_VESSEL: "surface",
    ACTION_ACTIVATE_ABILITY: "activate",
}
_END_PHASE_ACTIONS = (ACTION_END_MANEUVER, ACTION_END_REGROUP, "END_PHASE")


# --------------------------------------------------------------------------- the data
@dataclass(frozen=True)
class DepthsDecision:
    seat: str    # the player id that owes it
    kind: str    # one of MAIN, ATTACK, DETECT, INTERCEPT, DISCARD, PAY
    phase: str   # MANEUVER or REGROUP (main), ENGAGEMENT (attack, detect, intercept), SURFACE (discard);
                 # a pay decision's is the phase the turn is in


@dataclass(frozen=True)
class DepthsOffer:
    """A cost ``seat`` may pay for what ``effect`` makes, owed since ``source`` offered it.

    ``cost`` is a charge cost as cards print it (``"{1T}"``). ``effect(state, seat, source)`` returns
    the events paying makes; it is a module-level function, so a fork shares it. ``label`` names what
    paying makes, in a player's words ("1/1 Drone").
    """

    seat: str
    source: str
    cost: str
    effect: Callable[[Any, str, str], list]
    label: str


@dataclass(frozen=True)
class DepthsAction:
    """One complete choice at a decision.

    ``card`` is the hand card (deploy, mine, attach, cast, discard), the Vessel (dive, surface,
    fire, detect's attacker, intercept's interceptor) or an ability's source. ``targets``: a cast's
    or an ability's targets in order; attach's host; fire's target; intercept's attacker. ``band``:
    a DepthBand name (deploy, mine; fire's firing band). ``index``: an ability's index in
    ``obj.state.activated_abilities``. ``x``: a cast's X. ``answer``: a whole answer (see the module
    docstring): ``((vessel, target, band), ...)``, ``((attacker, sonar), ...)`` or
    ``((interceptor, attacker), ...)``. ``label`` is at most 6 words with no ids; it is not part of
    the action's identity.
    """

    kind: str
    seat: str
    card: Optional[str] = None
    targets: tuple = ()
    band: Optional[str] = None
    index: int = 0
    x: int = 0
    answer: tuple = ()
    disabled_reason: Optional[str] = None
    label: str = field(default="", compare=False)

    @property
    def id(self) -> str:
        """Stable and JSON-able: the kind, then each field that is set, each with its own mark."""
        parts = [self.kind]
        if self.card is not None:
            parts.append(str(self.card))
        if self.targets:
            parts.append("@" + ",".join(map(str, self.targets)))
        if self.band is not None:
            parts.append("/" + self.band)
        if self.kind == "activate":
            parts.append(f"#{self.index}")
        if self.x:
            parts.append(f"x{self.x}")
        if self.answer:
            parts.append("=" + json.dumps(self.answer, separators=(",", ":"), default=str))
        return ":".join(parts)


@dataclass
class DepthsTurn:
    """A turn's progress between two decisions, on the game as ``state.depths_turn``.

    ``step`` is the decision the turn waits on (MANEUVER, ATTACK, DETECT, INTERCEPT, REGROUP,
    DISCARD) or ENDED. ``scope`` is "turn", or "phase" when one phase method runs alone (its end ends
    the record). ``volley``: the staged fires. ``named``: the volley as the attacking seat declared
    it, refused attacks included (the legacy defender is asked about it). ``spends``: the chosen
    detections. ``blocks``: the chosen interceptions. ``ending``: an End in a main phase, so the rest
    of the turn's main phases end with no decision.
    """

    seat: str
    step: str
    scope: str = "turn"
    defender: Optional[str] = None
    volley: list = field(default_factory=list)
    named: list = field(default_factory=list)
    spends: dict = field(default_factory=dict)
    blocks: list = field(default_factory=list)
    ending: bool = False


def _turn(game) -> Optional[DepthsTurn]:
    return getattr(game.state, "depths_turn", None)


def offers(state) -> list[DepthsOffer]:
    """The owed offers, oldest first (``state.depths_offers``)."""
    return getattr(state, "depths_offers", None) or []


def owe_offer(state, offer: DepthsOffer) -> bool:
    """Record ``offer`` as owed, if its seat can pay its cost now; whether it was recorded. A card's
    trigger calls it: the trigger runs inside ``game.emit`` and cannot wait for the answer."""
    game = getattr(state, "_game", None)
    charges = depths._charge_system(game) if game is not None else depths.DepthsChargeSystem(state)
    if charges.shortfall(offer.seat, offer.cost) is not None:
        return False
    state.depths_offers = [*offers(state), offer]
    return True


def _cost_words(cost: str) -> str:
    return cost.strip("{}").replace(",", " ")


# --------------------------------------------------------------------------- reading the game
def decision(game) -> Optional[DepthsDecision]:
    """Who decides now, and what kind of decision; None before a turn, between ``run_turn``'s
    turns and once the game is over."""
    turn = _turn(game)
    if game.is_game_over():
        return None
    owed = offers(game.state)
    if owed:
        return DepthsDecision(owed[0].seat, PAY, _PHASE_OF_STEP.get(turn.step, SURFACE) if turn else SURFACE)
    if turn is None or turn.step in (ENDED, CLOSING):
        return None
    if turn.step in (MANEUVER, REGROUP):
        return DepthsDecision(turn.seat, MAIN, turn.step)
    if turn.step == ATTACK:
        return DepthsDecision(turn.seat, ATTACK, ENGAGEMENT)
    if turn.step in (DETECT, INTERCEPT):
        return DepthsDecision(turn.defender, turn.step, ENGAGEMENT)
    return DepthsDecision(turn.seat, DISCARD, SURFACE)


def legal_actions(game, seat: str) -> list[DepthsAction]:
    """Every action of ``seat`` at the pending decision, in board and hand order, the ones the rules
    refuse now included with the engine's reason. Empty for a seat that owes no decision."""
    d = decision(game)
    if d is None or d.seat != seat:
        return []
    if d.kind == MAIN:
        return _main_actions(game, d)
    if d.kind == ATTACK:
        return _attack_actions(game, seat)
    if d.kind == DETECT:
        return _detect_actions(game, seat)
    if d.kind == INTERCEPT:
        return _intercept_actions(game, seat)
    if d.kind == PAY:
        return _pay_actions(game, seat)
    state = game.state
    return [_labelled(game, DepthsAction(DISCARD, seat, oid)) for oid in _hand(state, seat)]


def _pay_actions(game, seat: str) -> list[DepthsAction]:
    """The first owed offer's ``pay`` (refused with the shortfall when the seat cannot pay now) and
    ``decline``."""
    offer = offers(game.state)[0]
    shortfall = depths._charge_system(game).shortfall(seat, offer.cost)
    return [_labelled(game, DepthsAction("pay", seat, offer.source, disabled_reason=shortfall)),
            _labelled(game, DepthsAction("decline", seat, offer.source))]


def _hand(state, seat: str) -> list[str]:
    zone = state.zones.get(f"hand_{seat}")
    return list(zone.objects) if zone is not None else []


def _battlefield(state) -> list:
    zone = state.zones.get("battlefield")
    return [obj for oid in (zone.objects if zone else []) if (obj := state.objects.get(oid)) is not None]


def _own_vessels(state, seat: str) -> list:
    return [obj for obj in _battlefield(state) if obj.controller == seat and depths.is_vessel(obj)]


def _all_vessels(state) -> list:
    return [obj for obj in _battlefield(state) if depths.is_vessel(obj)]


def _main_actions(game, d: DepthsDecision) -> list[DepthsAction]:
    state, seat = game.state, d.seat
    player = state.players[seat]
    out: list[DepthsAction] = []
    hosts = [v.id for v in _own_vessels(state, seat)]
    vessels = [v.id for v in _all_vessels(state)]
    for oid in _hand(state, seat):
        obj = state.objects[oid]
        types = obj.characteristics.types
        if depths.is_vessel(obj):
            candidates = [DepthsAction("deploy", seat, oid, band=b.name) for b in BANDS]
        elif depths.is_mine(obj):
            candidates = [DepthsAction("mine", seat, oid, band=b.name) for b in BANDS]
        elif types & {CardType.INSTANT, CardType.SORCERY, CardType.ENCHANTMENT}:
            candidates = _cast_candidates(game, seat, obj, vessels, player)
        elif CardType.DEPTHS_CREW in types or CardType.DEPTHS_WEAPON in types:
            candidates = [DepthsAction("attach", seat, oid, (host,)) for host in hosts]
        else:
            continue
        out.extend(_judged(game, seat, candidates))
    for obj in _battlefield(state):
        if obj.controller != seat:
            continue
        if depths.is_vessel(obj):
            out.extend(_judged(game, seat, [DepthsAction("dive", seat, obj.id), DepthsAction("surface", seat, obj.id)]))
        for index, ability in enumerate(obj.state.activated_abilities or []):
            out.extend(_judged(game, seat, [DepthsAction("activate", seat, obj.id, t, index=index)
                                            for t in _target_sets(game, seat, obj, vessels, ability.targets_required,
                                                                  rule=ability.target_kind)]))
    out.append(_labelled(game, DepthsAction("end_phase", seat)))
    out.append(_labelled(game, DepthsAction("end_turn", seat)))
    return out


def _judged(game, seat: str, candidates: list[DepthsAction]) -> list[DepthsAction]:
    return [_labelled(game, replace(a, disabled_reason=move_refusal(game, seat, a))) for a in candidates]


def _cast_candidates(game, seat: str, obj, vessels: list[str], player) -> list[DepthsAction]:
    """A cast with each target set its ``depths_target`` allows (none: the card picks) and each X
    from 1 to the most the pools pay (1, refused, when they pay none)."""
    cost = depths.parse_charge_cost(obj.characteristics.mana_cost)
    if cost.x_pool is None:
        xs = [0]
    else:
        pools = {"T": player.tc - cost.torpedo, "S": player.sc - cost.sonar}
        most = pools.get(cost.x_pool, player.tc + player.sc - cost.total_fixed)
        xs = list(range(1, max(1, most) + 1))
    spec = getattr(obj.card_def, "depths_target", None) if obj.card_def else None
    target_sets = [()]
    if spec:
        target_sets += _target_sets(game, seat, obj, vessels, spec.get("count", 1), spec=spec, up_to=True)
    return [DepthsAction("cast", seat, obj.id, t, x=x) for t in target_sets for x in xs]


def _target_sets(game, seat: str, source, vessels: list[str], count: int, *, spec=None, rule=None,
                 up_to: bool = False) -> list[tuple]:
    """``count`` targets (or 1 to ``count`` with ``up_to``) from the Vessels in play, board order:
    every single target, the refused ones included (each with its reason), and the larger sets of
    legal targets only."""
    if count <= 0:
        return [()]
    state = game.state
    legal = [v for v in vessels if depths.target_refusal(state, seat, source, v, spec, rule=rule) is None]
    sizes = range(1, count + 1) if up_to else [count]
    out: list[tuple] = []
    for size in sizes:
        if size == 1:
            out.extend((v,) for v in vessels)
        else:
            out.extend(itertools.combinations(legal, size))
    return out


def move_refusal(game, seat: str, a: DepthsAction) -> Optional[str]:
    """The reason the engine's handler would refuse main move ``a`` now, word for word, or None.

    It reads what ``depths.deploy_vessel``, ``lay_mine``, ``attach``, ``cast_spell``,
    ``dive_vessel``, ``surface_vessel`` and ``activate_ability`` check before they change anything,
    in their order; ``tests/test_depths_actions.py`` holds the two equal over seeded positions."""
    state = game.state
    charges = depths._charge_system(game)
    if a.kind == "deploy":
        obj = depths._hand_obj(state, seat, a.card)
        if obj is None:
            return "Vessel card not in hand"
        if not depths.is_vessel(obj):
            return "Card is not a Vessel"
        band = depths._coerce_depth_band(a.band) or depths.default_band(obj)
        return charges.shortfall(seat, depths.deploy_cost(obj, band))
    if a.kind == "mine":
        obj = depths._hand_obj(state, seat, a.card)
        if obj is None:
            return "Mine card not in hand"
        if not depths.is_mine(obj):
            return "Card is not a Mine"
        cost = obj.characteristics.mana_cost
        return charges.shortfall(seat, cost) if cost else None
    if a.kind == "attach":
        host_id = a.targets[0] if a.targets else None
        if not a.card or not host_id:
            return "attach requires attachment_id and target_id"
        obj = depths._hand_obj(state, seat, a.card)
        if obj is None:
            return "Attachment card not in hand"
        if not obj.characteristics.types & {CardType.DEPTHS_CREW, CardType.DEPTHS_WEAPON}:
            return depths.NOT_AN_ATTACHMENT
        host = state.objects.get(host_id)
        if host is None or host.zone != ZoneType.BATTLEFIELD:
            return "Attach target not on battlefield"
        if host.controller != seat:
            return "Cannot attach to opposing permanent"
        if not depths.is_vessel(host):
            return depths.HOST_NOT_A_VESSEL
        if "Flagship" in host.characteristics.subtypes:
            return depths.HOST_IS_FLAGSHIP
        cost = obj.characteristics.mana_cost
        return charges.shortfall(seat, cost) if cost else None
    if a.kind == "cast":
        return _cast_refusal(game, seat, a, charges)
    if a.kind in ("dive", "surface"):
        return _move_band_refusal(state, seat, a, charges)
    if a.kind == "activate":
        return _activate_refusal(state, seat, a, charges)
    return "Unknown Depths action"


def _cast_refusal(game, seat: str, a: DepthsAction, charges) -> Optional[str]:
    state = game.state
    obj = depths._hand_obj(state, seat, a.card)
    if obj is None:
        return "Spell card not in hand"
    if not obj.characteristics.types & {CardType.INSTANT, CardType.SORCERY, CardType.ENCHANTMENT}:
        return "Card is not a castable spell"
    cost = obj.characteristics.mana_cost
    has_x = depths.parse_charge_cost(cost).x_pool is not None
    x = int(a.x or 0) if has_x else 0
    if has_x and x < 1:
        return "Choose X"
    spec = getattr(obj.card_def, "depths_target", None) if obj.card_def else None
    chosen = list(a.targets)
    if not spec and chosen:
        return depths.TAKES_NO_TARGET
    if spec and len(chosen) > spec.get("count", 1):
        return f"At most {spec['count']} targets"
    for target_id in chosen:
        reason = depths.target_refusal(state, seat, obj, target_id, spec)
        if reason:
            return reason
    return charges.shortfall(seat, cost, x=x) if cost else None


def _move_band_refusal(state, seat: str, a: DepthsAction, charges) -> Optional[str]:
    if not a.card:
        return "No vessel_id supplied"
    obj = state.objects.get(a.card)
    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
        return "Vessel not on battlefield"
    if obj.controller != seat:
        return "Not your vessel"
    if not depths.is_vessel(obj):
        return "Not a vessel"
    current = obj.state.depth_band or DepthBand.SURFACE
    if a.kind == "dive":
        if "Flagship" in obj.characteristics.subtypes:
            return "Flagship cannot dive"
        if current is DepthBand.CRUSH:
            return "Already at CRUSH depth"
        return charges.shortfall(seat, "{1S}")
    if "Flagship" in obj.characteristics.subtypes:
        return "Flagship cannot surface"
    if current is DepthBand.SURFACE:
        return "Already at SURFACE"
    return None


def _activate_refusal(state, seat: str, a: DepthsAction, charges) -> Optional[str]:
    if not a.card:
        return "No source_id supplied"
    src = state.objects.get(a.card)
    if src is None or src.zone != ZoneType.BATTLEFIELD:
        return "Source not on battlefield"
    if src.controller != seat:
        return "Not your permanent"
    abilities = src.state.activated_abilities
    index = int(a.index or 0)
    if not 0 <= index < len(abilities):
        return "No such ability"
    ability = abilities[index]
    if ability.once_per_turn and ability.last_activation_turn == state.turn_number:
        return "Already used this turn"
    if ability.once_per_game and ability.once_per_game_used:
        return "Already used"
    if len(a.targets) < ability.targets_required:
        return "Needs a target"
    if len(a.targets) > ability.targets_required:
        return depths.too_many_targets(ability.targets_required)
    for target in a.targets:
        reason = depths.target_refusal(state, seat, src, getattr(target, "object_id", target), rule=ability.target_kind)
        if reason:
            return reason
    return charges.shortfall(seat, ability.cost_text)


def _attack_actions(game, seat: str) -> list[DepthsAction]:
    """A fire for each own Vessel not yet staged, at each opposing Vessel from each band from SURFACE
    to its own; one refused fire for a Vessel that cannot attack at all; then ``attack_done``."""
    state, turn = game.state, _turn(game)
    staged = {spec.vessel_id for spec in turn.volley}
    out: list[DepthsAction] = []
    for vessel in _own_vessels(state, seat):
        if vessel.id in staged:
            continue
        targets = legal_targets_for(vessel, state)
        own = vessel.state.depth_band
        bands = [b for b in BANDS if own is not None and b.value <= own.value] or [own or DepthBand.SURFACE]
        first = attack_refusal(state, AttackerSpec(vessel.id, targets[0] if targets else "", bands[-1]))
        if first is not None and (not targets or first in _ATTACKER_REFUSALS):
            out.append(_labelled(game, DepthsAction("fire", seat, vessel.id, (targets[0],) if targets else (),
                                                    bands[-1].name, disabled_reason=first)))
            continue
        for target in targets:
            for band in bands:
                reason = attack_refusal(state, AttackerSpec(vessel.id, target, band))
                out.append(_labelled(game, DepthsAction("fire", seat, vessel.id, (target,), band.name,
                                                        disabled_reason=reason)))
    out.append(_labelled(game, DepthsAction("attack_done", seat)))
    return out


# The refusals about the attacking Vessel itself, whatever its target and band.
_ATTACKER_REFUSALS = frozenset({NO_SUCH_VESSEL, NOT_IN_PLAY, NOT_A_VESSEL, NOT_YOUR_VESSEL, FLAGSHIP_DOES_NOT_ATTACK,
                                TAPPED, DEPLOYED_THIS_TURN, DEFENDER_CANT_ATTACK, NO_BAND})


def _sonar_left(game, seat: str) -> int:
    return game.state.players[seat].sc - sum(_turn(game).spends.values())


def _detect_refusal(game, seat: str, attacker) -> Optional[str]:
    reason = detection_refusal(attacker, game.state)
    if reason:
        return reason
    price, left = detection_cost(attacker, game.state), _sonar_left(game, seat)
    return f"Needs {price}S, you have {left}S" if price > left else None


def _detect_actions(game, seat: str) -> list[DepthsAction]:
    """A detect for each attacker of the volley not detected and not yet chosen, then ``detect_done``."""
    state, turn = game.state, _turn(game)
    out = []
    for spec in game.combat_manager.combat.attackers:
        attacker = state.objects.get(spec.vessel_id)
        if attacker is None or is_detected(attacker) or spec.vessel_id in turn.spends:
            continue
        out.append(_labelled(game, DepthsAction("detect", seat, spec.vessel_id,
                                                disabled_reason=_detect_refusal(game, seat, attacker))))
    out.append(_labelled(game, DepthsAction("detect_done", seat)))
    return out


def _intercept_refusal(game, interceptor, spec) -> Optional[str]:
    turn = _turn(game)
    if any(block.interceptor_id == interceptor.id for block in turn.blocks):
        return "Intercepts one attacker"
    return intercept_refusal(interceptor, spec, game.state)


def _intercept_actions(game, seat: str) -> list[DepthsAction]:
    """An intercept for each attacker not yet paired and each of the defender's Vessels not yet
    used, the refused ones with their reason; then ``intercept_done``."""
    state, turn = game.state, _turn(game)
    paired = {block.attacker_id for block in turn.blocks}
    used = {block.interceptor_id for block in turn.blocks}
    out = []
    for spec in game.combat_manager.combat.attackers:
        if spec.vessel_id in paired or state.objects.get(spec.vessel_id) is None:
            continue
        for vessel in _own_vessels(state, seat):
            if vessel.id in used:
                continue
            out.append(_labelled(game, DepthsAction("intercept", seat, vessel.id, (spec.vessel_id,),
                                                    disabled_reason=intercept_refusal(vessel, spec, state))))
    out.append(_labelled(game, DepthsAction("intercept_done", seat)))
    return out


# --------------------------------------------------------------------------- labels
def _name(state, object_id) -> str:
    obj = state.objects.get(object_id) if isinstance(object_id, str) else None
    return obj.name if obj is not None else str(object_id or "A Vessel")


def _fit(text: str) -> str:
    return " ".join(text.split()[:MAX_LABEL_WORDS])


def _labelled(game, a: DepthsAction) -> DepthsAction:
    return replace(a, label=_fit(_label(game, a)))


def _label(game, a: DepthsAction) -> str:
    state = game.state
    name = _name(state, a.card)
    band = a.band.title() if a.band else ""
    target = _name(state, a.targets[0]) if a.targets else ""
    kind = a.kind
    if kind in ("deploy", "mine"):
        return f"{'Deploy' if kind == 'deploy' else 'Lay'} {name} at {band}"
    if kind == "attach":
        return f"Attach {name} to {target}"
    if kind == "cast":
        return f"Cast {name}" + (f" X={a.x}" if a.x else "") + (f" on {target}" if target else "")
    if kind in ("dive", "surface", "detect", "discard"):
        return f"{kind.title()} {name}"
    if kind == "activate":
        return f"Use {name}" + (f" on {target}" if target else "")
    if kind == "end_phase":
        return f"End {decision(game).phase.title()}"
    if kind == "fire":
        return f"{name} at {target} from {band}"
    if kind == "intercept":
        return f"{name} blocks {target}"
    if kind == "attack_done":
        return "Attack" if _turn(game).volley else "No attack"
    if kind == "pay":
        offer = offers(state)[0]
        return f"Pay {_cost_words(offer.cost)}: {offer.label}"
    if kind == "decline":
        return "Don't pay"
    return {"end_turn": "End turn", "detect_done": "Done detecting", "intercept_done": "Done intercepting"}[kind]


# --------------------------------------------------------------------------- acting
def start(game) -> list[Event]:
    """Begin the next turn of a dealt game and run it to its first decision: turn 1 of a game
    ``setup_game`` dealt, or the turn after the one ``run_turn`` finished. Nothing while a decision
    is pending or once the game is over."""
    turn = _turn(game)
    if game.is_game_over() or offers(game.state) or (turn is not None and turn.step != ENDED):
        return []
    tm = game.turn_manager
    if not tm.turn_order:
        tm.set_turn_order(list(game.state.players))
    events: list[Event] = []
    begin_turn(game, tm.turn_order[tm.current_player_index], events)
    return events


def apply(game, action: DepthsAction) -> tuple[bool, str, list[Event]]:
    """Take ``action`` and run every automatic step to the next decision, through Surface into the
    next turn; or refuse it with the engine's reason and change nothing. Never starts an event loop."""
    return step(game, action, stop_at_turn_end=False)


def step(game, action: DepthsAction, *, stop_at_turn_end: bool) -> tuple[bool, str, list[Event]]:
    """``apply``, stopping at the turn's end when ``stop_at_turn_end`` (``run_turn``'s boundary)."""
    d = decision(game)
    if d is None:
        return False, ("Game is over" if game.is_game_over() else "No decision is pending"), []
    if action.seat != d.seat:
        return False, "Not your decision", []
    if action.kind not in ACTION_KINDS[d.kind]:
        return False, _wrong_kind(d), []
    turn = _turn(game)
    events: list[Event] = []
    if d.kind == PAY:
        return _answer_offer(game, turn, action, events, stop_at_turn_end)
    if d.kind == MAIN:
        if action.kind == "end_turn":
            turn.ending = True
            _close_main(game, turn, events, stop_at_turn_end)
            return True, "Turn ended", events
        if action.kind == "end_phase":
            _close_main(game, turn, events, stop_at_turn_end)
            return True, "Phase ended", events
        ok, message, moved = perform(game, action.seat, action)
        if not ok:
            return False, message, []
        events.extend(moved)
        check_sba(game)
        if game.is_game_over():
            _close_main(game, turn, events, stop_at_turn_end)
        return True, message, events
    refusal = _combat_refusal(game, d, action)
    if refusal:
        return False, refusal, []
    message = _take_combat(game, turn, action, events, stop_at_turn_end)
    return True, message, events


def _answer_offer(game, turn: Optional[DepthsTurn], a: DepthsAction, events: list,
                  stop: bool) -> tuple[bool, str, list[Event]]:
    """Pay or decline the first owed offer; then, with none owed, the turn goes on where it stood."""
    state = game.state
    offer = offers(state)[0]
    if a.card != offer.source:
        return False, "Answer the first offer", []
    if a.kind == "pay":
        charges = depths._charge_system(game)
        shortfall = charges.shortfall(a.seat, offer.cost)
        if shortfall is not None:
            return False, shortfall, []
        charges.pay_cost(a.seat, offer.cost)
    state.depths_offers = offers(state)[1:]
    if a.kind == "pay":
        for event in faults.effect(state, offer.source, "effect", offer.effect, state, a.seat, offer.source):
            _emit(game, event, events)
        check_sba(game)
    if turn is not None and turn.step == CLOSING and not offers(state) and not game.is_game_over():
        _end_surface(game, turn, events, stop)
    return True, ("Paid" if a.kind == "pay" else "Declined"), events


def _wrong_kind(d: DepthsDecision) -> str:
    return {
        MAIN: "Play, move or end the phase first",
        ATTACK: "Declare the attack first",
        DETECT: "Choose which attackers to detect first",
        INTERCEPT: "Choose your interceptors first",
        DISCARD: "Discard down to your hand limit first",
        PAY: "Pay or decline first",
    }[d.kind]


def _combat_refusal(game, d: DepthsDecision, a: DepthsAction) -> Optional[str]:
    """Why a fire, detect, intercept, discard or whole answer is refused now, or None."""
    state, turn, seat = game.state, _turn(game), d.seat
    if a.kind == "fire":
        if any(spec.vessel_id == a.card for spec in turn.volley):
            return f"{_name(state, a.card)} is already firing"
        return attack_refusal(state, _spec(a.card, a.targets[0] if a.targets else None, a.band))
    if a.kind == "detect":
        attacker = state.objects.get(a.card) if isinstance(a.card, str) else None
        if attacker is None or all(spec.vessel_id != a.card for spec in game.combat_manager.combat.attackers):
            return "Not attacking"
        if is_detected(attacker):
            return "Already detected"
        if a.card in turn.spends:
            return "Already chosen"
        return _detect_refusal(game, seat, attacker)
    if a.kind == "intercept":
        attacker_id = a.targets[0] if a.targets else None
        spec = next((s for s in game.combat_manager.combat.attackers if s.vessel_id == attacker_id), None)
        if spec is None:
            return "Not attacking"
        if any(block.attacker_id == attacker_id for block in turn.blocks):
            return "Already intercepted"
        interceptor = state.objects.get(a.card) if isinstance(a.card, str) else None
        if interceptor is None:
            return NO_SUCH_VESSEL
        return _intercept_refusal(game, interceptor, spec)
    if a.kind == "discard":
        return None if a.card in _hand(state, seat) else "Card not in hand"
    if a.kind == "attack_done" and a.answer and turn.volley:
        return "Fires already staged"
    if a.kind == "detect_done" and a.answer:
        if turn.spends:
            return "Detections already chosen"
        if not all(isinstance(pair, tuple) and len(pair) == 2 and isinstance(pair[1], int) and pair[1] >= 0
                   for pair in a.answer):
            return "Sonar must be a whole number"
    if a.kind == "intercept_done" and a.answer and turn.blocks:
        return "Interceptions already chosen"
    return None


def _spec(vessel_id, target_id, band_name) -> AttackerSpec:
    band = DepthBand.__members__.get(band_name) if isinstance(band_name, str) else None
    return AttackerSpec(vessel_id=vessel_id, target_id=target_id, firing_depth_band=band)


def _take_combat(game, turn: DepthsTurn, a: DepthsAction, events: list, stop: bool) -> str:
    if a.kind == "fire":
        turn.volley.append(_spec(a.card, a.targets[0], a.band))
        return "Staged"
    if a.kind == "attack_done":
        named = [_spec(*triple) for triple in a.answer] if a.answer else list(turn.volley)
        _declare(game, turn, named, events, stop)
        return f"{len(named)} attacking" if named else "No attack"
    if a.kind == "detect":
        turn.spends[a.card] = detection_cost(game.state.objects[a.card], game.state)
        return "Chosen"
    if a.kind == "detect_done":
        spends = dict(a.answer) if a.answer else dict(turn.spends)
        _detect(game, turn, spends, events, stop)
        return "Detection resolved"
    if a.kind == "intercept":
        turn.blocks.append(BlockerSpec(interceptor_id=a.card, attacker_id=a.targets[0]))
        return "Chosen"
    if a.kind == "intercept_done":
        blocks = [BlockerSpec(interceptor_id=i, attacker_id=t) for i, t in a.answer] if a.answer else list(turn.blocks)
        _intercept(game, turn, blocks, events, stop)
        return "Interception declared"
    events.extend(_discard(game, turn.seat, a.card))
    if len(_hand(game.state, turn.seat)) <= depths.HAND_SIZE_LIMIT:
        _finish_surface(game, turn, events, stop)
    return "Discarded"


def perform(game, seat: str, a: DepthsAction) -> tuple[bool, str, list[Event]]:
    """Main move ``a`` through the engine's handler, with no turn around it: the dispatch
    ``DepthsTurnManager.execute_action`` makes. A refusal changes nothing."""
    target = a.targets[0] if a.targets else None
    if a.kind == "deploy":
        return depths.deploy_vessel(game, seat, card_id=a.card, depth_band=a.band)
    if a.kind == "mine":
        return depths.lay_mine(game, seat, card_id=a.card, depth_band=a.band)
    if a.kind == "attach":
        return depths.attach(game, seat, attachment_id=a.card, target_id=target)
    if a.kind == "cast":
        return depths.cast_spell(game, seat, card_id=a.card, targets=list(a.targets), x=a.x)
    if a.kind == "dive":
        return depths.dive_vessel(game, seat, vessel_id=a.card)
    if a.kind == "surface":
        return depths.surface_vessel(game, seat, vessel_id=a.card)
    if a.kind == "activate":
        return depths.activate_ability(game, seat, source_id=a.card, ability_index=a.index, targets=list(a.targets))
    return False, "Unknown Depths action", []


# --------------------------------------------------------------------------- the automatic steps
def _emit(game, event: Event, events: list) -> None:
    game.emit(event)
    events.append(event)


def _emit_phase(game, phase: str, kind: str, seat: str, events: list) -> None:
    _emit(game, Event(type=EventType.PHASE_START if kind == "start" else EventType.PHASE_END,
                      payload={"phase": phase, "player": seat}), events)


def begin_turn(game, seat: str, events: list) -> None:
    """``seat``'s turn from its start through the Dive to its first decision (Maneuver)."""
    state, tm = game.state, game.turn_manager
    tm.turn_state.active_player_id = seat
    state.active_player = seat
    state.priority_player = seat
    turn = DepthsTurn(seat=seat, step=MANEUVER)
    state.depths_turn = turn
    tm.turn_state.turn_number += 1
    state.turn_number = tm.turn_state.turn_number
    tm.turn_state.phase, tm.turn_state.step = Phase.BEGINNING, Step.UNTAP
    _emit(game, Event(type=EventType.TURN_START, payload={"player": seat, "turn_number": tm.turn_state.turn_number}),
          events)
    events.extend(dive(game, seat))
    if game.is_game_over():
        return
    _open_main(game, turn, MANEUVER, events, stop=True)


def open_phase(game, seat: str, phase: str) -> list[Event]:
    """One phase of ``seat``'s turn on its own (the turn manager's phase methods): its start and
    every automatic step to its first decision. The phase's end ends the record."""
    turn = DepthsTurn(seat=seat, step=ENDED, scope="phase")
    game.state.depths_turn = turn
    events: list[Event] = []
    if phase in (MANEUVER, REGROUP):
        _open_main(game, turn, phase, events, stop=True)
    elif phase == ENGAGEMENT:
        _open_engagement(game, turn, events, stop=True)
    else:
        _open_surface(game, turn, events, stop=True)
    return events


def dive(game, seat: str) -> list[Event]:
    """The Dive: untap, Resupply (gain charges, capped), Recon (draw 1)."""
    state, tm = game.state, game.turn_manager
    events: list[Event] = []
    _emit_phase(game, "dive", "start", seat, events)
    for obj in _battlefield(state):
        if obj.controller == seat and depths.is_vessel(obj) and getattr(obj.state, "tapped", False):
            _emit(game, Event(type=EventType.UNTAP, payload={"object_id": obj.id}), events)
    # Vessels deployed last turn can act; the per-turn attack count resets.
    for obj in _battlefield(state):
        if obj.controller == seat and depths.is_vessel(obj) and hasattr(obj.state, "summoning_sickness"):
            obj.state.summoning_sickness = False
        if hasattr(obj.state, "attacks_this_turn") and obj.controller == seat:
            obj.state.attacks_this_turn = 0
    cap = depths.DepthsChargeSystem.cap_for_turn(tm.turn_state.turn_number)
    _emit(game, Event(type=EventType.DEPTHS_RESUPPLY,
                      payload={"player": seat, "tc_gain": 1, "sc_gain": 1, "cap": cap}), events)
    skip_first_draw = (tm.turn_state.turn_number == 1 and tm.turn_order and seat == tm.turn_order[0]
                       and not getattr(state, "first_player_draws", True))
    if not skip_first_draw:
        _emit(game, Event(type=EventType.DRAW, payload={"player": seat, "count": 1}), events)
    check_sba(game)
    _emit_phase(game, "dive", "end", seat, events)
    return events


def _open_main(game, turn: DepthsTurn, phase: str, events: list, stop: bool) -> None:
    tm = game.turn_manager
    tm.turn_state.phase = Phase.PRECOMBAT_MAIN if phase == MANEUVER else Phase.POSTCOMBAT_MAIN
    tm.turn_state.step = Step.MAIN
    _emit_phase(game, phase, "start", turn.seat, events)
    turn.step = phase
    if turn.ending:
        _close_main(game, turn, events, stop)


def _close_main(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    phase = turn.step
    _emit_phase(game, phase, "end", turn.seat, events)
    turn.step = ENDED
    if game.is_game_over() or turn.scope == "phase":
        return
    if phase == MANEUVER:
        _open_engagement(game, turn, events, stop)
    else:
        _open_surface(game, turn, events, stop)


def _other_seat(game, seat: str) -> Optional[str]:
    for pid in [*game.turn_manager.turn_order, *game.state.players]:
        if pid != seat:
            return pid
    return None


def _open_engagement(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    tm = game.turn_manager
    tm.turn_state.phase, tm.turn_state.step = Phase.COMBAT, Step.BEGINNING_OF_COMBAT
    _emit_phase(game, ENGAGEMENT, "start", turn.seat, events)
    turn.defender = _other_seat(game, turn.seat)
    if turn.defender is None:
        _close_engagement(game, turn, events, stop)
        return
    game.state.active_player = turn.seat
    turn.volley, turn.named, turn.spends, turn.blocks = [], [], {}, []
    if turn.ending:
        _declare(game, turn, [], events, stop)
    else:
        turn.step = ATTACK


def _declare(game, turn: DepthsTurn, named: list, events: list, stop: bool) -> None:
    """The volley as named: the engine takes what it can (``declare_attackers``). With nothing
    named there is no attack, and no defender decision."""
    turn.named = list(named)
    game.combat_manager.declare_attackers(game.state, list(named))
    check_sba(game)
    if game.is_game_over():
        _close_engagement(game, turn, events, stop)
        return
    if named:
        turn.step = DETECT
        return
    _detect(game, turn, {}, events, stop)


def _detect(game, turn: DepthsTurn, spends: dict, events: list, stop: bool) -> None:
    game.combat_manager.resolve_detection(game.state, turn.defender, spends)
    check_sba(game)
    if game.is_game_over():
        _close_engagement(game, turn, events, stop)
        return
    if turn.named:
        turn.step = INTERCEPT
        return
    _intercept(game, turn, [], events, stop)


def _intercept(game, turn: DepthsTurn, blocks: list, events: list, stop: bool) -> None:
    combat = game.combat_manager
    combat.declare_interceptors(game.state, blocks)
    check_sba(game)
    if not game.is_game_over():
        events.extend(combat.assign_damage(game.state))
        combat.reset()
        check_sba(game)
    _close_engagement(game, turn, events, stop)


def _close_engagement(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    """Engagement's end, on every path (an attack, none, a game that ended mid-combat): no Vessel is
    attacking or blocking any more, as ``resolve_combat`` leaves them; then Regroup."""
    for obj in _battlefield(game.state):
        obj.state.attacking = obj.state.blocking = False
    # The defence prompts' context lives only while they can open.
    game.state.depths_combat_context = {}
    turn.volley, turn.named, turn.spends, turn.blocks = [], [], {}, []
    turn.step = ENDED
    _emit_phase(game, ENGAGEMENT, "end", turn.seat, events)
    if game.is_game_over() or turn.scope == "phase":
        return
    _open_main(game, turn, REGROUP, events, stop)


def _open_surface(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    tm = game.turn_manager
    tm.turn_state.phase, tm.turn_state.step = Phase.ENDING, Step.END_STEP
    _emit_phase(game, SURFACE, "start", turn.seat, events)
    if len(_hand(game.state, turn.seat)) > depths.HAND_SIZE_LIMIT:
        turn.step = DISCARD
    else:
        _finish_surface(game, turn, events, stop)


def _discard(game, seat: str, card_id: str) -> list[Event]:
    events: list[Event] = []
    _emit(game, Event(
        type=EventType.ZONE_CHANGE,
        payload={
            "object_id": card_id,
            "from_zone": f"hand_{seat}",
            "from_zone_type": ZoneType.HAND,
            "to_zone": f"graveyard_{seat}",
            "to_zone_type": ZoneType.GRAVEYARD,
            "reason": "depths_hand_limit_discard",
        },
        source=card_id,
    ), events)
    return events


def _finish_surface(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    """Sonar Decay, the end-of-turn sweep and the checks; then, once no offer is owed, Surface's end
    (``_end_surface``)."""
    state, tm, seat = game.state, game.turn_manager, turn.seat
    _emit(game, Event(type=EventType.DEPTHS_PING_DECAY,
                      payload={"player": seat, "turn_number": tm.turn_state.turn_number}), events)
    sweep_eot_modifiers(state)
    check_sba(game)
    if offers(state) and not game.is_game_over():
        turn.step = CLOSING
        return
    _end_surface(game, turn, events, stop)


def _end_surface(game, turn: DepthsTurn, events: list, stop: bool) -> None:
    """Surface's end; in a turn the turn's end and the next seat's turn (unless ``stop``)."""
    state, tm, seat = game.state, game.turn_manager, turn.seat
    _emit_phase(game, SURFACE, "end", seat, events)
    turn.step = ENDED
    if turn.scope == "phase":
        return
    _emit(game, Event(type=EventType.TURN_END, payload={"player": seat, "turn_number": tm.turn_state.turn_number}),
          events)
    state.priority_player = None
    tm.current_player_index = (tm.current_player_index + 1) % len(tm.turn_order)
    if not stop and not game.is_game_over():
        begin_turn(game, tm.turn_order[tm.current_player_index], events)


_EOT = {"end_of_turn", "until_end_of_turn", "until_eot", "eot", "next_end_step", "end_of_this_turn", "this_turn"}


def sweep_eot_modifiers(state) -> None:
    """Drop the pt_modifiers, temporary ability grants and interceptors that last to the end of the
    turn (the base TurnManager's cleanup without the MTG parts: hull damage persists)."""
    for obj in _battlefield(state):
        if getattr(obj.state, "pt_modifiers", None):
            obj.state.pt_modifiers = [
                mod for mod in obj.state.pt_modifiers
                if str(mod.get("duration", "")).strip().lower().replace(" ", "_") not in _EOT
            ]
        if obj.characteristics and obj.characteristics.abilities:
            obj.characteristics.abilities = [
                a for a in obj.characteristics.abilities
                if not (isinstance(a, dict) and a.get("_temporary") is True and a.get("_duration") == "end_of_turn")
            ]
    expired = [iid for iid, ic in state.interceptors.items()
               if isinstance(getattr(ic, "duration", None), str)
               and ic.duration.strip().lower().replace(" ", "_") in _EOT]
    for iid in expired:
        ic = state.interceptors.pop(iid, None)
        source = state.objects.get(getattr(ic, "source", None)) if ic is not None else None
        if source is not None and iid in source.interceptor_ids:
            source.interceptor_ids.remove(iid)


def check_sba(game) -> None:
    """Sink each Vessel whose damage reached its hull, then mark each player who lost (Flagship
    sunk, or no Vessel left in play, hand or library)."""
    state = game.state
    for obj in _battlefield(state):
        if obj.zone != ZoneType.BATTLEFIELD or not depths.is_vessel(obj):
            continue
        hull = obj.characteristics.toughness
        if hull is not None and (getattr(obj.state, "damage", 0) or 0) >= hull:
            game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": obj.id, "reason": "sunk"}))
    rules = get_mode_adapter("depths")
    for player in list(state.players.values()):
        if player.has_lost or not rules.check_loss(player, state):
            continue
        player.has_lost = True
        game.emit(Event(type=EventType.PLAYER_LOSES, payload={"player": player.id, "reason": "depths_loss"}))


# --------------------------------------------------------------------------- facts for a digest
def state_facts(game) -> dict:
    """What a Depths game keeps that the core's ``state_digest`` does not read, as plain JSON
    values: each seat's pools and loss in seat order; the turn (active seat, number, phase, its
    progress) and the combat in progress; each battlefield object's band, detection, sickness,
    attachments, Depths records and ability use; the turn's detection raises; the owed offers."""
    state, tm = game.state, game.turn_manager
    turn = _turn(game)
    combat = game.combat_manager.combat if game.combat_manager is not None else None
    return {
        "pools": [[p.tc, p.sc, p.has_lost] for p in state.players.values()],
        "active": state.active_player,
        "turn_number": state.turn_number,
        "order": [list(tm.turn_order), tm.current_player_index],
        "phase": [tm.turn_state.phase.name, tm.turn_state.step.name],
        "turn": None if turn is None else {
            "seat": turn.seat, "step": turn.step, "scope": turn.scope, "defender": turn.defender,
            "volley": [_spec_facts(s) for s in turn.volley], "named": [_spec_facts(s) for s in turn.named],
            "spends": [[k, v] for k, v in turn.spends.items()],
            "blocks": [[b.interceptor_id, b.attacker_id] for b in turn.blocks], "ending": turn.ending,
        },
        "combat": None if combat is None else {
            "attackers": [_spec_facts(s) for s in combat.attackers],
            "interceptors": [[b.interceptor_id, b.attacker_id] for b in combat.interceptors],
        },
        "battlefield": [_object_facts(obj) for obj in _battlefield(state)],
        "raise": _plain(getattr(state, "depths_detection_raise", None) or {}),
        "offers": [[o.seat, o.source, o.cost, o.label] for o in offers(state)],
    }


def _spec_facts(spec) -> list:
    return [spec.vessel_id, spec.target_id, getattr(spec.firing_depth_band, "name", None)]


def _object_facts(obj) -> list:
    s = obj.state
    own = {k: _plain(v) for k, v in sorted(vars(s).items()) if k.startswith("depths_") and k != "depths_combat_context"}
    abilities = [[a.activations_this_turn, a.last_activation_turn, a.total_activations, a.once_per_game_used]
                 for a in (s.activated_abilities or [])]
    return [obj.id, getattr(s.depth_band, "name", None), s.detected, _plain(getattr(s, "detected_until", None)),
            s.summoning_sickness, s.attacking, s.blocking, s.attached_to, list(s.attachments),
            _plain(getattr(s, "pt_modifiers", None) or []), own, abilities]


def _plain(value: Any) -> Any:
    if isinstance(value, Enum):
        return value.name
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple, set, frozenset)):
        return [_plain(v) for v in value]
    return type(value).__name__


# --------------------------------------------------------------------------- today's requests
def normalise(action: Any) -> Optional[dict]:
    """A legacy adapter's answer (``DeployVessel``, ``Dive``, ``Done``...) as today's action dict;
    a dict as it is; None for ``Done``, None or an answer nothing maps."""
    if isinstance(action, dict):
        return action
    kind = type(action).__name__
    if action is None or kind == "Done":
        return None
    if kind == "DeployVessel":
        return {"action_type": ACTION_DEPLOY_VESSEL, "card_id": action.card_id,
                "depth_band": getattr(action, "depth_band", None)}
    if kind == "Dive":
        return {"action_type": ACTION_DIVE, "vessel_id": action.vessel_id}
    if kind == "SurfaceVessel":
        return {"action_type": ACTION_SURFACE_VESSEL, "vessel_id": action.vessel_id}
    if kind == "LayMine":
        return {"action_type": ACTION_LAY_MINE, "card_id": action.card_id,
                "depth_band": getattr(action, "depth_band", None)}
    if kind in ("AttachCrew", "AttachWeapon"):
        return {"action_type": ACTION_ATTACH,
                "card_id": getattr(action, "crew_id", None) or getattr(action, "weapon_id", None),
                "target_id": action.vessel_id}
    if kind == "CastAction":
        return {"action_type": ACTION_CAST_SPELL, "card_id": action.card_id,
                "targets": [action.target] if getattr(action, "target", None) else []}
    if kind == "ActivateAbility":
        return {"action_type": ACTION_ACTIVATE_ABILITY, "vessel_id": action.vessel_id,
                "ability_idx": getattr(action, "ability_idx", 0), "target": getattr(action, "target", None)}
    import dataclasses

    if dataclasses.is_dataclass(action):
        out = dataclasses.asdict(action)
        out.setdefault("action_type", f"DEPTHS_{kind.upper()}")
        return out
    return None


def _target_list(a: dict) -> tuple:
    raw = list(a.get("targets") or []) or ([a["target"]] if a.get("target") is not None else [])
    return tuple(t if isinstance(t, str) else getattr(t, "object_id", t) for t in raw)


def _band_name(value) -> Optional[str]:
    band = depths._coerce_depth_band(value)
    return band.name if band is not None else None


def move_of(game, seat: str, a: dict) -> Optional[DepthsAction]:
    """Today's main-move dict as an action, with the keys ``execute_action``'s dispatch read; None
    for any other action type."""
    kind = _MOVE_OF_ACTION.get(a.get("action_type"))
    if kind is None:
        return None
    card = a.get("card_id")
    if kind == "deploy":
        band = _band_name(a.get("depth_band"))
        obj = depths._hand_obj(game.state, seat, card) if band is None and isinstance(card, str) else None
        if band is None and obj is not None and depths.is_vessel(obj):
            band = depths.default_band(obj).name
        return DepthsAction(kind, seat, card, band=band)
    if kind == "mine":
        return DepthsAction(kind, seat, card, band=_band_name(a.get("depth_band")) or DepthBand.PERISCOPE.name)
    if kind == "attach":
        host = a.get("target_id")
        return DepthsAction(kind, seat, a.get("attachment_id") or a.get("source_id") or card,
                            (host,) if host else ())
    if kind == "cast":
        return DepthsAction(kind, seat, card, _target_list(a), x=int(a.get("x") or a.get("x_value") or 0))
    if kind in ("dive", "surface"):
        return DepthsAction(kind, seat, a.get("vessel_id") or a.get("source_id"))
    index = a.get("ability_index", a.get("ability_idx", 0))
    return DepthsAction(kind, seat, a.get("source_id") or a.get("vessel_id"), _target_list(a),
                        index=int(index or 0))


def legacy_move(game, seat: str, a: dict) -> Optional[DepthsAction]:
    """A legacy bot's main move (``move_of``) with the targets the rules would refuse dropped: a
    target sent to a card with no ``depths_target`` or to an ability that takes none. The legacy
    medium bot aims every Action at an opposing Vessel; the engine takes what the rules let it."""
    move = move_of(game, seat, a)
    if move is None or not move.targets:
        return move
    state = game.state
    if move.kind == "cast":
        obj = depths._hand_obj(state, seat, move.card)
        if obj is not None and not getattr(obj.card_def, "depths_target", None):
            return replace(move, targets=())
    if move.kind == "activate":
        src = state.objects.get(move.card) if isinstance(move.card, str) else None
        abilities = src.state.activated_abilities if src is not None else []
        if 0 <= move.index < len(abilities) and abilities[move.index].targets_required == 0:
            return replace(move, targets=())
    return move


def from_request(game, seat: str, a: Optional[dict]) -> list[DepthsAction]:
    """Today's action dict (a person's request or a legacy move) as the actions that take it, in
    order; [] for one the rules refuse whole (``read_volley``, ``read_detection``,
    ``read_interception`` say why) or that no action takes."""
    if not a:
        return []
    kind = a.get("action_type")
    if kind == ACTION_END_TURN:
        return [DepthsAction("end_turn", seat)]
    if kind in _END_PHASE_ACTIONS:
        return [DepthsAction("end_phase", seat)]
    if kind == ACTION_DECLARE_ATTACKERS:
        ok, _message, specs = read_volley(game.state, seat, a.get("attackers") or [])
        if not ok:
            return []
        fires = [DepthsAction("fire", seat, s.vessel_id, (s.target_id,), s.firing_depth_band.name) for s in specs]
        return [DepthsAction("end_phase", seat), *fires, DepthsAction("attack_done", seat)]
    if kind == ACTION_DETECT:
        ok, _message, spends = read_detection(game, seat, a)
        if not ok:
            return []
        return [*(DepthsAction("detect", seat, aid) for aid in spends
                  if not is_detected(game.state.objects[aid])), DepthsAction("detect_done", seat)]
    if kind == ACTION_DECLARE_INTERCEPTORS:
        ok, _message, blocks = read_interception(game, seat, a)
        if not ok:
            return []
        return [*(DepthsAction("intercept", seat, b.interceptor_id, (b.attacker_id,)) for b in blocks),
                DepthsAction("intercept_done", seat)]
    move = move_of(game, seat, a)
    return [move] if move is not None else []


def read_volley(state, seat: str, entries: list) -> tuple[bool, str, list[AttackerSpec]]:
    """A person's attack declaration as specs, or why it is refused.

    Each entry is ``{attacker_id, target_id, firing_band}``. A ``target_id`` that is a player id
    means that player's Flagship. ``firing_band`` is a band name; with none, the Vessel fires from
    the target's band when that is at or above its own, else from its own. One bad entry refuses the
    whole declaration: ``(False, "<Vessel>: <reason>", [])``. The attacking seat is
    ``state.active_player`` (``attack_refusal``).
    """
    specs: list[AttackerSpec] = []
    named: set[str] = set()
    for entry in entries:
        entry = entry if isinstance(entry, dict) else {}
        vessel_id = entry.get("attacker_id")
        vessel = state.objects.get(vessel_id) if vessel_id else None
        name = _name(state, vessel_id)
        if vessel is None:
            return False, f"{name}: {NO_SUCH_VESSEL}", []
        if vessel_id in named:
            return False, f"{name}: named twice", []
        named.add(vessel_id)

        target_id = entry.get("target_id")
        if target_id in state.players:
            flagship = depths.get_flagship(target_id, state)
            target_id = flagship.id if flagship is not None else target_id
        target = state.objects.get(target_id) if target_id else None

        raw_band = entry.get("firing_band")
        own_band = vessel.state.depth_band
        target_band = target.state.depth_band if target is not None else None
        if raw_band:
            band = DepthBand.__members__.get(str(raw_band).upper())
            if band is None:
                return False, f"{name}: {raw_band} is not a band", []
        elif own_band is not None and target_band is not None and target_band.value <= own_band.value:
            band = target_band
        else:
            band = own_band

        spec = AttackerSpec(vessel_id=vessel_id, target_id=target_id, firing_depth_band=band)
        reason = attack_refusal(state, spec)
        if reason:
            return False, f"{name}: {reason}", []
        specs.append(spec)
    return True, (f"{len(specs)} attacking" if specs else "No attack"), specs


def _attacking(game) -> dict:
    return {spec.vessel_id: spec for spec in game.combat_manager.combat.attackers
            if game.state.objects.get(spec.vessel_id) is not None}


def read_detection(game, defender: str, a: dict) -> tuple[bool, str, Optional[dict]]:
    """``detect_targets`` priced at ``detection_cost``, or why they are refused: an attacker not
    attacking, one that cannot be detected (``detection_refusal``), or more Sonar than the defender
    holds."""
    state = game.state
    attacking = _attacking(game)
    spends: dict[str, int] = {}
    for attacker_id in a.get("detect_targets") or []:
        if attacker_id not in attacking:
            return False, f"{_name(state, attacker_id)}: not attacking", None
        attacker = state.objects[attacker_id]
        if detection_refusal(attacker, state) == CANT_BE_DETECTED:
            return False, f"{attacker.name} can't be detected", None
        spends[attacker_id] = detection_cost(attacker, state)
    needed, sonar = sum(spends.values()), state.players[defender].sc
    if needed > sonar:
        return False, f"Needs {needed}S, you have {sonar}S", None
    return True, (f"{len(spends)} detected" if spends else "No detection"), spends


def read_interception(game, defender: str, a: dict) -> tuple[bool, str, Optional[list[BlockerSpec]]]:
    """``interceptors`` as blocks, or why they are refused."""
    state = game.state
    attacking = _attacking(game)
    blocks: list[BlockerSpec] = []
    for pair in a.get("interceptors") or []:
        pair = pair if isinstance(pair, dict) else {}
        attacker_id, interceptor_id = pair.get("attacker_id"), pair.get("interceptor_id")
        interceptor = state.objects.get(interceptor_id) if interceptor_id else None
        spec = attacking.get(attacker_id)
        if spec is None:
            return False, f"{_name(state, attacker_id)}: not attacking", None
        if interceptor is None:
            return False, f"{_name(state, interceptor_id)}: {NO_SUCH_VESSEL}", None
        if any(block.interceptor_id == interceptor_id for block in blocks):
            return False, f"{interceptor.name}: named twice", None
        if any(block.attacker_id == attacker_id for block in blocks):
            return False, f"{_name(state, attacker_id)}: intercepted twice", None
        if not is_detected(state.objects.get(attacker_id)):
            return False, f"{_name(state, attacker_id)}: not detected", None
        refusal = intercept_refusal(interceptor, spec, state)
        if refusal:
            return False, f"{interceptor.name}: {refusal}", None
        blocks.append(BlockerSpec(interceptor_id=interceptor_id, attacker_id=attacker_id))
    return True, (f"{len(blocks)} intercepting" if blocks else "No interception"), blocks


# --------------------------------------------------------------------------- the legacy bots
_LEGACY_MAIN = {MANEUVER: "choose_maneuver_action", REGROUP: "choose_regroup_action"}


def legacy_call(game, adapter, d: DepthsDecision) -> Any:
    """The call ``run_turn`` makes of a legacy adapter at ``d`` (its result may be awaitable);
    None when the adapter lacks the method, and at an offer (no adapter has one). The defender is
    asked about the volley as named."""
    state, turn = game.state, _turn(game)
    if d.kind == PAY:
        return None
    if d.kind == MAIN:
        args = (_LEGACY_MAIN[d.phase], state, d.seat)
    elif d.kind == ATTACK:
        args = ("choose_attackers", state, d.seat)
    elif d.kind == DETECT:
        args = ("choose_detections", state, d.seat, list(turn.named))
    elif d.kind == INTERCEPT:
        args = ("choose_interceptors", state, d.seat, list(turn.named))
    else:
        args = ("choose_discards", state, d.seat, len(_hand(state, d.seat)) - depths.HAND_SIZE_LIMIT)
    method = getattr(adapter, args[0], None) if adapter is not None else None
    return method(*args[1:]) if method is not None else None


def legacy_actions(game, d: DepthsDecision, answer: Any) -> list[DepthsAction]:
    """A legacy adapter's ``answer`` at ``d`` as actions.

    | Decision  | Answer                                   | Actions                                       |
    |-----------|------------------------------------------|-----------------------------------------------|
    | main      | a move; Done, None or an end of phase    | the move (``legacy_move``); ``end_phase``;     |
    |           |                                          | ``end_turn`` for End                           |
    | attack    | attacker specs                           | ``attack_done`` carrying them                  |
    | detect    | ``{attacker: sonar}``                    | ``detect_done`` carrying it                    |
    | intercept | blocker specs                            | ``intercept_done`` carrying them               |
    | discard   | card ids (or nothing)                    | one ``discard`` each, topped up with the newest |
    | pay       | (none asked)                             | ``pay`` when the seat can pay, else ``decline`` |

    A move no action takes gives []: the caller treats it as a refused move.
    """
    seat = d.seat
    if d.kind == PAY:
        pay, decline = _pay_actions(game, seat)
        return [pay if pay.disabled_reason is None else decline]
    if d.kind == MAIN:
        a = normalise(answer)
        if a is None:
            return [DepthsAction("end_phase", seat)]
        if a.get("action_type") == ACTION_END_TURN:
            return [DepthsAction("end_turn", seat)]
        if a.get("action_type") in (ACTION_END_MANEUVER if d.phase == MANEUVER else ACTION_END_REGROUP, "END_PHASE"):
            return [DepthsAction("end_phase", seat)]
        move = legacy_move(game, seat, a)
        return [move] if move is not None else []
    if d.kind == ATTACK:
        return [DepthsAction("attack_done", seat, answer=tuple(
            (s.vessel_id, s.target_id, getattr(s.firing_depth_band, "name", None)) for s in (answer or [])))]
    if d.kind == DETECT:
        return [DepthsAction("detect_done", seat, answer=tuple((k, int(v or 0)) for k, v in (answer or {}).items()))]
    if d.kind == INTERCEPT:
        return [DepthsAction("intercept_done", seat, answer=tuple(
            (b.interceptor_id, b.attacker_id) for b in (answer or [])))]
    return [DepthsAction(DISCARD, seat, oid) for oid in discards(game.state, seat, answer or [])]


def discards(state, seat: str, chosen: list) -> list[str]:
    """The cards over the hand limit to discard: ``chosen`` (those in hand, once each), topped up
    with the newest cards."""
    hand = _hand(state, seat)
    excess = len(hand) - depths.HAND_SIZE_LIMIT
    picked = list(dict.fromkeys(oid for oid in chosen if oid in hand))
    for oid in reversed(hand):
        if len(picked) >= excess:
            break
        if oid not in picked:
            picked.append(oid)
    return picked[:max(0, excess)]


def legacy_answer(game, adapter, d: DepthsDecision) -> list[DepthsAction]:
    """A legacy adapter's answer at ``d``, by the call ``run_turn`` makes, as actions
    (``legacy_actions``). The adapter's methods must not be coroutines here."""
    answer = legacy_call(game, adapter, d)
    if hasattr(answer, "__await__"):
        raise TypeError(f"{type(adapter).__name__} answered a coroutine; run_turn awaits it, legacy_answer cannot")
    return legacy_actions(game, d, answer)

