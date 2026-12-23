"""
Depths AI Adapter — DepthsAIAdapter

Heuristic AI for the submarine-fleet engine. Two policies, ``easy`` and
``medium``, share one legal-move generator. ``hard`` plays the medium policy
until the new bot (DEP-10) replaces this adapter.

The adapter is **stateless** between calls apart from a per-turn action
counter and the defender's recent Flagship hull history. The turn manager
(``src/engine/depths_turn.py``) calls one method per phase:

  * ``choose_maneuver_action(state, player_id) -> ManeuverAction``
        (loop until ``Done``)
  * ``choose_regroup_action(state, player_id) -> ManeuverAction``
        (the second main phase, its own loop until ``Done``)
  * ``choose_attackers(state, player_id) -> list[AttackerSpec]``
  * ``choose_detections(state, defender_id, attackers) -> dict[str,int]``
  * ``choose_interceptors(state, defender_id, detected) -> list[BlockerSpec]``

Medium saves for the Vessel in hand its 1.5 deploy ratio skips (Black Demon
X-7, Fleet Admiral Yamamoto): its Maneuver rules see the pools without that
Vessel's charges, across turns, and its Regroup deploys the Vessel once they
are banked, else plays the Maneuver rules.

No LLM hooks, no search.
"""

from __future__ import annotations

import random
from contextlib import contextmanager
from dataclasses import dataclass
from typing import Any, Iterator, Optional, TYPE_CHECKING

from src.engine.depths import (
    DepthBand,
    DepthsChargeSystem,
    depth_difference,
    detection_cost as band_detection_cost,
    get_flagship,
    is_vessel,
    parse_charge_cost,
)
from src.engine.depths_combat import (
    DEFAULT_INTERCEPT_RANGE,
    REACH_INTERCEPT_RANGE,
    AttackerSpec,
    BlockerSpec,
    can_intercept,
    detection_cost,
    is_detected,
    legal_targets_for,
)
from src.engine.queries import has_ability
from src.engine.types import CardType, GameState

if TYPE_CHECKING:
    from src.engine.types import GameObject, Player


# =============================================================================
# Maneuver action descriptors
# =============================================================================
#
# The action verbs the AI returns from ``choose_maneuver_action``. The turn
# manager's ``_normalise_action`` turns each into its action dict.
# =============================================================================

@dataclass
class DeployVessel:
    """Play a Vessel from hand (engine pays cost, defaults band to SURFACE)."""
    card_id: str


@dataclass
class Dive:
    """Move a Vessel one band deeper (costs 1 Sonar Charge per design §4)."""
    vessel_id: str


@dataclass
class SurfaceVessel:
    """Move a Vessel one band shallower (free per design §4)."""
    vessel_id: str


@dataclass
class LayMine:
    """Place a Mine card from hand at a chosen depth band."""
    card_id: str
    depth_band: DepthBand


@dataclass
class AttachCrew:
    """Attach a Crew card from hand onto a friendly Vessel."""
    crew_id: str
    vessel_id: str


@dataclass
class AttachWeapon:
    """Attach a Weapon card from hand onto a friendly Vessel."""
    weapon_id: str
    vessel_id: str


@dataclass
class CastAction:
    """Play an Action (INSTANT-typed) card. Engine resolves the spell."""
    card_id: str
    target: Optional[str] = None


@dataclass
class ActivateAbility:
    """Activate an indexed ability on a permanent (Vessel / Weapon / Crew)."""
    vessel_id: str
    ability_idx: int
    target: Optional[str] = None


@dataclass
class Done:
    """No more actions this maneuver phase. Turn manager moves on."""
    pass


# Sum type the turn manager pattern-matches on.
ManeuverAction = Any  # one of the dataclasses above


# =============================================================================
# Heuristic constants (cite design doc §8)
# =============================================================================

# Easy deploys a Vessel whenever it has fewer than this many on the board.
EASY_VESSEL_FLOOR = 3

# Medium deploys only a Vessel whose (power + hull) / cost is at least this.
MEDIUM_DEPLOY_VALUE_RATIO = 1.5

# Medium dives only a Vessel with at least this much power.
MEDIUM_DIVE_POWER_THRESHOLD = 3

# Medium detects when an attack would leave its Flagship with less hull than this.
MEDIUM_FLAGSHIP_LETHAL_BUFFER = 3

# How many past turns of Flagship hull Medium remembers to spot a chip stream.
MEDIUM_RECENT_DAMAGE_WINDOW = 4

# Flagship hull lost within that window that counts as a chip stream.
MEDIUM_RECENT_DAMAGE_TRIGGER = 4

# Attackers Medium detects regardless of the projection while a chip stream runs.
MEDIUM_CHIP_FORCE_DETECT = 2

# Least expected damage for which Medium attacks the opposing Flagship.
MEDIUM_MIN_ATTACK_DAMAGE = 2

# Most Sonar Medium spends on detection in one turn (doubled near lethal).
MEDIUM_MAX_DETECT_PER_TURN = 3

# Most actions a bot takes in one main phase (Maneuver or Regroup).
MAX_ACTIONS_PER_PHASE = 30


# =============================================================================
# Helpers
# =============================================================================

def _other_player(state: GameState, player_id: str) -> Optional[str]:
    return next((pid for pid in state.players if pid != player_id), None)


def _hand_zone(state: GameState, player_id: str) -> Optional[Any]:
    return state.zones.get(f"hand_{player_id}")


def _battlefield(state: GameState) -> Optional[Any]:
    return state.zones.get("battlefield")


def _hand_cards(state: GameState, player_id: str) -> list['GameObject']:
    zone = _hand_zone(state, player_id)
    if not zone:
        return []
    out: list['GameObject'] = []
    for oid in zone.objects:
        obj = state.objects.get(oid)
        if obj is not None:
            out.append(obj)
    return out


def _own_vessels(state: GameState, player_id: str) -> list['GameObject']:
    bf = _battlefield(state)
    if not bf:
        return []
    return [
        obj for oid in bf.objects
        if (obj := state.objects.get(oid)) is not None
        and obj.controller == player_id
        and is_vessel(obj)
    ]


def _opp_vessels(state: GameState, player_id: str) -> list['GameObject']:
    opp = _other_player(state, player_id)
    if opp is None:
        return []
    return _own_vessels(state, opp)


def _opp_mines(state: GameState, player_id: str) -> list['GameObject']:
    opp = _other_player(state, player_id)
    if opp is None:
        return []
    bf = _battlefield(state)
    if not bf:
        return []
    return [
        obj for oid in bf.objects
        if (obj := state.objects.get(oid)) is not None
        and obj.controller == opp
        and CardType.DEPTHS_MINE in obj.characteristics.types
    ]


def _power(obj: 'GameObject', state: Optional[GameState] = None) -> int:
    """Effective power. When ``state`` is supplied, applies runtime
    modifiers (PT_MODIFICATION events from ``cast_effect_fn`` actions
    like Saturation Strike, +1/+1 counters, lord auras, etc.) by routing
    through ``src.engine.queries.get_power``. When ``state`` is omitted,
    returns the printed value — preserves the legacy behaviour for
    callsites that don't care about pumps (deploy heuristics).
    """
    if state is not None:
        try:
            from src.engine.queries import get_power as _query_get_power
            return int(_query_get_power(obj, state))
        except Exception:
            pass
    return int(obj.characteristics.power or 0)


def _hull(obj: 'GameObject') -> int:
    """Effective hull (toughness - damage). Negative is clamped to 0."""
    base = obj.characteristics.toughness
    if base is None:
        return 0
    remaining = int(base) - int(getattr(obj.state, "damage", 0))
    return max(0, remaining)


def _cost_total(card: 'GameObject') -> int:
    return max(1, parse_charge_cost(card.characteristics.mana_cost).total_fixed)


