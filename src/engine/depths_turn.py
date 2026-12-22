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
                    4. Damage (shot by shot in declaration order,
                       depth-modifier reduction)
    REGROUP     — Same action loop as Maneuver (post-engagement main).
    SURFACE     — Cleanup: discard down to the hand limit (8),
                  Sonar Decay (``DEPTHS_PING_DECAY``),
                  end-of-turn effects expire.

Every phase emits ``PHASE_START`` / ``PHASE_END`` events with payload
``{"phase": "<name>", "player": <id>}`` so card triggers can hook them.

The rules are ``src/engine/depths_actions.py``'s: who owes the next decision,
what they may do, and one synchronous step that applies a choice. This turn
manager drives them for the server, the legacy bots and the scripts:
``run_turn`` begins a turn and answers each decision from the seat that owes
it until the turn ends. Player setup, the action handlers, the charge cap and
the loss check come from ``src/engine/depths.py``; combat from
``src/engine/depths_combat.py``.

AI handler contract (``src/ai/depths_adapter.py`` implements every method
but ``choose_discards``; a handler without a method is skipped):

    async choose_maneuver_action(state, player_id)
        Returns ``None`` (or ``{"action_type": "DEPTHS_END_MANEUVER"}``)
        to end the maneuver phase, otherwise a dict describing one
        action. See ``depths_actions.move_of`` for the action types.

    async choose_regroup_action(state, player_id)
        Same shape as ``choose_maneuver_action`` but for the post-combat
        regroup loop.

    choose_attackers(state, player_id)
        Returns the volley passed to ``DepthsCombatManager.declare_attackers``.

    choose_detections(state, defender_id, attackers)
        Returns the ``{attacker_id: sonar}`` dict passed to
        ``DepthsCombatManager.resolve_detection``. ``attackers`` is the volley
        as the attacking seat named it.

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
        ends Maneuver (``depths_actions.read_volley``); End ends the turn's
        main phases.
    when the other seat attacks, if its id is in ``defence_prompt_seats``:
        which attackers to detect (``DEPTHS_DETECT``), only when one it could
        then intercept can be detected and is affordable; then which Vessel
        intercepts which (``DEPTHS_DECLARE_INTERCEPTORS``), only when a
        detected attacker has a legal interceptor. End passes either.
        ``state.depths_combat_context`` describes the open prompt.
    at SURFACE over the hand limit, through ``human_choice_handler``, which
        the server wires: one ``discard`` PendingChoice of exactly the excess.
    when a card offers them a cost to pay (``depths_actions.owe_offer``:
        Skipjack Drone sunk), through ``human_choice_handler``: one ``modal``
        PendingChoice, "Don't pay" first, so the server's timeout answer pays
        nothing. A bot seat pays when it can; any other seat declines.
