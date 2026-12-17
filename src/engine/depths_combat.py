"""
Depths Combat Manager

Combat phase manager for the submarine-fleet card game ``depths``.
See ``docs/games/depths.md`` section 5 for the design.

Pipeline:
    declare_attackers -> resolve_detection -> declare_interceptors -> assign_damage

Key submarine-warfare twist:
    * ``detected`` flag on each Vessel gates targeting by interceptors. Undetected
      attackers still deal damage but cannot be intercepted.
    * Damage between firer and target is reduced by the depth-band difference
      (min 1). The ``homing`` keyword skips the modifier. The reduction is
      implemented as a TRANSFORM-priority interceptor on ``DAMAGE`` events so
      card scripts can hook the same point.

``DepthBand``, ``depth_difference`` and ``is_vessel`` come from
``src.engine.depths``.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Optional

from .depths import DepthBand, depth_difference, detect_event, detection_cost_raise, is_vessel
from .depths import detection_cost as band_detection_cost
from .types import (
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    ZoneType,
    new_id,
)
from .queries import get_power, has_ability, interceptor_is_live


# ---------------------------------------------------------------------------
# Public dataclasses
# ---------------------------------------------------------------------------

@dataclass
class AttackerSpec:
    """A single attacker declaration.

    ``firing_depth_band`` is the band the vessel is firing from (usually its
    own current depth, but a card could shift firing depth temporarily). Used
    for the depth-modifier math. ``target_id`` is either an opposing Vessel
    object id or the opponent's Flagship id.
    """

    vessel_id: str
    target_id: str
    firing_depth_band: "DepthBand"


@dataclass
class BlockerSpec:
    """A 1:1 interceptor declaration."""

    interceptor_id: str
    attacker_id: str


@dataclass
class _DepthsCombatState:
    """Internal book-keeping for one combat phase."""

    attackers: list[AttackerSpec] = field(default_factory=list)
    interceptors: list[BlockerSpec] = field(default_factory=list)
    intercepted_by: dict[str, str] = field(default_factory=dict)  # attacker_id -> interceptor_id
    detection_attempts: dict[str, bool] = field(default_factory=dict)  # attacker_id -> detected_now


# ---------------------------------------------------------------------------
# Module-level constants
# ---------------------------------------------------------------------------

# Maximum interceptor reach (in bands of separation between attacker's TARGET
# depth and the interceptor's depth). The ``reach`` keyword bumps this to 2.
DEFAULT_INTERCEPT_RANGE = 1
REACH_INTERCEPT_RANGE = 2


# Minimum damage after depth modifier reduction.
MIN_DAMAGE_AFTER_MODIFIER = 1


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def is_detected(vessel: GameObject) -> bool:
    """Return True if ``vessel`` is currently detected.

    Default-safe: missing ``detected`` flag is treated as False (undetected).
    """

    if vessel is None:
        return False
    return bool(getattr(vessel.state, "detected", False))


def _vessel_depth(vessel: GameObject) -> Optional["DepthBand"]:
    """Return the vessel's current depth band, or None if not set."""

    if vessel is None:
        return None
    return getattr(vessel.state, "depth_band", None)


def _spend_charges(state: GameState, player_id: str, kind: str, amount: int) -> bool:
    """Spend ``amount`` from the player's ``kind`` pool ('tc' or 'sc').

    Returns False, spending nothing, when the player cannot pay.
    """

    if amount <= 0:
        return True
    player = state.players.get(player_id)
    if player is None or getattr(player, kind) < amount:
        return False
    setattr(player, kind, getattr(player, kind) - amount)
    return True


def detection_cost(vessel: GameObject, state: GameState) -> int:
    """Sonar Charges needed to detect ``vessel`` right now.

    The band's price (``depths.detection_cost``), +1 for silent running,
    + what Sonar Jammer raised it by this turn (``depths.detection_cost_raise``).
    Already-detected vessels return 0 (no point detecting twice).
    """

    if vessel is None:
        return 0
    if is_detected(vessel):
        return 0
    cost = band_detection_cost(_vessel_depth(vessel))
    if has_ability(vessel, "silent_running", state):
        cost += 1
    return cost + detection_cost_raise(state, vessel.controller)


CANT_BE_DETECTED = "Can't be detected"


