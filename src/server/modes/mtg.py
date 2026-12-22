"""
Server-side MTG mode adapter + helpers.

Handles the MTG priority-based game loop. The MTG flow is unusual vs. the
other modes because it pushes actions through the engine's priority_system
rather than a dedicated turn manager. As a result:

- Action/human-input routing for MTG lives on `GameSession` itself (it's
  registered via `game.set_human_action_handler`).
- The LLM-bot helpers (decision-mode gating, prompt building, state
  summarizers) are MTG-specific but are invoked from `GameSession._get_ai_action`
  (the callback engine calls when an AI has priority). Rather than move them
  here and thread `session` through every call, we keep them on the session
  but this module owns the loop + adapter-level setup.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from src.server.bot_room import long_enough

from .base import ModeAdapter, fits_log_line, log_entry, pipeline_log_line

if TYPE_CHECKING:
    from src.server.models import GameLogEntry, PlayerActionRequest
    from src.server.session import GameSession


FACE_DOWN = "a face-down card"


def _seat(session: "GameSession", player_id: Optional[str]) -> str:
    return session.player_names.get(player_id, "A player") if player_id else "A player"


def _card(obj: Any) -> str:
    """A permanent's name, or "a face-down card" while it is face down."""
    from src.engine.face_down import is_face_down

    return FACE_DOWN if is_face_down(obj) else obj.name


def _fitted(text: str, shorter: str) -> str:
    """``text`` when it has at most 8 words (PLAN 3.2 rule 7), else ``shorter``."""
    return text if fits_log_line(text) else shorter


def _capital(text: str) -> str:
    return text[:1].upper() + text[1:]


