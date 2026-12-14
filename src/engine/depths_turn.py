"""
Depths Turn Manager
====================

Submarine-fleet card game turn structure. The five phases per turn are, in
order:

    DIVE        — Untap exhausted Vessels, Resupply (gain charges, capped),
                  Recon (draw 1)
    MANEUVER    — Player-action loop (deploy Vessels, attach Crew/Weapons,
                  change depth band, lay Mines, play Doctrine cards,
                  activate abilities). No Resupply.
    ENGAGEMENT  — Combat sub-phases:
                    1. Declare Attackers
                    2. Detection Resolution (defender spends Sonar)
                    3. Declare Interceptors (only on detected attackers)
                    4. Damage (simultaneous, depth-modifier reduction)
    REGROUP     — Same action loop as Maneuver (post-engagement main).
    SURFACE     — Cleanup: discard down to the hand limit (8),
                  Sonar Decay (``DEPTHS_PING_DECAY``),
                  end-of-turn effects expire.

Every phase emits ``PHASE_START`` / ``PHASE_END`` events with payload
``{"phase": "<name>", "player": <id>}`` so card triggers can hook them.

This file lives behind the same TurnManager protocol as
``minecraft_turn.py`` and ``hearthstone_turn.py``. Player setup, the action
handlers, the charge cap and the loss check come from ``src/engine/depths.py``;
combat from ``src/engine/depths_combat.py``.

AI handler contract (``src/ai/depths_adapter.py`` implements every method
but ``choose_discards``; a handler without a method is skipped):

    async choose_maneuver_action(state, player_id)
        Returns ``None`` (or ``{"action_type": "DEPTHS_END_MANEUVER"}``)
        to end the maneuver phase, otherwise a dict describing one
        action. See ``execute_action`` for the action-type dispatch table.

    async choose_regroup_action(state, player_id)
        Same shape as ``choose_maneuver_action`` but for the post-combat
        regroup loop.

    choose_attackers(state, player_id)
        Returns the list passed to ``DepthsCombatManager.declare_attackers``.

    choose_detections(state, defender_id, attackers)
        Returns the ``{attacker_id: sonar}`` dict passed to
        ``DepthsCombatManager.resolve_detection``.

    choose_interceptors(state, defender_id, attackers)
        Returns the list passed to ``DepthsCombatManager.declare_interceptors``.

    choose_discards(state, player_id, count)
        Returns ``count`` card ids to discard during the SURFACE cleanup
        step. May return fewer if the hand is below the limit; the newest
        cards make up the rest.

A seat that is not a bot (a person, or an Ultra agent through the server) is
asked through ``human_action_handler(player_id, state)``, which returns one
action dict per call; the engine's ``(ok, reason)`` for it goes in
``human_action_result`` before the next call. It is asked:

    in MANEUVER and REGROUP, for one move at a time, as above;
        ``DEPTHS_DECLARE_ATTACKERS`` in Maneuver is the turn's attack and
        ends Maneuver (``_volley``); End ends the turn's main phases.
    when the other seat attacks, if its id is in ``defence_prompt_seats``:
        which attackers to detect (``DEPTHS_DETECT``), only when one it could
        then intercept is affordable; then which Vessel intercepts which
        (``DEPTHS_DECLARE_INTERCEPTORS``), only when a detected attacker has
        a legal interceptor. End passes either. ``state.depths_combat_context``
        describes the open prompt.
    at SURFACE over the hand limit, through ``human_choice_handler``, which
        the server wires: one ``discard`` PendingChoice of exactly the excess.
"""

from __future__ import annotations

import inspect
import random
from typing import Any, Optional

from . import depths
from .depths_combat import (
    NO_SUCH_VESSEL,
    AttackerSpec,
    BlockerSpec,
    DepthsCombatManager,
    can_intercept,
    detection_cost,
    detection_refusal,
    intercept_refusal,
    is_detected,
)
from .mode_adapter import get_mode_adapter
from .queries import get_power
from .turn import TurnManager, Phase, Step
from .types import (
    Event,
    EventType,
    GameState,
    PendingChoice,
    ZoneType,
)


# Maneuver/Regroup action loops are bounded so a misbehaving AI handler
# can never spin the turn forever.
_ACTION_LOOP_CAP = 200


# =============================================================================
# Action-type sentinels
# =============================================================================
#
# These mirror the convention used in ``minecraft_turn.py`` (``MC_*``) and
# ``hearthstone_turn.py`` (``HS_*``). Action dicts returned by the AI handler
# (or by a future human-action callback) carry one of these in
# ``action["action_type"]``. The set is intentionally open: unknown action
# types fall through to ``(False, "Unknown Depths action", [])``.
#
ACTION_END_MANEUVER       = "DEPTHS_END_MANEUVER"
ACTION_END_REGROUP        = "DEPTHS_END_REGROUP"
ACTION_END_TURN           = "DEPTHS_END_TURN"          # ends Maneuver and Regroup
ACTION_CAST_SPELL         = "DEPTHS_CAST_SPELL"        # Action / Doctrine card
ACTION_DEPLOY_VESSEL      = "DEPTHS_DEPLOY_VESSEL"
ACTION_ATTACH             = "DEPTHS_ATTACH"            # Crew/Weapon -> Vessel
ACTION_DIVE               = "DEPTHS_DIVE"              # depth band -1
ACTION_SURFACE_VESSEL     = "DEPTHS_SURFACE_VESSEL"    # depth band +1
ACTION_LAY_MINE           = "DEPTHS_LAY_MINE"
ACTION_ACTIVATE_ABILITY   = "DEPTHS_ACTIVATE_ABILITY"
# A person's attack, sent from Maneuver: ``attackers`` holds
# ``{attacker_id, target_id, firing_band}`` entries (see ``_volley``).
ACTION_DECLARE_ATTACKERS  = "DEPTHS_DECLARE_ATTACKERS"
# A person's defence answers, sent while the other seat attacks (see
# ``_ask_defender``): ``detect_targets`` holds attacker ids; ``interceptors``
# holds ``{attacker_id, interceptor_id}`` pairs.
ACTION_DETECT             = "DEPTHS_DETECT"
ACTION_DECLARE_INTERCEPTORS = "DEPTHS_DECLARE_INTERCEPTORS"

