"""
Depths — Submarine Fleet Card Game core engine module.

This module mirrors the structure of ``src/engine/minecraft.py`` for the
Depths game mode: a small set of mode-specific helpers, a charge-pool
resource system, player setup, mine/sonar system interceptors, and a
``DepthsModeAdapter`` to register with ``mode_adapter.py``.

Public symbols (used by depths_combat.py / depths_turn.py /
depths_adapter.py):
  - DepthBand              — enum SURFACE/PERISCOPE/MID/DEEP/CRUSH
  - DepthsChargeSystem     — two-pool charge system (tc, sc)
  - setup_depths_player    — player init (deck, opening hand, flagship)
  - DepthsModeAdapter      — ``mode_adapter.GameModeAdapter`` subclass
  - get_flagship           — find a player's Flagship Vessel
  - vessels_at_depth       — list a player's Vessels at a given depth
  - is_vessel              — CardType.DEPTHS_VESSEL membership check
  - depth_difference       — abs(a.value - b.value)
  - parse_charge_cost      — parse '{2T, 1S}' / '{X(T/S)}' to a ChargeCost
  - count_vessels          — board+hand+library Vessel count, Flagship left out, for the fleet-wipe loss

Spelling notes / deviations from the design doc:
  - The "surface a vessel" event is named ``DEPTHS_SURFACE_VESSEL`` (not
    ``DEPTHS_SURFACE``) so it doesn't collide with the SURFACE turn phase.
  - Detection is the ``ObjectState.detected`` boolean plus
    ``ObjectState.detected_until``: ``end_of_turn`` (combat's), the last
    turn number it lasts through (a card's scan: the next turn),
    ``until_leaves`` or ``forever``. Every detection is a DEPTHS_DETECT
    event (``detect_event``) that one handler applies; the Surface phase's
    end clears what has run out.
  - Mines are kept on the battlefield until they fire; the system
    interceptor that emits ``DEPTHS_MINE_TRIGGER`` follows it with a
    ``DAMAGE`` event and an ``OBJECT_DESTROYED`` for the mine
    (one-shot semantics).
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from typing import Optional

from .queries import has_ability
from .types import (
    CardDefinition,
    CardType,
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    Player,
    ZoneType,
    new_id,
)


# =============================================================================
# Depth Ladder
# =============================================================================

class DepthBand(Enum):
    """
    The five vertical bands a Vessel can occupy.

    Numeric values are deliberately ordered (SURFACE=0 ... CRUSH=4) so
    ``abs(a.value - b.value)`` gives the depth-band separation used for
    damage modifier math (each band of separation reduces damage by 1).
    """
    SURFACE = 0
    PERISCOPE = 1
    MID = 2
    DEEP = 3
    CRUSH = 4


# Default depth a Flagship spawns at and is locked to.
FLAGSHIP_DEPTH = DepthBand.PERISCOPE
# Default Flagship hull (acts as the player's life total).
FLAGSHIP_HULL = 25
# Detection difficulty by band, the one table: detecting a Vessel costs
# 1 + difficulty Sonar (``detection_cost``), so 1, 2, 2, 3 and 4 from SURFACE
# to CRUSH. Combat adds 1 for silent running.
DETECTION_DIFFICULTY: dict[DepthBand, int] = {
    DepthBand.SURFACE: 0,
    DepthBand.PERISCOPE: 1,
    DepthBand.MID: 1,
    DepthBand.DEEP: 2,
    DepthBand.CRUSH: 3,
}
# The Dive's gain (1 of each pool), stopped at the turn number.
RESUPPLY_TC = 1
RESUPPLY_SC = 1
# No pool passes this: a card's gain stops here, past the turn number,
# as Hearthstone's ramp gives a crystal past the turn's count but never past 10.
MAX_CHARGE_CAP = 10
# Opening hand size — the design doc specifies 5.
OPENING_HAND_SIZE = 5
# Hand size limit (Surface phase discard-to).
HAND_SIZE_LIMIT = 8
# The counter Brace for Impact puts on a Vessel: each prevents 1 damage this turn.
BRACE_COUNTER = "brace"


# =============================================================================
# Charge Cost Parser
# =============================================================================

@dataclass
class ChargeCost:
    """
    Parsed cost for a Depths card or activation.

    A cost string looks like ``{2T, 1S}`` (2 Torpedo + 1 Sonar) or
    ``{X(T/S)}`` (X charges from either pool). Tokens are
    case-insensitive.

    Fields:
      - torpedo:    fixed Torpedo Charge cost
      - sonar:      fixed Sonar Charge cost
      - hybrid:     "either" cost — payable from either pool
                    (Doctrine flexible costs)
      - x_pool:     None | 'T' | 'S' | 'either' — denotes that this cost
                    accepts an X value from the listed pool. The X value
                    itself is supplied at cast time and not stored here.
    """
    torpedo: int = 0
    sonar: int = 0
    hybrid: int = 0
    x_pool: Optional[str] = None

    @property
    def total_fixed(self) -> int:
        return self.torpedo + self.sonar + self.hybrid

    @property
    def is_free(self) -> bool:
        return self.total_fixed == 0 and self.x_pool is None


def parse_charge_cost(cost_str: Optional[str]) -> ChargeCost:
    """
    Parse a Depths cost string to a ChargeCost.

    Accepted token forms (whitespace and case insensitive, separated by
    commas inside the outer braces):
      ``{n}``       — n hybrid charges (from either pool); equivalent to ``{nH}``
      ``{nT}``      — n Torpedo Charges
      ``{nS}``      — n Sonar Charges
      ``{nH}``      — n hybrid charges
      ``{X(T/S)}``  — X charges from either pool
      ``{XT}``      — X Torpedo Charges
      ``{XS}``      — X Sonar Charges

    A cost string may include multiple tokens, e.g. ``{2T, 1S}``.

    Returns an empty ChargeCost on falsy input so vanilla cards (no
    cost / pseudo-tokens) parse cleanly.
    """
    cost = ChargeCost()
    if not cost_str:
        return cost

    raw = cost_str.strip()
    # Strip outer braces if present so '{2T, 1S}' and '2T, 1S' both parse.
    if raw.startswith("{") and raw.endswith("}"):
        raw = raw[1:-1]

    for chunk in raw.split(","):
        token = chunk.strip()
        if not token:
            continue
        # Inner braces (one cost expressed as multiple bracketed tokens):
        if token.startswith("{") and token.endswith("}"):
            token = token[1:-1].strip()
        # Hybrid X form: X(T/S) — case-insensitive
        upper = token.upper().replace(" ", "")
        if upper in {"X(T/S)", "X(S/T)"}:
            cost.x_pool = "either"
            continue
        if upper in {"XT", "X(T)"}:
            cost.x_pool = "T"
            continue
        if upper in {"XS", "X(S)"}:
            cost.x_pool = "S"
            continue
        # Numeric forms: digits followed optionally by a pool letter.
        digits = ""
        i = 0
        while i < len(upper) and upper[i].isdigit():
            digits += upper[i]
            i += 1
        if not digits:
            # Nothing to do for unrecognised tokens (defensive).
            continue
        amount = int(digits)
        suffix = upper[i:].strip()
        if suffix == "T":
            cost.torpedo += amount
        elif suffix == "S":
            cost.sonar += amount
        elif suffix in {"", "H"}:
            cost.hybrid += amount
        # Any other suffix is ignored — keep the parser permissive so
        # placeholder costs in tests don't blow up.
    return cost


# =============================================================================
# Charge System
# =============================================================================

class DepthsChargeSystem:
    """
    Two-pool resource system for Depths.

    Pools live on ``Player.tc`` and ``Player.sc``. Every change a card or
    the Dive makes to them is a ``DEPTHS_RESUPPLY`` event (``charge_event``),
    which the system handler applies through ``add_charges``.

      - ``can_pay(player_id, cost_str, x=0)``
      - ``pay_cost(player_id, cost_str, x=0)``
      - ``shortfall(player_id, cost_str, x=0)`` — a refusal's text, or None
      - ``add_charges(player_id, *, tc=0, sc=0, cap=None)``
      - ``cap_for_turn(turn_number)`` — the Dive's cap
    """

    def __init__(self, state: GameState):
        self.state = state

    # ------------------------------------------------------------------
    # Cap math
    # ------------------------------------------------------------------

    @staticmethod
    def cap_for_turn(turn_number: int) -> int:
        """Per-pool cap for the given turn number — min(turn, MAX_CHARGE_CAP)."""
        return max(0, min(int(turn_number or 0), MAX_CHARGE_CAP))

    # ------------------------------------------------------------------
    # Payment
    # ------------------------------------------------------------------

    def can_pay(self, player_id: str, cost_str: str, x: int = 0) -> bool:
        cost = parse_charge_cost(cost_str)
        return self._can_pay_parsed(player_id, cost, x=x)

    def _can_pay_parsed(self, player_id: str, cost: ChargeCost, x: int = 0) -> bool:
        player = self.state.players.get(player_id)
        if not player:
            return False
        x_t = 0
        x_s = 0
        x_either = 0
        if cost.x_pool == "T":
            x_t = max(0, int(x or 0))
        elif cost.x_pool == "S":
            x_s = max(0, int(x or 0))
        elif cost.x_pool == "either":
            x_either = max(0, int(x or 0))

        if player.tc < cost.torpedo + x_t:
            return False
        if player.sc < cost.sonar + x_s:
            return False
        # Hybrid + X(either) draws from the combined pool minus the
        # earmarked T/S amounts already accounted for.
        remaining_t = player.tc - cost.torpedo - x_t
        remaining_s = player.sc - cost.sonar - x_s
        flexible_needed = cost.hybrid + x_either
        if remaining_t + remaining_s < flexible_needed:
            return False
        return True

    def shortfall(self, player_id: str, cost_str: str, x: int = 0) -> Optional[str]:
        """
        None when the cost is payable, else what a refusal tells the player:
        ``"Needs 2T, you have 1T"``, ``"Needs 1T 1S, you have 1T 0S"``.

        The cost lists Torpedo, Sonar, then either-pool (``2 T or S``); the
        pools listed are the ones the cost draws on.
        """
        cost = parse_charge_cost(cost_str)
        if self._can_pay_parsed(player_id, cost, x=x):
            return None
        x = max(0, int(x or 0))
        torpedo = cost.torpedo + (x if cost.x_pool == "T" else 0)
        sonar = cost.sonar + (x if cost.x_pool == "S" else 0)
        either = cost.hybrid + (x if cost.x_pool == "either" else 0)
        needs = []
        if torpedo:
            needs.append(f"{torpedo}T")
        if sonar:
            needs.append(f"{sonar}S")
        if either:
            needs.append(f"{either} T or S")

        player = self.state.players.get(player_id)
        tc, sc = (player.tc, player.sc) if player else (0, 0)
        if torpedo and not sonar and not either:
            pools = f"{tc}T"
        elif sonar and not torpedo and not either:
            pools = f"{sc}S"
        else:
            pools = f"{tc}T {sc}S"
        return f"Needs {' '.join(needs)}, you have {pools}"

    def pay_cost(self, player_id: str, cost_str: str, x: int = 0) -> bool:
        """
        Pay a parsed cost from the player's pools.

        Returns True on success, False if the player can't afford it
        (no partial payment).
        """
        cost = parse_charge_cost(cost_str)
        if not self._can_pay_parsed(player_id, cost, x=x):
            return False
        player = self.state.players[player_id]

        x_t = 0
        x_s = 0
        x_either = 0
        if cost.x_pool == "T":
            x_t = max(0, int(x or 0))
        elif cost.x_pool == "S":
            x_s = max(0, int(x or 0))
        elif cost.x_pool == "either":
            x_either = max(0, int(x or 0))

        # Earmarked pools first.
        player.tc -= (cost.torpedo + x_t)
        player.sc -= (cost.sonar + x_s)

        # Hybrid / X(either): greedy from whichever pool has more so we
        # leave the player a balanced reserve. Ties prefer Sonar (sensors
        # tend to be the constrained pool in most archetypes).
        flexible_needed = cost.hybrid + x_either
        while flexible_needed > 0:
            if player.tc >= player.sc:
                player.tc -= 1
            else:
                player.sc -= 1
            flexible_needed -= 1
        return True

    # ------------------------------------------------------------------
    # Gains and losses (the DEPTHS_RESUPPLY handler)
    # ------------------------------------------------------------------

    def add_charges(
        self,
        player_id: str,
        *,
        tc: int = 0,
        sc: int = 0,
        cap: Optional[int] = None,
    ) -> tuple[int, int]:
        """
        Change a player's pools by ``tc`` and ``sc``; a loss is negative.

        A gain stops at ``cap`` (``MAX_CHARGE_CAP`` when None) and never
        takes down a pool that already sits above it; a loss stops at 0.
        Returns what really changed, ``(tc_gained, sc_gained)``.
        """
        player = self.state.players.get(player_id)
        if not player:
            return (0, 0)
        ceiling = MAX_CHARGE_CAP if cap is None else max(0, min(int(cap), MAX_CHARGE_CAP))
        old_tc, old_sc = player.tc, player.sc
        player.tc = _changed_pool(player.tc, int(tc or 0), ceiling)
        player.sc = _changed_pool(player.sc, int(sc or 0), ceiling)
        return (player.tc - old_tc, player.sc - old_sc)


def _changed_pool(pool: int, change: int, ceiling: int) -> int:
    if change < 0:
        return max(0, pool + change)
    return max(pool, min(ceiling, pool + change))


def charge_event(
    player_id: str,
    source_id: Optional[str],
    *,
    tc: int = 0,
    sc: int = 0,
    reason: str = "card_effect",
) -> Event:
    """A card's change to ``player_id``'s pools: ``tc`` and ``sc`` signed, a loss negative.

    The resupply handler applies it up to ``MAX_CHARGE_CAP`` (a loss down to 0)
    and writes what really changed into ``tc_gained`` and ``sc_gained``.
    """
    return Event(
        type=EventType.DEPTHS_RESUPPLY,
        payload={"player": player_id, "tc_gain": int(tc), "sc_gain": int(sc), "reason": reason},
        source=source_id,
        controller=player_id,
    )


# =============================================================================
# Helpers (queries used by combat / turn / AI)
# =============================================================================

def is_vessel(obj: Optional[GameObject]) -> bool:
    """True if ``obj`` is a Depths Vessel."""
    if obj is None:
        return False
    return CardType.DEPTHS_VESSEL in obj.characteristics.types


def is_mine(obj: Optional[GameObject]) -> bool:
    """True if ``obj`` is a Depths Mine."""
    if obj is None:
        return False
    return CardType.DEPTHS_MINE in obj.characteristics.types


def depth_difference(a: DepthBand, b: DepthBand) -> int:
    """Number of bands separating a and b (0 = same band)."""
    if a is None or b is None:
        return 0
    return abs(int(a.value) - int(b.value))


def get_flagship(player_id: str, state: GameState) -> Optional[GameObject]:
    """
    Return the player's Flagship Vessel object, or None if they have no
    Flagship on the battlefield.

    Looks up ``player.flagship_id`` first; falls back to scanning the
    battlefield for a vessel of subtype ``Flagship`` controlled by the
    player (handles the case where a card moved the flagship reference).
    """
    player = state.players.get(player_id)
    if player and player.flagship_id and player.flagship_id in state.objects:
        obj = state.objects[player.flagship_id]
        if obj.zone == ZoneType.BATTLEFIELD and is_vessel(obj):
            return obj
    battlefield = state.zones.get("battlefield")
    if not battlefield:
        return None
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if not obj or obj.controller != player_id or not is_vessel(obj):
            continue
        if "Flagship" in obj.characteristics.subtypes:
            return obj
    return None


def vessels_at_depth(
    player_id: str,
    depth_band: DepthBand,
    state: GameState,
) -> list[GameObject]:
    """All on-battlefield Vessels controlled by player at the given band."""
    out: list[GameObject] = []
    battlefield = state.zones.get("battlefield")
    if not battlefield:
        return out
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if not obj or obj.controller != player_id or not is_vessel(obj):
            continue
        if obj.state.depth_band == depth_band:
            out.append(obj)
    return out


def all_vessels(player_id: str, state: GameState, *, zones: Optional[set[ZoneType]] = None) -> list[GameObject]:
    """All Vessels owned (default zones: battlefield + hand + library)."""
    if zones is None:
        zones = {ZoneType.BATTLEFIELD, ZoneType.HAND, ZoneType.LIBRARY}
    out: list[GameObject] = []
    for obj in state.objects.values():
        if obj.zone not in zones:
            continue
        if obj.owner != player_id and obj.controller != player_id:
            continue
        if not is_vessel(obj):
            continue
        out.append(obj)
    return out


def count_vessels(player_id: str, state: GameState) -> int:
    """
    Count the player's Vessels in play, in hand and in the library, the
    Flagship left out. At 0 the player loses (the fleet-wipe loss).
    """
    return sum(
        1 for obj in all_vessels(player_id, state)
        if "Flagship" not in obj.characteristics.subtypes
    )


def opposing_mines_at(
    state: GameState,
    band: DepthBand,
    triggering_controller: str,
) -> list[GameObject]:
    """
    Return all Mines controlled by an opponent of ``triggering_controller``
    that are sitting at ``band`` on the battlefield. Used by the system
    interceptor that fires DEPTHS_MINE_TRIGGER on DIVE / SURFACE_VESSEL.
    """
    out: list[GameObject] = []
    battlefield = state.zones.get("battlefield")
    if not battlefield:
        return out
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if not obj or not is_mine(obj):
            continue
        if obj.controller == triggering_controller:
            continue
        if obj.state.depth_band == band:
            out.append(obj)
    return out


def detection_cost(band: DepthBand) -> int:
    """Sonar to detect a Vessel at ``band`` without silent running: 1 + its difficulty."""
    return 1 + DETECTION_DIFFICULTY.get(band, 0)


# =============================================================================
# Detection
# =============================================================================
#
# Every detection is a DEPTHS_DETECT event (``detect_event``), applied by one
# system handler at REACT, so a prevention (Iron Discipline) stops it. Combat's
# detection lasts to the end of the turn; a card's (``scan_event``) through the
# opponent's next turn. The Surface phase's end clears what has run out.

def detect_event(
    target_id: str,
    source_id: Optional[str],
    controller: Optional[str],
    *,
    until="end_of_turn",
    **extra,
) -> Event:
    """``controller`` detects the Vessel ``target_id`` until ``until``: ``"end_of_turn"``
    or the last turn number it lasts through.

    The payload names the Vessel as ``object_id`` and as ``attacker_id``, the
    key combat's readers use; ``extra`` is added to it.
    """
    return Event(
        type=EventType.DEPTHS_DETECT,
        payload={"object_id": target_id, "attacker_id": target_id, "until": until, **extra},
        source=source_id,
        controller=controller,
    )


def scan_event(state: GameState, target_id: str, source_id: Optional[str], controller: Optional[str]) -> Event:
    """A card's detection: it lasts through the next turn, the opponent's."""
    return detect_event(target_id, source_id, controller, until=state.turn_number + 1)


def _last_turn_detected(until, turn: int) -> float:
    """The last turn a detection with ``until`` lasts through, seen on turn ``turn``."""
    if until is None or until == "end_of_turn":
        return turn
    if isinstance(until, int):
        return until
    return float("inf")  # "until_leaves", "forever"


def raise_detection_cost(state: GameState, player_id: str, amount: int = 1) -> None:
    """Until the end of this turn, each detection of a Vessel ``player_id``
    controls costs ``amount`` more Sonar (Sonar Jammer)."""
    record = getattr(state, "depths_detection_raise", None)
    if record is None:
        record = {}
        state.depths_detection_raise = record
    turn, raised = record.get(player_id, (state.turn_number, 0))
    if turn != state.turn_number:
        raised = 0
    record[player_id] = (state.turn_number, raised + amount)


def detection_cost_raise(state: GameState, player_id: Optional[str]) -> int:
    """The Sonar ``raise_detection_cost`` adds this turn to detecting ``player_id``'s Vessels."""
    turn, raised = (getattr(state, "depths_detection_raise", None) or {}).get(player_id, (None, 0))
    return raised if turn == state.turn_number else 0