def _value_ratio(card: 'GameObject') -> float:
    """``(power + hull) / cost`` per §8 Medium deployment heuristic."""
    cost = _cost_total(card)
    pt = (card.characteristics.power or 0) + (card.characteristics.toughness or 0)
    return float(pt) / float(cost)


def _depth_modifier_damage(attacker: 'GameObject', target: 'GameObject',
                           state: Optional[GameState] = None) -> int:
    """
    Damage after the depth-band modifier (§5: −1 per band of separation,
    min 1). ``homing`` keyword ignores the modifier.

    When ``state`` is supplied, projects the EFFECTIVE power including
    runtime PT modifiers (e.g. Saturation Strike's +2 EOT pump). The AI
    defense path (``_medium_detections`` / ``_medium_interceptors``)
    threads state through so a pumped attacker isn't undercounted as the
    printed value. Iter 2 lesson: without this, defender stays asleep
    while a 9-damage alpha lands unintercepted.
    """
    base = _power(attacker, state)
    if "homing" in attacker.characteristics.keywords:
        return base
    a_band = attacker.state.depth_band
    t_band = target.state.depth_band
    if a_band is None or t_band is None:
        return base
    sep = depth_difference(a_band, t_band)
    return max(1, base - int(sep))


def _is_ready_to_attack(obj: 'GameObject') -> bool:
    state = obj.state
    if getattr(state, "tapped", False):
        return False
    if getattr(state, "summoning_sickness", False):
        return False
    if "Flagship" in obj.characteristics.subtypes:
        return False
    return True


def _flagship_buffer(state: GameState, player_id: str) -> int:
    """Remaining hull headroom on the Flagship (used by Medium detection)."""
    fs = get_flagship(player_id, state)
    if fs is None:
        return 0
    return _hull(fs)


# ---------------------------------------------------------------------------
# Crew / Weapon / Mine / ActivateAbility helpers
# ---------------------------------------------------------------------------

def _is_unattached_vessel(vessel: 'GameObject') -> bool:
    """A Vessel is "un-attached" when it has no Crew/Weapon attached to it."""
    attachments = getattr(vessel.state, "attachments", None) or []
    return len(attachments) == 0


def _is_engaged(vessel: 'GameObject') -> bool:
    """Engaged = currently taking damage or about to attack (proxy: tapped or
    has hull damage). Used for Crew-attach prioritisation per the design doc:
    'prefer attaching to a Vessel that's currently engaged'."""
    if int(getattr(vessel.state, "damage", 0)) > 0:
        return True
    # Vessels declared as attackers get tapped during the engagement step.
    if getattr(vessel.state, "tapped", False):
        return True
    return False


def _has_attachable_host(state: GameState, player_id: str) -> bool:
    """Player controls at least one non-Flagship Vessel."""
    for v in _own_vessels(state, player_id):
        if "Flagship" not in v.characteristics.subtypes:
            return True
    return False


def _own_mines(state: GameState, player_id: str) -> list['GameObject']:
    """Mines on the battlefield controlled by ``player_id``."""
    bf = _battlefield(state)
    if not bf:
        return []
    return [
        obj for oid in bf.objects
        if (obj := state.objects.get(oid)) is not None
        and obj.controller == player_id
        and CardType.DEPTHS_MINE in obj.characteristics.types
    ]


def _ability_can_activate(ability, vessel: 'GameObject', state: GameState) -> bool:
    """True if this activated ability can be activated this turn.

    Reads what ``depths.activate_ability`` refuses on: a once-per-turn ability
    whose ``last_activation_turn`` is this turn, and an Exhaust (once-per-game)
    ability whose ``once_per_game_used`` is set.
    """
    if ability is None:
        return False
    if getattr(ability, "once_per_game", False) or getattr(ability, "is_exhaust", False):
        if getattr(ability, "once_per_game_used", False):
            return False
    # Once-per-turn guard: compare against state.turn_number.
    if getattr(ability, "once_per_turn", False):
        last = getattr(ability, "last_activation_turn", -1)
        try:
            if int(last) == int(getattr(state, "turn_number", 0)):
                return False
        except Exception:
            pass
    # own-turn-only guard (applies to most depths abilities).
    if getattr(ability, "own_turn_only", False):
        active_pid = getattr(state, "active_player_id", None)
        if active_pid and active_pid != vessel.controller:
            return False
    # Pre-condition (rare on depths cards).
    pre = getattr(ability, "precondition_fn", None)
    if callable(pre):
        try:
            if not pre(vessel, state):
                return False
        except Exception:
            return False
    return True


def _ability_cost(ability) -> Optional[str]:
    """Return the cost string for an activated ability — handles both the dict
    descriptor shape (legacy) and the ``ActivatedAbility`` dataclass shape."""
    if ability is None:
        return None
    if isinstance(ability, dict):
        return ability.get("cost") or ability.get("cost_text")
    return getattr(ability, "cost_text", None) or getattr(ability, "cost", None)


def _ability_emits_damage(ability) -> bool:
    """Heuristic: True if the ability's description mentions damage / 'deal X'.
    The effect_fn signature doesn't expose a clean 'this is removal' flag, so
    we sniff the text. Used to bias the Medium activation picker."""
    if ability is None:
        return False
    desc = ""
    if isinstance(ability, dict):
        desc = str(ability.get("description") or ability.get("text") or "")
    else:
        desc = str(getattr(ability, "description", "") or "")
    desc = desc.lower()
    return any(tok in desc for tok in ("deal", "damage", "destroy", "kill"))


def _ability_is_utility_draw(ability) -> bool:
    if ability is None:
        return False
    desc = ""
    if isinstance(ability, dict):
        desc = str(ability.get("description") or ability.get("text") or "")
    else:
        desc = str(getattr(ability, "description", "") or "")
    desc = desc.lower()
    return any(tok in desc for tok in ("draw", "untap", "gain", "scry"))


# =============================================================================
# DepthsAIAdapter
# =============================================================================