class MTGModeAdapter(ModeAdapter):
    """MTG adapter: priority-based loop with PendingChoice support."""

    # --- Game log -----------------------------------------------------------
    def log_line(self, session: "GameSession", event: Any) -> Optional["GameLogEntry"]:
        """One line for each spell cast, land played, attack, block, damage,
        creature death, life change and loss (its cause named), for both seats. A prevented event did
        not happen and gets none; mana abilities, cost taps and counters get
        none. The number of a line is in its text, never in ``amount``.

        A face-up cast and a face-up creature's death use ``pipeline_log_line``,
        whose lines follow these rules; the other lines are Magic's own (its
        attack names the defender from ``defending_player``, a land alone is
        "played", and damage and life keep their number out of ``amount``)."""
        from src.engine.face_down import is_face_down
        from src.engine.types import CardType, EventStatus, EventType, ZoneType

        if event.status != EventStatus.RESOLVED:
            return None
        state = session.game.state
        payload = event.payload or {}
        kind = event.type.name.lower()

        if event.type in (EventType.CAST, EventType.SPELL_CAST):
            spell = state.objects.get(payload.get("spell_id") or payload.get("card_id") or event.source)
            if spell is None:
                return None
            caster = payload.get("caster") or payload.get("controller") or spell.controller
            if not is_face_down(spell):
                line = pipeline_log_line(session, event)
                if line is not None and fits_log_line(line.text):
                    return line
            text = _fitted(f"{_seat(session, caster)} cast {_card(spell)}.", f"{_capital(_card(spell))} was cast.")
            return log_entry(session, text, kind, caster, icon="cast", card_ids=[spell.id])

        if event.type in (EventType.ZONE_CHANGE, EventType.OBJECT_DESTROYED):
            obj = state.objects.get(payload.get("object_id"))
            if obj is None:
                return None
            moved = (payload.get("from_zone_type"), payload.get("to_zone_type"))
            if event.type == EventType.ZONE_CHANGE and moved == (ZoneType.HAND, ZoneType.BATTLEFIELD):
                if CardType.LAND not in obj.characteristics.types:
                    return None
                text = _fitted(f"{_seat(session, obj.controller)} played {obj.name}.", f"{obj.name} was played.")
                return log_entry(session, text, kind, obj.controller, icon="play", card_ids=[obj.id])
            dies = event.type == EventType.OBJECT_DESTROYED or moved == (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD)
            if not dies:
                return None
            if is_face_down(obj):
                return log_entry(session, "A face-down card died.", kind, obj.controller,
                                 icon="death", card_ids=[obj.id])
            return pipeline_log_line(session, event)

        if event.type == EventType.ATTACK_DECLARED:
            attacker = state.objects.get(payload.get("attacker_id"))
            if attacker is None:
                return None
            defender_id = payload.get("defending_player")
            walker = state.objects.get(defender_id) if defender_id not in state.players else None
            defender = _card(walker) if walker is not None else _seat(session, defender_id)
            text = _fitted(f"{_capital(_card(attacker))} attacked {defender}.", f"{_capital(_card(attacker))} attacked.")
            return log_entry(session, text, kind, payload.get("attacking_player") or attacker.controller,
                             icon="attack", card_ids=[attacker.id, walker.id if walker is not None else None])

        if event.type == EventType.BLOCK_DECLARED:
            blocker = state.objects.get(payload.get("blocker_id"))
            attacker = state.objects.get(payload.get("attacker_id"))
            if blocker is None or attacker is None:
                return None
            text = _fitted(f"{_capital(_card(blocker))} blocked {_card(attacker)}.", f"{_capital(_card(blocker))} blocked.")
            return log_entry(session, text, kind, blocker.controller, icon="block",
                             card_ids=[blocker.id, attacker.id])

        if event.type == EventType.DAMAGE:
            amount = payload.get("amount") or 0
            if amount <= 0:
                return None
            target_id = payload.get("target")
            target = None if target_id in state.players else state.objects.get(target_id)
            if target_id not in state.players and target is None:
                return None
            name = _seat(session, target_id) if target is None else _capital(_card(target))
            source = state.objects.get(payload.get("source") or event.source or "")
            text = _fitted(f"{name} took {amount} damage.", f"Damage dealt: {amount}.")
            return log_entry(session, text, kind, source.controller if source else None, icon="damage",
                             card_ids=[source.id if source else None, target.id if target else None])

        if event.type == EventType.LIFE_CHANGE:
            amount = payload.get("amount") or 0
            player = payload.get("player")
            if amount == 0 or player not in state.players:
                return None
            source = state.objects.get(event.source or "")
            verb, icon = ("gained", "heal") if amount > 0 else ("lost", "damage")
            text = _fitted(f"{_seat(session, player)} {verb} {abs(amount)} life.", f"Life {verb}: {abs(amount)}.")
            return log_entry(session, text, kind, player, icon=icon,
                             card_ids=[source.id if source else None])

        if event.type == EventType.PLAYER_LOSES:
            player = payload.get("player")
            if player not in state.players:
                return None
            name = _seat(session, player)
            reason = payload.get("reason")
            if reason == "empty library":
                text = f"{name} lost: no cards to draw."
            elif reason == "life":
                text = f"{name} lost at {state.players[player].life} life."
            else:
                text = f"{name} lost."
            return log_entry(session, _fitted(text, f"{name} lost."), kind, player, icon="death")

        return None

    async def setup_game(self, session: "GameSession") -> None:
        # MTG mode needs AI strategy layers precomputed before the first
        # priority decision so Hard/Ultra bots can use their deck+matchup plans.
        await session._prepare_ai_layers()
        # Ultra-AI seats are driven by an external Claude Code agent via the
        # REST /action endpoint. Detach them from the engine's AI registry so
        # the priority loop blocks on the human_action_handler (which the
        # /action endpoint resolves) instead of calling the heuristic adapter.
        session.detach_ultra_from_engine_ai_sets()

    async def run_game_loop(self, session: "GameSession") -> None:
        """MTG game loop - runs until human input needed or game ends."""
        while not session.is_finished:
            await session._process_ai_pending_choices()
            await session.game.turn_manager.run_turn()
            await session._process_ai_pending_choices()

            if session.game.is_game_over() or long_enough(session):
                session.is_finished = True
                session.winner_id = session.game.get_winner()
                break

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        # MTG's action flow is handled directly in `GameSession.handle_action`
        # (priority_system-based). This adapter method is not wired for MTG;
        # it is defined for protocol symmetry only.
        return False, "MTG actions are dispatched via GameSession directly"

    async def get_human_action(self, session, player_id, game_state):
        # MTG uses `session._get_human_action` registered on
        # `game.set_human_action_handler`, not a turn_manager callback.
        return await session._get_human_action(player_id, [])