def detection_refusal(vessel: GameObject, state: GameState) -> Optional[str]:
    """Why ``vessel`` cannot be detected now, or None.

    It cannot when a live PREVENT interceptor's filter takes the
    ``DEPTHS_DETECT`` combat would emit for it (``depths.detect_event``, the
    defender being the other seat). Only filters are read: no handler runs and
    nothing is emitted, since a PREVENT handler may change state. This rests on
    one rule that holds for every card today: a PREVENT interceptor that takes a
    ``DEPTHS_DETECT`` prevents it. Iron Discipline is the one such card (your
    Vessels at DEEP cannot be detected).
    """
    if vessel is None:
        return None
    defender = next((pid for pid in state.players if pid != vessel.controller), None)
    probe = _detection_probe(vessel.id, defender, detection_cost(vessel, state))
    for interceptor in state.interceptors.values():
        if (interceptor.priority == InterceptorPriority.PREVENT
                and interceptor_is_live(interceptor, state)
                and interceptor.filter(probe, state)):
            return CANT_BE_DETECTED
    return None


_DETECTION_PROBE_ID = "depths-detection-probe"


def _detection_probe(vessel_id: str, defender: Optional[str], cost: int) -> Event:
    """The event ``resolve_detection`` emits to detect ``vessel_id``
    (``detect_event(vessel_id, vessel_id, defender, defender=defender,
    cost_paid=cost)``), built with a fixed id: an ``Event`` built with no id
    draws one from ``uuid4``, and one more draw in a seeded game moves every
    later id. ``tests/test_depths_actions.py`` holds the two equal."""
    return Event(
        type=EventType.DEPTHS_DETECT,
        payload={"object_id": vessel_id, "attacker_id": vessel_id, "until": "end_of_turn",
                 "defender": defender, "cost_paid": cost},
        source=vessel_id,
        controller=defender,
        id=_DETECTION_PROBE_ID,
    )


def mark_detected(
    vessel: GameObject,
    state: GameState,
    *,
    duration: str = "until_end_of_turn",
) -> None:
    """Flag a vessel as detected.

    The duration string is appended to ``vessel.state.detected_durations``.
    ``"until_end_of_turn"`` is the default.
    """

    if vessel is None:
        return
    vessel.state.detected = True
    # Stash duration on the object's state so the cleanup pass can read it.
    # Stored as a dict so multiple detections (e.g. permanent + EOT) can
    # coexist.
    durations = getattr(vessel.state, "detected_durations", None)
    if durations is None:
        durations = []
        vessel.state.detected_durations = durations
    if duration not in durations:
        durations.append(duration)


def legal_targets_for(vessel: GameObject, state: GameState) -> list[str]:
    """Return target ids ``vessel`` can legally fire at right now.

    Includes:
        * opposing Vessels at any depth (depth-modifier handles reach falloff)
        * the opponent's Flagship id

    Excludes:
        * own permanents
        * non-Vessels (Mines etc. — Mines auto-trigger, not targeted)
        * Vessels in non-battlefield zones

    The AI calls this to enumerate candidate attacks.
    """

    if vessel is None:
        return []
    own_pid = vessel.controller
    targets: list[str] = []
    battlefield = state.zones.get("battlefield")
    if not battlefield:
        return targets
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if not obj:
            continue
        if obj.controller == own_pid:
            continue
        if not is_vessel(obj):
            continue
        targets.append(oid)
    return targets


# Why an attack or an interception is refused, in a player's words (at most five).
NO_SUCH_VESSEL = "No such Vessel"
NOT_IN_PLAY = "Not in play"
NOT_A_VESSEL = "Not a Vessel"
NOT_YOUR_VESSEL = "Not your Vessel"
FLAGSHIP_DOES_NOT_ATTACK = "The Flagship does not attack"
FLAGSHIP_DOES_NOT_INTERCEPT = "The Flagship does not intercept"
TAPPED = "Tapped"
DEPLOYED_THIS_TURN = "Deployed this turn"
DEFENDER_CANT_ATTACK = "Defender: can't attack"
NO_BAND = "Has no band"
NO_SUCH_BAND = "No such band"
FIRES_FROM_DEEPER = "Can't fire from deeper"
NO_SUCH_TARGET = "No such target"
OWN_VESSEL = "Your own Vessel"
TARGET_NOT_A_VESSEL = "Target is not a Vessel"
TARGET_HAS_NO_BAND = "Target has no band"
INTERCEPTS_ONCE = "Intercepts once"
NOT_DETECTED = "Not detected"
OUT_OF_RANGE = "Out of range"