class DepthsAIAdapter:
    """
    Heuristic adapter — see ``docs/games/depths.md`` §8.

    :param difficulty: ``"easy"`` or ``"medium"``; ``"hard"`` and anything
        else play medium
    :param rng: the ``random.Random`` easy draws its choices from; with none,
        ``random.Random(0)``, a fixed stream, so a seeded game replays. Medium
        never draws on it.
    """

    def __init__(self, difficulty: str = "medium", rng: Optional[random.Random] = None):
        # Hard has no policy of its own until DEP-10's bot: it plays medium.
        self.difficulty = "easy" if (difficulty or "").lower() == "easy" else "medium"
        self.rng = rng if rng is not None else random.Random(0)
        # Calls per main phase, keyed by (player_id, turn_number, phase): the
        # turn manager calls the adapter once per action, and a phase ends
        # after MAX_ACTIONS_PER_PHASE, so a cheap repeatable ability cannot
        # drag one out.
        self._action_counter: dict[tuple[str, int, str], int] = {}
        # iter-5 cumulative-damage tracker: {defender_id: [(turn, hull_remaining), ...]}.
        # Updated on each _medium_detections call. Entries past the window are pruned.
        self._flagship_hull_history: dict[str, list[tuple[int, int]]] = {}

    # ─── Per-phase action cap ──────────────────────────────────────

    def _note_action_call(self, state: GameState, player_id: str, phase: str) -> bool:
        """Count one call of ``phase`` ("maneuver" or "regroup") this turn and
        return False once the phase has had ``MAX_ACTIONS_PER_PHASE``, which
        ends it with ``Done()``.
        """
        turn = int(getattr(state, "turn_number", 0) or 0)
        key = (player_id, turn, phase)
        # Garbage-collect older counters so the dict doesn't grow forever.
        stale = [k for k in self._action_counter if k[1] < turn - 1]
        for k in stale:
            self._action_counter.pop(k, None)
        count = self._action_counter.get(key, 0) + 1
        self._action_counter[key] = count
        return count <= MAX_ACTIONS_PER_PHASE

    # ─── Maneuver loop dispatch ────────────────────────────────────

    def choose_maneuver_action(self, state: GameState, player_id: str) -> ManeuverAction:
        """
        Return one ``ManeuverAction`` to perform. The turn manager calls
        this in a loop until ``Done`` is returned. Both policies end the
        loop with ``Done`` once they have nothing useful to do.
        """
        if self.difficulty == "easy":
            return self._easy_maneuver(state, player_id, "maneuver")
        return self._medium_maneuver(state, player_id, "maneuver")

    def choose_regroup_action(self, state: GameState, player_id: str) -> ManeuverAction:
        """One action of the second main phase, which has its own cap of
        ``MAX_ACTIONS_PER_PHASE``. Easy plays its Maneuver policy; medium (and
        hard) deploys the Vessel its Maneuver saved for once it is affordable,
        else plays its Maneuver rules (``_medium_regroup``)."""
        if self.difficulty == "easy":
            return self._easy_maneuver(state, player_id, "regroup")
        return self._medium_regroup(state, player_id)

    # ─── Combat dispatch ───────────────────────────────────────────

    def choose_attackers(self, state: GameState, player_id: str) -> list[AttackerSpec]:
        """Pick which Vessels attack this engagement and what they target."""
        if self.difficulty == "easy":
            return self._easy_attackers(state, player_id)
        return self._medium_attackers(state, player_id)

    def choose_detections(self, state: GameState, defender_id: str,
                          attackers: list[AttackerSpec]) -> dict[str, int]:
        """
        Decide how much Sonar to spend trying to detect each incoming
        attacker. Returns ``{attacker_id: sonar_spent}``. Spending exactly
        the detection cost detects that attacker; 0 means "don't bother".
        """
        if not attackers:
            return {}
        if self.difficulty == "easy":
            return self._easy_detections(state, defender_id, attackers)
        return self._medium_detections(state, defender_id, attackers)

    def choose_interceptors(self, state: GameState, defender_id: str,
                            detected_attackers: list[AttackerSpec]) -> list[BlockerSpec]:
        """
        Assign 1:1 interceptor blockers. Only detected attackers are
        legal targets (per §5). Returns an empty list if no Vessel
        wants to (or can) intercept.
        """
        if not detected_attackers:
            return []
        if self.difficulty == "easy":
            return self._easy_interceptors(state, defender_id, detected_attackers)
        return self._medium_interceptors(state, defender_id, detected_attackers)

    # ==========================================================================
    # EASY tier — random with two safety floors (§8 Easy)
    # ==========================================================================

    def _easy_maneuver(self, state: GameState, player_id: str, phase: str) -> ManeuverAction:
        player = state.players.get(player_id)
        if player is None:
            return Done()
        if not self._note_action_call(state, player_id, phase):
            return Done()

        own_vessels = _own_vessels(state, player_id)
        hand = _hand_cards(state, player_id)
        charges = DepthsChargeSystem(state)

        # Floor 1 (§8 Easy): always deploy a Vessel if board < 3 friendly
        # Vessels and we can afford one. Pick uniformly at random among
        # affordable Vessels.
        if len(own_vessels) < EASY_VESSEL_FLOOR:
            affordable_vessels = [
                c for c in hand
                if CardType.DEPTHS_VESSEL in c.characteristics.types
                and charges.can_pay(player_id, c.characteristics.mana_cost)
            ]
            if affordable_vessels:
                pick = self.rng.choice(affordable_vessels)
                return DeployVessel(card_id=pick.id)

        # All other actions: weighted-random over the legal-action grab bag.
        legal = self._enumerate_legal_actions(state, player_id)
        if not legal:
            return Done()
        # 25% chance to stop early so Easy doesn't drain its hand every
        # turn — keeps the tutorial opponent feeling sloppy on purpose.
        if self.rng.random() < 0.25:
            return Done()
        return self.rng.choice(legal)

    def _easy_attackers(self, state: GameState, player_id: str) -> list[AttackerSpec]:
        opp = _other_player(state, player_id)
        if opp is None:
            return []
        attackers: list[AttackerSpec] = []
        ready = [v for v in _own_vessels(state, player_id) if _is_ready_to_attack(v)]

        for vessel in ready:
            if self.rng.random() < 0.4:
                # Skip ~40% — Easy doesn't always swing.
                continue
            target_ids = legal_targets_for(vessel, state)
            if not target_ids:
                continue
            target_id = self.rng.choice(target_ids)
            target = state.objects.get(target_id)

            # Safety floor 2 (§8 Easy): one-step lookahead — don't attack
            # into a known-lethal interceptor at the same band.
            if target is not None and _would_die_to_lethal_interceptor(
                state, vessel, target, opp
            ):
                continue

            band = vessel.state.depth_band or DepthBand.SURFACE
            attackers.append(AttackerSpec(
                vessel_id=vessel.id,
                target_id=target_id,
                firing_depth_band=band,
            ))
        return attackers

    def _easy_detections(self, state: GameState, defender_id: str,
                         attackers: list[AttackerSpec]) -> dict[str, int]:
        player = state.players.get(defender_id)
        if player is None:
            return {}
        budget = int(getattr(player, "sc", 0))
        out: dict[str, int] = {}
        order = list(attackers)
        self.rng.shuffle(order)
        for spec in order:
            if budget <= 0:
                break
            attacker = state.objects.get(spec.vessel_id)
            if attacker is None or is_detected(attacker):
                continue
            cost = detection_cost(attacker, state)
            # Easy: 50/50 whether to actually spend.
            if self.rng.random() < 0.5 and cost <= budget:
                out[spec.vessel_id] = cost
                budget -= cost
        return out

    def _easy_interceptors(self, state: GameState, defender_id: str,
                           detected: list[AttackerSpec]) -> list[BlockerSpec]:
        ready = [v for v in _own_vessels(state, defender_id) if _is_ready_to_attack(v)]
        if not ready:
            return []
        assignments: list[BlockerSpec] = []
        used: set[str] = set()
        order = list(detected)
        self.rng.shuffle(order)
        for spec in order:
            if state.objects.get(spec.vessel_id) is None:
                continue
            candidates = [
                v for v in ready
                if v.id not in used and can_intercept(v, spec, state)
            ]
            if not candidates:
                continue
            blocker = self.rng.choice(candidates)
            used.add(blocker.id)
            assignments.append(BlockerSpec(interceptor_id=blocker.id, attacker_id=spec.vessel_id))
        return assignments

    # ==========================================================================
    # MEDIUM tier — greedy heuristic, no lookahead (§8 Medium)
    # ==========================================================================

    def _medium_maneuver(self, state: GameState, player_id: str, phase: str) -> ManeuverAction:
        """One action of a main phase by the Maneuver rules, in order, out of
        the pools above the kept body's charges.

        The kept body (``_kept_body``) is the Vessel in hand the 1.5 ratio
        skips; Regroup deploys it once its cost is banked. The rules read the
        pools from the player, so for this call each pool is lowered by the
        body's fixed cost in it: no rule spends those charges, this turn or a
        later one. A hybrid or X part of its cost is not kept.
        """
        player = state.players.get(player_id)
        if player is None:
            return Done()

        # The phase's cap (the turn manager's own loop stops at 200).
        if not self._note_action_call(state, player_id, phase):
            return Done()

        body = _kept_body(state, player_id)
        cost = parse_charge_cost(body.characteristics.mana_cost if body is not None else None)
        with _withheld(player, tc=cost.torpedo, sc=cost.sonar):
            hand = _hand_cards(state, player_id)
            own_vessels = _own_vessels(state, player_id)

            # 1. Deploy the best-value affordable Vessel (§8: ratio > 1.5).
            deploy = self._medium_pick_deploy(state, hand, player)
            if deploy is not None:
                return deploy

            # 1b. Cast a Doctrine (persistent global enchantment) — earlier is
            #     better since the effect compounds across remaining turns.
            doctrine = self._medium_pick_doctrine(state, hand, player_id, player)
            if doctrine is not None:
                return doctrine

            # 2. Lay a Mine — best done early so it's actively defending. Highest
            #    impact when the opponent has surface vessels (PERISCOPE) or is
            #    mid-board (MID).
            mine = self._medium_pick_mine(state, hand, player_id, player)
            if mine is not None:
                return mine

            # 3. Attach Crew/Weapon to a friendly Vessel that benefits.
            attach = self._medium_pick_attach(state, hand, own_vessels, player)
            if attach is not None:
                return attach

            # 4. Surface a Vessel under threat OR for a profitable strike (§8).
            surface = self._medium_pick_surface(state, player_id, own_vessels)
            if surface is not None:
                return surface

            # 5. Dive an undetected, beefy Vessel (power >= 3) toward DEEP (§8).
            dive = self._medium_pick_dive(state, player, own_vessels)
            if dive is not None:
                return dive

            # 6. Activate a payable ability (damage > untap/draw > other).
            activate = self._medium_pick_activate(state, player_id, own_vessels)
            if activate is not None:
                return activate

            # 7. Cast an Action card with a sensible target.
            action = self._medium_pick_action(state, hand, player_id, player)
            if action is not None:
                return action

            return Done()

    def _medium_regroup(self, state: GameState, player_id: str) -> ManeuverAction:
        """Regroup: deploy the kept body once it is affordable, else the
        Maneuver rules, which keep its charges; then Done.

        No action spends the Sonar ``_regroup_sonar_reserve`` keeps back to
        detect the opponent's biggest attacker next turn: for this call the
        player's Sonar is lowered by it, and the kept body is affordable only
        from what is above it.
        """
        player = state.players.get(player_id)
        if player is None:
            return Done()
        with _withheld(player, sc=_regroup_sonar_reserve(state, player_id)):
            body = _kept_body(state, player_id)
            if body is not None and DepthsChargeSystem(state).can_pay(player_id, body.characteristics.mana_cost):
                if not self._note_action_call(state, player_id, "regroup"):
                    return Done()
                return DeployVessel(card_id=body.id)
            return self._medium_maneuver(state, player_id, "regroup")

    def _medium_pick_deploy(self, state: GameState, hand: list['GameObject'],
                            player: 'Player') -> Optional[DeployVessel]:
        charges = DepthsChargeSystem(state)
        candidates: list[tuple[float, 'GameObject']] = []
        for card in hand:
            if CardType.DEPTHS_VESSEL not in card.characteristics.types:
                continue
            if not charges.can_pay(player.id, card.characteristics.mana_cost):
                continue
            ratio = _value_ratio(card)
            # §8 Medium: prefer vessels above the 1.5 threshold.
            if ratio < MEDIUM_DEPLOY_VALUE_RATIO:
                continue
            candidates.append((ratio, card))
        if not candidates:
            return None
        candidates.sort(key=lambda x: x[0], reverse=True)
        return DeployVessel(card_id=candidates[0][1].id)

    def _medium_pick_surface(self, state: GameState, player_id: str,
                             own_vessels: list['GameObject']) -> Optional[SurfaceVessel]:
        """Surface for one of two reasons (§8):

        (a) Escape: a Vessel sits at a depth band that holds an opposing Mine.
        (b) Profitable strike: the Vessel is below SURFACE, has power that
            (after the depth-modifier penalty) would deal more damage to the
            opposing Flagship from a shallower band than its current band.

        Vessels with the ``bottom_crawler`` keyword are explicitly skipped —
        they WANT to be deep (per the design doc keyword definition).
        """
        # (a) Escape from opposing Mines (free move, always safe).
        opp_mine_bands = {
            mine.state.depth_band for mine in _opp_mines(state, player_id)
            if mine.state.depth_band is not None
        }
        if opp_mine_bands:
            for vessel in own_vessels:
                if "Flagship" in vessel.characteristics.subtypes:
                    continue
                if "bottom_crawler" in vessel.characteristics.keywords:
                    continue
                band = vessel.state.depth_band
                if band in opp_mine_bands and band != DepthBand.SURFACE:
                    return SurfaceVessel(vessel_id=vessel.id)

        # (b) Profitable surface→strike sequence. We surface ONLY if:
        #   - the vessel is currently at MID/DEEP/CRUSH (not PERISCOPE — the
        #     Flagship sits there, so the depth penalty against Flagship is 0
        #     from PERISCOPE already).
        #   - shallower band yields strictly more depth-modifier damage to
        #     the opposing Flagship.
        opp = _other_player(state, player_id)
        opp_flagship = get_flagship(opp, state) if opp else None
        if opp_flagship is None:
            return None
        flagship_band = opp_flagship.state.depth_band or DepthBand.PERISCOPE
        for vessel in own_vessels:
            if "Flagship" in vessel.characteristics.subtypes:
                continue
            if "bottom_crawler" in vessel.characteristics.keywords:
                continue
            if "homing" in vessel.characteristics.keywords:
                # Homing ignores the depth penalty — surfacing buys nothing.
                continue
            band = vessel.state.depth_band
            if band is None or band == DepthBand.SURFACE:
                continue
            try:
                if int(band.value) <= int(DepthBand.PERISCOPE.value):
                    continue
            except Exception:
                continue
            # Compare current vs one-band-shallower expected damage.
            current_dmg = max(1, _power(vessel) - depth_difference(band, flagship_band))
            shallower_band = DepthBand(int(band.value) - 1)
            new_dmg = max(1, _power(vessel) - depth_difference(shallower_band, flagship_band))
            # Require at least one extra damage AND the vessel must be
            # tactically useful (not a blocker we want to keep deep).
            if new_dmg > current_dmg and _power(vessel) >= 2 and _is_ready_to_attack(vessel):
                return SurfaceVessel(vessel_id=vessel.id)
        return None

    def _medium_pick_dive(self, state: GameState, player: 'Player',
                          own_vessels: list['GameObject']) -> Optional[Dive]:
        """Dive an undetected Vessel for stealth — but only when it actually helps.

        Diving past the opposing Flagship's depth costs the vessel 1 attack
        damage per band of separation (depth-modifier rule §5) without any
        compensating stealth benefit, since detection cost flattens at MID.
        Without this guard, the picker dives PERISCOPE→MID and the surface
        picker promptly surfaces back, burning 1 Sonar/turn forever.
        """
        if int(getattr(player, "sc", 0)) < 1:
            return None
        # Optimal attack depth = opposing flagship's band (default PERISCOPE).
        opp = _other_player(state, getattr(player, "id", None))
        opp_flag = get_flagship(opp, state) if opp else None
        flagship_band = (
            opp_flag.state.depth_band if (opp_flag and opp_flag.state.depth_band)
            else DepthBand.PERISCOPE
        )
        flagship_v = int(flagship_band.value)
        for vessel in own_vessels:
            if "Flagship" in vessel.characteristics.subtypes:
                continue
            if is_detected(vessel):
                continue
            if _power(vessel) < MEDIUM_DIVE_POWER_THRESHOLD:
                continue
            band = vessel.state.depth_band
            if band is None:
                continue
            try:
                # Already at max depth (DEEP per §4 — CRUSH is implosion).
                if int(band.value) >= int(DepthBand.DEEP.value):
                    continue
                # Don't dive past the flagship band — losing attack damage
                # for no stealth gain. (Detection cost flattens MID==PERISCOPE.)
                if int(band.value) >= flagship_v:
                    continue
            except Exception:
                continue
            return Dive(vessel_id=vessel.id)
        return None

    def _medium_pick_attach(self, state: GameState, hand: list['GameObject'],
                            own_vessels: list['GameObject'],
                            player: 'Player') -> Optional[ManeuverAction]:
        """Attach a Crew/Weapon from hand to the best un-attached host.

        Heuristic (per ai-extension prompt):
          - Skip if the player has no non-Flagship Vessel.
          - Prefer un-attached Vessels (don't double-stack a single host).
          - For Crew with a power_mod or toughness_mod, prefer engaged
            Vessels (taking damage or already attacking) so the boost
            actually matters this turn.
          - Always pick the highest-power un-attached host as a fallback.
          - Skip if cost can't be paid.
        """
        # Find affordable Crew / Weapon cards in hand.
        charges = DepthsChargeSystem(state)
        affordable_crew: list['GameObject'] = []
        affordable_weapons: list['GameObject'] = []
        for card in hand:
            types = card.characteristics.types
            if not charges.can_pay(player.id, card.characteristics.mana_cost):
                continue
            if CardType.DEPTHS_CREW in types:
                affordable_crew.append(card)
            elif CardType.DEPTHS_WEAPON in types:
                affordable_weapons.append(card)
        if not affordable_crew and not affordable_weapons:
            return None

        # Identify candidate hosts (non-Flagship Vessels).
        non_fs = [v for v in own_vessels if "Flagship" not in v.characteristics.subtypes]
        if not non_fs:
            return None

        un_attached = [v for v in non_fs if _is_unattached_vessel(v)]
        host_pool = un_attached or non_fs  # fall back to attached hosts only if all are taken

        # Generic best-power host.
        best_host = max(host_pool, key=lambda v: (_power(v), _hull(v)))

        # For each Crew with stat boosts, prefer an engaged host.
        if affordable_crew:
            engaged = [v for v in host_pool if _is_engaged(v)]
            for crew in affordable_crew:
                # Crew with stat boosts → prefer engaged. Helper detection:
                # a setup function whose card_def text mentions +/- pump.
                cd = getattr(crew, "card_def", None)
                text = ""
                if cd is not None:
                    text = (cd.text or "").lower()
                wants_engaged = any(tok in text for tok in ("+1/", "+2/", "/+1", "/+2", "first strike", "haste"))
                target_host = (
                    max(engaged, key=lambda v: (_power(v), _hull(v)))
                    if (wants_engaged and engaged) else best_host
                )
                return AttachCrew(crew_id=crew.id, vessel_id=target_host.id)

        # Weapons: pick the highest-power un-attached host.
        if affordable_weapons:
            return AttachWeapon(weapon_id=affordable_weapons[0].id, vessel_id=best_host.id)
        return None

    def _medium_pick_mine(self, state: GameState, hand: list['GameObject'],
                          player_id: str, player: 'Player') -> Optional[LayMine]:
        """Lay a Mine where the most opposing Vessels currently sit (or are
        likely to dive to). Defaults per ai-extension prompt:

          - PERISCOPE if the opponent has surface vessels (they'll dive
            through PERISCOPE first).
          - MID otherwise.
          - Cards may carry a ``depths_default_depth`` attribute on
            CardDefinition — honour that as a final fallback.
        """
        opp = _other_player(state, player_id)
        opp_vessels = _opp_vessels(state, player_id) if opp else []

        # Compute opponent vessel distribution by band.
        band_counts: dict['DepthBand', int] = {}
        for v in opp_vessels:
            if v.state.depth_band is not None:
                band_counts[v.state.depth_band] = band_counts.get(v.state.depth_band, 0) + 1

        # Choose the band where opp currently has the most Vessels.
        target_band: Optional['DepthBand'] = None
        if band_counts:
            target_band = max(band_counts.items(), key=lambda x: x[1])[0]
        elif any(v.state.depth_band == DepthBand.SURFACE for v in opp_vessels):
            # Opp has surface vessels → they'll likely dive through PERISCOPE.
            target_band = DepthBand.PERISCOPE
        else:
            # No useful information; default to MID per the prompt.
            target_band = DepthBand.MID

        charges = DepthsChargeSystem(state)
        for card in hand:
            if CardType.DEPTHS_MINE not in card.characteristics.types:
                continue
            if not charges.can_pay(player_id, card.characteristics.mana_cost):
                continue
            # Honour the card's printed default depth as a cheaper fallback
            # when our heuristic is uninformative (no opp vessels visible).
            if not band_counts and not opp_vessels:
                card_default = getattr(getattr(card, "card_def", None),
                                       "depths_default_depth", None)
                if card_default is not None:
                    target_band = card_default
            return LayMine(card_id=card.id, depth_band=target_band)
        return None

    def _medium_pick_activate(self, state: GameState, player_id: str,
                              own_vessels: list['GameObject']) -> Optional[ActivateAbility]:
        """Activate a payable activated ability on a controlled permanent.

        Priority (per ai-extension prompt):
          1. Damage abilities — target the lowest-hull opposing Vessel.
          2. Untap / draw / utility — for tempo.
          3. Other — only if cheap.

        Skips abilities that can't pay their cost, are once-per-turn already
        spent, or are once-per-game and already activated.
        """
        player = state.players.get(player_id)
        if player is None:
            return None

        # Also include Doctrine permanents (controlled enchantments with
        # activated abilities) — Battery Reroute lives there, not on a Vessel.
        bf = _battlefield(state)
        candidates: list['GameObject'] = list(own_vessels)
        if bf is not None:
            for oid in bf.objects:
                obj = state.objects.get(oid)
                if obj is None or obj.controller != player_id or obj in own_vessels:
                    continue
                if getattr(obj.state, "activated_abilities", None):
                    candidates.append(obj)

        # ``depths.activate_ability`` pays ``cost_text`` and runs ``effect_fn``;
        # it refuses a targeted ability given no target, so a damage ability
        # takes one below.

        # Score every legal activation; pick the highest-scoring.
        charges = DepthsChargeSystem(state)
        best: Optional[tuple[float, ActivateAbility]] = None
        opp = _other_player(state, player_id)
        opp_vessels_sorted = (
            sorted(_opp_vessels(state, player_id), key=lambda v: _hull(v))
            if opp else []
        )
        opp_flagship = get_flagship(opp, state) if opp else None

        for src in candidates:
            abilities = getattr(src.state, "activated_abilities", None) or []
            for idx, ability in enumerate(abilities):
                if not _ability_can_activate(ability, src, state):
                    continue
                if not charges.can_pay(player_id, _ability_cost(ability)):
                    continue

                target_id: Optional[str] = None
                score = 0.0
                if _ability_emits_damage(ability):
                    # Target the lowest-hull opposing Vessel; if none, Flagship.
                    pool = [v for v in opp_vessels_sorted if _hull(v) > 0]
                    if pool:
                        target_id = pool[0].id
                    elif opp_flagship is not None:
                        target_id = opp_flagship.id
                    score = 3.0  # damage > everything else
                elif _ability_is_utility_draw(ability):
                    score = 2.0
                else:
                    score = 1.0
                if best is None or score > best[0]:
                    best = (score, ActivateAbility(
                        vessel_id=src.id,
                        ability_idx=idx,
                        target=target_id,
                    ))
        return best[1] if best else None

    def _medium_pick_action(self, state: GameState, hand: list['GameObject'],
                            player_id: str, player: 'Player') -> Optional[CastAction]:
        opp = _other_player(state, player_id)
        charges = DepthsChargeSystem(state)
        for card in hand:
            types = card.characteristics.types
            if CardType.INSTANT not in types and CardType.SORCERY not in types:
                continue
            if not charges.can_pay(player_id, card.characteristics.mana_cost):
                continue
            target = None
            if opp is not None:
                # Default target: highest-power opposing Vessel (a removal-friendly pick).
                opp_vs = sorted(_opp_vessels(state, player_id), key=_power, reverse=True)
                if opp_vs:
                    target = opp_vs[0].id
            return CastAction(card_id=card.id, target=target)
        return None

    def _medium_pick_doctrine(self, state: GameState, hand: list['GameObject'],
                              player_id: str, player: 'Player') -> Optional[CastAction]:
        """Cast a Doctrine (ENCHANTMENT-typed persistent effect) if affordable.

        Doctrines route through the same DEPTHS_CAST_SPELL action as Actions
        (cast_spell handles all three of INSTANT / SORCERY / ENCHANTMENT and
        moves enchantments to BATTLEFIELD). The previous picker filtered out
        ENCHANTMENT, so the AI never deployed any anthem-style Doctrines like
        Wolfpack Doctrine or Iron Discipline.
        """
        charges = DepthsChargeSystem(state)
        for card in hand:
            types = card.characteristics.types
            if CardType.ENCHANTMENT not in types:
                continue
            # Skip non-Doctrine enchantments if any sneak in (defensive).
            if "Doctrine" not in card.characteristics.subtypes:
                continue
            if not charges.can_pay(player_id, card.characteristics.mana_cost):
                continue
            return CastAction(card_id=card.id, target=None)
        return None

    def _medium_attackers(self, state: GameState, player_id: str) -> list[AttackerSpec]:
        opp = _other_player(state, player_id)
        if opp is None:
            return []
        opp_flagship = get_flagship(opp, state)

        ready = [v for v in _own_vessels(state, player_id) if _is_ready_to_attack(v)]
        attackers: list[AttackerSpec] = []
        for vessel in ready:
            target_ids = legal_targets_for(vessel, state)
            if not target_ids:
                continue

            scored: list[tuple[float, str]] = []
            for tid in target_ids:
                target = state.objects.get(tid)
                if target is None:
                    continue
                dmg = _depth_modifier_damage(vessel, target)
                if target is opp_flagship:
                    # §8 Medium: only swing at Flagship if expected damage >= 2.
                    if dmg >= MEDIUM_MIN_ATTACK_DAMAGE:
                        # Bias toward Flagship when it's hurt (closing the game).
                        urgency = 10.0 - float(_hull(opp_flagship))
                        scored.append((dmg * 2.0 + max(0.0, urgency), tid))
                else:
                    # Trade scoring: prefer to sink high-value enemy Vessels.
                    target_value = _power(target) + _hull(target)
                    base_score = 0.0
                    if dmg >= _hull(target):
                        base_score = float(target_value) * 1.5
                    elif dmg >= MEDIUM_MIN_ATTACK_DAMAGE:
                        base_score = float(target_value) * 0.5
                    if base_score > 0:
                        # iter-11: Priority 3 — prefer killing low-hull Carrier (drone engine).
                        # P2 decisive play T11: redirect attacker to finish EC at 1 hull rather
                        # than chip flagship. Killing the engine beats 2 flagship damage (P2 report).
                        is_low_hull_carrier = (
                            "Carrier" in target.characteristics.subtypes
                            and _hull(target) <= 2
                        )
                        if is_low_hull_carrier and dmg >= _hull(target):
                            # Outbid the flagship urgency score — engine kill is the top priority.
                            base_score = max(base_score, 30.0)
                        # iter-11: Priority 4 — prefer killing homing vessels immediately.
                        # P2 T17: Recon killed Patrol Bomber before it ever fired — homing
                        # bypasses depth modifier so 2/turn effective regardless of band.
                        is_homing = "homing" in (target.characteristics.keywords or set())
                        if is_homing and dmg >= _hull(target):
                            base_score = max(base_score, 20.0)
                        scored.append((base_score, tid))

            if not scored:
                continue
            # Equal scores keep board order (``legal_targets_for``'s), never id order.
            best_score, best_tid = max(scored, key=lambda pair: pair[0])
            if best_score <= 0:
                continue
            band = vessel.state.depth_band or DepthBand.SURFACE
            attackers.append(AttackerSpec(
                vessel_id=vessel.id,
                target_id=best_tid,
                firing_depth_band=band,
            ))
        return attackers

    def _recent_damage_taken(self, defender_id: str) -> int:
        """How much hull was lost across the tracked window (iter-5 patch).

        Returns 0 if we don't yet have two history points to compare.
        """
        history = self._flagship_hull_history.get(defender_id) or []
        if len(history) < 2:
            return 0
        # Loss = oldest_hull - newest_hull (positive means we took damage).
        oldest_hull = history[0][1]
        newest_hull = history[-1][1]
        return max(0, int(oldest_hull) - int(newest_hull))

    def _medium_detections(self, state: GameState, defender_id: str,
                           attackers: list[AttackerSpec]) -> dict[str, int]:
        """
        §8 Medium: spend Sonar on attackers whose unintercepted damage
        would push Flagship below ``hull - lethal_buffer``.

        Iter-5 patch (cumulative-damage escalation): also escalates when
        the defender has taken ``MEDIUM_RECENT_DAMAGE_TRIGGER`` or more
        hull damage in the last ``MEDIUM_RECENT_DAMAGE_WINDOW`` turns.
        Without this, a 4-damage-per-turn chip stream stays below the
        single-swing lethal projection and goes uncontested forever
        (Pilot B iter-3 + iter-4 evidence).
        """
        player = state.players.get(defender_id)
        if player is None:
            return {}
        budget = int(getattr(player, "sc", 0))
        flagship_hull = _flagship_buffer(state, defender_id)
        if budget <= 0:
            return {}
        # iter-8: SC starvation cascade prevention. Cap total SC that can be
        # spent detecting in a single turn. Going all-in (e.g. 5 SC) leaves
        # the defender bankrupt for 2-3 resupply turns. The cap is relaxed
        # (doubled) only when undetected damage projects above lethal in one
        # swing — i.e., the alpha-strike scenario.
        detect_cap = MEDIUM_MAX_DETECT_PER_TURN

        # Iter-7 guard (over-corrected, revised iter-9): detecting without any
        # ready interceptors is usually SC waste — detected attackers can still
        # deal damage if no interceptor can be assigned. However, detection is
        # still worthwhile even without interceptors when:
        #   (a) the cumulative chip stream is active (recent_damage >= trigger), OR
        #   (b) the unintercepted lethal projection exceeds the flagship lethal buffer
        # In those cases, detection reveals the attacker for future interception.
        # If no interceptors AND no chip/lethal pressure → skip (the only case where
        # detection truly wastes SC with no compensating value).
        ready_interceptors = [v for v in _own_vessels(state, defender_id) if _is_ready_to_attack(v)]
        if not ready_interceptors:
            # Always update hull history so future turns can see the chip-stream.
            turn = int(getattr(state, "turn_number", 0) or 0)
            history = self._flagship_hull_history.setdefault(defender_id, [])
            if not history or history[-1][0] != turn:
                history.append((turn, flagship_hull))
                cutoff = turn - MEDIUM_RECENT_DAMAGE_WINDOW
                self._flagship_hull_history[defender_id] = [
                    (t, h) for (t, h) in history if t >= cutoff
                ]
            # Check chip stream with the updated history.
            _recent_now = self._recent_damage_taken(defender_id)
            _chip_active = _recent_now >= MEDIUM_RECENT_DAMAGE_TRIGGER
            # Quick lethal projection from undetected flagship-bound attackers.
            _proj = 0
            for s in attackers:
                a_obj = state.objects.get(s.vessel_id)
                t_obj = state.objects.get(s.target_id)
                if (a_obj is None or t_obj is None
                        or is_detected(a_obj)
                        or "Flagship" not in (t_obj.characteristics.subtypes or set())):
                    continue
                _proj += _depth_modifier_damage(a_obj, t_obj, state)
            _lethal_threat = _proj > max(0, flagship_hull - MEDIUM_FLAGSHIP_LETHAL_BUFFER)
            if not _chip_active and not _lethal_threat:
                # No interceptors AND no urgent threat — skip detection entirely.
                return {}
            # Has chip stream or lethal threat but no interceptors: fall through
            # to normal detection logic. Detections will be emitted for reveal
            # value even though no intercepts will be assigned this swing.

        # Update the per-defender hull history (iter-5 cumulative tracking).
        turn = int(getattr(state, "turn_number", 0) or 0)
        history = self._flagship_hull_history.setdefault(defender_id, [])
        if not history or history[-1][0] != turn:
            history.append((turn, flagship_hull))
            # Prune entries older than the window.
            cutoff = turn - MEDIUM_RECENT_DAMAGE_WINDOW
            self._flagship_hull_history[defender_id] = [
                (t, h) for (t, h) in history if t >= cutoff
            ]
        recent_damage = self._recent_damage_taken(defender_id)

        # Sort attackers by danger to Flagship (descending).
        ranked: list[tuple[int, AttackerSpec]] = []
        for spec in attackers:
            attacker = state.objects.get(spec.vessel_id)
            if attacker is None or is_detected(attacker):
                continue
            target = state.objects.get(spec.target_id)
            if target is None:
                continue
            # Only Flagship-bound attackers feed the buffer math; other
            # detections are a luxury at this tier.
            target_is_flagship = "Flagship" in target.characteristics.subtypes
            # Pass state so PT_MODIFICATION pumps (Saturation Strike, anthems)
            # are reflected in the danger projection. Iter-2 fix.
            danger = _depth_modifier_damage(attacker, target, state) if target_is_flagship else 0
            ranked.append((danger, spec))
        ranked.sort(key=lambda x: x[0], reverse=True)

        out: dict[str, int] = {}
        cumulative_unintercepted = sum(d for d, _ in ranked)
        chip_stream = recent_damage >= MEDIUM_RECENT_DAMAGE_TRIGGER
        # iter-5: when recent damage trips the threshold, project the chip
        # stream forward and add the recent damage to this cumulative projection.
        if chip_stream:
            cumulative_unintercepted += recent_damage
        # iter-8: apply the per-turn SC cap. Relax to 2× cap if undetected
        # damage projects above lethal in one swing (true alpha-strike scenario).
        lethal_threshold = max(0, flagship_hull - MEDIUM_FLAGSHIP_LETHAL_BUFFER)
        near_lethal = cumulative_unintercepted > lethal_threshold
        effective_budget = min(budget, detect_cap * 2 if near_lethal else detect_cap)
        # iter-6 chip-stream force-detect: low-power drone swarms (each 1-2 dmg)
        # have per-attacker danger too low to trip the lethal-buffer threshold
        # even with recent_damage added (e.g. 4 drones × 1 = 4, plus recent=4 →
        # cumulative=8 vs flagship_hull-3=22 → loop never fires). When a chip
        # stream is confirmed, force-detect the top MEDIUM_CHIP_FORCE_DETECT
        # undetected attackers BEFORE the lethal-projection loop so the AI slows
        # the bleed without waiting for a near-death projection.
        if chip_stream and ranked and effective_budget > 0:
            force_n = min(MEDIUM_CHIP_FORCE_DETECT, len(ranked))
            for _ in range(force_n):
                if not ranked or effective_budget <= 0:
                    break
                danger, spec = ranked[0]
                attacker = state.objects.get(spec.vessel_id)
                if attacker is None:
                    ranked.pop(0)
                    continue
                cost = detection_cost(attacker, state)
                if cost <= effective_budget:
                    out[spec.vessel_id] = cost
                    effective_budget -= cost
                    cumulative_unintercepted -= danger
                ranked.pop(0)
        # If unintercepted damage > flagship_hull - lethal_buffer, continue
        # detecting in danger order until the projection falls below.
        while cumulative_unintercepted > lethal_threshold:
            if not ranked or effective_budget <= 0:
                break
            danger, spec = ranked.pop(0)
            attacker = state.objects.get(spec.vessel_id)
            if attacker is None:
                continue
            cost = detection_cost(attacker, state)
            if cost > effective_budget:
                continue
            out[spec.vessel_id] = cost
            effective_budget -= cost
            cumulative_unintercepted -= danger
        return out

    def _medium_interceptors(self, state: GameState, defender_id: str,
                             detected: list[AttackerSpec]) -> list[BlockerSpec]:
        ready = [v for v in _own_vessels(state, defender_id) if _is_ready_to_attack(v)]
        # iter-8: Deprioritize engine pieces (Carriers) as interceptors.
        # Carriers produce Drones every turn; sacrificing one to block saves
        # less hull than the lost production is worth. Sort: non-Carriers first,
        # then Carriers (by ascending toughness so cheapest Carrier goes last).
        def _is_carrier_vessel(v: 'GameObject') -> bool:
            return "Carrier" in v.characteristics.subtypes
        ready.sort(key=lambda v: (1 if _is_carrier_vessel(v) else 0, _hull(v)))
        if not ready:
            return []

        # iter-11: Pre-compute per-swing exclusions for low-hull Carriers.
        # Never sacrifice low-hull EC unless lethal and no alternative (iter-11).
        # Also protect the drone-spawning engine: if Drones >= 2 on our board
        # and EC is the only candidate and EC hull <= 3, skip EC — take the hit.
        # These checks are applied inside the per-threat loop (see below) so each
        # swing can independently decide whether EC is the last resort.
        own_drones_on_board = sum(
            1 for v in _own_vessels(state, defender_id)
            if "Drone" in v.characteristics.subtypes
        )

        # Sort attackers by damage threat (descending).
        threats: list[tuple[int, AttackerSpec]] = []
        for spec in detected:
            attacker = state.objects.get(spec.vessel_id)
            target = state.objects.get(spec.target_id)
            if attacker is None or target is None:
                continue
            # Pass state — runtime pumps must be reflected in interceptor triage.
            threats.append((_depth_modifier_damage(attacker, target, state), spec))
        threats.sort(key=lambda x: x[0], reverse=True)

        assignments: list[BlockerSpec] = []
        used: set[str] = set()
        for _danger, spec in threats:
            attacker = state.objects.get(spec.vessel_id)
            if attacker is None:
                continue
            target_obj = state.objects.get(spec.target_id)
            candidates = [v for v in ready if v.id not in used and can_intercept(v, spec, state)]
            if not candidates:
                continue

            # iter-11: Apply EC hard threshold — remove low-hull Carriers unless
            # the swing is lethal AND no non-Carrier alternative exists.
            flagship = get_flagship(defender_id, state)
            flagship_hull_now = _hull(flagship) if flagship is not None else 0
            attacker_dmg = _danger  # already computed above
            swing_is_lethal = flagship_hull_now - attacker_dmg <= 0
            non_carrier_candidates = [v for v in candidates if not _is_carrier_vessel(v)]
            # Build the filtered candidate pool: exclude Carriers with hull <= 2 unless
            # the swing is lethal and there's no non-Carrier left.
            if non_carrier_candidates or not swing_is_lethal:
                # At least one non-Carrier exists, OR the swing is not lethal:
                # remove any Carrier with hull <= 2 from candidates entirely.
                # If swing IS lethal but we have non-Carrier options, still prefer them.
                filtered = [
                    v for v in candidates
                    if not (_is_carrier_vessel(v) and _hull(v) <= 2)
                ]
                if filtered:
                    candidates = filtered
                # Additional drone-engine guard (Priority 2): if drones >= 2 on board
                # AND EC is the only remaining candidate AND EC hull <= 3, skip intercept
                # entirely — preserve the engine over blocking a non-lethal hit.
                if (
                    not filtered
                    and own_drones_on_board >= 2
                    and all(_is_carrier_vessel(v) and _hull(v) <= 3 for v in candidates)
                    and not swing_is_lethal
                ):
                    # Never sacrifice low-hull EC unless lethal and no alternative (iter-11).
                    continue
            # Prefer interceptors that survive the trade and ideally kill the attacker.
            # Pass state on attacker reads so PT pumps register; blocker stats
            # are our own so printed power is fine for relative ordering.
            attacker_pwr = _power(attacker, state)
            def block_score(v: 'GameObject') -> tuple[int, int, int]:
                survives = 1 if attacker_pwr < _hull(v) else 0
                kills = 1 if _power(v) >= _hull(attacker) else 0
                # Prefer cheapest hulls when no good option exists.
                value_lost = -(_power(v) + _hull(v)) if not survives else 0
                return (kills + survives, value_lost, _power(v))
            blocker = max(candidates, key=block_score)
            # Don't trade if we lose value AND don't kill (chump only when threatened lethally).
            survives = attacker_pwr < _hull(blocker)
            kills = _power(blocker) >= _hull(attacker)
            if not survives and not kills:
                # Only chump if attacker is heading at the Flagship for >= MIN_ATTACK_DAMAGE.
                if target_obj is None or "Flagship" not in target_obj.characteristics.subtypes:
                    continue
            used.add(blocker.id)
            assignments.append(BlockerSpec(interceptor_id=blocker.id, attacker_id=spec.vessel_id))
        return assignments

    # ==========================================================================
    # Shared legal-move generator
    # ==========================================================================

    def _enumerate_legal_actions(self, state: GameState, player_id: str) -> list[ManeuverAction]:
        """
        Produce every legal maneuver action the AI knows how to evaluate.
        The easy policy picks from this list at random.
        """
        player = state.players.get(player_id)
        if player is None:
            return []

        actions: list[ManeuverAction] = []
        hand = _hand_cards(state, player_id)
        own_vessels = _own_vessels(state, player_id)
        # Non-Flagship hosts only — engine-side ``attach`` runs cost checks
        # but Flagship-attach is generally non-productive (Flagship can't
        # surface/dive, and equipment like Crush Capacitor wants a mover).
        non_fs_hosts = [v for v in own_vessels if "Flagship" not in v.characteristics.subtypes]
        un_attached_hosts = [v for v in non_fs_hosts if _is_unattached_vessel(v)]
        charges = DepthsChargeSystem(state)

        for card in hand:
            if not charges.can_pay(player_id, card.characteristics.mana_cost):
                continue
            types = card.characteristics.types
            if CardType.DEPTHS_VESSEL in types:
                actions.append(DeployVessel(card_id=card.id))
            elif CardType.DEPTHS_MINE in types:
                # Honour the mine's printed default_depth, fall back to PERISCOPE.
                cd = getattr(card, "card_def", None)
                default = getattr(cd, "depths_default_depth", None) if cd else None
                actions.append(LayMine(card_id=card.id,
                                       depth_band=default or DepthBand.PERISCOPE))
            elif CardType.DEPTHS_CREW in types and non_fs_hosts:
                for host in (un_attached_hosts or non_fs_hosts):
                    actions.append(AttachCrew(crew_id=card.id, vessel_id=host.id))
            elif CardType.DEPTHS_WEAPON in types and non_fs_hosts:
                for host in (un_attached_hosts or non_fs_hosts):
                    actions.append(AttachWeapon(weapon_id=card.id, vessel_id=host.id))
            elif CardType.INSTANT in types or CardType.SORCERY in types:
                actions.append(CastAction(card_id=card.id))

        for vessel in own_vessels:
            if "Flagship" not in vessel.characteristics.subtypes:
                band = vessel.state.depth_band
                if band is not None:
                    try:
                        if int(band.value) < int(DepthBand.DEEP.value) and int(getattr(player, "sc", 0)) >= 1:
                            actions.append(Dive(vessel_id=vessel.id))
                        if int(band.value) > int(DepthBand.SURFACE.value):
                            actions.append(SurfaceVessel(vessel_id=vessel.id))
                    except Exception:
                        pass

        # Activated abilities — scan ALL controlled battlefield permanents
        # (Vessels AND Doctrines like Battery Reroute). Skip abilities the
        # player can't legally activate this turn (cost / once-per / pre).
        bf = _battlefield(state)
        scanned: set[str] = set()
        scan_pool = list(own_vessels)
        if bf is not None:
            for oid in bf.objects:
                if oid in scanned:
                    continue
                obj = state.objects.get(oid)
                if obj is None or obj.controller != player_id:
                    continue
                if obj not in scan_pool:
                    scan_pool.append(obj)
                scanned.add(oid)
        for src in scan_pool:
            abilities = getattr(src.state, "activated_abilities", None) or []
            for idx, ability in enumerate(abilities):
                if not _ability_can_activate(ability, src, state):
                    continue
                if not charges.can_pay(player_id, _ability_cost(ability)):
                    continue
                actions.append(ActivateAbility(vessel_id=src.id, ability_idx=idx))

        return actions