# =============================================================================
# Action Handlers (consumed by DepthsTurnManager.execute_action)
# =============================================================================
#
# Each handler returns a ``(ok, message, events)`` triple. ``ok=False`` is
# expected for illegal actions (insufficient charges, wrong card type, target
# missing, etc.) — the turn manager surfaces the message but does NOT abort
# the action loop on failure. ``ok=True`` callers also receive the list of
# events emitted through the pipeline so triggers can chain.
#
# All handlers route via ``game.emit(...)`` so card interceptors (ETB, ATTACH,
# DEPTHS_*, etc.) get a chance to react.


def _coerce_depth_band(value) -> Optional[DepthBand]:
    """Accept a DepthBand enum, an int 0..4, or its name string."""
    if value is None:
        return None
    if isinstance(value, DepthBand):
        return value
    if isinstance(value, int):
        try:
            return DepthBand(value)
        except ValueError:
            return None
    if isinstance(value, str):
        try:
            return DepthBand[value.upper()]
        except KeyError:
            return None
    return None


def _hand_zone_key(player_id: str) -> str:
    return f"hand_{player_id}"


def _move_object_zone(game, obj: GameObject, to_zone: ZoneType, *, source: Optional[str] = None) -> list[Event]:
    """Emit a ZONE_CHANGE moving ``obj`` to ``to_zone``."""
    from_zone = obj.zone
    payload: dict[str, object] = {
        "object_id": obj.id,
        "from_zone_type": from_zone,
        "to_zone_type": to_zone,
    }
    if from_zone in {ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD}:
        payload["from_zone"] = f"{from_zone.name.lower()}_{obj.owner}"
    elif from_zone in {ZoneType.BATTLEFIELD, ZoneType.STACK,
                       ZoneType.EXILE, ZoneType.COMMAND}:
        payload["from_zone"] = from_zone.name.lower()
    if to_zone in {ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD}:
        payload["to_zone"] = f"{to_zone.name.lower()}_{obj.owner}"
    elif to_zone in {ZoneType.BATTLEFIELD, ZoneType.STACK,
                     ZoneType.EXILE, ZoneType.COMMAND}:
        payload["to_zone"] = to_zone.name.lower()
    event = Event(
        type=EventType.ZONE_CHANGE,
        payload=payload,
        source=source or obj.id,
        controller=obj.controller,
    )
    return list(game.emit(event) or [])


