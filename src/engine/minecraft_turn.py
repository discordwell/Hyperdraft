"""
Minecraft TCG turn manager.

The alpha turn is intentionally direct: start/readiness, draw, main actions,
optional combat actions, end. There is no MTG priority loop.
"""

from __future__ import annotations

from typing import Optional

from .turn import TurnManager, Phase, Step
from .types import Event, EventType, GameState
from . import minecraft as mc


# A guard against an endless line of free moves: once a person has taken this
# many moves in a turn, every move but End Turn is refused. Refused moves do
# not count.
MAX_MOVES_PER_TURN = 200


def run_sync(coro):
    """The value of a coroutine that never suspends (the cleanup step of a
    Minecraft game never waits). Raises if it suspends, so a turn's start and
    end run the same inside the server's running loop and in plain code."""
    try:
        coro.send(None)
    except StopIteration as done:
        return done.value
    coro.close()
    raise RuntimeError("a Minecraft turn step waited on something; it must run synchronously")


class MinecraftTurnManager(TurnManager):
    def __init__(self, state: GameState):
        super().__init__(state)
        # Damage on Minecraft mobs and structures never heals, so the
        # end-of-turn cleanup must leave it in place.
        state.clear_damage_on_cleanup = False
        self.ai_players: set[str] = set()
        self.minecraft_ai_handler = None
        self.human_action_handler = None
        # ``(ok, message)`` of the last move taken from ``human_action_handler``,
        # stored before the next prompt; the server mode returns it.
        self.human_action_result: tuple[bool, str] | None = None

    def set_ai_handler(self, handler) -> None:
        self.minecraft_ai_handler = handler

    def set_ai_player(self, player_id: str) -> None:
        self.ai_players.add(player_id)

    def _is_ai_player(self, player_id: Optional[str]) -> bool:
        return bool(player_id and player_id in self.ai_players)

    async def run_turn(self, player_id: str = None) -> list[Event]:
        """One whole turn: ``begin_turn``, the bot's turn or the person's
        moves (with the block a declaration waits for), then ``end_turn``."""
        events = self.begin_turn(player_id)
        active = self.turn_state.active_player_id
        if self._is_ai_player(active) and self.minecraft_ai_handler:
            game = getattr(self.state, "_game", None)
            ai_events = await self.minecraft_ai_handler.take_turn(active, self.state, game)
            events.extend(ai_events or [])
            events.extend(await self._run_pending_block_prompt())
        elif self.human_action_handler:
            events.extend(await self._run_human_turn(active))
        events.extend(self.end_turn())
        return events

    def begin_turn(self, player_id: Optional[str] = None) -> list[Event]:
        """The start of a turn, up to its main phase: the active seat (the
        next in turn order, or ``player_id``), the turn number, the seat's
        mobs, biomes and flags reset, the start-of-turn bonuses, the day or
        night flip, the turn start, the draw, the main phase's start.
        Synchronous, so a fork plays into the next turn with no event loop."""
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

        mc.reset_for_turn(self.state, active)
        game = getattr(self.state, "_game", None)
        if game:
            events.extend(mc.apply_start_turn_bonuses(game, active))
        flip_event = mc.maybe_flip_day_night(self.state, active)
        if flip_event and self.pipeline:
            self.pipeline.emit(flip_event)
            events.append(flip_event)

        turn_start = Event(type=EventType.TURN_START, payload={"player": active, "turn_number": self.turn_state.turn_number})
        if self.pipeline:
            self.pipeline.emit(turn_start)
        events.append(turn_start)

        self.turn_state.step = Step.DRAW
        draw = Event(type=EventType.DRAW, payload={"player": active, "count": 1})
        if self.pipeline:
            self.pipeline.emit(draw)
        events.append(draw)

        self.turn_state.phase = Phase.PRECOMBAT_MAIN
        self.turn_state.step = Step.MAIN
        phase_start = Event(type=EventType.PHASE_START, payload={"phase": "minecraft_main", "player": active})
        if self.pipeline:
            self.pipeline.emit(phase_start)
        events.append(phase_start)
        return events

    def end_turn(self) -> list[Event]:
        """The end of the active seat's turn: the main phase's end, the
        cleanup ("until end of turn" changes end; damage stays), the turn's
        end, and the next seat in turn order. Synchronous."""
        events: list[Event] = []
        active = self.turn_state.active_player_id
        end = Event(type=EventType.PHASE_END, payload={"phase": "minecraft_main", "player": active})
        if self.pipeline:
            self.pipeline.emit(end)
        events.append(end)

        # "Until end of turn" P/T changes, abilities and interceptors end here.
        self.turn_state.phase = Phase.ENDING
        self.turn_state.step = Step.CLEANUP
        events.extend(run_sync(self._do_cleanup_step()))

        turn_end = Event(type=EventType.TURN_END, payload={"player": active, "turn_number": self.turn_state.turn_number})
        if self.pipeline:
            self.pipeline.emit(turn_end)
        events.append(turn_end)

        self.state.priority_player = None
        self.current_player_index = (self.current_player_index + 1) % len(self.turn_order)
        return events

    async def _run_human_turn(self, player_id: str) -> list[Event]:
        """A person's turn: ask for a move until End Turn (the prompt's
        timeout sends one), an empty answer, or the game's end. A refused move
        costs nothing; after ``MAX_MOVES_PER_TURN`` taken moves, every move
        but End Turn is refused."""
        events: list[Event] = []
        game = getattr(self.state, "_game", None)
        if not game:
            return events

        taken = 0
        while not game.is_game_over():
            action = await self.human_action_handler(player_id, self.state)
            if not action:
                break
            if action.get("action_type") == "MC_END_TURN":
                events.append(self.end_turn_marker(player_id))
                self.human_action_result = (True, "Turn ended")
                break
            if taken >= MAX_MOVES_PER_TURN:
                self.human_action_result = (False, "Move limit reached: end the turn")
                continue
            ok, message, action_events = await self.execute_action(player_id, action)
            self.human_action_result = (ok, message)
            if ok:
                taken += 1
                events.extend(action_events)
            game.check_state_based_actions()
            events.extend(mc.handle_avatar_deaths(game))
            events.extend(await self._run_pending_block_prompt())
        return events

    async def _run_pending_block_prompt(self) -> list[Event]:
        events: list[Event] = []
        combat = self.state.minecraft_combat or {}
        if combat.get("phase") != "declare_blockers":
            return events
        defender_id = combat.get("defending_player")
        game = getattr(self.state, "_game", None)
        if not defender_id or not game:
            return events

        if not self._is_ai_player(defender_id) and self.human_action_handler:
            # A refused block leaves the combat waiting; the next ask returns
            # the refusal to the request that sent it and asks again.
            while (self.state.minecraft_combat or {}).get("phase") == "declare_blockers" and not game.is_game_over():
                action = await self.human_action_handler(defender_id, self.state)
                if action and action.get("action_type") == "MC_DECLARE_BLOCKERS":
                    ok, message, action_events = await self.execute_action(defender_id, action)
                    self.human_action_result = (ok, message)
                    if ok:
                        events.extend(action_events)
                else:
                    ok, _message, action_events = mc.declare_blockers(game, defender_id, [])
                    if ok:
                        events.extend(action_events)
        elif self._is_ai_player(defender_id):
            attackers = combat.get("attackers") or []
            # Prefer the AI handler's choose_blockers so per-seat bias
            # presets ("never", "chump_anything") apply on defense.
            handler = self.minecraft_ai_handler
            choose = getattr(handler, "choose_blockers", None) if handler else None
            if callable(choose):
                block_map = choose(self.state, defender_id, attackers)
            else:
                block_map = mc.auto_blockers(self.state, defender_id, attackers)
            ok, _message, action_events = mc.resolve_combat(
                game,
                combat.get("attacking_player"),
                defender_id,
                attackers,
                block_map,
            )
            if ok:
                events.extend(action_events)
        return events

    def end_turn_marker(self, player_id: str) -> Event:
        """A seat's End Turn, as the log records it."""
        marker = Event(type=EventType.MC_END_TURN, payload={"player": player_id})
        if self.pipeline:
            self.pipeline.emit(marker)
        return marker

    async def execute_action(self, player_id: str, action: dict) -> tuple[bool, str, list[Event]]:
        game = getattr(self.state, "_game", None)
        if not game:
            return False, "Game not attached", []
        action_type = action.get("action_type")
        if action_type == "MC_PLAY_CARD":
            return mc.play_card(
                game,
                player_id,
                action.get("card_id"),
                cell=action.get("cell"),
                target_id=action.get("target_id"),
            )
        if action_type == "MC_ASSIGN_WORKER":
            return mc.mine_biome(
                game,
                player_id,
                int(action.get("biome_index", 0) or 0),
                actor_id=action.get("worker_id") or action.get("source_id"),
            )
        if action_type == "MC_AVATAR_ACTION":
            kind = action.get("kind") or "mine"
            if kind == "mine":
                return mc.mine_biome(game, player_id, int(action.get("biome_index", 0) or 0), avatar=True)
            if kind == "explore":
                return mc.explore_biome(game, player_id, int(action.get("biome_index", 0) or 0))
            if kind == "attack":
                return mc.avatar_attack(game, player_id, target_column=action.get("target_column"))
            return False, "Unknown avatar action", []
        if action_type == "MC_EXPLORE_BIOME":
            return mc.explore_biome(game, player_id, int(action.get("biome_index", 0) or 0))
        if action_type == "MC_DECLARE_ATTACKERS":
            return mc.declare_attackers(game, player_id, action.get("attackers") or [])
        if action_type == "MC_DECLARE_BLOCKERS":
            return mc.declare_blockers(game, player_id, action.get("blockers") or [])
        return False, "Unknown Minecraft action", []