def _kept_body(state: GameState, player_id: str) -> Optional['GameObject']:
    """The Vessel in hand the medium policy saves for: among those the 1.5
    ratio skips, the one with the most printed hull, ties to the higher
    printed power, affordable or not. None when the hand holds none.

    Reads printed characteristics and the parsed cost only. A query builds
    ``Event``s and each draws an id, so one extra query would shift every
    later id and id-ordered tie of a seeded game.
    """
    skipped = [
        card for card in _hand_cards(state, player_id)
        if CardType.DEPTHS_VESSEL in card.characteristics.types
        and _value_ratio(card) < MEDIUM_DEPLOY_VALUE_RATIO
    ]
    if not skipped:
        return None
    return max(skipped, key=lambda c: (c.characteristics.toughness or 0, c.characteristics.power or 0))


@contextmanager
def _withheld(player: 'Player', *, tc: int = 0, sc: int = 0) -> Iterator[None]:
    """Lower the player's pools by up to ``tc`` and ``sc`` for the block, so
    the rules that read them cannot spend those charges, and restore them."""
    tc, sc = min(player.tc, tc), min(player.sc, sc)
    player.tc -= tc
    player.sc -= sc
    try:
        yield
    finally:
        player.tc += tc
        player.sc += sc


def _regroup_sonar_reserve(state: GameState, player_id: str) -> int:
    """Sonar to detect the opponent's highest-power Vessel other than its
    Flagship on its next turn: that Vessel's band price, +1 for silent running,
    whether or not it is detected now. 0 when it has none."""
    threats = [v for v in _opp_vessels(state, player_id) if "Flagship" not in v.characteristics.subtypes]
    if not threats:
        return 0

    def price(vessel: 'GameObject') -> int:
        silent = 1 if has_ability(vessel, "silent_running", state) else 0
        return band_detection_cost(vessel.state.depth_band or DepthBand.SURFACE) + silent

    return max((_power(v, state), price(v)) for v in threats)[1]