def _hand_obj(state: GameState, player_id: str, card_id: Optional[str]) -> Optional[GameObject]:
    """Return the GameObject in player's hand matching card_id, or None."""
    if not card_id:
        return None
    hand = state.zones.get(_hand_zone_key(player_id))
    if hand is None or card_id not in hand.objects:
        return None
    return state.objects.get(card_id)


def _charge_system(game) -> "DepthsChargeSystem":
    cs = getattr(game, "mana_system", None)
    if isinstance(cs, DepthsChargeSystem):
        return cs
    return DepthsChargeSystem(game.state)


def _card_cost_str(obj: GameObject) -> Optional[str]:
    """Return the printed cost string from the object's characteristics."""
    if obj is None or obj.characteristics is None:
        return None
    return obj.characteristics.mana_cost


def default_band(obj: GameObject) -> DepthBand:
    """The band a Vessel lands at when no band is chosen: its card's, else SURFACE."""
    default_attr = getattr(obj.card_def, "depths_default_depth", None) if obj.card_def else None
    return _coerce_depth_band(default_attr) or DepthBand.SURFACE


def _cost_text(cost: ChargeCost) -> str:
    """A fixed cost as the cards print it: ``{4T,8S}``; ``{0}`` when free."""
    parts = [f"{n}{pool}" for n, pool in ((cost.torpedo, "T"), (cost.sonar, "S"), (cost.hybrid, "")) if n]
    return "{" + ",".join(parts or ["0"]) + "}"


