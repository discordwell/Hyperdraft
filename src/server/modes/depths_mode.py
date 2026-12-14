"""
Server-side Depths: Submarine Fleet mode adapter.

Setup, the request-to-action mapping and the client fields for the 5-phase
Depths engine (DIVE → MANEUVER → ENGAGEMENT → REGROUP → SURFACE). The game
loop and the human prompt are the base adapter's.
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Optional

from src.engine.types import CardType, ZoneType
from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, fits_log_line, log_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import CardData, PlayerActionRequest


# How Play plays a hand card, by the card's type, and the engine action each
# way is. The board sends DEPTHS_PLAY_CARD for every card and reads the same
# word from ``mode_state.depths_cards``.
_PLAY_BY_TYPE = (
    (CardType.DEPTHS_VESSEL, "deploy"),
    (CardType.DEPTHS_MINE, "mine"),
    (CardType.INSTANT, "cast"),
    (CardType.SORCERY, "cast"),
    (CardType.ENCHANTMENT, "cast"),
    (CardType.DEPTHS_CREW, "attach"),
    (CardType.DEPTHS_WEAPON, "attach"),
)
_PLAY_ACTIONS = {
    "deploy": "DEPTHS_DEPLOY_VESSEL",
    "mine": "DEPTHS_LAY_MINE",
    "cast": "DEPTHS_CAST_SPELL",
    "attach": "DEPTHS_ATTACH",
}


def play_kind(obj: Any) -> Optional[str]:
    """How Play plays ``obj``: "deploy", "mine", "cast", "attach", or None."""
    types = obj.characteristics.types
    return next((kind for card_type, kind in _PLAY_BY_TYPE if card_type in types), None)


def printed_band(obj: Any) -> Optional[str]:
    """The band a card goes to when none is chosen, by name, or None."""
    band = getattr(obj.card_def, "depths_default_depth", None) if obj.card_def else None
    return getattr(band, "name", band)


def charge_cost_fields(cost_text: Optional[str]) -> dict[str, Any]:
    """A Depths cost as the client reads it: ``{"tc", "sc"}``, plus ``"either"``
    for the part either pool may pay and ``"x"`` (its pool) for an X cost."""
    from src.engine.depths import parse_charge_cost

    cost = parse_charge_cost(cost_text)
    fields: dict[str, Any] = {"tc": cost.torpedo, "sc": cost.sonar}
    if cost.hybrid:
        fields["either"] = cost.hybrid
    if cost.x_pool:
        fields["x"] = cost.x_pool
    return fields


def _abilities(obj: Any, turn: int) -> list[dict[str, Any]]:
    """``obj``'s activated abilities in index order, as the client offers them."""
    return [
        {
            "index": index,
            "cost": charge_cost_fields(ability.cost_text),
            "text": ability.description,
            "targets": ability.targets_required,
            "used": bool(
                (ability.once_per_turn and ability.last_activation_turn == turn)
                or ability.once_per_game_used
            ),
        }
        for index, ability in enumerate(obj.state.activated_abilities)
    ]


def _card_entries(session: "GameSession", viewer_id: Optional[str]) -> dict[str, dict[str, Any]]:
    """What each card can do, by object id: how each of the viewer's hand
    cards plays, what each attachment is attached to (a Weapon's charges
    too), and the abilities of each permanent the viewer controls."""
    game = session.game
    entries: dict[str, dict[str, Any]] = {}
    for obj in game.get_hand(viewer_id) if viewer_id else []:
        kind = play_kind(obj)
        entry: dict[str, Any] = {"play": kind}
        if kind == "deploy":
            # The engine's own fallback for a Vessel with no printed band.
            entry["default_band"] = printed_band(obj) or "SURFACE"
        elif kind == "mine":
            entry["default_band"] = printed_band(obj)
        entry["target"] = getattr(obj.card_def, "depths_target", None) if obj.card_def else None
        entries[obj.id] = entry

    for obj in game.get_battlefield():
        entry = {}
        if obj.state.attached_to:
            entry["attached_to"] = obj.state.attached_to
            if CardType.DEPTHS_WEAPON in obj.characteristics.types:
                charges = getattr(obj.state, "depths_weapon_charges", None)
                if charges is None and obj.card_def is not None:
                    charges = getattr(obj.card_def, "depths_weapon_charges", None)
                entry["charges"] = charges
        if viewer_id and obj.controller == viewer_id and obj.state.activated_abilities:
            entry["abilities"] = _abilities(obj, game.state.turn_number)
        if entry:
            entries[obj.id] = entry
    return entries