def attack_refusal(state: GameState, spec: AttackerSpec) -> Optional[str]:
    """Why ``spec`` is not a legal attack now, or None.

    The attacker is a Vessel in play that the attacking seat
    (``state.active_player``; with none set, no Vessel attacks) controls, not
    the Flagship, untapped, not deployed this turn (haste exempt), without
    Defender, firing from its own band or a shallower one, at an opposing
    Vessel in play at a band.
    """
    attacker = state.objects.get(spec.vessel_id)
    if attacker is None:
        return NO_SUCH_VESSEL
    if attacker.zone != ZoneType.BATTLEFIELD:
        return NOT_IN_PLAY
    if not is_vessel(attacker):
        return NOT_A_VESSEL
    if attacker.controller != state.active_player:
        return NOT_YOUR_VESSEL
    if "Flagship" in attacker.characteristics.subtypes:
        return FLAGSHIP_DOES_NOT_ATTACK
    if attacker.state.tapped:
        return TAPPED
    if attacker.state.summoning_sickness and not has_ability(attacker, "haste", state):
        return DEPLOYED_THIS_TURN
    if has_ability(attacker, "defender", state):
        return DEFENDER_CANT_ATTACK

    # A Vessel can fire from shallower than where it sits, never from deeper.
    own_band = _vessel_depth(attacker)
    if own_band is None:
        return NO_BAND
    firing = getattr(spec.firing_depth_band, "value", None)
    if not isinstance(firing, int):
        return NO_SUCH_BAND
    if firing > int(own_band.value):
        return FIRES_FROM_DEEPER

    target = state.objects.get(spec.target_id)
    if target is None:
        return NO_SUCH_TARGET
    if target.controller == attacker.controller:
        return OWN_VESSEL
    if not is_vessel(target):
        return TARGET_NOT_A_VESSEL
    if _vessel_depth(target) is None:
        return TARGET_HAS_NO_BAND
    return None


def intercept_refusal(
    interceptor: GameObject,
    attacker_spec: AttackerSpec,
    state: GameState,
) -> Optional[str]:
    """Why ``interceptor`` cannot intercept ``attacker_spec``'s attacker now, or None.

    The interceptor is a Vessel in play on the other side from the attacker,
    not the Flagship, not one that "can intercept once" (``depths_intercept_once``
    on its card, Decoy Buoy's Decoy) and has, untapped, not deployed this turn
    (haste exempt). The attacker is detected. The interceptor sits within range
    of the attacker's TARGET band (interceptors guard the target's location,
    not the firing band): 1 band, 2 with ``reach``.
    """
    if interceptor is None:
        return NO_SUCH_VESSEL
    if interceptor.zone != ZoneType.BATTLEFIELD:
        return NOT_IN_PLAY
    if not is_vessel(interceptor):
        return NOT_A_VESSEL
    attacker = state.objects.get(attacker_spec.vessel_id)
    if attacker is not None and interceptor.controller == attacker.controller:
        return NOT_YOUR_VESSEL
    if "Flagship" in interceptor.characteristics.subtypes:
        return FLAGSHIP_DOES_NOT_INTERCEPT
    if getattr(interceptor.state, "depths_intercepted", False):
        return INTERCEPTS_ONCE
    if interceptor.state.tapped:
        return TAPPED
    if interceptor.state.summoning_sickness and not has_ability(interceptor, "haste", state):
        return DEPLOYED_THIS_TURN
    if attacker is None or not is_detected(attacker):
        return NOT_DETECTED

    target = state.objects.get(attacker_spec.target_id)
    target_band = _vessel_depth(target) if target else None
    interceptor_band = _vessel_depth(interceptor)
    if target_band is None or interceptor_band is None:
        return OUT_OF_RANGE
    max_range = REACH_INTERCEPT_RANGE if has_ability(interceptor, "reach", state) else DEFAULT_INTERCEPT_RANGE
    if depth_difference(target_band, interceptor_band) > max_range:
        return OUT_OF_RANGE
    return None