def deploy_cost(obj: GameObject, band=None) -> str:
    """The price of deploying ``obj`` at ``band``: its printed cost, plus 1 Sonar
    for each band below its default band (the price of a dive). A band at or
    above the default, or no band, costs the printed cost."""
    cost = parse_charge_cost(_card_cost_str(obj))
    chosen = _coerce_depth_band(band) or default_band(obj)
    cost.sonar += max(0, chosen.value - default_band(obj).value)
    return _cost_text(cost)


def deploy_vessel(
    game,
    player_id: str,
    *,
    card_id: Optional[str] = None,
    depth_band=None,
) -> tuple[bool, str, list[Event]]:
    """Pay the cost, move a Vessel from HAND to BATTLEFIELD.

    The Vessel lands at ``depth_band`` when given, else at its card's default
    band (else SURFACE). A band below the default costs 1 Sonar a band on top
    of the printed cost (``deploy_cost``); the whole price is checked before
    any of it is paid. The new permanent enters with summoning sickness so it
    can't attack the same turn.
    """
    state = game.state
    obj = _hand_obj(state, player_id, card_id)
    if obj is None:
        return False, "Vessel card not in hand", []
    if not is_vessel(obj):
        return False, "Card is not a Vessel", []

    band = _coerce_depth_band(depth_band) or default_band(obj)
    cost_str = deploy_cost(obj, band)
    cs = _charge_system(game)
    if not cs.pay_cost(player_id, cost_str):
        return False, cs.shortfall(player_id, cost_str), []

    events = _move_object_zone(game, obj, ZoneType.BATTLEFIELD, source=obj.id)

    # Battlefield-entry bookkeeping. The system interceptor that defaults
    # depth_band on entry runs first; we overwrite to honour the caller's
    # choice if any. Summoning sickness is set by create_object's defaults
    # for fresh objects, but ZONE_CHANGE preserves the existing GameObject,
    # so set it here.
    obj.state.depth_band = band
    obj.state.summoning_sickness = True
    obj.state.tapped = False
    return True, "Vessel deployed", events


def dive_vessel(
    game,
    player_id: str,
    *,
    vessel_id: Optional[str] = None,
) -> tuple[bool, str, list[Event]]:
    """Pay 1 Sonar, move a Vessel one band toward CRUSH.

    Refuses if the Vessel is already at CRUSH or is the Flagship.
    """
    state = game.state
    if not vessel_id:
        return False, "No vessel_id supplied", []
    obj = state.objects.get(vessel_id)
    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
        return False, "Vessel not on battlefield", []
    if obj.controller != player_id:
        return False, "Not your vessel", []
    if not is_vessel(obj):
        return False, "Not a vessel", []
    if "Flagship" in obj.characteristics.subtypes:
        return False, "Flagship cannot dive", []

    current = obj.state.depth_band or DepthBand.SURFACE
    if current is DepthBand.CRUSH:
        return False, "Already at CRUSH depth", []

    cs = _charge_system(game)
    if not cs.pay_cost(player_id, "{1S}"):
        return False, cs.shortfall(player_id, "{1S}"), []

    new_band = DepthBand(int(current.value) + 1)
    obj.state.depth_band = new_band

    events = list(game.emit(Event(
        type=EventType.DEPTHS_DIVE,
        payload={
            "object_id": obj.id,
            "from_band": current,
            "to_band": new_band,
            "controller": player_id,
        },
        source=obj.id,
        controller=player_id,
    )) or [])
    return True, "Vessel dove", events


def surface_vessel(
    game,
    player_id: str,
    *,
    vessel_id: Optional[str] = None,
) -> tuple[bool, str, list[Event]]:
    """Free: move a Vessel one band toward SURFACE.

    Refuses if the Vessel is already at SURFACE or is the Flagship.
    """
    state = game.state
    if not vessel_id:
        return False, "No vessel_id supplied", []
    obj = state.objects.get(vessel_id)
    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
        return False, "Vessel not on battlefield", []
    if obj.controller != player_id:
        return False, "Not your vessel", []
    if not is_vessel(obj):
        return False, "Not a vessel", []
    if "Flagship" in obj.characteristics.subtypes:
        return False, "Flagship cannot surface", []

    current = obj.state.depth_band or DepthBand.SURFACE
    if current is DepthBand.SURFACE:
        return False, "Already at SURFACE", []

    new_band = DepthBand(int(current.value) - 1)
    obj.state.depth_band = new_band

    events = list(game.emit(Event(
        type=EventType.DEPTHS_SURFACE_VESSEL,
        payload={
            "object_id": obj.id,
            "from_band": current,
            "to_band": new_band,
            "controller": player_id,
        },
        source=obj.id,
        controller=player_id,
    )) or [])
    return True, "Vessel surfaced", events


def lay_mine(
    game,
    player_id: str,
    *,
    card_id: Optional[str] = None,
    depth_band=None,
) -> tuple[bool, str, list[Event]]:
    """Move a Mine from HAND to BATTLEFIELD at ``depth_band``."""
    state = game.state
    obj = _hand_obj(state, player_id, card_id)
    if obj is None:
        return False, "Mine card not in hand", []
    if not is_mine(obj):
        return False, "Card is not a Mine", []

    band = _coerce_depth_band(depth_band) or DepthBand.PERISCOPE
    cost_str = _card_cost_str(obj)
    cs = _charge_system(game)
    if cost_str and not cs.pay_cost(player_id, cost_str):
        return False, cs.shortfall(player_id, cost_str), []

    events = _move_object_zone(game, obj, ZoneType.BATTLEFIELD, source=obj.id)
    obj.state.depth_band = band

    events.extend(list(game.emit(Event(
        type=EventType.DEPTHS_LAY_MINE,
        payload={
            "object_id": obj.id,
            "controller": player_id,
            "depth_band": band,
        },
        source=obj.id,
        controller=player_id,
    )) or []))
    return True, "Mine laid", events


# Why an attachment, a cast's targets or an ability's targets are refused, in a player's words.
NOT_AN_ATTACHMENT = "Not a Crew or Weapon"
HOST_NOT_A_VESSEL = "Host is not a Vessel"
HOST_IS_FLAGSHIP = "Can't attach to a Flagship"
TAKES_NO_TARGET = "Takes no target"


def too_many_targets(count: int) -> str:
    """The refusal of more targets than a card or ability takes."""
    return TAKES_NO_TARGET if count <= 0 else f"At most {count} target{'s' if count > 1 else ''}"


