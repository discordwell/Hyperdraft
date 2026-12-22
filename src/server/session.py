"""
Game Session Management

Manages active game sessions, player connections, and game state.

This module is the orchestrator: it owns lifecycle (start/stop/reconnect),
socket tracking, replay recording, the MTG priority-based action flow, and
the AI engine registry. Per-mode game loops, action handlers, card
serializers and each mode's part of the client state (`client_fields`) live
in `src.server.modes.*` and are reached via `get_server_mode_adapter(game_mode)`.
"""

import asyncio
import os
import traceback as _tb
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Optional, Callable, Any
from uuid import uuid4
import time
import re
import logging

from src.engine import (
    Game, GameState, PlayerAction, ActionType, LegalAction,
    Phase, Step, CardType,
    AttackDeclaration, BlockDeclaration
)
from src.engine.types import CardDefinition

from .models import (
    CreateMatchRequest, GameStateResponse, PlayerData, CardData, StackItemData,
    LegalActionData, CombatData, PlayerActionRequest, ReplayFrame,
    PendingChoiceData, PendingChoiceWaitingData, GameLogEntry,
    PendingTriggerData,
    DivideAllocationData, TargetGroupMetadataData,
)
from .bot_room import give_way
from .modes import get_server_mode_adapter

if TYPE_CHECKING:
    from src.ai import AIEngine

logger = logging.getLogger(__name__)


def generate_id() -> str:
    """Generate a short unique ID."""
    return str(uuid4())[:8]


# Probability that a freshly-added library card is rendered as foil (cosmetic).
FOIL_RATE = 0.10


# Action type prefixes handled by specific mode adapters.
_MODE_ACTION_PREFIXES = {"pokemon": "PKM", "hearthstone": "HS", "yugioh": "YGO", "minecraft": "MC", "finance": "FIN", "depths": "DEPTHS", "scp": "SCP", "cats": "CATS", "clankers": "CLANKERS"}

_HS_ACTION_TYPES = frozenset({
    "HS_PLAY_CARD", "HS_ATTUNE_CARD", "HS_ATTACK", "HS_HERO_POWER", "HS_END_TURN",
})

_PKM_ACTION_TYPES = frozenset({
    "PKM_PLAY_CARD", "PKM_ATTACH_ENERGY", "PKM_ATTACK", "PKM_RETREAT",
    "PKM_EVOLVE", "PKM_USE_ABILITY", "PKM_END_TURN",
})

_YGO_ACTION_TYPES = frozenset({
    "YGO_NORMAL_SUMMON", "YGO_SET_MONSTER", "YGO_FLIP_SUMMON",
    "YGO_CHANGE_POSITION", "YGO_ACTIVATE", "YGO_SET_SPELL_TRAP",
    "YGO_DECLARE_ATTACK", "YGO_DIRECT_ATTACK", "YGO_CHAIN_RESPONSE",
    "YGO_CHAIN_PASS", "YGO_END_TURN", "YGO_END_PHASE",
})

_MC_ACTION_TYPES = frozenset({
    "MC_PLAY_CARD", "MC_ASSIGN_WORKER", "MC_AVATAR_ACTION", "MC_EXPLORE_BIOME",
    "MC_DECLARE_ATTACKERS", "MC_DECLARE_BLOCKERS", "MC_END_TURN",
    "MC_MULLIGAN_DECISION",
})

_FIN_ACTION_TYPES = frozenset({
    "FIN_PLAY_CARD", "FIN_DECLARE_ATTACKERS", "FIN_DECLARE_BLOCKERS",
    "FIN_ACTIVATE_ABILITY", "FIN_PLAY_RESPONSE", "FIN_PASS_RESPONSE",
    "FIN_END_PHASE", "FIN_END_TURN",
})

_DEPTHS_ACTION_TYPES = frozenset({
    "DEPTHS_DEPLOY_VESSEL", "DEPTHS_PLAY_CARD", "DEPTHS_DIVE",
    "DEPTHS_SURFACE_VESSEL", "DEPTHS_SURFACE",
    "DEPTHS_ATTACH", "DEPTHS_CAST_SPELL", "DEPTHS_LAY_MINE",
    "DEPTHS_ACTIVATE_ABILITY", "DEPTHS_DECLARE_ATTACKERS", "DEPTHS_DETECT",
    "DEPTHS_DECLARE_INTERCEPTORS", "DEPTHS_END_TURN",
})

_CATS_ACTION_TYPES = frozenset({
    "CATS_PLAY_CARD", "CATS_CHOOSE_PILE",
})

_CLANKERS_ACTION_TYPES = frozenset({
    "CLANKERS_PLAY_CARD", "CLANKERS_ATTACH_PART", "CLANKERS_ACTIVATE_ABILITY",
    "CLANKERS_DECLARE_ATTACKERS", "CLANKERS_DECLARE_BLOCKERS",
    "CLANKERS_REFILL_DECISION", "CLANKERS_END_PHASE",
})

_SCP_ACTION_TYPES = frozenset({
    "SCP_GAIN", "SCP_DRAW", "SCP_PLAY", "SCP_ADVANCE",
    "SCP_CONTAIN", "SCP_INFILTRATE", "SCP_ACTIVATE", "SCP_END_TURN",
})


# Finance card art lives under assets/card_art/finance/<subset>/<slug>.png and
# is served via /api/card-art/finance/<subset>/<slug>.png. Subsets so far:
# FINA (set 1: Quant & IB) and FINM (set 2). FINM has no art folder yet.
_FIN_ART_SLUG_RE = re.compile(r"[^a-z0-9]+")


def _finance_image_url(card_def: Optional[CardDefinition], name: str) -> Optional[str]:
    """Compute the /api/card-art/ URL for a Finance card.

    Uses the card's ``domain`` (FINA / FINM) to pick the subset folder; falls
    back to ``fina/`` since that's the only folder with art today. The slug is
    name-lowercased and non-alphanumeric chars collapsed to underscores so it
    matches the on-disk PNG filenames (e.g. "Flash Crash Bot" → flash_crash_bot).
    """
    if not name:
        return None
    slug = _FIN_ART_SLUG_RE.sub("_", name.lower()).strip("_")
    if not slug:
        return None
    domain = (getattr(card_def, "domain", None) or "").strip().lower()
    subset = domain if domain in ("fina", "finm") else "fina"
    return f"/api/card-art/finance/{subset}/{slug}.png"