# The two defence prompts: the context phase the board reads, the answer
# each takes, the reason any other move is refused, and the answer to a pass.
_DETECTION = "detection_resolution"
_INTERCEPTION = "declare_interceptors"
_DEFENCE_PROMPTS = {
    _DETECTION: (ACTION_DETECT, "Choose which attackers to detect first", "No detection"),
    _INTERCEPTION: (ACTION_DECLARE_INTERCEPTORS, "Choose your interceptors first", "No interception"),
}


# =============================================================================
# DepthsTurnManager
# =============================================================================

class DepthsTurnManager(TurnManager):
    """Drives the five-phase Depths turn loop.

    Mirrors the public surface of ``MinecraftTurnManager`` /
    ``HearthstoneTurnManager``: ``setup_game`` initialises both players and
    decides the starting player, then ``run_turn`` advances one full turn
    for ``player_id`` (defaulting to the player whose ``current_player_index``
    slot is up).
    """

    # ---------------------------------------------------------------------
    # Construction & accessors
    # ---------------------------------------------------------------------
    def __init__(self, state: GameState):
        super().__init__(state)
        self.ai_players: set[str] = set()
        self.depths_ai_handler = None
        # Per-player AI handler overrides — keyed by player_id. When a key
        # is present we dispatch decision calls for that player to the
        # mapped handler instead of ``self.depths_ai_handler``. This lets
        # AI-vs-AI tests give each player its own decision-tracking shim
        # while keeping single-handler usage backwards compatible.
        self.depths_ai_handlers: dict[str, Any] = {}
        self.human_action_handler = None  # async fn(player_id, state) -> action_dict
        # Seats asked to detect and intercept when attacked (the server puts
        # its people here). Any other seat defends through its AI handler,
        # if it has one, else not at all.
        self.defence_prompt_seats: set[str] = set()
        # async fn(player_id, state) -> None: waits until the seat answers
        # ``state.pending_choice`` (the server wires it). Without it a person
        # over the hand limit loses their newest cards.
        self.human_choice_handler = None
        # ``(ok, message)`` of the last move taken from ``human_action_handler``,
        # stored before the next prompt; the server mode returns it.
        self.human_action_result: tuple[bool, str] | None = None
        # Set by an End in a main phase; the rest of this turn's main phases
        # then end without asking anyone. ``run_turn`` clears it.
        self._turn_end_requested = False
        # A person's attack declared in Maneuver, for this turn's ENGAGEMENT.
        # ``run_turn`` clears it.
        self._declared_attack: list[AttackerSpec] = []

    @property
    def _combat(self) -> DepthsCombatManager:
        """The game's combat manager, ``game.combat_manager``: one per game.

        ``Game._connect_subsystems`` sets it as ``self.combat_manager``; a turn
        manager set on a game after the game is built reads the game's.
        """
        return self.combat_manager or self.state._game.combat_manager

    @property
    def _emit_pipeline(self):
        """Return ``self.pipeline`` or fall back to the state-attached one.

        Tests that construct the turn manager after the Game (e.g. swap
        ``game.turn_manager`` post-init) won't have ``self.pipeline``
        wired by ``Game._connect_subsystems``. The Game still publishes
        its pipeline on ``state._pipeline`` so we can recover it lazily —
        otherwise system interceptors never fire and DEPTHS_RESUPPLY +
        SBA loss checks silently no-op.
        """
        if self.pipeline is not None:
            return self.pipeline
        return getattr(self.state, "_pipeline", None)

    def set_ai_handler(self, handler, player_id: Optional[str] = None) -> None:
        """Install an AI handler.

        With ``player_id=None`` (default) the handler becomes the shared
        fallback used for any AI player without a per-player override
        — the original single-handler shape. With ``player_id`` the
        handler is installed for that player only and overrides the
        fallback for that player's turns.
        """
        if player_id is None:
            self.depths_ai_handler = handler
            game = getattr(self.state, "_game", None)
            if game is not None:
                try:
                    game.depths_ai_handler = handler
                except Exception:
                    pass
        else:
            if handler is None:
                self.depths_ai_handlers.pop(player_id, None)
            else:
                self.depths_ai_handlers[player_id] = handler

    def set_ai_player(self, player_id: str) -> None:
        self.ai_players.add(player_id)

    def _is_ai_player(self, player_id: Optional[str]) -> bool:
        return bool(player_id and player_id in self.ai_players)

    def _is_bot(self, game, player_id: Optional[str]) -> bool:
        """A bot seat: marked as an AI player and holding a handler. Every
        other seat is asked through ``human_action_handler``."""
        return self._is_ai_player(player_id) and self._ai_handler(game, player_id) is not None

    def _ai_handler(self, game, player_id: Optional[str] = None) -> Any:
        """Resolve the AI handler for ``player_id`` (or the shared fallback).

        Preference order:
          1. Per-player override registered via ``set_ai_handler(h, pid)``.
          2. Per-player override stored on the ``Game`` instance under
             ``depths_ai_handlers``.
          3. Shared handler on ``self.depths_ai_handler``.
          4. Shared handler on ``game.depths_ai_handler``.
        """
        if player_id is not None:
            handler = self.depths_ai_handlers.get(player_id)
            if handler is not None:
                return handler
            if game is not None:
                game_map = getattr(game, "depths_ai_handlers", None)
                if isinstance(game_map, dict):
                    handler = game_map.get(player_id)
                    if handler is not None:
                        return handler
        if self.depths_ai_handler is not None:
            return self.depths_ai_handler
        if game is not None:
            return getattr(game, "depths_ai_handler", None)
        return None

    # ---------------------------------------------------------------------
    # Setup
    # ---------------------------------------------------------------------
    async def setup_game(
        self,
        game,
        p1_deck: list,
        p2_deck: list,
        p1_flagship,
        p2_flagship,
    ) -> list[Event]:
        """Initialise both players and prepare turn 1.

        ``p*_deck`` is a list of ``CardDefinition`` (the pattern used by
        every other engine in this repo). ``p*_flagship`` is the Flagship
        Vessel ``CardDefinition``. The actual Flagship object construction,
        library zone setup, and charge-pool initialisation live in
        ``depths.setup_depths_player``.

        Returns the list of bookkeeping events emitted during setup
        (``GAME_START``, opening-hand ``DRAW`` events, etc.).
        """
        events: list[Event] = []
        player_ids = list(self.state.players.keys())
        if len(player_ids) < 2:
            raise RuntimeError(
                f"DepthsTurnManager.setup_game requires 2 players, got {len(player_ids)}."
            )
        p1_id, p2_id = player_ids[0], player_ids[1]
        p1 = self.state.players[p1_id]
        p2 = self.state.players[p2_id]

        depths.setup_depths_player(game, p1, p1_deck, p1_flagship)
        depths.setup_depths_player(game, p2, p2_deck, p2_flagship)

        # Shuffle libraries again (setup_depths_player has shuffled once).
        for pid in player_ids:
            lib = self.state.zones.get(f"library_{pid}")
            if lib is not None:
                random.shuffle(lib.objects)

        # Decide starting player. Coin flip; tests can pre-seed
        # ``state.rng_seed`` for determinism.
        rng = getattr(self.state, "_rng", None) or random.Random(
            getattr(self.state, "rng_seed", None)
        )
        first_idx = rng.randint(0, 1)
        first_id = player_ids[first_idx]
        second_id = player_ids[1 - first_idx]
        self.set_turn_order([first_id, second_id])

        # Reset turn counter — turn 1 will be incremented at the top of
        # ``run_turn`` to land at 1.
        self.turn_state.turn_number = 0
        self.state.turn_number = 0

        # ``setup_depths_player`` has already dealt each player their
        # opening hand of OPENING_HAND_SIZE cards.

        # Game start event (parity with Pokemon / HS).
        game_start = Event(
            type=EventType.GAME_START,
            payload={
                "players": list(self.turn_order),
                "first_player": first_id,
            },
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(game_start)
        events.append(game_start)

        return events

    # ---------------------------------------------------------------------
    # Turn driver
    # ---------------------------------------------------------------------
    async def run_turn(self, player_id: Optional[str] = None) -> list[Event]:
        """Run one full Depths turn for ``player_id`` (or the next in order)."""
        events: list[Event] = []

        # Determine active player.
        if player_id:
            self.turn_state.active_player_id = player_id
            if player_id in self.turn_order:
                self.current_player_index = self.turn_order.index(player_id)
        else:
            self.turn_state.active_player_id = self.turn_order[self.current_player_index]

        active = self.turn_state.active_player_id
        self.state.active_player = active
        self.state.priority_player = active
        self._turn_end_requested = False
        self._declared_attack = []
        self.turn_state.turn_number += 1
        self.state.turn_number = self.turn_state.turn_number
        self.turn_state.phase = Phase.BEGINNING
        self.turn_state.step = Step.UNTAP

        game = getattr(self.state, "_game", None)

        turn_start = Event(
            type=EventType.TURN_START,
            payload={"player": active, "turn_number": self.turn_state.turn_number},
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(turn_start)
        events.append(turn_start)

        # 1. DIVE
        events.extend(await self.phase_dive(game, active))
        if self._game_over(game):
            return events

        # 2. MANEUVER
        self.turn_state.phase = Phase.PRECOMBAT_MAIN
        self.turn_state.step = Step.MAIN
        events.extend(await self.phase_maneuver(game, active))
        if self._game_over(game):
            return events

        # 3. ENGAGEMENT
        self.turn_state.phase = Phase.COMBAT
        self.turn_state.step = Step.BEGINNING_OF_COMBAT
        events.extend(await self.phase_engagement(game, active))
        if self._game_over(game):
            return events

        # 4. REGROUP
        self.turn_state.phase = Phase.POSTCOMBAT_MAIN
        self.turn_state.step = Step.MAIN
        events.extend(await self.phase_regroup(game, active))
        if self._game_over(game):
            return events

        # 5. SURFACE (end)
        self.turn_state.phase = Phase.ENDING
        self.turn_state.step = Step.END_STEP
        events.extend(await self.phase_surface(game, active))

        turn_end = Event(
            type=EventType.TURN_END,
            payload={"player": active, "turn_number": self.turn_state.turn_number},
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(turn_end)
        events.append(turn_end)

        # Bump turn pointer + pass priority. ``state.turn_number`` already
        # reflects the turn we just finished; the *next* player's TURN_START
        # will increment it again.
        self.state.priority_player = None
        self.current_player_index = (self.current_player_index + 1) % len(self.turn_order)

        return events

    # ---------------------------------------------------------------------
    # Phase 1: DIVE
    # ---------------------------------------------------------------------
    async def phase_dive(self, game, player_id: str) -> list[Event]:
        """Untap → Resupply → Recon (draw 1)."""
        events: list[Event] = []
        events.extend(self._emit_phase("dive", "start", player_id))

        # --- Untap step: untap each tapped Vessel of the active player.
        battlefield = self.state.zones.get("battlefield")
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if not obj or obj.controller != player_id:
                    continue
                if not depths.is_vessel(obj):
                    continue
                if not getattr(obj.state, "tapped", False):
                    continue
                untap = Event(type=EventType.UNTAP, payload={"object_id": obj_id})
                if (pipeline := self._emit_pipeline):
                    pipeline.emit(untap)
                events.append(untap)

        # Clear "summoning sickness" so Vessels deployed last turn can act.
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj and obj.controller == player_id and depths.is_vessel(obj):
                    if hasattr(obj.state, "summoning_sickness"):
                        obj.state.summoning_sickness = False
                # Reset per-turn attack count if the engine tracks one.
                if obj and hasattr(obj.state, "attacks_this_turn"):
                    if obj.controller == player_id:
                        obj.state.attacks_this_turn = 0

        # --- Resupply step: emit DEPTHS_RESUPPLY.
        cap = depths.DepthsChargeSystem.cap_for_turn(self.turn_state.turn_number)
        resupply = Event(
            type=EventType.DEPTHS_RESUPPLY,
            payload={
                "player": player_id,
                "tc_gain": 1,
                "sc_gain": 1,
                "cap": cap,
            },
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(resupply)
        events.append(resupply)

        # --- Recon step: draw 1.
        # Skip the very first draw if the GameState says so (parity with
        # MTG ``first_player_draws``); Depths' default in the design doc
        # is "draw every turn including the first", but we honour the
        # GameState toggle for symmetry with other engines.
        skip_first_draw = (
            self.turn_state.turn_number == 1
            and player_id == self.turn_order[0]
            and not getattr(self.state, "first_player_draws", True)
        )
        if not skip_first_draw:
            draw = Event(
                type=EventType.DRAW,
                payload={"player": player_id, "count": 1},
            )
            if (pipeline := self._emit_pipeline):
                pipeline.emit(draw)
            events.append(draw)

        self._check_sba(game)
        events.extend(self._emit_phase("dive", "end", player_id))
        return events

    # ---------------------------------------------------------------------
    # Phase 2: MANEUVER
    # ---------------------------------------------------------------------
    async def phase_maneuver(self, game, player_id: str) -> list[Event]:
        """Pre-combat main: AI/human action loop until 'done with maneuver'."""
        events: list[Event] = []
        events.extend(self._emit_phase("maneuver", "start", player_id))
        events.extend(await self._run_action_loop(
            game, player_id, end_action=ACTION_END_MANEUVER, phase_label="maneuver"
        ))
        events.extend(self._emit_phase("maneuver", "end", player_id))
        return events

    # ---------------------------------------------------------------------
    # Phase 3: ENGAGEMENT
    # ---------------------------------------------------------------------
    async def phase_engagement(self, game, player_id: str) -> list[Event]:
        """Combat: Declare → Detect → Intercept → Damage."""
        events: list[Event] = []
        events.extend(self._emit_phase("engagement", "start", player_id))
        try:
            events.extend(await self._engage(game, player_id))
        finally:
            # The defence prompts' context lives only while they can open.
            self.state.depths_combat_context = {}
        events.extend(self._emit_phase("engagement", "end", player_id))
        return events

    async def _engage(self, game, player_id: str) -> list[Event]:
        events: list[Event] = []
        defender_id = self._other_player(player_id)
        if defender_id is None:
            return events

        combat_mgr = self._combat
        attacker_ai = self._ai_handler(game, player_id)
        defender_ai = self._ai_handler(game, defender_id)
        asks_defender = self._asks_defence(game, defender_id)

        # Mirror the active player onto state so the combat manager can
        # derive defender / attacker correctly via state.active_player.
        self.state.active_player = player_id

        # 1. Declare attackers (active player). A person declared theirs in
        # Maneuver; an End there means no attack.
        if self._is_bot(game, player_id):
            attackers = await self._maybe_await(
                self._call_ai(attacker_ai, "choose_attackers", self.state, player_id)
            ) or []
        else:
            attackers = list(self._declared_attack)
        combat_mgr.declare_attackers(self.state, attackers)
        self._check_sba(game)
        if self._game_over(game):
            return events

        # 2. Detection resolution (defender).
        if asks_defender:
            detect_choices = await self._ask_detection(player_id, defender_id)
        else:
            detect_choices = await self._maybe_await(
                self._call_ai(defender_ai, "choose_detections", self.state, defender_id, attackers)
            )
        if detect_choices is None:
            detect_choices = {}
        combat_mgr.resolve_detection(self.state, defender_id, detect_choices)
        self._check_sba(game)
        if self._game_over(game):
            return events

        # 3. Declare interceptors (defender).
        if asks_defender:
            interceptors = await self._ask_interception(player_id, defender_id)
        else:
            interceptors = await self._maybe_await(
                self._call_ai(defender_ai, "choose_interceptors", self.state, defender_id, attackers)
            ) or []
        combat_mgr.declare_interceptors(self.state, interceptors)
        self._check_sba(game)
        if self._game_over(game):
            return events

        # 4. Damage.
        events.extend(combat_mgr.assign_damage(self.state))
        combat_mgr.reset()

        self._check_sba(game)
        return events

    # ---------------------------------------------------------------------
    # A person's defence
    # ---------------------------------------------------------------------
    def _asks_defence(self, game, defender_id: str) -> bool:
        return (
            defender_id in self.defence_prompt_seats
            and not self._is_bot(game, defender_id)
            and self.human_action_handler is not None
        )

    async def _ask_detection(self, attacker_id: str, defender_id: str) -> dict[str, int]:
        """The ``{attacker_id: sonar}`` a person spends on detection.

        Asked only when some undetected attacker can be detected, could then
        be intercepted by one of their Vessels and they have the Sonar to
        detect it: Sonar spent on an attacker they cannot block is wasted.
        """
        sonar = self.state.players[defender_id].sc
        worth_asking = any(
            not is_detected(attacker)
            and detection_refusal(attacker, self.state) is None
            and detection_cost(attacker, self.state) <= sonar
            and self._interceptors_for(spec, defender_id, as_detected=True)
            for spec, attacker in self._attacking()
        )
        if not worth_asking:
            return {}
        return await self._ask_defender(_DETECTION, attacker_id, defender_id) or {}

    async def _ask_interception(self, attacker_id: str, defender_id: str) -> list[BlockerSpec]:
        """The blocks a person declares; asked only when some detected
        attacker has a legal interceptor."""
        if not any(self._interceptors_for(spec, defender_id) for spec, _ in self._attacking()):
            return []
        return await self._ask_defender(_INTERCEPTION, attacker_id, defender_id) or []

    async def _ask_defender(self, phase: str, attacker_id: str, defender_id: str) -> Any:
        """Ask the defender until they answer this prompt or pass it.

        The answer's ``(ok, reason)`` goes in ``human_action_result``, as for
        a main-phase move. End (the server prompt's timeout answer) passes.
        """
        expected, wrong_prompt, passed = _DEFENCE_PROMPTS[phase]
        read = self._read_detection if phase == _DETECTION else self._read_interception
        for _ in range(_ACTION_LOOP_CAP):
            self.state.depths_combat_context = self._combat_context(phase, attacker_id, defender_id)
            action = self._normalise_action(await self.human_action_handler(defender_id, self.state))
            action_type = action.get("action_type") if action else None
            if action_type in (None, ACTION_END_TURN):
                self.human_action_result = (True, passed)
                return None
            if action_type != expected:
                self.human_action_result = (False, wrong_prompt)
                continue
            ok, message, answer = read(defender_id, action)
            self.human_action_result = (ok, message)
            if ok:
                return answer
        return None

    def _read_detection(self, defender_id: str, action: dict) -> tuple[bool, str, Optional[dict[str, int]]]:
        """``detect_targets`` priced at ``detection_cost``, or why it is refused
        (an attacker that cannot be detected, ``detection_refusal``, among them)."""
        attacking = {spec.vessel_id: attacker for spec, attacker in self._attacking()}
        spends: dict[str, int] = {}
        for attacker_id in action.get("detect_targets") or []:
            attacker = attacking.get(attacker_id)
            if attacker is None:
                return False, f"{self._name(attacker_id)}: not attacking", None
            if detection_refusal(attacker, self.state):
                return False, f"{attacker.name} can't be detected", None
            spends[attacker_id] = detection_cost(attacker, self.state)
        needed, sonar = sum(spends.values()), self.state.players[defender_id].sc
        if needed > sonar:
            return False, f"Needs {needed}S, you have {sonar}S", None
        return True, (f"{len(spends)} detected" if spends else "No detection"), spends

    def _read_interception(self, defender_id: str, action: dict) -> tuple[bool, str, Optional[list[BlockerSpec]]]:
        """``interceptors`` as blocks, or why they are refused."""
        attacking = {spec.vessel_id: spec for spec, _ in self._attacking()}
        blocks: list[BlockerSpec] = []
        for pair in action.get("interceptors") or []:
            pair = pair if isinstance(pair, dict) else {}
            attacker_id, interceptor_id = pair.get("attacker_id"), pair.get("interceptor_id")
            interceptor = self.state.objects.get(interceptor_id) if interceptor_id else None
            spec = attacking.get(attacker_id)
            if spec is None:
                return False, f"{self._name(attacker_id)}: not attacking", None
            if interceptor is None:
                return False, f"{self._name(interceptor_id)}: {NO_SUCH_VESSEL}", None
            if any(block.interceptor_id == interceptor_id for block in blocks):
                return False, f"{interceptor.name}: named twice", None
            if any(block.attacker_id == attacker_id for block in blocks):
                return False, f"{self._name(attacker_id)}: intercepted twice", None
            if not is_detected(self.state.objects.get(attacker_id)):
                return False, f"{self._name(attacker_id)}: not detected", None
            refusal = intercept_refusal(interceptor, spec, self.state)
            if refusal:
                return False, f"{interceptor.name}: {refusal}", None
            blocks.append(BlockerSpec(interceptor_id=interceptor_id, attacker_id=attacker_id))
        return True, (f"{len(blocks)} intercepting" if blocks else "No interception"), blocks

    def _attacking(self) -> list[tuple[AttackerSpec, Any]]:
        """This combat's accepted attackers with their objects."""
        pairs = []
        for spec in self._combat.combat.attackers:
            attacker = self.state.objects.get(spec.vessel_id)
            if attacker is not None:
                pairs.append((spec, attacker))
        return pairs

    def _interceptors_for(self, spec: AttackerSpec, defender_id: str, *, as_detected: bool = False) -> list[str]:
        """The defender's Vessels that can intercept ``spec``'s attacker now;
        with ``as_detected``, as if it were detected (every check of
        ``can_intercept`` but detection)."""
        attacker = self.state.objects.get(spec.vessel_id)
        battlefield = self.state.zones.get("battlefield")
        if attacker is None or battlefield is None:
            return []
        was_detected = attacker.state.detected
        if as_detected:
            attacker.state.detected = True
        try:
            return [
                oid for oid in battlefield.objects
                if (obj := self.state.objects.get(oid)) is not None
                and obj.controller == defender_id
                and depths.is_vessel(obj)
                and can_intercept(obj, spec, self.state)
            ]
        finally:
            attacker.state.detected = was_detected

    def _combat_context(self, phase: str, attacker_id: str, defender_id: str) -> dict:
        """What the board shows at a defence prompt (``depths_combat``).

        Per attacker: its target and firing band, its power, whether it is
        detected, whether it can be detected (``detection_refusal``), the Sonar
        to detect it now (0 once detected) and the defender's Vessels that can
        intercept it (at the detection prompt, once it is detected).
        """
        rows: list[dict] = []
        legal: list[str] = []
        for spec, attacker in self._attacking():
            interceptors = self._interceptors_for(spec, defender_id, as_detected=phase == _DETECTION)
            band = spec.firing_depth_band
            rows.append({
                "attacker_id": spec.vessel_id,
                "target_id": spec.target_id,
                "firing_band": getattr(band, "name", None if band is None else str(band)),
                "power": int(get_power(attacker, self.state) or 0),
                "detected": is_detected(attacker),
                "detectable": detection_refusal(attacker, self.state) is None,
                "cost": detection_cost(attacker, self.state),
                "interceptors": interceptors,
            })
            legal.extend(oid for oid in interceptors if oid not in legal)
        return {
            "phase": phase,
            "attacking_player": attacker_id,
            "defending_player": defender_id,
            "attackers": rows,
            "legal_interceptors": legal,
        }

    def _name(self, object_id: Any) -> str:
        obj = self.state.objects.get(object_id) if isinstance(object_id, str) else None
        return obj.name if obj is not None else str(object_id or "A Vessel")

    # ---------------------------------------------------------------------
    # Phase 4: REGROUP
    # ---------------------------------------------------------------------
    async def phase_regroup(self, game, player_id: str) -> list[Event]:
        """Post-combat main: same loop as maneuver, no resupply."""
        events: list[Event] = []
        events.extend(self._emit_phase("regroup", "start", player_id))
        events.extend(await self._run_action_loop(
            game, player_id, end_action=ACTION_END_REGROUP, phase_label="regroup"
        ))
        events.extend(self._emit_phase("regroup", "end", player_id))
        return events

    # ---------------------------------------------------------------------
    # Phase 5: SURFACE
    # ---------------------------------------------------------------------
    async def phase_surface(self, game, player_id: str) -> list[Event]:
        """End of turn: discard, sonar decay, EOT modifier sweep."""
        events: list[Event] = []
        events.extend(self._emit_phase("surface", "start", player_id))

        # --- Cleanup: discard down to hand limit.
        events.extend(await self._discard_to_hand_limit(game, player_id))

        # --- Sonar Decay: emit DEPTHS_PING_DECAY.
        decay = Event(
            type=EventType.DEPTHS_PING_DECAY,
            payload={"player": player_id, "turn_number": self.turn_state.turn_number},
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(decay)
        events.append(decay)

        # --- End-of-turn modifier sweep. Mirrors the base TurnManager cleanup
        # in src/engine/turn.py:440-480 but skips MTG-specific bits (we don't
        # heal damage; hull damage persists in Depths).
        self._sweep_eot_modifiers()

        self._check_sba(game)
        events.extend(self._emit_phase("surface", "end", player_id))
        return events

    def _sweep_eot_modifiers(self) -> None:
        """Drop pt_modifiers / temporary abilities / interceptors whose
        duration is end-of-turn. Without this, cards like Snorkel Stalker's
        '+1 power EOT' trigger pump accumulate across turns indefinitely.
        """
        eot_aliases = {"end_of_turn", "until_end_of_turn", "until_eot", "eot",
                       "next_end_step", "end_of_this_turn", "this_turn"}

        battlefield = self.state.zones.get("battlefield")
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj is None:
                    continue
                # Clear PT modifiers tagged with EOT durations.
                if hasattr(obj.state, "pt_modifiers") and obj.state.pt_modifiers:
                    obj.state.pt_modifiers = [
                        mod for mod in obj.state.pt_modifiers
                        if str(mod.get("duration", "")).strip().lower().replace(" ", "_")
                        not in eot_aliases
                    ]
                # Clear temporary ability grants.
                if obj.characteristics and obj.characteristics.abilities:
                    obj.characteristics.abilities = [
                        a for a in obj.characteristics.abilities
                        if not (
                            isinstance(a, dict)
                            and a.get("_temporary") is True
                            and a.get("_duration") == "end_of_turn"
                        )
                    ]

        # Sweep duration='end_of_turn' interceptors out of state.interceptors.
        to_remove = [
            iid for iid, ic in self.state.interceptors.items()
            if isinstance(getattr(ic, "duration", None), str)
            and ic.duration.strip().lower().replace(" ", "_") in eot_aliases
        ]
        for iid in to_remove:
            ic = self.state.interceptors.pop(iid, None)
            if ic is not None:
                src = self.state.objects.get(getattr(ic, "source", None))
                if src is not None and iid in src.interceptor_ids:
                    src.interceptor_ids.remove(iid)

    # =====================================================================
    # Action-loop dispatch
    # =====================================================================

    async def _run_action_loop(
        self,
        game,
        player_id: str,
        *,
        end_action: str,
        phase_label: str,
    ) -> list[Event]:
        """Drive AI / human action selection until the player ends the phase.

        ``end_action`` and ``END_PHASE`` end this phase; ``ACTION_END_TURN``
        ends this phase and every main phase left in the turn.
        """
        events: list[Event] = []
        if game is None or self._turn_end_requested:
            return events

        ai = self._ai_handler(game, player_id)
        from_human = not self._is_bot(game, player_id)
        method_name = (
            "choose_maneuver_action" if phase_label == "maneuver"
            else "choose_regroup_action"
        )

        for _ in range(_ACTION_LOOP_CAP):
            if self._game_over(game):
                break

            if not from_human:
                action = await self._maybe_await(
                    self._call_ai(ai, method_name, self.state, player_id)
                )
            elif self.human_action_handler is not None:
                action = await self.human_action_handler(player_id, self.state)
            else:
                # No handler available — silently end the phase.
                break

            if action is None:
                break

            # Normalise: AI adapter returns dataclass instances; turn manager
            # expects dicts with "action_type" key. Convert here so both
            # paths share the same downstream dispatch logic.
            action = self._normalise_action(action)
            if action is None:
                break

            action_type = action.get("action_type")
            if action_type == ACTION_END_TURN:
                self._turn_end_requested = True
                if from_human:
                    self.human_action_result = (True, "Turn ended")
                break
            if action_type in (end_action, "END_PHASE"):
                if from_human:
                    self.human_action_result = (True, "Phase ended")
                break
            if from_human and action_type == ACTION_DECLARE_ATTACKERS:
                # The attack is this turn's and ends Maneuver; a refused
                # declaration taps nothing and the person is asked again.
                if phase_label != "maneuver":
                    self.human_action_result = (False, "This turn's attack is over")
                    continue
                ok, message, specs = self._volley(player_id, action.get("attackers") or [])
                self.human_action_result = (ok, message)
                if ok:
                    self._declared_attack = specs
                    break
                continue

            ok, message, action_events = await self.execute_action(player_id, action)
            if from_human:
                self.human_action_result = (ok, message)
            events.extend(action_events)
            self._check_sba(game)
            if self._game_over(game):
                break

        return events

    def _volley(self, player_id: str, entries: list) -> tuple[bool, str, list[AttackerSpec]]:
        """A person's attack declaration as specs, or why it is refused.

        Each entry is ``{attacker_id, target_id, firing_band}``. A
        ``target_id`` that is a player id means that player's Flagship.
        ``firing_band`` is a band name; with none, the Vessel fires from the
        target's band when that is at or above its own, else from its own.
        One bad entry refuses the whole declaration: ``(False, "<Vessel>:
        <reason>", [])``.
        """
        specs: list[AttackerSpec] = []
        named: set[str] = set()
        for entry in entries:
            entry = entry if isinstance(entry, dict) else {}
            vessel_id = entry.get("attacker_id")
            vessel = self.state.objects.get(vessel_id) if vessel_id else None
            name = self._name(vessel_id)
            if vessel is None:
                return False, f"{name}: {NO_SUCH_VESSEL}", []
            if vessel_id in named:
                return False, f"{name}: named twice", []
            named.add(vessel_id)

            target_id = entry.get("target_id")
            if target_id in self.state.players:
                flagship = depths.get_flagship(target_id, self.state)
                target_id = flagship.id if flagship is not None else target_id
            target = self.state.objects.get(target_id) if target_id else None

            raw_band = entry.get("firing_band")
            own_band = vessel.state.depth_band
            target_band = target.state.depth_band if target is not None else None
            if raw_band:
                band = depths.DepthBand.__members__.get(str(raw_band).upper())
                if band is None:
                    return False, f"{name}: {raw_band} is not a band", []
            elif own_band is not None and target_band is not None and target_band.value <= own_band.value:
                band = target_band
            else:
                band = own_band

            spec = AttackerSpec(vessel_id=vessel_id, target_id=target_id, firing_depth_band=band)
            ok, reason = self._combat._validate_attacker(self.state, spec)
            if not ok:
                return False, f"{name}: {reason}", []
            specs.append(spec)
        return True, (f"{len(specs)} attacking" if specs else "No attack"), specs

    # =====================================================================
    # Action normalisation (dataclass → dict)
    # =====================================================================

    def _normalise_action(self, action: Any) -> Optional[dict]:
        """Convert an AI-adapter dataclass into the canonical action dict.

        The AI adapter (depths_adapter.py) returns typed dataclasses
        (DeployVessel, Dive, Done, …). The turn manager's dispatch layer
        expects plain dicts with an "action_type" key. This method bridges
        the two representations so both AI and human actions share the same
        downstream execute_action path.

        Returns None if the action signals "end phase" (Done / None).
        Returns the original dict unchanged if action is already a dict.
        """
        # Already a dict (human action or test stub)
        if isinstance(action, dict):
            return action

        cls_name = type(action).__name__

        if cls_name == "Done":
            # Done signals end-of-phase — the caller breaks on None.
            return None

        if cls_name == "DeployVessel":
            return {
                "action_type": ACTION_DEPLOY_VESSEL,
                "card_id": action.card_id,
                "depth_band": getattr(action, "depth_band", None),
            }
        if cls_name == "Dive":
            return {
                "action_type": ACTION_DIVE,
                "vessel_id": action.vessel_id,
            }
        if cls_name == "SurfaceVessel":
            return {
                "action_type": ACTION_SURFACE_VESSEL,
                "vessel_id": action.vessel_id,
            }
        if cls_name == "LayMine":
            return {
                "action_type": ACTION_LAY_MINE,
                "card_id": action.card_id,
                "depth_band": getattr(action, "depth_band", None),
            }
        if cls_name in ("AttachCrew", "AttachWeapon"):
            crew_id = getattr(action, "crew_id", None) or getattr(action, "weapon_id", None)
            return {
                "action_type": ACTION_ATTACH,
                "card_id": crew_id,
                "target_id": action.vessel_id,
            }
        if cls_name == "CastAction":
            targets = [action.target] if getattr(action, "target", None) else []
            return {
                "action_type": ACTION_CAST_SPELL,
                "card_id": action.card_id,
                "targets": targets,
            }
        if cls_name == "ActivateAbility":
            return {
                "action_type": ACTION_ACTIVATE_ABILITY,
                "vessel_id": action.vessel_id,
                "ability_idx": getattr(action, "ability_idx", 0),
                "target": getattr(action, "target", None),
            }

        # Fallback: try dataclasses.asdict if it's a dataclass, else skip
        try:
            import dataclasses
            if dataclasses.is_dataclass(action):
                d = dataclasses.asdict(action)
                if "action_type" not in d:
                    # Guess from class name
                    d["action_type"] = f"DEPTHS_{cls_name.upper()}"
                return d
        except Exception:
            pass

        # Unknown type — skip silently.
        return None

    async def execute_action(self, player_id: str, action: dict) -> tuple[bool, str, list[Event]]:
        """Dispatch a single Depths action.

        Action handlers live in ``src.engine.depths``. This method forwards
        keyword args from the action dict to the handler. Unknown action
        types return ``(False, "Unknown Depths action", [])``.
        """
        game = getattr(self.state, "_game", None)
        if game is None:
            return False, "Game not attached", []

        action_type = action.get("action_type")

        # Dispatch table maps action type → (handler, kwargs builder). The
        # kwargs builder pulls the right keys off the action dict so each
        # handler can have a stable signature.
        # Action-dict keys come from one of two producers: the canonical
        # turn-manager schema or the AI-adapter dataclass-to-dict converter
        # in tests. We accept either shape via fallback lookups.
        def _target_list(a: dict) -> list:
            if a.get("targets"):
                return list(a.get("targets") or [])
            tgt = a.get("target")
            return [tgt] if tgt is not None else []

        dispatch = {
            ACTION_CAST_SPELL: (depths.cast_spell, lambda a: {
                "card_id": a.get("card_id"),
                "targets": _target_list(a),
                "modes": a.get("modes") or [],
                "x": int(a.get("x") or a.get("x_value") or 0),
            }),
            ACTION_DEPLOY_VESSEL: (depths.deploy_vessel, lambda a: {
                "card_id": a.get("card_id"),
                "depth_band": a.get("depth_band"),
            }),
            ACTION_ATTACH: (depths.attach, lambda a: {
                "attachment_id": (a.get("attachment_id") or a.get("source_id")
                                  or a.get("card_id")),
                "target_id": a.get("target_id"),
            }),
            ACTION_DIVE: (depths.dive_vessel, lambda a: {
                "vessel_id": a.get("vessel_id") or a.get("source_id"),
            }),
            ACTION_SURFACE_VESSEL: (depths.surface_vessel, lambda a: {
                "vessel_id": a.get("vessel_id") or a.get("source_id"),
            }),
            ACTION_LAY_MINE: (depths.lay_mine, lambda a: {
                "card_id": a.get("card_id"),
                "depth_band": a.get("depth_band"),
            }),
            ACTION_ACTIVATE_ABILITY: (depths.activate_ability, lambda a: {
                "source_id": a.get("source_id") or a.get("vessel_id"),
                "ability_index": a.get("ability_index", a.get("ability_idx", 0)),
                "targets": _target_list(a),
            }),
        }

        if action_type not in dispatch:
            return False, "Unknown Depths action", []

        handler, kwarg_builder = dispatch[action_type]
        return handler(game, player_id, **kwarg_builder(action))

    # =====================================================================
    # State-based actions & loss checks
    # =====================================================================

    def _check_sba(self, game) -> None:
        """Sink Vessels with ``damage >= hull``, then check loss conditions."""
        if game is None:
            return

        # 1. Sink any Vessel where damage exceeds hull.
        battlefield = self.state.zones.get("battlefield")
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if not obj or obj.zone != ZoneType.BATTLEFIELD:
                    continue
                if not depths.is_vessel(obj):
                    continue
                hull = obj.characteristics.toughness
                damage = getattr(obj.state, "damage", 0) or 0
                if hull is not None and damage >= hull:
                    death = Event(
                        type=EventType.OBJECT_DESTROYED,
                        payload={"object_id": obj_id, "reason": "sunk"},
                    )
                    if (pipeline := self._emit_pipeline):
                        pipeline.emit(death)

        # 2. Loss: Flagship sunk, or no Vessel left in play, hand or library.
        rules = get_mode_adapter("depths")
        for player in list(self.state.players.values()):
            if player.has_lost or not rules.check_loss(player, self.state):
                continue
            player.has_lost = True
            ev = Event(
                type=EventType.PLAYER_LOSES,
                payload={"player": player.id, "reason": "depths_loss"},
            )
            if (pipeline := self._emit_pipeline):
                pipeline.emit(ev)

    # =====================================================================
    # SURFACE-phase helpers
    # =====================================================================

    async def _discard_to_hand_limit(self, game, player_id: str) -> list[Event]:
        events: list[Event] = []
        hand = self.state.zones.get(f"hand_{player_id}")
        if hand is None:
            return events
        excess = len(hand.objects) - depths.HAND_SIZE_LIMIT
        if excess <= 0:
            return events

        # A bot seat may choose its discards; a person is asked through
        # ``human_choice_handler`` when the server wired one.
        ai = self._ai_handler(game, player_id)
        chosen: list[str] = []
        if self._is_bot(game, player_id):
            chosen = await self._maybe_await(
                self._call_ai(ai, "choose_discards", self.state, player_id, excess)
            ) or []
        elif self.human_choice_handler is not None:
            chosen = await self._ask_discards(player_id, hand.objects, excess)

        # If the chooser under-supplied (or timed out), top up by discarding
        # the rightmost (newest) cards.
        if len(chosen) < excess:
            for oid in reversed(hand.objects):
                if oid not in chosen:
                    chosen.append(oid)
                if len(chosen) >= excess:
                    break

        for card_id in chosen[:excess]:
            zc = Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    "object_id": card_id,
                    "from_zone": f"hand_{player_id}",
                    "from_zone_type": ZoneType.HAND,
                    "to_zone": f"graveyard_{player_id}",
                    "to_zone_type": ZoneType.GRAVEYARD,
                    "reason": "depths_hand_limit_discard",
                },
                source=card_id,
            )
            if (pipeline := self._emit_pipeline):
                pipeline.emit(zc)
            events.append(zc)

        return events

    async def _ask_discards(self, player_id: str, hand: list[str], excess: int) -> list[str]:
        """The ``excess`` cards a person picks from ``hand``, through one
        ``discard`` PendingChoice; none if it goes unanswered.

        The options list the newest card first, so a choice answered with its
        first options (the server's timeout answer) discards what the engine
        discarded before people were asked.
        """
        picked: list[str] = []

        def record(choice, selected, state) -> list[Event]:
            picked.extend(s.get("id") if isinstance(s, dict) else s for s in selected)
            return []

        choice = PendingChoice(
            choice_type="discard",
            player=player_id,
            prompt=f"Discard {excess} (hand limit {depths.HAND_SIZE_LIMIT})",
            options=[
                {"id": oid, "label": self.state.objects[oid].name}
                for oid in reversed(hand) if oid in self.state.objects
            ],
            source_id=player_id,
            min_choices=excess,
            max_choices=excess,
            callback_data={"handler": record},
        )
        self.state.push_pending_choice(choice)
        try:
            await self.human_choice_handler(player_id, self.state)
        finally:
            if self.state.pending_choice is choice:
                self.state.pop_pending_choice()
        return [oid for oid in picked if oid in hand]

    # =====================================================================
    # Helpers
    # =====================================================================

    def _other_player(self, player_id: str) -> Optional[str]:
        for pid in self.turn_order:
            if pid != player_id:
                return pid
        for pid in self.state.players:
            if pid != player_id:
                return pid
        return None

    def _call_ai(self, handler, method_name: str, *args):
        """Call ``handler.method_name(*args)``; ``None`` if either is missing.

        The result may be a coroutine; the caller awaits it via
        ``_maybe_await``. An error raised inside the method reaches the caller.
        """
        method = getattr(handler, method_name, None) if handler is not None else None
        if method is None:
            return None
        return method(*args)

    @staticmethod
    async def _maybe_await(value):
        if inspect.isawaitable(value):
            return await value
        return value

    # =====================================================================
    # Phase-event helper
    # =====================================================================
    def _emit_phase(self, phase: str, kind: str, player_id: str) -> list[Event]:
        """Emit ``PHASE_START`` or ``PHASE_END`` and return ``[event]``."""
        ev_type = EventType.PHASE_START if kind == "start" else EventType.PHASE_END
        ev = Event(
            type=ev_type,
            payload={"phase": phase, "player": player_id},
        )
        if (pipeline := self._emit_pipeline):
            pipeline.emit(ev)
        return [ev]

    # =====================================================================
    # Game-over helper
    # =====================================================================
    def _game_over(self, game) -> bool:
        if game is not None and hasattr(game, "is_game_over"):
            try:
                return bool(game.is_game_over())
            except Exception:
                pass
        alive = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive) <= 1