def attach(
    game,
    player_id: str,
    *,
    attachment_id: Optional[str] = None,
    target_id: Optional[str] = None,
) -> tuple[bool, str, list[Event]]:
    """Pay cost, move attachment to BATTLEFIELD, emit ATTACH event.

    Only a Crew or a Weapon attaches, and only to a Vessel its controller
    controls that is not a Flagship; anything else is refused before paying.
    """
    state = game.state
    if not attachment_id or not target_id:
        return False, "attach requires attachment_id and target_id", []
    attachment = _hand_obj(state, player_id, attachment_id)
    if attachment is None:
        return False, "Attachment card not in hand", []
    if not attachment.characteristics.types & {CardType.DEPTHS_CREW, CardType.DEPTHS_WEAPON}:
        return False, NOT_AN_ATTACHMENT, []
    target = state.objects.get(target_id)
    if target is None or target.zone != ZoneType.BATTLEFIELD:
        return False, "Attach target not on battlefield", []
    if target.controller != player_id:
        return False, "Cannot attach to opposing permanent", []
    if not is_vessel(target):
        return False, HOST_NOT_A_VESSEL, []
    if "Flagship" in target.characteristics.subtypes:
        return False, HOST_IS_FLAGSHIP, []

    cost_str = _card_cost_str(attachment)
    cs = _charge_system(game)
    if cost_str and not cs.pay_cost(player_id, cost_str):
        return False, cs.shortfall(player_id, cost_str), []

    events = _move_object_zone(game, attachment, ZoneType.BATTLEFIELD, source=attachment.id)
    events.extend(list(game.emit(Event(
        type=EventType.ATTACH,
        payload={
            "object_id": attachment.id,
            "target_id": target.id,
        },
        source=attachment.id,
        controller=player_id,
    )) or []))
    return True, "Attached", events


# =============================================================================
# Targets
# =============================================================================
#
# A targeted Action carries ``depths_target`` on its CardDefinition:
#   {"side": "own" | "opp" | "any", "flagship": bool, "count": int}
# plus, where its text restricts them, "subtype" (e.g. "Submarine") and
# "bands" (band names). A card that prints "Vessel" may not choose a
# Flagship; only one whose text names the Flagship sets "flagship" True.
# An activated ability names a further rule by its ``target_kind``, a key of
# TARGET_RULES. cast_spell and activate_ability check targets before paying.

def _within_two_bands(source: GameObject, target: GameObject, state: GameState) -> Optional[str]:
    """Wire-Guided Spread: the target within 2 bands of the Weapon's host."""
    if depth_difference(source.state.depth_band, target.state.depth_band) > 2:
        return "Out of range"
    return None


TARGET_RULES = {
    "within 2 bands": _within_two_bands,
}


def target_refusal(
    state: GameState,
    player_id: str,
    source: Optional[GameObject],
    target_id,
    spec: Optional[dict] = None,
    *,
    rule: Optional[str] = None,
) -> Optional[str]:
    """Why ``target_id`` is not a legal target, or None.

    Every target is a Vessel on the battlefield; ``spec`` (a ``depths_target``)
    restricts its side, whether a Flagship may be chosen, its subtype and its
    band; ``rule`` names a further check in TARGET_RULES.
    """
    obj = state.objects.get(target_id) if isinstance(target_id, str) else None
    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
        return "Target is not on the battlefield"
    if not is_vessel(obj):
        return f"{obj.name} is not a Vessel"
    spec = spec or {}
    if "Flagship" in obj.characteristics.subtypes and not spec.get("flagship", True):
        return "Can't target a Flagship"
    side = spec.get("side", "any")
    if side == "own" and obj.controller != player_id:
        return "Target a Vessel you control"
    if side == "opp" and obj.controller == player_id:
        return "Target an opposing Vessel"
    subtype = spec.get("subtype")
    if subtype and subtype not in obj.characteristics.subtypes:
        return f"Target a {subtype}"
    bands = spec.get("bands")
    if bands and getattr(obj.state.depth_band, "name", None) not in bands:
        return "Target a Vessel at " + ", ".join(band.title() for band in bands)
    check = TARGET_RULES.get(rule) if rule else None
    if check is not None and source is not None:
        return check(source, obj, state)
    return None


def cast_spell(
    game,
    player_id: str,
    *,
    card_id: Optional[str] = None,
    targets: Optional[list] = None,
    modes: Optional[list] = None,
    x: int = 0,
) -> tuple[bool, str, list[Event]]:
    """Pay cost, resolve a Doctrine / Action card from hand into the GRAVEYARD.

    Before paying: a card with an X cost and ``x`` below 1 is refused
    "Choose X"; a card with no ``depths_target`` is refused when sent a
    target; a card with ``depths_target`` is refused when a sent target is
    not legal (``target_refusal``) or more are sent than its count. The card's
    effect then reads ``obj.state.chosen_targets`` (what was sent; with none,
    the card picks) and ``obj.state.x_value``; ``SPELL_CAST`` names the same
    targets.

    The current scaffold doesn't run cards through the MTG stack — Depths
    Doctrine cards are sorcery-speed effects that resolve immediately. We
    emit a marker SPELL_CAST event for triggers, then route the card to
    the graveyard via ZONE_CHANGE so the engine's existing handlers fire.
    """
    state = game.state
    obj = _hand_obj(state, player_id, card_id)
    if obj is None:
        return False, "Spell card not in hand", []
    types = obj.characteristics.types
    if not (CardType.INSTANT in types or CardType.SORCERY in types
            or CardType.ENCHANTMENT in types):
        return False, "Card is not a castable spell", []

    cost_str = _card_cost_str(obj)
    has_x = parse_charge_cost(cost_str).x_pool is not None
    x = int(x or 0) if has_x else 0
    if has_x and x < 1:
        return False, "Choose X", []
    spec = getattr(obj.card_def, "depths_target", None) if obj.card_def else None
    chosen = list(targets or [])
    if not spec and chosen:
        return False, TAKES_NO_TARGET, []
    if spec and len(chosen) > spec.get("count", 1):
        return False, f"At most {spec['count']} targets", []
    for target_id in chosen:
        reason = target_refusal(state, player_id, obj, target_id, spec)
        if reason:
            return False, reason, []
    cs = _charge_system(game)
    if cost_str and not cs.pay_cost(player_id, cost_str, x=x):
        return False, cs.shortfall(player_id, cost_str, x=x), []
    obj.state.chosen_targets = chosen
    obj.state.x_value = x

    cast_event = Event(
        type=EventType.SPELL_CAST,
        payload={
            "object_id": obj.id,
            "controller": player_id,
            "targets": list(chosen),
            "modes": list(modes or []),
        },
        source=obj.id,
        controller=player_id,
    )
    events = list(game.emit(cast_event) or [])

    # Bugfix 2026-05-07: invoke the card's cast_effect_fn body. Previously
    # SPELL_CAST emitted but the card's actual effect was a silent no-op for
    # all ~25 SUBS Action cards (Saturation Strike, Drone Swarm, Volley...).
    # Surfaced by ultra-loop iter-1 Pilot A confirming Saturation Strike's
    # +2 power buff never reached the DAMAGE event.
    cast_effect_fn = getattr(obj.card_def, "cast_effect_fn", None) if obj.card_def else None
    if callable(cast_effect_fn):
        for ev in cast_effect_fn(obj, state) or []:
            events.extend(list(game.emit(ev) or []) or [ev])

    if CardType.ENCHANTMENT in types:
        events.extend(_move_object_zone(game, obj, ZoneType.BATTLEFIELD, source=obj.id))
    else:
        events.extend(_move_object_zone(game, obj, ZoneType.GRAVEYARD, source=obj.id))
    return True, "Spell cast", events