@dataclass
class GameSession:
    """
    Manages a single game session.

    Wraps the engine Game class and provides:
    - Player socket tracking
    - State serialization for clients
    - Action handling with validation
    - Replay recording
    - Delegates per-mode game loop / action handling / serialization to
      `src.server.modes.ModeAdapter` instances.
    """
    id: str
    game: Game
    mode: str  # human_vs_bot, bot_vs_bot, human_vs_human

    # Player tracking
    player_ids: list[str] = field(default_factory=list)
    player_names: dict[str, str] = field(default_factory=dict)
    player_sockets: dict[str, str] = field(default_factory=dict)  # player_id -> socket_id
    human_players: set[str] = field(default_factory=set)

    # Game state
    is_started: bool = False
    is_finished: bool = False
    winner_id: Optional[str] = None
    display_variant: Optional[str] = None  # Game variant (e.g. "stormrift") sent to clients
    # The create request the match route made this session from (Rematch
    # posts it back); None for sessions made elsewhere.
    match_config: Optional[CreateMatchRequest] = None

    # Replay recording
    replay_frames: list[ReplayFrame] = field(default_factory=list)

    # Callbacks
    on_state_change: Optional[Callable[[str, dict], Any]] = None

    # The event loop this game is played on when it is not the server's own (bot against bot, bot_room.py): whoever
    # reads or changes the game goes through ``bot_room.at(session.home, ...)``.
    home: Optional[asyncio.AbstractEventLoop] = None

    # Pending human action
    _state_seq: int = 0
    _pending_action_future: Optional[asyncio.Future] = None
    _pending_player_id: Optional[str] = None
    _action_processed_event: Optional[asyncio.Event] = None
    # Human prompts that timed out in a row, both seats counted together
    # (modes on the shared ModeAdapter loop).
    _consecutive_timeouts: int = 0
    # Pending human choice (scry/target/modal/etc.)
    _pending_choice_future: Optional[asyncio.Future] = None
    _pending_choice_player_id: Optional[str] = None
    _pending_choice_id: Optional[str] = None
    # Set when the Magic loop next asks a seat (an action or a choice) or
    # ends; a /choice answer waits for it, so it is never older than the
    # state the ask pushes (handle_choice).
    _seat_asked: Optional[asyncio.Event] = None
    # Pending Minecraft mulligan decisions, keyed by player_id. Multiple players
    # are processed sequentially in setup_starting_hands, but the dict is the
    # right shape if we ever parallelise.
    _pending_mulligan_futures: dict[str, asyncio.Future] = field(default_factory=dict)
    # Mirror of mulligan-prompt UI state, broadcast in get_client_state so the
    # frontend can render the keep/mulligan buttons.
    _mulligan_state: dict[str, dict] = field(default_factory=dict)

    # The game log, one list for both seats. Modes append to it, and
    # _drain_event_log adds the lines the active mode's log_line makes from
    # engine events; _event_log_cursor is how far it has read.
    _game_log: list[GameLogEntry] = field(default_factory=list)
    _event_log_cursor: int = 0

    # AI engine (lazy initialized)
    _ai_engines_by_player: dict[str, Any] = field(default_factory=dict)
    _choice_engines_by_player: dict[str, Any] = field(default_factory=dict)
    ai_difficulty: str = "medium"
    # Per-player AI profiles (used for bot-vs-bot and LLM duels).
    # Example:
    #   {"brain": "anthropic", "model": "claude-opus-4.6", "temperature": 0.2, "record_prompts": True}
    ai_profiles_by_player: dict[str, dict[str, Any]] = field(default_factory=dict)
    _llm_providers_by_player: dict[str, Any] = field(default_factory=dict)
    _llm_response_cache_by_player: dict[str, dict[str, dict]] = field(default_factory=dict)
    _last_processed_action: Optional[dict[str, Any]] = None
    _last_non_pass_action: Optional[dict[str, Any]] = None
    # Decklists as provided to add_cards_to_deck (used for AI layer preparation).
    deck_card_defs_by_player: dict[str, list[CardDefinition]] = field(default_factory=dict)
    # Deck IDs by player seat (used for WatchLive lobby blurbs). Bot-vs-bot
    # /start populates these when the request provides a deck_id; modes that
    # don't expose decks (e.g. early Cats variant) leave this empty.
    deck_id_by_player: dict[str, str] = field(default_factory=dict)

    # Replay/spectator controls (primarily for /bot-game).
    record_actions_for_replay: bool = False
    spectator_delay_ms: int = 0
    max_replay_frames: int = 5000
    _replay_truncated: bool = False

    def __post_init__(self):
        """Set up game callbacks."""
        self.game.set_human_action_handler(self._get_human_action)
        self.game.set_ai_action_handler(self._get_ai_action)
        self.game.set_attack_handler(self._declare_attackers)
        self.game.set_block_handler(self._declare_blockers)
        self.game.set_mulligan_handler(self._get_mulligan_decision)
        self.game.get_mulligan_bottom = self._get_mulligan_bottom
        # Set up action processed callback for synchronization
        self.game.priority_system.on_action_processed = self._on_action_processed

    # --- Mode adapter accessor -------------------------------------------

    @property
    def mode_adapter(self):
        """Server-side mode adapter for the current game mode."""
        return get_server_mode_adapter(self.game.state.game_mode)

    def next_state_seq(self) -> int:
        """The ``state_seq`` of a state built just now and about to be sent."""
        self._state_seq += 1
        return self._state_seq

    def next_state(self, player_id: Optional[str] = None) -> GameStateResponse:
        """The state as ``player_id`` sees it now, numbered as the next one sent."""
        state = self.get_client_state(player_id)
        state.state_seq = self.next_state_seq()
        return state

    async def _on_action_processed(self, action: Optional[PlayerAction] = None):
        """
        Called when an action is fully processed by the game loop.

        Used for:
        - API synchronization (unblock /action callers)
        - Bot-game replay recording (per-action frames)
        - Optional spectator pacing (delay between actions)
        """
        if self._action_processed_event:
            self._action_processed_event.set()

        serialized_action = self._serialize_processed_action(action)
        if serialized_action:
            self._last_processed_action = serialized_action
            if serialized_action.get("action_type") != "PASS":
                self._last_non_pass_action = serialized_action

        if self.record_actions_for_replay:
            self._record_frame(action=serialized_action)

        if self.spectator_delay_ms and self.spectator_delay_ms > 0:
            # Don't slow the game down for "just passing"; it's very spammy and
            # makes spectating/replays feel glacial.
            should_delay = True
            if action is not None and getattr(action, "type", None) == ActionType.PASS:
                should_delay = False
            if should_delay:
                await asyncio.sleep(self.spectator_delay_ms / 1000.0)
        await give_way(self)

    def add_player(self, name: str, is_ai: bool = False) -> str:
        """Add a player to the session."""
        player = self.game.add_player(name)
        self.player_ids.append(player.id)
        self.player_names[player.id] = name

        if is_ai:
            self.game.set_ai_player(player.id)
        else:
            self.human_players.add(player.id)

        return player.id

    # --- Ultra-AI helpers -------------------------------------------------
    # An "ultra" AI seat is server-aware but plays via the REST /action endpoint
    # (an external Claude Code or Codex agent submits actions for it). For these seats:
    #   - we DON'T register a heuristic adapter handler with the turn manager
    #   - we DON'T mark the player as AI in the engine's priority/turn AI sets
    #     (so the engine treats them as human-controlled and routes via
    #     human_action_handler, which the REST /action endpoint resolves).

    def _player_difficulty(self, player_id: str) -> str:
        """Resolve the configured difficulty for a player (profile -> session default)."""
        profile = self.ai_profiles_by_player.get(player_id) or {}
        diff = profile.get("difficulty", self.ai_difficulty or "medium")
        if hasattr(diff, "value"):
            diff = diff.value
        return str(diff).strip().lower()

    def is_ultra_ai_player(self, player_id: str) -> bool:
        """True if this player is an AI seat configured to be driven externally."""
        if player_id in self.human_players:
            return False
        if player_id not in self.player_ids:
            return False
        return self._player_difficulty(player_id) == "ultra"

    def external_agent_runner(self, player_id: str) -> str:
        """Resolve the local CLI runner for an externally-driven Ultra seat."""
        profile = self.ai_profiles_by_player.get(player_id) or {}
        runner = str(profile.get("agent_runner") or "claude").strip().lower()
        return runner if runner in {"claude", "codex"} else "claude"

    @property
    def ultra_ai_player_ids(self) -> list[str]:
        """All AI seats in this session that are externally driven (ultra)."""
        return [pid for pid in self.player_ids if self.is_ultra_ai_player(pid)]

    @property
    def has_ultra_ai(self) -> bool:
        """True if any seat in this session is an ultra (externally driven) AI."""
        return bool(self.ultra_ai_player_ids)

    def detach_ultra_from_engine_ai_sets(self) -> None:
        """Remove ultra-AI players from engine-level AI registries.

        Called by mode adapters during setup_game(). Without this, the engine's
        priority loop and turn manager will route the AI seat to a heuristic
        adapter rather than blocking on the human_action_handler future.
        """
        ultra_ids = self.ultra_ai_player_ids
        if not ultra_ids:
            return
        # MTG-style priority system tracks AI players for the get_action dispatch.
        ps = getattr(self.game, "priority_system", None)
        if ps is not None and hasattr(ps, "ai_players"):
            for pid in ultra_ids:
                ps.ai_players.discard(pid)
        # Mode-specific turn managers each maintain their own ai_players set.
        tm = getattr(self.game, "turn_manager", None)
        if tm is not None and hasattr(tm, "ai_players"):
            for pid in ultra_ids:
                try:
                    tm.ai_players.discard(pid)
                except (AttributeError, TypeError):
                    pass

    def connect_socket(self, player_id: str, socket_id: str) -> None:
        """Connect a player's socket."""
        self.player_sockets[player_id] = socket_id

    def disconnect_socket(self, socket_id: str) -> Optional[str]:
        """Disconnect a socket and return the player_id if found."""
        for pid, sid in list(self.player_sockets.items()):
            if sid == socket_id:
                del self.player_sockets[pid]
                return pid
        return None

    def add_cards_to_deck(self, player_id: str, card_defs: list[CardDefinition]) -> None:
        """Add cards to a player's library."""
        from src.engine.turn_state import _get_rng
        self.deck_card_defs_by_player.setdefault(player_id, []).extend(card_defs)
        rng = _get_rng(self.game.state)
        for card_def in card_defs:
            obj = self.game.add_card_to_library(player_id, card_def)
            if rng.random() < FOIL_RATE:
                obj.state.foil = True
        self.game.shuffle_library(player_id)

    async def _prepare_ai_layers(self) -> None:
        """
        Precompute AI strategy layers (Hard/Ultra) from the known decklists.

        The match routes construct both decks server-side, so we can give the bot
        perfect matchup knowledge (deck + matchup + card layers) without any
        mid-game inference.
        """
        ai_player_ids = [pid for pid in self.player_ids if pid not in self.human_players]
        if not ai_player_ids:
            return

        for ai_pid in ai_player_ids:
            profile = self.ai_profiles_by_player.get(ai_pid) or {}
            brain = (profile.get("brain") or "heuristic").strip().lower()
            difficulty = profile.get("difficulty", "medium")

            # LLM-driven bots only need layers if they're using Ultra difficulty
            # (for their heuristic fallback engine)
            if brain in ("openai", "anthropic", "ollama") and difficulty != "ultra":
                continue

            ai = self._get_or_create_ai_engine(ai_pid)

            # Not all difficulties use layers.
            if not getattr(ai, "settings", {}).get("use_layers"):
                continue

            if getattr(ai, "_layers_prepared", False):
                continue

            our_defs = self.deck_card_defs_by_player.get(ai_pid) or []
            if not our_defs:
                continue

            our_deck_cards = [cd.name for cd in our_defs]

            opp_pid = next((pid for pid in self.player_ids if pid != ai_pid), None)
            opp_defs = (self.deck_card_defs_by_player.get(opp_pid) or []) if opp_pid else []
            opponent_deck_cards = [cd.name for cd in opp_defs] if opp_defs else None

            # Provide a combined card definition map covering both decks (incl. custom domains).
            card_defs_map: dict[str, CardDefinition] = {}
            for cd in (our_defs + opp_defs):
                card_defs_map[cd.name] = cd

            try:
                await ai.prepare_for_match(
                    our_deck_cards=our_deck_cards,
                    card_defs=card_defs_map,
                    opponent_deck_cards=opponent_deck_cards,
                )
            except Exception as e:
                # Don't hard-fail the match start if LLM/layer generation errors.
                print(f"AI layer preparation failed for {ai_pid}: {e}")

    async def start_game(self) -> None:
        """Start the game (dispatches per-mode setup)."""
        if self.is_started:
            return

        self.is_started = True

        # Per-mode setup (AI adapter wiring, turn_manager.setup_game(), etc.)
        await self.mode_adapter.setup_game(self)

        await self.game.start_game()

        # Record initial state
        self._record_frame(action=None)

    async def run_until_human_input(self) -> None:
        """Run the game until human input is needed or game ends."""
        try:
            await self.mode_adapter.run_game_loop(self)
        except asyncio.CancelledError:
            # Also how the loop stops when finish_match cancels the prompt it
            # was waiting on.
            pass
        finally:
            self._mark_seat_asked()

    def finish_match(self) -> None:
        """Mark the match over and release everything that waits on a move.

        A request waiting for its action to be processed returns at once (the
        engine's next prompt, which would release it, never comes once the
        game is over). The game loop's own waits on a human action or choice
        are cancelled, which ends the loop (``run_until_human_input``). A
        pending mulligan keeps the hand.
        """
        self.is_finished = True
        self.winner_id = self.game.get_winner()
        if self._action_processed_event:
            self._action_processed_event.set()
        self._mark_seat_asked()
        for future in (self._pending_action_future, self._pending_choice_future):
            if future is not None and not future.done():
                future.cancel()
        for future in self._pending_mulligan_futures.values():
            if not future.done():
                future.set_result(True)

    async def _process_ai_pending_choices(self) -> None:
        """Process any pending choices for AI players."""
        # Keep processing while there are AI choices to make
        max_iterations = 10  # Safety limit
        for _ in range(max_iterations):
            pending_choice = self.game.get_pending_choice()
            if not pending_choice:
                break

            # Check if the choice is for an AI player. Ultra-AI seats are driven
            # externally via /api/match/<id>/choice, so we skip them here too.
            choice_player = pending_choice.player
            if (
                choice_player not in self.human_players
                and not self.is_ultra_ai_player(choice_player)
            ):
                # It's a heuristic AI player - make the choice locally
                self._handle_ai_choice(
                    choice_player,
                    pending_choice,
                    self.game.state
                )
                # Small delay to prevent tight loops
                await asyncio.sleep(0.01)
            else:
                # Human player or ultra AI needs to make choice - stop processing
                break

    def get_client_state(self, player_id: Optional[str] = None) -> GameStateResponse:
        """
        Get game state formatted for a client.

        Hides hidden information appropriately.
        """
        # The game can end mid-turn, e.g. during a choice submission while the
        # background loop is still inside run_turn().
        if self.game.is_game_over():
            self.finish_match()

        game_state = self.game.state
        adapter = self.mode_adapter

        # Get player data
        players = {}
        for pid, player in game_state.players.items():
            players[pid] = PlayerData(
                id=pid,
                name=self.player_names.get(pid, player.name),
                life=player.life,
                has_lost=player.has_lost,
                hand_size=len(self.game.get_hand(pid)),
                library_size=self.game.get_library_size(pid),
                mana_crystals=player.mana_crystals,
                mana_crystals_available=player.mana_crystals_available,
                armor=player.armor,
                hero_id=player.hero_id,
                weapon_attack=player.weapon_attack,
                weapon_durability=player.weapon_durability,
                fatigue_damage=player.fatigue_damage,
                hero_power_used=player.hero_power_used,
                hero_power_id=player.hero_power_id,
                hero_power_name=adapter.get_hero_power_name(self, player),
                hero_power_cost=adapter.get_hero_power_cost(self, player),
                hero_power_text=adapter.get_hero_power_text(self, player),
                max_life=player.max_life,
                variant_resources=self._get_variant_resources(player),
                prizes_remaining=getattr(player, 'prizes_remaining', 0),
                energy_attached_this_turn=getattr(player, 'energy_attached_this_turn', False),
                supporter_played_this_turn=getattr(player, 'supporter_played_this_turn', False),
                mc_materials=dict(getattr(player, 'mc_materials', {}) or {}),
                mc_avatar_gear=dict(getattr(player, 'mc_avatar_gear', {}) or {}),
                mc_avatar_action_used=bool(getattr(player, 'mc_avatar_action_used', False)),
                # Depths: Submarine Fleet fields
                tc=int(getattr(player, 'tc', 0) or 0),
                sc=int(getattr(player, 'sc', 0) or 0),
                tc_max=int(getattr(player, 'tc_max', 10) or 10),
                sc_max=int(getattr(player, 'sc_max', 10) or 10),
                flagship_id=getattr(player, 'flagship_id', None),
            )

        # Get battlefield (exclude heroes/hero powers in HS mode — those are in player data)
        battlefield = []
        for obj in self.game.get_battlefield():
            if self.game.mode_adapter.excludes_from_battlefield_serialization(obj):
                continue
            battlefield.append(self._serialize_permanent(obj))

        # Get stack
        stack = []
        for item in self.game.stack.get_items():
            stack.append(self._serialize_stack_item(item))

        # Get pending triggered abilities (CR 603.2). These are queued but
        # not yet on the stack — they're drained on the next priority pass.
        pending_triggers_data = []
        for trig in getattr(game_state, 'pending_triggers', []) or []:
            try:
                pending_triggers_data.append(self._serialize_pending_trigger(trig))
            except Exception:
                # Defensive: don't block state serialization on a malformed
                # trigger queue entry.
                continue

        # Get hand (only for requesting player)
        hand = []
        if player_id:
            for obj in self.game.get_hand(player_id):
                hand.append(self._serialize_card(obj))

        # Get graveyards
        graveyards = {}
        # Choose a serializer based on mode. PKM/YGO use mode-specific serializers;
        # MTG/HS use the default CardData serializer.
        if self.game.mode_adapter.uses_pokemon_card_serializer():
            serialize_fn = lambda o: adapter.serialize_card(self, o)
        else:
            serialize_fn = self._serialize_card
        for pid in game_state.players:
            graveyards[pid] = [
                serialize_fn(obj)
                for obj in self.game.get_graveyard(pid)
            ]

        # Get legal actions: the priority player's, unless their own choice is open
        legal_actions = []
        if player_id == self.game.get_priority_player() and not self.game.get_pending_choice_for_player(player_id):
            for action in self.game.priority_system.get_legal_actions(player_id):
                if not self._auto_paid_mana_action(game_state, action):
                    legal_actions.append(self._serialize_legal_action(action))

        # MTG's combat. Other games' combat managers (Depths) keep no
        # combat_state; their combat goes out in the mode's own fields.
        combat = None
        combat_state = getattr(self.game.combat_manager, "combat_state", None)
        if self.game.get_current_phase() == Phase.COMBAT and combat_state is not None:
            combat = CombatData(
                attackers=[
                    {"attacker_id": a.attacker_id, "defending_player": a.defending_player_id}
                    for a in combat_state.attackers
                ],
                blockers=[
                    {"blocker_id": b.blocker_id, "attacker_id": b.blocking_attacker_id}
                    for b in combat_state.blockers
                ],
                blocked_attackers=list(combat_state.blocked_attackers)
            )

        # Get pending choice state
        pending_choice_data = None
        waiting_for_choice_data = None
        pending_choice = self.game.get_pending_choice()

        if pending_choice:
            if player_id == pending_choice.player:
                # This player needs to make the choice. Surface the
                # rendering hint (Phase 5b overlay mode for MTG cast-time
                # targets) from callback_data so the frontend can switch
                # to click-to-target board highlights instead of a modal.
                interaction_mode = None
                cb_data = getattr(pending_choice, "callback_data", None) or {}
                raw_hint = cb_data.get("interaction_mode")
                if raw_hint in ("overlay", "modal"):
                    interaction_mode = raw_hint
                # Arc B — pass target_metadata through. The engine
                # populates it on cast-time target / divide-allocation
                # choices; absent for modal / scry / surveil / etc.
                tm_obj = getattr(pending_choice, "target_metadata", None)
                target_metadata_data: Optional[TargetGroupMetadataData] = None
                if tm_obj is not None:
                    divide_data: Optional[DivideAllocationData] = None
                    if tm_obj.divide is not None:
                        divide_data = DivideAllocationData(
                            total=tm_obj.divide.total,
                            min_per_target=tm_obj.divide.min_per_target,
                            allow_zero=tm_obj.divide.allow_zero,
                        )
                    target_metadata_data = TargetGroupMetadataData(
                        label=tm_obj.label,
                        predicate_description=tm_obj.predicate_description,
                        min=tm_obj.min,
                        max=tm_obj.max,
                        unique=tm_obj.unique,
                        divide=divide_data,
                        group_index=tm_obj.group_index,
                        total_groups=tm_obj.total_groups,
                    )
                # Arc C — total nested choice depth (in-flight + stacked).
                # Defaults to 1 for ordinary single-choice flow.
                stack_depth = 1
                try:
                    stack_depth = game_state.pending_choice_depth()
                except AttributeError:
                    # Older GameState without the helper — treat as 1.
                    pass
                pending_choice_data = PendingChoiceData(
                    id=pending_choice.id,
                    choice_type=pending_choice.choice_type,
                    player=pending_choice.player,
                    prompt=pending_choice.prompt,
                    options=self._labelled_options(game_state, pending_choice),
                    source_id=pending_choice.source_id,
                    min_choices=pending_choice.min_choices,
                    max_choices=pending_choice.max_choices,
                    interaction_mode=interaction_mode,
                    target_metadata=target_metadata_data,
                    stack_depth=stack_depth,
                )
            else:
                # Another player is making a choice
                waiting_for_choice_data = PendingChoiceWaitingData(
                    waiting_for=pending_choice.player,
                    choice_type=pending_choice.choice_type
                )

        self._drain_event_log()
        game_log = self._game_log[-50:]

        # The active mode's own fields, laid over the shared ones.
        mode_fields = adapter.client_fields(self, game_state, player_id)
        for pid, seat_fields in mode_fields.pop("player_fields", {}).items():
            if pid in players:
                for name, value in seat_fields.items():
                    setattr(players[pid], name, value)

        return GameStateResponse(**{
            "match_id": self.id,
            "turn_number": self.game.turn_manager.turn_number,
            "phase": self.game.get_current_phase().name,
            "step": self.game.get_current_step().name,
            "active_player": self.game.get_active_player(),
            "priority_player": self.game.get_priority_player(),
            "players": players,
            "battlefield": battlefield,
            "stack": stack,
            "pending_triggers": pending_triggers_data,
            "hand": hand,
            "graveyard": graveyards,
            "legal_actions": legal_actions,
            "combat": combat,
            "is_game_over": self.is_finished,
            "winner": self.winner_id,
            "pending_choice": pending_choice_data,
            "waiting_for_choice": waiting_for_choice_data,
            "game_mode": game_state.game_mode,
            "variant": self.display_variant,
            "max_hand_size": game_state.max_hand_size,
            "game_log": game_log,
            "match_config": self.match_config,
            **mode_fields,
        })

    def _drain_event_log(self) -> None:
        """Pass the engine's events not yet read through the mode's ``log_line``."""
        events = self.game.state.event_log
        adapter = self.mode_adapter
        while self._event_log_cursor < len(events):
            event = events[self._event_log_cursor]
            self._event_log_cursor += 1
            entry = adapter.log_line(self, event)
            if entry is not None:
                self._game_log.append(entry)

    async def handle_action(self, request: PlayerActionRequest) -> tuple[bool, str]:
        """Handle a player action request.

        Wraps the real work in :meth:`_handle_action_body` with two
        auto-repair hooks (Phase 3):
          - 30s timeout (env: ACTION_TIMEOUT_SECONDS) → ``turn_timeout`` kick
          - uncaught Exception → ``exception`` kick, then re-raise

        Both hooks are best-effort and only fire when REPAIR_ENABLED is
        truthy. They never break the surface contract: timeout returns
        ``(False, msg)`` like any other action failure; exceptions still
        propagate so the route returns a 500.
        """
        timeout_s = self._action_timeout_seconds()
        try:
            return await asyncio.wait_for(
                self._handle_action_body(request), timeout=timeout_s
            )
        except asyncio.TimeoutError:
            await self._maybe_kick_auto_repair(
                trigger="turn_timeout",
                traceback_text=(
                    f"handle_action exceeded {timeout_s}s for action "
                    f"{request.action_type} (player={request.player_id})"
                ),
                extra_context={
                    "action_type": str(request.action_type),
                    "player_id": request.player_id,
                },
            )
            return False, f"action timed out (>{timeout_s}s)"
        except Exception:
            tb = _tb.format_exc()
            logger.exception(
                "handle_action crashed for match=%s action=%s player=%s",
                self.id, request.action_type, request.player_id,
            )
            await self._maybe_kick_auto_repair(
                trigger="exception",
                traceback_text=tb,
                extra_context={
                    "action_type": str(request.action_type),
                    "player_id": request.player_id,
                },
            )
            raise

    @staticmethod
    def _action_timeout_seconds() -> int:
        raw = os.environ.get("ACTION_TIMEOUT_SECONDS", "").strip()
        try:
            return max(1, int(raw)) if raw else 30
        except ValueError:
            return 30

    async def _maybe_kick_auto_repair(
        self,
        *,
        trigger: str,
        traceback_text: str,
        extra_context: Optional[dict] = None,
    ) -> None:
        """Best-effort auto-repair kick; failures here must not propagate."""
        try:
            from . import auto_repair  # lazy import — avoids cycle at module load

            await auto_repair.capture_and_kick(
                match_id=self.id,
                game_mode=getattr(self.game.state, "game_mode", "mtg"),
                traceback_text=traceback_text,
                game_state_snapshot=self._auto_repair_state_snapshot(),
                trigger=trigger,
                extra_context=extra_context,
            )
        except Exception as e:  # noqa: BLE001
            logger.warning(
                "auto-repair kick raised for match=%s trigger=%s: %s",
                self.id, trigger, e,
            )

    def _auto_repair_state_snapshot(self) -> dict:
        """Tiny, defensive snapshot — only what's safe to JSON-serialize."""
        try:
            state = self.game.state
            return {
                "game_mode": getattr(state, "game_mode", None),
                "turn_number": getattr(getattr(self.game, "turn_manager", None), "turn_number", None),
                "active_player": (
                    self.game.get_active_player()
                    if hasattr(self.game, "get_active_player") else None
                ),
                "player_ids": list(getattr(state, "players", {}).keys()),
                "is_game_over": (
                    self.game.is_game_over()
                    if hasattr(self.game, "is_game_over") else None
                ),
            }
        except Exception:  # noqa: BLE001
            return {}

    async def _handle_action_body(self, request: PlayerActionRequest) -> tuple[bool, str]:
        """
        Handle a player action request.

        Returns (success, message).
        """
        # Check if game is already finished
        if self.is_finished:
            return False, "Game is already over."

        # Validate action matches the current game mode
        mode = self.game.state.game_mode
        action_prefix = request.action_type.split("_")[0] if "_" in request.action_type else ""
        expected_prefix = _MODE_ACTION_PREFIXES.get(mode)
        if expected_prefix and action_prefix in _MODE_ACTION_PREFIXES.values() and action_prefix != expected_prefix:
            return False, f"Action {request.action_type} is not valid for {mode} mode."

        # Route mode-specific actions to the current mode adapter.
        if request.action_type in _PKM_ACTION_TYPES:
            return await get_server_mode_adapter("pokemon").handle_action(self, request)
        if request.action_type in _HS_ACTION_TYPES:
            return await get_server_mode_adapter("hearthstone").handle_action(self, request)
        if request.action_type in _YGO_ACTION_TYPES:
            return await get_server_mode_adapter("yugioh").handle_action(self, request)
        if request.action_type in _MC_ACTION_TYPES:
            return await get_server_mode_adapter("minecraft").handle_action(self, request)
        if request.action_type in _FIN_ACTION_TYPES:
            return await get_server_mode_adapter("finance").handle_action(self, request)
        if request.action_type in _DEPTHS_ACTION_TYPES:
            return await get_server_mode_adapter("depths").handle_action(self, request)
        if request.action_type in _CATS_ACTION_TYPES:
            return await get_server_mode_adapter("cats").handle_action(self, request)
        if request.action_type in _CLANKERS_ACTION_TYPES:
            return await get_server_mode_adapter("clankers").handle_action(self, request)
        if request.action_type in _SCP_ACTION_TYPES:
            return await get_server_mode_adapter("scp").handle_action(self, request)

        action = self._build_action(request)
        if action is None:
            return False, "Unknown action"

        # Validate it's this player's turn to act
        priority_player = self.game.get_priority_player()
        if request.player_id != priority_player:
            return False, "Not your turn to act"

        # If the engine is waiting on a PendingChoice, the client must submit /choice
        # rather than attempting to take an action (PASS, CAST_SPELL, etc.).
        pending_choice = self.game.get_pending_choice_for_player(request.player_id)
        if pending_choice:
            return False, f"Choose first: {pending_choice.prompt}"

        # If we're waiting for this player's input, resolve the future
        if (self._pending_action_future and
            self._pending_player_id == request.player_id):
            # Save reference to the processed event before clearing
            processed_event = self._action_processed_event

            # The loop stores its answer here once it has taken or refused
            # the action (SRV-2's answer contract).
            priority_system = self.game.priority_system
            priority_system.human_action_result = None
            self._pending_action_future.set_result(action)
            self._pending_action_future = None
            self._pending_player_id = None

            # Record the action
            self._record_frame(action=request.model_dump())

            # Wait for the game loop to process the action
            if processed_event:
                try:
                    await asyncio.wait_for(processed_event.wait(), timeout=5.0)
                except asyncio.TimeoutError:
                    pass  # Continue anyway if timeout
                # The loop may already have opened the next prompt.
                if self._action_processed_event is processed_event:
                    self._action_processed_event = None
            # Read before the sleep: the next request clears it for its own answer.
            answer = priority_system.human_action_result

            # Give the game loop a chance to advance (AI actions, phase changes)
            # by yielding control briefly
            await asyncio.sleep(0.05)

            return answer or priority_system.human_action_result or (False, "The game did not take the move")

        return False, "No pending action expected"

    def _build_action(self, request: PlayerActionRequest) -> Optional[PlayerAction]:
        """Convert API request to engine PlayerAction; None for a type the
        priority loop does not take."""
        action_type_map = {
            "PASS": ActionType.PASS,
            "CAST_SPELL": ActionType.CAST_SPELL,
            "ACTIVATE_ABILITY": ActionType.ACTIVATE_ABILITY,
            "PLAY_LAND": ActionType.PLAY_LAND,
            "SPECIAL_ACTION": ActionType.SPECIAL_ACTION,
        }

        action_type = action_type_map.get(request.action_type)
        if action_type is None:
            return None

        targets = self._coerce_action_targets(request.targets)

        return PlayerAction(
            type=action_type,
            player_id=request.player_id,
            card_id=request.card_id,
            targets=targets,
            x_value=request.x_value,
            ability_id=request.ability_id,
            source_id=request.source_id,
        )

    def _coerce_action_targets(self, raw_targets):
        """
        Convert API-provided target IDs into engine Target objects.

        The engine expects `Target` instances for spell resolution (e.g. text-parsed
        "deals N damage to any target" spells). The API payload uses plain IDs.
        """
        if not raw_targets:
            return []

        from src.engine.targeting import Target

        state = self.game.state
        coerced = []

        for group in raw_targets:
            if not group:
                coerced.append([])
                continue

            group_targets = []
            for entry in group:
                # Support a possible future format for divided effects:
                # {"target_id": "...", "amount": 2}
                if isinstance(entry, dict):
                    target_id = entry.get("target_id") or entry.get("id")
                    if not target_id:
                        continue
                    is_player = target_id in state.players
                    group_targets.append(
                        Target(
                            id=target_id,
                            is_player=is_player,
                            divided_amount=entry.get("amount"),
                        )
                    )
                    continue

                target_id = str(entry)
                is_player = target_id in state.players
                group_targets.append(Target(id=target_id, is_player=is_player))

            coerced.append(group_targets)

        return coerced

    async def _get_human_action(
        self,
        player_id: str,
        legal_actions: list[LegalAction]
    ) -> Optional[PlayerAction]:
        """Handler for getting human player actions.

        While a pending choice waits on the player, this waits for /choice and
        returns None: the player answered the choice instead of acting, and
        the priority loop asks them again with fresh legal actions."""
        pending_choice = self.game.get_pending_choice_for_player(player_id)
        if pending_choice:
            # The engine is waiting on a PendingChoice, not an action.
            # Block here until the client submits /choice.
            loop = asyncio.get_event_loop()
            answered = self._pending_choice_future = loop.create_future()
            self._pending_choice_player_id = player_id
            self._pending_choice_id = pending_choice.id

            if self.on_state_change:
                state = self.get_client_state(player_id)
                await self.on_state_change(player_id, state.model_dump())
            self._mark_seat_asked()

            try:
                await asyncio.wait_for(answered, timeout=300.0)
            except asyncio.TimeoutError:
                # Timeout: choose a safe fallback to avoid permanently wedging the match.
                fallback = []
                if pending_choice.min_choices:
                    for opt in pending_choice.options[:pending_choice.min_choices]:
                        if isinstance(opt, dict):
                            if opt.get("id") is not None:
                                fallback.append(opt["id"])
                            elif opt.get("index") is not None:
                                fallback.append(opt["index"])
                            else:
                                fallback.append(opt)
                        else:
                            fallback.append(opt)
                self.game.submit_choice(pending_choice.id, player_id, fallback)

            return None

        # Create a future to wait for the action. Held here too: the person can
        # act while the state below is still being pushed, and handle_action
        # clears the session's reference as it takes the move.
        loop = asyncio.get_event_loop()
        acted = self._pending_action_future = loop.create_future()
        self._pending_player_id = player_id
        # Create event that will be signaled by on_action_processed callback
        self._action_processed_event = asyncio.Event()

        # Notify the client they need to act
        if self.on_state_change:
            state = self.get_client_state(player_id)
            await self.on_state_change(player_id, state.model_dump())
        self._mark_seat_asked()

        # Wait for the action
        try:
            action = await asyncio.wait_for(acted, timeout=300.0)
            return action
        except asyncio.TimeoutError:
            # Timeout - pass priority, signal event so handle_action doesn't hang
            if self._action_processed_event:
                self._action_processed_event.set()
            return PlayerAction(type=ActionType.PASS, player_id=player_id)

    async def handle_choice(self, choice_id: str, player_id: str, selected: list[Any]) -> tuple[bool, str, list[Any]]:
        """
        Handle a /choice submission.

        Returns (success, message, events).
        """
        success, message, events = self.game.submit_choice(
            choice_id=choice_id,
            player_id=player_id,
            selected=selected,
        )

        if success:
            # Unblock a waiting human choice request, if any.
            asked = None
            if (
                self._pending_choice_future
                and not self._pending_choice_future.done()
                and self._pending_choice_player_id == player_id
                and (self._pending_choice_id is None or self._pending_choice_id == choice_id)
            ):
                asked = self._expect_seat_asked()
                self._pending_choice_future.set_result(True)

            self._pending_choice_future = None
            self._pending_choice_player_id = None
            self._pending_choice_id = None

            # Record the choice for replays/clients.
            self._record_frame(action={
                "type": "choice",
                "choice_id": choice_id,
                "player_id": player_id,
                "selected": selected,
            })

            if asked is not None:
                await self._wait_for_seat_asked(asked)

        return success, message, events

    # --- The next ask after a Magic /choice ----------------------------------
    # The /choice route answers with the state right after this returns. The
    # released loop has not run yet then, so in a Magic game that state was
    # older than the one the loop pushes when it next asks a seat (after an
    # attack choice: no priority, no action, the attacker untapped), and a
    # client applying the answer after the push showed it and waited on
    # nothing (mtg.play.md break 4). The answer now waits for that ask, at
    # most 5 s, as /action waits for its action to be processed. Other games
    # answer at once, as before.

    def _expect_seat_asked(self) -> Optional[asyncio.Event]:
        if self.game.state.game_mode != "mtg":
            return None
        self._seat_asked = asyncio.Event()
        return self._seat_asked

    @staticmethod
    async def _wait_for_seat_asked(asked: asyncio.Event) -> None:
        try:
            await asyncio.wait_for(asked.wait(), timeout=5.0)
        except asyncio.TimeoutError:
            pass

    def _mark_seat_asked(self) -> None:
        if self._seat_asked is not None:
            self._seat_asked.set()
            self._seat_asked = None

    async def _get_ai_action(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction]
    ) -> PlayerAction:
        """Handler for AI player actions (sync or async brains).

        Wraps the real work in :meth:`_get_ai_action_body` with auto-repair
        hooks (Phase 3):
          - uncaught Exception → ``exception`` kick, then re-raise
          - None return        → ``ai_none_returned`` kick, but DON'T raise
                                 (caller may handle None — we just notify)
        """
        try:
            action = await self._get_ai_action_body(player_id, state, legal_actions)
        except Exception:
            tb = _tb.format_exc()
            logger.exception(
                "_get_ai_action crashed for match=%s player=%s",
                self.id, player_id,
            )
            await self._maybe_kick_auto_repair(
                trigger="exception",
                traceback_text=tb,
                extra_context={"player_id": player_id, "source": "_get_ai_action"},
            )
            raise
        if action is None:
            await self._maybe_kick_auto_repair(
                trigger="ai_none_returned",
                traceback_text=(
                    f"_get_ai_action returned None for player={player_id} "
                    f"with {len(legal_actions)} legal actions"
                ),
                extra_context={"player_id": player_id, "source": "_get_ai_action"},
            )
        return action

    async def _get_ai_action_body(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction]
    ) -> PlayerAction:
        """Handler for AI player actions (sync or async brains)."""
        # First, check if there's a pending choice for the AI.
        pending_choice = self.game.get_pending_choice()
        if pending_choice and pending_choice.player == player_id:
            # AI needs to make a choice, not take an action.
            self._handle_ai_choice(player_id, pending_choice, state)
            # Return pass - the choice handling will advance the game.
            return PlayerAction(type=ActionType.PASS, player_id=player_id)

        profile = self.ai_profiles_by_player.get(player_id) or {}
        brain = (profile.get("brain") or "heuristic").strip().lower()

        if brain in ("openai", "anthropic", "ollama"):
            try:
                mode = self._llm_decision_mode(player_id, state, legal_actions)

                if mode == "skip":
                    action = PlayerAction(type=ActionType.PASS, player_id=player_id)
                    action.data["ai"] = {
                        "brain": brain,
                        "model": profile.get("model"),
                        "reasoning": "autopass (no non-pass legal actions)",
                    }
                    return action

                if mode == "interrupt":
                    should_interrupt, gate_meta = await self._llm_should_interrupt(
                        player_id=player_id,
                        state=state,
                        legal_actions=legal_actions,
                        profile=profile,
                    )
                    if not should_interrupt:
                        action = PlayerAction(type=ActionType.PASS, player_id=player_id)
                        action.data["ai"] = gate_meta
                        return action

                    action = self._pick_interrupt_action(player_id, state, legal_actions)
                    action.data["ai"] = gate_meta
                    return action

                return await self._get_llm_action(player_id, state, legal_actions, profile)
            except Exception as e:
                # LLM failures should not wedge the match.
                action = self._simple_ai_action(player_id, legal_actions)
                action.data.setdefault("llm_error", str(e))
                return action

        # Default: built-in heuristic AI.
        try:
            ai = self._get_or_create_ai_engine(player_id)
            action = ai.get_action(player_id, state, legal_actions)
            action.data.setdefault("ai", {"brain": "heuristic", "difficulty": self._get_ai_difficulty(player_id)})
            return action
        except ImportError:
            return self._simple_ai_action(player_id, legal_actions)

    def _llm_decision_mode(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
    ) -> str:
        """
        Choose LLM behavior for this priority window.

        Returns one of:
        - "full": ask model to select an action index (our own main-phase planning)
        - "interrupt": off-phase yes/no interrupt gate
        - "skip": no meaningful actions beyond pass
        """
        if not legal_actions or all(a.type == ActionType.PASS for a in legal_actions):
            return "skip"

        active_player = self.game.get_active_player()
        phase = self.game.get_current_phase()
        step = self.game.get_current_step()

        # Full planning only for our own main phase.
        if (
            active_player == player_id
            and phase in (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN)
            and step == Step.MAIN
        ):
            return "full"

        return "interrupt"

    def _pick_interrupt_action(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
    ) -> PlayerAction:
        """Select a non-pass action without making a second LLM call."""
        non_pass = [a for a in legal_actions if a.type != ActionType.PASS]
        if not non_pass:
            return PlayerAction(type=ActionType.PASS, player_id=player_id)

        try:
            ai = self._get_or_create_ai_engine(player_id)
            action = ai.get_action(player_id, state, non_pass)
            if action.type != ActionType.PASS:
                return action
        except Exception:
            pass

        # Fallback to simple AI if heuristic engine fails.
        fallback = self._simple_ai_action(player_id, non_pass)
        if fallback.type != ActionType.PASS:
            return fallback

        # Last resort: first legal non-pass action.
        first = non_pass[0]
        return PlayerAction(
            type=first.type,
            player_id=player_id,
            card_id=first.card_id,
            ability_id=first.ability_id,
            source_id=first.source_id,
        )

    async def _llm_should_interrupt(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
        profile: dict[str, Any],
    ) -> tuple[bool, dict[str, Any]]:
        """
        Off-phase interrupt gate with a single LLM call.

        The model gets a compact "what opponent just did" context and must answer
        exactly "yes" or "no".
        """
        provider = self._get_or_create_llm_provider(player_id, profile)
        prompt = self._build_llm_interrupt_prompt(player_id, state, legal_actions)
        system = (
            "You are a real-time MTG interrupt gate.\n"
            "Decide whether to interrupt RIGHT NOW.\n"
            "Output exactly one token: yes or no.\n"
            "No punctuation. No explanation."
        )

        import hashlib

        cache = self._llm_response_cache_by_player.setdefault(player_id, {})
        cache_key = hashlib.sha256(
            f"interrupt\n{provider.model_name}\n{system}\n{prompt}".encode("utf-8")
        ).hexdigest()[:24]

        cached = False
        if cache_key in cache:
            raw_text = str(cache[cache_key].get("raw", "")).strip()
            cached = True
        else:
            response = await provider.complete(
                prompt=prompt,
                system=system,
                temperature=0.0,
            )
            raw_text = (response.content or "").strip()
            cache[cache_key] = {"raw": raw_text}
            if len(cache) > 512:
                cache.clear()

        lower = raw_text.strip().lower()
        match = re.search(r"\b(yes|no)\b", lower)
        if match:
            decision = match.group(1)
        elif lower.startswith("y"):
            decision = "yes"
        else:
            decision = "no"

        meta: dict[str, Any] = {
            "brain": (profile.get("brain") or "").strip().lower(),
            "model": provider.model_name,
            "mode": "interrupt_gate",
            "decision": decision,
            "reasoning": f"interrupt gate: {decision}",
            "raw": raw_text[:120],
            "cached": cached,
            "opponent_action": self._describe_last_opponent_action(player_id),
        }

        if bool(profile.get("record_prompts")):
            max_chars = int(profile.get("max_prompt_chars", 8000))
            meta["prompt"] = prompt[:max_chars]

        return decision == "yes", meta

    def _describe_last_opponent_action(self, player_id: str) -> str:
        """Human-readable summary of the most recent opponent non-pass action."""
        action = self._last_non_pass_action
        if not action:
            return "No recent opponent action."
        if action.get("player_id") == player_id:
            return "Most recent non-pass action was ours."

        who = action.get("player_name") or action.get("player_id") or "Opponent"
        action_type = action.get("action_type") or "ACTION"
        card_name = action.get("card_name") or ""
        if card_name:
            return f"{who} {action_type} {card_name}"
        return f"{who} {action_type}"

    def _build_llm_interrupt_prompt(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
    ) -> str:
        """Prompt for the off-phase interrupt yes/no gate."""
        non_pass = [a for a in legal_actions if a.type != ActionType.PASS]
        opponent_id = next((pid for pid in state.players if pid != player_id), None)
        player = state.players.get(player_id)
        opponent = state.players.get(opponent_id) if opponent_id else None

        turn = getattr(self.game.turn_manager, "turn_number", 0)
        phase = self.game.get_current_phase().name
        step = self.game.get_current_step().name
        active = self.game.get_active_player()

        stack_summary = self._summarize_zone_cards(state, "stack", max_cards=6, include_cost=False)
        our_board = self._summarize_battlefield(state, player_id, max_permanents=14)
        opp_board = self._summarize_battlefield(state, opponent_id, max_permanents=14) if opponent_id else "Unknown"
        untapped_lands = self._count_untapped_lands(state, player_id)
        last_opp_action = self._describe_last_opponent_action(player_id)

        action_lines = []
        for i, action in enumerate(non_pass):
            name = ""
            if action.card_id:
                obj = state.objects.get(action.card_id)
                if obj:
                    name = obj.name
            desc = action.description or action.type.name
            if name and name not in desc:
                desc = f"{desc} [{name}]"
            action_lines.append(f"- {i + 1}. {desc}")
        legal_block = "\n".join(action_lines) if action_lines else "- none"

        return (
            "State snapshot for interrupt decision:\n"
            f"Turn: {turn}\n"
            f"Phase/Step: {phase}/{step}\n"
            f"Active player: {active}\n"
            f"Our life: {player.life if player else '??'} | Opp life: {opponent.life if opponent else '??'}\n"
            f"Untapped lands we control: {untapped_lands}\n"
            f"Most recent opponent action: {last_opp_action}\n"
            f"Stack: {stack_summary}\n"
            f"Our battlefield: {our_board}\n"
            f"Opponent battlefield: {opp_board}\n"
            "Available non-pass responses right now:\n"
            f"{legal_block}\n\n"
            "Decision policy:\n"
            "- yes: interrupt now only if a response is materially better than passing.\n"
            "- no: pass if action is low-value, speculative, or not time-sensitive.\n\n"
            "Answer with only: yes or no."
        )

    def _get_ai_difficulty(self, player_id: str) -> str:
        profile = self.ai_profiles_by_player.get(player_id) or {}
        return (profile.get("difficulty") or self.ai_difficulty or "medium").strip().lower()

    def _get_or_create_ai_engine(self, player_id: Optional[str] = None) -> 'AIEngine':
        """Get or create the AI engine for a specific player."""
        if player_id is None:
            # Backward compatibility: infer target AI player when older callers
            # don't pass an explicit player_id.
            ai_candidates = [pid for pid in self.player_ids if pid not in self.human_players]
            if ai_candidates:
                player_id = ai_candidates[0]
            elif self.player_ids:
                player_id = self.player_ids[0]
            else:
                # Keep backward compatibility for tests/utility callers that
                # create a session only to access a configured AI engine.
                player_id = "__default__"

        if player_id in self._ai_engines_by_player:
            return self._ai_engines_by_player[player_id]

        from src.ai import AIEngine

        profile = self.ai_profiles_by_player.get(player_id) or {}
        brain = (profile.get("brain") or "heuristic").strip().lower()
        difficulty = self._get_ai_difficulty(player_id)

        if difficulty == "ultra":
            engine = AIEngine.create_ultra_bot()
        else:
            engine = AIEngine(difficulty=difficulty)

        # For LLM-brain bots, this engine is only used as a lightweight fallback
        # selector (post-yes interrupt).
        if brain in ("openai", "anthropic", "ollama") and difficulty == "ultra":
            player_name = profile.get("name", player_id)
            has_layers = getattr(engine, "_layers_prepared", False)
            layer_status = "with strategy layers" if has_layers else "without strategy layers (will use Midrange fallback)"
            logger.info(
                f"LLM bot '{player_name}' ({brain}) using Ultra fallback engine {layer_status}"
            )

        self._ai_engines_by_player[player_id] = engine
        return engine

    def _get_or_create_choice_engine(self, player_id: str) -> 'AIEngine':
        """Choice helper engine (used for PendingChoice handling)."""
        if player_id in self._choice_engines_by_player:
            return self._choice_engines_by_player[player_id]

        from src.ai import AIEngine

        profile = self.ai_profiles_by_player.get(player_id) or {}
        brain = (profile.get("brain") or "heuristic").strip().lower()
        difficulty = self._get_ai_difficulty(player_id)

        # Avoid creating an "ultra" engine for LLM-driven bots; it's unnecessary and can
        # introduce extra provider calls / assumptions. Choices are handled heuristically.
        if brain in ("openai", "anthropic", "ollama") and difficulty == "ultra":
            difficulty = "medium"

        if difficulty == "ultra":
            # Choices don't benefit from full UltraStrategy; keep it lightweight.
            difficulty = "hard"

        engine = AIEngine(difficulty=difficulty)
        self._choice_engines_by_player[player_id] = engine
        return engine

    def _handle_ai_choice(
        self,
        player_id: str,
        pending_choice,
        state: GameState
    ) -> None:
        """Have the AI make a pending choice."""
        try:
            ai = self._get_or_create_choice_engine(player_id)

            # AI makes the choice
            selected = ai.make_choice(player_id, pending_choice, state)

            # Submit the choice
            success, message, events = self.game.submit_choice(
                choice_id=pending_choice.id,
                player_id=player_id,
                selected=selected
            )

            if not success:
                print(f"AI choice failed: {message}")
                # Fallback: select minimum required options
                fallback_selected = list(pending_choice.options[:pending_choice.min_choices])
                self.game.submit_choice(
                    choice_id=pending_choice.id,
                    player_id=player_id,
                    selected=fallback_selected
                )
            else:
                # Record the choice for bot-game replays.
                if self.record_actions_for_replay:
                    self._record_frame(action={
                        "kind": "ai_choice",
                        "choice_id": pending_choice.id,
                        "choice_type": getattr(pending_choice, "choice_type", None),
                        "player_id": player_id,
                        "player_name": self.player_names.get(player_id, player_id),
                        "selected": self._jsonify_choice_selected(selected),
                    })
        except Exception as e:
            print(f"Error in AI choice handling: {e}")
            import traceback
            traceback.print_exc()

    def _simple_ai_action(
        self,
        player_id: str,
        legal_actions: list[LegalAction]
    ) -> PlayerAction:
        """Simple fallback AI that plays cards when possible."""
        # Look for castable spells or lands to play
        for action in legal_actions:
            if action.type == ActionType.PLAY_LAND:
                return PlayerAction(
                    type=ActionType.PLAY_LAND,
                    player_id=player_id,
                    card_id=action.card_id
                )
            elif action.type == ActionType.CAST_SPELL and not action.requires_mana:
                return PlayerAction(
                    type=ActionType.CAST_SPELL,
                    player_id=player_id,
                    card_id=action.card_id
                )

        # Default: pass
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    # === LLM Bot Brains ======================================================

    async def _get_llm_action(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
        profile: dict[str, Any],
    ) -> PlayerAction:
        """
        Choose an action using an LLM provider.

        The LLM MUST select an index from the provided legal action list.
        Targeting/modes/X-values are handled by the engine via PendingChoice when needed.
        """
        provider = self._get_or_create_llm_provider(player_id, profile)

        prompt = self._build_llm_action_prompt(player_id, state, legal_actions)
        schema = {"action_index": "int", "reasoning": "str"}
        system = (
            "You are an expert Magic: The Gathering player.\n"
            "Choose the best LEGAL action from the provided list.\n"
            "Avoid passing unless there is a strong reason.\n"
            "Return JSON only."
        )

        temperature = float(profile.get("temperature", 0.2))
        import hashlib

        cache = self._llm_response_cache_by_player.setdefault(player_id, {})
        cache_key = hashlib.sha256(f"{provider.model_name}\n{system}\n{prompt}".encode("utf-8")).hexdigest()[:24]

        cached = False
        if cache_key in cache:
            response = cache[cache_key]
            cached = True
        else:
            response = await provider.complete_json(
                prompt=prompt,
                schema=schema,
                system=system,
                temperature=temperature,
            )
            cache[cache_key] = response
            # Keep caches bounded (per player).
            if len(cache) > 512:
                cache.clear()

        try:
            idx = int(response.get("action_index", 0))
        except Exception:
            idx = 0

        if idx < 0 or idx >= len(legal_actions):
            idx = 0

        reasoning = str(response.get("reasoning", "") or "").strip()

        chosen = legal_actions[idx] if legal_actions else None
        if not chosen:
            return PlayerAction(type=ActionType.PASS, player_id=player_id)

        action = PlayerAction(
            type=chosen.type,
            player_id=player_id,
            card_id=chosen.card_id,
            ability_id=chosen.ability_id,
            source_id=chosen.source_id,
        )

        # Attach structured metadata for replay/debugging.
        legal_summaries = []
        for i, la in enumerate(legal_actions):
            card_name = None
            if la.card_id:
                obj = state.objects.get(la.card_id)
                card_name = obj.name if obj else None
            legal_summaries.append({
                "i": i,
                "type": la.type.name,
                "description": la.description,
                "card_name": card_name,
            })

        ai_meta: dict[str, Any] = {
            "brain": (profile.get("brain") or "").strip().lower(),
            "model": provider.model_name,
            "temperature": temperature,
            "selected_index": idx,
            "reasoning": reasoning,
            "legal_actions": legal_summaries,
            "llm_response": response,
            "cached": cached,
        }

        if bool(profile.get("record_prompts")):
            # Keep prompts from exploding replay size.
            max_chars = int(profile.get("max_prompt_chars", 8000))
            ai_meta["prompt"] = prompt[:max_chars]

        action.data["ai"] = ai_meta
        return action

    def _get_or_create_llm_provider(self, player_id: str, profile: dict[str, Any]):
        """Create and cache the LLM provider for a player."""
        if player_id in self._llm_providers_by_player:
            return self._llm_providers_by_player[player_id]

        brain = (profile.get("brain") or "").strip().lower()
        model = (profile.get("model") or "").strip() or None

        from src.ai.llm import LLMConfig, OpenAIProvider, ClaudeCodeProvider, OllamaProvider

        config = LLMConfig()

        if brain == "openai":
            provider = OpenAIProvider(
                api_key=config.openai_key,
                model=model or config.openai_model,
                timeout=config.timeout,
            )
        elif brain == "anthropic":
            # Anthropic is now reached via the Claude Code CLI subprocess
            # (OAuth creds at ~/.claude), not the HTTP API — no key needed.
            # The "anthropic" brain value is kept for profile back-compat.
            provider = ClaudeCodeProvider(
                model=model or config.claude_code_model,
                timeout=config.timeout,
            )
        elif brain == "ollama":
            provider = OllamaProvider(
                host=config.ollama_host,
                model=model or config.ollama_model,
                timeout=config.timeout,
            )
        else:
            raise RuntimeError(f"Unknown LLM brain: {brain}")

        if not getattr(provider, "is_available", False):
            raise RuntimeError(f"LLM provider '{brain}' not available (missing key or service down)")

        self._llm_providers_by_player[player_id] = provider
        return provider

    def _build_llm_action_prompt(
        self,
        player_id: str,
        state: GameState,
        legal_actions: list[LegalAction],
    ) -> str:
        """Build a compact, model-friendly prompt describing state + legal actions."""
        opponent_id = next((pid for pid in state.players if pid != player_id), None)
        player = state.players.get(player_id)
        opponent = state.players.get(opponent_id) if opponent_id else None

        turn = getattr(self.game.turn_manager, "turn_number", 0)
        phase = self.game.get_current_phase().name if hasattr(self.game, "get_current_phase") else ""
        step = self.game.get_current_step().name if hasattr(self.game, "get_current_step") else ""
        active_player = self.game.get_active_player() if hasattr(self.game, "get_active_player") else None

        hand_summary = self._summarize_zone_cards(state, f"hand_{player_id}", max_cards=14, include_cost=True)
        our_bf = self._summarize_battlefield(state, player_id, max_permanents=16)
        opp_bf = self._summarize_battlefield(state, opponent_id, max_permanents=16) if opponent_id else "Unknown"
        stack = self._summarize_zone_cards(state, "stack", max_cards=6, include_cost=False)

        untapped_lands = self._count_untapped_lands(state, player_id)

        # Legal action list.
        action_lines = []
        for i, la in enumerate(legal_actions):
            line = f"{i}. {la.type.name} - {la.description or la.type.name}"
            if la.card_id:
                obj = state.objects.get(la.card_id)
                if obj:
                    cost = (obj.characteristics.mana_cost or "").strip()
                    if cost:
                        line += f" | Cost: {cost}"
                    if obj.card_def and obj.card_def.text:
                        text = (obj.card_def.text or "").replace("\n", " ").strip()
                        if len(text) > 180:
                            text = text[:177] + "..."
                        line += f" | Text: {text}"
            action_lines.append(line)

        actions_block = "\n".join(action_lines) if action_lines else "0. PASS - Pass priority"

        return (
            "You have priority in a Magic: The Gathering game.\n"
            "Pick the best legal action index.\n\n"
            f"Turn: {turn}\n"
            f"Phase/Step: {phase}/{step}\n"
            f"Active player: {active_player}\n\n"
            f"Life: you={player.life if player else '??'} opp={opponent.life if opponent else '??'}\n"
            f"Untapped lands you control: {untapped_lands}\n\n"
            f"Your hand: {hand_summary}\n"
            f"Your battlefield: {our_bf}\n"
            f"Opponent battlefield: {opp_bf}\n"
            f"Stack: {stack}\n\n"
            "Legal actions:\n"
            f"{actions_block}\n\n"
            'Respond with ONLY JSON: {"action_index": int, "reasoning": str}\n'
        )

    def _summarize_zone_cards(
        self,
        state: GameState,
        zone_key: str,
        max_cards: int = 12,
        include_cost: bool = False,
    ) -> str:
        zone = state.zones.get(zone_key)
        if not zone or not zone.objects:
            return "Empty"

        parts = []
        for obj_id in zone.objects[:max_cards]:
            obj = state.objects.get(obj_id)
            if not obj:
                continue
            label = obj.name
            if include_cost and getattr(obj, "characteristics", None):
                cost = (obj.characteristics.mana_cost or "").strip()
                if cost:
                    label = f"{label} {cost}"
            parts.append(label)

        remaining = max(0, len(zone.objects) - max_cards)
        if remaining:
            parts.append(f"...(+{remaining} more)")

        return ", ".join(parts) if parts else "Empty"

    def _summarize_battlefield(
        self,
        state: GameState,
        player_id: Optional[str],
        max_permanents: int = 16,
    ) -> str:
        if not player_id:
            return "Unknown"

        battlefield = state.zones.get("battlefield")
        if not battlefield or not battlefield.objects:
            return "Empty"

        from src.engine import CardType

        parts = []
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller != player_id:
                continue

            tapped = " (tapped)" if getattr(obj, "state", None) and obj.state.tapped else ""
            chars = getattr(obj, "characteristics", None)
            if chars and CardType.CREATURE in chars.types:
                p = obj.characteristics.power or 0
                t = obj.characteristics.toughness or 0
                parts.append(f"{obj.name} {p}/{t}{tapped}")
            else:
                parts.append(f"{obj.name}{tapped}")

            if len(parts) >= max_permanents:
                break

        if not parts:
            return "Empty"

        if len(parts) >= max_permanents:
            parts.append("...(more)")

        return ", ".join(parts)

    def _count_untapped_lands(self, state: GameState, player_id: str) -> int:
        from src.engine import CardType

        battlefield = state.zones.get("battlefield")
        if not battlefield:
            return 0

        count = 0
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller != player_id:
                continue
            if CardType.LAND in obj.characteristics.types and not obj.state.tapped:
                count += 1
        return count

    def _jsonify_choice_selected(self, selected: list[Any]) -> list[Any]:
        """Best-effort conversion of choice selections into JSON-friendly primitives."""
        out: list[Any] = []
        for item in selected or []:
            if hasattr(item, "id"):
                out.append(getattr(item, "id"))
            else:
                out.append(item)
        return out

    def _serialize_processed_action(self, action: Optional[PlayerAction]) -> Optional[dict]:
        """Convert an engine PlayerAction into a replay-friendly dict."""
        if action is None:
            return None

        card_name = None
        if action.card_id:
            obj = self.game.state.objects.get(action.card_id)
            if obj:
                card_name = obj.name

        return {
            "kind": "action_processed",
            "player_id": action.player_id,
            "player_name": self.player_names.get(action.player_id, action.player_id),
            "action_type": action.type.name if hasattr(action.type, "name") else str(action.type),
            "card_id": action.card_id,
            "card_name": card_name,
            "ability_id": action.ability_id,
            "source_id": action.source_id,
            "targets": self._jsonify_action_targets(getattr(action, "targets", None)),
            "x_value": getattr(action, "x_value", 0),
            "modes": list(getattr(action, "modes", []) or []),
            "data": self._jsonify_action_data(getattr(action, "data", {}) or {}),
        }

    def _jsonify_action_targets(self, targets) -> list[list[str]]:
        """Convert engine Target objects to plain ids for JSON."""
        if not targets:
            return []

        out: list[list[str]] = []
        for group in targets:
            if not group:
                out.append([])
                continue
            grp: list[str] = []
            for t in group:
                if hasattr(t, "id"):
                    grp.append(str(getattr(t, "id")))
                else:
                    grp.append(str(t))
            out.append(grp)
        return out

    def _jsonify_action_data(self, data: dict) -> dict:
        """
        Best-effort conversion of PlayerAction.data into JSON.

        This is primarily used for bot metadata (LLM prompts/reasoning). If any
        value isn't JSON-serializable, we stringify it.
        """
        import json

        if not data:
            return {}

        def coerce(value):
            if value is None or isinstance(value, (bool, int, float, str)):
                return value
            if isinstance(value, list):
                return [coerce(v) for v in value]
            if isinstance(value, dict):
                return {str(k): coerce(v) for k, v in value.items()}
            try:
                json.dumps(value)
                return value
            except Exception:
                return str(value)

        return coerce(data)  # type: ignore[return-value]

    async def _declare_attackers(
        self,
        player_id: str,
        legal_attackers: list[str]
    ) -> list[AttackDeclaration]:
        """The attack handler. A person picks attackers through a
        ``declare_attackers`` pending choice; every other seat asks its bot."""
        state = self.game.state
        if player_id not in self.human_players:
            return self._get_or_create_ai_engine(player_id).get_attack_declarations(
                player_id, state, legal_attackers)

        from src.engine.planeswalker import is_planeswalker

        combat = self.game.combat_manager
        defenders = [pid for pid in self.player_ids if pid != player_id]
        battlefield = state.zones.get("battlefield")
        defenders += [
            oid for oid in (battlefield.objects if battlefield else [])
            if (obj := state.objects.get(oid)) is not None
            and obj.controller != player_id and is_planeswalker(obj)
        ]
        options = [
            {
                "id": f"{aid}>{did}",
                "attacker_id": aid,
                "defender_id": did,
                "label": f"{self._combat_name(aid)} → {self._combat_name(did)}",
            }
            for aid in legal_attackers for did in defenders
        ]

        def validator(choice, selected):
            seen: set[str] = set()
            for option in self._picked_options(choice, selected):
                aid = option["attacker_id"]
                if aid in seen:
                    return False, f"{self._combat_name(aid)} can attack only once"
                seen.add(aid)
                if not combat._can_attack(aid, player_id):
                    return False, f"{self._combat_name(aid)} can't attack now"
            return True, ""

        picked = await self._await_choice(
            player_id, "declare_attackers", "Choose your attackers", options,
            max_choices=len(legal_attackers), validator=validator,
        )
        return [
            AttackDeclaration(attacker_id=o["attacker_id"], defending_player_id=o["defender_id"])
            for o in picked
        ]

    async def _declare_blockers(
        self,
        player_id: str,
        attackers: list[AttackDeclaration],
        legal_blockers: list[str]
    ) -> list[BlockDeclaration]:
        """The block handler. A person picks blocks through a
        ``declare_blockers`` pending choice; every other seat asks its bot."""
        state = self.game.state
        if player_id not in self.human_players:
            return self._get_or_create_ai_engine(player_id).get_block_declarations(
                player_id, state, attackers, legal_blockers)

        combat = self.game.combat_manager
        # Only the blocks the engine would take one at a time; a block it
        # refuses (a ground creature on a flyer) is not offered. Menace is a
        # rule about the whole block, so the validator still checks the set.
        options = [
            {
                "id": f"{bid}>{decl.attacker_id}",
                "blocker_id": bid,
                "attacker_id": decl.attacker_id,
                "label": f"{self._combat_name(bid)} blocks {self._combat_name(decl.attacker_id)}",
            }
            for bid in legal_blockers for decl in attackers
            if combat._block_refusal(bid, decl.attacker_id, player_id) is None
        ]
        if not options:
            return []

        def validator(choice, selected):
            seen: set[str] = set()
            for option in self._picked_options(choice, selected):
                bid = option["blocker_id"]
                if bid in seen:
                    return False, f"{self._combat_name(bid)} can block only one attacker"
                seen.add(bid)
            _accepted, refused = combat.check_blocks(player_id, self._blocks_of(self._picked_options(choice, selected)))
            if refused:
                return False, refused[0][1]
            return True, ""

        picked = await self._await_choice(
            player_id, "declare_blockers", "Choose your blockers", options,
            max_choices=len({o["blocker_id"] for o in options}), validator=validator,
        )
        return self._blocks_of(picked)

    def _combat_name(self, object_or_player_id: str) -> str:
        obj = self.game.state.objects.get(object_or_player_id)
        if obj is not None:
            return obj.name
        return self.player_names.get(object_or_player_id, "a player")

    @staticmethod
    def _picked_options(choice, selected: list) -> list[dict]:
        """The option dicts a /choice selection names (by option id or as dicts)."""
        by_id = {o["id"]: o for o in choice.options}
        ids = [s.get("id") if isinstance(s, dict) else s for s in selected]
        return [by_id[i] for i in ids if i in by_id]

    @staticmethod
    def _blocks_of(options: list[dict]) -> list[BlockDeclaration]:
        return [
            BlockDeclaration(blocker_id=o["blocker_id"], blocking_attacker_id=o["attacker_id"])
            for o in options
        ]

    async def _await_choice(
        self,
        player_id: str,
        choice_type: str,
        prompt: str,
        options: list[dict],
        *,
        min_choices: int = 0,
        max_choices: int,
        validator: Optional[Callable] = None,
        timeout_answer: tuple = (),
    ) -> list[dict]:
        """Ask a person a choice the server opens (combat, the mulligan) and
        wait for /choice. The choice goes out in every client state; after
        300 s ``timeout_answer`` is submitted (nothing declared, a keep).
        Returns the option dicts picked."""
        picked: list[dict] = []

        def handler(choice, selected, _state):
            picked.extend(self._picked_options(choice, selected))
            return []

        callback_data = {"handler": handler}
        if validator is not None:
            callback_data["validator"] = validator
        choice = self.game.create_choice(
            choice_type=choice_type,
            player_id=player_id,
            prompt=prompt,
            options=options,
            source_id=player_id,
            min_choices=min_choices,
            max_choices=max_choices,
            callback_data=callback_data,
        )
        loop = asyncio.get_event_loop()
        answered = self._pending_choice_future = loop.create_future()
        self._pending_choice_player_id = player_id
        self._pending_choice_id = choice.id

        if self.on_state_change:
            client_state = self.get_client_state(player_id)
            await self.on_state_change(player_id, client_state.model_dump())
        self._mark_seat_asked()

        try:
            await asyncio.wait_for(answered, timeout=300.0)
        except asyncio.TimeoutError:
            self.game.submit_choice(choice.id, player_id, list(timeout_answer))
            self._pending_choice_future = None
            self._pending_choice_player_id = None
            self._pending_choice_id = None
        return picked

    # --- The opening hand ---------------------------------------------------
    # In a Magic game a person keeps or mulligans (a ``mulligan`` choice) and,
    # after N mulligans, picks the N cards that go to the bottom (a
    # ``mulligan_bottom`` choice). ``Game._resolve_mulligans`` awaits both.

    async def _ask_mulligan(self, player_id: str, mulligan_count: int) -> bool:
        """A person's keep or mulligan: True keeps."""
        keeps = self.game.state.opening_hand_size - mulligan_count
        if keeps <= 1:
            return True
        picked = await self._await_choice(
            player_id, "mulligan", "Keep this hand?",
            [{"id": "keep", "label": f"Keep {keeps}"}, {"id": "mulligan", "label": f"Mulligan to {keeps - 1}"}],
            min_choices=1, max_choices=1, timeout_answer=("keep",),
        )
        return not picked or picked[0]["id"] == "keep"

    def _get_mulligan_bottom(self, player_id: str, count: int):
        """The cards a seat puts on the bottom after ``count`` mulligans: a
        Magic person picks them (a coroutine the engine awaits), any other
        seat gets the default pick."""
        if self.game.state.game_mode == "mtg" and player_id in self.human_players:
            return self._ask_mulligan_bottom(player_id, count)
        return self.game._mulligan_default_bottom(player_id, count)

    async def _ask_mulligan_bottom(self, player_id: str, count: int) -> list[str]:
        hand = self.game.get_hand(player_id)
        cards_word = "a card" if count == 1 else f"{count} cards"

        def validator(choice, selected):
            if len({o["id"] for o in self._picked_options(choice, selected)}) != count:
                return False, f"Choose {cards_word}"
            return True, ""

        picked = await self._await_choice(
            player_id, "mulligan_bottom", f"Put {cards_word} on the bottom of your library",
            [{"id": card.id, "label": card.name} for card in hand],
            min_choices=count, max_choices=count, validator=validator,
            timeout_answer=tuple(self.game._mulligan_default_bottom(player_id, count)),
        )
        return [o["id"] for o in picked]

    def _get_mulligan_decision(
        self,
        player_id: str,
        hand: list,
        mulligan_count: int
    ):
        """
        Handler for mulligan decisions.

        Returns either a bool (sync auto-keep / MTG heuristic) or an awaitable
        coroutine (Minecraft human-driven flow that waits for a UI decision).

        - Minecraft + human → returns coroutine, waits for the client
        - Minecraft + any other seat → True (keeps at once)
        - Magic + human → returns coroutine: a ``mulligan`` choice
        - Any other seat → the land-count rule below
        """
        if self.game.state.game_mode == "mtg" and player_id in self.human_players:
            return self._ask_mulligan(player_id, mulligan_count)
        if self.game.state.game_mode == "minecraft":
            if player_id in self.human_players:
                # Coroutine: the engine awaits this and the UI resolves it.
                # The prompt is staged in _mulligan_state and goes out in every
                # client state, so a page that connects after /start (the
                # usual order) still shows it.
                return self._await_minecraft_mulligan_decision(player_id, mulligan_count)
            return True

        # Default: MTG-style land-count heuristic.
        # Always keep at 4+ mulligans (3 cards or fewer)
        if mulligan_count >= 4:
            return True

        # Count lands in hand
        land_count = sum(1 for card in hand if CardType.LAND in card.characteristics.types)

        # Count playable cards (CMC <= 3)
        playable_count = sum(
            1 for card in hand
            if CardType.LAND not in card.characteristics.types
            and card.characteristics.mana_cost.count('{') <= 3
        )

        # Ideal hand: 2-4 lands with at least 1 playable spell
        if 2 <= land_count <= 4 and playable_count >= 1:
            return True

        # At mulligan 3 (4 cards), be less picky
        if mulligan_count >= 3 and 1 <= land_count <= 5:
            return True

        # Mulligan hands with 0-1 or 6+ lands
        return False

    async def _await_minecraft_mulligan_decision(
        self,
        player_id: str,
        mulligan_count: int,
    ) -> bool:
        """Async waiter for a human Minecraft mulligan decision.

        Stages a mulligan-prompt entry on _mulligan_state, broadcasts the new
        client state so the frontend can render the keep/mulligan buttons,
        then awaits a future that handle_action resolves when the player picks.
        Falls back to keep on timeout.
        """
        loop = asyncio.get_event_loop()
        future: asyncio.Future = loop.create_future()
        self._pending_mulligan_futures[player_id] = future

        # Cost of the NEXT mulligan, if the player chooses to mull again.
        # Free mulligan #0 (count 0). Each mulligan after costs one card.
        cost_for_next = max(0, mulligan_count)
        # If the player keeps this hand right now, that's how many cards land
        # on the bottom of their library: max(0, mulligan_count - 1).
        cost_to_keep = max(0, mulligan_count - 1)
        hand_size_after_keep = 6 - cost_to_keep

        self._mulligan_state[player_id] = {
            "mulligan_count": mulligan_count,
            "hand_size_after_keep": hand_size_after_keep,
            "cost_for_next": cost_for_next,
        }

        # Push current state to the client. They'll see the mulligan prompt.
        if self.on_state_change:
            try:
                state = self.get_client_state(player_id)
                await self.on_state_change(player_id, state.model_dump())
            except Exception:
                # Don't let serialization errors stall game start.
                pass

        try:
            keep = await asyncio.wait_for(future, timeout=300.0)
        except asyncio.TimeoutError:
            keep = True  # Default: keep on timeout to avoid stalling

        # Clear UI state and the future regardless of outcome.
        self._pending_mulligan_futures.pop(player_id, None)
        self._mulligan_state.pop(player_id, None)
        return bool(keep)

    def resolve_mulligan_decision(self, player_id: str, keep: bool) -> bool:
        """Public hook used by mode adapters to resolve the pending future."""
        future = self._pending_mulligan_futures.get(player_id)
        if future is None or future.done():
            return False
        future.set_result(bool(keep))
        return True

    def _get_variant_resources(self, player) -> dict[str, int]:
        """
        Serialize variant resource counters exposed on Player objects.

        Variants can attach `player.variant_resources` as a dict[str, int] and optional
        attunement counters (`attunements_per_turn`, `attunements_this_turn`).
        """
        raw = getattr(player, "variant_resources", None)
        out: dict[str, int] = {}
        if isinstance(raw, dict):
            for key, value in raw.items():
                try:
                    out[str(key)] = int(value)
                except Exception:
                    continue

        try:
            per_turn = int(getattr(player, "attunements_per_turn", 0) or 0)
            used = int(getattr(player, "attunements_this_turn", 0) or 0)
        except Exception:
            per_turn = 0
            used = 0

        if per_turn > 0:
            out.setdefault("attunes_per_turn", per_turn)
            out.setdefault("attunes_left", max(0, per_turn - used))

        return out

    def _card_image_url(self, obj) -> Optional[str]:
        """The card's art URL: the one its definition carries (Depths,
        Minecraft), else for Finance the URL derived from its name."""
        image_url = getattr(obj.card_def, "image_url", None) if obj.card_def else None
        if image_url is None and self.game.state.game_mode == "finance" and obj.card_def:
            image_url = _finance_image_url(obj.card_def, obj.name)
        return image_url

    def _mc_keywords(self, obj) -> list[str]:
        """A Minecraft card's keywords: printed, and granted to this object."""
        if self.game.state.game_mode != "minecraft" or not obj.card_def:
            return []
        from src.engine import minecraft

        return sorted(minecraft.mc_keywords_of(obj))

    def _keywords(self, obj) -> list[str]:
        """The keywords sent with a card. In Magic, every keyword the engine
        applies to it (a keyword printed in its rules text too), lowercase,
        with spaces, sorted; elsewhere its keyword abilities as before."""
        state = self.game.state
        if state.game_mode != "mtg":
            return list(obj.characteristics.keywords)
        from src.engine.queries import PRINTED_KEYWORDS, has_ability

        found = {k.replace("_", " ") for k in obj.characteristics.keywords}
        found |= {k.replace("_", " ") for k in PRINTED_KEYWORDS if has_ability(obj, k, state)}
        return sorted(found)

    def _serialize_permanent(self, obj) -> CardData:
        """Serialize a permanent for the client."""
        from src.engine.queries import get_power, get_toughness, is_creature

        has_pt = (
            is_creature(obj, self.game.state)
            or CardType.MC_STRUCTURE in obj.characteristics.types
            or CardType.MC_BLOCK in obj.characteristics.types
            or CardType.FIN_TRADER in obj.characteristics.types
        )
        toughness = get_toughness(obj, self.game.state) if has_pt else obj.characteristics.toughness
        # The current power of anything that has one (a Depths Vessel too).
        has_power = has_pt or obj.characteristics.power is not None

        # Depths card fields
        _depth_band_raw = getattr(obj.state, "depth_band", None)
        _depth_band = None
        if _depth_band_raw is not None:
            _depth_band = getattr(_depth_band_raw, "name", str(_depth_band_raw))
        return CardData(
            id=obj.id,
            name=obj.name,
            domain=getattr(obj.card_def, "domain", None) if getattr(obj, "card_def", None) else "TOKEN",
            mana_cost=obj.characteristics.mana_cost,
            types=[t.name for t in obj.characteristics.types],
            subtypes=list(obj.characteristics.subtypes),
            power=get_power(obj, self.game.state) if has_power else None,
            toughness=toughness,
            text=obj.card_def.text if obj.card_def else "",
            tapped=obj.state.tapped,
            counters=dict(obj.state.counters),
            damage=obj.state.damage,
            controller=obj.controller,
            owner=obj.owner,
            keywords=self._keywords(obj),
            foil=obj.state.foil,
            divine_shield=obj.state.divine_shield,
            stealth=obj.state.stealth,
            windfury=obj.state.windfury,
            frozen=obj.state.frozen,
            summoning_sickness=obj.state.summoning_sickness,
            attacks_this_turn=obj.state.attacks_this_turn,
            mc_cost=dict(getattr(obj.card_def, "mc_cost", {}) or {}) if obj.card_def else {},
            mc_grid_x=obj.state.mc_grid_x,
            mc_grid_y=obj.state.mc_grid_y,
            mc_gear_slot=obj.state.mc_gear_slot,
            mc_exhausted=obj.state.mc_exhausted,
            mc_keywords=self._mc_keywords(obj),
            # Depths fields
            depth_band=_depth_band,
            detected=bool(getattr(obj.state, "detected", False)),
            is_flagship=bool(
                getattr(obj.state, "is_flagship", False)
                or "Flagship" in list(obj.characteristics.subtypes)
            ),
            image_url=self._card_image_url(obj),
        )

    def _serialize_card(self, obj) -> CardData:
        """Serialize a card for the client (hand/graveyard)."""
        return CardData(
            id=obj.id,
            name=obj.name,
            domain=getattr(obj.card_def, "domain", None) if getattr(obj, "card_def", None) else "TOKEN",
            mana_cost=obj.characteristics.mana_cost,
            types=[t.name for t in obj.characteristics.types],
            subtypes=list(obj.characteristics.subtypes),
            power=obj.characteristics.power,
            toughness=obj.characteristics.toughness,
            text=obj.card_def.text if obj.card_def else "",
            controller=obj.controller,
            owner=obj.owner,
            keywords=self._keywords(obj),
            foil=obj.state.foil,
            mc_cost=dict(getattr(obj.card_def, "mc_cost", {}) or {}) if obj.card_def else {},
            mc_grid_x=obj.state.mc_grid_x,
            mc_grid_y=obj.state.mc_grid_y,
            mc_gear_slot=obj.state.mc_gear_slot,
            mc_exhausted=obj.state.mc_exhausted,
            mc_keywords=self._mc_keywords(obj),
            image_url=self._card_image_url(obj),
        )

    def _serialize_stack_item(self, item) -> StackItemData:
        """Serialize a stack item for the client.

        Handles both ``StackItem`` (spells/activated abilities — has
        ``controller_id``) and ``TriggeredStackItem`` (CR 603.2 triggered
        abilities — has ``controller`` and ``description``).
        """
        source = self.game.state.objects.get(item.source_id)

        # Triggered abilities prefer ``source_card_name`` for display
        # because the source object may have been moved zones since the
        # trigger fired (e.g. a death trigger whose source is now in the
        # graveyard).
        if hasattr(item, 'source_card_name'):
            source_name = item.source_card_name or (source.name if source else "Unknown")
        else:
            source_name = source.name if source else "Unknown"

        controller = getattr(item, 'controller_id', None) or getattr(item, 'controller', '')
        description = getattr(item, 'description', '') or ''

        return StackItemData(
            id=item.id,
            type=item.type.name,
            source_id=item.source_id,
            source_name=source_name,
            controller=controller,
            description=description,
        )

    def _serialize_pending_trigger(self, trig) -> PendingTriggerData:
        """Serialize a pending (queued) triggered ability for the client.

        ``trig`` is a ``TriggeredStackItem`` from ``state.pending_triggers``;
        these are queued but not yet on the stack. The client uses this
        list to render the trigger queue panel before the next priority
        pass.
        """
        source = self.game.state.objects.get(trig.source_id)
        source_name = trig.source_card_name or (source.name if source else "Unknown")
        return PendingTriggerData(
            id=trig.id or '',
            controller=trig.controller,
            source_id=trig.source_id,
            source_name=source_name,
            description=trig.description or '',
        )

    def _labelled_options(self, game_state: GameState, choice: Any) -> list[Any]:
        """A choice's options as its chooser is sent them.

        In a Magic game every option gets a ``label`` the board can print: a
        card id gets the card's name (the chooser may see it: it is offered to
        them; a face-down card of another seat stays "a face-down card"), a
        player id the seat's name, a dict with ``text`` and no ``label`` that
        text, and a dict with neither the name of the object its ``id`` names.
        A True/False option is "Yes"/"No". A dict with an ``index`` and no
        ``id`` gets the index as its ``id``, the value the choice's handler
        reads. Only this copy changes: ``/choice`` sends back the same ids, and
        every handler reads them as before. Other games' options go as they are.
        """
        if game_state.game_mode != "mtg":
            return choice.options
        return [self._labelled_option(game_state, choice.player, option) for option in choice.options]

    def _labelled_option(self, game_state: GameState, chooser: str, option: Any) -> Any:
        if isinstance(option, bool):
            return {"id": option, "label": "Yes" if option else "No"}
        if isinstance(option, str):
            label = self._label_of(game_state, chooser, option)
            return {"id": option, "label": label} if label else option
        if not isinstance(option, dict):
            return option
        labelled = dict(option)
        if "id" not in labelled and "index" in labelled:
            labelled["id"] = labelled["index"]
        if not labelled.get("label"):
            label = labelled.get("text") or self._label_of(game_state, chooser, labelled.get("id"))
            if label:
                labelled["label"] = label
        return labelled

    def _label_of(self, game_state: GameState, chooser: str, some_id: Any) -> Optional[str]:
        """The name a chooser sees for an object or player id, or None."""
        from src.engine.face_down import is_face_down

        if not isinstance(some_id, str):
            return None
        if some_id in game_state.players:
            return self.player_names.get(some_id)
        obj = game_state.objects.get(some_id)
        if obj is None:
            return None
        if is_face_down(obj) and obj.controller != chooser:
            return "a face-down card"
        return obj.name

    def _auto_paid_mana_action(self, game_state: GameState, action: LegalAction) -> bool:
        """A Magic mana ability whose source auto-pay can tap for a cost.

        The client's list leaves it out: auto-pay taps the source when a cost
        needs it, so a land is not a button and "pass when I have no actions"
        works. The engine's list keeps it, and ``/action`` still takes it. A
        mana ability auto-pay never uses (one that sacrifices its source, such
        as a Treasure's) stays on the list."""
        if game_state.game_mode != "mtg" or not (action.ability_id or "").startswith("mana:"):
            return False
        source = game_state.objects.get(action.source_id or action.card_id or "")
        return source is not None and self.game.mana_system.taps_when_paying(source)

    def _serialize_legal_action(self, action: LegalAction) -> LegalActionData:
        """Serialize a legal action for the client."""
        return LegalActionData(
            type=action.type.name,
            card_id=action.card_id,
            ability_id=action.ability_id,
            source_id=action.source_id,
            description=action.description,
            requires_targets=action.requires_targets,
            requires_mana=action.requires_mana
        )

    def _record_frame(self, action: Optional[dict]) -> None:
        """Record a replay frame."""
        if self.max_replay_frames and len(self.replay_frames) >= self.max_replay_frames:
            if not self._replay_truncated:
                self._replay_truncated = True
                print(f"Replay frame cap reached for session {self.id} ({self.max_replay_frames}); truncating replay.")
            return

        state = self.get_client_state()
        frame = ReplayFrame(
            turn=state.turn_number,
            phase=state.phase,
            step=state.step,
            action=action,
            state=state.model_dump(),
            timestamp=time.time()
        )
        self.replay_frames.append(frame)


