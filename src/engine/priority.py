"""
Hyperdraft Priority System

Handles the priority system - who can act and when.
Priority determines which player can take actions at any given moment.

Rules:
- Active player gets priority at the start of most steps/phases
- After casting/activating, that player retains priority (rule 116.3c)
- Players can pass priority
- When all players pass with empty stack, phase/step ends
- When all players pass with stack items, top item resolves
"""

import dataclasses
from dataclasses import dataclass, field
from typing import Callable, Optional, TYPE_CHECKING, Any
from enum import Enum, auto
import asyncio
import functools
import inspect
import re

from . import faults
from .types import (
    Characteristics, GameState, Event, EventType, CardType, ZoneType, PendingChoice, Color,
    Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult,
    new_id,
)
from .activated import can_pay_activation, get_mirrored_abilities
from .stack import StackManager, StackItem, StackItemType, build_target_chosen_events, process_pending_triggers
from .mana import (
    STATION_RE, ManaAbility, ManaCost, ManaSystem, ManaType, TextManaCost,
    mana_abilities, mana_value, summoning_sick, text_abilities,
)
from .pipeline import EventPipeline
from .cost_query import get_effective_activation_cost, get_effective_mana_cost
from .queries import get_power, get_toughness, get_types, has_ability, is_creature, is_sealed, live_queries, printed_keywords
from .steady import steady
from .targeting import TargetingSystem, resolve_target_requirement_spec
from .turn import Phase
from .cast_permission import (
    is_castable_from_zone as _w7_is_castable_from_zone,
    cost_override_for as _w7_cast_cost_override_for,
    query_cast_permission as _w7_query_cast_permission,
)
from .casting_costs import (
    CastCostContext,
    CostPlan, CostStep,
    extract_additional_cost_plan,
    extract_graveyard_permission_cost_plan,
    add_mana_costs,
    eligible_hand_cards,
    eligible_battlefield_permanents,
    eligible_graveyard_cards,
    total_counters_on_creatures_you_control,
    describe_plan,
)
from .warp import (
    clear_warp_exile,
    clear_warp_pending,
    is_warp_castable_from_hand,
    mark_warp_cast,
    parse_warp_cost,
    schedule_warp_exile_for_object,
)
from .impending import (
    parse_impending_cost,
    mark_impending_cast,
    is_impending_castable_from_hand,
)
from .rooms import doors, second_door
# === Spree cost-per-mode (W12) ===
# OTJ Spree mechanic — see src/engine/spree.py. The names are aliased with
# leading underscores so the priority module's local symbol table stays
# clear of generic helper names imported elsewhere.
from .spree import (
    is_spree_card as _spree_is_card,
    get_spree_modes as _spree_get_modes,
    get_spree_minmax as _spree_get_minmax,
    open_spree_choice as _spree_open_prompt,
    record_spree_choice as _spree_record_modes,
    record_spree_targets as _spree_record_targets,
    spree_is_castable as _spree_is_castable,
    spree_mode_targets as _spree_mode_targets,
    total_spree_extra_cost as _spree_total_extra_cost,
)
# === Conspire (W29) ===
# Shadowmoor / Lorwyn Conspire mechanic — see src/engine/conspire.py.
# Imported here so the cast pipeline can open the optional conspire
# prompt right after the spell lands on the stack.
from .conspire import (
    find_conspire_grants_for_spell as _conspire_find_grants,
    open_conspire_prompt as _conspire_open_prompt,
    is_conspire_handled as _conspire_is_handled,
    mark_conspire_handled as _conspire_mark_handled,
)
# === end Conspire ===

if TYPE_CHECKING:
    from .turn import TurnManager


@functools.lru_cache(maxsize=None)
def _keyword_cost(keyword: str, text: Optional[str]) -> Optional[ManaCost]:
    """The mana cost a card's rules text prints after ``keyword`` ("Flashback {2}{R}"), or None."""
    match = re.search(keyword + r'\s*[—-]?\s*((?:\{[^}]+\})+)', text or "", re.IGNORECASE)
    return ManaCost.parse(match.group(1)) if match else None


# The offer to cast a card for its harmonize cost with a creature tapped to pay its power of it.
HARMONIZE_HELPED = "cast:graveyard:harmonize:tapping"


@functools.lru_cache(maxsize=None)
def _has_words(words: re.Pattern, text: Optional[str]) -> bool:
    return bool(words.search(text or ""))


_ESCAPE_RE = re.compile(
    r'escape\s*[—-]\s*((?:\{[^}]+\})+)\s*,\s*exile\s+(\w+)\s+(?:other\s+)?cards?\s+from your graveyard',
    re.IGNORECASE,
)
_COUNT_WORDS = {word: n for n, words in enumerate(
    ("a an one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"), start=1) for word in words.split()}


@functools.lru_cache(maxsize=None)
def _escape_cost_and_exile_count(text: Optional[str]) -> tuple[Optional[ManaCost], int]:
    """An escape cost and the cards it exiles: "Escape—{3}{G}{G}, Exile three other cards from your graveyard."."""
    match = _ESCAPE_RE.search(text or "")
    if not match:
        return None, 0
    count = match.group(2).lower()
    return ManaCost.parse(match.group(1)), int(count) if count.isdigit() else _COUNT_WORDS.get(count, 0)


@functools.lru_cache(maxsize=None)
def modal_spell_modes(resolve) -> Optional[tuple[tuple, int]]:
    """A modal spell's modes and the fewest it chooses, or None for any other
    resolve.

    A ``make_modal_resolve`` spell (src/cards/interceptor_helpers.py) chooses
    its modes, then each chosen mode's targets, as it resolves; its resolve
    closes over the modes as ``mode_specs`` and the fewest as ``min_modes``.
    The deck census reads the same two names the same way
    (``modal_declares_its_targets`` in tests/test_mtg_deck_census.py).
    """
    if resolve is None:
        return None
    try:
        nonlocals = inspect.getclosurevars(resolve).nonlocals
    except TypeError:
        return None
    modes, fewest = nonlocals.get('mode_specs'), nonlocals.get('min_modes')
    if not modes or not isinstance(fewest, int):
        return None
    return tuple(modes), fewest


def _mode_requirements(mode) -> list:
    """A modal spell's mode's target requirements: none, one or a list."""
    req = getattr(mode, 'target_requirement', None)
    return [] if req is None else list(req) if isinstance(req, list) else [req]


# An optional cost a spell's text offers as it is cast (CR 601.2b): kicker,
# and "As an additional cost to cast this spell, you may <cost>." with the two
# costs the served cards print.
_KICKER_RE = re.compile(r'^Kicker\s+((?:\{[^}]+\})+)', re.IGNORECASE | re.MULTILINE)
_MAY_ADDITIONAL_COST_RE = re.compile(
    r'^As an additional cost to cast this spell, you may (collect evidence|blight) (\d+)\.',
    re.IGNORECASE | re.MULTILINE,
)


@dataclass(frozen=True)
class OptionalCost:
    """An optional cost of a spell: "kicker" with its mana, or "collect_evidence"
    and "blight" with their N. It is cast as its own action (``ability_id``),
    and every cast of the spell sets ``mark`` on it, True when this cost was
    paid, for its resolve to read."""
    kind: str
    mana: ManaCost = field(default_factory=ManaCost)
    amount: int = 0

    @property
    def ability_id(self) -> str:
        return "hand:kicker" if self.kind == "kicker" else "hand:additional"

    @property
    def words(self) -> str:
        if self.kind == "kicker":
            return f"kicker {self.mana.to_string()}"
        return f"{self.kind.replace('_', ' ')} {self.amount}"

    @property
    def mark(self) -> str:
        return {"kicker": "kicked", "collect_evidence": "evidence_collected", "blight": "blighted"}[self.kind]

    @property
    def step(self) -> CostStep:
        """What pays a picked cost, for the chooser (``_ask_chosen_cost``)."""
        if self.kind == "blight":
            return CostStep(kind="blight", amount=self.amount, allowed_types={CardType.CREATURE})
        return CostStep(kind=self.kind, amount=self.amount)


@functools.lru_cache(maxsize=None)
def parse_optional_cost(text: Optional[str]) -> Optional[OptionalCost]:
    """The optional cost a card's rules text offers as it is cast, or None.
    An optional cost in any other words is not read, so it is no cast (the
    deck census fails a served card with one)."""
    kicker = _KICKER_RE.search(text or "")
    if kicker:
        return OptionalCost("kicker", ManaCost.parse(kicker.group(1)))
    additional = _MAY_ADDITIONAL_COST_RE.search(text or "")
    if additional:
        return OptionalCost(additional.group(1).lower().replace(" ", "_"), amount=int(additional.group(2)))
    return None


def _card_text(card) -> Optional[str]:
    return getattr(getattr(card, "card_def", None), "text", None)


_JUMP_START_RE = re.compile(r'\bjump-start\b', re.IGNORECASE)
_RETRACE_RE = re.compile(r'\bretrace\b', re.IGNORECASE)
_DELVE_RE = re.compile(r'\bdelve\b', re.IGNORECASE)


def _ability_identity(ability) -> tuple:
    """What makes two registrations one ability: the identity
    activated.register_activated_ability dedupes on (cost text, effect code)."""
    return (ability.cost_text, getattr(ability.effect_fn, '__code__', None))


@dataclass(frozen=True)
class CastOption:
    """
    A specific way to cast a spell (e.g., flashback from graveyard, normal cast from hand).

    - alt_mana_cost: the cost paid to cast (None = use printed mana cost)
    - additional_cost_plan: extra non-mana and/or extra-mana costs that must be paid
      (e.g., "As an additional cost..., discard a card" or "pay 2 life and sacrifice...").
    """
    description_suffix: str
    alt_mana_cost: Optional[ManaCost]
    metadata: dict
    additional_cost_plan: Optional[CostPlan] = None


class ActionType(Enum):
    """Types of actions a player can take."""
    PASS = auto()              # Pass priority
    CAST_SPELL = auto()        # Cast a spell
    ACTIVATE_ABILITY = auto()  # Activate an ability
    PLAY_LAND = auto()         # Play a land
    SPECIAL_ACTION = auto()    # Special actions (morph, suspend, etc.)
    CAST_ADVENTURE = auto()    # Cast adventure side of a card
    CAST_SPLIT_LEFT = auto()   # Cast left half of split card
    CAST_SPLIT_RIGHT = auto()  # Cast right half of split card
    CREW = auto()              # Crew a Vehicle
    CYCLE_CARD = auto()        # W8: cycle a card from hand (alias for ACTIVATE_ABILITY on a cycling ability)


@dataclass
class PlayerAction:
    """An action a player wants to take."""
    type: ActionType
    player_id: str

    # For casting spells
    card_id: Optional[str] = None
    targets: list[list] = field(default_factory=list)  # List of target lists per requirement
    x_value: int = 0
    modes: list[int] = field(default_factory=list)

    # For activating abilities
    ability_id: Optional[str] = None
    source_id: Optional[str] = None  # Permanent with the ability

    # Additional data
    data: dict = field(default_factory=dict)


@dataclass
class LegalAction:
    """A legal action available to a player."""
    type: ActionType
    card_id: Optional[str] = None
    ability_id: Optional[str] = None
    source_id: Optional[str] = None
    description: str = ""
    requires_targets: bool = False
    requires_mana: bool = False
    mana_cost: Optional[ManaCost] = None
    crew_cost: int = 0  # Power required to crew (for CREW actions)
    crew_with: list[str] = None  # Creature IDs to use for crewing
    # For X-cost activated abilities: the chosen X baked into the offer (the AI
    # has no X-picker, so _get_activatable_abilities bakes the max affordable X
    # here; _legal_to_player_action carries it into the PlayerAction). Humans
    # see x_value=0 and the UI prompts for X. Default 0 = no X chosen.
    x_value: int = 0
    # The most X this way of casting can pay for, where ``mana_cost`` alone does not tell (harmonize with a creature tapped).
    most_x: Optional[int] = None