def activate_ability(
    game,
    player_id: str,
    *,
    source_id: Optional[str] = None,
    ability_index: int = 0,
    targets: Optional[list] = None,
) -> tuple[bool, str, list[Event]]:
    """Pay an activated ability's charge cost and run its effect.

    Abilities are ``ActivatedAbility`` descriptors on
    ``obj.state.activated_abilities``, registered by ``make_activated_ability``
    or granted to a host by an attached Weapon. Depths reads ``cost_text``
    with ``parse_charge_cost`` (never the MTG cost parse), refuses before
    paying when the cost is short, a once-per-turn ability was used this turn,
    a once-per-game ability was used, fewer or more targets are given than the
    ability takes, or a target is not a Vessel on the battlefield or fails the
    rule its ``target_kind`` names in TARGET_RULES ("Out of range"); then
    counts the activation in ``activations_this_turn``,
    ``last_activation_turn`` and ``total_activations``, emits one
    ``ACTIVATE`` (``object_id`` the source, ``player``, ``ability_index``,
    ``targets``: the use, which the log writes before what it did), calls
    ``effect_fn(source, state, targets)`` and emits what it returns.
    """
    state = game.state
    if not source_id:
        return False, "No source_id supplied", []
    src = state.objects.get(source_id)
    if src is None or src.zone != ZoneType.BATTLEFIELD:
        return False, "Source not on battlefield", []
    if src.controller != player_id:
        return False, "Not your permanent", []

    abilities = src.state.activated_abilities
    index = int(ability_index or 0)
    if not 0 <= index < len(abilities):
        return False, "No such ability", []
    ability = abilities[index]
    targets = list(targets or [])
    turn = state.turn_number

    if ability.once_per_turn and ability.last_activation_turn == turn:
        return False, "Already used this turn", []
    if ability.once_per_game and ability.once_per_game_used:
        return False, "Already used", []
    if len(targets) < ability.targets_required:
        return False, "Needs a target", []
    if len(targets) > ability.targets_required:
        return False, too_many_targets(ability.targets_required), []
    for target in targets:
        reason = target_refusal(state, player_id, src, getattr(target, "object_id", target),
                                rule=ability.target_kind)
        if reason:
            return False, reason, []
    cs = _charge_system(game)
    if not cs.pay_cost(player_id, ability.cost_text):
        return False, cs.shortfall(player_id, ability.cost_text), []

    ability.activations_this_turn = (
        ability.activations_this_turn if ability.last_activation_turn == turn else 0
    ) + 1
    ability.last_activation_turn = turn
    ability.total_activations += 1
    if ability.once_per_game:
        ability.once_per_game_used = True

    used = Event(
        type=EventType.ACTIVATE,
        payload={"object_id": src.id, "player": player_id, "ability_index": index,
                 "targets": [getattr(t, "object_id", t) for t in targets]},
        source=src.id,
        controller=player_id,
    )
    game.emit(used)
    events: list[Event] = [used]
    for ev in ability.effect_fn(src, state, targets) or []:
        game.emit(ev)
        events.append(ev)
    return True, "Ability activated", events


# =============================================================================
# Player Setup
# =============================================================================

def setup_depths_player(
    game,
    player: Player,
    deck: list[CardDefinition],
    flagship_def: CardDefinition,
) -> GameObject:
    """
    Initialise a Depths player.

    Steps:
      1. Reset the player's pools / flagship pointer.
      2. Build deck objects in the LIBRARY zone, then shuffle.
      3. Draw OPENING_HAND_SIZE cards into HAND.
      4. Create the Flagship Vessel on the BATTLEFIELD at PERISCOPE
         depth with hull = FLAGSHIP_HULL. Stamp ``player.flagship_id``.

    Returns the Flagship GameObject.
    """
    import copy

    # (1) Reset pools / fields
    player.tc = 0
    player.sc = 0
    player.has_lost = False
    player.flagship_id = None
    # Use life as a mirror of flagship hull for downstream UI / SBA
    # consumers that read player.life. We'll keep it in sync by setting
    # life = FLAGSHIP_HULL here; the actual hull lives on the Vessel
    # GameObject's ``state.damage`` and is reduced via DAMAGE events.
    player.life = FLAGSHIP_HULL
    player.max_life = FLAGSHIP_HULL

    # (2) Deck → library
    for card_def in deck or []:
        game.create_object(
            name=card_def.name,
            owner_id=player.id,
            zone=ZoneType.LIBRARY,
            characteristics=copy.deepcopy(card_def.characteristics),
            card_def=card_def,
        )
    if hasattr(game, "shuffle_library"):
        game.shuffle_library(player.id)

    # (3) Opening hand. draw_cards goes through the pipeline and respects
    # adapter hand-size limits, but during setup we want the full hand
    # regardless of any per-game cap.
    if hasattr(game, "draw_cards"):
        game.draw_cards(player.id, OPENING_HAND_SIZE)

    # (4) Flagship on the battlefield at PERISCOPE.
    flagship_chars = copy.deepcopy(flagship_def.characteristics)
    # Make absolutely sure the Flagship has the Vessel type and the
    # Flagship subtype so helpers find it.
    flagship_chars.types.add(CardType.DEPTHS_VESSEL)
    flagship_chars.subtypes.add("Flagship")
    if flagship_chars.toughness is None:
        flagship_chars.toughness = FLAGSHIP_HULL
    flagship = game.create_object(
        name=flagship_def.name,
        owner_id=player.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=flagship_chars,
        card_def=flagship_def,
    )
    flagship.state.depth_band = FLAGSHIP_DEPTH
    flagship.state.detected = True
    flagship.state.detected_until = "forever"
    flagship.state.summoning_sickness = False
    player.flagship_id = flagship.id

    return flagship


# =============================================================================
# System Interceptors
# =============================================================================