def can_intercept(
    interceptor: GameObject,
    attacker_spec: AttackerSpec,
    state: GameState,
) -> bool:
    """Whether ``interceptor`` may intercept ``attacker_spec`` now (``intercept_refusal``)."""
    return intercept_refusal(interceptor, attacker_spec, state) is None


# ---------------------------------------------------------------------------
# Damage modifier interceptor (TRANSFORM priority)
# ---------------------------------------------------------------------------

DEPTHS_DAMAGE_MODIFIER_TAG = "_depths_depth_modifier_applied"


def _damage_modifier_filter(event: Event, state: GameState) -> bool:
    if event.type != EventType.DAMAGE:
        return False
    if event.payload.get(DEPTHS_DAMAGE_MODIFIER_TAG):
        return False
    # Only modify combat damage; non-combat (mine triggers, ability damage)
    # carries their own depth flag if the card wants the modifier applied.
    if not event.payload.get("is_combat") and not event.payload.get(
        "depths_combat", False
    ):
        return False
    src_id = event.source or event.payload.get("source")
    target_id = event.payload.get("target")
    if not src_id or not target_id:
        return False
    src = state.objects.get(src_id)
    tgt = state.objects.get(target_id)
    if src is None or tgt is None:
        return False
    if not is_vessel(src) or not is_vessel(tgt):
        return False
    return True


def _damage_modifier_handler(event: Event, state: GameState) -> InterceptorResult:
    """Reduce DAMAGE.amount by depth-band difference between source and target.

    Skipped when the source has the ``homing`` keyword OR when the payload
    explicitly opts out via ``payload['source_keyword_homing'] == True``.
    """

    src_id = event.source or event.payload.get("source")
    target_id = event.payload.get("target")
    src = state.objects.get(src_id) if src_id else None
    tgt = state.objects.get(target_id) if target_id else None
    if src is None or tgt is None:
        return InterceptorResult(action=InterceptorAction.PASS)

    # Homing skip — either explicit payload flag or actual keyword.
    # NOTE: We check the source object's printed keywords directly rather than
    # calling has_ability() here. has_ability() consults QUERY interceptors from
    # state.interceptors without zone-gating, so a keyword-grant card sitting in
    # the LIBRARY (e.g. Fleet Admiral Yamamoto's homing grant to all Drones) can
    # cause unrelated combat attackers to be treated as homing. The depth modifier
    # should only honour keywords that are currently active on the battlefield —
    # i.e., either printed on the attacker or granted by a *battlefield* permanent.
    # Battlefield-based grants DO update characteristics.keywords via static
    # interceptors that run through the gated pipeline, so reading printed keywords
    # is the correct zone-safe check. (iter-9 bug fix)
    src_has_homing = (
        event.payload.get("source_keyword_homing")
        or "homing" in (src.characteristics.keywords or set())
    )
    if src_has_homing:
        # Mark as processed so we don't re-enter on the modified copy.
        new_payload = dict(event.payload)
        new_payload[DEPTHS_DAMAGE_MODIFIER_TAG] = True
        new_event = Event(
            type=event.type,
            payload=new_payload,
            source=event.source,
            controller=event.controller,
            status=event.status,
            timestamp=event.timestamp,
        )
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event,
        )

    # Use firing_depth_band from payload if provided (declared during combat),
    # else fall back to the source vessel's current depth.
    firing_band = event.payload.get("firing_depth_band") or _vessel_depth(src)
    target_band = _vessel_depth(tgt)
    if firing_band is None or target_band is None:
        return InterceptorResult(action=InterceptorAction.PASS)

    diff = depth_difference(firing_band, target_band)
    if diff <= 0:
        # Mark and pass through unchanged.
        new_payload = dict(event.payload)
        new_payload[DEPTHS_DAMAGE_MODIFIER_TAG] = True
        new_event = Event(
            type=event.type,
            payload=new_payload,
            source=event.source,
            controller=event.controller,
            status=event.status,
            timestamp=event.timestamp,
        )
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event,
        )

    original_amount = int(event.payload.get("amount", 0) or 0)
    if original_amount <= 0:
        return InterceptorResult(action=InterceptorAction.PASS)

    reduced = max(MIN_DAMAGE_AFTER_MODIFIER, original_amount - diff)
    if reduced == original_amount:
        new_payload = dict(event.payload)
        new_payload[DEPTHS_DAMAGE_MODIFIER_TAG] = True
        new_event = Event(
            type=event.type,
            payload=new_payload,
            source=event.source,
            controller=event.controller,
            status=event.status,
            timestamp=event.timestamp,
        )
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event,
        )

    new_payload = dict(event.payload)
    new_payload["amount"] = reduced
    new_payload["original_amount"] = original_amount
    new_payload["depth_modifier_diff"] = diff
    new_payload[DEPTHS_DAMAGE_MODIFIER_TAG] = True
    new_event = Event(
        type=event.type,
        payload=new_payload,
        source=event.source,
        controller=event.controller,
        status=event.status,
        timestamp=event.timestamp,
    )
    return InterceptorResult(
        action=InterceptorAction.TRANSFORM,
        transformed_event=new_event,
    )


