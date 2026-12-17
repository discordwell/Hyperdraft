"""
Server-side Pokemon mode adapter.

Encapsulates the Pokemon game loop, human-action handling, action dispatch,
the game log's lines (written from the engine's events by ``pkm_log``), and
Pokemon-specific card serialization.
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, log_entry, zone_entry
from .pkm_log import pokemon_line, turn_at
from src.engine.pokemon_legal_actions import DISCARD_FIELD
from src.engine.types import ZoneType

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import CardData, PlayerActionRequest


def _seat_difficulty(session: "GameSession", seat: str, default: str) -> str:
    """The seat's own profile difficulty, else the session's, else ``default``."""
    profile = session.ai_profiles_by_player.get(seat) or {}
    difficulty = profile.get("difficulty") or session.ai_difficulty or default
    if hasattr(difficulty, "value"):
        difficulty = difficulty.value
    return str(difficulty).strip().lower()


class PokemonSeatBots:
    """The turn manager's ``pokemon_ai_handler``: one bot per seat.

    The turn manager asks the handler for a bot seat's turn, and every choice
    put to a bot seat (``src/engine/pokemon_choices.py``) reaches it through
    ``make_choice``; each call goes to that seat's bot. A seat with no bot
    raises: every caller asks only for a seat in ``turn_manager.ai_players``.
    """

    def __init__(self, bots: dict[str, Any]):
        self.bots = bots

    async def take_turn(self, player_id, state, game):
        return await self.bots[player_id].take_turn(player_id, state, game)

    def make_choice(self, player_id, choice, state):
        return self.bots[player_id].make_choice(player_id, choice, state)


# The zones the rules and the cards read as lists of ids.
_RULE_ZONES = frozenset({ZoneType.HAND, ZoneType.ACTIVE_SPOT, ZoneType.BENCH, ZoneType.STADIUM_ZONE,
                         ZoneType.LIBRARY, ZoneType.GRAVEYARD})


def _request_for(game_state: Any, payload: dict) -> dict:
    """The ``/action`` request that makes the engine move ``payload`` (the inverse of ``handle_action``)."""
    kind = payload["action_type"]
    request: dict = {"action_type": kind, "card_id": None, "source_id": None, "targets": []}
    if kind in ("PKM_PLAY_BASIC", "PKM_PLAY_ITEM", "PKM_PLAY_SUPPORTER", "PKM_PLAY_STADIUM"):
        request.update(action_type="PKM_PLAY_CARD", card_id=payload.get("card_id"))
    elif kind == "PKM_EVOLVE":
        request.update(card_id=payload.get("card_id"), source_id=payload.get("target_id"))
    elif kind == "PKM_ATTACH_ENERGY":
        request.update(card_id=payload.get("energy_id"),
                       targets=[[payload["target_id"]]] if payload.get("target_id") else [])
    elif kind in ("PKM_ATTACK", "PKM_RETREAT"):
        target = str(payload.get("attack_index", 0)) if kind == "PKM_ATTACK" else payload.get("bench_pokemon_id")
        request["targets"] = [[target] if target else []]
        if payload.get(DISCARD_FIELD):
            request["targets"].append(list(payload[DISCARD_FIELD]))
    elif kind == "PKM_USE_ABILITY":
        request["source_id"] = payload.get("pokemon_id")
    elif kind == "PKM_USE_STADIUM":
        stadium = game_state.zones.get("stadium_zone")
        card = zone_entry(game_state, stadium.objects[0]) if stadium and stadium.objects else None
        request.update(action_type="PKM_USE_ABILITY", source_id=card.id if card is not None else None)
    return request


class PokemonModeAdapter(ModeAdapter):
    """Pokemon adapter."""

    action_prefix = "PKM"
    timeout_action = "PKM_END_TURN"
    end_turn_actions = frozenset({"PKM_END_TURN"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.pokemon_adapter import PokemonAIAdapter

        # Detach ultra-AI seats so the Pokemon turn manager routes their turn
        # through human_action_handler (i.e. blocks waiting on /action); they
        # get no heuristic bot.
        session.detach_ultra_from_engine_ai_sets()

        turn_manager = session.game.turn_manager
        turn_manager.set_ai_handler(PokemonSeatBots({
            seat: PokemonAIAdapter(
                difficulty=_seat_difficulty(session, seat, PokemonAIAdapter.DEFAULT_DIFFICULTY))
            for seat in turn_manager.ai_players
        }))

        # Wire human action handler for Pokemon mode with humans OR ultra AIs.
        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            turn_manager.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid)
            )

        # A person chooses their opening Active and Bench. An Ultra seat opens
        # as before (first Basic Active, the rest benched), as Depths asks
        # only people to defend: it is not asked while it is not its turn.
        turn_manager.opening_choice_seats = set(session.human_players)

        # Setup game (shuffle, draw 7, mulligans, opening, prizes, coin flip)
        await session.game.turn_manager.setup_game()

    async def get_human_choice(self, session: "GameSession", player_id: str) -> None:
        """Wait until ``player_id`` answers the engine's pending choice.

        Registered as the turn manager's ``human_choice_handler``. The move
        that led here (a Trainer played, an End Turn whose next turn knocked
        out the Active) is done, so its request is released, and the
        ``/choice`` route answers the wait through ``session.handle_choice``.
        After ``HUMAN_ACTION_TIMEOUT_S`` the choice gets its default answer. A
        game that ends meanwhile (``finish_match`` cancels the wait) returns
        at once.
        """
        from src.engine.pokemon_choices import default_answer

        choice = session.game.get_pending_choice_for_player(player_id)
        if choice is None:
            return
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
            if session.game.state.pending_choice is choice:
                session.game.submit_choice(choice.id, player_id, default_answer(choice))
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
        """Handle a Pokemon-specific player action.

        A move sent while the player owes their own open choice is refused with
        that choice's prompt, before the engine is asked. ``targets[0]`` holds a
        move's target (the attack's index, the retreat's Benched Pokemon, an
        Energy's holder); ``targets[1]`` the Energy an attack or a retreat
        discards (``discard_energy_ids``). A ``PKM_USE_ABILITY`` whose source is
        the Stadium in play is the Stadium's use.
        """
        choice = session.game.get_pending_choice_for_player(request.player_id)
        if choice is not None:
            return False, f"Choose first: {choice.prompt}"
        active_player = session.game.get_active_player()
        if request.player_id != active_player:
            return False, "Not your turn"

        target_id = request.targets[0][0] if request.targets and request.targets[0] else None
        discards = list(request.targets[1]) if request.targets and len(request.targets) > 1 and request.targets[1] else None

        # Build Pokemon action dict matching pokemon_turn.py expectations
        action_dict: dict = {"action_type": request.action_type}

        if request.action_type == "PKM_PLAY_CARD":
            card_id = request.card_id
            if not card_id:
                return False, "PKM_PLAY_CARD requires card_id"

            card_obj = session.game.state.objects.get(card_id)
            if not card_obj:
                return False, "Card not found"

            from src.engine.types import CardType

            types = card_obj.characteristics.types
            if CardType.POKEMON in types:
                stage = card_obj.card_def.evolution_stage if card_obj.card_def else "Basic"
                if stage == "Basic":
                    action_dict = {"action_type": "PKM_PLAY_BASIC", "card_id": card_id}
                else:
                    action_dict = {"action_type": "PKM_EVOLVE", "card_id": card_id, "target_id": target_id}
            elif CardType.ITEM in types or CardType.POKEMON_TOOL in types:
                action_dict = {"action_type": "PKM_PLAY_ITEM", "card_id": card_id}
            elif CardType.SUPPORTER in types:
                action_dict = {"action_type": "PKM_PLAY_SUPPORTER", "card_id": card_id}
            elif CardType.STADIUM in types:
                action_dict = {"action_type": "PKM_PLAY_STADIUM", "card_id": card_id}
            elif CardType.ENERGY in types:
                action_dict = {"action_type": "PKM_ATTACH_ENERGY", "energy_id": card_id, "target_id": target_id}
            else:
                return False, "Unknown card type for PKM_PLAY_CARD"

        elif request.action_type == "PKM_ATTACH_ENERGY":
            action_dict = {
                "action_type": "PKM_ATTACH_ENERGY",
                "energy_id": request.card_id,
                "target_id": target_id,
            }

        elif request.action_type == "PKM_ATTACK":
            attack_index = int(target_id) if target_id else 0
            action_dict = {
                "action_type": "PKM_ATTACK",
                "attack_index": attack_index,
            }
            if discards:
                action_dict[DISCARD_FIELD] = discards

        elif request.action_type == "PKM_RETREAT":
            action_dict = {
                "action_type": "PKM_RETREAT",
                "bench_pokemon_id": target_id,
            }
            if discards:
                action_dict[DISCARD_FIELD] = discards

        elif request.action_type == "PKM_EVOLVE":
            action_dict = {
                "action_type": "PKM_EVOLVE",
                "card_id": request.card_id,
                "target_id": request.source_id or target_id,
            }

        elif request.action_type == "PKM_USE_ABILITY":
            stadium = session.game.state.zones.get("stadium_zone")
            if stadium is not None and request.source_id and request.source_id in stadium.objects:
                action_dict = {"action_type": "PKM_USE_STADIUM"}
            else:
                action_dict = {
                    "action_type": "PKM_USE_ABILITY",
                    "pokemon_id": request.source_id,
                }

        elif request.action_type == "PKM_END_TURN":
            action_dict = {"action_type": "PKM_END_TURN"}

        return await self.submit_human_action(session, request, action_dict)

    # --- Game log -----------------------------------------------------------

    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """The line for one engine event (``pkm_log.pokemon_line``), stamped
        with the turn it happened in: the session reads the log when it next
        builds a state, after the bot's whole turn."""
        log = session.game.state.event_log
        index = session._event_log_cursor - 1  # _drain_event_log has moved past this event
        if not (0 <= index < len(log) and log[index] is event):
            index = next((k for k in range(len(log) - 1, -1, -1) if log[k] is event), None)
            if index is None:
                return None
        line = pokemon_line(session.game.state, session.player_names, log, index)
        if line is None:
            return None
        entry = log_entry(session, line.text, line.event_type, line.player, icon=line.icon, card_ids=line.card_ids)
        entry.turn = turn_at(log, index)[0]
        return entry

    # --- Serialization ----------------------------------------------------

    def serialize_card(self, session: "GameSession", obj: Any, **kwargs: Any) -> "CardData":
        """Serialize a Pokemon game object to CardData with Pokemon-specific fields.

        ``types`` and ``subtypes`` are sorted: the session lists them in set order, which moves with
        PYTHONHASHSEED (a Trainer is TRAINER and ITEM), and a client state must not."""
        card_data = session._serialize_card(obj)
        card_data.types = sorted(card_data.types)
        card_data.subtypes = sorted(card_data.subtypes)

        # Add Pokemon-specific fields from card definition
        card_def = obj.card_def
        if card_def:
            card_data.hp = getattr(card_def, "hp", None)
            card_data.pokemon_type = getattr(card_def, "pokemon_type", None)
            card_data.evolution_stage = getattr(card_def, "evolution_stage", None)
            card_data.weakness_type = getattr(card_def, "weakness_type", None)
            card_data.resistance_type = getattr(card_def, "resistance_type", None)
            card_data.retreat_cost = getattr(card_def, "retreat_cost", 0)
            card_data.is_ex = getattr(card_def, "is_ex", False)
            card_data.prize_count = getattr(card_def, "prize_count", 1)
            card_data.image_url = getattr(card_def, "image_url", None)

            # Serialize attacks
            raw_attacks = getattr(card_def, "attacks", []) or []
            card_data.attacks = []
            for atk in raw_attacks:
                attack_data = {
                    "name": atk.get("name", "?"),
                    "damage": atk.get("damage", 0),
                    "text": atk.get("text", ""),
                    "cost": atk.get("cost", []),
                }
                card_data.attacks.append(attack_data)

            # Serialize ability
            ability = getattr(card_def, "ability", None)
            if ability:
                card_data.ability_name = ability.get("name")
                # A Stadium's use is its card's text (Artazon): sent once, as the text.
                if ability.get("text") != getattr(card_def, "text", None):
                    card_data.ability_text = ability.get("text")

        # Add runtime state from ObjectState
        state = obj.state if obj.state else None
        if state:
            card_data.damage_counters = getattr(state, "damage_counters", 0)
            card_data.status_conditions = list(getattr(state, "status_conditions", set()))

            # Attached energy: resolve energy type codes
            attached_ids = getattr(state, "attached_energy", []) or []
            energy_types = []
            for eid in attached_ids:
                energy_obj = session.game.state.objects.get(eid)
                if energy_obj and energy_obj.card_def:
                    energy_types.append(getattr(energy_obj.card_def, "pokemon_type", "C") or "C")
                else:
                    energy_types.append("C")
            card_data.attached_energy = energy_types

            # Attached tool
            tool_id = getattr(state, "attached_tool", None)
            if tool_id:
                tool_obj = session.game.state.objects.get(tool_id)
                if tool_obj:
                    card_data.attached_tool_name = tool_obj.name

        return card_data

    # --- Client state -----------------------------------------------------

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """Active spots, benches, the Stadium, and the hand with Pokemon fields."""
        active_pokemon: dict = {}
        bench: dict = {}
        for pid in game_state.players:
            active_zone = game_state.zones.get(f"active_spot_{pid}")
            if active_zone and active_zone.objects:
                obj = zone_entry(game_state, active_zone.objects[0])
                active_pokemon[pid] = self.serialize_card(session, obj) if obj else None
            else:
                active_pokemon[pid] = None

            bench[pid] = []
            bench_zone = game_state.zones.get(f"bench_{pid}")
            if bench_zone:
                for entry in bench_zone.objects:
                    obj = zone_entry(game_state, entry)
                    if obj:
                        bench[pid].append(self.serialize_card(session, obj))

        stadium_card = None
        stadium_zone = game_state.zones.get("stadium_zone")
        if stadium_zone and stadium_zone.objects:
            obj = zone_entry(game_state, stadium_zone.objects[0])
            stadium_card = self.serialize_card(session, obj) if obj else None

        hand = []
        if viewer_id:
            hand = [self.serialize_card(session, obj) for obj in session.game.get_hand(viewer_id)]

        return {
            "active_pokemon": active_pokemon,
            "bench": bench,
            "stadium_card": stadium_card,
            "hand": hand,
            "mode_state": {
                "actions": self._offers(session, game_state, viewer_id),
                "choice_cards": self._choice_cards(session, game_state, viewer_id),
            },
        }

    def _offers(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> list[dict]:
        """``offered_pokemon_actions`` for the viewer while the decision is theirs (their turn, no choice
        open, the game on), each with the ``request`` that sends it; else none."""
        from src.engine.pokemon_legal_actions import offered_pokemon_actions

        if (not viewer_id or session.is_finished or game_state.pending_choice is not None
                or session.game.get_active_player() != viewer_id or session.game.is_game_over()):
            return []
        # The rules and the cards read a zone as a list of ids, the engine's own shape. A zone holding an
        # object instead is one the serializer tolerates (zone_entry, the recorder's zone edges) and the
        # rules cannot read: such a state has no offers.
        if any(not isinstance(entry, str) for zone in game_state.zones.values()
               if zone.type in _RULE_ZONES for entry in zone.objects):
            return []
        offers = offered_pokemon_actions(session.game, viewer_id)
        for offer in offers:
            offer["request"] = _request_for(game_state, offer["payload"])
        return offers

    def _choice_cards(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """For the viewer's own open choice, each option that is a card, by option id, as ``serialize_card``
        makes it: a card in the deck a search offers, a discard, a Pokémon; a Rare Candy pair as its Stage 2.
        The searching seat may see what it searches; any other viewer gets nothing."""
        choice = game_state.pending_choice
        if not viewer_id or choice is None or choice.player != viewer_id:
            return {}
        cards: dict[str, Any] = {}
        for option in choice.options or []:
            option_id = option.get("id") if isinstance(option, dict) else option
            if not isinstance(option_id, str):
                continue
            card_id = option_id.rsplit("/", 1)[-1]  # "<basic>/<stage 2>": the card it evolves into
            obj = game_state.objects.get(card_id)
            if obj is not None and obj.card_def is not None:
                cards[option_id] = self.serialize_card(session, obj)
        return cards
