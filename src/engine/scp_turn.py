"""Turn driver for SCP: SECURE / CONTAIN / SUBVERT (asymmetric Foundation vs Insurgency).

Strict alternation, both draw 1 (spec §2/§11). The asymmetry lives in the cards and verbs,
not the turn shape. Notably there is NO end-of-turn breach tick — breach is not
self-inflicted in scp (unlike the original SCP engine); the only arbiter is check_scp_win.
"""

from __future__ import annotations

from typing import Optional

from .turn import TurnManager, Phase, Step
from .types import Event, EventType, GameState
from . import scp


class SCPTurnManager(TurnManager):
    def __init__(self, state: GameState):
        super().__init__(state)
        self.ai_players: set[str] = set()
        self.scp_ai_handler = None

    def set_ai_handler(self, handler) -> None:
        self.scp_ai_handler = handler

    def set_ai_player(self, player_id: str) -> None:
        self.ai_players.add(player_id)

    def _is_ai_player(self, player_id: Optional[str]) -> bool:
        return bool(player_id and player_id in self.ai_players)

    async def run_turn(self, player_id: str = None) -> list[Event]:
        events = self.begin_turn(player_id)
        active = self.turn_state.active_player_id
        if self._is_ai_player(active) and self.scp_ai_handler:
            ai_events = await self.scp_ai_handler.take_turn(active, self.state,
                                                            getattr(self.state, "_game", None))
            events.extend(ai_events or [])
        events.extend(self.finish_turn(active))
        return events

    def begin_turn(self, player_id: Optional[str] = None) -> list[Event]:
        """Start a turn: the active player, the turn number, AP reset, turn-start assets,
        TURN_START, the draw, and the action phase. ``player_id`` None takes the next in order."""
        events: list[Event] = []

        if player_id:
            self.turn_state.active_player_id = player_id
            if player_id in self.turn_order:
                self.current_player_index = self.turn_order.index(player_id)
        else:
            self.turn_state.active_player_id = self.turn_order[self.current_player_index]

        active = self.turn_state.active_player_id
        self.state.active_player = active
        self.state.priority_player = active
        self.turn_state.turn_number += 1
        self.state.turn_number = self.turn_state.turn_number
        self.turn_state.phase = Phase.BEGINNING
        self.turn_state.step = Step.UNTAP

        game = getattr(self.state, "_game", None)
        scp.ensure_scp_state(self.state, active)
        scp.reset_turn_resources(self.state, active)
        if game:
            events.extend(scp.fire_turn_start_assets(game, active))

        start = Event(type=EventType.TURN_START,
                      payload={"player": active, "turn_number": self.turn_state.turn_number})
        if self.pipeline:
            self.pipeline.emit(start)
        events.append(start)

        # Draw step
        self.turn_state.step = Step.DRAW
        if game:
            events.extend(scp.draw_cards(game, active, scp.DRAW_PER_TURN))

        # Action phase
        self.turn_state.phase = Phase.PRECOMBAT_MAIN
        self.turn_state.step = Step.MAIN
        phase_start = Event(type=EventType.PHASE_START,
                            payload={"phase": "scp_actions", "player": active})
        if self.pipeline:
            self.pipeline.emit(phase_start)
        events.append(phase_start)
        return events

    def finish_turn(self, player_id: str) -> list[Event]:
        """End ``player_id``'s turn: the hand limit (at random, for a hand still over it), the win
        check, TURN_END, and the next player in order."""
        events: list[Event] = []
        game = getattr(self.state, "_game", None)
        if game:
            events.extend(scp.discard_to_max(game, player_id))
            events.extend(scp.check_scp_win(game))

        end = Event(type=EventType.TURN_END,
                    payload={"player": player_id, "turn_number": self.turn_state.turn_number})
        if self.pipeline:
            self.pipeline.emit(end)
        events.append(end)

        self.state.priority_player = None
        if self.turn_order:
            self.current_player_index = (self.current_player_index + 1) % len(self.turn_order)
        return events