def _install_depths_system_interceptors(game) -> None:
    """
    Register Depths-specific system interceptors:

      1. Mine triggers — on DEPTHS_DIVE / DEPTHS_SURFACE_VESSEL, check
         for opposing mines at the destination band and fire
         DEPTHS_MINE_TRIGGER + DAMAGE (+ a detection for a Mine that
         detects). A Bottom-crawler Vessel sets off no Mine.
      2. Sonar Decay — on PHASE_END for the SURFACE phase of turn T, clear
         each detection that lasts no longer than T and emit
         DEPTHS_PING_DECAY markers.
      2b. Detection — on DEPTHS_DETECT, mark the Vessel detected until the
         event's ``until``, never shortening a longer detection.
      3. Charges — on DEPTHS_RESUPPLY, apply its ``tc_gain`` / ``sc_gain``
         up to its ``cap`` (the Dive's turn cap; ``MAX_CHARGE_CAP`` for a card).
      4. depth_band tracking — when a Vessel enters the battlefield via
         ZONE_CHANGE without a depth_band, default it to PERISCOPE.

    Filters/handlers all gate on ``state.game_mode == 'depths'`` so a
    misconfigured registry can't fire mine triggers in MTG / HS games.

    The handlers added since DEP-6 have fixed ids (one each per game): an id
    from ``new_id`` draws from ``uuid4``, and in a seeded game one more draw
    shifts every later id and every tie broken by id.
    """
    # ------------------------------------------------------------------
    # (1) Mine triggers on DIVE / SURFACE_VESSEL
    # ------------------------------------------------------------------
    def _mine_filter(event: Event, st: GameState) -> bool:
        if st.game_mode != "depths":
            return False
        return event.type in {EventType.DEPTHS_DIVE, EventType.DEPTHS_SURFACE_VESSEL}

    def _mine_handler(event: Event, st: GameState) -> InterceptorResult:
        vessel_id = event.payload.get("object_id")
        vessel = st.objects.get(vessel_id) if vessel_id else None
        if not vessel or not is_vessel(vessel):
            return InterceptorResult(action=InterceptorAction.PASS)
        to_band = event.payload.get("to_band")
        if to_band is None:
            to_band = vessel.state.depth_band
        if to_band is None:
            return InterceptorResult(action=InterceptorAction.PASS)

        if has_ability(vessel, "bottom_crawler", st):
            return InterceptorResult(action=InterceptorAction.PASS)

        new_events: list[Event] = []
        for mine in opposing_mines_at(st, to_band, vessel.controller):
            damage_amount = 0
            if mine.card_def is not None:
                damage_amount = int(getattr(mine.card_def, "depths_mine_damage", 0) or 0)
            # Fallback: power of the mine, then a sensible default.
            if damage_amount <= 0:
                damage_amount = int(mine.characteristics.power or 0)
            if damage_amount <= 0:
                damage_amount = 3  # design-doc default
            new_events.append(Event(
                type=EventType.DEPTHS_MINE_TRIGGER,
                payload={
                    "mine_id": mine.id,
                    "target_id": vessel.id,
                    "amount": damage_amount,
                    "depth_band": to_band,
                    "controller": mine.controller,
                },
                source=mine.id,
                controller=mine.controller,
            ))
            new_events.append(Event(
                type=EventType.DAMAGE,
                payload={
                    "target": vessel.id,
                    "amount": damage_amount,
                    "source": mine.id,
                    "is_combat": False,
                    "reason": "mine_trigger",
                },
                source=mine.id,
                controller=mine.controller,
            ))
            if mine.card_def is not None and getattr(mine.card_def, "depths_mine_detects", False):
                new_events.append(scan_event(st, vessel.id, mine.id, mine.controller))
            # Mines are one-shot — destroy after firing.
            new_events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={"object_id": mine.id, "reason": "mine_consumed"},
                source=mine.id,
                controller=mine.controller,
            ))
        if not new_events:
            return InterceptorResult(action=InterceptorAction.PASS)
        return InterceptorResult(action=InterceptorAction.REACT, new_events=new_events)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_mine_filter,
        handler=_mine_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (2) Sonar Decay on PHASE_END for the Surface (end) phase
    # ------------------------------------------------------------------
    def _decay_filter(event: Event, st: GameState) -> bool:
        if st.game_mode != "depths":
            return False
        if event.type != EventType.PHASE_END:
            return False
        phase = event.payload.get("phase")
        # Accept either canonical 'surface' or compat 'depths_surface'.
        return phase in {"surface", "depths_surface", "end", "ending"}

    def _decay_handler(event: Event, st: GameState) -> InterceptorResult:
        new_events: list[Event] = []
        battlefield = st.zones.get("battlefield")
        if not battlefield:
            return InterceptorResult(action=InterceptorAction.PASS)
        turn = st.turn_number
        for oid in battlefield.objects:
            obj = st.objects.get(oid)
            if not obj or not is_vessel(obj):
                continue
            if not obj.state.detected:
                continue
            if _last_turn_detected(obj.state.detected_until, turn) <= turn:
                obj.state.detected = False
                obj.state.detected_until = None
                new_events.append(Event(
                    type=EventType.DEPTHS_PING_DECAY,
                    payload={"object_id": obj.id, "controller": obj.controller},
                    source="DEPTHS_SYSTEM",
                ))
        if not new_events:
            return InterceptorResult(action=InterceptorAction.PASS)
        return InterceptorResult(action=InterceptorAction.REACT, new_events=new_events)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_decay_filter,
        handler=_decay_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (2b) Detection: every DEPTHS_DETECT, combat's and each card's
    # ------------------------------------------------------------------
    def _detect_filter(event: Event, st: GameState) -> bool:
        return st.game_mode == "depths" and event.type == EventType.DEPTHS_DETECT

    def _detect_handler(event: Event, st: GameState) -> InterceptorResult:
        obj = st.objects.get(event.payload.get("object_id") or event.payload.get("attacker_id"))
        if not obj or not is_vessel(obj):
            return InterceptorResult(action=InterceptorAction.PASS)
        until = event.payload.get("until", "end_of_turn")
        turn = st.turn_number
        if (not obj.state.detected
                or _last_turn_detected(until, turn) > _last_turn_detected(obj.state.detected_until, turn)):
            obj.state.detected_until = until
        obj.state.detected = True
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id="depths-system:detect",
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_detect_filter,
        handler=_detect_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (3) Charges: every gain and loss, the Dive's and each card's
    # ------------------------------------------------------------------
    def _resupply_filter(event: Event, st: GameState) -> bool:
        return st.game_mode == "depths" and event.type == EventType.DEPTHS_RESUPPLY

    def _resupply_handler(event: Event, st: GameState) -> InterceptorResult:
        payload = event.payload
        player_id = payload.get("player")
        if not player_id or player_id not in st.players:
            return InterceptorResult(action=InterceptorAction.PASS)
        gained_tc, gained_sc = DepthsChargeSystem(st).add_charges(
            player_id, tc=payload.get("tc_gain", 0), sc=payload.get("sc_gain", 0), cap=payload.get("cap"),
        )
        payload["tc_gained"] = gained_tc
        payload["sc_gained"] = gained_sc
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.TRANSFORM,
        filter=_resupply_filter,
        handler=_resupply_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (4) Default depth_band on Vessel battlefield entry
    # ------------------------------------------------------------------
    def _entry_filter(event: Event, st: GameState) -> bool:
        if st.game_mode != "depths":
            return False
        if event.type != EventType.ZONE_CHANGE:
            return False
        return event.payload.get("to_zone_type") == ZoneType.BATTLEFIELD

    def _entry_handler(event: Event, st: GameState) -> InterceptorResult:
        oid = event.payload.get("object_id")
        obj = st.objects.get(oid) if oid else None
        if not obj or not is_vessel(obj):
            return InterceptorResult(action=InterceptorAction.PASS)
        if obj.state.depth_band is None:
            # Flagships always land at PERISCOPE; everything else also
            # defaults there until a card / activation moves it.
            obj.state.depth_band = FLAGSHIP_DEPTH
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_entry_filter,
        handler=_entry_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (5) Become undetected — Dead-Stop Maneuver, Quiet Reload, etc.
    # Card effects emit DEPTHS_BECOME_UNDETECTED; we flip state here so
    # the card's cast_effect_fn doesn't have to mutate state directly.
    # ------------------------------------------------------------------
    def _undetect_filter(event: Event, st: GameState) -> bool:
        return (st.game_mode == "depths"
                and event.type == EventType.DEPTHS_BECOME_UNDETECTED)

    def _was_detected_handler(event: Event, st: GameState) -> InterceptorResult:
        # Before anything reacts: say whether the Vessel was detected, which
        # Silent Service Doctrine reads once it is flipped.
        obj = st.objects.get(event.payload.get("object_id"))
        event.payload["was_detected"] = bool(obj is not None and obj.state.detected)
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id="depths-system:was-detected",
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.TRANSFORM,
        filter=_undetect_filter,
        handler=_was_detected_handler,
        duration="forever",
    ))

    def _undetect_handler(event: Event, st: GameState) -> InterceptorResult:
        oid = event.payload.get("object_id")
        obj = st.objects.get(oid) if oid else None
        if not obj or not is_vessel(obj):
            return InterceptorResult(action=InterceptorAction.PASS)
        obj.state.detected = False
        obj.state.detected_until = None
        if hasattr(obj.state, "detected_durations"):
            try:
                obj.state.detected_durations = []
            except Exception:
                pass
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_undetect_filter,
        handler=_undetect_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (6) Damage remove — Damage Control and other heal effects.
    # Card effects emit DAMAGE_REMOVE; we decrement state.damage here.
    # Flagship targets also mirror the change onto player.life so the
    # UI/SBA stay in sync (matching apply_player_damage's bookkeeping).
    # ------------------------------------------------------------------
    def _damage_remove_filter(event: Event, st: GameState) -> bool:
        return (st.game_mode == "depths"
                and event.type == EventType.DAMAGE_REMOVE)

    def _damage_remove_handler(event: Event, st: GameState) -> InterceptorResult:
        oid = event.payload.get("object_id")
        obj = st.objects.get(oid) if oid else None
        if not obj or not is_vessel(obj):
            return InterceptorResult(action=InterceptorAction.PASS)
        amount = max(0, int(event.payload.get("amount", 0) or 0))
        if amount <= 0:
            return InterceptorResult(action=InterceptorAction.PASS)
        current = int(obj.state.damage or 0)
        new_damage = max(0, current - amount)
        obj.state.damage = new_damage
        # Mirror onto player.life for Flagship targets.
        if "Flagship" in obj.characteristics.subtypes:
            player = st.players.get(obj.controller)
            if player is not None:
                toughness = int(obj.characteristics.toughness or 0)
                player.life = max(0, toughness - new_damage)
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(),
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_damage_remove_filter,
        handler=_damage_remove_handler,
        duration="forever",
    ))

    # ------------------------------------------------------------------
    # (7) Brace — Brace for Impact's BRACE_COUNTER counters on a Vessel
    # prevent that much damage this turn. At PREVENT, after every TRANSFORM
    # (the depth modifier among them), so they take off the damage dealt.
    # The Surface phase's end removes what is left.
    # ------------------------------------------------------------------
    def _brace_filter(event: Event, st: GameState) -> bool:
        if st.game_mode != "depths" or event.type != EventType.DAMAGE:
            return False
        obj = st.objects.get(event.payload.get("target"))
        return obj is not None and obj.state.counters.get(BRACE_COUNTER, 0) > 0

    def _brace_handler(event: Event, st: GameState) -> InterceptorResult:
        obj = st.objects[event.payload["target"]]
        amount = max(0, int(event.payload.get("amount", 0) or 0))
        absorbed = min(amount, obj.state.counters[BRACE_COUNTER])
        obj.state.counters[BRACE_COUNTER] -= absorbed
        if absorbed == amount:
            return InterceptorResult(action=InterceptorAction.PREVENT)
        event.payload["amount"] = amount - absorbed
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id="depths-system:brace",
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.PREVENT,
        filter=_brace_filter,
        handler=_brace_handler,
        duration="forever",
    ))

    def _brace_ends_handler(event: Event, st: GameState) -> InterceptorResult:
        for obj in st.objects.values():
            if obj.state.counters.get(BRACE_COUNTER):
                obj.state.counters[BRACE_COUNTER] = 0
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id="depths-system:brace-ends",
        source="DEPTHS_SYSTEM",
        controller="SYSTEM",
        priority=InterceptorPriority.REACT,
        filter=_decay_filter,
        handler=_brace_ends_handler,
        duration="forever",
    ))


