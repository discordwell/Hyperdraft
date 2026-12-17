"""
Server-side Hearthstone mode adapter: action dispatch, the game log built from
engine events, and the hero-power queries. The game loop is the base one.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter, log_entry, pipeline_log_line

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


class HearthstoneModeAdapter(ModeAdapter):
    """Hearthstone adapter."""

    action_prefix = "HS"
    timeout_action = "HS_END_TURN"
    end_turn_actions = frozenset({"HS_END_TURN"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.hearthstone_adapter import HearthstoneAIAdapter

        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get("difficulty", session.ai_difficulty or "medium")
        else:
            difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        ai_adapter = HearthstoneAIAdapter(difficulty=difficulty)

        # Per-player difficulty overrides for bot-vs-bot
        for pid, profile in session.ai_profiles_by_player.items():
            player_diff = profile.get("difficulty", difficulty)
            ai_adapter.player_difficulties[pid] = player_diff

        session.game.set_hearthstone_ai_handler(ai_adapter)

        # Detach ultra-AI seats from the engine's AI sets so they route through
        # human_action_handler (resolved by the /action endpoint).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler for HS mode with humans OR ultra AIs.
        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Handle a Hearthstone action: check the turn and the fields, then submit."""
        # Validate it's this player's turn
        active_player = session.game.get_active_player()
        if request.player_id != active_player:
            return False, "Not your turn"

        # Build HS action dict from the request: every target id, flattened
        # (the play), and the first one (the Hero Power and the attack).
        targets = [tid for group in request.targets or [] for tid in group]
        target_id = targets[0] if targets else None

        # Validate attack has required fields
        if request.action_type == "HS_ATTACK":
            if not request.source_id:
                return False, "Attack requires an attacker (source_id)"
            if not target_id:
                return False, "Attack requires a target"
        elif request.action_type == "HS_ATTUNE_CARD":
            if not request.card_id:
                return False, "Attune requires a card_id from hand"

        action_dict = {
            "action_type": request.action_type,
            "card_id": request.card_id,
            "attacker_id": request.source_id,  # source_id used for attacker
            "target_id": target_id,
            "targets": targets,
        }
        # A Choose One option and a minion's board place, as the engine reads them.
        if request.choice is not None:
            action_dict["choice"] = request.choice
        if request.slot is not None:
            action_dict["slot"] = request.slot

        return await self.submit_human_action(session, request, action_dict)

    # --- Game log -----------------------------------------------------------
    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """Both seats' minions played, spells cast, attacks, damage, deaths,
        hero powers and secrets. A secret is logged without its name: the
        other seat cannot see it."""
        from src.engine.types import CardType, EventStatus, EventType, ZoneType

        if event.status != EventStatus.RESOLVED:
            return None
        state = session.game.state
        payload = event.payload or {}
        kind = event.type.name.lower()

        if event.type == EventType.HERO_POWER_ACTIVATE:
            power = state.objects.get(payload.get("hero_power_id"))
            player = payload.get("player") or (power.controller if power else None)
            if power is None:
                return None
            name = session.player_names.get(player, "A player")
            return log_entry(session, f"{name} used {power.name}.", kind, player,
                             icon="ability", card_ids=[power.id])

        if event.type == EventType.ZONE_CHANGE:
            obj = state.objects.get(payload.get("object_id"))
            moved = (payload.get("from_zone_type"), payload.get("to_zone_type"))
            if obj is not None and moved == (ZoneType.HAND, ZoneType.BATTLEFIELD):
                name = session.player_names.get(obj.controller, "A player")
                types = obj.characteristics.types
                if CardType.SECRET in types:
                    return log_entry(session, f"{name} set a secret.", kind, obj.controller, icon="set")
                if CardType.WEAPON in types:
                    return log_entry(session, f"{name} equipped {obj.name}.", kind, obj.controller,
                                     icon="play", card_ids=[obj.id])

        return pipeline_log_line(session, event)

    # --- Client state -------------------------------------------------------
    def client_fields(
        self,
        session: "GameSession",
        game_state: Any,
        viewer_id: Optional[str],
    ) -> dict[str, Any]:
        """The battlefield without the secrets ``viewer_id`` may not see, and
        each seat's hero, class, secret count and weapon in ``mode_state``.

        A secret goes only to its controller; a spectator (``viewer_id`` None)
        gets none. Every viewer gets every seat's secret count. A viewer whose
        moves come by request (a person's seat, or an Ultra seat) also gets its
        own ``legal``, ``costs`` and ``refusals`` (``_moves``); the bot seat and
        a spectator get none of them.
        """
        from src.engine.types import CardType

        game = session.game
        battlefield = []
        seats = {
            pid: {"hero_name": None, "hero_class": None, "secrets": 0, "weapon_id": None}
            for pid in game_state.players
        }
        for obj in game.get_battlefield():
            if game.mode_adapter.excludes_from_battlefield_serialization(obj):
                continue
            types = obj.characteristics.types
            seat = seats.get(obj.controller)
            if CardType.SECRET in types:
                if seat is not None:
                    seat["secrets"] += 1
                if obj.controller != viewer_id:
                    continue
            elif CardType.WEAPON in types and seat is not None:
                seat["weapon_id"] = obj.id
            battlefield.append(session._serialize_permanent(obj))

        for pid, player in game_state.players.items():
            hero = game_state.objects.get(player.hero_id) if player.hero_id else None
            if hero is not None:
                seats[pid]["hero_name"] = hero.name
                seats[pid]["hero_class"] = next(iter(sorted(hero.characteristics.subtypes)), None)

        mode_state: dict[str, Any] = {"seats": seats}
        if viewer_id in game_state.players and (
            viewer_id in session.human_players or session.is_ultra_ai_player(viewer_id)
        ):
            mode_state.update(_moves(game, viewer_id))
        return {"battlefield": battlefield, "mode_state": mode_state}

    # --- Hero power queries ----------------------------------------------
    def get_hero_power_name(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.name if hp else None

    def get_hero_power_cost(self, session: "GameSession", player: Any) -> int:
        from src.engine.hearthstone_cost import effective_cost

        hp = session.game.state.objects.get(player.hero_power_id) if player.hero_power_id else None
        if hp is None:
            return 2
        return effective_cost(hp, player.id, session.game.state)

    def get_hero_power_text(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.card_def.text if hp and hp.card_def else None


# --- The viewer's moves -----------------------------------------------------

def _offer(game, action: dict) -> dict[str, Any]:
    """One move of the legal list as a board finds and sends it.

    ``id`` is the list's stable id (``play:<card>[:<target>][:c<choice>][:s<slot>]``,
    ``hero_power[:<target>]``, ``attack:<attacker>:<target>``, ``attune:<card>``,
    ``end_turn``); ``type`` and ``label`` are the list's. ``card_id``,
    ``attacker_id``, ``target_id``, ``choice`` (with ``option``, the option's
    words on the card) and ``slot`` are set when the move names them.
    ``request`` is the move as ``PlayerActionRequest`` takes it; the client
    sends it as written, with its player id.
    """
    from src.engine.hearthstone_targets import spec_of

    kind, payload = action["type"], action["payload"]
    offer: dict[str, Any] = {"id": action["debug_id"], "type": kind, "label": action["label"]}
    request: dict[str, Any] = {"action_type": kind}
    if "card_id" in payload:
        offer["card_id"] = request["card_id"] = payload["card_id"]
    if "attacker_id" in payload:
        offer["attacker_id"] = request["source_id"] = payload["attacker_id"]
    target = next(iter(payload.get("targets") or []), None) or payload.get("target_id")
    if target:
        offer["target_id"] = target
        request["targets"] = [[target]]
    if "choice" in payload:
        offer["choice"] = request["choice"] = payload["choice"]
        card = game.state.objects[payload["card_id"]]
        offer["option"] = spec_of(card).options[payload["choice"]].label
    if "slot" in payload:
        offer["slot"] = request["slot"] = payload["slot"]
    offer["request"] = request
    return offer


def _moves(game, viewer_id: str) -> dict[str, Any]:
    """``viewer_id``'s offers, its hand's costs, and why each control with no offer is refused.

    - ``legal``: the legal list (``legal_hearthstone_actions``) as offers
      (``_offer``); empty while the other seat acts and once the game is over.
    - ``costs``: each hand card's ``effective_cost``, the price the rule charges.
    - ``refusals``, by object id, for each hand card with no play offer, each of
      the viewer's minions and its hero with no attack offer, and its Hero Power
      with no offer: the rule's own reason. A hand card's is ``play_refusal``
      (with option 0 for a Choose One card), an attacker's the first
      ``attack_refusal`` over the enemy hero and minions (its own refusal, such
      as "It is Frozen", comes before any target's), the Hero Power's
      ``hero_power_refusal``. While the other seat acts every control reads
      "Not your turn"; once the game is over there are none.
    """
    from src.engine.hearthstone_cost import effective_cost
    from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
    from src.engine.hearthstone_play import hero_power_refusal, play_refusal
    from src.engine.hearthstone_targets import spec_of
    from src.engine.types import CardType

    state = game.state
    player = state.players[viewer_id]
    hand = [oid for oid in state.zones[f"hand_{viewer_id}"].objects if oid in state.objects]
    costs = {oid: effective_cost(state.objects[oid], viewer_id, state) for oid in hand}
    if game.is_game_over():
        return {"legal": [], "costs": costs, "refusals": {}}

    actions = legal_hearthstone_actions(game, viewer_id)
    offered = {a["payload"]["card_id"] for a in actions if a["type"] == "HS_PLAY_CARD"}
    offered |= {a["payload"]["attacker_id"] for a in actions if a["type"] == "HS_ATTACK"}
    if any(a["type"] == "HS_HERO_POWER" for a in actions):
        offered.add(player.hero_power_id)

    minions = [state.objects[oid] for oid in state.zones["battlefield"].objects
               if oid in state.objects and CardType.MINION in state.objects[oid].characteristics.types]
    attackers = [m.id for m in minions if m.controller == viewer_id] + [player.hero_id]
    enemies = [p.hero_id for pid, p in state.players.items() if pid != viewer_id]
    enemies += [m.id for m in minions if m.controller != viewer_id]
    combat = game.combat_manager

    def attack_reason(attacker_id: str) -> Optional[str]:
        return next((r for t in enemies if t and (r := combat.attack_refusal(attacker_id, t))), None)

    def play_reason(card_id: str) -> Optional[str]:
        spec = spec_of(state.objects[card_id])
        return play_refusal(game, viewer_id, card_id, (), 0 if spec and spec.options else None)

    reasons = [(oid, play_reason) for oid in hand] + [(oid, attack_reason) for oid in attackers]
    if player.hero_power_id:
        reasons.append((player.hero_power_id, lambda _: hero_power_refusal(game, viewer_id)))
    your_turn = state.active_player == viewer_id
    refusals: dict[str, str] = {}
    for oid, reason_of in reasons:
        if oid and oid not in offered:
            reason = reason_of(oid) if your_turn else "Not your turn"
            if reason:
                refusals[oid] = reason

    return {"legal": [_offer(game, a) for a in actions], "costs": costs, "refusals": refusals}
