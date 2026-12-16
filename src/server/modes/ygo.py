"""
Server-side Yu-Gi-Oh! mode adapter.

Encapsulates the YGO game loop, human-action handling, action dispatch,
action logging, the End Phase discard choice and YGO-specific card serialization;
the engine checks every move and says why it refuses one.
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Callable, Optional

from src.engine.types import CardType, Event, EventType, ZoneType
from src.engine.yugioh_turn import ygo_targets
from src.engine.yugioh_types import YGOPhase
from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, log_entry, zone_entry

if TYPE_CHECKING:
    from src.ai.yugioh_adapter import YugiohAIAdapter
    from src.server.session import GameSession
    from src.server.models import CardData, PlayerActionRequest


# Each Yu-Gi-Oh! log line's icon, by its event type (the engine's callback
# writes summon, set, activate, position, attack, damage and turn_start).
_ICONS = {
    "turn_start": "turn", "turn_end": "turn", "phase": "turn", "summon": "play", "set": "set",
    "activate": "cast", "attack": "attack", "damage": "damage",
}

# The slots of a Monster Zone and of a Spell & Trap Zone.
_SLOTS = 5


def _line(session: "GameSession", text: str, event_type: str, player: Optional[str], *,
          card_ids=(), amount: Optional[int] = None) -> GameLogEntry:
    return log_entry(session, text, event_type, player, icon=_ICONS.get(event_type, ""),
                     card_ids=card_ids, amount=amount)


# --- A person's request, as the engine's action -----------------------------------------------

def _picks(request: "PlayerActionRequest") -> list[str]:
    """The ids a request names in ``targets[0]``: a summon's tributes, an activation's picks."""
    return list(request.targets[0]) if request.targets else []


def _attack(target: Callable[["PlayerActionRequest"], Optional[str]]):
    def build(session: "GameSession", request: "PlayerActionRequest") -> dict:
        return {"action_type": "declare_attack", "attacker_id": request.source_id or request.card_id,
                "target_id": target(request)}
    return build


def _on_card(action_type: str, **picks: Callable[["PlayerActionRequest"], list[str]]):
    def build(session: "GameSession", request: "PlayerActionRequest") -> dict:
        return {"action_type": action_type, "card_id": request.card_id,
                **{key: read(request) for key, read in picks.items()}}
    return build


def _activation(session: "GameSession", request: "PlayerActionRequest") -> dict:
    """An activation, by the card's kind; the engine checks where the card is. An id the game
    does not hold goes as a Spell, which the engine refuses."""
    card = session.game.state.objects.get(request.card_id) if request.card_id else None
    types = card.characteristics.types if card else set()
    kind = ("activate_trap" if CardType.YGO_TRAP in types
            else "activate_monster_effect" if CardType.YGO_MONSTER in types
            else "activate_spell")
    return {"action_type": kind, "card_id": request.card_id, "targets": _picks(request)}


# Each request type the session routes here (``session._YGO_ACTION_TYPES``), as the engine's
# action; the chain's two answer that there is nothing to respond to until YGO-8's window.
_MOVES: dict[str, Callable[["GameSession", "PlayerActionRequest"], dict]] = {
    "YGO_NORMAL_SUMMON": _on_card("normal_summon", tribute_ids=_picks),
    "YGO_SET_MONSTER": _on_card("set_monster", tribute_ids=_picks),
    "YGO_FLIP_SUMMON": _on_card("flip_summon"),
    "YGO_CHANGE_POSITION": _on_card("change_position"),
    "YGO_ACTIVATE": _activation,
    "YGO_SET_SPELL_TRAP": _on_card("set_spell_trap"),
    "YGO_DECLARE_ATTACK": _attack(lambda request: request.targets[0][0]
                                  if request.targets and request.targets[0] else None),
    "YGO_DIRECT_ATTACK": _attack(lambda request: None),
    "YGO_END_TURN": lambda session, request: {"action_type": "end_turn"},
    "YGO_END_PHASE": lambda session, request: {"action_type": "end_phase"},
}
_NOTHING_TO_RESPOND = frozenset({"YGO_CHAIN_RESPONSE", "YGO_CHAIN_PASS"})


# --- What the viewer's cards ask the client to pick -------------------------------------------

def _tributes(card_def) -> int:
    """How many tributes a monster's Normal Summon or Set takes: the rule of
    ``YugiohTurnManager._tribute_refusal`` (``yugioh_turn.py``), 2 from Level 7, 1 from Level 5."""
    level = getattr(card_def, "level", 0) or 0
    return 2 if level >= 7 else 1 if level >= 5 else 0


def _effect_ready(session: "GameSession", viewer: str, obj: Any) -> bool:
    """Whether the engine would take ``viewer``'s activation of ``obj``'s monster effect now.

    A copy of the checks in ``YugiohTurnManager._do_activate_monster_effect``
    (``yugioh_turn.py:1035-1061``): ``obj`` is face-up in ``viewer``'s Monster Zone under their
    control, its effect was not used this turn, and one of its own interceptors (``source`` the
    monster) has a ``filter`` that accepts the ``YGO_ACTIVATE_MONSTER_EFFECT`` event the engine
    builds. The server needs it before YGO-7's ``legal_actions`` lists monster effects; YGO-8,
    which checks every action against that list, replaces this copy."""
    state = session.game.state
    zone = state.zones.get(f"monster_zone_{viewer}")
    if not (zone and obj.id in zone.objects and obj.zone == ZoneType.MONSTER_ZONE
            and obj.controller == viewer) or getattr(obj.state, "face_down", False):
        return False
    if getattr(obj.state, "ignition_used_turn", None) == session.game.turn_manager.ygo_turn_state.turn_number:
        return False
    activation = Event(
        type=EventType.YGO_ACTIVATE_MONSTER_EFFECT,
        payload={"monster_id": obj.id, "card_id": obj.id, "card_name": obj.name, "player": viewer,
                 "controller": viewer, "effect_index": 0, "targets": []},
        source=obj.id, controller=viewer,
    )
    return any(interceptor.source == obj.id and interceptor.filter(activation, state)
               for interceptor in list(state.interceptors.values()))


_FIELD = ("monster_zone", "spell_trap_zone", "field_spell_zone")


def _zone_ids(game_state: Any, key: str) -> list[str]:
    """The ids of the cards in the zone ``key``, by slot or position (empty slots left out)."""
    zone = game_state.zones.get(key)
    objs = [zone_entry(game_state, entry) for entry in (zone.objects if zone else []) if entry is not None]
    return [obj.id for obj in objs if obj is not None]


def _seen_ids(game_state: Any, viewer: str) -> list[str]:
    """Every card ``viewer`` can see, in the order a pick lists them: their hand, then each
    seat's (theirs first) Monster Zone, Spell & Trap Zone and Field Zone by slot, Graveyard and
    banished cards. A card in a Deck or in the opponent's hand is not here."""
    seats = [viewer] + [pid for pid in game_state.players if pid != viewer]
    keys = [f"hand_{viewer}"] + [f"{zone}_{pid}" for pid in seats for zone in (*_FIELD, "graveyard", "banished")]
    return [oid for key in keys for oid in _zone_ids(game_state, key)]