# =============================================================================
# Internal combat helpers (free functions — used by Easy + Medium policies)
# =============================================================================

def _in_intercept_range(blocker: 'GameObject', target_band: 'DepthBand', state: GameState) -> bool:
    """Whether ``blocker`` sits close enough to ``target_band`` to intercept an
    attack on it (the engine's range rule, without its detection check)."""
    band = blocker.state.depth_band
    if band is None:
        return False
    reach = REACH_INTERCEPT_RANGE if has_ability(blocker, "reach", state) else DEFAULT_INTERCEPT_RANGE
    return depth_difference(target_band, band) <= reach


def _would_die_to_lethal_interceptor(state: GameState, attacker: 'GameObject',
                                     target: 'GameObject', defender_id: str) -> bool:
    """
    §8 Easy floor 2: refuse to attack into a known-lethal interceptor
    that we don't kill back. We approximate "known" as "any opposing
    Vessel within reach of the target's depth band that has lethal
    power and survives the trade".
    """
    target_band = target.state.depth_band
    if target_band is None:
        return False
    for v in _own_vessels(state, defender_id):
        if v.id == target.id:
            continue
        if not _in_intercept_range(v, target_band, state):
            continue
        if _power(v) >= _hull(attacker) and _power(attacker) < _hull(v):
            return True
    return False


__all__ = [
    "DepthsAIAdapter",
    "ManeuverAction",
    "DeployVessel",
    "Dive",
    "SurfaceVessel",
    "LayMine",
    "AttachCrew",
    "AttachWeapon",
    "CastAction",
    "ActivateAbility",
    "Done",
    "AttackerSpec",
    "BlockerSpec",
    "DepthBand",
]