def _hand_card(session: "GameSession", player_id: str, card_id: Optional[str]) -> Any:
    """The card ``card_id`` in ``player_id``'s hand, or None."""
    return next((obj for obj in session.game.get_hand(player_id) if obj.id == card_id), None)


def _not_in_hand(session: "GameSession", card_id: Optional[str]) -> str:
    """The refusal for a card that is not in the player's hand. A card in a
    public zone is named; a hidden one (another hand, a library) only by id."""
    if not card_id:
        return "Choose a card to play"
    obj = session.game.state.objects.get(card_id)
    public = obj is not None and obj.zone in (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD, ZoneType.EXILE)
    return f"{obj.name if public else card_id}: not in your hand"


_ANSWER_ID_FIELDS = ("attacker_id", "target_id", "interceptor_id")


def _answer_shape_problem(request: "PlayerActionRequest") -> Optional[str]:
    """Why an ``attackers`` or ``interceptors`` row cannot reach the engine, or None.

    The request model leaves the rows' values untyped, and the turn manager
    uses the ids as dictionary keys, so a list there would raise inside the
    game loop. A missing key is the engine's to refuse.
    """
    for name, rows in (("attackers", request.attackers), ("interceptors", request.interceptors)):
        for row in rows or []:
            if not isinstance(row, dict):
                return f"Each of {name} must be an object"
            for field in _ANSWER_ID_FIELDS:
                if row.get(field) is not None and not isinstance(row[field], str):
                    return f"{field} must be an object id"
            if row.get("firing_band") is not None and not isinstance(row["firing_band"], str):
                return "firing_band must be a band name"
    return None