SESSIONS_MOST = 100  # old matches in memory, half a megabyte each before the first card is played


class SessionManager:
    """
    Manages all active game sessions.
    """

    def __init__(self):
        self.sessions: dict[str, GameSession] = {}
        self._lock = asyncio.Lock()

    async def create_session(
        self,
        mode: str = "human_vs_bot",
        player_name: str = "Player",
        ai_difficulty: str = "medium",
        game_mode: str = "mtg"
    ) -> GameSession:
        """Create a new game session."""
        async with self._lock:
            session_id = generate_id()
            game = Game(mode=game_mode)

            session = GameSession(
                id=session_id,
                game=game,
                mode=mode,
                ai_difficulty=ai_difficulty
            )

            self._make_room()
            self.sessions[session_id] = session
            return session

    def _make_room(self) -> None:
        """Keep fewer than ``SESSIONS_MOST``: the oldest that nobody is playing goes first, then the oldest of all.
        Games in the bot room are the room's to count and to forget."""
        ours = [s for s in self.sessions.values() if s.home is None]
        ours.sort(key=lambda s: s.is_started and not s.is_finished)
        for session in ours[:max(0, len(ours) - SESSIONS_MOST + 1)]:
            del self.sessions[session.id]
            if session.is_started and not session.is_finished:
                session.finish_match()  # its game loop ends, and lets go of it

    def get_session(self, session_id: str) -> Optional[GameSession]:
        """Get a session by ID."""
        return self.sessions.get(session_id)

    async def remove_session(self, session_id: str) -> None:
        """Remove a session."""
        async with self._lock:
            if session_id in self.sessions:
                del self.sessions[session_id]

    def get_session_by_socket(self, socket_id: str) -> Optional[tuple[GameSession, str]]:
        """Find a session by socket ID, returning (session, player_id)."""
        for session in self.sessions.values():
            for pid, sid in session.player_sockets.items():
                if sid == socket_id:
                    return session, pid
        return None


# Global session manager instance
session_manager = SessionManager()