def _shown_name(viewer: str, obj: Any) -> str:
    """A card's name as ``viewer`` may see it: a face-down card of another's reads "Set card"."""
    return "Set card" if getattr(obj.state, "face_down", False) and obj.controller != viewer else obj.name


def _card_picks(session: "GameSession", game_state: Any, viewer: str) -> dict[str, dict]:
    """``mode_state["ygo_cards"]``: for each card ``viewer`` holds in the hand or controls on the
    field, by id, only the keys that apply:

    - ``tributes``: a monster in the hand, how many its Normal Summon or Set takes (0, 1 or 2).
    - ``targets``: a Spell or Trap, or a monster in the hand summoned by its own procedure (Lava
      Golem), that declares ``YgoTarget``s: per declaration ``{"what", "count", "ids"}``, the ids
      every card ``viewer`` can see, but this one, that the declaration takes now.
    - ``options``: a card with YGO-14's ``ygo_activation``, but a monster in the hand: each
      ``targets`` list its activation takes now, as ``[{"id", "name"}, ...]``.
    - ``effect``: ``True`` for a face-up monster whose effect the engine would take now.

    Every id is one the board already shows, and no face-down opposing card is named."""
    objects = game_state.objects
    seen = _seen_ids(game_state, viewer)
    hand = _zone_ids(game_state, f"hand_{viewer}")
    field = [oid for pid in game_state.players for zone in _FIELD for oid in _zone_ids(game_state, f"{zone}_{pid}")
             if objects[oid].controller == viewer]

    entries: dict[str, dict] = {}
    for oid in hand + field:
        obj = objects[oid]
        card_def = obj.card_def
        in_hand = oid in hand
        monster = CardType.YGO_MONSTER in obj.characteristics.types
        declared = ygo_targets(card_def)
        entry: dict[str, Any] = {}
        if monster and in_hand and not declared:
            entry["tributes"] = _tributes(card_def)
        if declared and (in_hand or not monster):
            entry["targets"] = [
                {"what": t.what, "count": t.count,
                 "ids": [oid for oid in seen if oid != obj.id and t.legal(game_state, viewer, objects[oid])]}
                for t in declared]
        activation = getattr(card_def, "ygo_activation", None)
        if activation is not None and not (monster and in_hand):
            entry["options"] = [[{"id": oid, "name": _shown_name(viewer, objects[oid])} for oid in option]
                                for option in activation.options(game_state, viewer, obj)]
        if monster and not in_hand and _effect_ready(session, viewer, obj):
            entry["effect"] = True
        entries[obj.id] = entry
    return entries