class PrioritySystem:
    """
    Manages priority and the main game loop.
    """

    def __init__(self, state: GameState):
        self.state = state

        # Other systems (set by Game class)
        self.stack: Optional[StackManager] = None
        self.turn_manager: Optional['TurnManager'] = None
        self.mana_system: Optional[ManaSystem] = None
        self.pipeline: Optional[EventPipeline] = None
        # Set by Game class. Used to auto-resolve pending_choice for AI players
        # (humans get the choice via session.py; AI has no UI, so we resolve
        # in-engine with a deterministic first-option fallback).
        self.game: Optional[Any] = None

        # Priority state
        self.priority_player: Optional[str] = None
        self.passed_players: set[str] = set()

        # For human players - callback to get their action
        self.get_human_action: Optional[Callable[[str, list[LegalAction]], asyncio.Future]] = None

        # For AI players - callback to get their action (sync or async)
        self.get_ai_action: Optional[Callable[[str, GameState, list[LegalAction]], Any]] = None

        # Callback invoked after action is processed (for synchronization)
        # Accepts (action) or () for back-compat; may return an awaitable.
        self.on_action_processed: Optional[Callable[..., Any]] = None

        # The answer to the last action a seat outside ``ai_players`` took:
        # ``(True, "")`` when the loop carried it out, ``(False, reason)``
        # when it refused it. The session clears it before it hands the loop
        # a person's action and reads it after (SRV-2's answer contract).
        self.human_action_result: tuple[bool, str] | None = None

        # Player type tracking
        self.ai_players: set[str] = set()
        # Track loyalty activations by permanent per turn.
        self._loyalty_activation_turn: dict[str, int] = {}
        # _abilities_written_for_zone's results, by (id of card_def, zone).
        self._zone_abilities: dict[tuple[int, ZoneType], frozenset] = {}

        # Action handlers
        self._action_handlers: dict[ActionType, Callable] = {
            ActionType.PASS: self._handle_pass,
            ActionType.CAST_SPELL: self._handle_cast_spell,
            ActionType.ACTIVATE_ABILITY: self._handle_activate_ability,
            ActionType.PLAY_LAND: self._handle_play_land,
            ActionType.SPECIAL_ACTION: self._handle_special_action,
            ActionType.CREW: self._handle_crew,
            # W8 Cycling: dispatched through the same activated-ability path.
            ActionType.CYCLE_CARD: self._handle_cycle_card,
        }

    def set_ai_player(self, player_id: str) -> None:
        """Mark a player as AI-controlled."""
        self.ai_players.add(player_id)

    def is_ai_player(self, player_id: str) -> bool:
        """Check if a player is AI-controlled."""
        return player_id in self.ai_players

    async def run_priority_loop(self) -> None:
        """
        Main priority loop.

        1. Active player gets priority
        2. Players can act or pass
        3. When all pass with empty stack, proceed
        4. When all pass with stack items, resolve top
        """
        # Check state-based actions before starting
        await self._check_state_based_actions()
        await self._put_triggers_on_stack()

        self.passed_players.clear()
        self.priority_player = self.turn_manager.active_player if self.turn_manager else None

        if not self.priority_player:
            return

        iteration_cap = 5000
        iterations = 0
        # Diagnostic: track action sequence to identify what's looping when
        # the cap fires. Logged only on cap hit.
        action_log: list[tuple] = []
        while True:
            iterations += 1
            if iterations > iteration_cap:
                import logging
                from collections import Counter
                action_counts = Counter(action_log)
                top = action_counts.most_common(5)
                summary = "; ".join(f"{a}:{s}={c}" for (a, s), c in top)
                logging.getLogger(__name__).warning(
                    "PrioritySystem: priority loop hit iteration cap (%d); "
                    "bailing out. Top actions: %s", iteration_cap, summary or "(none)")
                return
            # Check SBAs before granting priority
            await self._check_state_based_actions()
            await self._put_triggers_on_stack()

            # Check if game is over
            if self._is_game_over():
                return

            # Auto-resolve pending_choice for AI players. Without this, the AI
            # has no path to answer choices (no UI), legal_actions still lists
            # CAST_SPELL options, and the cast handler bails because
            # pending_choice is set — silently looping until the iter cap.
            if (self.state.pending_choice is not None
                and self.is_ai_player(self.state.pending_choice.player)
                and self.game is not None):
                pc = self.state.pending_choice
                fallback = self._auto_choice_fallback(pc)
                self.game.submit_choice(pc.id, pc.player, fallback)
                continue

            # Get legal actions for current player
            legal_actions = self.get_legal_actions(self.priority_player)

            # Get player action
            action = await self._get_player_action(self.priority_player, legal_actions)
            if action is None and not self.is_ai_player(self.priority_player):
                # The player answered a pending choice instead of acting. They
                # keep priority (CR 117.3c): ask again with fresh legal actions.
                continue
            # Track for diagnostic on iter-cap fires
            _atype = action.type.name if hasattr(action.type, 'name') else str(action.type)
            _src_id = getattr(action, 'source_id', None) or getattr(action, 'card_id', None) or '_'
            _src_obj = self.state.objects.get(_src_id) if _src_id and _src_id != '_' else None
            _src_name = _src_obj.name if _src_obj else (_src_id or '_')
            action_key = (_atype, _src_name)
            action_log.append(action_key)
            if len(action_log) > 100:
                action_log = action_log[-100:]
            # Hard-force PASS if same non-PASS action repeated 8+ times. This
            # catches loops that the silent-fail and zone-snapshot detectors
            # miss (e.g., cast that "succeeds" by emitting events but never
            # actually advances state).
            if (action.type != ActionType.PASS
                and len(action_log) >= 8
                and all(a == action_key for a in action_log[-8:])):
                action = PlayerAction(type=ActionType.PASS, player_id=self.priority_player)

            if action.type == ActionType.PASS:
                self._answer(action, True, "")
                self.passed_players.add(self.priority_player)
                await self._notify_action_processed(action)

                if self._all_players_passed():
                    if self.stack and self.stack.is_empty():
                        return  # Phase/step ends
                    else:
                        # Resolve top of stack
                        if self.stack:
                            events = self.stack.resolve_top()
                            for event in events:
                                self._emit_event(event)

                        self.passed_players.clear()
                        self.priority_player = self.turn_manager.active_player if self.turn_manager else None
                        continue
                else:
                    # Next player gets priority
                    self.priority_player = self._get_next_player()
                    continue
            else:
                # An action the player was not offered is refused; the same
                # player keeps priority. One gate for every seat and handler.
                if not self._was_offered(action, legal_actions):
                    await self._refuse(action, self._not_offered_reason(action))
                    continue
                # Snapshot the card's zone before execution so we can detect
                # "no-op casts" — actions that returned events but didn't
                # actually move the card (a downstream silent failure).
                pre_zone = None
                if action.card_id and action.type == ActionType.CAST_SPELL:
                    pre_card = self.state.objects.get(action.card_id)
                    if pre_card:
                        pre_zone = pre_card.zone
                executed_events = await self._execute_action(action)
                # An action that changed nothing is refused, not passed:
                # 1. No events emitted AND no pending choice → silent fail
                # 2. CAST_SPELL but card didn't leave its source zone → no-op
                no_op = False
                if not executed_events and self.state.pending_choice is None:
                    no_op = True
                elif (action.type == ActionType.CAST_SPELL
                      and action.card_id
                      and pre_zone is not None
                      and self.state.pending_choice is None):
                    post_card = self.state.objects.get(action.card_id)
                    if post_card and post_card.zone == pre_zone:
                        no_op = True
                if no_op:
                    await self._refuse(action, f"{self._action_card_name(action)}: nothing happened")
                    continue
                # Player took an action - reset passes
                self.passed_players.clear()
                self._answer(action, True, "")
                await self._notify_action_processed(action)
                # Player retains priority after acting (rule 116.3c)
                continue

    def _answer(self, action: PlayerAction, ok: bool, reason: str) -> None:
        """Store the answer to a person's action (``human_action_result``)."""
        if not self.is_ai_player(action.player_id):
            self.human_action_result = (ok, reason)

    async def _refuse(self, action: PlayerAction, reason: str) -> None:
        """Refuse ``action``: answer it with ``reason`` and wake a request
        waiting on it. The same player keeps priority."""
        self._answer(action, False, reason)
        await self._notify_action_processed(action)

    def _was_offered(self, action: PlayerAction, legal_actions: list[LegalAction]) -> bool:
        """Whether ``action`` is one of ``legal_actions``, by type and by the
        card, source and ability it names. Targets, X and modes are the
        player's to supply."""
        named = (action.type, action.card_id or None, action.source_id or None, action.ability_id or None)
        return any(
            (la.type, la.card_id or None, la.source_id or None, la.ability_id or None) == named
            for la in legal_actions
        )

    def _action_card_name(self, action: PlayerAction) -> str:
        obj = self.state.objects.get(action.card_id or action.source_id or "")
        return obj.name if obj is not None else "That card"

    def _not_offered_reason(self, action: PlayerAction) -> str:
        name = self._action_card_name(action)
        if action.type == ActionType.PLAY_LAND:
            return "You can't play a land now"
        if action.type == ActionType.CAST_SPELL:
            return f"{name} can't be cast now"
        if action.type == ActionType.CREW:
            return f"{name} can't be crewed now"
        if action.type in (ActionType.ACTIVATE_ABILITY, ActionType.CYCLE_CARD):
            return f"{name}'s ability can't be activated now"
        return "You can't do that now"

    async def _get_player_action(
        self,
        player_id: str,
        legal_actions: list[LegalAction]
    ) -> Optional[PlayerAction]:
        """Get action from a player (human or AI).

        A person's handler returns None when the person answered a pending
        choice instead of acting; the loop then asks again."""
        if self.is_ai_player(player_id):
            # AI player
            if self.get_ai_action:
                result = self.get_ai_action(player_id, self.state, legal_actions)
                if inspect.isawaitable(result):
                    return await result
                return result
            else:
                # Default: pass priority
                return PlayerAction(type=ActionType.PASS, player_id=player_id)
        else:
            # Human player
            if self.get_human_action:
                return await self.get_human_action(player_id, legal_actions)
            else:
                # No handler - auto-pass
                return PlayerAction(type=ActionType.PASS, player_id=player_id)

    def _auto_choice_fallback(self, pc) -> list:
        """
        Build a deterministic fallback selection for an AI player's pending_choice.
        Picks the first `min_choices` options. Mirrors session.py's human-timeout
        fallback so AI matches behave like a human who fails to respond.
        """
        fallback: list = []
        n = max(1, pc.min_choices or 1)
        for opt in (pc.options or [])[:n]:
            if isinstance(opt, dict):
                if opt.get("id") is not None:
                    fallback.append(opt["id"])
                elif opt.get("index") is not None:
                    fallback.append(opt["index"])
                else:
                    fallback.append(opt)
            else:
                fallback.append(opt)
        return fallback

    def _emit_cast_target_choice(self, card, action: PlayerAction) -> Optional[list[Event]]:
        """Emit a PendingChoice for cast-time targets and pause the cast.

        Phase 5b: when a CardDefinition declares ``target_requirements`` and
        the action didn't pre-supply targets (drag-to-target / AI selection
        both pre-supply), the engine chains one PendingChoice per requirement
        and re-enters ``_handle_cast_spell_sync`` with all targets filled in.

        Returns:
            - ``[]`` cast paused; PendingChoice is set on state. Caller must
              return this verbatim from the cast handler.
            - ``None`` no PendingChoice was emitted (no requirements, or a
              requirement had zero legal targets — caller should return ``[]``
              itself to abort the cast cleanly, MTG rules: a spell with no
              legal targets can't be cast).
        """
        reqs = card.card_def.target_requirements
        if not reqs:
            return None
        return self._emit_cast_target_choice_with(card, action, reqs)

    def _emit_cast_target_choice_with(
        self, card, action: PlayerAction, reqs: list,
    ) -> Optional[list[Event]]:
        """Variant of ``_emit_cast_target_choice`` that accepts an explicit
        list of requirements. Used when the requirements come from a CardFace
        (Adventure half) rather than the parent CardDefinition.
        """
        from .targeting import TargetingSystem
        if not reqs:
            return None
        return self._emit_cast_target_choice_step(
            card, action, reqs, 0, [], TargetingSystem(self.state)
        )

    def _emit_cast_target_choice_step(
        self,
        card,
        action: PlayerAction,
        reqs: list,
        idx: int,
        accumulated: list,
        targeting,
    ) -> Optional[list[Event]]:
        """Recursive helper: emit choice for reqs[idx], chain to idx+1 on resolve.

        Phase 5b cross-target: each entry in ``reqs`` may be a plain
        ``TargetRequirement`` OR a ``TargetRequirementBuilder`` callable
        (``Callable[[state, controller_id, prior_picks_ids], TargetRequirement]``).
        Callables are resolved at this step so a later requirement can
        depend on the IDs picked for earlier ones (e.g. "another target
        creature" exclude the first pick, "different controllers" exclude
        the first pick's controller, "same mana value" pin the second
        filter's MV to the first pick's MV).
        """
        from .pending_choice_helpers import create_choice_and_resolve
        from .targeting import Target, resolve_target_requirement_spec

        # Base case: all requirements satisfied — re-enter the cast.
        if idx >= len(reqs):
            new_action = dataclasses.replace(action, targets=accumulated)
            return self._handle_cast_spell_sync(new_action)

        # Cross-target: project the accumulated picks down to a
        # list-of-list-of-ids so the builder callable can read prior picks
        # without leaking ``Target`` internals to card-side code.
        accumulated_ids: list[list[str]] = []
        for picks in accumulated:
            accumulated_ids.append([
                (t.id if hasattr(t, 'id') else t) for t in picks
            ])

        try:
            req = resolve_target_requirement_spec(
                reqs[idx], self.state, action.player_id, accumulated_ids
            )
        except TypeError:
            # Malformed spec — abort the cast rather than crash the engine.
            return []

        legal_ids = targeting.get_legal_targets(req, card, action.player_id)
        if not legal_ids:
            # No legal target for this requirement — cast can't proceed.
            # MTG rules: "if no legal targets, the spell can't be cast".
            # For optional requirements (count_type='up_to' with min=0),
            # advance past this requirement with an empty pick list so the
            # rest of the chain still runs. Divide-damage requirements are
            # NOT optional even when count_type='any_number' — a divide-X
            # spell must allocate to at least one legal target, so abort.
            if req.min_targets() == 0 and getattr(req, "divide_amount", None) is None:
                return self._emit_cast_target_choice_step(
                    card, action, reqs, idx + 1, accumulated + [[]], targeting
                )
            return []

        options = self._target_options(legal_ids)

        priority_sys = self
        # Snapshot for the handler closure.
        state_snapshot = self.state

        # Phase 5b: divide-damage path. When the TargetRequirement carries
        # a ``divide_amount`` (int or callable), emit a single
        # ``divide_allocation`` PendingChoice instead of a plain ``target``
        # choice. Submission shape is list[{target_id, amount}]; the
        # handler bakes each amount into the chosen ``Target.divided_amount``
        # so the resolve callback (typically ``make_divide_damage_resolve``)
        # can emit one DAMAGE event per allocation.
        divide_amount = getattr(req, "divide_amount", None)
        if divide_amount is not None:
            # Resolve callable budgets (X-cost) at prompt time.
            if callable(divide_amount):
                total_amount = int(divide_amount(self.state, action.player_id) or 0)
            else:
                total_amount = int(divide_amount or 0)

            if total_amount <= 0:
                # Nothing to allocate — treat as no-legal-targets (cast aborts).
                return []

            def divide_handler(choice, selected, st):
                # Normalize selection into a list of (target_id, amount).
                allocations: list[tuple[str, int]] = []
                if isinstance(selected, dict):
                    for tid, amt in selected.items():
                        allocations.append((str(tid), int(amt or 0)))
                elif isinstance(selected, list):
                    for item in selected:
                        if isinstance(item, dict):
                            tid = item.get("target_id") or item.get("id")
                            amt = int(item.get("amount", 0) or 0)
                            if tid:
                                allocations.append((str(tid), amt))
                        elif isinstance(item, tuple) and len(item) == 2:
                            allocations.append((str(item[0]), int(item[1] or 0)))

                # Build Targets with divided_amount.
                picked: list[Target] = []
                for tid, amt in allocations:
                    if amt <= 0:
                        continue
                    is_player = tid in state_snapshot.players
                    picked.append(Target(
                        id=tid,
                        is_player=is_player,
                        divided_amount=amt,
                    ))
                return priority_sys._emit_cast_target_choice_step(
                    card, action, reqs, idx + 1, accumulated + [picked], targeting
                )

            # AI fallback heuristic for divide_allocation: pile everything
            # on the first legal target. The real heuristic lives in
            # ``AIEngine._make_divide_allocation_choice``, which spreads
            # damage across opponent creatures preferentially.
            heuristic = [{"target_id": legal_ids[0], "amount": total_amount}]

            prompt = req.label or f"Allocate {total_amount} damage among targets"
            # Arc B — surface structured metadata so the frontend's
            # divide-allocation UI renders proper labels + total.
            from .types import TargetGroupMetadata, DivideAllocation
            divide_metadata = TargetGroupMetadata(
                label=req.label or "Allocate damage",
                predicate_description=req.filter.describe(),
                min=1,
                max=len(options),
                unique=False,
                divide=DivideAllocation(total=total_amount, min_per_target=1, allow_zero=False),
                group_index=idx,
                total_groups=len(reqs),
            )

            return create_choice_and_resolve(
                self.state,
                choice_type="divide_allocation",
                player_id=action.player_id,
                prompt=prompt,
                options=options,
                source_id=card.id,
                min_choices=1,
                max_choices=len(options),
                handler=divide_handler,
                heuristic_pick=heuristic,
                target_metadata=divide_metadata,
                total_amount=total_amount,
                effect="damage",
                interaction_mode="overlay",
            )

        def handler(choice, selected, st):
            picked_ids = [s.get("id") if isinstance(s, dict) else s for s in selected]
            # Phase 5b: normalize chosen IDs to ``Target`` instances so the
            # stack's ``validate_targets`` and resolve helpers (which expect
            # ``Target`` shape) see the proper object protocol. Without this
            # ``target.is_player`` and ``target.id`` access on resolve fails.
            picked: list[Target] = []
            for tid in picked_ids:
                is_player = tid in state_snapshot.players
                picked.append(Target(id=tid, is_player=is_player))
            # Phase 5b cross-target: clear this requirement's PendingChoice
            # before chaining. ``submit_choice`` does this in game.py:1497
            # BEFORE invoking _process_choice; the AI inline path
            # (``resolve_pending_choice_inline``) defers clearing to its
            # ``finally`` block, which leaves a stale c_N on state.pending_choice
            # while the handler is running. That stale value would make the
            # base-case re-entry into ``_handle_cast_spell_sync`` early-out at
            # its ``if pending_choice is not None`` guard, silently dropping
            # the cast on the AI path. Self-clearing here makes both paths
            # behave identically.
            st.pending_choice = None
            return priority_sys._emit_cast_target_choice_step(
                card, action, reqs, idx + 1, accumulated + [picked], targeting
            )

        # AI fallback heuristic: pick the first ``min_targets()`` legal
        # targets so cross-target requirements that need more than one pick
        # (e.g. "two other target creatures") satisfy their min count for
        # the AI path. Better heuristics live in
        # src/ai/engine.py:_select_targets_for_spell (which runs before the
        # action is submitted, so this code path only fires for AIs that
        # submit untargeted casts — rare).
        min_t = req.min_targets()
        max_t = req.max_targets()
        # Take at least one pick even if min_targets==0 (so the chain has
        # an option for the AI to pursue); cap at min(min_t, available).
        heuristic_count = max(1, min_t)
        heuristic_picks = legal_ids[:min(heuristic_count, len(legal_ids))]
        # Phase 5b polish: MTG cast-time target prompts render as
        # click-to-target board overlays (legacy drag-style UX) rather
        # than the generic modal panel. ``interaction_mode='overlay'`` is
        # propagated through ``callback_data`` to the client; other
        # engines that build choices via ``create_choice_and_resolve``
        # omit this hint and keep modal-style rendering.
        #
        # Arc B — TargetGroupMetadata gives the client structured info
        # (label + predicate description + min/max + group progress) so
        # the overlay pill renders proper UI ("Pick 1 of 3 — opponent's
        # creature, Step 2 of 3") without parsing card text. Builders'
        # describe() is engine-extensible — any new TargetFilter
        # subclass / engine just emits the right string.
        from .types import TargetGroupMetadata
        max_int = int(max_t) if max_t != float('inf') else len(options)
        metadata = TargetGroupMetadata(
            label=req.label or "Choose a target",
            predicate_description=req.filter.describe(),
            min=min_t,
            max=max_int,
            # "Different" / "another" constraint: filter.exclude_self is the
            # canonical signal; cross-target builders also set exclude_ids
            # when they want unique-across-groups.
            unique=bool(req.filter.exclude_self),
            divide=None,
            group_index=idx,
            total_groups=len(reqs),
        )
        return create_choice_and_resolve(
            self.state,
            choice_type="target",
            player_id=action.player_id,
            prompt=req.label or "Choose a target",
            options=options,
            source_id=card.id,
            min_choices=min_t,
            max_choices=max_int,
            handler=handler,
            heuristic_pick=heuristic_picks,
            target_metadata=metadata,
            interaction_mode="overlay",
        )

    # ------------------------------------------------------------------
    # Phase 5b: activated-ability cast-time target picker
    # ------------------------------------------------------------------
    def _emit_activate_target_choice_step(
        self,
        action: PlayerAction,
        ability,
        source,
        reqs: list,
        idx: int,
        accumulated: list,
        targeting,
    ) -> Optional[list[Event]]:
        """Recursive helper: emit choice for reqs[idx], chain to idx+1 on resolve.

        Structural twin of ``_emit_cast_target_choice_step`` but for activated
        abilities. CR 602.1 mandates announce -> choose targets -> pay costs,
        so the choice fires BEFORE ``can_pay_activation`` / ``pay_activation_cost``.
        Base case re-enters ``_handle_activate_registered_ability_sync`` with
        ``dataclasses.replace(action, targets=accumulated)``.

        ``reqs`` entries may be plain ``TargetRequirement`` or
        ``TargetRequirementBuilder`` callables (cross-target support); the
        builder receives the IDs picked for earlier requirements.

        Returns:
            - ``[]`` choice paused — PendingChoice is set on state.
            - ``None`` no choice emitted (no requirements, no legal targets
              for a non-optional req).
        """
        from .pending_choice_helpers import create_choice_and_resolve
        from .targeting import Target, resolve_target_requirement_spec

        # Base case: all requirements satisfied — re-enter the activation.
        if idx >= len(reqs):
            new_action = dataclasses.replace(action, targets=accumulated)
            return self._handle_activate_registered_ability_sync(new_action, source)

        accumulated_ids: list[list[str]] = []
        for picks in accumulated:
            accumulated_ids.append([
                (t.id if hasattr(t, 'id') else t) for t in picks
            ])

        try:
            req = resolve_target_requirement_spec(
                reqs[idx], self.state, action.player_id, accumulated_ids
            )
        except TypeError:
            # Malformed spec — abort without cost paid.
            return []

        legal_ids = targeting.get_legal_targets(req, source, action.player_id)
        if not legal_ids:
            # No legal target. For optional requirements (count_type='up_to'
            # with min=0), advance with an empty pick list. Otherwise abort
            # cleanly — CR 602.1 says no cost is paid yet, so the player
            # simply walks away.
            if req.min_targets() == 0 and getattr(req, "divide_amount", None) is None:
                return self._emit_activate_target_choice_step(
                    action, ability, source, reqs, idx + 1,
                    accumulated + [[]], targeting,
                )
            return []

        # Build options for the modal.
        options: list[dict] = []
        for tid in legal_ids:
            obj = self.state.objects.get(tid)
            if obj is not None:
                label = getattr(obj, "name", None) or tid
                option = {"id": tid, "label": label, "name": label}
                if hasattr(obj, "characteristics"):
                    chs = obj.characteristics
                    if chs.toughness is not None:
                        option["life"] = (chs.toughness or 0) - int(
                            getattr(obj.state, "damage", 0) or 0
                        )
                    option["type"] = (
                        "creature"
                        if any(
                            t.name == "CREATURE"
                            for t in getattr(chs, "types", set()) or set()
                        )
                        else "permanent"
                    )
            else:
                player = self.state.players.get(tid)
                label = getattr(player, "name", None) or f"Player {tid[:8]}"
                option = {
                    "id": tid,
                    "label": label,
                    "name": label,
                    "type": "player",
                }
                if player is not None:
                    option["life"] = getattr(player, "life", 0)
            options.append(option)

        priority_sys = self
        state_snapshot = self.state

        divide_amount = getattr(req, "divide_amount", None)
        if divide_amount is not None:
            if callable(divide_amount):
                total_amount = int(divide_amount(self.state, action.player_id) or 0)
            else:
                total_amount = int(divide_amount or 0)

            if total_amount <= 0:
                return []

            def divide_handler(choice, selected, st):
                allocations: list[tuple[str, int]] = []
                if isinstance(selected, dict):
                    for tid, amt in selected.items():
                        allocations.append((str(tid), int(amt or 0)))
                elif isinstance(selected, list):
                    for item in selected:
                        if isinstance(item, dict):
                            tid = item.get("target_id") or item.get("id")
                            amt = int(item.get("amount", 0) or 0)
                            if tid:
                                allocations.append((str(tid), amt))
                        elif isinstance(item, tuple) and len(item) == 2:
                            allocations.append((str(item[0]), int(item[1] or 0)))

                picked: list[Target] = []
                for tid, amt in allocations:
                    if amt <= 0:
                        continue
                    is_player = tid in state_snapshot.players
                    picked.append(Target(
                        id=tid,
                        is_player=is_player,
                        divided_amount=amt,
                    ))
                return priority_sys._emit_activate_target_choice_step(
                    action, ability, source, reqs, idx + 1,
                    accumulated + [picked], targeting,
                )

            heuristic = [{"target_id": legal_ids[0], "amount": total_amount}]
            prompt = req.label or f"Allocate {total_amount} among targets"
            return create_choice_and_resolve(
                self.state,
                choice_type="divide_allocation",
                player_id=action.player_id,
                prompt=prompt,
                options=options,
                source_id=source.id,
                min_choices=1,
                max_choices=len(options),
                handler=divide_handler,
                heuristic_pick=heuristic,
                total_amount=total_amount,
                effect="damage",
                interaction_mode="overlay",
            )

        def handler(choice, selected, st):
            picked_ids = [s.get("id") if isinstance(s, dict) else s for s in selected]
            picked: list[Target] = []
            for tid in picked_ids:
                is_player = tid in state_snapshot.players
                picked.append(Target(id=tid, is_player=is_player))
            # Mirror the cast handler: clear the pending_choice here so the
            # recursive re-entry doesn't trip its own pending-choice guard
            # on the AI inline path (cast does this at priority.py:645).
            st.pending_choice = None
            return priority_sys._emit_activate_target_choice_step(
                action, ability, source, reqs, idx + 1,
                accumulated + [picked], targeting,
            )

        min_t = req.min_targets()
        max_t = req.max_targets()
        heuristic_count = max(1, min_t)
        heuristic_picks = legal_ids[:min(heuristic_count, len(legal_ids))]
        return create_choice_and_resolve(
            self.state,
            choice_type="target",
            player_id=action.player_id,
            prompt=req.label or "Choose a target",
            options=options,
            source_id=source.id,
            min_choices=min_t,
            max_choices=int(max_t) if max_t != float('inf') else len(options),
            handler=handler,
            heuristic_pick=heuristic_picks,
            interaction_mode="overlay",
        )

    def _handle_activate_registered_ability_sync(
        self, action: PlayerAction, source,
    ) -> list[Event]:
        """Sync core of registered ``activated:N`` ability dispatch.

        Factored out of ``_handle_activate_ability`` so the Phase 5b
        target-choice handler can re-enter the activation flow with baked-in
        ``action.targets``. The async outer handler also delegates here when
        ``action.ability_id`` starts with ``"activated:"``.

        Order matches CR 602.1: identify ability → emit cast-time target
        choice (if declared and empty) → pay costs → push stack item.
        """
        from .activated import (
            can_pay_activation,
            chosen_cost_steps,
            pay_activation_cost,
            record_activation,
        )
        from .cost_query import get_effective_activation_cost

        events: list[Event] = []
        pushed_stack_item = False

        if not action.ability_id or not action.ability_id.startswith("activated:"):
            return []
        try:
            idx = int(action.ability_id.split(":", 1)[1])
        except ValueError:
            return []
        abilities = getattr(source.state, "activated_abilities", []) or []
        if not (0 <= idx < len(abilities)):
            return []
        ability = abilities[idx]

        # Phase 5b: engine-authoritative cast-time targeting. If the ability
        # declares ``target_requirements`` and the action arrives without
        # pre-supplied targets, emit a chained PendingChoice and pause the
        # activation — BEFORE paying any cost (CR 602.1). Pre-supplied
        # targets (drag-to-target / AI ``_select_activated_targets``) skip
        # this path entirely.
        if (
            not action.targets
            and getattr(ability, 'target_requirements', None)
        ):
            from .targeting import TargetingSystem
            # Never start a new picker while another choice is pending.
            if self.state.pending_choice is not None:
                return []
            paused = self._emit_activate_target_choice_step(
                action, ability, source,
                ability.target_requirements, 0, [],
                TargetingSystem(self.state),
            )
            if paused is not None:
                return paused

        _is_active = (
            self.turn_manager is not None
            and self.turn_manager.turn_state.active_player_id == action.player_id
        )
        _is_main = False
        if self.turn_manager is not None:
            _is_main = self.turn_manager.turn_state.phase in (
                Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN
            )
        _stack_empty = (self.stack is None) or (len(self.stack.items) == 0)
        _x = int(getattr(action, 'x_value', 0) or 0)
        _effective_cost = None
        if ability.mana_cost is not None:
            _effective_cost = get_effective_activation_cost(
                ability, source, action.player_id, self.state,
            )
        waterbend = getattr(ability, 'waterbend', False) and _effective_cost is not None
        if not can_pay_activation(
            ability, source, self.state, action.player_id,
            mana_system=self.mana_system,
            is_active_player=_is_active,
            is_main_phase=_is_main,
            stack_empty=_stack_empty,
            x_value=_x,
            effective_mana_cost=(self._waterbend_offer_cost(action.player_id, _effective_cost,
                                                           source.id if ability.requires_tap else None)
                                 if waterbend else _effective_cost),
        ):
            return []
        # CR 602.2b: what pays a chosen cost part is picked now, after the
        # targets and before any cost is paid. Each pick re-enters here.
        picks = list(action.data.get("cost_picks") or [])
        steps = chosen_cost_steps(ability)
        if len(picks) < len(steps):
            return self._ask_activation_cost(action, ability, source, steps[len(picks)], picks, _x)
        # Waterbend: the artifacts and creatures that help are chosen, then
        # tapped, each paying {1} of the generic cost; mana pays the rest.
        if waterbend:
            helping = action.data.get("waterbend_help")
            if helping is None:
                return self._ask_waterbend_help(action, ability, source, _effective_cost)
            for oid in helping:
                self.state.objects[oid].state.tapped = True  # now, so mana pays none of it
                events.append(Event(type=EventType.TAP, payload={'object_id': oid},
                                    source=source.id, controller=action.player_id))
            _effective_cost = self._reduce_generic_cost(_effective_cost, len(helping))
        # Pay costs (mana paid via mana_system; tap/sac/etc emit events).
        events.extend(pay_activation_cost(
            ability, source, self.state, action.player_id,
            mana_system=self.mana_system,
            x_value=_x,
            effective_mana_cost=_effective_cost,
            chosen=picks,
        ))
        _src_id = source.id
        _effect_fn = ability.effect_fn

        try:
            _sig = inspect.signature(_effect_fn)
            _accepts_x = (
                'x_value' in _sig.parameters
                or any(
                    p.kind == inspect.Parameter.VAR_KEYWORD
                    for p in _sig.parameters.values()
                )
            )
        except (TypeError, ValueError):
            _accepts_x = False

        def _resolve_activated(targets, st: GameState) -> list[Event]:
            obj = st.objects.get(_src_id)
            if obj is None:
                return []
            flat: list = []
            for group in (targets or []):
                if isinstance(group, list):
                    flat.extend(group)
                else:
                    flat.append(group)
            if _accepts_x:
                return list(_effect_fn(obj, st, flat, x_value=_x) or [])
            return list(_effect_fn(obj, st, flat) or [])

        if self.stack and source.zone == ZoneType.HAND and source.card_def and source.card_def.adventure:
            return events + self._cast_half(action, source, source.card_def.adventure, _resolve_activated)
        if ability.special:
            record_activation(ability, self.state)
            return events + _resolve_activated(action.targets, self.state)
        if self.stack:
            self.stack.push(StackItem(
                id="",
                type=StackItemType.ACTIVATED_ABILITY,
                source_id=source.id,
                controller_id=action.player_id,
                chosen_targets=action.targets,
                resolve_fn=_resolve_activated,
                additional_data={'text': ability.description},
            ))
            pushed_stack_item = True
        record_activation(ability, self.state)
        # === Crime tracking (OTJ) ===
        from .crime import check_cast_targets_for_crime as _ccfc
        _crime_events = _ccfc(
            controller_id=action.player_id,
            targets=action.targets,
            state=self.state,
            source_id=action.source_id,
        )
        events.extend(_crime_events)
        events.append(Event(
            type=EventType.ACTIVATE,
            payload={
                'source_id': action.source_id,
                'ability_id': action.ability_id,
                'controller': action.player_id,
                'is_exhaust': bool(getattr(ability, 'is_exhaust', False)),
                'x_value': _x,
            },
        ))
        # Ward / TARGET_CHOSEN parity.
        if pushed_stack_item and action.targets:
            events.extend(build_target_chosen_events(
                action.source_id, action.player_id, action.targets,
            ))
        return events

    def _cast_half(self, action: PlayerAction, card, half, resolve_fn) -> list[Event]:
        """The spell on the other half of a card in the hand (an Omen, CR 720), paid for: while it is on the stack the card is
        that spell and no more, and ``resolve_fn`` says where the card goes. Countered, it goes to the graveyard."""
        was, card.state.cast_half, card.name = card.characteristics, True, half.name
        card.characteristics = Characteristics(types=set(half.types), colors=set(was.colors), mana_cost=half.mana_cost)
        self.stack.push(StackItem(
            id="", type=StackItemType.SPELL, source_id=card.id, card_id=card.id, controller_id=action.player_id,
            chosen_targets=action.targets, resolve_fn=resolve_fn, additional_data={'half': half.name, 'text': half.text},
        ))
        return [Event(
            type=EventType.CAST,
            payload={'spell_id': card.id, 'card_id': card.id, 'caster': action.player_id, 'controller': action.player_id,
                     'types': list(half.types), 'colors': list(was.colors), 'mana_value': ManaCost.parse(half.mana_cost).mana_value,
                     'from_zone_type': ZoneType.HAND},
            source=card.id, controller=action.player_id,
        ), *build_target_chosen_events(card.id, action.player_id, action.targets)]

    def _ask_activation_cost(self, action: PlayerAction, ability, source, step, picks: list, x_value: int) -> list[Event]:
        """Ask the controller what pays the chosen cost ``step``, then re-enter
        the activation with the picks. A step with exactly as many candidates
        as it needs is paid without asking. A bot seat is answered at once
        (``create_choice_and_resolve`` with ``heuristic_pick``)."""
        from .activated import cost_candidates

        candidates, needed = cost_candidates(step, ability, source, self.state, action.player_id, x_value)

        def go_on(picked: list[str]) -> list[Event]:
            data = {**action.data, "cost_picks": picks + [picked]}
            return self._handle_activate_registered_ability_sync(dataclasses.replace(action, data=data), source)

        return self._ask_chosen_cost(action.player_id, source, step, candidates, needed, go_on)

    def _ask_chosen_cost(self, player_id: str, source, step, candidates: list[str], needed: int,
                         go_on: Callable[[list[str]], list[Event]]) -> list[Event]:
        """Ask ``player_id`` which of ``candidates`` pay the chosen cost
        ``step`` of ``source`` (an ability's, or a spell's optional cost), then
        ``go_on(picked)``. A step with exactly as many candidates as it needs
        is paid without asking. Collect evidence takes any graveyard cards
        whose mana values total its N or more. A bot seat is answered at once
        (``create_choice_and_resolve`` with ``heuristic_pick``)."""
        from .pending_choice_helpers import create_choice_and_resolve

        evidence = step.kind == "collect_evidence"
        if not evidence and (needed == 0 or len(candidates) == needed):
            return go_on(candidates[:needed])

        def handler(choice, selected, st):
            st.pending_choice = None
            return go_on(self._coerce_selected_ids(selected))

        name = source.name
        fewest, most, validator = needed, needed, None
        heuristic = self._bot_cost_pick(step, candidates, needed, source.id)
        if step.kind == "remove_counter":
            options = [{"id": kind, "label": f"{kind} counter"} for kind in candidates]
            prompt = f"{name}: choose the counter to remove"
        elif evidence:
            from src.cards.interceptor_helpers import collect_evidence, mana_value

            options = [{"id": oid, "label": f"{self.state.objects[oid].name} ({mana_value(self.state.objects[oid])})"}
                       for oid in candidates]
            prompt = f"{name}: collect evidence {step.amount} (exile graveyard cards with total mana value " \
                     f"{step.amount} or more)"
            fewest, most = 1, len(candidates)
            heuristic = [e.payload["object_id"] for e in collect_evidence(player_id, step.amount, self.state, source.id) or []]

            def validator(choice, selected):
                total = sum(mana_value(self.state.objects[oid]) for oid in self._coerce_selected_ids(selected)
                            if oid in self.state.objects)
                if total >= step.amount:
                    return True, ""
                return False, f"Choose cards with total mana value {step.amount} or more"
        else:
            options = [{"id": oid, "label": self.state.objects[oid].name} for oid in candidates]
            prompt = {
                "sacrifice": f"{name}: choose what to sacrifice",
                "tap": f"{name}: choose what to tap",
                "blight": f"{name}: choose a creature to get {step.amount} -1/-1 counter"
                          + ("s" if step.amount != 1 else ""),
                "exile_from_graveyard": f"{name}: choose the graveyard card" + ("s" if needed != 1 else "")
                                        + " to exile",
            }[step.kind]
        return create_choice_and_resolve(
            self.state,
            choice_type=step.kind,
            player_id=player_id,
            prompt=prompt,
            options=options,
            source_id=source.id,
            min_choices=fewest,
            max_choices=most,
            handler=handler,
            heuristic_pick=heuristic,
            validator=validator,
        )

    def _optional_cost_candidates(self, optional: OptionalCost, player_id: str) -> list[str]:
        """What can pay a picked optional cost: the caster's graveyard cards
        for collect evidence, the creatures they control for blight."""
        if optional.kind == "collect_evidence":
            graveyard = self.state.zones.get(f"graveyard_{player_id}")
            return list(graveyard.objects) if graveyard else []
        battlefield = self.state.zones.get("battlefield")
        return [oid for oid in (battlefield.objects if battlefield else [])
                if (obj := self.state.objects.get(oid)) is not None and obj.controller == player_id
                and CardType.CREATURE in get_types(obj, self.state)]

    def _optional_cost_payable(self, optional: OptionalCost, player_id: str) -> bool:
        """Whether the caster can pay a picked optional cost now: graveyard
        cards of mana value N or more in all, or a creature to blight."""
        if optional.kind == "collect_evidence":
            from src.cards.interceptor_helpers import collect_evidence
            return bool(faults.effect(self.state, None, "cost", collect_evidence, player_id, optional.amount, self.state))
        return bool(self._optional_cost_candidates(optional, player_id))

    def _ask_optional_cost_pick(self, action: PlayerAction, card, optional: OptionalCost) -> list[Event]:
        """Ask what pays a picked optional cost (CR 601.2b, before the
        targets) and re-enter the cast with it in
        ``action.data["optional_cost_pick"]``; nothing is paid yet."""
        def go_on(picked: list[str]) -> list[Event]:
            return self._handle_cast_spell_sync(
                dataclasses.replace(action, data={**action.data, "optional_cost_pick": list(picked)}))

        candidates = self._optional_cost_candidates(optional, action.player_id)
        if not candidates:
            return []
        return self._ask_chosen_cost(action.player_id, card, optional.step, candidates, 1, go_on)

    def _pay_optional_cost(self, action: PlayerAction, card) -> None:
        """As a spell with an optional cost is cast: mark it paid or not for
        its resolve, and pay a picked cost with the rest (CR 601.2h): the
        graveyard cards exiled, or the -1/-1 counters put on the creature."""
        optional = parse_optional_cost(_card_text(card))
        if optional is None:
            return
        paid = action.ability_id == optional.ability_id
        setattr(card.state, optional.mark, paid)
        if not paid or optional.kind == "kicker":
            return
        picked = action.data.get("optional_cost_pick") or []
        if optional.kind == "collect_evidence":
            events = [Event(type=EventType.EXILE, payload={'object_id': oid}, source=card.id,
                            controller=action.player_id) for oid in picked]
        else:
            events = [Event(type=EventType.COUNTER_ADDED,
                            payload={'object_id': oid, 'counter_type': '-1/-1', 'amount': optional.amount},
                            source=card.id, controller=action.player_id) for oid in picked]
        self._emit_cost_events(events)

    def _waterbend_helpers(self, player_id: str, leave_out: Optional[str] = None) -> list[str]:
        """The untapped artifacts and creatures ``player_id`` controls that can
        help pay a waterbend cost, each paying {1}, but ``leave_out`` (an
        ability's source whose own cost taps it)."""
        battlefield = self.state.zones.get('battlefield')
        helpers = []
        for oid in (battlefield.objects if battlefield else []):
            obj = self.state.objects.get(oid)
            if obj is None or obj.controller != player_id or obj.state.tapped or oid == leave_out:
                continue
            if get_types(obj, self.state) & {CardType.ARTIFACT, CardType.CREATURE}:
                helpers.append(oid)
        return helpers

    def _makes_mana_now(self, obj, player_id: str) -> bool:
        return any(self._mana_ability_payable(obj, ab, player_id) for ab in mana_abilities(obj, player_id, self.state))

    def _waterbend_offer_cost(self, player_id: str, cost: ManaCost, leave_out: Optional[str] = None) -> ManaCost:
        """A waterbend cost for the offer: {1} less of the generic part for
        each helper that makes no mana now. One that does already counts as a
        mana source, so it is not counted twice."""
        free = [oid for oid in self._waterbend_helpers(player_id, leave_out)
                if not self._makes_mana_now(self.state.objects[oid], player_id)]
        return self._reduce_generic_cost(cost, len(free))

    def waterbend_payable(self, player_id: str, cost: ManaCost) -> bool:
        """Whether ``player_id`` can pay a waterbend ``cost`` now, tapping
        their artifacts and creatures to help (a ward's, The Unagi of Kyoshi
        Island's "Ward—Waterbend {4}")."""
        rest = self._waterbend_offer_cost(player_id, cost)
        return rest.is_free() or self.mana_system is None or self.mana_system.can_cast(player_id, rest)

    def _waterbend_rest_payable(self, cost: ManaCost, helping: list[str], player_id: str) -> bool:
        """Whether mana pays what ``helping`` (tapped first) leaves of ``cost``."""
        rest = self._reduce_generic_cost(cost, len(helping))
        if rest.is_free() or self.mana_system is None:
            return True
        objs = [self.state.objects[oid] for oid in helping]
        for obj in objs:
            obj.state.tapped = True
        try:
            return self.mana_system.can_cast(player_id, rest)
        finally:
            for obj in objs:
                obj.state.tapped = False

    def _ask_waterbend_help(self, action: PlayerAction, ability, source, cost: ManaCost) -> list[Event]:
        """An activated waterbend ability: ask which artifacts and creatures
        help (``ask_waterbend_help``), then re-enter the activation with them
        in ``action.data["waterbend_help"]``."""
        def go_on(helping: list[str]) -> list[Event]:
            data = {**action.data, "waterbend_help": list(helping)}
            return self._handle_activate_registered_ability_sync(dataclasses.replace(action, data=data), source)

        return self.ask_waterbend_help(action.player_id, source, cost, go_on,
                                       leave_out=source.id if ability.requires_tap else None)

    def ask_waterbend_help(self, player_id: str, source, cost: ManaCost,
                           go_on: Callable[[list[str]], list[Event]], *, leave_out: Optional[str] = None) -> list[Event]:
        """Ask which artifacts and creatures tap to help pay a waterbend cost
        of ``source`` (any number up to its generic part; none is an answer),
        then ``go_on(helping)``. An answer that leaves more than mana can pay
        is refused and the prompt stays. A bot seat helps with what makes no
        mana first, then with mana makers only as far as mana cannot pay the
        rest. With no helper, nothing is asked."""
        from .pending_choice_helpers import create_choice_and_resolve

        candidates = self._waterbend_helpers(player_id, leave_out)
        most = min(cost.generic, len(candidates))
        if most == 0:
            return go_on([])

        def validator(choice, selected):
            if self._waterbend_rest_payable(cost, self._coerce_selected_ids(selected), player_id):
                return True, ""
            return False, "Not enough mana for the rest: tap more to help"

        def handler(choice, selected, st):
            st.pending_choice = None
            return go_on(self._coerce_selected_ids(selected))

        order = self._bot_cost_pick(CostStep(kind="tap"), candidates, len(candidates), source.id)
        makes_mana = {oid for oid in order if self._makes_mana_now(self.state.objects[oid], player_id)}
        bot_pick = [oid for oid in order if oid not in makes_mana][:most]
        for oid in (oid for oid in order if oid in makes_mana):
            if len(bot_pick) >= most or self._waterbend_rest_payable(cost, bot_pick, player_id):
                break
            bot_pick.append(oid)

        return create_choice_and_resolve(
            self.state,
            choice_type="tap",
            player_id=player_id,
            prompt=f"{source.name}: tap artifacts and creatures to help (each pays {{1}})",
            options=[{"id": oid, "label": self.state.objects[oid].name} for oid in candidates],
            source_id=source.id,
            min_choices=0,
            max_choices=most,
            handler=handler,
            heuristic_pick=bot_pick,
            validator=validator,
        )

    def _bot_cost_pick(self, step, candidates: list[str], needed: int, source_id: str) -> list[str]:
        """A bot's picks for a chosen cost: its least valuable permanents for a
        sacrifice or a tap (the ability's own permanent last), its toughest
        creature for a Blight, a -1/-1 counter first for a counter to remove,
        else the first cards."""

        def value(oid):
            obj = self.state.objects[oid]
            return (oid == source_id, not obj.state.is_token,
                    ManaCost.parse(obj.characteristics.mana_cost or "").mana_value,
                    get_power(obj, self.state) or 0)

        if step.kind in ("sacrifice", "tap"):
            return sorted(candidates, key=value)[:needed]
        if step.kind == "blight":
            return sorted(candidates, key=lambda oid: -(get_toughness(self.state.objects[oid], self.state) or 0))[:needed]
        if step.kind == "remove_counter":
            return sorted(candidates, key=lambda kind: kind != "-1/-1")[:needed]
        return candidates[:needed]

    async def _notify_action_processed(self, action: PlayerAction) -> None:
        """
        Invoke the `on_action_processed` hook.

        - Supports both legacy callbacks with no args and newer callbacks that accept
          the processed `PlayerAction`.
        - Supports async callbacks by awaiting the return value if awaitable.
        """
        if not self.on_action_processed:
            return

        try:
            result = self.on_action_processed(action)
        except TypeError:
            # Back-compat for older callbacks: on_action_processed()
            result = self.on_action_processed()

        if inspect.isawaitable(result):
            await result

    def get_legal_actions(self, player_id: str) -> list[LegalAction]:
        """
        Get all legal actions for a player.
        """
        with steady(self.state):
            return self._list_legal_actions(player_id)

    def _list_legal_actions(self, player_id: str) -> list[LegalAction]:
        actions = []

        # Can always pass
        actions.append(LegalAction(
            type=ActionType.PASS,
            description="Pass priority"
        ))

        # Check if player can cast spells
        hand_key = f"hand_{player_id}"
        hand = self.state.zones.get(hand_key)

        if hand:
            for card_id in hand.objects:
                card = self.state.objects.get(card_id)
                if not card:
                    continue

                mana_cost_str = card.characteristics.mana_cost
                printed = ManaCost.parse(mana_cost_str or "")
                # Apply registered cost-reduction interceptors to the printed
                # cost before considering delve.
                cost = get_effective_mana_cost(card, player_id, self.state, base_cost=printed)
                delve_discount = self._delve_discount(card, player_id, cost)
                cost_for_cast = self._reduce_generic_cost(cost, delve_discount)
                std_plan = self._get_standard_additional_cost_plan(card)
                ctx = CastCostContext(
                    state=self.state,
                    mana_system=self.mana_system,
                    player_id=player_id,
                    casting_card_id=card_id,
                    casting_card_name=card.name,
                    casting_zone=card.zone,
                    base_mana_cost=cost_for_cast,
                    x_value=0,
                )

                # Don't accidentally allow cards with no printed mana cost.
                cost_override = cost_for_cast if (mana_cost_str and mana_cost_str.strip() != "") else None
                castable = self._can_cast(card, player_id, cost_override=cost_override) and self._can_pay_cost_plan(std_plan, ctx)
                if castable:
                    desc = f"Cast {card.name}"
                    if std_plan:
                        desc = f"{desc} ({describe_plan(std_plan)})"
                    actions.append(LegalAction(
                        type=ActionType.CAST_SPELL,
                        card_id=card_id,
                        description=desc,
                        requires_mana=not cost_for_cast.is_free(),
                        mana_cost=cost_for_cast
                    ))

                # An optional cost (kicker, "you may collect evidence N", "you
                # may blight N") is a cast of its own beside the plain one,
                # offered when the caster can pay it now.
                optional = parse_optional_cost(_card_text(card))
                if optional is not None and mana_cost_str:
                    optional_total = add_mana_costs(cost_for_cast, optional.mana)
                    if optional.kind == "kicker":
                        payable = (self._can_cast(card, player_id, cost_override=optional_total)
                                   and self._can_pay_cost_plan(std_plan, ctx, extra_mana=optional.mana))
                    else:
                        payable = castable and self._optional_cost_payable(optional, player_id)
                    if payable:
                        actions.append(LegalAction(
                            type=ActionType.CAST_SPELL,
                            card_id=card_id,
                            ability_id=optional.ability_id,
                            description=f"Cast {card.name} ({optional.words})",
                            requires_mana=not optional_total.is_free(),
                            mana_cost=optional_total,
                        ))

                # EOE Warp: an alternate cost from the hand, offered beside
                # the printed cost.
                if is_warp_castable_from_hand(card, self.state, player_id):
                    warp_cost = parse_warp_cost(
                        getattr(getattr(card, "card_def", None), "text", None)
                    )
                    if warp_cost is not None:
                        warp_ctx = CastCostContext(
                            state=self.state,
                            mana_system=self.mana_system,
                            player_id=player_id,
                            casting_card_id=card_id,
                            casting_card_name=card.name,
                            casting_zone=card.zone,
                            base_mana_cost=warp_cost,
                            x_value=0,
                        )
                        if self._can_cast(card, player_id, cost_override=warp_cost) and self._can_pay_cost_plan(std_plan, warp_ctx):
                            actions.append(LegalAction(
                                type=ActionType.CAST_SPELL,
                                card_id=card_id,
                                ability_id="hand:warp",
                                description=f"Cast {card.name} (warp {warp_cost.to_string()})",
                                requires_mana=not warp_cost.is_free(),
                                mana_cost=warp_cost,
                            ))

                # A room is cast as either door: its first is the plain cast above.
                door = second_door(card)
                if door is not None:
                    door_cost = get_effective_mana_cost(card, player_id, self.state, base_cost=ManaCost.parse(door.cost))
                    if self._can_cast(card, player_id, cost_override=door_cost):
                        actions.append(LegalAction(
                            type=ActionType.CAST_SPELL,
                            card_id=card_id,
                            ability_id="hand:door",
                            description=f"Cast {door.name}",
                            requires_mana=not door_cost.is_free(),
                            mana_cost=door_cost,
                        ))

                # DSK Impending: alternate cast cost from hand. The
                # alt cost route flags the object so its setup_interceptors
                # installs the time-counter / type-strip on ETB.
                if is_impending_castable_from_hand(card, self.state, player_id):
                    parsed_imp = parse_impending_cost(
                        getattr(getattr(card, "card_def", None), "text", None)
                    )
                    if parsed_imp is not None:
                        imp_n, imp_cost = parsed_imp
                        imp_ctx = CastCostContext(
                            state=self.state,
                            mana_system=self.mana_system,
                            player_id=player_id,
                            casting_card_id=card_id,
                            casting_card_name=card.name,
                            casting_zone=card.zone,
                            base_mana_cost=imp_cost,
                            x_value=0,
                        )
                        if self._can_cast(card, player_id, cost_override=imp_cost) and self._can_pay_cost_plan(std_plan, imp_ctx):
                            actions.append(LegalAction(
                                type=ActionType.CAST_SPELL,
                                card_id=card_id,
                                ability_id="hand:impending",
                                description=f"Cast {card.name} (impending {imp_n}—{imp_cost.to_string()})",
                                requires_mana=not imp_cost.is_free(),
                                mana_cost=imp_cost,
                            ))

        # Casting from graveyard (Flashback/Harmonize/Mayhem/etc.).
        graveyard_key = f"graveyard_{player_id}"
        graveyard = self.state.zones.get(graveyard_key)
        if graveyard:
            for card_id in graveyard.objects:
                card = self.state.objects.get(card_id)
                if not card or card.owner != player_id:
                    continue

                std_plan = self._get_standard_additional_cost_plan(card)
                options = self._get_graveyard_cast_options(card, player_id)
                for idx, option in enumerate(options):
                    mana_cost_str = card.characteristics.mana_cost
                    base_for_option = option.alt_mana_cost or ManaCost.parse(mana_cost_str or "")
                    # Apply registered cost-reduction interceptors to whichever
                    # base cost we're using (printed or alt like flashback).
                    cost_for_ui = get_effective_mana_cost(
                        card, player_id, self.state, base_cost=base_for_option,
                    )
                    delve_discount = self._delve_discount(card, player_id, cost_for_ui)
                    cost_for_cast = self._reduce_generic_cost(cost_for_ui, delve_discount)
                    full_plan = self._concat_cost_plans(std_plan, option.additional_cost_plan)
                    ctx = CastCostContext(
                        state=self.state,
                        mana_system=self.mana_system,
                        player_id=player_id,
                        casting_card_id=card_id,
                        casting_card_name=card.name,
                        casting_zone=card.zone,
                        base_mana_cost=cost_for_cast,
                        x_value=0,
                    )

                    # Only allow printed-cost options if a printed mana cost exists.
                    if option.alt_mana_cost is None and (not mana_cost_str or mana_cost_str.strip() == ""):
                        continue

                    if not self._can_cast(card, player_id, cost_override=cost_for_cast):
                        continue

                    if not self._can_pay_cost_plan(full_plan, ctx):
                        continue

                    desc = f"Cast {card.name} ({option.description_suffix})"
                    if full_plan:
                        desc = f"{desc}; {describe_plan(full_plan)}"
                    actions.append(LegalAction(
                        type=ActionType.CAST_SPELL,
                        card_id=card_id,
                        ability_id=self._cast_option_ability_id(ZoneType.GRAVEYARD, idx, option),
                        description=desc,
                        requires_mana=not cost_for_cast.is_free(),
                        mana_cost=cost_for_cast
                    ))
                if self._get_harmonize_cost(card) is not None and self._can_cast(card, player_id, cost_override=ManaCost()):
                    chosen = self._get_harmonize_cost(card).x_count > 0
                    most = self._most_x_with_help(card, player_id) if chosen else None
                    if most or not chosen and self._harmonize_helpers(card, player_id, 0):
                        actions.append(LegalAction(
                            type=ActionType.CAST_SPELL, card_id=card_id, ability_id=HARMONIZE_HELPED,
                            description=f"Cast {card.name} (harmonize, tapping a creature)", requires_mana=True,
                            mana_cost=self._get_harmonize_cost(card), most_x=most,
                        ))

            # Graveyard activated abilities (Unearth/Embalm/Eternalize/etc.).
            for card_id in graveyard.objects:
                card = self.state.objects.get(card_id)
                if not card or card.owner != player_id:
                    continue

                if CardType.CREATURE not in card.characteristics.types:
                    continue
                # Each is activated only as a sorcery, even on a flash card.
                if not self._sorcery_timing(player_id):
                    continue

                # Unearth
                unearth_cost = self._get_unearth_cost(card)
                if unearth_cost is not None and self._can_cast(card, player_id, cost_override=unearth_cost):
                    actions.append(LegalAction(
                        type=ActionType.ACTIVATE_ABILITY,
                        source_id=card_id,
                        ability_id="graveyard:unearth",
                        description=f"Unearth {card.name} ({unearth_cost.to_string()})",
                        requires_mana=not unearth_cost.is_free(),
                        mana_cost=unearth_cost,
                    ))

                # Embalm
                embalm_cost = self._get_embalm_cost(card)
                if embalm_cost is not None and self._can_cast(card, player_id, cost_override=embalm_cost):
                    actions.append(LegalAction(
                        type=ActionType.ACTIVATE_ABILITY,
                        source_id=card_id,
                        ability_id="graveyard:embalm",
                        description=f"Embalm {card.name} ({embalm_cost.to_string()})",
                        requires_mana=not embalm_cost.is_free(),
                        mana_cost=embalm_cost,
                    ))

                # Eternalize
                eternalize_cost = self._get_eternalize_cost(card)
                if eternalize_cost is not None and self._can_cast(card, player_id, cost_override=eternalize_cost):
                    actions.append(LegalAction(
                        type=ActionType.ACTIVATE_ABILITY,
                        source_id=card_id,
                        ability_id="graveyard:eternalize",
                        description=f"Eternalize {card.name} ({eternalize_cost.to_string()})",
                        requires_mana=not eternalize_cost.is_free(),
                        mana_cost=eternalize_cost,
                    ))

        # WOE Adventure: cast the main half of an Adventure card from exile.
        # Only the owner of a card flagged ``adventure_exile=True`` can cast
        # it from exile, and only for its printed mana cost.
        exile_zone = self.state.zones.get('exile')
        if exile_zone:
            for card_id in exile_zone.objects:
                card = self.state.objects.get(card_id)
                if not card or card.owner != player_id:
                    continue
                if not getattr(card.state, 'adventure_exile', False):
                    continue

                mana_cost_str = card.characteristics.mana_cost
                printed = ManaCost.parse(mana_cost_str or "")
                cost = get_effective_mana_cost(card, player_id, self.state, base_cost=printed)
                std_plan = self._get_standard_additional_cost_plan(card)
                ctx = CastCostContext(
                    state=self.state,
                    mana_system=self.mana_system,
                    player_id=player_id,
                    casting_card_id=card_id,
                    casting_card_name=card.name,
                    casting_zone=card.zone,
                    base_mana_cost=cost,
                    x_value=0,
                )

                cost_override = cost if (mana_cost_str and mana_cost_str.strip() != "") else None
                if cost_override is None:
                    continue
                if not self._can_cast(card, player_id, cost_override=cost_override):
                    continue
                if not self._can_pay_cost_plan(std_plan, ctx):
                    continue

                desc = f"Cast {card.name} (from exile, Adventure)"
                if std_plan:
                    desc = f"{desc}; {describe_plan(std_plan)}"
                actions.append(LegalAction(
                    type=ActionType.CAST_SPELL,
                    card_id=card_id,
                    ability_id="exile:adventure",
                    description=desc,
                    requires_mana=not cost.is_free(),
                    mana_cost=cost,
                ))

        # OTJ Plot: cast a plotted card from exile for free on a later turn,
        # sorcery-speed. ``can_cast_plotted`` enforces (a) the card is in
        # exile with a recorded plotted_turn (b) plot_cast_used is False
        # (c) current turn > plotted_turn (the "later turn" rule). We gate
        # this further to the controller's own main phase with empty stack
        # so Plot casts respect sorcery speed (CR 702.166c).
        if exile_zone:
            # Reuse the is_active/is_main/stack_empty flags computed below in
            # this method's later phase 4 section. They're not yet in scope
            # here, so we recompute (cheap).
            _plot_is_active = (
                self.turn_manager is not None
                and self.turn_manager.turn_state.active_player_id == player_id
            )
            _plot_is_main = False
            if self.turn_manager is not None:
                _plot_is_main = self.turn_manager.turn_state.phase in (
                    Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN
                )
            _plot_stack_empty = (self.stack is None) or (len(self.stack.items) == 0)

            if _plot_is_active and _plot_is_main and _plot_stack_empty:
                from .plot_saddle import can_cast_plotted
                for card_id in exile_zone.objects:
                    card = self.state.objects.get(card_id)
                    if not card or card.owner != player_id:
                        continue
                    if not can_cast_plotted(card, self.state):
                        continue
                    # Don't double-add if Adventure already surfaced this card.
                    if any(
                        a.card_id == card_id and a.ability_id == "exile:plot"
                        for a in actions
                    ):
                        continue
                    # Plot cast is free (mana cost = empty). Only additional
                    # cost plans (rare for Plot cards) still need to be payable.
                    std_plan = self._get_standard_additional_cost_plan(card)
                    free_cost = ManaCost()
                    ctx = CastCostContext(
                        state=self.state,
                        mana_system=self.mana_system,
                        player_id=player_id,
                        casting_card_id=card_id,
                        casting_card_name=card.name,
                        casting_zone=card.zone,
                        base_mana_cost=free_cost,
                        x_value=0,
                    )
                    if not self._can_pay_cost_plan(std_plan, ctx):
                        continue
                    desc = f"Cast {card.name} (plotted, free)"
                    if std_plan:
                        desc = f"{desc}; {describe_plan(std_plan)}"
                    actions.append(LegalAction(
                        type=ActionType.CAST_SPELL,
                        card_id=card_id,
                        ability_id="exile:plot",
                        description=desc,
                        requires_mana=False,
                        mana_cost=free_cost,
                    ))

        # === W7 cast-from-zone (legal actions surface) ===
        # Generic cast-from-zone permissions installed via cast_permission.py.
        # We surface a CAST_SPELL action for any card whose owner has a W7
        # grant in its current non-HAND zone. Bespoke handlers above have
        # already added their own actions; we skip cards that already produced
        # a flashback/adventure/etc. action this pass.
        existing_w7_keys = {
            (a.card_id, a.ability_id) for a in actions
            if a.type == ActionType.CAST_SPELL
        }
        for obj_id, candidate in self.state.objects.items():
            # Cross-controller impulse-exile (Boba Fett HoH: exile opp's
            # library, you may play) makes the prospective caster differ
            # from the card's owner. Accept either owner==player_id OR the
            # ``_playable_from_exile_by`` flag matching the player.
            owner_match = candidate.owner == player_id
            impulse_match = (
                candidate.zone == ZoneType.EXILE
                and getattr(candidate.state, "_playable_from_exile_by", None) == player_id
            )
            if not owner_match and not impulse_match:
                continue
            if candidate.zone in (ZoneType.HAND, ZoneType.STACK, ZoneType.BATTLEFIELD):
                continue
            if candidate.zone != ZoneType.EXILE and not live_queries(self.state, obj_id):
                continue  # nothing gives a permission
            if not _w7_is_castable_from_zone(obj_id, candidate.zone, self.state):
                # is_castable_from_zone uses obj.owner as the prospective
                # caster; for cross-controller impulse retry with player_id.
                if not _w7_query_cast_permission(obj_id, candidate.zone, player_id, self.state).get("allowed"):
                    continue
            if (obj_id, None) in existing_w7_keys:
                continue
            override = _w7_cast_cost_override_for(obj_id, candidate.zone, self.state)
            base = override if override is not None else \
                ManaCost.parse(candidate.characteristics.mana_cost or "")
            cost_for_cast = get_effective_mana_cost(
                candidate, player_id, self.state, base_cost=base,
            )
            mana_cost_str = candidate.characteristics.mana_cost
            cost_override_for_can = cost_for_cast if (
                override is not None or (mana_cost_str and mana_cost_str.strip() != "")
            ) else None
            if cost_override_for_can is None:
                continue
            if not self._can_cast(candidate, player_id, cost_override=cost_override_for_can):
                continue
            std_plan = self._get_standard_additional_cost_plan(candidate)
            ctx = CastCostContext(
                state=self.state,
                mana_system=self.mana_system,
                player_id=player_id,
                casting_card_id=obj_id,
                casting_card_name=candidate.name,
                casting_zone=candidate.zone,
                base_mana_cost=cost_for_cast,
                x_value=0,
            )
            if not self._can_pay_cost_plan(std_plan, ctx):
                continue
            place = "the top of your library" if candidate.zone == ZoneType.LIBRARY else candidate.zone.name.lower()
            desc = f"Cast {candidate.name} (from {place})"
            actions.append(LegalAction(
                type=ActionType.CAST_SPELL,
                card_id=obj_id,
                description=desc,
                requires_mana=not cost_for_cast.is_free(),
                mana_cost=cost_for_cast,
            ))
            optional = parse_optional_cost(_card_text(candidate))
            if optional is not None and optional.kind == "kicker":
                kicked = add_mana_costs(cost_for_cast, optional.mana)
                if self._can_cast(candidate, player_id, cost_override=kicked) and self._can_pay_cost_plan(std_plan, ctx, extra_mana=optional.mana):
                    actions.append(LegalAction(
                        type=ActionType.CAST_SPELL,
                        card_id=obj_id,
                        ability_id=optional.ability_id,
                        description=f"Cast {candidate.name} (from {place}, {optional.words})",
                        requires_mana=True,
                        mana_cost=kicked,
                    ))
        # === end W7 ===

        # A spell whose required targets cannot be chosen, or a Spree spell
        # with too few modes the caster can choose, is not offered.
        actions = [
            a for a in actions
            if a.type != ActionType.CAST_SPELL
            or (self._required_targets_exist(self.state.objects[a.card_id], player_id)
                and self._spree_castable(self.state.objects[a.card_id], player_id, a.mana_cost))
        ]

        # Check if player can play lands
        if self._can_play_land(player_id):
            if hand:
                for card_id in hand.objects:
                    card = self.state.objects.get(card_id)
                    if card and CardType.LAND in card.characteristics.types:
                        actions.append(LegalAction(
                            type=ActionType.PLAY_LAND,
                            card_id=card_id,
                            description=f"Play {card.name}"
                        ))
            if self._graveyard_land_permission_active(player_id):
                gy = self.state.zones.get(f"graveyard_{player_id}")
                if gy:
                    for card_id in gy.objects:
                        card = self.state.objects.get(card_id)
                        if not card or card.owner != player_id:
                            continue
                        if CardType.LAND not in card.characteristics.types:
                            continue
                        actions.append(LegalAction(
                            type=ActionType.PLAY_LAND,
                            card_id=card_id,
                            description=f"Play {card.name} (from graveyard)"
                        ))
            exile = self.state.zones.get('exile')
            for card_id in (exile.objects if exile else []):
                card = self.state.objects.get(card_id)
                if card is not None and self._exiled_land_playable(card, player_id):
                    actions.append(LegalAction(
                        type=ActionType.PLAY_LAND,
                        card_id=card_id,
                        description=f"Play {card.name} (from exile)"
                    ))

        # Check for activatable abilities on permanents
        battlefield = self.state.zones.get('battlefield')
        if battlefield:
            for obj_id in battlefield.objects:
                obj = self.state.objects.get(obj_id)
                if obj and obj.controller == player_id:
                    abilities = self._get_activatable_abilities(obj, player_id)
                    actions.extend(abilities)

            # Check for Vehicles that can be crewed
            crew_actions = self._get_crew_actions(player_id, battlefield)
            actions.extend(crew_actions)

        # Graveyard-zone activated abilities, registered by
        # card_def.setup_in_graveyard on ZONE_CHANGE → GRAVEYARD;
        # _get_activatable_abilities drops the card's battlefield abilities.
        # Only the card's owner can activate them.
        graveyard = self.state.zones.get(f'graveyard_{player_id}')
        if graveyard:
            for obj_id in graveyard.objects:
                obj = self.state.objects.get(obj_id)
                if obj and obj.owner == player_id and getattr(obj.state, 'activated_abilities', None):
                    abilities = self._get_activatable_abilities(obj, player_id)
                    actions.extend(abilities)

        # Hand-zone activated abilities (cycling, Adventure, Plot), registered
        # by card_def.setup_in_hand; _get_activatable_abilities drops the
        # card's battlefield abilities. Only the card's owner can activate them.
        hand_zone = self.state.zones.get(f'hand_{player_id}')
        if hand_zone:
            for obj_id in hand_zone.objects:
                obj = self.state.objects.get(obj_id)
                if obj and obj.owner == player_id and getattr(obj.state, 'activated_abilities', None):
                    abilities = self._get_activatable_abilities(obj, player_id)
                    actions.extend(abilities)

        # === Cycling (W8) ===
        # Re-tag any HAND-zone activated-ability action whose ability text is
        # "Cycling ..." with ActionType.CYCLE_CARD so AI/UI can filter cycling
        # actions separately. Dispatch still flows through the normal
        # activated-ability handler (it accepts CYCLE_CARD via the action
        # handler registry below). Cycling abilities are identified by the
        # description prefix set in src/engine/cycling.py.
        for la in actions:
            if (la.type == ActionType.ACTIVATE_ABILITY
                    and la.source_id is not None
                    and la.ability_id and la.ability_id.startswith("activated:")
                    and la.description.startswith("Activate ")
                    and ": Cycling " in la.description):
                source = self.state.objects.get(la.source_id)
                if source is not None and source.zone == ZoneType.HAND:
                    la.type = ActionType.CYCLE_CARD
                    la.card_id = source.id
                    # Trim "Activate <name>: " prefix; keep the cycling cost label.
                    la.description = la.description.split(": ", 1)[-1].replace(
                        "Cycling ", f"Cycle {source.name} for "
                    )
        # === end Cycling (W8) ===

        return actions

    def _get_standard_additional_cost_plan(self, card) -> Optional[CostPlan]:
        return extract_additional_cost_plan(_card_text(card))

    def _cast_option_ability_id(self, zone: ZoneType, idx: int, option: CastOption) -> str:
        """
        Produce a stable identifier for a specific cast option.

        We use LegalAction.ability_id for cast actions to disambiguate multiple
        supported ways to cast the same card (e.g., flashback vs harmonize).
        """
        suffix = (option.description_suffix or "").strip().lower()
        suffix = re.sub(r"\s+", "_", suffix)
        suffix = re.sub(r"[^a-z0-9_]+", "", suffix)

        cost_key = "printed"
        if option.alt_mana_cost is not None:
            # Strip braces so the id is safe for UI keys/URLs.
            cost_key = option.alt_mana_cost.to_string().replace("{", "").replace("}", "")
            cost_key = cost_key.replace("/", "_")

        # Include idx to guarantee uniqueness even if two options share a label/cost.
        return f"cast:{zone.name.lower()}:{idx}:{suffix}:{cost_key}"

    def _concat_cost_plans(self, a: Optional[CostPlan], b: Optional[CostPlan]) -> Optional[CostPlan]:
        if not a and not b:
            return None
        return tuple(a or ()) + tuple(b or ())

    def _can_pay_cost_plan(self, plan: Optional[CostPlan], ctx: CastCostContext, extra_mana: Optional[ManaCost] = None) -> bool:
        """
        Check whether a player can pay an additional-cost plan, including any extra mana.

        This is used for legal-action generation to avoid offering casts that would
        immediately fail due to missing discard fodder, sacrifice candidates, etc.
        """
        extra_mana = extra_mana or ManaCost()
        plan = plan or ()

        # Base case: all non-mana checks passed; ensure total mana is payable.
        if not plan:
            if not ctx.mana_system:
                return True
            total = add_mana_costs(ctx.base_mana_cost, extra_mana)
            casting_obj = ctx.state.objects.get(ctx.casting_card_id) if ctx.casting_card_id else None
            return ctx.mana_system.can_cast(
                ctx.player_id, total, ctx.x_value, for_card=casting_obj
            )

        step = plan[0]
        rest = plan[1:]

        if step.kind == "pay_life":
            player = ctx.state.players.get(ctx.player_id)
            if not player or player.life < step.amount:
                return False
            return self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "add_mana":
            return self._can_pay_cost_plan(rest, ctx, add_mana_costs(extra_mana, step.mana_cost or ManaCost()))

        if step.kind == "discard":
            eligible = eligible_hand_cards(ctx, step.allowed_types)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "sacrifice":
            eligible = eligible_battlefield_permanents(ctx, step.allowed_types)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "tap":
            eligible = eligible_battlefield_permanents(ctx, step.allowed_types, must_be_untapped=True)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "exile_from_graveyard":
            eligible = eligible_graveyard_cards(ctx)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "return_to_hand":
            eligible = eligible_battlefield_permanents(ctx)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "exile_you_control":
            eligible = eligible_battlefield_permanents(ctx, step.allowed_types)
            return len(eligible) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "remove_counters":
            totals = total_counters_on_creatures_you_control(ctx)
            return sum(totals.values()) >= step.amount and self._can_pay_cost_plan(rest, ctx, extra_mana)

        if step.kind == "or":
            for opt in (step.options or ()):
                combined = tuple(opt) + tuple(rest)
                if self._can_pay_cost_plan(combined, ctx, extra_mana):
                    return True
            return False

        # Unknown cost kind - treat as not payable to avoid offering illegal actions.
        return False

    def _get_flashback_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("flashback", _card_text(card))

    def _get_harmonize_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("harmonize", _card_text(card))

    def _harmonize_helped(self, card, player_id: str) -> dict[str, ManaCost]:
        """``card``'s harmonize cost with each creature that may be tapped to pay its power of the generic mana ({X} too)."""
        cost = self._get_harmonize_cost(card)
        if cost is None:
            return {}
        cost = get_effective_mana_cost(card, player_id, self.state, base_cost=cost)
        out = {}
        for obj_id in self.state.zones["battlefield"].objects:
            helper = self.state.objects[obj_id]
            if helper.controller == player_id and not helper.state.tapped and is_creature(helper, self.state):
                if (power := get_power(helper, self.state)) > 0:
                    out[obj_id] = dataclasses.replace(cost, helper=obj_id, helps=power)
        return out

    def _harmonize_helpers(self, card, player_id: str, x: int) -> dict[str, ManaCost]:
        """Those of them that pay for ``x``: a creature that has just come first, then the smallest that is enough."""
        ways = {i: c for i, c in self._harmonize_helped(card, player_id).items()
                if self.mana_system.can_cast(player_id, c, x, for_card=card)}
        return dict(sorted(ways.items(), key=lambda w: (not summoning_sick(self.state.objects[w[0]], self.state), w[1].helps)))

    def _most_x_with_help(self, card, player_id: str) -> int:
        """The most X that harmonize can pay for with a creature tapped, 0 when there is none."""
        ms, most = self.mana_system, 0
        for cost in self._harmonize_helped(card, player_id).values():
            upper = sum(ms.get_available_mana(player_id).values()) + ms.get_pool(player_id).total() + cost.helps
            while (x := most + 1) <= min(upper, 30) and ms.can_cast(player_id, cost, x, for_card=card):
                most = x
        return most

    def _ask_harmonize_helper(self, action: PlayerAction, card, ways: dict[str, ManaCost]) -> list[Event]:
        """Ask which creature helps to pay, and cast ``card`` with it."""
        from .pending_choice_helpers import create_choice_and_resolve

        def cast(choice, selected, st):
            st.pending_choice = None
            picked = self._coerce_selected_ids(selected)[0]
            return self._handle_cast_spell_sync(dataclasses.replace(action, data={**action.data, 'harmonize_helper': picked}))

        return create_choice_and_resolve(
            self.state, choice_type="target", player_id=action.player_id,
            prompt=f"{card.name}: tap a creature; its power comes off the cost",
            options=self._target_options(list(ways)), source_id=card.id, min_choices=1, max_choices=1,
            handler=cast, heuristic_pick=list(ways)[:1],
        )

    def _get_mayhem_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("mayhem", _card_text(card))

    def _get_disturb_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("disturb", _card_text(card))

    def _get_unearth_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("unearth", _card_text(card))

    def _get_embalm_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("embalm", _card_text(card))

    def _get_eternalize_cost(self, card) -> Optional[ManaCost]:
        return _keyword_cost("eternalize", _card_text(card))

    def _get_escape_cost_and_exile_count(self, card) -> tuple[Optional[ManaCost], int]:
        return _escape_cost_and_exile_count(_card_text(card))

    def _has_jump_start(self, card) -> bool:
        return _has_words(_JUMP_START_RE, _card_text(card))

    def _has_retrace(self, card) -> bool:
        return _has_words(_RETRACE_RE, _card_text(card))

    def _has_delve(self, card) -> bool:
        return _has_words(_DELVE_RE, _card_text(card))

    def _graveyard_cast_permission_active(self, player_id: str) -> bool:
        perms = getattr(self.state, "cast_from_graveyard_until", {}) or {}
        if player_id not in perms:
            return False
        expires = perms.get(player_id)
        if expires is None:
            return True
        return self.state.turn_number <= int(expires)

    def _graveyard_land_permission_active(self, player_id: str) -> bool:
        perms = getattr(self.state, "play_lands_from_graveyard_until", {}) or {}
        if player_id not in perms:
            return False
        expires = perms.get(player_id)
        if expires is None:
            return True
        return self.state.turn_number <= int(expires)

    def _exiled_land_playable(self, card, player_id: str) -> bool:
        """A land in exile that a permission lets ``player_id`` play now:
        "you may play that card this turn" (Tersa Lightshatter's flags, read
        by ``cast_permission._impulse_play_grant``) or a cast-from-exile grant
        (``make_castable_from_zone``). The turn's land play is checked apart."""
        if card.zone != ZoneType.EXILE or CardType.LAND not in card.characteristics.types:
            return False
        return bool(_w7_query_cast_permission(card.id, ZoneType.EXILE, player_id, self.state).get("allowed"))

    def _delve_discount(self, card, player_id: str, cost: ManaCost) -> int:
        """
        Compute the maximum Delve discount available for this cast.

        We only reduce the generic portion of the mana cost and we exclude the
        casting card itself when casting from the graveyard.
        """
        if not self._has_delve(card):
            return 0
        if cost.generic <= 0:
            return 0
        gy = self.state.zones.get(f"graveyard_{player_id}")
        if not gy:
            return 0
        eligible = [cid for cid in gy.objects if cid != getattr(card, "id", None)]
        return min(cost.generic, len(eligible))

    def _reduce_generic_cost(self, cost: ManaCost, reduce_by: int) -> ManaCost:
        if reduce_by <= 0:
            return cost
        return dataclasses.replace(cost, generic=max(0, cost.generic - int(reduce_by)), hybrid=list(cost.hybrid),
                                   phyrexian=list(cost.phyrexian))

    def _discarded_this_turn_by(self, card, player_id: str) -> bool:
        """Return True if this card was discarded by player_id during the current turn."""
        st = getattr(card, "state", None)
        if not st:
            return False

        last_turn = getattr(st, "last_discarded_turn", None)
        last_by = getattr(st, "last_discarded_by", None)
        return last_turn == self.state.turn_number and last_by == player_id

    def _get_graveyard_cast_options(self, card, player_id: str) -> list[CastOption]:
        """Return supported ways to cast this card from the graveyard."""
        options: list[CastOption] = []

        # Flashback: cast for flashback cost, then exile it.
        flashback_cost = self._get_flashback_cost(card)
        if flashback_cost is not None:
            options.append(CastOption(
                description_suffix="flashback",
                alt_mana_cost=flashback_cost,
                metadata={"flashback": True, "exile_on_leave_stack": True},
            ))

        # Harmonize: cast for harmonize cost, then exile it.
        harmonize_cost = self._get_harmonize_cost(card)
        if harmonize_cost is not None:
            options.append(CastOption(
                description_suffix="harmonize",
                alt_mana_cost=harmonize_cost,
                metadata={"harmonize": True, "exile_on_leave_stack": True},
            ))

        # Mayhem: cast for mayhem cost if discarded this turn. Does not exile.
        mayhem_cost = self._get_mayhem_cost(card)
        if mayhem_cost is not None and self._discarded_this_turn_by(card, player_id):
            options.append(CastOption(
                description_suffix="mayhem",
                alt_mana_cost=mayhem_cost,
                metadata={"mayhem": True},
            ))

        # Jump-start: cast for printed cost, discard a card, then exile it.
        if self._has_jump_start(card):
            options.append(CastOption(
                description_suffix="jump-start",
                alt_mana_cost=None,
                metadata={"jump_start": True, "exile_on_leave_stack": True},
                additional_cost_plan=(CostStep(kind="discard", amount=1),),
            ))

        # Retrace: cast for printed cost, discard a land card. Does not exile.
        if self._has_retrace(card):
            options.append(CastOption(
                description_suffix="retrace",
                alt_mana_cost=None,
                metadata={"retrace": True},
                additional_cost_plan=(CostStep(kind="discard", amount=1, allowed_types={CardType.LAND}),),
            ))

        # Escape: cast for escape cost, exile N other cards from your graveyard.
        escape_cost, escape_exile = self._get_escape_cost_and_exile_count(card)
        if escape_cost is not None and escape_exile > 0:
            options.append(CastOption(
                description_suffix="escape",
                alt_mana_cost=escape_cost,
                metadata={"escape": True},
                additional_cost_plan=(CostStep(kind="exile_from_graveyard", amount=escape_exile),),
            ))

        # Disturb: cast for disturb cost from graveyard, then exile it.
        disturb_cost = self._get_disturb_cost(card)
        if disturb_cost is not None:
            options.append(CastOption(
                description_suffix="disturb",
                alt_mana_cost=disturb_cost,
                metadata={"disturb": True, "exile_on_leave_stack": True},
            ))

        text = ""
        if getattr(card, "card_def", None) and getattr(card.card_def, "text", None):
            text = card.card_def.text or ""

        # Per-card graveyard permission with extra costs:
        #   "You may cast this card from your graveyard by ... in addition to paying its other costs."
        permission_plan = extract_graveyard_permission_cost_plan(text)
        if permission_plan is not None:
            options.append(CastOption(
                description_suffix="from graveyard",
                alt_mana_cost=None,
                metadata={"from_graveyard_permission": True},
                additional_cost_plan=permission_plan,
            ))

        # Generic unconditional permission (no extra cost).
        # We only support the unconditional form, to avoid incorrectly enabling
        # conditional variants like "Max speed — You may cast this card from your graveyard."
        if text:
            for line in text.splitlines():
                lowered = line.strip().lower()
                if lowered.startswith("you may cast this card from your graveyard."):
                    options.append(CastOption(
                        description_suffix="from graveyard",
                        alt_mana_cost=None,
                        metadata={},
                    ))
                    break

        # Global permission ("You may cast spells from your graveyard this turn").
        if self._graveyard_cast_permission_active(player_id):
            options.append(CastOption(
                description_suffix="from graveyard",
                alt_mana_cost=None,
                metadata={"from_graveyard_global": True},
            ))

        return options

    def _can_cast(self, card, player_id: str, *, cost_override: Optional[ManaCost] = None) -> bool:
        """Check if a player can cast a card (optionally using an alternate cost)."""
        # Check if it's a spell (not a land)
        if CardType.LAND in card.characteristics.types:
            return False

        # Cards without a mana cost cannot be cast (back faces of transform cards, etc.).
        # Exception: alternate costs like flashback can make them castable.
        # Note: {0} is a valid free cost, but "" or None means no mana cost defined.
        mana_cost_str = card.characteristics.mana_cost
        if (cost_override is None) and (not mana_cost_str or mana_cost_str.strip() == ""):
            return False

        # Instants and flash spells are cast whenever the caster has priority;
        # everything else at sorcery speed.
        if not self._sorcery_timing(player_id):
            if not (CardType.INSTANT in card.characteristics.types or self._has_flash(card)):
                return False

        # Check mana cost. If the caller didn't supply an override, apply any
        # registered cost-reduction interceptors to the printed cost. (When an
        # override IS supplied, callers are expected to have already routed it
        # through get_effective_mana_cost - the legal-action and cast-handler
        # entry points both do.)
        if cost_override is not None:
            cost = cost_override
        else:
            base = ManaCost.parse(mana_cost_str or "")
            cost = get_effective_mana_cost(card, player_id, self.state, base_cost=base)
        if self.mana_system and not cost.is_free():
            if not self.mana_system.can_cast(player_id, cost, for_card=card):
                return False

        return True

    def _sorcery_timing(self, player_id: str) -> bool:
        """A main phase of the player's own turn, with an empty stack."""
        if self.turn_manager:
            if self.turn_manager.phase not in (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN):
                return False
            if self.turn_manager.active_player != player_id:
                return False
        return not (self.stack and not self.stack.is_empty())

    def _has_flash(self, card) -> bool:
        """Flash printed as a keyword (``queries.printed_keywords``, the one
        reading of a card's keyword lines), a keyword ability or a grant."""
        text = card.card_def.text if card.card_def else None
        return 'flash' in printed_keywords(text) or has_ability(card, 'flash', self.state)

    def _required_targets_exist(self, card, player_id: str) -> bool:
        """CR 601.2c: a spell is cast only if each required target can be chosen.

        A spell with its own ``target_requirements`` needs each of them. A
        modal spell (``make_modal_resolve``) needs at least ``min_modes`` modes
        that can be chosen: a mode with no target requirement, or one whose
        requirements can each be met.
        """
        card_def = card.card_def
        reqs = getattr(card_def, 'target_requirements', None) if card_def else None
        if reqs:
            return self._targets_can_be_chosen(reqs, card, player_id)
        modal = modal_spell_modes(card_def.resolve if card_def else None)
        if modal is not None:
            mode_specs, min_modes = modal
            choosable = sum(
                1 for mode in mode_specs
                if self._targets_can_be_chosen(_mode_requirements(mode), card, player_id)
            )
            return choosable >= min_modes
        return True

    def _spree_castable(self, card, player_id: str, cost: Optional[ManaCost]) -> bool:
        """A Spree spell needs ``min_modes`` modes the caster can choose now,
        their costs added to ``cost`` (``spree.spree_is_castable``)."""
        if not _spree_is_card(card):
            return True
        base = cost if cost is not None else ManaCost.parse(card.characteristics.mana_cost or "")
        return _spree_is_castable(card, self.state, player_id, base)

    def _targets_can_be_chosen(self, reqs: list, card, player_id: str) -> bool:
        """Whether each of ``reqs`` can be met now, walked the way the cast
        handler's target prompt walks them (``_emit_cast_target_choice_step``):
        each needs ``min_targets()`` legal targets (one for a divided amount),
        and a requirement built from earlier picks sees the first legal ones."""
        if not reqs:
            return True
        targeting = TargetingSystem(self.state)
        picks: list[list[str]] = []
        for spec in reqs:
            try:
                req = resolve_target_requirement_spec(spec, self.state, player_id, picks)
            except TypeError:
                return False  # the cast handler aborts on a malformed spec too
            needed = req.min_targets()
            if getattr(req, 'divide_amount', None) is not None:
                needed = max(needed, 1)
            legal = targeting.get_legal_targets(req, card, player_id)
            if len(legal) < needed:
                return False
            picks.append(legal[:max(needed, 1)])
        return True

    def _can_play_land(self, player_id: str) -> bool:
        """Check if a player can play a land: in their own main phase, with nothing on the stack."""
        if self.stack and not self.stack.is_empty():
            return False
        return bool(self.turn_manager and self.turn_manager.can_play_land(player_id))

    def _max_affordable_x(
        self,
        ability,
        obj,
        player_id: str,
        effective_cost,
        *,
        is_active: bool = True,
        is_main: bool = True,
        stack_empty: bool = True,
    ) -> int:
        """Largest X an X-cost activated ability can actually pay for now.

        Probes the FULL activation-affordability check the engine applies at
        activation time (``can_pay_activation`` with a candidate ``x_value``)
        from an upper bound downward — so the returned X is payable by mana
        *and* by any non-mana X-gated cost (e.g. Winter, Cursed Rider's
        "Exile X artifact cards from your graveyard"). Probing mana alone
        (``can_cast``) could bake an X the non-mana gate forbids, producing a
        dead offer the AI can't actually pay. Returns 0 when there is no mana
        system, no {X} in the cost, or nothing beyond the fixed cost is
        affordable.
        """
        ms = self.mana_system
        if ms is None:
            return 0
        cost = effective_cost if effective_cost is not None else ability.mana_cost
        if cost is None:
            return 0
        x_count = int(getattr(cost, "x_count", 0) or 0)
        if x_count < 1:
            return 0
        # Upper bound on X = all mana the player could spend: current pool +
        # potential untapped-land mana (the mana check below draws on both).
        # get_available_mana over-counts dual lands, which is harmless — it only
        # seeds the probe; can_pay_activation (below) is authoritative (it
        # enforces mana, x_count, colour AND any non-mana X-gated cost). Cap so
        # a pathological optimistic count stays cheap (<=30 checks).
        upper = 0
        try:
            avail = ms.get_available_mana(player_id)
            upper += sum(int(v) for v in avail.values())
        except Exception:
            pass
        try:
            upper += int(ms.get_pool(player_id).total())
        except Exception:
            pass
        for candidate in range(max(0, min(upper, 30)), 0, -1):
            try:
                # Full check: mana (via can_cast, inside) PLUS non-mana X-gated
                # costs (exile-X-from-graveyard, etc.). Strictly tighter than
                # can_cast alone, so the baked X is always fully payable.
                if can_pay_activation(
                    ability, obj, self.state, player_id,
                    mana_system=ms,
                    is_active_player=is_active,
                    is_main_phase=is_main,
                    stack_empty=stack_empty,
                    x_value=candidate,
                    effective_mana_cost=cost,
                ):
                    return candidate
            except Exception:
                continue
        return 0

    def _get_activatable_abilities(
        self,
        obj,
        player_id: str
    ) -> list[LegalAction]:
        """
        Get the activatable abilities of a permanent, or of a card in hand or
        in the graveyard.

        Sources of abilities:
        - Phase 4: card-registered ``obj.state.activated_abilities`` (preferred
          path); off the battlefield only those written for the card's zone
        - On the battlefield only: mirrored abilities, planeswalker loyalty
          abilities without explicit targets, and tap-for-mana abilities from
          rules text
        """
        actions: list[LegalAction] = []
        on_battlefield = obj.zone == ZoneType.BATTLEFIELD
        if on_battlefield and is_sealed(obj, self.state):
            return actions

        # Phase 4: registered activated abilities.
        is_active = (
            self.turn_manager is not None
            and self.turn_manager.turn_state.active_player_id == player_id
        )
        is_main = False
        if self.turn_manager is not None:
            is_main = self.turn_manager.turn_state.phase in (
                Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN
            )
        stack_empty = (self.stack is None) or (len(self.stack.items) == 0)
        # CR 113.6: off the battlefield a card has only the abilities written
        # for its zone. activated_abilities lists its battlefield abilities
        # there too: Game.create_object runs setup_interceptors in every zone,
        # and a permanent keeps its abilities when it leaves the battlefield.
        # On the battlefield it lists what the card did from the hand, which
        # it does no more ("{1}{B}, Discard this card: ...").
        zone_abilities = None if on_battlefield else self._abilities_written_for_zone(obj, obj.zone)
        left_behind = self._abilities_left_behind(obj) if on_battlefield else None
        for idx, ability in enumerate(getattr(obj.state, "activated_abilities", []) or []):
            if zone_abilities is not None and _ability_identity(ability) not in zone_abilities:
                continue
            if left_behind and _ability_identity(ability) in left_behind:
                continue
            # Apply activated-cost reductions for the legality check. We use
            # x_value=0 here (we don't know the chosen X yet at the legal-
            # actions surface; the player will pick X when they activate).
            effective_cost = None
            if ability.mana_cost is not None:
                effective_cost = get_effective_activation_cost(
                    ability, obj, player_id, self.state,
                )
                if getattr(ability, 'waterbend', False):
                    effective_cost = self._waterbend_offer_cost(player_id, effective_cost,
                                                                  obj.id if ability.requires_tap else None)
            if not can_pay_activation(
                ability, obj, self.state, player_id,
                mana_system=self.mana_system,
                is_active_player=is_active,
                is_main_phase=is_main,
                stack_empty=stack_empty,
                effective_mana_cost=effective_cost,
            ):
                continue
            # CR 602.2b: an ability whose required targets cannot be chosen
            # is not activated (its activation would change nothing).
            if not self._targets_can_be_chosen(getattr(ability, 'target_requirements', None), obj, player_id):
                continue
            # X-cost activated abilities (e.g. Mirror Entity "{X}: ...").
            # The AI never chooses an X (it has no x-picker for activated
            # abilities), so it would execute at the default x_value=0 — a free
            # no-op that pays nothing, changes nothing, and is re-offered every
            # priority window. That ping-pong burns the 5000-iteration priority
            # cap and stalls games. Bake the max affordable X into the action so
            # the AI activates it meaningfully (and consumes mana, so it can't
            # be re-offered for free); skip the free X=0 case entirely for AI
            # players. Human players keep the normal surface (the UI prompts for
            # X), so only the AI's degenerate X=0 loop is removed.
            # Only AI players get the bake + X=0 suppression; humans keep
            # x_value=0 and the UI prompts for X (the serializer drops this
            # field anyway). Gating on is_ai_player keeps the human surface
            # provably unchanged.
            x_for_action = 0
            if getattr(ability, "has_x_cost", False) and self.is_ai_player(player_id):
                x_for_action = self._max_affordable_x(
                    ability, obj, player_id, effective_cost,
                    is_active=is_active, is_main=is_main, stack_empty=stack_empty,
                )
                if x_for_action < 1:
                    # Only an unproductive free X=0 activation is available —
                    # don't offer it to the AI (prevents the priority loop).
                    continue
            actions.append(LegalAction(
                type=ActionType.ACTIVATE_ABILITY,
                source_id=obj.id,
                ability_id=f"activated:{idx}",
                description=f"Activate {obj.name}: {ability.description}",
                requires_mana=bool(ability.mana_cost and not ability.mana_cost.is_free()),
                mana_cost=effective_cost or ability.mana_cost,
                x_value=x_for_action,
            ))

        if not on_battlefield:
            return actions

        # Marvin-style ability mirror: surface activated abilities copied
        # from other creatures (per a card-supplied predicate). The mirrored
        # ability descriptor is a transient view "owned" by ``obj``, so
        # legality applies to ``obj`` (e.g. {T} taps ``obj``, not the source).
        for mirror_view in get_mirrored_abilities(obj, self.state):
            src_obj_id = mirror_view.mirror_source_obj_id
            src_idx = mirror_view.mirror_source_ability_index
            if src_obj_id is None or src_idx is None:
                continue
            effective_cost = None
            if mirror_view.mana_cost is not None:
                effective_cost = get_effective_activation_cost(
                    mirror_view, obj, player_id, self.state,
                )
            if not can_pay_activation(
                mirror_view, obj, self.state, player_id,
                mana_system=self.mana_system,
                is_active_player=is_active,
                is_main_phase=is_main,
                stack_empty=stack_empty,
                effective_mana_cost=effective_cost,
            ):
                continue
            if not self._targets_can_be_chosen(getattr(mirror_view, 'target_requirements', None), obj, player_id):
                continue
            # Same free-X=0 priority-loop guard as the primary loop, for X-cost
            # MIRRORED abilities (e.g. Marvin, Murderous Mimic copying Mirror
            # Entity's "{X}:"): bake the max affordable X for AI players and skip
            # the degenerate X=0 so it isn't re-offered every priority window
            # (the mirror activation handler reads action.x_value).
            x_for_action = 0
            if getattr(mirror_view, "has_x_cost", False) and self.is_ai_player(player_id):
                x_for_action = self._max_affordable_x(
                    mirror_view, obj, player_id, effective_cost,
                    is_active=is_active, is_main=is_main, stack_empty=stack_empty,
                )
                if x_for_action < 1:
                    continue
            src_obj = self.state.objects.get(src_obj_id)
            src_name = src_obj.name if src_obj is not None else "source"
            actions.append(LegalAction(
                type=ActionType.ACTIVATE_ABILITY,
                source_id=obj.id,
                ability_id=f"mirror:{src_obj_id}:{src_idx}",
                description=(
                    f"Activate {obj.name} (mirror of {src_name}): "
                    f"{mirror_view.description}"
                ),
                requires_mana=bool(
                    mirror_view.mana_cost and not mirror_view.mana_cost.is_free()
                ),
                mana_cost=effective_cost or mirror_view.mana_cost,
                x_value=x_for_action,
            ))

        ability_lines = self._get_text_abilities(obj)
        from .planeswalker import _iter_loyalty_abilities
        registers_loyalty = any(_iter_loyalty_abilities(obj))

        for idx, line in enumerate(ability_lines):
            normalized = line.replace('−', '-').strip()

            # A station ability ("12+ | ...") works only while the permanent
            # has that many charge counters.
            station = STATION_RE.match(normalized)
            if station and obj.state.counters.get('charge', 0) < int(station.group(1)):
                continue

            # Planeswalker loyalty abilities: +N: ... / -N: ..., unless the
            # card registers its loyalty abilities (offered as activated:N).
            loyalty_match = re.match(r'^([+-]\d+)\s*:\s*(.+)$', normalized)
            if loyalty_match and CardType.PLANESWALKER in obj.characteristics.types:
                if registers_loyalty:
                    continue
                current_turn = self.state.turn_number
                if self._loyalty_activation_turn.get(obj.id) == current_turn:
                    # Planeswalkers can activate loyalty abilities only once each turn.
                    continue

                loyalty_cost = int(loyalty_match.group(1))
                effect_text = loyalty_match.group(2).strip()

                # Only surface non-targeted loyalty abilities for now.
                if 'target' in effect_text.lower():
                    continue

                current_loyalty = self._get_current_loyalty(obj)
                if loyalty_cost < 0 and current_loyalty < abs(loyalty_cost):
                    continue

                actions.append(LegalAction(
                    type=ActionType.ACTIVATE_ABILITY,
                    ability_id=f"loyalty:{idx}:{loyalty_cost}",
                    source_id=obj.id,
                    description=f"Activate {obj.name}: {line}"
                ))
                continue

        for ability in mana_abilities(obj, player_id, self.state):
            if not self._mana_ability_payable(obj, ability, player_id):
                continue
            choices = ability.choices() if ability.exact else ()
            if len(choices) > 1:
                # "{T}: Add {U} or {B}.": one action per colour, each named
                # in its id ("mana:0:U") and its line ("{T}: Add {U}.").
                actions.extend(
                    LegalAction(
                        type=ActionType.ACTIVATE_ABILITY,
                        ability_id=f"mana:{ability.index}:{letters}",
                        source_id=obj.id,
                        description=f"Activate {obj.name}: {chosen_line}",
                    )
                    for letters, chosen_line in choices
                )
            else:
                actions.append(LegalAction(
                    type=ActionType.ACTIVATE_ABILITY,
                    ability_id=f"mana:{ability.index}",
                    source_id=obj.id,
                    description=f"Activate {obj.name}: {ability.text}"
                ))

        return actions

    def _mana_ability_payable(self, obj, ability: ManaAbility, player_id: str) -> bool:
        """Whether ``player_id`` can activate ``obj``'s mana ability now.

        Its {T} is paid first, so the source must be untapped and free of
        summoning sickness, and it pays none of the rest of the cost: no mana
        from it, and it is not the creature a "Tap an untapped creature" cost
        taps.
        """
        cost = ability.cost
        if obj.state.tapped or summoning_sick(obj, self.state):
            return False
        if cost.counter and obj.state.counters.get(cost.counter[0], 0) < cost.counter[1]:
            return False
        obj.state.tapped = True
        try:
            return self._can_pay_cost_plan(cost.steps, self._text_mana_cost_context(obj, player_id, cost))
        finally:
            obj.state.tapped = False

    def _text_mana_cost_context(self, obj, player_id: str, cost: TextManaCost) -> CastCostContext:
        return CastCostContext(
            state=self.state, mana_system=self.mana_system, player_id=player_id,
            casting_card_id=obj.id, casting_card_name=obj.name, casting_zone=obj.zone,
            base_mana_cost=cost.mana,
        )

    def _activate_mana_ability_sync(self, action: PlayerAction, source) -> list[Event]:
        """A text mana ability tapped by hand: "mana:N", or "mana:N:<letters>"
        for one choice of an ability read exactly.

        A "Tap an untapped <type> you control" part with more candidates than
        it takes asks the controller which first, before any part of the
        cost is paid (CR 602.2b, as ``_ask_activation_cost`` does); each
        answer re-enters here with the picks in ``action.data["cost_picks"]``.
        Then the cost is paid ({T} first) and the mana added, restricted as
        the ability says.
        """
        parts = action.ability_id.split(":")
        try:
            line_idx = int(parts[1])
        except (IndexError, ValueError):
            return []
        ability = next(
            (ab for ab in mana_abilities(source, action.player_id, self.state) if ab.index == line_idx),
            None,
        )
        if ability is None or not self._mana_ability_payable(source, ability, action.player_id):
            return []
        ability_line = ability.text
        named = parts[2] if len(parts) > 2 else None
        if ability.exact:
            choices = dict(ability.choices())
            if named is None and len(choices) == 1:
                named = next(iter(choices))
            if named not in choices:
                return []
        elif named is not None:
            return []
        picks = list(action.data.get("cost_picks") or [])
        tap_steps = [step for step in ability.cost.steps if step.kind == 'tap']
        if len(picks) < len(tap_steps):
            return self._ask_mana_tap(action, source, ability.cost, tap_steps[len(picks)], picks)
        events = self._pay_text_mana_cost(source, ability.cost, action.player_id, tap_picks=picks)

        # "Spend this mana only to ...": the ability's own restriction, read
        # with this permanent as its source (so a chosen type is the one this
        # permanent chose).
        restriction_fn = ability.restriction
        restriction_text = ability.restriction_text
        mana_symbols = list(named) if ability.exact else self._parse_mana_symbols(ability_line)
        symbol_to_type = {
            'W': ManaType.WHITE,
            'U': ManaType.BLUE,
            'B': ManaType.BLACK,
            'R': ManaType.RED,
            'G': ManaType.GREEN,
            'C': ManaType.COLORLESS,
        }
        produced_any = False
        for symbol in mana_symbols:
            mana_type = symbol_to_type.get(symbol)
            if mana_type and self.mana_system:
                self.mana_system.produce_mana(
                    action.player_id, mana_type, 1,
                    source_id=source.id,
                    restriction=restriction_fn,
                    restriction_text=restriction_text,
                )
                payload = {
                    'player': action.player_id,
                    'color': mana_type.value,
                    'amount': 1,
                }
                if restriction_text:
                    payload['restriction'] = restriction_text
                events.append(Event(
                    type=EventType.MANA_PRODUCED,
                    payload=payload,
                    source=source.id,
                    controller=action.player_id
                ))
                produced_any = True

        # An ability whose amount mana.py does not read ("Add two mana of any
        # one color") adds that much colorless.
        if not produced_any:
            lower_line = ability_line.lower()
            any_color_match = re.search(
                r'add (\w+) mana (?:of any (?:one )?color|in any combination of colors)',
                lower_line,
            )
            if any_color_match and self.mana_system:
                amount_word = any_color_match.group(1)
                amount_map = {
                    'one': 1, 'a': 1, 'two': 2, 'three': 3,
                    'four': 4, 'five': 5, 'six': 6, 'seven': 7,
                    'eight': 8,
                }
                amount = amount_map.get(amount_word, 1)
                if amount_word.isdigit():
                    amount = int(amount_word)
                self.mana_system.produce_mana(
                    action.player_id, ManaType.COLORLESS, amount,
                    source_id=source.id,
                    restriction=restriction_fn,
                    restriction_text=restriction_text,
                )
                payload = {
                    'player': action.player_id,
                    'color': ManaType.COLORLESS.value,
                    'amount': amount,
                    'note': 'any-color fallback (colorless)',
                }
                if restriction_text:
                    payload['restriction'] = restriction_text
                events.append(Event(
                    type=EventType.MANA_PRODUCED,
                    payload=payload,
                    source=source.id,
                    controller=action.player_id,
                ))

        events.append(Event(
            type=EventType.ACTIVATE,
            payload={
                'source_id': action.source_id,
                'ability_id': action.ability_id,
                'controller': action.player_id
            }
        ))
        return events

    def _ask_mana_tap(self, action: PlayerAction, source, cost: TextManaCost, step, picks: list) -> list[Event]:
        """Ask which untapped permanents pay a mana ability's "Tap an untapped
        <type> you control", then re-enter the activation with the picks.
        Exactly as many candidates as it takes are tapped without asking; a
        bot seat takes ``_bot_cost_pick``'s."""
        from .pending_choice_helpers import create_choice_and_resolve

        taken = {oid for picked in picks for oid in picked}
        ctx = self._text_mana_cost_context(source, action.player_id, cost)
        candidates = [
            oid for oid in eligible_battlefield_permanents(ctx, step.allowed_types, must_be_untapped=True)
            if oid != source.id and oid not in taken
        ]
        needed = step.amount
        if len(candidates) < needed:
            return []

        def go_on(picked: list[str]) -> list[Event]:
            data = {**action.data, "cost_picks": picks + [list(picked)]}
            return self._activate_mana_ability_sync(dataclasses.replace(action, data=data), source)

        if len(candidates) == needed:
            return go_on(candidates)

        def handler(choice, selected, st):
            st.pending_choice = None
            return go_on(self._coerce_selected_ids(selected))

        return create_choice_and_resolve(
            self.state,
            choice_type="tap",
            player_id=action.player_id,
            prompt=f"{source.name}: choose what to tap",
            options=[{"id": oid, "label": self.state.objects[oid].name} for oid in candidates],
            source_id=source.id,
            min_choices=needed,
            max_choices=needed,
            handler=handler,
            heuristic_pick=self._bot_cost_pick(step, candidates, needed, source.id),
        )

    def _pay_text_mana_cost(self, source, cost: TextManaCost, player_id: str,
                            tap_picks: Optional[list] = None) -> list[Event]:
        """Pay a text mana ability's cost, {T} first so the source pays none of the rest.

        Mana is paid from the pool and untapped lands; each other part is an
        event: the taps, the counter, the sacrifice or exile of the source,
        the life and the exiled graveyard cards (the first ones, as
        activated.pay_activation_cost picks them). The source's own TAP
        carries ``for_mana``; a "Tap an untapped <type>" part taps the
        permanents in ``tap_picks`` (one list per such part, in order), or
        the first eligible ones.
        """
        def tap(obj, for_mana: bool = False) -> Event:
            obj.state.tapped = True  # now, so no later part of the cost uses it
            payload = {'object_id': obj.id, 'for_mana': True} if for_mana else {'object_id': obj.id}
            return Event(type=EventType.TAP, payload=payload, source=source.id, controller=player_id)

        picks = iter(tap_picks or [])
        events = [tap(source, for_mana=True)]
        if self.mana_system and not cost.mana.is_free():
            self.mana_system.pay_cost(player_id, cost.mana)
        if cost.counter:
            kind, amount = cost.counter
            events.append(Event(type=EventType.COUNTER_REMOVED,
                                payload={'object_id': source.id, 'counter_type': kind, 'amount': amount},
                                source=source.id, controller=player_id))
        if cost.sacrifice_self:
            events.append(Event(type=EventType.SACRIFICE,
                                payload={'object_id': source.id, 'controller': player_id},
                                source=source.id, controller=player_id))
        if cost.exile_self:
            events.append(Event(type=EventType.EXILE,
                                payload={'object_id': source.id, 'controller': player_id},
                                source=source.id, controller=player_id))
        ctx = self._text_mana_cost_context(source, player_id, cost)
        for step in cost.steps:
            if step.kind == 'pay_life':
                events.append(Event(type=EventType.LIFE_CHANGE,
                                    payload={'player': player_id, 'amount': -step.amount},
                                    source=source.id, controller=player_id))
            elif step.kind == 'tap':
                untapped = eligible_battlefield_permanents(ctx, step.allowed_types, must_be_untapped=True)
                picked = [oid for oid in next(picks, []) if oid in untapped]
                picked += [oid for oid in untapped if oid not in picked]
                events.extend(tap(self.state.objects[oid]) for oid in picked[:step.amount])
            elif step.kind == 'exile_from_graveyard':
                events.extend(
                    Event(type=EventType.EXILE, payload={'object_id': card_id, 'controller': player_id},
                          source=source.id, controller=player_id)
                    for card_id in eligible_graveyard_cards(ctx)[:step.amount]
                )
        return events

    def _abilities_left_behind(self, obj) -> Optional[frozenset]:
        """What the card of a permanent does from a hand or a graveyard only."""
        card = obj.card_def
        if card is None or not (getattr(card, 'setup_in_hand', None) or getattr(card, 'setup_in_graveyard', None)):
            return None
        return self._abilities_written_for_zone(obj, ZoneType.HAND) | self._abilities_written_for_zone(obj, ZoneType.GRAVEYARD)

    def _abilities_written_for_zone(self, obj, zone: ZoneType) -> frozenset:
        """The abilities ``obj`` has in ``zone``, off the battlefield.

        Those are what the zone's setup registers: ``card_def.setup_in_hand``
        (cycling, Adventure, Plot) or ``card_def.setup_in_graveyard``
        ("Exile this card from your graveyard: ..."). The setup runs once per
        card on a scratch copy; the result holds each ability's
        ``_ability_identity``. Any other zone has none.
        """
        setup_name = {
            ZoneType.HAND: 'setup_in_hand',
            ZoneType.GRAVEYARD: 'setup_in_graveyard',
        }.get(zone)
        setup = getattr(obj.card_def, setup_name, None) if setup_name and obj.card_def else None
        if not callable(setup):
            return frozenset()
        key = (id(obj.card_def), zone)
        if key not in self._zone_abilities:
            import copy
            from .types import GameObject, ObjectState
            scratch_state = GameState()
            scratch = GameObject(  # with the card's own id: a new one would be counted, and tell the other side of the card
                id=obj.id, name=obj.name, owner=obj.owner, controller=obj.controller,
                zone=zone, characteristics=copy.deepcopy(obj.card_def.characteristics),
                state=ObjectState(), card_def=obj.card_def, _state_ref=scratch_state,
            )
            setup(scratch, scratch_state)
            self._zone_abilities[key] = frozenset(
                _ability_identity(ability) for ability in scratch.state.activated_abilities or []
            )
        return self._zone_abilities[key]

    def _get_text_abilities(self, obj) -> list[str]:
        """The activated abilities in the card's rules text that the card has
        (``mana.text_abilities``), as written."""
        return [ability.text for ability in text_abilities(obj, self.state)]

    def _get_current_loyalty(self, obj) -> int:
        """Get current loyalty for a planeswalker, with a text fallback."""
        if 'loyalty' in obj.state.counters:
            return obj.state.counters['loyalty']

        text = obj.card_def.text if obj.card_def and obj.card_def.text else ""
        match = re.search(r'\[loyalty:\s*(\d+)\]', text, re.IGNORECASE)
        if match:
            return int(match.group(1))
        return 0

    def _parse_mana_symbols(self, ability_text: str) -> list[str]:
        """The mana symbols in the first sentence of an ability's effect, so
        a "Spend this mana only ..." sentence after it adds nothing."""
        if ':' not in ability_text:
            return []
        add_text = ability_text.split(':', 1)[1].split('.', 1)[0]
        return re.findall(r'\{([WUBRGC])\}', add_text)

    def _resolve_simple_non_target_ability(
        self,
        ability_text: str,
        source_id: str,
        player_id: str
    ) -> list[Event]:
        """
        Resolve simple non-targeted activated effects from text.

        This intentionally handles only a small safe subset.
        """
        text = ability_text.lower()
        events: list[Event] = []

        # Surveil N
        surveil_match = re.search(r'surveil (\d+)', text)
        if surveil_match:
            events.append(Event(
                type=EventType.SURVEIL,
                payload={'player': player_id, 'amount': int(surveil_match.group(1))},
                source=source_id
            ))

        # Scry N
        scry_match = re.search(r'scry (\d+)', text)
        if scry_match:
            events.append(Event(
                type=EventType.SCRY,
                payload={'player': player_id, 'amount': int(scry_match.group(1))},
                source=source_id
            ))

        # Draw cards
        draw_match = re.search(r'draw (\d+|a|an) cards?', text)
        if draw_match:
            amount_str = draw_match.group(1)
            amount = 1 if amount_str in ('a', 'an') else int(amount_str)
            events.append(Event(
                type=EventType.DRAW,
                payload={'player': player_id, 'count': amount},
                source=source_id
            ))

        return events

    def _get_crew_actions(self, player_id: str, battlefield) -> list[LegalAction]:
        """Get all valid crew actions for Vehicles."""

        actions = []

        # Find all Vehicles controlled by player
        vehicles = []
        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if (obj and obj.controller == player_id and
                'Vehicle' in obj.characteristics.subtypes and
                CardType.CREATURE not in obj.characteristics.types):  # Not already a creature
                # Parse crew cost from text or abilities
                crew_cost = self._get_crew_cost(obj)
                if crew_cost is not None:
                    vehicles.append((obj, crew_cost))

        if not vehicles:
            return actions

        # Find all untapped creatures that can crew
        available_crew = []
        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if (obj and obj.controller == player_id and
                CardType.CREATURE in obj.characteristics.types and
                not obj.state.tapped):
                power = get_power(obj, self.state)
                available_crew.append((obj, power))

        if not available_crew:
            return actions

        # For each vehicle, check if we have enough power to crew it
        for vehicle, crew_cost in vehicles:
            total_power = sum(p for _, p in available_crew)
            if total_power >= crew_cost:
                # Generate a simple crew option using minimum creatures needed
                crew_with = []
                power_used = 0
                for creature, power in sorted(available_crew, key=lambda x: -x[1]):  # Highest power first
                    if power_used >= crew_cost:
                        break
                    crew_with.append(creature.id)
                    power_used += power

                if power_used >= crew_cost:
                    actions.append(LegalAction(
                        type=ActionType.CREW,
                        card_id=vehicle.id,
                        description=f"Crew {vehicle.name} (power {crew_cost})",
                        crew_cost=crew_cost,
                        crew_with=crew_with
                    ))

        return actions

    def _get_crew_cost(self, vehicle) -> int:
        """Extract crew cost from a Vehicle's text or abilities."""
        # Check text for "Crew N" pattern
        text = getattr(vehicle, 'card_def', None)
        if text and hasattr(text, 'text'):
            text = text.text
        else:
            text = ""

        import re
        match = re.search(r'Crew (\d+)', text, re.IGNORECASE)
        if match:
            return int(match.group(1))

        # Check abilities
        for ability in vehicle.characteristics.abilities:
            if isinstance(ability, dict):
                keyword = ability.get('keyword', '')
                if keyword.lower().startswith('crew'):
                    # Try to extract number from "Crew 2" format
                    match = re.search(r'crew\s*(\d+)', keyword, re.IGNORECASE)
                    if match:
                        return int(match.group(1))

        # Default crew cost if Vehicle but no explicit cost found
        return 2

    async def _execute_action(self, action: PlayerAction) -> list[Event]:
        """Execute a player action."""
        handler = self._action_handlers.get(action.type)
        if handler:
            events = await handler(action)
            # Emit each event through the pipeline to actually apply changes
            if self.pipeline:
                for event in events:
                    self.pipeline.emit(event)
            return events
        return []

    async def _handle_pass(self, action: PlayerAction) -> list[Event]:
        """Handle passing priority."""
        return []

    async def _handle_cast_spell(self, action: PlayerAction) -> list[Event]:
        """Handle casting a spell."""
        # Keep the handler async for the main priority loop, but implement casting
        # synchronously so PendingChoice handlers (which are sync) can reuse it.
        return self._handle_cast_spell_sync(action)

    def _handle_cast_spell_sync(self, action: PlayerAction) -> list[Event]:
        """
        Synchronous cast implementation.

        Notes:
        - Additional costs may require player choices; in that case, this method
          sets `state.pending_choice` and returns [].
        - This method applies non-mana additional costs by emitting events through
          the pipeline immediately (before moving the spell to the stack).
        """
        if not action.card_id:
            return []

        # Never start resolving a cast while another choice is pending.
        if self.state.pending_choice is not None:
            return []

        card = self.state.objects.get(action.card_id)
        if not card:
            return []

        # An optional cost is announced by its own cast (CR 601.2b). What pays
        # a picked one is chosen first, then the targets; nothing is paid
        # until both are known (CR 601.2h).
        optional = None
        if action.ability_id in ("hand:kicker", "hand:additional"):
            optional = parse_optional_cost(_card_text(card))
            if optional is None or optional.ability_id != action.ability_id or (card.zone != ZoneType.HAND and optional.kind != "kicker"):
                return []
            if optional.kind != "kicker" and action.data.get("optional_cost_pick") is None:
                return self._ask_optional_cost_pick(action, card, optional)

        # Phase 5b: cast-time target picker via PendingChoice. If the card
        # declares ``target_requirements`` and the action didn't pre-supply
        # targets (drag-to-target casts and AI ``_select_targets_for_spell``
        # both pre-supply), emit a PendingChoice and pause the cast. The
        # choice handler re-enters this method with targets filled in.
        #
        # Multi-face support: when the cast action carries a face marker
        # (``action.data['_cast_face']`` set to ``'adventure'`` / ``'left'``
        # / ``'right'`` / ``'back'``), the engine first looks for
        # ``target_requirements`` on the named ``CardFace`` and falls back
        # to the parent CardDefinition if absent. Adventure spell halves
        # currently activate through ACTIVATE_ABILITY (with
        # ``targets_required``/``target_kind`` on the ActivatedAbility), so
        # this face-marker path is forward-compat for routing those
        # through CAST_SPELL. Cast-from-adventure-exile (the main creature/
        # enchantment half) still reads parent CardDefinition.target_requirements
        # because the main face IS the parent definition.
        if not action.targets and card.card_def is not None:
            face_reqs = None
            cast_face_id = action.data.get('_cast_face') if action.data else None
            if cast_face_id:
                face = getattr(card.card_def, cast_face_id, None)
                if face is not None:
                    face_reqs = getattr(face, 'target_requirements', None)
            reqs = face_reqs if face_reqs else getattr(card.card_def, 'target_requirements', None)
            if reqs:
                paused = self._emit_cast_target_choice_with(card, action, reqs)
                if paused is not None:
                    return paused

        # === W7 cast-from-zone (pre zone-check) ===
        # Generic cast-from-zone permission lookup. Runs BEFORE the bespoke
        # graveyard/adventure handling so a card whose only ticket out of a
        # non-HAND zone is a W7 grant still gets a chance to be cast. Bespoke
        # paths (Flashback, Adventure recursion, Warp) take precedence and are
        # consulted in their own branches below; we only set the override when
        # neither of those applies.
        w7_cost_override: Optional[ManaCost] = None
        if (card.zone not in (ZoneType.HAND, ZoneType.STACK)
                and action.ability_id in (None, "hand:kicker")
                and not getattr(card.state, 'adventure_exile', False)
                and _w7_is_castable_from_zone(card.id, card.zone, self.state)):
            w7_cost_override = _w7_cast_cost_override_for(card.id, card.zone, self.state)
        # === end W7 ===

        from_graveyard = card.zone == ZoneType.GRAVEYARD

        # WOE Adventure: cast the main half from exile for the printed cost.
        # The card must be flagged ``adventure_exile=True`` (set when the
        # Adventure activation paid its ``Exile this card`` cost) and owned
        # by the casting player.
        from_adventure_exile = (
            card.zone == ZoneType.EXILE
            and getattr(card.state, 'adventure_exile', False)
            and card.owner == action.player_id
            and (action.ability_id == "exile:adventure" or action.ability_id is None)
        )

        # OTJ Plot: cast a previously-plotted card from exile for free on
        # a later turn. The card must have ``state.plotted_turn`` set and
        # be owned by the casting player. ``can_cast_plotted`` already
        # enforces the "later turn" rule and that plot_cast_used is False.
        from .plot_saddle import can_cast_plotted as _can_cast_plotted
        from_plotted_exile = (
            card.zone == ZoneType.EXILE
            and action.ability_id == "exile:plot"
            and card.owner == action.player_id
            and _can_cast_plotted(card, self.state)
        )

        # Choose a single casting option when casting from the graveyard.
        # We still do not expose option selection via the action payload yet,
        # so we pick the first supported option (flashback/harmonize/mayhem/etc.).
        used_flashback = False
        used_harmonize = False
        used_mayhem = False
        used_warp = False
        exile_on_leave_stack = False
        option_plan: Optional[CostPlan] = None

        # === W7 cast-from-zone (graveyard fast path) ===
        # When a W7 grant exists for a graveyard card and no bespoke
        # graveyard option (Flashback/Harmonize/Mayhem/etc.) applies, route
        # through the W7 generic path so the action isn't rejected. Bespoke
        # paths still take precedence when available.
        w7_use_for_graveyard = (
            from_graveyard
            and _w7_is_castable_from_zone(card.id, card.zone, self.state)
            and not self._get_graveyard_cast_options(card, action.player_id)
        )

        if from_graveyard and not w7_use_for_graveyard:
            options = self._get_graveyard_cast_options(card, action.player_id)
            if not options:
                return []

            chosen = None
            if action.ability_id == HARMONIZE_HELPED:
                ways = self._harmonize_helpers(card, action.player_id, action.x_value)
                helper = action.data.get('harmonize_helper')
                if helper is None and len(ways) > 1:
                    return self._ask_harmonize_helper(action, card, ways)
                if (helped := ways.get(helper or next(iter(ways), ""))) is None:
                    return []
                chosen = CastOption("harmonize", helped, {"harmonize": True, "exile_on_leave_stack": True})
            elif action.ability_id:
                for idx, opt in enumerate(options):
                    if action.ability_id == self._cast_option_ability_id(ZoneType.GRAVEYARD, idx, opt):
                        chosen = opt
                        break
                if chosen is None:
                    # Client asked for an option we don't currently recognize as legal.
                    return []
            else:
                chosen = options[0]
            option_plan = chosen.additional_cost_plan

            used_flashback = bool(chosen.metadata.get("flashback"))
            used_harmonize = bool(chosen.metadata.get("harmonize"))
            used_mayhem = bool(chosen.metadata.get("mayhem"))
            exile_on_leave_stack = bool(chosen.metadata.get("exile_on_leave_stack"))

            paid_cost = chosen.alt_mana_cost or ManaCost.parse(card.characteristics.mana_cost or "")
        elif action.ability_id == "hand:warp" and is_warp_castable_from_hand(card, self.state, action.player_id):
            # EOE Warp: cast from hand for the warp cost; the cast site marks
            # the spell so its permanent is exiled at the next end step.
            warp_cost = parse_warp_cost(getattr(getattr(card, "card_def", None), "text", None))
            if warp_cost is None:
                return []
            paid_cost = warp_cost
            used_warp = True
        elif action.ability_id == "hand:door" and card.zone == ZoneType.HAND and second_door(card) is not None:
            paid_cost = ManaCost.parse(second_door(card).cost)
        elif action.ability_id == "hand:impending" and is_impending_castable_from_hand(card, self.state, action.player_id):
            # DSK Impending: cast from hand for the impending cost. Flag the
            # in-flight object so setup_interceptors detects the impending
            # path on ETB.
            parsed_imp = parse_impending_cost(getattr(getattr(card, "card_def", None), "text", None))
            if parsed_imp is None:
                return []
            paid_cost = parsed_imp[1]
            mark_impending_cast(card)
        elif from_adventure_exile:
            # WOE Adventure recursion: pay the printed mana cost. The
            # ``adventure_exile`` flag is cleared once the card actually
            # leaves exile (post stack-push), so an aborted cast leaves
            # the card castable from exile next time.
            paid_cost = ManaCost.parse(card.characteristics.mana_cost or "")
        elif from_plotted_exile:
            # OTJ Plot: cast for free. The ``plot_cast_used`` flag is set
            # after the cast commits (in _continue_cast_spell_with_additional_costs).
            # We flag this cast as a free alt-cost so the upfront affordability
            # check bypasses mana payment (mirrors Discover cast-for-free).
            paid_cost = ManaCost()
            action.data['_alt_cost'] = True
        else:
            # === W7 cast-from-zone (cost selection) ===
            # If a generic cast-from-zone permission applies (and we didn't
            # already use a bespoke alt-cost above), prefer the W7 cost
            # override. Falls back to the printed cost otherwise.
            paid_cost = w7_cost_override if w7_cost_override is not None else \
                ManaCost.parse(card.characteristics.mana_cost or "")

        printed_cost = ManaCost.parse(card.characteristics.mana_cost or "")

        # Apply registered cost-reduction interceptors before delve. We use the
        # already-resolved base (printed cost / flashback cost / warp cost) so
        # alternate casting modes still get reductions applied correctly.
        paid_cost = get_effective_mana_cost(
            card, action.player_id, self.state, base_cost=paid_cost,
        )

        # Delve: automatically apply the maximum generic-cost reduction available
        # for this cast, and pay it by exiling cards from the caster's graveyard.
        delve_exile_count = self._delve_discount(card, action.player_id, paid_cost)
        paid_cost = self._reduce_generic_cost(paid_cost, delve_exile_count)

        # === Spree (OTJ) ===
        # The modes are chosen, then each chosen mode's targets (CR 601.2c),
        # before any cost is paid; each answer re-enters this method with the
        # choice on the action (``spree_modes``, ``spree_targets``). The
        # chosen modes' costs are added to the spell's.
        spree_extra_mana = ManaCost()
        if _spree_is_card(card):
            spree_modes = _spree_get_modes(card)
            picked = action.data.get('spree_modes')
            if picked is None:
                if self.state.pending_choice is not None:
                    return []
                cap_min, cap_max = _spree_get_minmax(card)

                def _on_spree_chosen(indices: list, _state: GameState) -> list[Event]:
                    return self._handle_cast_spell_sync(
                        dataclasses.replace(action, data={**action.data, 'spree_modes': list(indices)}))

                events = _spree_open_prompt(
                    obj=card,
                    state=self.state,
                    caster=action.player_id,
                    base_cost=paid_cost,
                    modes=spree_modes,
                    min_modes=cap_min,
                    max_modes=cap_max,
                    on_complete=_on_spree_chosen,
                )
                if events:
                    self._emit_cost_events(events)
                # With too few modes to choose no prompt opens, and the cast
                # changes nothing.
                return []
            chosen_targets = dict(action.data.get('spree_targets') or {})
            for idx in picked:
                mode = spree_modes[idx]
                if mode.targets_required > 0 and idx not in chosen_targets:
                    return self._ask_spree_targets(action, card, idx, mode, chosen_targets)
            if not action.targets:
                action = dataclasses.replace(action, targets=[
                    list(chosen_targets[idx]) for idx in picked if idx in chosen_targets])
            spree_extra_mana = _spree_total_extra_cost(spree_modes, picked)
        # === end Spree ===
        # The kicker's mana is paid with the spell's.
        extra_mana = add_mana_costs(spree_extra_mana, optional.mana) if optional is not None else spree_extra_mana

        # Build additional cost plan(s).
        std_plan = self._get_standard_additional_cost_plan(card)
        full_plan = self._concat_cost_plans(std_plan, option_plan)

        ctx = CastCostContext(
            state=self.state,
            mana_system=self.mana_system,
            player_id=action.player_id,
            casting_card_id=card.id,
            casting_card_name=card.name,
            casting_zone=card.zone,
            base_mana_cost=paid_cost,
            x_value=action.x_value,
        )

        # === Discover cast-for-free (W11) ===
        # When casting "without paying its mana cost" (action.data['_alt_cost']),
        # bypass the upfront affordability check (additional non-mana costs
        # still apply, but the mana base cost should not block the cast).
        # We swap in a free base_cost just for the precheck; the actual
        # mana skip happens in _continue_cast_spell_with_additional_costs.
        if action.data.get('_alt_cost'):
            free_ctx = CastCostContext(
                state=self.state,
                mana_system=self.mana_system,
                player_id=action.player_id,
                casting_card_id=card.id,
                casting_card_name=card.name,
                casting_zone=card.zone,
                base_mana_cost=ManaCost(),  # free
                x_value=0,
            )
            if not self._can_pay_cost_plan(full_plan, free_ctx, extra_mana=extra_mana):
                return []
        elif not self._can_pay_cost_plan(full_plan, ctx, extra_mana=extra_mana):
            return []
        # === end Discover cast-for-free ===

        return self._continue_cast_spell_with_additional_costs(
            action=action,
            paid_cost=paid_cost,
            printed_cost=printed_cost,
            plan=tuple(full_plan or ()),
            extra_mana=extra_mana,
            from_graveyard=from_graveyard,
            used_flashback=used_flashback,
            used_harmonize=used_harmonize,
            used_mayhem=used_mayhem,
            used_warp=used_warp,
            exile_on_leave_stack=exile_on_leave_stack,
            delve_exile_count=delve_exile_count,
        )

    def _ask_spree_targets(self, action: PlayerAction, card, idx: int, mode, chosen: dict) -> list[Event]:
        """Ask the targets of the chosen Spree mode ``idx`` and re-enter the
        cast with them. With fewer legal targets than the mode takes, the cast
        changes nothing. A bot seat takes the first legal targets."""
        from .pending_choice_helpers import create_choice_and_resolve

        legal = _spree_mode_targets(card, self.state, mode)
        needed = mode.targets_required
        if len(legal) < needed:
            return []

        def handler(choice, selected, st):
            st.pending_choice = None
            picked = self._coerce_selected_ids(selected)[:needed]
            return self._handle_cast_spell_sync(dataclasses.replace(
                action, data={**action.data, 'spree_targets': {**chosen, idx: picked}}))

        return create_choice_and_resolve(
            self.state,
            choice_type="target",
            player_id=action.player_id,
            prompt=f"{card.name}: {mode.description or mode.name}",
            options=self._target_options(legal),
            source_id=card.id,
            min_choices=needed,
            max_choices=needed,
            handler=handler,
            heuristic_pick=legal[:needed],
        )

    def _target_options(self, target_ids: list[str]) -> list[dict]:
        """A target prompt's options: each object by name, each player by
        name, with the type and life the client's target chips read."""
        options: list[dict] = []
        for tid in target_ids:
            obj = self.state.objects.get(tid)
            if obj is not None:
                label = getattr(obj, "name", None) or tid
                option = {"id": tid, "label": label, "name": label}
                chs = obj.characteristics
                if chs.toughness is not None:
                    option["life"] = (chs.toughness or 0) - int(getattr(obj.state, "damage", 0) or 0)
                option["type"] = "creature" if CardType.CREATURE in (chs.types or set()) else "permanent"
            else:
                player = self.state.players.get(tid)
                label = getattr(player, "name", None) or f"Player {tid[:8]}"
                option = {"id": tid, "label": label, "name": label, "type": "player"}
                if player is not None:
                    option["life"] = getattr(player, "life", 0)
            options.append(option)
        return options

    def _emit_cost_events(self, events: list[Event]) -> None:
        """Emit cost-payment events immediately so later cost steps see updated state."""
        if not events:
            return
        if not self.pipeline:
            return
        for e in events:
            self.pipeline.emit(e)

    def _coerce_selected_ids(self, selected: list[Any]) -> list[str]:
        ids: list[str] = []
        for s in selected or []:
            if isinstance(s, dict):
                sid = s.get("id") or s.get("target_id") or s.get("index")
                if sid is not None:
                    ids.append(str(sid))
            else:
                ids.append(str(s))
        return ids

    def _continue_cast_spell_with_additional_costs(
        self,
        *,
        action: PlayerAction,
        paid_cost: ManaCost,
        printed_cost: ManaCost,
        plan: CostPlan,
        extra_mana: ManaCost,
        from_graveyard: bool,
        used_flashback: bool,
        used_harmonize: bool,
        used_mayhem: bool,
        exile_on_leave_stack: bool,
        delve_exile_count: int = 0,
        used_warp: bool = False,
    ) -> list[Event]:
        """
        Process (and pay) additional costs until either:
        - another player choice is required (pending_choice set, returns []), or
        - costs are fully paid and the spell is put on the stack (returns [CAST]).
        """
        if not action.card_id:
            return []

        card = self.state.objects.get(action.card_id)
        if not card:
            return []

        # Rebuild context each time so eligibility checks see updated state.
        ctx = CastCostContext(
            state=self.state,
            mana_system=self.mana_system,
            player_id=action.player_id,
            casting_card_id=card.id,
            casting_card_name=card.name,
            casting_zone=card.zone,
            base_mana_cost=paid_cost,
            x_value=action.x_value,
        )

        # If all additional costs are done, pay mana and cast.
        if not plan:
            # Delve: pay for {1} per exiled card by exiling from our graveyard.
            # We model this as an automatic maximum reduction (no prompt).
            effective_paid_cost = paid_cost
            if delve_exile_count and delve_exile_count > 0:
                eligible = eligible_graveyard_cards(ctx)
                actual = min(int(delve_exile_count), len(eligible))
                missing = int(delve_exile_count) - actual

                # If we can't exile as many cards as we discounted (because some other
                # cost step already moved cards out of the graveyard), undo the
                # over-discount by adding generic mana back.
                if missing > 0:
                    effective_paid_cost = ManaCost(
                        white=paid_cost.white,
                        blue=paid_cost.blue,
                        black=paid_cost.black,
                        red=paid_cost.red,
                        green=paid_cost.green,
                        colorless=paid_cost.colorless,
                        generic=paid_cost.generic + missing,
                        snow=paid_cost.snow,
                        x_count=paid_cost.x_count,
                        hybrid=list(paid_cost.hybrid),
                        phyrexian=list(paid_cost.phyrexian),
                    )

                to_exile = list(eligible[:actual])
                self._emit_cost_events([
                    Event(
                        type=EventType.EXILE,
                        payload={'object_id': cid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for cid in to_exile
                ])

            total_cost = add_mana_costs(effective_paid_cost, extra_mana)
            # === Discover cast-for-free (W11) ===
            # Discover (CR 702.166) lets the player cast the discovered card
            # "without paying its mana cost". The discover handler routes the
            # cast through this path with action.data['_alt_cost'] set. We
            # skip the mana-payment step and still let the rest of the cast
            # pipeline run (targets, SPELL_CAST, CRIME_COMMITTED, etc.).
            # X-cost spells: when cast for free, X is 0 (CR 107.3f); we honor
            # whatever action.x_value the caller supplies (default 0).
            alt_cost = bool(action.data.get('_alt_cost'))
            if self.mana_system and not total_cost.is_free() and not alt_cost:
                # Pass the card being cast so restricted mana ("Spend this
                # mana only to cast ...") is honoured.
                self.mana_system.pay_cost(
                    action.player_id, total_cost, action.x_value,
                    for_card=card,
                )
            # === end Discover cast-for-free ===
            self._pay_optional_cost(action, card)

            # BLB Expend tracking: record total mana spent on this cast and
            # fire EXPEND_4/EXPEND_8 threshold events if crossed.
            mv_spent = int(total_cost.mana_value or 0) + int(action.x_value or 0)
            if mv_spent > 0:
                from .blb_mechanics import record_mana_spent_for_expend
                expend_events = record_mana_spent_for_expend(
                    self.state, action.player_id, mv_spent, source_id=action.card_id,
                )
                if expend_events and self.pipeline:
                    for ev in expend_events:
                        self.pipeline.emit(ev)

            # WOE Adventure recursion: clear the cast-from-exile flag now that
            # we're committed to moving the card from exile to the stack. This
            # ensures an aborted cast (rare path) leaves the card still flagged.
            if card.zone == ZoneType.EXILE and getattr(card.state, 'adventure_exile', False):
                card.state.adventure_exile = False
            # Warp: a card cast from its warp exile has left it.
            clear_warp_exile(card)

            # OTJ Plot: mark the plotted cast as consumed so the card can't
            # be cast for free a second time. ``plotted_turn`` is cleared
            # too so ``can_cast_plotted`` returns False on subsequent passes.
            # We do this once we're committed to the cast (mirrors the
            # Adventure flag-clear above). Only triggers when this cast is
            # specifically the plotted-cast ability (``exile:plot``).
            if (card.zone == ZoneType.EXILE
                    and action.ability_id == "exile:plot"
                    and getattr(card.state, 'plotted_turn', None) is not None
                    and not getattr(card.state, 'plot_cast_used', False)):
                card.state.plot_cast_used = True
                card.state.plotted_turn = None

            # Spree: the modes and targets chosen, for the resolve to read.
            if action.data.get('spree_modes') is not None:
                _spree_record_modes(self.state, card.id, action.data['spree_modes'])
                _spree_record_targets(self.state, card.id, action.data.get('spree_targets') or {})

            if (both := doors(card)):
                card.state.cast_door = both[action.ability_id == "hand:door"].name

            cast_from = card.zone  # the stack takes it from there
            stack_item_id_for_conspire: Optional[str] = None
            if self.stack:
                from .stack import SpellBuilder
                builder = SpellBuilder(self.state, self.stack)
                item = builder.cast_spell(
                    card_id=action.card_id,
                    controller_id=action.player_id,
                    targets=action.targets,
                    x_value=action.x_value,
                    modes=action.modes,
                    additional_data={
                        'from_graveyard': from_graveyard,
                        'flashback': used_flashback,
                        'harmonize': used_harmonize,
                        'mayhem': used_mayhem,
                        'warp': used_warp,
                        'exile_on_leave_stack': exile_on_leave_stack,
                    }
                )
                self.stack.push(item)
                stack_item_id_for_conspire = item.id

            # === Conspire (W29) ===
            # CR 702.78: "As you cast a noncreature spell, you may tap two
            # untapped creatures you control that share a color with it.
            # When you do, copy that spell." We open the optional conspire
            # prompt now (the spell is on the stack and we know its stack
            # item id). If no human handler is attached or there are no two
            # color-sharing creatures, the helper auto-declines (no prompt
            # opens), so legacy tests aren't affected. The choice handler
            # (when accepted) emits TAP, CONSPIRE_TRIGGERED, and
            # COPY_STACK_ITEM events through ``submit_choice``'s normal
            # event-emission path.
            if (stack_item_id_for_conspire is not None
                    and not _conspire_is_handled(self.state, action.card_id)):
                grants = _conspire_find_grants(
                    self.state, action.player_id, card,
                )
                if grants:
                    _conspire_mark_handled(self.state, action.card_id)
                    _conspire_open_prompt(
                        state=self.state,
                        spell_obj=card,
                        spell_stack_item_id=stack_item_id_for_conspire,
                        caster=action.player_id,
                        grant=grants[0],
                    )
            # === end Conspire ===

            # Ward / TARGET_CHOSEN: now that the spell's chosen targets are
            # committed to a stack item, fire one TARGET_CHOSEN per (spell,
            # target) pair so static abilities like Ward can react. We do this
            # here (instead of stack.push) so we don't double-fire when the
            # same item is pushed via multiple paths in tests.
            target_chosen_events = build_target_chosen_events(
                spell_id=action.card_id,
                controller_id=action.player_id,
                targets=action.targets,
            )

            # === Crime tracking (OTJ) ===
            # CR 701.55: a player commits a crime as they cast a spell that
            # targets opponents / opp's permanents / opp's GY cards. Detect
            # and emit CRIME_COMMITTED for any pre-chosen targets on this
            # cast; choices made via PendingChoice are detected in
            # ``Game.submit_choice`` instead.
            from .crime import check_cast_targets_for_crime
            crime_events = check_cast_targets_for_crime(
                controller_id=action.player_id,
                targets=action.targets,
                state=self.state,
                source_id=action.card_id,
            )

            # EOE Warp: mark the spell so its permanent is exiled at the next
            # end step (a spell cast any other way is not, even if an earlier
            # warped cast of this card was countered).
            extra_events: list[Event] = []
            if not used_warp:
                clear_warp_pending(card)
            else:
                mark_warp_cast(card)
                # Schedule the end-step exile interceptor immediately. The
                # interceptor itself only triggers an exile if the object is
                # on the battlefield at the next end step, so it's safe to
                # register now even though the spell is currently on the
                # stack.
                schedule_warp_exile_for_object(self.state, card, action.player_id)
                extra_events.append(Event(
                    type=EventType.WARP_CAST,
                    payload={
                        'card_id': action.card_id,
                        'controller': action.player_id,
                        'warp_cost': paid_cost.to_string(),
                    },
                    source=action.card_id,
                    controller=action.player_id,
                ))
                extra_events.append(Event(
                    type=EventType.WARP_EXILE_SCHEDULED,
                    payload={
                        'object_id': action.card_id,
                        'controller': action.player_id,
                    },
                    source=action.card_id,
                    controller=action.player_id,
                ))

            return crime_events + [Event(
                type=EventType.CAST,
                payload={
                    # Canonical spell-cast payload (used by spell-cast triggers).
                    'spell_id': action.card_id,
                    'card_id': action.card_id,
                    'caster': action.player_id,
                    'controller': action.player_id,
                    'types': list(card.characteristics.types),
                    'colors': list(card.characteristics.colors),
                    'mana_value': mana_value(card, self.state),
                    'from_zone_type': cast_from,
                    'from_graveyard': from_graveyard,
                    'flashback': used_flashback,
                    'harmonize': used_harmonize,
                    'mayhem': used_mayhem,
                    'warp': used_warp,
                },
                source=action.card_id,
                controller=action.player_id,
            )] + extra_events + target_chosen_events

        step = plan[0]
        rest = plan[1:]

        # Deterministic cost steps: apply immediately and continue.
        if step.kind == "pay_life":
            self._emit_cost_events([
                Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': action.player_id, 'amount': -step.amount},
                    source=action.card_id,
                    controller=action.player_id,
                )
            ])
            return self._continue_cast_spell_with_additional_costs(
                action=action,
                paid_cost=paid_cost,
                printed_cost=printed_cost,
                plan=rest,
                extra_mana=extra_mana,
                from_graveyard=from_graveyard,
                used_flashback=used_flashback,
                used_harmonize=used_harmonize,
                used_mayhem=used_mayhem,
                exile_on_leave_stack=exile_on_leave_stack,
                delve_exile_count=delve_exile_count,
                used_warp=used_warp,
            )

        if step.kind == "add_mana":
            return self._continue_cast_spell_with_additional_costs(
                action=action,
                paid_cost=paid_cost,
                printed_cost=printed_cost,
                plan=rest,
                extra_mana=add_mana_costs(extra_mana, step.mana_cost or ManaCost()),
                from_graveyard=from_graveyard,
                used_flashback=used_flashback,
                used_harmonize=used_harmonize,
                used_mayhem=used_mayhem,
                exile_on_leave_stack=exile_on_leave_stack,
                delve_exile_count=delve_exile_count,
                used_warp=used_warp,
            )

        # OR choice: pick if forced, otherwise prompt.
        if step.kind == "or":
            options = list(step.options or ())
            if not options:
                return []

            payable: list[tuple[int, CostPlan]] = []
            for idx, opt in enumerate(options):
                combined = tuple(opt) + tuple(rest)
                if self._can_pay_cost_plan(combined, ctx, extra_mana):
                    payable.append((idx, opt))

            if not payable:
                return []

            if len(payable) == 1:
                chosen_plan = tuple(payable[0][1]) + tuple(rest)
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=chosen_plan,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            # Prompt the player to choose which additional cost path to take.
            opt_entries = [
                {'id': str(idx), 'label': describe_plan(opt_plan)}
                for idx, opt_plan in payable
            ]

            def _on_choose_or(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked_ids = self._coerce_selected_ids(selected)
                if not picked_ids:
                    return []
                picked = picked_ids[0]
                chosen = None
                for idx, opt_plan in payable:
                    if str(idx) == str(picked):
                        chosen = opt_plan
                        break
                if chosen is None:
                    return []
                new_plan = tuple(chosen) + tuple(rest)
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=new_plan,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="additional_cost_or",
                player=action.player_id,
                prompt=f"Choose an additional cost to cast {card.name}",
                options=opt_entries,
                source_id=action.card_id,
                min_choices=1,
                max_choices=1,
                callback_data={'handler': _on_choose_or},
            )
            return []

        # Choice steps.
        if step.kind == "discard":
            options = eligible_hand_cards(ctx, step.allowed_types)
            if len(options) < step.amount:
                return []

            def _on_discard(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.DISCARD,
                        payload={'player': action.player_id, 'object_id': cid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for cid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="discard",
                player=action.player_id,
                prompt=f"Additional cost: discard {step.amount} card(s) to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_discard},
            )
            return []

        if step.kind == "sacrifice":
            options = eligible_battlefield_permanents(ctx, step.allowed_types)
            if len(options) < step.amount:
                return []

            def _on_sacrifice(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.SACRIFICE,
                        payload={'player': action.player_id, 'object_id': oid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for oid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="sacrifice",
                player=action.player_id,
                prompt=f"Additional cost: sacrifice {step.amount} permanent(s) to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_sacrifice},
            )
            return []

        if step.kind == "tap":
            options = eligible_battlefield_permanents(ctx, step.allowed_types, must_be_untapped=True)
            if len(options) < step.amount:
                return []

            def _on_tap(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.TAP,
                        payload={'object_id': oid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for oid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="tap",
                player=action.player_id,
                prompt=f"Additional cost: tap {step.amount} permanent(s) to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_tap},
            )
            return []

        if step.kind == "exile_from_graveyard":
            options = eligible_graveyard_cards(ctx)
            if len(options) < step.amount:
                return []

            def _on_exile(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.EXILE,
                        payload={'object_id': cid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for cid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="exile_from_graveyard",
                player=action.player_id,
                prompt=f"Additional cost: exile {step.amount} card(s) from your graveyard to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_exile},
            )
            return []

        if step.kind == "return_to_hand":
            options = eligible_battlefield_permanents(ctx)
            if len(options) < step.amount:
                return []

            def _on_return(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.BOUNCE,
                        payload={'object_id': oid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for oid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="return_to_hand",
                player=action.player_id,
                prompt=f"Additional cost: return {step.amount} permanent(s) you control to its owner's hand to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_return},
            )
            return []

        if step.kind == "exile_you_control":
            options = eligible_battlefield_permanents(ctx, step.allowed_types)
            if len(options) < step.amount:
                return []

            def _on_exile_control(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
                picked = self._coerce_selected_ids(selected)
                if len(picked) != step.amount:
                    return []
                self._emit_cost_events([
                    Event(
                        type=EventType.EXILE,
                        payload={'object_id': oid},
                        source=action.card_id,
                        controller=action.player_id,
                    )
                    for oid in picked
                ])
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="exile_you_control",
                player=action.player_id,
                prompt=f"Additional cost: exile {step.amount} permanent(s) you control to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=step.amount,
                max_choices=step.amount,
                callback_data={'handler': _on_exile_control},
            )
            return []

        if step.kind == "remove_counters":
            totals = total_counters_on_creatures_you_control(ctx)
            options = []
            for oid, total in totals.items():
                obj = self.state.objects.get(oid)
                if not obj:
                    continue
                options.append({'id': oid, 'name': obj.name, 'type': 'creature', 'total_counters': total})

            if sum(totals.values()) < step.amount or not options:
                return []

            def _validate_remove(choice: PendingChoice, selected_allocs: list[Any]) -> tuple[bool, str]:
                # selected_allocs is a list of {target_id, amount} dicts from the UI.
                allocations = {}
                for item in selected_allocs or []:
                    if isinstance(item, dict):
                        tid = item.get('target_id') or item.get('id')
                        amt = int(item.get('amount', 0))
                        if tid:
                            allocations[str(tid)] = amt

                for tid, amt in allocations.items():
                    if amt < 1:
                        return False, "Each selected creature must have at least 1 counter removed"
                    if amt > int(totals.get(tid, 0)):
                        return False, "Cannot remove more counters than a creature has"
                return True, ""

            def _on_remove(choice: PendingChoice, allocations: dict, state: GameState) -> list[Event]:
                # allocations: dict[target_id -> amount]
                cost_events: list[Event] = []
                for oid, amt in (allocations or {}).items():
                    obj = state.objects.get(oid)
                    if not obj:
                        continue
                    remaining = int(amt)
                    # Remove from +1/+1 first, then other counters deterministically.
                    counter_types = list((obj.state.counters or {}).keys())
                    ordered_types = []
                    if '+1/+1' in counter_types:
                        ordered_types.append('+1/+1')
                    for ct in sorted(counter_types):
                        if ct != '+1/+1':
                            ordered_types.append(ct)

                    for ct in ordered_types:
                        if remaining <= 0:
                            break
                        current = int((obj.state.counters or {}).get(ct, 0) or 0)
                        if current <= 0:
                            continue
                        take = min(current, remaining)
                        remaining -= take
                        cost_events.append(Event(
                            type=EventType.COUNTER_REMOVED,
                            payload={'object_id': oid, 'counter_type': ct, 'amount': take},
                            source=action.card_id,
                            controller=action.player_id,
                        ))

                self._emit_cost_events(cost_events)
                return self._continue_cast_spell_with_additional_costs(
                    action=action,
                    paid_cost=paid_cost,
                    printed_cost=printed_cost,
                    plan=rest,
                    extra_mana=extra_mana,
                    from_graveyard=from_graveyard,
                    used_flashback=used_flashback,
                    used_harmonize=used_harmonize,
                    used_mayhem=used_mayhem,
                    exile_on_leave_stack=exile_on_leave_stack,
                    delve_exile_count=delve_exile_count,
                    used_warp=used_warp,
                )

            self.state.pending_choice = PendingChoice(
                choice_type="divide_allocation",
                player=action.player_id,
                prompt=f"Remove {step.amount} counter(s) from among creatures you control to cast {card.name}",
                options=options,
                source_id=action.card_id,
                min_choices=1,
                max_choices=len(options),
                callback_data={
                    'handler': _on_remove,
                    'validator': _validate_remove,
                    'total_amount': step.amount,
                    'effect': 'counters',
                }
            )
            return []

        # Unknown cost kind: stop (don't cast).
        return []

    async def _handle_activate_ability(self, action: PlayerAction) -> list[Event]:
        """Handle activating an ability."""
        events = []
        pushed_stack_item = False
        source = self.state.objects.get(action.source_id) if action.source_id else None

        if source and action.ability_id:
            # Phase 4: registered activated abilities (cards/interceptor_helpers.make_activated_ability).
            if action.ability_id.startswith("activated:"):
                return self._handle_activate_registered_ability_sync(action, source)
            if action.ability_id.startswith("mana:"):
                return self._activate_mana_ability_sync(action, source)

            # Marvin-style mirror dispatch: ability_id is
            # ``mirror:<source_obj_id>:<source_ability_index>``. The
            # mirrored ability descriptor is a transient view "owned" by
            # ``source`` (the mimic), so cost-pay applies to ``source``
            # (Marvin taps itself, etc.). The effect_fn closure is the
            # original from the source creature, but it is invoked with
            # ``source`` as the GameObject — Marvin's id, not the source's.
            if action.ability_id.startswith("mirror:"):
                from .activated import (
                    can_pay_activation,
                    pay_activation_cost,
                    record_activation,
                    find_mirrored_ability,
                )
                from .cost_query import get_effective_activation_cost
                parts = action.ability_id.split(":")
                if len(parts) != 3:
                    return []
                _, src_obj_id, src_idx_str = parts
                try:
                    src_idx = int(src_idx_str)
                except ValueError:
                    return []
                mirror_view = find_mirrored_ability(
                    source, self.state, src_obj_id, src_idx
                )
                if mirror_view is None:
                    return []
                _is_active = (
                    self.turn_manager is not None
                    and self.turn_manager.turn_state.active_player_id == action.player_id
                )
                _is_main = False
                if self.turn_manager is not None:
                    _is_main = self.turn_manager.turn_state.phase in (
                        Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN
                    )
                _stack_empty = (self.stack is None) or (len(self.stack.items) == 0)
                _x = int(getattr(action, 'x_value', 0) or 0)
                _effective_cost = None
                if mirror_view.mana_cost is not None:
                    _effective_cost = get_effective_activation_cost(
                        mirror_view, source, action.player_id, self.state,
                    )
                # Legality applies to the *mimic* (source) — its tap state,
                # its summoning sickness, its counters, its mana.
                if not can_pay_activation(
                    mirror_view, source, self.state, action.player_id,
                    mana_system=self.mana_system,
                    is_active_player=_is_active,
                    is_main_phase=_is_main,
                    stack_empty=_stack_empty,
                    x_value=_x,
                    effective_mana_cost=_effective_cost,
                ):
                    return []
                # Cost-pay applies to ``source`` (Marvin taps itself; if the
                # mirrored cost says "sacrifice this", Marvin gets sac'd).
                events.extend(pay_activation_cost(
                    mirror_view, source, self.state, action.player_id,
                    mana_system=self.mana_system,
                    x_value=_x,
                    effective_mana_cost=_effective_cost,
                ))
                _src_id = source.id
                _effect_fn = mirror_view.effect_fn
                try:
                    _sig = inspect.signature(_effect_fn)
                    _accepts_x = (
                        'x_value' in _sig.parameters
                        or any(
                            p.kind == inspect.Parameter.VAR_KEYWORD
                            for p in _sig.parameters.values()
                        )
                    )
                except (TypeError, ValueError):
                    _accepts_x = False

                def _resolve_mirror(targets, st: GameState) -> list[Event]:
                    # Crucial: the mimic is the GameObject passed to the
                    # effect_fn so the effect's "this creature" references
                    # resolve to the mimic (Marvin), per CR 706: copied
                    # abilities use the new object as their source.
                    obj = st.objects.get(_src_id)
                    if obj is None:
                        return []
                    flat: list = []
                    for group in (targets or []):
                        if isinstance(group, list):
                            flat.extend(group)
                        else:
                            flat.append(group)
                    if _accepts_x:
                        return list(_effect_fn(obj, st, flat, x_value=_x) or [])
                    return list(_effect_fn(obj, st, flat) or [])

                if self.stack:
                    self.stack.push(StackItem(
                        id="",
                        type=StackItemType.ACTIVATED_ABILITY,
                        source_id=source.id,
                        controller_id=action.player_id,
                        chosen_targets=action.targets,
                        resolve_fn=_resolve_mirror,
                    ))
                    pushed_stack_item = True
                # Record activation on BOTH descriptors:
                # - the mimic's view tracks once-per-turn from Marvin's
                #   perspective (mirror_view is transient but we update the
                #   source descriptor below, so for now record there);
                # - the *source* descriptor's counter is also bumped so the
                #   source's own activation of the same ability still
                #   respects once-per-turn (rare but possible).
                src_obj = self.state.objects.get(src_obj_id)
                if src_obj is not None:
                    src_abilities = getattr(src_obj.state, "activated_abilities", []) or []
                    if 0 <= src_idx < len(src_abilities):
                        record_activation(src_abilities[src_idx], self.state)
                from .crime import check_cast_targets_for_crime as _ccfc
                _crime_events = _ccfc(
                    controller_id=action.player_id,
                    targets=action.targets,
                    state=self.state,
                    source_id=action.source_id,
                )
                events.extend(_crime_events)
                events.append(Event(
                    type=EventType.ACTIVATE,
                    payload={
                        'source_id': action.source_id,
                        'ability_id': action.ability_id,
                        'controller': action.player_id,
                        'is_exhaust': bool(getattr(mirror_view, 'is_exhaust', False)),
                        'x_value': _x,
                        'is_mirror': True,
                        'mirror_source_id': src_obj_id,
                        'mirror_source_ability_index': src_idx,
                    },
                ))
                if pushed_stack_item and action.targets:
                    events.extend(build_target_chosen_events(
                        action.source_id, action.player_id, action.targets,
                    ))
                return events

            # Graveyard activated abilities (Unearth/Embalm/Eternalize).
            if action.ability_id.startswith("graveyard:") and self.stack:
                kind = action.ability_id.split(":", 1)[1]

                # Only the card's owner can activate its graveyard keyword abilities.
                if source.owner != action.player_id:
                    return []

                if source.zone != ZoneType.GRAVEYARD:
                    return []

                def _push_ability(resolve_fn) -> None:
                    nonlocal pushed_stack_item
                    item = StackItem(
                        id="",
                        type=StackItemType.ACTIVATED_ABILITY,
                        source_id=source.id,
                        controller_id=action.player_id,
                        chosen_targets=action.targets,
                        resolve_fn=resolve_fn,
                    )
                    self.stack.push(item)
                    pushed_stack_item = True

                # Each is activated only as a sorcery, even on a flash card.
                if not self._sorcery_timing(action.player_id):
                    return []
                if kind == "unearth":
                    cost = self._get_unearth_cost(source)
                    if cost is None:
                        return []
                    if not self._can_cast(source, action.player_id, cost_override=cost):
                        return []
                    if self.mana_system and not cost.is_free():
                        self.mana_system.pay_cost(action.player_id, cost, 0)

                    def _resolve_unearth(_targets, st: GameState) -> list[Event]:
                        obj = st.objects.get(source.id)
                        if not obj or obj.zone != ZoneType.GRAVEYARD:
                            return []

                        # Mark replacement state: if it would leave the battlefield, exile it instead.
                        setattr(obj.state, "_exile_on_leave_battlefield", True)
                        setattr(obj.state, "_unearth_active", True)

                        # One-shot delayed exile at the next end step.
                        int_id = new_id()

                        def _end_step_filter(e: Event, s: GameState) -> bool:
                            return e.type == EventType.PHASE_START and e.payload.get("phase") == "end_step"

                        def _end_step_handler(e: Event, s: GameState) -> InterceptorResult:
                            current = s.objects.get(obj.id)
                            if not current or current.zone != ZoneType.BATTLEFIELD:
                                return InterceptorResult(action=InterceptorAction.PASS)
                            return InterceptorResult(
                                action=InterceptorAction.REACT,
                                new_events=[
                                    Event(
                                        type=EventType.EXILE,
                                        payload={"object_id": current.id},
                                        source=obj.id,
                                        controller=action.player_id,
                                    )
                                ],
                            )

                        interceptor = Interceptor(
                            id=int_id,
                            source=obj.id,
                            controller=action.player_id,
                            priority=InterceptorPriority.REACT,
                            filter=_end_step_filter,
                            handler=_end_step_handler,
                            duration="forever",
                            uses_remaining=1,
                        )
                        interceptor.timestamp = st.next_timestamp()
                        st.interceptors[interceptor.id] = interceptor
                        if interceptor.id not in obj.interceptor_ids:
                            obj.interceptor_ids.append(interceptor.id)

                        return [
                            Event(
                                type=EventType.ZONE_CHANGE,
                                payload={
                                    "object_id": obj.id,
                                    "from_zone_type": ZoneType.GRAVEYARD,
                                    "to_zone": "battlefield",
                                    "to_zone_type": ZoneType.BATTLEFIELD,
                                },
                                source=obj.id,
                                controller=action.player_id,
                            ),
                            Event(
                                type=EventType.GRANT_KEYWORD,
                                payload={
                                    "object_id": obj.id,
                                    "keyword": "haste",
                                    "duration": "end_of_turn",
                                },
                                source=obj.id,
                                controller=action.player_id,
                            ),
                        ]

                    _push_ability(_resolve_unearth)

                elif kind == "embalm":
                    cost = self._get_embalm_cost(source)
                    if cost is None:
                        return []
                    if not self._can_cast(source, action.player_id, cost_override=cost):
                        return []
                    if self.mana_system and not cost.is_free():
                        self.mana_system.pay_cost(action.player_id, cost, 0)

                    # Snapshot printed characteristics before we exile the card.
                    snap = {
                        "name": source.name,
                        "types": set(source.characteristics.types),
                        "subtypes": set(source.characteristics.subtypes),
                        "supertypes": set(source.characteristics.supertypes),
                        "power": source.characteristics.power,
                        "toughness": source.characteristics.toughness,
                        "abilities": list(source.characteristics.abilities or []),
                    }

                    # Exile the card as part of the activation cost.
                    events.append(Event(
                        type=EventType.EXILE,
                        payload={"object_id": source.id},
                        source=source.id,
                        controller=action.player_id,
                    ))

                    def _resolve_embalm(_targets, st: GameState) -> list[Event]:
                        # Create the token copy (simplified).
                        types = set(snap["types"]) | {CardType.CREATURE}
                        subtypes = set(snap["subtypes"]) | {"Zombie"}
                        return [
                            Event(
                                type=EventType.OBJECT_CREATED,
                                payload={
                                    "name": snap["name"],
                                    "controller": action.player_id,
                                    "owner": action.player_id,
                                    "to_zone_type": ZoneType.BATTLEFIELD,
                                    "types": types,
                                    "subtypes": subtypes,
                                    "supertypes": set(snap["supertypes"]),
                                    "colors": {Color.WHITE},
                                    "power": snap["power"],
                                    "toughness": snap["toughness"],
                                    "abilities": list(snap["abilities"]),
                                    "is_token": True,
                                },
                                source=source.id,
                                controller=action.player_id,
                            )
                        ]

                    _push_ability(_resolve_embalm)

                elif kind == "eternalize":
                    cost = self._get_eternalize_cost(source)
                    if cost is None:
                        return []
                    if not self._can_cast(source, action.player_id, cost_override=cost):
                        return []
                    if self.mana_system and not cost.is_free():
                        self.mana_system.pay_cost(action.player_id, cost, 0)

                    snap = {
                        "name": source.name,
                        "types": set(source.characteristics.types),
                        "subtypes": set(source.characteristics.subtypes),
                        "supertypes": set(source.characteristics.supertypes),
                        "abilities": list(source.characteristics.abilities or []),
                    }

                    events.append(Event(
                        type=EventType.EXILE,
                        payload={"object_id": source.id},
                        source=source.id,
                        controller=action.player_id,
                    ))

                    def _resolve_eternalize(_targets, st: GameState) -> list[Event]:
                        types = set(snap["types"]) | {CardType.CREATURE}
                        subtypes = set(snap["subtypes"]) | {"Zombie"}
                        return [
                            Event(
                                type=EventType.OBJECT_CREATED,
                                payload={
                                    "name": snap["name"],
                                    "controller": action.player_id,
                                    "owner": action.player_id,
                                    "to_zone_type": ZoneType.BATTLEFIELD,
                                    "types": types,
                                    "subtypes": subtypes,
                                    "supertypes": set(snap["supertypes"]),
                                    "colors": {Color.BLACK},
                                    "power": 4,
                                    "toughness": 4,
                                    "abilities": list(snap["abilities"]),
                                    "is_token": True,
                                },
                                source=source.id,
                                controller=action.player_id,
                            )
                        ]

                    _push_ability(_resolve_eternalize)

                else:
                    return []

            # Loyalty ability path.
            if action.ability_id.startswith("loyalty:"):
                from .planeswalker import _iter_loyalty_abilities
                if any(_iter_loyalty_abilities(source)):
                    # Its registered loyalty abilities are the ones it has.
                    return []
                parts = action.ability_id.split(":")
                if len(parts) >= 3:
                    try:
                        current_turn = self.state.turn_number
                        if self._loyalty_activation_turn.get(source.id) == current_turn:
                            # Enforce one loyalty activation per permanent per turn.
                            return []

                        line_idx = int(parts[1])
                        loyalty_delta = int(parts[2])
                        lines = self._get_text_abilities(source)
                        ability_line = lines[line_idx] if 0 <= line_idx < len(lines) else ""
                        effect_text = ability_line.split(":", 1)[1].strip() if ":" in ability_line else ""

                        # The loyalty is counted once: a +N is the COUNTER_ADDED
                        # its handler applies; a -N cost comes off here and its
                        # COUNTER_REMOVED is marked paid (MTG-16's mark).
                        current = self._get_current_loyalty(source)
                        source.state.counters['loyalty'] = current
                        if loyalty_delta > 0:
                            events.append(Event(
                                type=EventType.COUNTER_ADDED,
                                payload={
                                    'object_id': source.id,
                                    'counter_type': 'loyalty',
                                    'amount': loyalty_delta
                                },
                                source=source.id
                            ))
                        elif loyalty_delta < 0:
                            source.state.counters['loyalty'] = current + loyalty_delta
                            events.append(Event(
                                type=EventType.COUNTER_REMOVED,
                                payload={
                                    'object_id': source.id,
                                    'counter_type': 'loyalty',
                                    'amount': abs(loyalty_delta),
                                    'paid_as_cost': True,
                                },
                                source=source.id
                            ))

                        # Resolve a safe subset of non-targeted loyalty effects.
                        if effect_text and "target" not in effect_text.lower():
                            events.extend(self._resolve_simple_non_target_ability(
                                ability_text=effect_text,
                                source_id=source.id,
                                player_id=action.player_id
                            ))

                        # Record turn after successful loyalty activation.
                        self._loyalty_activation_turn[source.id] = current_turn
                    except ValueError:
                        pass

        # Generic fallback for unknown activated abilities - still put on stack.
        if not events and self.stack and not pushed_stack_item:
            item = StackItem(
                id="",
                type=StackItemType.ACTIVATED_ABILITY,
                source_id=action.source_id,
                controller_id=action.player_id,
                chosen_targets=action.targets
            )
            self.stack.push(item)
            pushed_stack_item = True

        # === Crime tracking (OTJ) ===
        # CR 701.55: activating an ability with opponent-facing targets is a
        # crime. This covers fallback / unknown activated-ability shapes.
        if action.targets:
            from .crime import check_cast_targets_for_crime as _ccfc_fallback
            events.extend(_ccfc_fallback(
                controller_id=action.player_id,
                targets=action.targets,
                state=self.state,
                source_id=action.source_id,
            ))

        events.append(Event(
            type=EventType.ACTIVATE,
            payload={
                'source_id': action.source_id,
                'ability_id': action.ability_id,
                'controller': action.player_id
            }
        ))

        # Ward / TARGET_CHOSEN parity with the cast-spell path: emit one
        # TARGET_CHOSEN event per chosen target so ward and similar
        # interceptors fire for activated-ability targeting too.
        if pushed_stack_item and action.targets:
            events.extend(build_target_chosen_events(
                action.source_id, action.player_id, action.targets,
            ))

        return events

    async def _handle_play_land(self, action: PlayerAction) -> list[Event]:
        """Handle playing a land."""
        events = []

        card = self.state.objects.get(action.card_id)
        if not card:
            return events

        # Must be a land.
        if CardType.LAND not in card.characteristics.types:
            return events

        # Determine the source zone. By default, lands are played from hand.
        from_zone = None
        from_zone_type = None
        if card.zone == ZoneType.HAND:
            from_zone = f"hand_{action.player_id}"
            from_zone_type = ZoneType.HAND
        elif card.zone == ZoneType.GRAVEYARD:
            # Effects like Crucible of Worlds can permit playing lands from graveyard.
            if not self._graveyard_land_permission_active(action.player_id):
                return events
            from_zone = f"graveyard_{card.owner}"
            from_zone_type = ZoneType.GRAVEYARD
        elif self._exiled_land_playable(card, action.player_id):
            from_zone = "exile"
            from_zone_type = ZoneType.EXILE
            card.controller = action.player_id  # the player who plays it controls it
        else:
            return events

        # Determine if the land enters tapped based on its rules text.
        # Two cases handled here:
        #   1. Unconditional: "This land enters tapped." → tapped.
        #   2. Conditional ("unless you control..."): not handled here; defer
        #      to setup_interceptors.
        # Shocklands ("As this land enters, you may pay 2 life. If you don't,
        # it enters tapped.") are handled via ``make_shockland_setup`` on the
        # card definition — the framework opens a PendingChoice on ETB so a
        # human can decide; AI auto-resolves via the heuristic. Keeping any
        # inline logic here would double-fire the LIFE_CHANGE for AI players.
        tapped = False
        text = (card.card_def.text if card.card_def else "") or ""
        if re.search(
            r"^\s*(?:this\s+land|it)\s+enters\s+(?:the\s+battlefield\s+)?tapped\.?\s*$",
            text, re.IGNORECASE | re.MULTILINE,
        ):
            tapped = True

        # Move land to battlefield
        payload = {
            'object_id': action.card_id,
            'from_zone': from_zone,
            'from_zone_type': from_zone_type,
            'to_zone': 'battlefield',
            'to_zone_type': ZoneType.BATTLEFIELD,
        }
        if tapped:
            payload['tapped'] = True
        events.append(Event(type=EventType.ZONE_CHANGE, payload=payload))

        # Record land play
        if self.turn_manager:
            self.turn_manager.play_land()

        return events

    async def _handle_special_action(self, action: PlayerAction) -> list[Event]:
        """Handle special actions (morph, suspend, etc.)."""
        # Special actions don't use the stack
        return []

    async def _handle_crew(self, action: PlayerAction) -> list[Event]:
        """Handle crewing a Vehicle."""
        events = []

        vehicle = self.state.objects.get(action.card_id)
        if not vehicle:
            return events

        # Get crew data from action
        crew_with = action.data.get('crew_with', [])

        # Tap the creatures used to crew
        for creature_id in crew_with:
            creature = self.state.objects.get(creature_id)
            if creature and not creature.state.tapped:
                events.append(Event(
                    type=EventType.TAP,
                    payload={'object_id': creature_id},
                    source=vehicle.id,
                    controller=action.player_id
                ))

        # Mark vehicle as crewed (becomes a creature until end of turn)
        if CardType.CREATURE not in vehicle.characteristics.types:
            vehicle.characteristics.types.add(CardType.CREATURE)

        # Mark for cleanup at end of turn
        vehicle.state.crewed_until_eot = True

        return events

    # === Cycling (W8) ===
    async def _handle_cycle_card(self, action: PlayerAction) -> list[Event]:
        """Handle a CYCLE_CARD action by dispatching through the activated path.

        The cycle is registered as an activated ability with a cycling
        ``description`` (see ``src/engine/cycling.py``). The legal-actions
        surface re-tags such actions to ``ActionType.CYCLE_CARD`` and uses
        ``card_id`` to point at the card in hand. We translate back to the
        activated-ability dispatch by setting ``source_id`` from ``card_id``
        and forwarding to ``_handle_activate_ability``.
        """
        if action.source_id is None and action.card_id is not None:
            action.source_id = action.card_id
        return await self._handle_activate_ability(action)
    # === end Cycling (W8) ===

    def _all_players_passed(self) -> bool:
        """Check if all players have passed priority."""
        return len(self.passed_players) >= len(self.state.players)

    def _get_next_player(self) -> Optional[str]:
        """Get the next player in turn order."""
        if not self.turn_manager or not self.turn_manager.turn_order:
            players = list(self.state.players.keys())
            if not players:
                return None
            current_idx = players.index(self.priority_player) if self.priority_player in players else 0
            return players[(current_idx + 1) % len(players)]

        turn_order = self.turn_manager.turn_order
        current_idx = turn_order.index(self.priority_player) if self.priority_player in turn_order else 0
        return turn_order[(current_idx + 1) % len(turn_order)]

    async def _check_state_based_actions(self) -> None:
        """Check and process state-based actions."""

        # Loop until no more SBAs (with safety cap to prevent infinite loops).
        # 500 is generous: even a chained-deaths board state shouldn't need
        # more than a few dozen passes.
        sba_iter = 0
        while True:
            sba_iter += 1
            if sba_iter > 500:
                import logging
                logging.getLogger(__name__).warning(
                    "PrioritySystem: SBA loop hit iteration cap (500); "
                    "bailing out. Likely a self-perpetuating SBA — investigate.")
                return
            found_sba = False

            # Check player life totals
            for player in self.state.players.values():
                if player.life <= 0 and not player.has_lost:
                    event = Event(
                        type=EventType.PLAYER_LOSES,
                        payload={'player': player.id, 'reason': 'life'}
                    )
                    self._emit_event(event)
                    found_sba = True

            # Check creature toughness
            battlefield = self.state.zones.get('battlefield')
            if battlefield and self._a_creature_dies():
                for obj_id in list(battlefield.objects):
                    obj = self.state.objects.get(obj_id)
                    if not obj:
                        continue

                    if not is_creature(obj, self.state):
                        continue

                    toughness = get_toughness(obj, self.state)

                    # Zero or less toughness
                    if toughness <= 0:
                        event = Event(
                            type=EventType.OBJECT_DESTROYED,
                            payload={'object_id': obj_id, 'reason': 'zero_toughness'},
                            source=obj.state.last_damage_source,
                        )
                        self._emit_event(event)
                        found_sba = True
                        continue

                    # Lethal damage destroys it, unless it is indestructible
                    # (CR 702.12b); zero toughness above is not destruction.
                    if obj.state.damage >= toughness and not has_ability(obj, 'indestructible', self.state):
                        event = Event(
                            type=EventType.OBJECT_DESTROYED,
                            payload={'object_id': obj_id, 'reason': 'lethal_damage'},
                            source=obj.state.last_damage_source,
                        )
                        self._emit_event(event)
                        found_sba = True

            # W15: planeswalker zero-loyalty SBA + legend rule SBA.
            from .turn import (
                check_planeswalker_zero_loyalty_sbas,
                check_legend_rule_sbas,
                tokens_cease,
            )
            tokens_cease(self.state)
            pw_events = check_planeswalker_zero_loyalty_sbas(self.state, self.pipeline)
            if pw_events:
                found_sba = True
            legend_events = check_legend_rule_sbas(self.state, self.pipeline, ask=True)
            if legend_events:
                found_sba = True

            if not found_sba:
                break

    def _a_creature_dies(self) -> bool:
        """Whether the check of the creatures below would find anything: one reading of a position nobody changes."""
        state = self.state
        with steady(state):
            for obj_id in state.zones['battlefield'].objects:
                obj = state.objects.get(obj_id)
                if obj and is_creature(obj, state):
                    toughness = get_toughness(obj, state)
                    if toughness <= 0 or obj.state.damage >= toughness:
                        return True
        return False

    async def _put_triggers_on_stack(self) -> None:
        """Put the abilities that triggered since the last window on the stack (CR 603.3b)."""
        if not self.state.pending_triggers:
            return
        if self.stack is None:
            return
        process_pending_triggers(self.state, self.stack)

    def _is_game_over(self) -> bool:
        """Check if the game is over."""
        alive_players = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive_players) <= 1

    def _emit_event(self, event: Event) -> None:
        """Emit an event through the game's event pipeline."""
        if self.pipeline:
            self.pipeline.emit(event)