"""

from __future__ import annotations

import inspect
from typing import Any, Optional

from . import depths
from . import depths_actions as A
from .depths_actions import DepthsAction, DepthsDecision
from .depths_combat import AttackerSpec, DepthsCombatManager, can_intercept, detection_cost, detection_refusal, is_detected
from .queries import get_power
from .turn import TurnManager
from .turn_state import _get_rng
from .types import Event, EventType, GameState, PendingChoice


# Maneuver/Regroup asks are bounded so a misbehaving handler can never spin
# a phase forever.
_ACTION_LOOP_CAP = 200

# The two defence prompts: the context phase the board reads, the answer
# each takes, the reason any other move is refused, and the answer to a pass.
_DETECTION = "detection_resolution"
_INTERCEPTION = "declare_interceptors"
_DEFENCE_PROMPTS = {
    _DETECTION: (A.ACTION_DETECT, "Choose which attackers to detect first", "No detection"),
    _INTERCEPTION: (A.ACTION_DECLARE_INTERCEPTORS, "Choose your interceptors first", "No interception"),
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

    @property
    def _combat(self) -> DepthsCombatManager:
        """The game's combat manager, ``game.combat_manager``: one per game.

        ``Game._connect_subsystems`` sets it as ``self.combat_manager``; a turn
        manager set on a game after the game is built reads the game's.
        """
        return self.combat_manager or self.state._game.combat_manager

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
        (``GAME_START``).
        """
        player_ids = list(self.state.players.keys())
        if len(player_ids) < 2:
            raise RuntimeError(
                f"DepthsTurnManager.setup_game requires 2 players, got {len(player_ids)}."
            )
        p1_id, p2_id = player_ids[0], player_ids[1]

        # Each library is shuffled with the game's RNG as it is built, and
        # the opening hands are dealt.
        depths.setup_depths_player(game, self.state.players[p1_id], p1_deck, p1_flagship)
        depths.setup_depths_player(game, self.state.players[p2_id], p2_deck, p2_flagship)

        # The first seat: a coin flip from the game's RNG (``state.rng_seed``).
        first_idx = _get_rng(self.state).randint(0, 1)
        first_id = player_ids[first_idx]
        self.set_turn_order([first_id, player_ids[1 - first_idx]])

        # Turn 1 is counted when it begins.
        self.turn_state.turn_number = 0
        self.state.turn_number = 0

        game_start = Event(
            type=EventType.GAME_START,
            payload={"players": list(self.turn_order), "first_player": first_id},
        )
        game.emit(game_start)
        return [game_start]

    # ---------------------------------------------------------------------
    # Turn driver
    # ---------------------------------------------------------------------
    async def run_turn(self, player_id: Optional[str] = None) -> list[Event]:
        """Run one full Depths turn for ``player_id`` (or the next in order).

        It returns after ``TURN_END``, before the next seat's ``TURN_START``,
        so the server's per-turn frame shows each turn.
        """
        if player_id and player_id in self.turn_order:
            self.current_player_index = self.turn_order.index(player_id)
        seat = player_id or self.turn_order[self.current_player_index]
        game = self.state._game
        events: list[Event] = []
        A.begin_turn(game, seat, events)
        events.extend(await self._drive(game))
        return events

    async def phase_dive(self, game, player_id: str) -> list[Event]:
        """Untap → Resupply → Recon (draw 1)."""
        return A.dive(game, player_id)

    async def phase_maneuver(self, game, player_id: str) -> list[Event]:
        """Pre-combat main, on its own: the seat's moves until it ends the phase."""
        return await self._phase(game, player_id, A.MANEUVER)

    async def phase_engagement(self, game, player_id: str) -> list[Event]:
        """Combat, on its own: Declare → Detect → Intercept → Damage."""
        return await self._phase(game, player_id, A.ENGAGEMENT)

    async def phase_regroup(self, game, player_id: str) -> list[Event]:
        """Post-combat main, on its own: same loop as maneuver."""
        return await self._phase(game, player_id, A.REGROUP)

    async def phase_surface(self, game, player_id: str) -> list[Event]:
        """End of turn, on its own: discard, sonar decay, EOT modifier sweep."""
        return await self._phase(game, player_id, A.SURFACE)

    async def _phase(self, game, player_id: str, phase: str) -> list[Event]:
        events = A.open_phase(game, player_id, phase)
        events.extend(await self._drive(game))
        return events

    async def _drive(self, game) -> list[Event]:
        """Answer each decision from the seat that owes it until the turn (or phase) ends."""
        events: list[Event] = []
        while (d := A.decision(game)) is not None:
            if d.kind == A.MAIN:
                events.extend(await self._main_phase(game, d))
            elif d.kind == A.ATTACK:
                events.extend(await self._attack(game, d))
            elif d.kind in (A.DETECT, A.INTERCEPT):
                events.extend(await self._defend(game, d))
            elif d.kind == A.PAY:
                events.extend(await self._offer(game, d))
            else:
                events.extend(await self._discard(game, d))
        return events

    def _take(self, game, action: DepthsAction) -> list[Event]:
        """Apply ``action``, stopping at this turn's end; a refusal changes nothing."""
        return A.step(game, action, stop_at_turn_end=True)[2]

    # ---------------------------------------------------------------------
    # MANEUVER and REGROUP
    # ---------------------------------------------------------------------
    async def _main_phase(self, game, d: DepthsDecision) -> list[Event]:
        """Ask the seat for one move at a time until it ends the phase.

        A bot's move comes from its handler, a person's from
        ``human_action_handler``; a seat with neither ends the phase. A move
        the engine refuses changes nothing, and the seat is asked again, up to
        ``_ACTION_LOOP_CAP`` asks.
        """
        events: list[Event] = []
        from_human = not self._is_bot(game, d.seat)
        if from_human and self.human_action_handler is None:
            return self._take(game, DepthsAction("end_phase", d.seat))
        end_action = A.ACTION_END_MANEUVER if d.phase == A.MANEUVER else A.ACTION_END_REGROUP
        for _ in range(_ACTION_LOOP_CAP):
            if A.decision(game) != d:
                return events
            if from_human:
                raw = await self.human_action_handler(d.seat, self.state)
            else:
                raw = await self._maybe_await(A.legacy_call(game, self._ai_handler(game, d.seat), d))
            action = A.normalise(raw)
            action_type = action.get("action_type") if action else None
            if action is None:
                break
            if action_type == A.ACTION_END_TURN:
                if from_human:
                    self.human_action_result = (True, "Turn ended")
                return events + self._take(game, DepthsAction("end_turn", d.seat))
            if action_type in (end_action, "END_PHASE"):
                if from_human:
                    self.human_action_result = (True, "Phase ended")
                break
            if from_human and action_type == A.ACTION_DECLARE_ATTACKERS:
                # The attack is this turn's and ends Maneuver; a refused
                # declaration taps nothing and the person is asked again.
                if d.phase != A.MANEUVER:
                    self.human_action_result = (False, "This turn's attack is over")
                    continue
                ok, message, _specs = A.read_volley(self.state, d.seat, action.get("attackers") or [])
                self.human_action_result = (ok, message)
                if ok:
                    for step in A.from_request(game, d.seat, action):
                        events.extend(self._take(game, step))
                    return events
                continue
            ok, message, moved = await self.execute_action(d.seat, action)
            if from_human:
                self.human_action_result = (ok, message)
            events.extend(moved)
        if A.decision(game) == d:
            events.extend(self._take(game, DepthsAction("end_phase", d.seat)))
        return events

    def _normalise_action(self, action: Any) -> Optional[dict]:
        """An AI adapter's answer as the canonical action dict (``depths_actions.normalise``)."""
        return A.normalise(action)

    async def execute_action(self, player_id: str, action: dict) -> tuple[bool, str, list[Event]]:
        """Take one main move, given as today's action dict.

        On the seat's own main decision it is a step of the turn
        (``depths_actions.step``: the state-based checks follow it). Outside a
        turn (a test or a script acting on a game) it goes straight to the
        engine's handler (``depths_actions.perform``). A bot seat's move drops
        the targets the rules would refuse (``depths_actions.legacy_move``).
        Unknown action types return ``(False, "Unknown Depths action", [])``.
        """
        game = getattr(self.state, "_game", None)
        if game is None:
            return False, "Game not attached", []
        move = (A.legacy_move if self._is_bot(game, player_id) else A.move_of)(game, player_id, action)
        if move is None:
            return False, "Unknown Depths action", []
        d = A.decision(game)
        if d is not None and d.kind == A.MAIN and d.seat == player_id:
            return A.step(game, move, stop_at_turn_end=True)
        return A.perform(game, player_id, move)

    # ---------------------------------------------------------------------
    # ENGAGEMENT
    # ---------------------------------------------------------------------
    async def _attack(self, game, d: DepthsDecision) -> list[Event]:
        """A bot names its volley; a person declared theirs in Maneuver, so
        here they attack with nothing (Maneuver ended with no attack)."""
        if self._is_bot(game, d.seat):
            answer = await self._maybe_await(A.legacy_call(game, self._ai_handler(game, d.seat), d))
            actions = A.legacy_actions(game, d, answer)
        else:
            actions = [DepthsAction("attack_done", d.seat)]
        events: list[Event] = []
        for action in actions:
            events.extend(self._take(game, action))
        return events

    async def _defend(self, game, d: DepthsDecision) -> list[Event]:
        """A person in ``defence_prompt_seats`` is asked when an answer could
        matter; any other seat answers through its AI handler, if it has one,
        else with nothing."""
        if self._asks_defence(game, d.seat):
            actions = await (self._ask_detection(game, d) if d.kind == A.DETECT else self._ask_interception(game, d))
        else:
            answer = await self._maybe_await(A.legacy_call(game, self._ai_handler(game, d.seat), d))
            actions = A.legacy_actions(game, d, answer)
        events: list[Event] = []
        for action in actions:
            events.extend(self._take(game, action))
        return events

    def _asks_defence(self, game, defender_id: str) -> bool:
        return (
            defender_id in self.defence_prompt_seats
            and not self._is_bot(game, defender_id)
            and self.human_action_handler is not None
        )

    async def _ask_detection(self, game, d: DepthsDecision) -> list[DepthsAction]:
        """The detections a person chooses.

        Asked only when some undetected attacker can be detected, could then
        be intercepted by one of their Vessels and they have the Sonar to
        detect it: Sonar spent on an attacker they cannot block is wasted.
        """
        sonar = self.state.players[d.seat].sc
        worth_asking = any(
            not is_detected(attacker)
            and detection_refusal(attacker, self.state) is None
            and detection_cost(attacker, self.state) <= sonar
            and self._interceptors_for(spec, d.seat, as_detected=True)
            for spec, attacker in self._attacking()
        )
        if not worth_asking:
            return [DepthsAction("detect_done", d.seat)]
        return await self._ask_defender(game, d, _DETECTION)

    async def _ask_interception(self, game, d: DepthsDecision) -> list[DepthsAction]:
        """The blocks a person declares; asked only when some detected
        attacker has a legal interceptor."""
        if not any(self._interceptors_for(spec, d.seat) for spec, _ in self._attacking()):
            return [DepthsAction("intercept_done", d.seat)]
        return await self._ask_defender(game, d, _INTERCEPTION)

    async def _ask_defender(self, game, d: DepthsDecision, phase: str) -> list[DepthsAction]:
        """Ask the defender until they answer this prompt or pass it.

        The answer's ``(ok, reason)`` goes in ``human_action_result``, as for
        a main-phase move. End (the server prompt's timeout answer) passes.
        """
        expected, wrong_prompt, passed = _DEFENCE_PROMPTS[phase]
        read = A.read_detection if phase == _DETECTION else A.read_interception
        done = DepthsAction("detect_done" if phase == _DETECTION else "intercept_done", d.seat)
        attacker_id = self.turn_state.active_player_id
        for _ in range(_ACTION_LOOP_CAP):
            self.state.depths_combat_context = self._combat_context(phase, attacker_id, d.seat)
            action = A.normalise(await self.human_action_handler(d.seat, self.state))
            action_type = action.get("action_type") if action else None
            if action_type in (None, A.ACTION_END_TURN):
                self.human_action_result = (True, passed)
                return [done]
            if action_type != expected:
                self.human_action_result = (False, wrong_prompt)
                continue
            ok, message, _answer = read(game, d.seat, action)
            self.human_action_result = (ok, message)
            if ok:
                return A.from_request(game, d.seat, action)
        return [done]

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

    # ---------------------------------------------------------------------
    # SURFACE
    # ---------------------------------------------------------------------
    async def _discard(self, game, d: DepthsDecision) -> list[Event]:
        """Discard down to the hand limit: a bot's choice, a person's through
        ``human_choice_handler``, topped up with the newest cards."""
        hand = list(self.state.zones[f"hand_{d.seat}"].objects)
        excess = len(hand) - depths.HAND_SIZE_LIMIT
        chosen: list[str] = []
        if self._is_bot(game, d.seat):
            chosen = await self._maybe_await(A.legacy_call(game, self._ai_handler(game, d.seat), d)) or []
        elif self.human_choice_handler is not None:
            chosen = await self._ask_discards(d.seat, hand, excess)
        events: list[Event] = []
        for card_id in A.discards(self.state, d.seat, chosen):
            events.extend(self._take(game, DepthsAction(A.DISCARD, d.seat, card_id)))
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

    # ---------------------------------------------------------------------
    # An offer (a cost a card lets the seat pay)
    # ---------------------------------------------------------------------
    async def _offer(self, game, d: DepthsDecision) -> list[Event]:
        """The first owed offer, answered: a bot seat pays when it can
        (``legacy_actions``), a person through ``human_choice_handler``, any
        other seat declines."""
        if self._is_bot(game, d.seat):
            actions = A.legacy_actions(game, d, None)
        elif self.human_choice_handler is not None:
            actions = [await self._ask_offer(game, d)]
        else:
            actions = [a for a in A.legal_actions(game, d.seat) if a.kind == "decline"]
        events: list[Event] = []
        for action in actions:
            events.extend(self._take(game, action))
        return events

    async def _ask_offer(self, game, d: DepthsDecision) -> DepthsAction:
        """Pay or decline, through one ``modal`` PendingChoice whose first
        option is "Don't pay": unanswered (the server's timeout answer), the
        seat pays nothing. An offer the seat can no longer afford leaves only
        "Don't pay", and a choice of one is not asked: it is declined."""
        pay, decline = A.legal_actions(game, d.seat)
        if pay.disabled_reason is not None:
            return decline
        picked: list[str] = []

        def record(choice, selected, state) -> list[Event]:
            picked.extend(s.get("id") if isinstance(s, dict) else s for s in selected)
            return []

        options = [{"id": "decline", "label": decline.label}, {"id": "pay", "label": pay.label}]
        choice = PendingChoice(
            choice_type="modal",
            player=d.seat,
            prompt=f"{pay.label}?",
            options=options,
            source_id=pay.card,
            min_choices=1,
            max_choices=1,
            callback_data={"handler": record},
        )
        self.state.push_pending_choice(choice)
        try:
            await self.human_choice_handler(d.seat, self.state)
        finally:
            if self.state.pending_choice is choice:
                self.state.pop_pending_choice()
        return pay if picked[:1] == ["pay"] else decline

    @staticmethod
    async def _maybe_await(value):
        if inspect.isawaitable(value):
            return await value
        return value