# =============================================================================
# Mode Adapter
# =============================================================================

def _import_mode_adapter():
    """Lazy import to break the mode_adapter <-> depths circular dependency."""
    from .mode_adapter import GameModeAdapter
    return GameModeAdapter


def _depths_mode_adapter_class():
    """Build the DepthsModeAdapter class lazily so mode_adapter can register it."""
    Base = _import_mode_adapter()

    class DepthsModeAdapter(Base):
        """
        Game-mode adapter for the Depths submarine card game.

        ``game.combat_manager`` is a ``DepthsCombatManager``, the one the
        turn's combat runs on (``depths_actions``).

        Hooks overridden:
          - hand_size_limit -> 8 (Surface phase discard-to)
          - life_cap        -> FLAGSHIP_HULL (the Flagship is the life total)
          - default_max_hand_size -> HAND_SIZE_LIMIT
          - create_mana_system    -> DepthsChargeSystem
          - create_combat_manager -> DepthsCombatManager
          - register_system_interceptors -> install mine + decay + resupply
          - post_creature_damage_destroy_check -> sink Vessels at hull == 0
          - apply_player_damage   -> route into Flagship hull damage
          - check_loss            -> Flagship sunk, or no Vessel but the Flagship left (fleet wipe)

        Hooks intentionally NOT overridden:
          - clear_damage_on_cleanup defaults — but Depths damage *persists*,
            so the turn manager must not clear damage. We install no
            cleanup-step heal hook. (The game-wide
            ``state.clear_damage_on_cleanup`` flag is the canonical
            switch; Game(`mode='depths'`) callers should pass
            ``clear_damage_on_cleanup=False``. We also flip it here in
            ``register_system_interceptors`` for safety.)
        """
        mode: str = "depths"

        # --- Caps / hand size -----------------------------------------

        def hand_size_limit(self, player, state):
            return HAND_SIZE_LIMIT

        def default_max_hand_size(self):
            return HAND_SIZE_LIMIT

        def life_cap(self, player, state):
            return FLAGSHIP_HULL

        # --- Mana / charge system ------------------------------------

        def create_mana_system(self, state):
            return DepthsChargeSystem(state)

        # --- Combat and turn factories --------------------------------

        def create_combat_manager(self, state):
            from .depths_combat import DepthsCombatManager
            return DepthsCombatManager()

        def create_turn_manager(self, state):
            from .depths_turn import DepthsTurnManager
            return DepthsTurnManager(state)

        # --- Setup hooks ----------------------------------------------

        async def setup_starting_hands(self, game, player_ids):
            # setup_depths_player has already drawn the opening hand;
            # bypass MTG's London Mulligan loop.
            return True

        # --- Damage routing -------------------------------------------

        def apply_player_damage(self, player, amount, state):
            """
            Route player-targeted damage onto the Flagship's hull.

            Depths has no separate player life pool — the Flagship IS the
            life total. So damage targeting the player_id is redirected
            onto the Flagship object's ``state.damage`` while also
            decrementing ``player.life`` for downstream UI/SBA reads.
            """
            damage = max(0, int(amount or 0))
            flagship = get_flagship(player.id, state)
            if flagship is not None:
                flagship.state.damage += damage
                flagship.state.last_damage_source = None
            player.life = max(0, player.life - damage)
            return 0

        def post_creature_damage_destroy_check(self, obj, event, state):
            """
            Sink Vessels at hull == 0. Hull is stored on
            ``characteristics.toughness`` and damage on
            ``state.damage`` — same shape as MTG creature SBA.
            """
            if not is_vessel(obj):
                return []
            toughness = obj.characteristics.toughness
            if toughness is None:
                return []
            if obj.state.damage >= int(toughness):
                return [Event(
                    type=EventType.OBJECT_DESTROYED,
                    payload={"object_id": obj.id, "reason": "vessel_sunk"},
                    source=event.source,
                    controller=event.controller,
                )]
            return []

        # --- Win / loss check -----------------------------------------

        def check_loss(self, player, state):
            """
            A Depths player loses when:
              - Their Flagship's hull is 0 (Flagship sunk), OR
              - They have no Vessel in play, in hand or in the library,
                the Flagship not counted (fleet wipe).
            Drawing from an empty library is the base adapter's loss.
            """
            flagship = get_flagship(player.id, state)
            if flagship is None:
                # Flagship has been destroyed (or never existed).
                return True
            toughness = flagship.characteristics.toughness or FLAGSHIP_HULL
            if flagship.state.damage >= int(toughness):
                return True
            if count_vessels(player.id, state) == 0:
                return True
            return False

        # --- System interceptors -------------------------------------

        def register_system_interceptors(self, game):
            # Install Depths-specific interceptors AND flip the global
            # cleanup-damage flag off — sub damage persists across turns.
            game.state.clear_damage_on_cleanup = False
            _install_depths_system_interceptors(game)

        # --- Server / AI registration --------------------------------

        def register_ai_player(self, game, player_id):
            if hasattr(game.turn_manager, "set_ai_player"):
                game.turn_manager.set_ai_player(player_id)

    return DepthsModeAdapter