class SeatAdapters:
    """The Yu-Gi-Oh! turn manager's AI handler: one bot adapter per seat.

    Each call goes to the adapter of the seat it names; a seat with none raises
    ``KeyError``."""

    def __init__(self, adapters: dict[str, "YugiohAIAdapter"]):
        self.adapters = adapters

    def get_main_phase_action(self, player_id: str, state: Any, turn_state: Any) -> dict:
        return self.adapters[player_id].get_main_phase_action(player_id, state, turn_state)

    def get_battle_action(self, player_id: str, state: Any, turn_state: Any) -> dict:
        return self.adapters[player_id].get_battle_action(player_id, state, turn_state)

    def should_enter_battle(self, player_id: str, state: Any) -> bool:
        return self.adapters[player_id].should_enter_battle(player_id, state)


class YugiohModeAdapter(ModeAdapter):
    """Yu-Gi-Oh! adapter."""

    action_prefix = "YGO"
    timeout_action = "end_phase"
    end_turn_actions = frozenset({"YGO_END_TURN", "YGO_END_PHASE"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.yugioh_adapter import YugiohAIAdapter

        # Each bot seat plays its own deck's strategy at its own difficulty;
        # the routes put the strategy in the seat's profile.
        adapters = {}
        for pid in session.player_ids:
            if pid in session.human_players:
                continue
            adapter = YugiohAIAdapter(difficulty=session._player_difficulty(pid))
            adapter.strategy = (session.ai_profiles_by_player.get(pid) or {}).get("ygo_strategy")
            adapters[pid] = adapter
        session.game.turn_manager.set_ai_handler(SeatAdapters(adapters))

        # Detach ultra-AI seats so the YGO turn manager calls human_action_handler
        # for them rather than the heuristic adapter.
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler and log callback for YGO mode (humans OR ultra AIs).
        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            session.game.turn_manager.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid)
            )
        session.game.turn_manager.action_log_callback = (
            lambda text, event_type, player=None: self.add_log(session, text, event_type, player)
        )

        # Setup game (shuffle, draw 5, coin flip)
        await session.game.turn_manager.setup_game()

    async def get_human_choice(self, session: "GameSession", player_id: str) -> None:
        """Wait until ``player_id`` answers the engine's pending choice (the End Phase discard).

        Registered as the turn manager's ``human_choice_handler``; a copy of Depths' (and
        Pokemon's and Finance's), until the wait moves to ``modes/base.py``. Opens the wait the
        MTG path opens, so the ``/choice`` route answers it through ``session.handle_choice``.
        After ``HUMAN_ACTION_TIMEOUT_S`` the choice gets its first options. A game that ends
        meanwhile (``finish_match`` cancels the wait) returns at once.
        """
        choice = session.game.get_pending_choice_for_player(player_id)
        if choice is None:
            return
        # The move that led here (the End Turn that reached the End Phase) is done.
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
            # The game loop's own cancellation goes on; a wait finish_match cancelled ends here.
            task = asyncio.current_task()
            if task is not None and task.cancelling():
                raise
        finally:
            if session._pending_choice_future is future:
                session._pending_choice_future = None
                session._pending_choice_player_id = None
                session._pending_choice_id = None

    def on_human_prompt(self, session: "GameSession", player_id: str) -> None:
        """Log the turn's start the first time the human is prompted in it."""
        turn = session.game.turn_manager.turn_number
        if any(e.event_type == "turn_start" and e.turn == turn and e.player == player_id
               for e in session._game_log):
            return
        player_name = session.player_names.get(player_id, "Player")
        self.add_log(session, f"Turn {turn} - {player_name}'s turn.", "turn_start", player_id)

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Hand a Yu-Gi-Oh! move to the engine, which checks it and answers with its reason.

        The session sends only the types of ``_YGO_ACTION_TYPES``; each is in ``_MOVES`` or
        answers that there is nothing to respond to."""
        active_player = session.game.get_active_player()
        if request.player_id != active_player:
            return False, "Not your turn"
        if request.action_type in _NOTHING_TO_RESPOND:
            return False, "There is nothing to respond to."
        action_dict = _MOVES[request.action_type](session, request)
        log = self._move_log(session, request, action_dict)
        return await self.submit_human_action(session, request, action_dict, log)

    # --- Action logging ---------------------------------------------------

    def _move_log(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
        action_dict: dict,
    ) -> list[GameLogEntry]:
        """The log lines for a Yu-Gi-Oh! move, read from the board before it is made.

        A Set card is face-down, so its line carries neither name nor id."""
        objects = session.game.state.objects
        player_name = session.player_names.get(request.player_id, "Player")
        action = request.action_type
        pid = request.player_id
        card_obj = objects.get(request.card_id) if request.card_id else None

        if action == "YGO_END_PHASE":
            # End Phase moves one phase on from the one the person is in.
            yts = session.game.turn_manager.ygo_turn_state
            if yts.phase == YGOPhase.MAIN1:
                to = "Main Phase 2" if yts.game_turn_count == 1 else "the Battle Phase"
                return [_line(session, f"{player_name} moved to {to}.", "phase", pid)]
            if yts.phase != YGOPhase.MAIN2:
                return [_line(session, f"{player_name} moved to Main Phase 2.", "phase", pid)]
        if action in ("YGO_END_TURN", "YGO_END_PHASE"):
            return [_line(session, f"{player_name} ended their turn.", "turn_end", pid)]
        if action == "YGO_SET_MONSTER":
            return [_line(session, f"{player_name} set a monster.", "set", pid)]
        if action == "YGO_SET_SPELL_TRAP":
            return [_line(session, f"{player_name} set a card.", "set", pid)]
        if action == "YGO_NORMAL_SUMMON" and card_obj is not None and ygo_targets(card_obj.card_def):
            # A monster summoned by its own procedure goes to the opponent (Lava Golem).
            taker = next((name for p, name in session.player_names.items() if p != pid), "the opponent")
            return [_line(session, f"{player_name} gave {card_obj.name} to {taker}!", "summon", pid,
                          card_ids=[request.card_id])]
        if action in ("YGO_NORMAL_SUMMON", "YGO_FLIP_SUMMON"):
            how = "Flip" if action == "YGO_FLIP_SUMMON" else "Tribute" if action_dict.get("tribute_ids") else "Normal"
            card_name = card_obj.name if card_obj else "a monster"
            return [_line(session, f"{player_name} {how} Summoned {card_name}!", "summon", pid,
                          card_ids=[request.card_id])]
        if action == "YGO_ACTIVATE":
            card_name = card_obj.name if card_obj else "a card"
            whose = "'s effect" if action_dict["action_type"] == "activate_monster_effect" else ""
            return [_line(session, f"{player_name} activated {card_name}{whose}!", "activate", pid,
                          card_ids=[request.card_id])]
        if action == "YGO_CHANGE_POSITION":
            card_name = card_obj.name if card_obj else "a monster"
            return [_line(session, f"{player_name} changed {card_name}'s position.", "position", pid,
                          card_ids=[request.card_id])]
        if action in ("YGO_DECLARE_ATTACK", "YGO_DIRECT_ATTACK"):
            attacker_id = request.source_id or request.card_id
            attacker_obj = objects.get(attacker_id) if attacker_id else None
            attacker_name = attacker_obj.name if attacker_obj else "a monster"
            if action == "YGO_DIRECT_ATTACK":
                return [_line(session, f"{attacker_name} attacks directly!", "attack", pid, card_ids=[attacker_id])]
            target_id = request.targets[0][0] if request.targets and request.targets[0] else None
            target_obj = objects.get(target_id) if target_id else None
            target_name = target_obj.name if target_obj else "a monster"
            return [_line(session, f"{attacker_name} attacks {target_name}!", "attack", pid,
                          card_ids=[attacker_id, target_id])]
        return []

    def add_log(
        self,
        session: "GameSession",
        text: str,
        event_type: str,
        player: Optional[str] = None,
    ) -> None:
        """Add an entry to the Yu-Gi-Oh! game log (also the engine's callback
        for the bot's moves)."""
        session._game_log.append(_line(session, text, event_type, player))

    # --- Serialization ----------------------------------------------------

    def serialize_card(
        self,
        session: "GameSession",
        obj: Any,
        reveal: bool = True,
        **kwargs: Any,
    ) -> "CardData":
        """Serialize a Yu-Gi-Oh! game object to CardData with YGO-specific fields."""
        card_data = session._serialize_card(obj)

        # Face-down cards: hide info from opponent (including foil status,
        # which would otherwise leak that this set card is "the special one")
        is_face_down = getattr(obj.state, "face_down", False)
        if is_face_down and not reveal:
            card_data.name = "Set Card"
            card_data.text = ""
            card_data.face_down = True
            card_data.foil = False
            card_data.ygo_position = getattr(obj.state, "ygo_position", None)
            return card_data

        card_def = obj.card_def
        if card_def:
            card_data.level = getattr(card_def, "level", None)
            card_data.rank = getattr(card_def, "rank", None)
            card_data.link_rating = getattr(card_def, "link_rating", None)
            card_data.atk = getattr(card_def, "atk", None)
            card_data.def_val = getattr(card_def, "def_val", None)
            card_data.attribute = getattr(card_def, "attribute", None)
            card_data.ygo_monster_type = getattr(card_def, "ygo_monster_type", None)
            card_data.ygo_spell_type = getattr(card_def, "ygo_spell_type", None)
            card_data.ygo_trap_type = getattr(card_def, "ygo_trap_type", None)
            card_data.is_tuner = getattr(card_def, "is_tuner", False)
            card_data.image_url = getattr(card_def, "image_url", None)

        # Runtime state
        card_data.face_down = is_face_down
        card_data.ygo_position = getattr(obj.state, "ygo_position", None)
        overlay_units = getattr(obj.state, "overlay_units", None)
        if overlay_units:
            card_data.overlay_units = len(overlay_units)

        return card_data

    # --- Client state -----------------------------------------------------

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The 5 Monster and 5 Spell & Trap slots per seat, field spells, banished cards, Extra
        Deck sizes and the phase; the hand and graveyards with YGO fields; LP and the Normal
        Summon flag per seat; for a seated viewer, ``mode_state["ygo_cards"]``, what each of
        their cards asks the client to pick (``_card_picks``)."""
        monster_zones: dict = {}
        spell_trap_zones: dict = {}
        field_spells: dict = {}
        banished: dict = {}
        extra_deck_sizes: dict = {}
        for pid in game_state.players:
            reveal = pid == viewer_id
            monster_zones[pid] = self._slots(session, game_state, f"monster_zone_{pid}", reveal)
            spell_trap_zones[pid] = self._slots(session, game_state, f"spell_trap_zone_{pid}", reveal)

            fsz = game_state.zones.get(f"field_spell_zone_{pid}")
            if fsz and fsz.objects:
                obj = zone_entry(game_state, fsz.objects[0])
                field_spells[pid] = self.serialize_card(session, obj, reveal=True) if obj else None
            else:
                field_spells[pid] = None

            banished[pid] = []
            bz = game_state.zones.get(f"banished_{pid}")
            if bz:
                for oid in bz.objects:
                    obj = zone_entry(game_state, oid)
                    if obj:
                        banished[pid].append(self.serialize_card(session, obj, reveal=True))

            edz = game_state.zones.get(f"extra_deck_{pid}")
            extra_deck_sizes[pid] = len(edz.objects) if edz else 0

        ygo_phase = None
        turn_mgr = session.game.turn_manager
        if hasattr(turn_mgr, "ygo_turn_state"):
            ygo_phase = turn_mgr.ygo_turn_state.phase.name

        hand = []
        if viewer_id:
            hand = [self.serialize_card(session, obj, reveal=True) for obj in session.game.get_hand(viewer_id)]

        graveyard: dict = {}
        for pid in game_state.players:
            graveyard[pid] = []
            gy = game_state.zones.get(f"graveyard_{pid}")
            if gy:
                for oid in gy.objects:
                    obj = zone_entry(game_state, oid)
                    if obj:
                        graveyard[pid].append(self.serialize_card(session, obj, reveal=True))

        fields = {
            "monster_zones": monster_zones,
            "spell_trap_zones": spell_trap_zones,
            "field_spells": field_spells,
            "banished": banished,
            "extra_deck_sizes": extra_deck_sizes,
            "ygo_phase": ygo_phase,
            "hand": hand,
            "graveyard": graveyard,
            "player_fields": {
                pid: {"lp": player.lp, "normal_summon_used": player.normal_summon_used}
                for pid, player in game_state.players.items()
            },
        }
        if viewer_id in game_state.players:
            fields["mode_state"] = {"ygo_cards": _card_picks(session, game_state, viewer_id)}
        return fields

    def _slots(self, session: "GameSession", game_state: Any, zone_key: str, reveal: bool) -> list:
        """A slotted zone as its 5 slots of client cards, ``None`` for an empty one. The
        engine's list holds only the slots it has reached (``[]`` at the start), so a slot
        past its end is empty."""
        zone = game_state.zones.get(zone_key)
        entries = list(zone.objects) if zone else []
        slots = []
        for i in range(_SLOTS):
            obj = zone_entry(game_state, entries[i]) if i < len(entries) and entries[i] is not None else None
            slots.append(self.serialize_card(session, obj, reveal=reveal) if obj else None)
        return slots