def install_depth_damage_modifier(state: GameState) -> Interceptor:
    """Register the system-level depth damage modifier on ``state``.

    Idempotent: returns the existing interceptor if one is already installed.
    ``declare_attackers`` and ``resolve_combat`` call it.
    """

    for existing in state.interceptors.values():
        if existing.source == "_depths_system_damage_modifier":
            return existing

    interceptor = Interceptor(
        id=new_id(),
        source="_depths_system_damage_modifier",
        controller="_system",
        priority=InterceptorPriority.TRANSFORM,
        filter=_damage_modifier_filter,
        handler=_damage_modifier_handler,
        timestamp=state.next_timestamp(),
        duration="forever",
    )
    state.interceptors[interceptor.id] = interceptor
    return interceptor


# ---------------------------------------------------------------------------
# DepthsCombatManager
# ---------------------------------------------------------------------------

class DepthsCombatManager:
    """Combat manager for the Depths game.

    A game holds one, ``game.combat_manager`` (the mode adapter builds it);
    the turn calls its steps in order each ENGAGEMENT phase, and
    ``resolve_combat`` runs them all in one call. The manager is stateful
    WITHIN a single combat; ``reset`` clears it.

    All operations route through ``state._game.emit`` (the standard pipeline)
    when a Game reference is available so card interceptors can hook combat.
    """

    def __init__(self) -> None:
        self.combat: _DepthsCombatState = _DepthsCombatState()

    # ------------------------------------------------------------------ utils
    def _emit(self, state: GameState, event: Event) -> None:
        """Emit through the pipeline if available, else append to event_log."""

        game = getattr(state, "_game", None)
        if game is not None and hasattr(game, "emit"):
            game.emit(event)
        else:
            # Fallback for unit tests that don't construct a Game.
            state.event_log.append(event)

    def _ensure_modifier_installed(self, state: GameState) -> None:
        install_depth_damage_modifier(state)

    def reset(self) -> None:
        """Clear combat state. Idempotent."""

        self.combat = _DepthsCombatState()

    # ------------------------------------------------------------ declaration
    def declare_attackers(
        self,
        state: GameState,
        attacker_specs: list[AttackerSpec],
    ) -> tuple[bool, str, list[AttackerSpec]]:
        """Register attacks. Returns (ok, message, accepted_specs).

        Two passes, so every attack trigger sees the whole attack:
          1. validate each spec in order; tap the accepted attacker and mark it
             attacking (a second spec for the same attacker fails as tapped);
          2. emit one ``ATTACK_DECLARED`` per accepted attacker, in order.
        The caller (turn manager) is responsible for choosing which player is
        attacking; we trust ``state.active_player``.
        """

        self._ensure_modifier_installed(state)
        accepted: list[AttackerSpec] = []
        for spec in attacker_specs or []:
            ok, _reason = self._validate_attacker(state, spec)
            if not ok:
                continue
            attacker = state.objects[spec.vessel_id]
            attacker.state.tapped = True
            attacker.state.attacking = True
            accepted.append(spec)

        for spec in accepted:
            attacker = state.objects[spec.vessel_id]
            ev = Event(
                type=EventType.ATTACK_DECLARED,
                payload={
                    "attacker_id": spec.vessel_id,
                    "target_id": spec.target_id,
                    "firing_depth_band": spec.firing_depth_band,
                    "attacking_player": attacker.controller,
                    "is_depths": True,
                },
                source=spec.vessel_id,
                controller=attacker.controller,
            )
            self._emit(state, ev)

        self.combat.attackers = accepted
        if not accepted:
            return False, "No legal attackers", []
        return True, "Attackers declared", accepted

    def _validate_attacker(
        self,
        state: GameState,
        spec: AttackerSpec,
    ) -> tuple[bool, str]:
        """``(True, "ok")`` for a legal attack, else ``(False, <attack_refusal>)``."""
        reason = attack_refusal(state, spec)
        return (True, "ok") if reason is None else (False, reason)

    # ---------------------------------------------------------- detection
    def resolve_detection(
        self,
        state: GameState,
        defender_id: str,
        sonar_spends: dict[str, int],
    ) -> dict[str, bool]:
        """Spend Sonar Charges to detect attackers.

        ``sonar_spends`` maps attacker_id -> Sonar Charges committed. If the
        commitment >= ``detection_cost(attacker)`` and the defender holds it,
        the detection is a DEPTHS_DETECT event, which the system handler
        applies; the price is paid only if it was not prevented (Iron
        Discipline). A smaller commitment is wasted (the design doc doesn't
        refund partial pings — that mirrors real ASW where a failed sweep
        still uses battery).

        Returns a map of attacker_id -> bool (whether it was detected this step).
        """

        results: dict[str, bool] = {}
        for spec in self.combat.attackers:
            attacker = state.objects.get(spec.vessel_id)
            if attacker is None:
                results[spec.vessel_id] = False
                continue
            if is_detected(attacker):
                results[spec.vessel_id] = True
                continue
            committed = int(sonar_spends.get(spec.vessel_id, 0) or 0)
            if committed <= 0:
                results[spec.vessel_id] = False
                continue
            cost = detection_cost(attacker, state)
            if committed < cost:
                # Failed ping — spend the sonar anyway, emit a fail marker.
                if not _spend_charges(state, defender_id, "sc", committed):
                    results[spec.vessel_id] = False
                    continue
                fail = Event(
                    type=EventType.DEPTHS_DETECTION_FAIL,
                    payload={
                        "defender": defender_id,
                        "attacker_id": spec.vessel_id,
                        "spent": committed,
                        "needed": cost,
                    },
                    source=spec.vessel_id,
                    controller=defender_id,
                )
                self._emit(state, fail)
                results[spec.vessel_id] = False
                continue
            # A detection: the event first, then the price, unless it was prevented.
            defender = state.players.get(defender_id)
            if defender is None or defender.sc < cost:
                results[spec.vessel_id] = False
                continue
            self._emit(state, detect_event(
                spec.vessel_id, spec.vessel_id, defender_id, defender=defender_id, cost_paid=cost,
            ))
            if not is_detected(attacker):
                results[spec.vessel_id] = False
                continue
            _spend_charges(state, defender_id, "sc", cost)
            results[spec.vessel_id] = True

        self.combat.detection_attempts = dict(results)
        return results

    # ---------------------------------------------------------- interceptors
    def declare_interceptors(
        self,
        state: GameState,
        blocker_specs: list[BlockerSpec],
    ) -> tuple[bool, str, list[BlockerSpec]]:
        """Register defender interceptions (1:1).

        Validates against ``can_intercept``. Each interceptor can only block
        one attacker; each attacker can only be intercepted once.
        """

        accepted: list[BlockerSpec] = []
        seen_interceptors: set[str] = set()
        seen_attackers: set[str] = set()
        attacker_lookup = {a.vessel_id: a for a in self.combat.attackers}

        for spec in blocker_specs or []:
            if spec.interceptor_id in seen_interceptors:
                continue
            if spec.attacker_id in seen_attackers:
                continue
            attacker_spec = attacker_lookup.get(spec.attacker_id)
            if attacker_spec is None:
                continue
            interceptor = state.objects.get(spec.interceptor_id)
            if not can_intercept(interceptor, attacker_spec, state):
                continue
            seen_interceptors.add(spec.interceptor_id)
            seen_attackers.add(spec.attacker_id)
            accepted.append(spec)
            interceptor.state.blocking = True
            if getattr(interceptor.card_def, "depths_intercept_once", False):
                interceptor.state.depths_intercepted = True
            ev = Event(
                type=EventType.BLOCK_DECLARED,
                payload={
                    "blocker_id": spec.interceptor_id,
                    "attacker_id": spec.attacker_id,
                    "is_depths": True,
                },
                source=spec.interceptor_id,
                controller=interceptor.controller,
            )
            self._emit(state, ev)

        self.combat.interceptors = accepted
        self.combat.intercepted_by = {
            spec.attacker_id: spec.interceptor_id for spec in accepted
        }
        return True, "Interceptors declared", accepted

    # ---------------------------------------------------------- damage
    def assign_damage(self, state: GameState) -> list[Event]:
        """Emit DAMAGE events for the current combat, one shot at a time.

        Shots resolve in declaration order, and a Vessel sinks as soon as its
        damage reaches its hull (the mode adapter's check after each
        ``DAMAGE``). So a shot whose target is no longer in play when it
        resolves (an earlier shot sank it) deals nothing and emits nothing;
        its attacker stays tapped. An intercepted attacker fires at its
        interceptor, then the interceptor fires back with the power it had
        before that shot, even when the shot sank it, at an attacker still in
        play.

        Returns the (pre-pipeline) events emitted, in order, primarily for
        tests. The pipeline mutates payloads via the depth-modifier interceptor
        as they are emitted.
        """

        emitted: list[Event] = []
        for atk_spec in self.combat.attackers:
            attacker = state.objects.get(atk_spec.vessel_id)
            if attacker is None or attacker.zone != ZoneType.BATTLEFIELD:
                continue
            atk_power = int(get_power(attacker, state) or 0)
            if atk_power <= 0:
                continue

            interceptor_id = self.combat.intercepted_by.get(atk_spec.vessel_id)
            if interceptor_id is not None:
                interceptor = state.objects.get(interceptor_id)
                if interceptor is None or interceptor.zone != ZoneType.BATTLEFIELD:
                    interceptor = None

                if interceptor is not None:
                    int_power = int(get_power(interceptor, state) or 0)
                    # Attacker -> interceptor
                    if atk_power > 0:
                        ev = self._build_damage_event(
                            source=attacker,
                            target_id=interceptor.id,
                            amount=atk_power,
                            firing_band=atk_spec.firing_depth_band,
                        )
                        self._emit(state, ev)
                        emitted.append(ev)
                    # Interceptor -> attacker (interceptor fires from its own
                    # depth at the attacker's CURRENT depth)
                    if int_power > 0 and attacker.zone == ZoneType.BATTLEFIELD:
                        ev = self._build_damage_event(
                            source=interceptor,
                            target_id=attacker.id,
                            amount=int_power,
                            firing_band=_vessel_depth(interceptor),
                        )
                        self._emit(state, ev)
                        emitted.append(ev)
                    continue

            # Unintercepted (or interceptor vanished mid-combat): hit the
            # declared target, if it is still in play.
            target_obj = state.objects.get(atk_spec.target_id)
            if target_obj is None or target_obj.zone != ZoneType.BATTLEFIELD:
                continue
            ev = self._build_damage_event(
                source=attacker,
                target_id=atk_spec.target_id,
                amount=atk_power,
                firing_band=atk_spec.firing_depth_band,
            )
            self._emit(state, ev)
            emitted.append(ev)

        # State-based: sink any vessels with damage >= hull. Damage persists.
        self._check_sink_state(state)
        return emitted

    def _build_damage_event(
        self,
        *,
        source: GameObject,
        target_id: str,
        amount: int,
        firing_band: Optional["DepthBand"],
    ) -> Event:
        payload: dict[str, Any] = {
            "target": target_id,
            "amount": int(amount),
            "source": source.id,
            "is_combat": True,
            "depths_combat": True,
        }
        if firing_band is not None:
            payload["firing_depth_band"] = firing_band
        # Note: homing is handled by the depth-modifier interceptor at
        # apply-time by reading the keyword from the source object. We do not
        # eagerly tag ``source_keyword_homing`` here because the keyword may
        # be granted/removed between event emission and pipeline transform;
        # callers that want to force-skip the modifier (e.g. a card that
        # grants "this damage ignores depth modifier just once") can set the
        # flag in the payload directly before emitting.

        return Event(
            type=EventType.DAMAGE,
            payload=payload,
            source=source.id,
            controller=source.controller,
        )

    def _check_sink_state(self, state: GameState) -> None:
        """Sink any Vessel whose damage >= hull. Damage persists across turns.

        Emits ``OBJECT_DESTROYED`` and ``ZONE_CHANGE`` events through the
        pipeline so existing handlers move the object to the graveyard. We
        intentionally do NOT clear ``state.damage`` — that's the headline
        difference vs MTG (sub damage doesn't heal at end of turn).
        """

        battlefield = state.zones.get("battlefield")
        if not battlefield:
            return

        sinking: list[str] = []
        for oid in list(battlefield.objects):
            obj = state.objects.get(oid)
            if obj is None or not is_vessel(obj):
                continue
            hull = obj.characteristics.toughness
            if hull is None:
                continue
            if int(obj.state.damage or 0) >= int(hull):
                sinking.append(oid)

        for oid in sinking:
            obj = state.objects.get(oid)
            if obj is None:
                continue
            destroyed = Event(
                type=EventType.OBJECT_DESTROYED,
                payload={
                    "object_id": oid,
                    "reason": "depths_sunk",
                    "last_damage_source": obj.state.last_damage_source,
                },
                source=obj.state.last_damage_source,
                controller=obj.controller,
            )
            self._emit(state, destroyed)
            zone_change = Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    "object_id": oid,
                    "from": "battlefield",
                    "to": "graveyard",
                    "reason": "depths_sunk",
                },
                source=obj.state.last_damage_source,
                controller=obj.controller,
            )
            self._emit(state, zone_change)

    # ---------------------------------------------------------- orchestration
    def resolve_combat(
        self,
        state: GameState,
        *,
        attacker_specs: Optional[list[AttackerSpec]] = None,
        sonar_spends: Optional[dict[str, int]] = None,
        blocker_specs: Optional[list[BlockerSpec]] = None,
    ) -> dict[str, Any]:
        """Run the full combat pipeline.

        Single-call interface for a caller that has all decisions in hand.
        The turn manager calls the individual steps instead, so it can ask
        the defender between detection and interception.

        Returns a summary dict with the accepted specs and emitted damage events.
        """

        self.reset()
        self._ensure_modifier_installed(state)

        defender_id = self._derive_defender(state)

        ok, msg, accepted_attackers = self.declare_attackers(
            state, attacker_specs or []
        )
        if not ok:
            return {
                "ok": False,
                "message": msg,
                "attackers": [],
                "interceptors": [],
                "damage_events": [],
                "detected": {},
            }

        detected = self.resolve_detection(
            state, defender_id, sonar_spends or {}
        )
        _, _, accepted_blockers = self.declare_interceptors(
            state, blocker_specs or []
        )
        damage_events = self.assign_damage(state)

        # Clear per-combat flags on accepted attackers.
        for spec in accepted_attackers:
            obj = state.objects.get(spec.vessel_id)
            if obj is not None:
                obj.state.attacking = False
        for spec in accepted_blockers:
            obj = state.objects.get(spec.interceptor_id)
            if obj is not None:
                obj.state.blocking = False

        return {
            "ok": True,
            "message": "Combat resolved",
            "attackers": accepted_attackers,
            "interceptors": accepted_blockers,
            "damage_events": damage_events,
            "detected": detected,
        }

    def _derive_defender(self, state: GameState) -> str:
        active = state.active_player
        for pid, player in state.players.items():
            if pid == active:
                continue
            if not getattr(player, "has_lost", False):
                return pid
        # Singleton fallback (should never hit in normal play).
        for pid in state.players:
            if pid != active:
                return pid
        return active or ""


# ---------------------------------------------------------------------------
# __all__ — public surface
# ---------------------------------------------------------------------------

__all__ = [
    "AttackerSpec",
    "BlockerSpec",
    "DepthsCombatManager",
    "DEFAULT_INTERCEPT_RANGE",
    "REACH_INTERCEPT_RANGE",
    "MIN_DAMAGE_AFTER_MODIFIER",
    "DEPTHS_DAMAGE_MODIFIER_TAG",
    "is_detected",
    "mark_detected",
    "detection_cost",
    "legal_targets_for",
    "can_intercept",
    "intercept_refusal",
    "attack_refusal",
    "detection_refusal",
    "install_depth_damage_modifier",
]