class DepthsModeAdapter(ModeAdapter):
    """Depths: Submarine Fleet server adapter."""

    action_prefix = "DEPTHS"
    timeout_action = "DEPTHS_END_TURN"
    # A defence answer waits through the rest of the bot's turn.
    end_turn_actions = frozenset({"DEPTHS_END_TURN", "DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.depths_adapter import DepthsAIAdapter

        # Resolve global difficulty from session.
        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get("difficulty", session.ai_difficulty or "medium")
        else:
            difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        tm = session.game.turn_manager

        # Register AI handlers per AI player. Skip ultra-AI players — those
        # are driven externally via /action (an external Claude Code agent).
        ai_player_ids = [pid for pid in session.player_ids if pid not in session.human_players]
        for pid in ai_player_ids:
            if session.is_ultra_ai_player(pid):
                continue
            profile = session.ai_profiles_by_player.get(pid) or {}
            player_diff = profile.get("difficulty", difficulty)
            adapter = DepthsAIAdapter(difficulty=str(player_diff).strip().lower())
            if hasattr(tm, "set_ai_handler"):
                tm.set_ai_handler(adapter, pid)
            if hasattr(tm, "set_ai_player"):
                tm.set_ai_player(pid)

        # Detach ultra-AI seats so the depths turn manager routes them via
        # human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler (humans OR ultra AIs).
        if (session.human_players or session.has_ultra_ai) and hasattr(tm, "human_action_handler"):
            tm.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            # Only people are asked to defend: an Ultra agent leaves whenever
            # it is not the active seat and owes no choice, so a defence
            # prompt would wait out its timeout. It defends as a seat
            # without a handler does: not at all.
            tm.defence_prompt_seats = set(session.human_players)
            tm.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid)
            )

    async def get_human_choice(self, session: "GameSession", player_id: str) -> None:
        """Wait until ``player_id`` answers the engine's pending choice.

        Registered as the turn manager's ``human_choice_handler``. Opens the
        wait the MTG path opens (``GameSession._get_human_action``), so the
        ``/choice`` route answers it through ``session.handle_choice``. After
        ``HUMAN_ACTION_TIMEOUT_S`` the choice gets its first options. A game
        that ends meanwhile (``finish_match`` cancels the wait) returns at once.
        """
        choice = session.game.get_pending_choice_for_player(player_id)
        if choice is None:
            return
        # The move that led here (an End Turn that reached Surface) is done.
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        future = asyncio.get_event_loop().create_future()
        session._pending_choice_future = future
        session._pending_choice_player_id = player_id
        session._pending_choice_id = choice.id
        await broadcast_state(session)
        try:
            await asyncio.wait_for(future, timeout=HUMAN_ACTION_TIMEOUT_S)
        except asyncio.TimeoutError:
            first = [opt.get("id") if isinstance(opt, dict) else opt
                     for opt in choice.options[:choice.min_choices]]
            session.game.submit_choice(choice.id, player_id, first)
        except asyncio.CancelledError:
            # The game loop's own cancellation goes on; a wait finish_match
            # cancelled ends here.
            task = asyncio.current_task()
            if task is not None and task.cancelling():
                raise
        finally:
            if session._pending_choice_future is future:
                session._pending_choice_future = None
                session._pending_choice_player_id = None
                session._pending_choice_id = None

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Dispatch a Depths player action to the pending turn-manager future."""
        shape_problem = _answer_shape_problem(request)
        if shape_problem:
            return False, shape_problem

        active_player = session.game.get_active_player()

        # Detection and interceptor responses can come from the non-active player.
        non_active_actions = {"DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"}
        if request.player_id != active_player and request.action_type not in non_active_actions:
            return False, "Not your turn"

        action_dict: dict[str, Any] = {"action_type": request.action_type}

        atype = request.action_type
        depth_band = getattr(request, "depth_band", None)

        if atype == "DEPTHS_PLAY_CARD":
            # Played by the card's type, as the action that type names.
            card = _hand_card(session, request.player_id, request.card_id)
            if card is None:
                return False, _not_in_hand(session, request.card_id)
            kind = play_kind(card)
            if kind is None:
                return False, f"{card.name} cannot be played"
            if kind == "mine":
                depth_band = depth_band or printed_band(card)
                if not depth_band:
                    return False, f"Choose a band for {card.name}"
            if kind == "attach" and not (request.targets and request.targets[0]):
                return False, f"Choose a Vessel for {card.name}"
            atype = _PLAY_ACTIONS[kind]

        if atype == "DEPTHS_DEPLOY_VESSEL":
            if not request.card_id:
                return False, "DEPTHS_DEPLOY_VESSEL requires card_id"
            action_dict = {
                "action_type": "DEPTHS_DEPLOY_VESSEL",
                "card_id": request.card_id,
                "depth_band": depth_band,
            }
        elif atype == "DEPTHS_DIVE":
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_DIVE",
                "vessel_id": vessel_id,
            }
        elif atype in ("DEPTHS_SURFACE_VESSEL", "DEPTHS_SURFACE"):
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_SURFACE_VESSEL",
                "vessel_id": vessel_id,
            }
        elif atype == "DEPTHS_ATTACH":
            action_dict = {
                "action_type": "DEPTHS_ATTACH",
                "card_id": request.card_id,
                "target_id": request.targets[0][0] if request.targets and request.targets[0] else None,
            }
        elif atype == "DEPTHS_CAST_SPELL":
            action_dict = {
                "action_type": "DEPTHS_CAST_SPELL",
                "card_id": request.card_id,
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
            }
        elif atype == "DEPTHS_LAY_MINE":
            action_dict = {
                "action_type": "DEPTHS_LAY_MINE",
                "card_id": request.card_id,
                "depth_band": depth_band,
            }
        elif atype == "DEPTHS_ACTIVATE_ABILITY":
            action_dict = {
                "action_type": "DEPTHS_ACTIVATE_ABILITY",
                "source_id": request.source_id,
                "ability_index": getattr(request, "ability_index", 0),
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
            }
        elif atype == "DEPTHS_DECLARE_ATTACKERS":
            attackers = list(request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_ATTACKERS",
                "attackers": attackers,
            }
        elif atype == "DEPTHS_DETECT":
            # The board sends ``detect_targets``; the Ultra prompt sends
            # ``attackers: [{attacker_id}]``; ``targets`` rows also work.
            detect_targets = list(request.detect_targets or [])
            if not detect_targets and request.attackers:
                detect_targets = [a.get("attacker_id") for a in request.attackers if a.get("attacker_id")]
            if not detect_targets and request.targets:
                detect_targets = [row[0] for row in request.targets if row]
            action_dict = {
                "action_type": "DEPTHS_DETECT",
                "detect_targets": detect_targets,
            }
        elif atype == "DEPTHS_DECLARE_INTERCEPTORS":
            # The board sends ``interceptors``; the Ultra prompt sends the
            # pairs in ``attackers``.
            interceptors = list(request.interceptors or request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_INTERCEPTORS",
                "interceptors": interceptors,
            }
        elif atype == "DEPTHS_END_TURN":
            action_dict = {"action_type": "DEPTHS_END_TURN"}
        else:
            return False, f"Unknown Depths action: {atype}"

        return await self.submit_human_action(
            session, request, action_dict, log=[self._log_line(session, request)]
        )

    def _log_line(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> GameLogEntry:
        """The move's log line, written only if the engine takes the move."""
        player_name = session.player_names.get(request.player_id, "Player")
        atype = request.action_type
        if atype == "DEPTHS_DEPLOY_VESSEL":
            card = session.game.state.objects.get(request.card_id or "")
            text = f"{player_name} deployed {card.name if card else 'a vessel'}."
        elif atype == "DEPTHS_PLAY_CARD":
            text = self._play_line(session, request, player_name)
        elif atype == "DEPTHS_DECLARE_ATTACKERS":
            text = f"{player_name} declared attackers."
        elif atype == "DEPTHS_DETECT":
            text = f"{player_name} resolved detection."
        elif atype == "DEPTHS_DECLARE_INTERCEPTORS":
            text = f"{player_name} declared interceptors."
        elif atype == "DEPTHS_DIVE":
            text = f"{player_name} dived a vessel."
        elif atype == "DEPTHS_SURFACE_VESSEL":
            text = f"{player_name} surfaced a vessel."
        elif atype == "DEPTHS_LAY_MINE":
            text = f"{player_name} laid a mine."
        elif atype == "DEPTHS_CAST_SPELL":
            text = f"{player_name} cast a spell."
        elif atype == "DEPTHS_ACTIVATE_ABILITY":
            text = f"{player_name} activated an ability."
        elif atype == "DEPTHS_END_TURN":
            text = f"{player_name} ended the turn."
        else:
            text = f"{player_name} acted."
        return log_entry(session, text, atype.lower(), request.player_id)

    @staticmethod
    def _play_line(session: "GameSession", request: "PlayerActionRequest", player_name: str) -> str:
        """What a Play did, by the card's type, in at most 8 words."""
        card = _hand_card(session, request.player_id, request.card_id)
        kind = play_kind(card) if card is not None else None
        if kind == "mine":
            return f"{player_name} laid a mine."
        if kind == "cast":
            return f"{player_name} cast {card.name}."
        if kind == "attach":
            host = session.game.state.objects.get(request.targets[0][0])
            text = f"{player_name} attached {card.name} to {host.name if host else 'a Vessel'}."
            return text if fits_log_line(text) else f"{player_name} attached {card.name}."
        return f"{player_name} deployed {card.name if card is not None else 'a vessel'}."

    def serialize_card(self, session: "GameSession", obj: Any, **kwargs: Any) -> "CardData":
        """A Depths card with its real cost; on the battlefield, as a permanent
        with a Vessel's current hull (the shared serializer sends printed
        toughness for anything that is not a creature)."""
        from src.engine import depths
        from src.engine.queries import get_toughness

        if obj.zone == ZoneType.BATTLEFIELD:
            card = session._serialize_permanent(obj)
            if depths.is_vessel(obj):
                card.toughness = get_toughness(obj, session.game.state)
        else:
            card = session._serialize_card(obj)
        card.depths_cost = charge_cost_fields(obj.characteristics.mana_cost)
        return card

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The turn phase, the combat context, each seat's charge cap for this
        turn, the viewer's hand and the board with real costs and current
        hulls, and in ``mode_state.depths_cards`` what each card can do."""
        from src.engine import depths

        depths_phase = None
        ts = getattr(session.game.turn_manager, "turn_state", None)
        if ts is not None:
            phase_obj = getattr(ts, "phase", None)
            if phase_obj is not None:
                depths_phase = getattr(phase_obj, "name", str(phase_obj))

        depths_combat: dict = {}
        raw_combat = getattr(game_state, "depths_combat_context", None)
        if isinstance(raw_combat, dict):
            depths_combat = dict(raw_combat)

        # Dive refills each pool up to this turn's cap; a card's gain may pass it.
        cap = depths.DepthsChargeSystem.cap_for_turn(game_state.turn_number)
        player_fields = {pid: {"tc_max": cap, "sc_max": cap} for pid in game_state.players}

        battlefield = [
            self.serialize_card(session, obj)
            for obj in session.game.get_battlefield()
            if not session.game.mode_adapter.excludes_from_battlefield_serialization(obj)
        ]
        hand = [self.serialize_card(session, obj) for obj in session.game.get_hand(viewer_id)] if viewer_id else []

        return {
            "depths_phase": depths_phase,
            "depths_combat": depths_combat,
            "player_fields": player_fields,
            "battlefield": battlefield,
            "hand": hand,
            "mode_state": {"depths_cards": _card_entries(session, viewer_id)},
        }
