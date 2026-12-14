"""
Finance Turn Manager
=====================

Five-phase turn structure for the Finance TCG:

    PRE_MARKET     — Untap Traders, reset Liquidity, collect passive income,
                     clear summoning sickness
    RESEARCH       — Draw 1 card (or take fatigue damage if deck empty)
    TRADING_SESSION— Main step; declare attackers; declare blockers;
                     resolve combat damage
    SETTLEMENT     — Main step (play cards, activate abilities)
    MARKET_CLOSE   — End-step triggers; discard to 7; clear EOT effects;
                     Leverage-counter cost tick; check win condition

Every phase emits ``PHASE_START`` / ``PHASE_END`` events with payload
``{"phase": "<name>", "player": <id>}`` so card triggers can hook them.

The turn is data. ``fin_turn_state.step`` (a ``TurnStep``) says where the
turn resumes; between two decisions nothing else holds progress, so a fork
of the game is the whole game. ``_advance`` runs the automatic steps (turn
start, Pre-Market, Research, the Trading Session's start with the Dark Pool,
combat damage, a stack's resolution, Market Close, turn end) from that step
to the next decision. ``finance_actions`` is the one rules path over it:
``decision``, ``legal_actions`` and ``apply``. ``run_turn`` drives it for the
server and the legacy bots, asking each decision's seat and applying its
answer.

Cards are played in their controller's Trading Session and Settlement. An
Order can also be cast in response to an Order or Strategy the opponent casts
(the ``PRIORITY`` step); ``_order_refusal`` holds the rest of the Order
timing, and ``_price`` is what a play and a response both cost.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from enum import Enum, auto
from typing import Any, Optional

from .finance import (
    get_dark_pool,
    get_deriv_desk,
    remove_from_deriv_desk,
    reset_liquidity_for_turn,
    retire_fired_dark_pool_order,
    stage_dark_pool_order,
)
from .turn import TurnManager, Phase, Step
from .types import (
    CardType,
    Event,
    EventType,
    GameState,
    PendingChoice,
    ZoneType,
)

# A seat's main step ends after this many asks, whatever it answers; a bot
# that repeats a refused play spends them all.
_ACTION_LOOP_CAP = 200

# Choices in a row a person is asked before the engine goes on without an
# answer, as drain_pending_choices_for_ai caps a bot's.
_CHOICE_ROUNDS_CAP = 16

# Default hand limit (design doc: 7).
_DEFAULT_HAND_LIMIT = 7


_TYPE_NAMES = {
    CardType.FIN_TRADER: "Trader",
    CardType.FIN_ORDER: "Order",
    CardType.FIN_STRATEGY: "Strategy",
    CardType.FIN_ASSET: "Asset",
    CardType.FIN_STRUCTURE: "Structure",
    CardType.FIN_DERIVATIVE: "Derivative",
}


# What an activated ability's target may be (``ActivatedAbility.target_kind``),
# and the reason a person is given for any other target.
_ACTIVATION_TARGETS = {
    "trader_or_player": "Choose a Trader or an opponent",
    "trader": "Choose a Trader",
    "fin_trader": "Choose a Trader you control",
}


def _cost_and_type(obj) -> str:
    """A hand card's printed cost and type, for a choice option: "3 Liquidity · Trader"."""
    cost = sum(int(n) for n in re.findall(r"\{(\d+)\}", obj.characteristics.mana_cost or ""))
    kind = next((name for t, name in _TYPE_NAMES.items() if t in obj.characteristics.types), "Card")
    return f"{cost} Liquidity · {kind}"


def run_sync(coro):
    """The value of a coroutine that never suspends (the combat manager's
    methods await only their synchronous ``_emit``). Raises if it suspends,
    so the engine never starts an event loop and runs the same inside the
    server's running loop and in plain code."""
    try:
        coro.send(None)
    except StopIteration as done:
        return done.value
    coro.close()
    raise RuntimeError("a Finance engine step waited on something; it must run synchronously")


def _record_discards(choice: PendingChoice, selected: list, state: GameState) -> list[Event]:
    """The discard choice's handler: keeps the chosen ids on the choice for
    the Market Close step, which discards them."""
    choice.callback_data["picks"] = [s.get("id") if isinstance(s, dict) else s for s in selected]
    return []


# =============================================================================
# FinancePhase enum
# =============================================================================

class FinancePhase(Enum):
    PRE_MARKET      = auto()
    RESEARCH        = auto()
    TRADING_SESSION = auto()
    SETTLEMENT      = auto()
    MARKET_CLOSE    = auto()


class TurnStep(Enum):
    """Where the turn resumes. ``MAIN``, ``ATTACK``, ``BLOCK`` and
    ``PRIORITY`` wait on a seat; ``GAME_OVER`` and ``TURN_OVER`` are rests;
    every other step runs inside ``_advance``. A pending choice a seat
    outside ``ai_players`` owes pauses ``_advance`` before any step."""

    PRE_MARKET = auto()              # after TURN_START
    RESEARCH = auto()
    TRADING_SESSION_START = auto()   # PHASE_START: the Dark Pool fires
    DARK_POOL_RETIRE = auto()        # the fired Order goes to its owner's graveyard
    MAIN = auto()                    # the active seat's Trading Session or Settlement main step
    ATTACK = auto()                  # the active seat's attack
    BLOCK = auto()                   # the defender's blocks; then combat damage
    TRADING_SESSION_END = auto()
    SETTLEMENT_START = auto()
    SETTLEMENT_END = auto()
    MARKET_CLOSE_START = auto()
    DISCARD_ASK = auto()             # a seat outside ai_players over the limit is asked
    DISCARD = auto()                 # the discards to the hand limit
    MARKET_CLOSE_END = auto()        # then TURN_END
    TURN_OVER = auto()               # between turns: run_turn returns here
    PRIORITY = auto()                # a seat may respond to the stack's top
    RESOLVE = auto()                 # the stack resolves, top first
    PLAY_DONE = auto()               # the played card's stack is resolved
    GAME_OVER = auto()


_DECISION_STEPS = frozenset({TurnStep.MAIN, TurnStep.ATTACK, TurnStep.BLOCK, TurnStep.PRIORITY})


# =============================================================================
# FinanceTurnState dataclass
# =============================================================================

@dataclass
class FinanceTurnState:
    turn_number: int = 0
    active_player_id: Optional[str] = None
    phase: FinancePhase = FinancePhase.PRE_MARKET
    combat_blocks: dict[str, str] = field(default_factory=dict)  # attacker_id -> blocker_id
    attackers_declared: list[str] = field(default_factory=list)
    # Set while a person is asked to respond to the top of the FinanceStack;
    # the server draws the response prompt while it is set.
    pending_response_player: Optional[str] = None
    # Set while a person is asked for blocks; the server sends the block
    # prompt while it is set.
    awaiting_blocks_from: Optional[str] = None
    # Where the turn resumes; None until the first turn begins.
    step: Optional[TurnStep] = None
    # The seat that may respond to the stack's top now (PRIORITY).
    priority_player: Optional[str] = None
    # The Dark Pool Order staged when this Trading Session began.
    dark_pool_at_open: Optional[str] = None
    # The seat whose Order or Strategy is on the stack, and the step the
    # turn returns to once the stack is resolved.
    stack_player: Optional[str] = None
    after_stack: Optional[TurnStep] = None
    # The id of a pending choice the driver left unanswered (no handler, or
    # the person did not answer): the turn goes on past it, as it always has.
    left_choice: Optional[str] = None
    # The Market Close discard choice of a seat outside ai_players.
    discard_choice: Optional[PendingChoice] = None
    # The driver's asks in this main step (capped at _ACTION_LOOP_CAP).
    main_asks: int = 0


# =============================================================================
# FinanceTurnManager
# =============================================================================

class FinanceTurnManager(TurnManager):
    """
    Drives the five-phase Finance TCG turn.

    Constructor sets up AI-handler and combat-manager slots. After
    construction, wire the combat manager::

        turn_mgr.finance_combat_manager = FinanceCombatManager(state, pipeline)

    and register AI handlers::

        turn_mgr.set_ai_handler(player_id, adapter)
    """

    # ------------------------------------------------------------------
    # Construction
    # ------------------------------------------------------------------

    def __init__(self, state: GameState):
        super().__init__(state)
        self.fin_turn_state = FinanceTurnState()
        self.finance_ai_handlers: dict[str, Any] = {}
        self.ai_players: set[str] = set()
        self.human_action_handler = None   # async fn(player_id, state) -> action_dict
        # The answer to the last action dict human_action_handler returned:
        # (ok, reason), stored once the engine has taken or refused it, before
        # it runs anything that can wait on a person (SRV-2's contract).
        self.human_action_result: tuple[bool, str] | None = None
        # async fn(player_id, state) -> None: waits until the person answers
        # state.pending_choice. The server wires it; with none set, a person's
        # choice is left pending and the engine goes on.
        self.human_choice_handler = None
        self.action_log_handler = None     # sync fn(player_id, action_type, obj_or_payload)
        self.finance_combat_manager = None  # set after construction

        # MTG-style priority stack for FINA spells. Only Orders/Strategies push;
        # permanents bypass. Mirrored on state so card resolve_fns can reach it.
        from .finance_stack import FinanceStack
        self.fin_stack = FinanceStack()
        state.fin_stack = self.fin_stack

    # ------------------------------------------------------------------
    # AI handler registration
    # ------------------------------------------------------------------

    def set_ai_handler(self, player_id: str, adapter) -> None:
        """Register an AI adapter for the given player."""
        self.finance_ai_handlers[player_id] = adapter
        self.ai_players.add(player_id)

    def set_ai_player(self, player_id: str) -> None:
        """Mark a player as AI-controlled (without registering an adapter)."""
        self.ai_players.add(player_id)

    def _is_ai_player(self, player_id: Optional[str]) -> bool:
        return bool(player_id and player_id in self.ai_players)

    def _get_ai(self, player_id: str):
        return self.finance_ai_handlers.get(player_id)

    # ------------------------------------------------------------------
    # Pipeline accessor (mirrors DepthsTurnManager._emit_pipeline)
    # ------------------------------------------------------------------

    @property
    def _emit_pipeline(self):
        if self.pipeline is not None:
            return self.pipeline
        return getattr(self.state, "_pipeline", None)

    def _emit(self, event: Event) -> Event:
        if (pl := self._emit_pipeline):
            pl.emit(event)
        return event

    # ------------------------------------------------------------------
    # The driver: run_turn asks each decision's seat and applies its answer
    # ------------------------------------------------------------------

    async def run_turn(self, player_id: str = None) -> list[Event]:
        """Play one whole turn, for ``player_id`` or the next seat in order,
        and return the events it logged.

        The first call starts the game (``finance_actions.start``); a call
        after a turn ended begins the next; a call while a turn is in
        progress plays it on. Each decision goes to its seat (``_answer``)
        and through ``finance_actions``. It returns once the turn has ended
        (TURN_END emitted, the turn pointer advanced) and before the next
        begins, or when the game is over.
        """
        start = len(self.state.event_log)
        ts = self.fin_turn_state
        if ts.step in (None, TurnStep.TURN_OVER, TurnStep.GAME_OVER):
            if player_id is None:
                player_id = self.turn_order[self.current_player_index]
            self._begin_turn(player_id)
        self._advance(stop_at_turn_end=True)
        await self._drive()
        return self.state.event_log[start:]

    async def _drive(self) -> None:
        """Answer decisions until none is open: the turn has ended, the game
        is over, or (inside ``_play_card_action``) the play is done."""
        from .finance_actions import decision

        game = self.state._game
        chained = 0
        while (d := decision(game)) is not None:
            chained = chained + 1 if d.kind == "choice" else 0
            await self._answer(d, chained)

    async def _answer(self, d, chained: int) -> None:
        """Ask the seat that owes ``d`` and apply its answer.

        A legacy bot (in ``ai_players`` with an adapter) answers through
        ``finance_actions.legacy_answer``. A person answers through the
        server's ``human_action_handler`` (main, respond, block) and
        ``human_choice_handler`` (a choice); ``human_action_result`` holds the
        answer to each action dict. A seat with neither ends its main step,
        passes, blocks nothing and leaves a choice unanswered. A person's
        attack is the declaration they stored in the main step.

        Today's rules stay: a refused bot play is asked again (up to
        ``_ACTION_LOOP_CAP`` asks a main step); a refused response is a
        pass; a person's refused block is answered with its reason and asked
        again, and any action but a block at a block prompt is no blocks.
        """
        from . import finance_actions as A

        game = self.state._game
        ts = self.fin_turn_state
        seat = d.seat
        bot = self._get_ai(seat) if self._is_ai_player(seat) else None

        def take(action):
            return A._apply(game, action, stop_at_turn_end=True)

        if d.kind == "choice":
            # Only a seat outside ai_players owes a choice decision: a bot's
            # choices are answered as they are made (create_choice_and_resolve).
            choice = self.state.pending_choice
            if self.human_choice_handler is not None and chained <= _CHOICE_ROUNDS_CAP:
                await self.human_choice_handler(seat, self.state)
            if self.state.pending_choice is choice:
                ts.left_choice = choice.id
            self._advance(stop_at_turn_end=True)
            return

        if d.kind == "main":
            if ts.main_asks >= _ACTION_LOOP_CAP:
                take(A.FinAction("end", seat))
                return
            ts.main_asks += 1
            if bot is not None:
                take(A.legacy_answer(game, bot, d))  # a refused play changes nothing; asked again
            elif self.human_action_handler is not None:
                action = await self.human_action_handler(seat, self.state)
                if action is None:
                    take(A.FinAction("end", seat))
                    return
                result = take(A.from_request(seat, action))
                self.human_action_result = (result.ok, result.reason)
            else:
                take(A.FinAction("end", seat))
            return

        if d.kind == "attack":
            if bot is not None:
                take(A.legacy_answer(game, bot, d))
            else:
                take(A.FinAction("attack", seat, attackers=A.takeable_attackers(game, seat, ts.attackers_declared)))
            return

        if d.kind == "block":
            if bot is not None:
                answer = A.legacy_answer(game, bot, d)
                if not take(answer).ok:
                    # A bot's blocks the engine refuses: the ones it can take.
                    take(A.takeable_blocks(game, answer))
                return
            if seat in self.ai_players or self.human_action_handler is None:
                take(A.FinAction("block", seat))
                return
            for _ in range(_ACTION_LOOP_CAP):
                ts.awaiting_blocks_from = seat
                try:
                    action = await self.human_action_handler(seat, self.state)
                finally:
                    ts.awaiting_blocks_from = None
                requested = A.from_request(seat, action) if action else None
                if requested is None or requested.kind != "block":
                    self.human_action_result = (True, "")
                    take(A.FinAction("block", seat))
                    return
                result = take(requested)
                self.human_action_result = (result.ok, result.reason)
                if result.ok:
                    return
            take(A.FinAction("block", seat))
            return

        if d.kind == "respond":
            if bot is not None:
                if hasattr(bot, "choose_response_action"):
                    if not take(A.legacy_answer(game, bot, d)).ok:
                        take(A.FinAction("pass", seat))  # a refused response is a pass
                else:
                    take(A.FinAction("pass", seat))
                return
            if seat in self.ai_players or self.human_action_handler is None:
                take(A.FinAction("pass", seat))
                return
            ts.pending_response_player = seat
            try:
                action = await self.human_action_handler(seat, self.state)
            finally:
                ts.pending_response_player = None
            requested = A.from_request(seat, action) if action else None
            if requested is None or requested.kind != "respond" or not requested.card:
                # A pass, or anything other than a response, passes.
                self.human_action_result = (True, "")
                take(A.FinAction("pass", seat))
                return
            result = take(requested)
            self.human_action_result = (result.ok, result.reason)
            if not result.ok:
                # A response that cannot be cast is a pass, so a refusal
                # cannot loop. The window is not asked again.
                take(A.FinAction("pass", seat))
            return

        raise RuntimeError(f"no Finance seat answers a {d.kind} decision")

    # ------------------------------------------------------------------
    # The automatic steps
    # ------------------------------------------------------------------

    def _owed_choice(self) -> Optional[PendingChoice]:
        """The pending choice a seat outside ``ai_players`` owes now, unless
        the driver left it unanswered."""
        choice = self.state.pending_choice
        if choice is None or choice.player in self.ai_players or choice.id == self.fin_turn_state.left_choice:
            return None
        return choice

    def _advance(self, *, stop_at_turn_end: bool) -> None:
        """Run the automatic steps from ``fin_turn_state.step`` until a seat
        owes a decision, the game is over, or (with ``stop_at_turn_end``) the
        turn has ended. Without it, a turn's end runs on into the next turn's
        first decision."""
        ts = self.fin_turn_state
        while True:
            step = ts.step
            over = self._is_game_over()
            if step is None or step is TurnStep.GAME_OVER:
                return
            if not over and self._owed_choice() is not None:
                return
            if step is TurnStep.TURN_OVER:
                if stop_at_turn_end or over:
                    return
                self._begin_turn(self.turn_order[self.current_player_index])
                continue
            if step in _DECISION_STEPS:
                if not over:
                    return
                self._end_decision_at_game_over()
                continue
            self._STEPS[step](self)

    def _end_decision_at_game_over(self) -> None:
        """The game ended while a seat was to decide: finish as the turn
        always has. A main step ends its phase; a stack resolves."""
        ts = self.fin_turn_state
        if ts.step is TurnStep.PRIORITY:
            ts.priority_player = None
            ts.step = TurnStep.RESOLVE
        elif ts.step is TurnStep.MAIN and ts.phase == FinancePhase.SETTLEMENT:
            ts.step = TurnStep.SETTLEMENT_END
        elif ts.step is TurnStep.MAIN:
            self._emit_phase("trading_session", "end", ts.active_player_id)
            ts.step = TurnStep.GAME_OVER
        else:
            ts.step = TurnStep.TRADING_SESSION_END

    def _begin_turn(self, player_id: str) -> None:
        ts = self.fin_turn_state
        ts.active_player_id = player_id
        self.state.active_player = player_id
        if player_id in self.turn_order:
            self.current_player_index = self.turn_order.index(player_id)
        ts.turn_number += 1
        self.state.turn_number = ts.turn_number
        # Keep base TurnState in sync for interceptors that read it.
        self.turn_state.turn_number = ts.turn_number
        # Reset per-turn combat tracking.
        ts.attackers_declared = []
        ts.combat_blocks = {}
        self._turn_start()
        ts.step = TurnStep.PRE_MARKET

    def _step_pre_market(self) -> None:
        ts = self.fin_turn_state
        ts.phase = FinancePhase.PRE_MARKET
        self._pre_market(ts.active_player_id)
        ts.step = TurnStep.GAME_OVER if self._is_game_over() else TurnStep.RESEARCH

    def _step_research(self) -> None:
        ts = self.fin_turn_state
        ts.phase = FinancePhase.RESEARCH
        self._research(ts.active_player_id)
        ts.step = TurnStep.GAME_OVER if self._is_game_over() else TurnStep.TRADING_SESSION_START

    def _step_trading_session_start(self) -> None:
        # The Dark Pool fires at this phase start; its Order may ask its
        # controller for a target before anyone acts.
        ts = self.fin_turn_state
        ts.phase = FinancePhase.TRADING_SESSION
        ts.dark_pool_at_open = get_dark_pool(self.state)
        self._emit_phase("trading_session", "start", ts.active_player_id)
        ts.step = TurnStep.DARK_POOL_RETIRE

    def _step_dark_pool_retire(self) -> None:
        # The fired Order goes to its owner's graveyard, unless it staged
        # itself again.
        ts = self.fin_turn_state
        for ev in retire_fired_dark_pool_order(self.state, ts.dark_pool_at_open):
            self._emit(ev)
        ts.dark_pool_at_open = None
        self._open_main()

    def _open_main(self) -> None:
        ts = self.fin_turn_state
        ts.main_asks = 0
        ts.step = TurnStep.MAIN

    def _step_trading_session_end(self) -> None:
        ts = self.fin_turn_state
        self._check_game_over()
        self._emit_phase("trading_session", "end", ts.active_player_id)
        ts.step = TurnStep.GAME_OVER if self._is_game_over() else TurnStep.SETTLEMENT_START

    def _step_settlement_start(self) -> None:
        ts = self.fin_turn_state
        ts.phase = FinancePhase.SETTLEMENT
        self._emit_phase("settlement", "start", ts.active_player_id)
        self._open_main()

    def _step_settlement_end(self) -> None:
        ts = self.fin_turn_state
        self._check_game_over()
        self._emit_phase("settlement", "end", ts.active_player_id)
        ts.step = TurnStep.GAME_OVER if self._is_game_over() else TurnStep.MARKET_CLOSE_START

    def _step_market_close_start(self) -> None:
        # PHASE_START fires the Leverage tick and any "at the beginning of
        # your Market Close" interceptors.
        ts = self.fin_turn_state
        ts.phase = FinancePhase.MARKET_CLOSE
        self._emit_phase("market_close", "start", ts.active_player_id)
        ts.step = TurnStep.DISCARD_ASK

    def _step_discard_ask(self) -> None:
        # A seat outside ai_players over the hand limit chooses its discards;
        # a bot's are picked in the DISCARD step.
        ts = self.fin_turn_state
        pid = ts.active_player_id
        hand = self._get_hand(pid)
        if len(hand) > _DEFAULT_HAND_LIMIT and not self._is_ai_player(pid):
            ts.discard_choice = self._discard_choice(pid, hand)
        ts.step = TurnStep.DISCARD

    def _step_discard(self) -> None:
        # The chosen discards, then (a bot, or what a person left short) one
        # at a time by _choose_discard.
        ts = self.fin_turn_state
        pid = ts.active_player_id
        choice, ts.discard_choice = ts.discard_choice, None
        if choice is not None:
            if self.state.pending_choice is choice:
                self.state.pending_choice = None
            hand = self._get_hand(pid)
            in_hand = set(hand)
            count = len(hand) - _DEFAULT_HAND_LIMIT
            picks = [cid for cid in dict.fromkeys(choice.callback_data.get("picks", [])) if cid in in_hand]
            for card_id in picks[:count]:
                self._discard(pid, card_id)
        hand = self._get_hand(pid)
        while len(hand) > _DEFAULT_HAND_LIMIT:
            discard_id = self._choose_discard(pid, hand)
            if discard_id is None:
                break
            self._discard(pid, discard_id)
            hand = self._get_hand(pid)
        ts.step = TurnStep.MARKET_CLOSE_END

    def _step_market_close_end(self) -> None:
        ts = self.fin_turn_state
        # Clear end-of-turn PT modifiers on battlefield objects.
        self._sweep_eot_modifiers()
        # Final win-condition check.
        self._check_game_over()
        self._emit_phase("market_close", "end", ts.active_player_id)
        self._turn_end()
        self._advance_turn()
        ts.step = TurnStep.TURN_OVER

    def _step_resolve(self) -> None:
        # One stack item, top first. state.pending_choice is one slot: a
        # choice this item left is answered before the next resolves.
        item = self.fin_stack.pop()
        if item is None:
            self.fin_turn_state.step = TurnStep.PLAY_DONE
            return
        self._resolve_stack_item(item)

    def _step_play_done(self) -> None:
        ts = self.fin_turn_state
        player = self.state.players.get(ts.stack_player)
        if player is not None and hasattr(player, "cards_played_this_turn"):
            player.cards_played_this_turn += 1
        self._check_game_over()
        ts.step, ts.after_stack, ts.stack_player = ts.after_stack, None, None

    _STEPS = {
        TurnStep.PRE_MARKET: _step_pre_market,
        TurnStep.RESEARCH: _step_research,
        TurnStep.TRADING_SESSION_START: _step_trading_session_start,
        TurnStep.DARK_POOL_RETIRE: _step_dark_pool_retire,
        TurnStep.TRADING_SESSION_END: _step_trading_session_end,
        TurnStep.SETTLEMENT_START: _step_settlement_start,
        TurnStep.SETTLEMENT_END: _step_settlement_end,
        TurnStep.MARKET_CLOSE_START: _step_market_close_start,
        TurnStep.DISCARD_ASK: _step_discard_ask,
        TurnStep.DISCARD: _step_discard,
        TurnStep.MARKET_CLOSE_END: _step_market_close_end,
        TurnStep.RESOLVE: _step_resolve,
        TurnStep.PLAY_DONE: _step_play_done,
    }

    # ------------------------------------------------------------------
    # What an action does (finance_actions checks it first)
    # ------------------------------------------------------------------

    def _end_main(self) -> None:
        """The main step ends: the Trading Session goes to the attack (no
        attack with no opponent), Settlement to its end."""
        ts = self.fin_turn_state
        if ts.phase == FinancePhase.TRADING_SESSION:
            ts.step = TurnStep.ATTACK if self._get_opponent(ts.active_player_id) else TurnStep.TRADING_SESSION_END
        else:
            ts.step = TurnStep.SETTLEMENT_END

    def _attack(self, player_id: str, attackers: list[str]) -> None:
        """Declare ``attackers`` and Momentum Ignition's forced attackers;
        the fight is between the attackers the combat manager took, each once."""
        ts = self.fin_turn_state
        declared = list(attackers) + self.state.turn_data.get("fin_forced_attackers", [])
        events = run_sync(self.finance_combat_manager.declare_attackers(player_id, list(dict.fromkeys(declared))))
        ts.attackers_declared = list(dict.fromkeys(
            e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED
        ))
        self._check_game_over()
        if self._is_game_over() or not ts.attackers_declared:
            ts.step = TurnStep.TRADING_SESSION_END
        else:
            ts.step = TurnStep.BLOCK

    def _block(self, defender: str, blocks: dict[str, str]) -> None:
        """Declare ``blocks`` (attacker id -> blocker id), then combat damage."""
        ts = self.fin_turn_state
        combat = self.finance_combat_manager
        ts.combat_blocks = dict(blocks)
        run_sync(combat.declare_blockers(defender, blocks))
        self._check_game_over()
        if not self._is_game_over():
            run_sync(combat.resolve_combat_damage(ts.attackers_declared, blocks, defender))
            # Post-combat SBA: liquidate Traders with fatal damage.
            self._check_game_over()
        ts.step = TurnStep.TRADING_SESSION_END

    def _respond(self, player_id: str, card_id: str, targets: list, cost: int) -> None:
        """Cast a response ``_response_cost`` accepted; priority passes to
        the other seat."""
        self._cast_response_paid(player_id, card_id, targets, cost)
        self.fin_turn_state.priority_player = self._get_opponent(player_id) or player_id

    def _pass(self) -> None:
        """The seat with priority passes: the stack resolves."""
        ts = self.fin_turn_state
        ts.priority_player = None
        ts.step = TurnStep.RESOLVE

    def _activate(self, player_id: str, source_id: str, index: int, targets: list) -> None:
        """Use the ability ``_activation_refusal`` accepted: tap the source if
        its cost says so, pay the Liquidity, and resolve at once (no stack,
        no response window)."""
        from .activated import record_activation

        obj = self.state.objects[source_id]
        ability = obj.state.activated_abilities[index]
        if ability.requires_tap:
            self._emit(Event(type=EventType.TAP, payload={"object_id": source_id},
                             source=source_id, controller=player_id))
        self.state.players[player_id].mana_crystals_available -= self._activation_cost(ability)
        for ev in ability.effect_fn(obj, self.state, list(targets)) or []:
            self._emit(ev)
        record_activation(ability, self.state)
        if self._is_ai_player(player_id) and self.action_log_handler is not None:
            self.action_log_handler(player_id, "activate_ability", obj)
        self._check_game_over()

    # ------------------------------------------------------------------
    # Phase 1: PRE_MARKET
    # ------------------------------------------------------------------

    def _pre_market(self, player_id: str) -> None:
        """
        PRE_MARKET:
        - Reset Liquidity pool for the turn
        - Emit PHASE_START  (fires 'Monopoly Position' alternate-win check,
          leverage-income interceptors, etc.)
        - Untap all Traders belonging to player_id
        - Clear summoning sickness on player's Traders
        - Emit PHASE_END
        """
        # Refill before start-of-Pre-Market triggers so passive income granted
        # by Assets/Structures is not overwritten by the turn refill.
        reset_liquidity_for_turn(self.state, player_id)

        self._emit_phase("pre_market", "start", player_id)

        # Handle Short Sell returns: derivatives.py stores
        # state.turn_data["short_sell_return_{obj_id}"] = True when a Trader is exiled
        # via Short Selling.  Return it here with two +1/+1 counters.
        for key in list(self.state.turn_data.keys()):
            if key.startswith("short_sell_return_"):
                obj_id = key.replace("short_sell_return_", "")
                obj = self.state.objects.get(obj_id)
                if obj and obj.zone == ZoneType.EXILE and obj.owner == player_id:
                    # Determine counter count (default 1; Convexity Rider may set 2)
                    bonus_key = f"short_sell_bonus_counters_{obj_id}"
                    counter_count = int(self.state.turn_data.pop(bonus_key, 1))
                    del self.state.turn_data[key]
                    # Return to battlefield
                    self._emit(Event(
                        type=EventType.ZONE_CHANGE,
                        payload={
                            "object_id": obj_id,
                            "from_zone": "exile",
                            "to_zone": "battlefield",
                            "reason": "short_sell_return",
                        },
                    ))
                    # Apply +1/+1 counters via pipeline so _handle_counter_added
                    # updates state.counters — get_power() adds counters on top of
                    # characteristics.power, so we must NOT touch characteristics
                    # here or the Trader gets double the boost (bug #19).
                    self._emit(Event(
                        type=EventType.COUNTER_ADDED,
                        payload={
                            "object_id": obj_id,
                            "counter_type": "+1/+1",
                            "amount": counter_count,
                        },
                    ))
                else:
                    # Object not found or not in exile; clear the stale marker
                    del self.state.turn_data[key]
                    self.state.turn_data.pop(f"short_sell_bonus_counters_{obj_id}", None)

        # Untap all Traders (and other tapped permanents) controlled by player.
        # A frozen one (Bandwidth Predator) stays tapped through this one
        # Pre-Market, and is no longer frozen.
        battlefield = self.state.zones.get("battlefield")
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj is None or obj.controller != player_id:
                    continue
                if obj.state.frozen:
                    obj.state.frozen = False
                    continue
                if not getattr(obj.state, "tapped", False):
                    continue
                self._emit(Event(type=EventType.UNTAP, payload={"object_id": obj_id}))

        # Clear summoning sickness so Traders that survived from last turn
        # can now attack. Newly played Traders receive summoning_sickness=True
        # on ETB and lose it here on the owner's *next* Pre-Market.
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj is None or obj.controller != player_id:
                    continue
                if hasattr(obj.state, "summoning_sickness"):
                    obj.state.summoning_sickness = False
                # Also reset per-turn attack counter.
                if hasattr(obj.state, "attacks_this_turn"):
                    obj.state.attacks_this_turn = 0

        self._emit_phase("pre_market", "end", player_id)

    async def _run_pre_market(self, player_id: str) -> list[Event]:
        """``_pre_market`` for callers that await it (the wet-test harness)."""
        start = len(self.state.event_log)
        self._pre_market(player_id)
        return self.state.event_log[start:]

    # ------------------------------------------------------------------
    # Phase 2: RESEARCH
    # ------------------------------------------------------------------

    def _research(self, player_id: str) -> None:
        """
        RESEARCH:
        - Emit PHASE_START
        - Draw 1 card. If library is empty, take 1 fatigue damage.
        - Emit PHASE_END
        """
        self._emit_phase("research", "start", player_id)

        if self._get_library(player_id):
            self._draw(player_id)
        else:
            player = self.state.players.get(player_id)
            if player is not None:
                player.fatigue_damage = getattr(player, "fatigue_damage", 0) + 1
                self._fatigue(player_id, player.fatigue_damage)

        self._check_game_over()
        self._emit_phase("research", "end", player_id)

    async def _run_research(self, player_id: str) -> list[Event]:
        """``_research`` for callers that await it (the wet-test harness)."""
        start = len(self.state.event_log)
        self._research(player_id)
        return self.state.event_log[start:]

    # ------------------------------------------------------------------
    # Refusals (read-only: none changes state, emits or draws)
    # ------------------------------------------------------------------

    def _attack_refusal(self, player_id: str, attackers: list[str]) -> Optional[str]:
        """Why ``attackers`` cannot be declared now, or None. An empty attack is legal."""
        if self.fin_turn_state.phase != FinancePhase.TRADING_SESSION:
            return "Attacks are declared in the Trading Session"
        legal = set(self.finance_combat_manager.get_legal_attackers(player_id))
        for attacker_id in attackers:
            if attacker_id not in legal:
                return self._trader_refusal(attacker_id, player_id, attacking=True)
        return None

    def _block_refusal(self, defender: str, attackers: list[str], blocks: dict[str, str]) -> Optional[str]:
        """Why ``blocks`` (attacker id -> blocker id) cannot be declared, or None.

        Each attacker named is attacking in this combat, each blocker can
        block, and no blocker is named twice. No blocks is legal.
        """
        attacking = set(self.attacking_now(attackers))
        legal = set(self.finance_combat_manager.get_legal_blockers(defender, list(attackers)))
        used: set[str] = set()
        for attacker_id, blocker_id in blocks.items():
            if attacker_id not in attacking:
                return f"{self._name(attacker_id)} is not attacking"
            if blocker_id not in legal:
                return self._trader_refusal(blocker_id, defender, attacking=False)
            if blocker_id in used:
                return f"{self._name(blocker_id)} can block one attacker"
            used.add(blocker_id)
        return None

    def attacking_now(self, attackers: list[str]) -> list[str]:
        """The declared attackers that are on the battlefield and attacking."""
        battlefield = self.state.zones.get("battlefield")
        on_field = set(battlefield.objects) if battlefield else set()
        return [
            aid for aid in attackers
            if aid in on_field and getattr(self.state.objects[aid].state, "attacking", False)
        ]

    def _trader_refusal(self, object_id: str, player_id: str, *, attacking: bool) -> str:
        """Why the Trader ``object_id`` cannot attack (or block) for ``player_id``."""
        obj = self.state.objects.get(object_id)
        battlefield = self.state.zones.get("battlefield")
        if (
            obj is None
            or battlefield is None
            or object_id not in battlefield.objects
            or obj.controller != player_id
            or CardType.FIN_TRADER not in obj.characteristics.types
        ):
            return f"{self._name(object_id)} is not your Trader"
        if obj.state.tapped:
            return f"{obj.name} is tapped"
        if attacking and obj.state.summoning_sickness:
            return f"{obj.name} entered this turn"
        return f"{obj.name} cannot {'attack' if attacking else 'block'} this turn"

    def _activation_refusal(self, player_id: str, source_id: Optional[str], index: int,
                            targets: list) -> Optional[str]:
        """Why ``player_id`` cannot use ability ``index`` of ``source_id`` on
        ``targets`` now, in its main step, or None. Read-only.

        Design call (FIN-7): a Trader whose cost taps it waits until it has
        been its controller's since the turn began, as it does to attack; an
        Asset or Structure may tap the turn it enters.
        """
        obj = self.state.objects.get(source_id) if source_id else None
        battlefield = self.state.zones.get("battlefield")
        if obj is None or battlefield is None or source_id not in battlefield.objects or obj.controller != player_id:
            return f"{self._name(source_id)} is not yours"
        abilities = obj.state.activated_abilities or []
        if not 0 <= index < len(abilities):
            return f"{obj.name} has no such ability"
        ability = abilities[index]
        if (ability.sac_self or ability.discard_self or ability.exile_self or ability.counter_removal
                or ability.additional_cost_plan is not None):
            return f"{obj.name}'s cost cannot be paid in Finance"
        if ability.requires_tap and obj.state.tapped:
            return f"{obj.name} is tapped"
        if (ability.requires_tap and obj.state.summoning_sickness
                and CardType.FIN_TRADER in obj.characteristics.types):
            return f"{obj.name} entered this turn"
        cost = self._activation_cost(ability)
        available = self.state.players[player_id].mana_crystals_available
        if available < cost:
            return f"Need {cost} Liquidity, you have {available}"
        if ability.targets_required and not self._activation_target_ok(ability, player_id, targets):
            return _ACTIVATION_TARGETS.get(ability.target_kind, "Choose a target")
        return None

    @staticmethod
    def _activation_cost(ability) -> int:
        return ability.mana_cost.generic if ability.mana_cost is not None else 0

    def activation_targets(self, ability, player_id: str) -> list[str]:
        """Every target ``ability`` may take for ``player_id``: the opponent
        first (where a player may be one), then Traders on the battlefield."""
        kind = ability.target_kind
        out = [pid for pid in self.state.players if pid != player_id] if kind == "trader_or_player" else []
        battlefield = self.state.zones.get("battlefield")
        for oid in battlefield.objects if battlefield else ():
            obj = self.state.objects[oid]
            if CardType.FIN_TRADER in obj.characteristics.types and (kind != "fin_trader" or obj.controller == player_id):
                out.append(oid)
        return out

    def _activation_target_ok(self, ability, player_id: str, targets: list) -> bool:
        first = targets[0] if targets else None
        while isinstance(first, (list, tuple)):
            first = first[0] if first else None
        return first is not None and first in self.activation_targets(ability, player_id)

    def _name(self, object_id: Optional[str]) -> str:
        obj = self.state.objects.get(object_id) if object_id else None
        return obj.name if obj is not None else "That card"

    # ------------------------------------------------------------------
    # Card play
    # ------------------------------------------------------------------

    async def _play_card_action(
        self,
        player_id: str,
        card_id: str,
        targets: list,
    ) -> list[Event]:
        """Play ``card_id`` now, whatever the turn's step, and return the
        events it logged; a refused play returns no events and changes
        nothing (tests, the puzzle loader, the wet-test harness).

        An Order or Strategy's response window and resolution are asked of
        the seats as ``run_turn`` asks them; the turn then stands where it
        stood.
        """
        cost, refusal = self._play_cost(player_id, card_id)
        if refusal is not None:
            return []
        start = len(self.state.event_log)
        self._play_paid(player_id, card_id, targets, cost)
        self._advance(stop_at_turn_end=True)
        await self._drive_window()
        return self.state.event_log[start:]

    async def _drive_window(self) -> None:
        """Answer decisions while the stack a play opened is unresolved."""
        from .finance_actions import decision

        game = self.state._game
        ts = self.fin_turn_state
        chained = 0
        while ts.stack_player is not None and (d := decision(game)) is not None:
            chained = chained + 1 if d.kind == "choice" else 0
            await self._answer(d, chained)

    def _play_cost(self, player_id: str, card_id: Optional[str]) -> tuple[int, None] | tuple[None, str]:
        """The Liquidity a play costs, or why it is refused. Changes nothing.

        Checked in this order: the card exists and is in the player's hand,
        the Order timing allows it (``_order_refusal``), Liquidity covers its
        price (``_price``), a Dark Pool consumer finds a staged Order, and the
        card's ``cast_prerequisite`` holds.
        """
        obj = self.state.objects.get(card_id) if card_id else None
        if obj is None:
            return None, "Choose a card to play"

        player = self.state.players.get(player_id)
        if player is None:
            return None, "No such player"

        if not self._card_is_in_player_hand(player_id, card_id):
            return None, f"{obj.name} is not in your hand"

        # A play is made with the stack empty, so a counter has nothing to counter.
        refusal = self._order_refusal(player_id, obj, top=None)
        if refusal is not None:
            return None, refusal

        cost = self._price(player_id, obj)
        if player.mana_crystals_available < cost:
            return None, f"Need {cost} Liquidity, you have {player.mana_crystals_available}"

        # bug #13: Off-Exchange Position (and other DP-consumer cards) must
        # refuse to cast when no Dark Pool slot is populated. Check prerequisite
        # via card_def._dark_pool_consumer flag OR explicit cast_prerequisite hook.
        cd_pre = getattr(obj, "card_def", None)
        if cd_pre is not None:
            consumer = getattr(cd_pre, "_dark_pool_consumer", False)
            prereq_fn = getattr(cd_pre, "cast_prerequisite", None)
            if consumer and get_dark_pool(self.state) is None:
                return None, f"{obj.name} needs a staged Dark Pool Order"
            if callable(prereq_fn) and not prereq_fn(obj, self.state):
                return None, f"{obj.name} cannot be played now"

        return cost, None

    def _price(self, player_id: str, obj) -> int:
        """What ``obj`` costs ``player_id`` now, as a play or as a response.

        The printed cost, or the card's ``dynamic_cost``; then the player's
        cost modifiers; then the QUERY_COST reductions (Dark Flow Engine).
        A Dark Pool Order costs 0 while Lit-Market Decoy's
        ``fin_free_dark_pool_<player>`` is set this turn.
        """
        from .cost_query import get_effective_mana_cost
        from .mana import ManaCost

        card_def = obj.card_def
        if (
            card_def is not None
            and getattr(card_def, "_dark_pool", False)
            and self.state.turn_data.get(f"fin_free_dark_pool_{player_id}")
        ):
            return 0
        cost = sum(int(n) for n in re.findall(r"\{(\d+)\}", obj.characteristics.mana_cost or ""))
        if card_def is not None and getattr(card_def, "dynamic_cost", None):
            cost = card_def.dynamic_cost(obj, self.state)
        for mod in getattr(self.state.players[player_id], "cost_modifiers", []):
            if mod.get("amount"):
                cost = max(0, cost + mod["amount"])
        reduced = get_effective_mana_cost(obj, player_id, self.state, base_cost=ManaCost(generic=cost))
        return max(0, reduced.generic)

    def _order_refusal(self, player_id: str, obj, top) -> Optional[str]:
        """Why the Order timing refuses ``obj`` now, or None (PLAN §3.6).

        An Order is played in its controller's Trading Session or Settlement,
        or cast in response to the Order or Strategy on top of the stack
        (``top``, None for a play). Beyond that:
        - "opponent cannot play Orders" (Spoofing Algo, OTC Behemoth) refuses
          every Order of the locked player this turn;
        - a counter needs a card of the kind it counters on top of the stack;
        - Pre-Market Raid is cast only in response, in the opponent's
          Trading Session.
        """
        if CardType.FIN_ORDER not in obj.characteristics.types:
            return None
        locked_by = self.state.turn_data.get(f"fin_orders_locked_{player_id}")
        if locked_by:
            return f"{locked_by} stops your Orders until Market Close"
        if getattr(obj.card_def, "_opponents_trading_session_only", False) and (
            top is None
            or self.fin_turn_state.phase != FinancePhase.TRADING_SESSION
            or self.fin_turn_state.active_player_id == player_id
        ):
            return f"{obj.name} is cast in the opponent's Trading Session"
        counters = getattr(obj.card_def, "_counters", None)
        if counters:
            if top is None:
                return "Nothing to counter"
            top_obj = self.state.objects.get(top.card_id)
            if top_obj is None or not (top_obj.characteristics.types & counters):
                kinds = " or ".join(
                    _TYPE_NAMES[t] for t in (CardType.FIN_ORDER, CardType.FIN_STRATEGY) if t in counters
                )
                article = "an" if kinds.startswith("O") else "a"
                return f"{obj.name} counters {article} {kinds}"
        return None

    def _play_paid(self, player_id: str, card_id: str, targets: list, cost: int) -> None:
        """Play ``card_id``, which ``_play_cost`` accepted at ``cost``.

        A permanent enters and a Dark Pool Order stages at once. Any other
        Order or Strategy goes on the stack and opens the response window
        (the ``PRIORITY`` step, the opponent first); the turn returns to the
        step it was at once the stack is resolved (``PLAY_DONE``).
        """
        obj = self.state.objects[card_id]
        player = self.state.players[player_id]

        # Deduct Liquidity.
        player.mana_crystals_available -= cost

        # Emit FIN_PLAY_CARD marker event.
        # bug #15 (secondary): include both "player" and "controller" keys so
        # card-level filters (Hidden Accumulator) reading "controller" match.
        self._emit(Event(
            type=EventType.FIN_PLAY_CARD,
            payload={
                "card_id": card_id,
                "object_id": card_id,
                "player": player_id,
                "controller": player_id,
                "cost": cost,
                "targets": list(targets),
            },
            source=card_id,
        ))

        # Notify external observers (e.g. server market feed) when an AI
        # plays a card, so the human player can see it in the log.
        if self._is_ai_player(player_id) and self.action_log_handler is not None:
            self.action_log_handler(player_id, "play_card", obj)

        # Move card to battlefield (for Traders / Assets / Structures) or
        # graveyard (for Orders / Strategies) via ZONE_CHANGE.
        card_types = (
            obj.characteristics.types if obj.characteristics else set()
        )
        is_trader = CardType.FIN_TRADER in card_types
        is_derivative = CardType.FIN_DERIVATIVE in card_types

        # Permanents → Trading Floor (battlefield).
        is_permanent = (
            is_trader
            or is_derivative
            or CardType.FIN_ASSET in card_types
            or CardType.FIN_STRUCTURE in card_types
        )
        # One-shots → Liquidated (graveyard).
        is_oneshot = (
            CardType.FIN_ORDER in card_types or CardType.FIN_STRATEGY in card_types
        )

        if is_permanent:
            # Entering the battlefield makes the Trader summoning sick
            # (the zone handler), before its entry triggers, so an entry
            # trigger that readies it (All-In, Colocation Server) holds.
            self._emit(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    "object_id": card_id,
                    "from_zone": f"hand_{player_id}",
                    "from_zone_type": ZoneType.HAND,
                    "to_zone": "battlefield",
                    "to_zone_type": ZoneType.BATTLEFIELD,
                },
                source=card_id,
            ))

            # Auto-attach logic: wire the ATTACH event so stat interceptors fire.
            if is_derivative:
                # A Derivative just ETB'd — attach it to the best Trader.
                self._attach_derivative_to_trader(card_id, player_id)
            elif is_trader:
                # A Trader just ETB'd — attach any staged Derivatives from desk.
                self._attach_desk_derivatives_to_trader(card_id, player_id)

        elif is_oneshot:
            # A Dark Pool Order stages face-down in the shared slot instead of
            # going on the stack; it fires at the next Trading Session.
            card_def = getattr(obj, "card_def", None)
            if card_def and getattr(card_def, "_dark_pool", False):
                for ev in stage_dark_pool_order(self.state, card_id):
                    self._emit(ev)
                # Lit-Market Decoy's free Dark Pool Order is used.
                self.state.turn_data.pop(f"fin_free_dark_pool_{player_id}", None)
            else:
                self._cast_to_stack(player_id, obj, targets, cost)
                return

        # Track cards played this turn.
        if hasattr(player, "cards_played_this_turn"):
            player.cards_played_this_turn += 1

        self._check_game_over()

    def _cast_to_stack(self, player_id: str, obj, targets: list, cost: int) -> None:
        """Put a played Order or Strategy on the stack and open the window."""
        from .finance_stack import FinanceStackItem

        ts = self.fin_turn_state
        card_id = obj.id
        card_def = getattr(obj, "card_def", None)

        # The card leaves the hand for the stack.
        hand_zone = self.state.zones.get(f"hand_{player_id}")
        if hand_zone and card_id in hand_zone.objects:
            hand_zone.objects.remove(card_id)

        self.fin_stack.push(FinanceStackItem(
            card_id=card_id,
            controller=player_id,
            targets=list(targets),
            resolve_fn=getattr(card_def, "resolve", None) if card_def else None,
            is_response=False,
            cost_paid=cost,
        ))

        # FIN_CARD_CAST signals the frontend to play "order placed".
        self._emit(Event(
            type=EventType.FIN_CARD_CAST,
            payload={
                "card_id": card_id,
                "controller": player_id,
                "is_response": False,
                "stack_depth": self.fin_stack.depth(),
            },
            source=card_id,
            controller=player_id,
        ))
        if self.action_log_handler is not None:
            self.action_log_handler(player_id, "fin_card_cast", obj)

        ts.stack_player = player_id
        ts.after_stack = ts.step
        # The opponent may respond first; the stack resolves when a seat passes.
        ts.priority_player = self._get_opponent(player_id)
        ts.step = TurnStep.PRIORITY if ts.priority_player else TurnStep.RESOLVE

    # ------------------------------------------------------------------
    # Stack: responses and LIFO resolution
    # ------------------------------------------------------------------

    def _response_cost(self, player_id: str, card_id: str) -> tuple[int, None] | tuple[None, str]:
        """The Liquidity a responding Order costs (``_price``, as a play's),
        or why it cannot be cast now. Changes nothing."""
        obj = self.state.objects.get(card_id)
        if obj is None:
            return None, "Choose an Order to respond with"
        player = self.state.players.get(player_id)
        if player is None:
            return None, "No such player"

        if not self._card_is_in_player_hand(player_id, card_id):
            return None, f"{obj.name} is not in your hand"

        # Only Orders can be played as responses.
        card_types = obj.characteristics.types if obj.characteristics else set()
        if CardType.FIN_ORDER not in card_types:
            return None, f"{obj.name} is not an Order"

        # Dark Pool Orders stage face-down; they do not go on the stack.
        card_def = getattr(obj, "card_def", None)
        if card_def and getattr(card_def, "_dark_pool", False):
            return None, f"{obj.name} is a Dark Pool Order and cannot respond"

        refusal = self._order_refusal(player_id, obj, top=self.fin_stack.peek())
        if refusal is not None:
            return None, refusal

        cost = self._price(player_id, obj)
        if player.mana_crystals_available < cost:
            return None, f"Need {cost} Liquidity, you have {player.mana_crystals_available}"
        return cost, None

    def _cast_response_paid(self, player_id: str, card_id: str, targets: list, cost: int) -> None:
        """Cast ``card_id``, which ``_response_cost`` accepted at ``cost``."""
        from .finance_stack import FinanceStackItem

        obj = self.state.objects[card_id]
        player = self.state.players[player_id]
        card_def = getattr(obj, "card_def", None)

        # Pay the cost and remove from hand.
        player.mana_crystals_available -= cost
        hand_zone = self.state.zones.get(f"hand_{player_id}")
        if hand_zone and card_id in hand_zone.objects:
            hand_zone.objects.remove(card_id)

        # Emit FIN_PLAY_CARD marker (existing card filters expect this).
        self._emit(Event(
            type=EventType.FIN_PLAY_CARD,
            payload={
                "card_id": card_id,
                "object_id": card_id,
                "player": player_id,
                "controller": player_id,
                "cost": cost,
                "targets": list(targets),
            },
            source=card_id,
        ))

        if self._is_ai_player(player_id) and self.action_log_handler is not None:
            self.action_log_handler(player_id, "play_response", obj)

        # Push onto the stack.
        self.fin_stack.push(FinanceStackItem(
            card_id=card_id,
            controller=player_id,
            targets=list(targets),
            resolve_fn=getattr(card_def, "resolve", None) if card_def else None,
            is_response=True,
            cost_paid=cost,
        ))

        self._emit(Event(
            type=EventType.FIN_CARD_CAST,
            payload={
                "card_id": card_id,
                "controller": player_id,
                "is_response": True,
                "stack_depth": self.fin_stack.depth(),
            },
            source=card_id,
            controller=player_id,
        ))
        if self.action_log_handler is not None:
            self.action_log_handler(player_id, "fin_card_cast", obj)

        if hasattr(player, "cards_played_this_turn"):
            player.cards_played_this_turn += 1

    def _resolve_stack_item(self, item) -> None:
        """Resolve one stack item: its resolve, or FIN_CARD_COUNTERED if it
        was countered; then the card goes to its controller's graveyard."""
        card_id = item.card_id
        player_id = item.controller
        targets = list(item.targets)

        obj = self.state.objects.get(card_id)
        card_def = getattr(obj, "card_def", None) if obj else None

        if item.countered:
            self._emit(Event(
                type=EventType.FIN_CARD_COUNTERED,
                payload={
                    "card_id": card_id,
                    "controller": player_id,
                },
                source=card_id,
                controller=player_id,
            ))
            if self.action_log_handler is not None:
                self.action_log_handler(player_id, "fin_card_countered", obj)
        else:
            # Every Finance Order and Strategy resolves through card_def.resolve.
            resolve_fn = item.resolve_fn or (
                getattr(card_def, "resolve", None) if card_def else None
            )
            if callable(resolve_fn):
                target_id = None
                if targets:
                    first = targets[0]
                    if isinstance(first, list) and first:
                        target_id = first[0]
                    elif isinstance(first, str):
                        target_id = first
                try:
                    if (pl := self._emit_pipeline):
                        pl.sba_deferred = True
                    resolve_event = Event(
                        type=EventType.FIN_PLAY_CARD,
                        payload={
                            "controller": player_id,
                            "source_id": card_id,
                            "target_id": target_id,
                            "targets": list(targets),
                        },
                        source=card_id,
                        controller=player_id,
                    )
                    for ev in resolve_fn(resolve_event, self.state) or []:
                        self._emit(ev)
                finally:
                    if (pl := self._emit_pipeline):
                        pl.sba_deferred = False
                self._answer_sent_target(card_id, player_id, target_id)

            self._emit(Event(
                type=EventType.FIN_CARD_RESOLVED,
                payload={
                    "card_id": card_id,
                    "controller": player_id,
                },
                source=card_id,
                controller=player_id,
            ))
            if self.action_log_handler is not None:
                self.action_log_handler(player_id, "fin_card_resolved", obj)

        # Move card to graveyard regardless of countered state.
        self._emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                "object_id": card_id,
                # The card is no longer in hand by this point — it was
                # removed when it went onto the stack. We still emit the
                # ZONE_CHANGE so the pipeline runs cleanup interceptors.
                "from_zone": "stack",
                "from_zone_type": ZoneType.STACK,
                "to_zone": f"graveyard_{player_id}",
                "to_zone_type": ZoneType.GRAVEYARD,
            },
            source=card_id,
        ))

        self._check_game_over()

    def _answer_sent_target(self, card_id: str, player_id: str, target_id: Optional[str]) -> list[Event]:
        """Answer the target choice ``card_id``'s resolve left for its
        controller with the target sent with the play.

        Only a one-target choice from this card, and only when the sent
        target is one of its options; otherwise the choice stays for the
        person to answer. ``submit_choice`` emits the events it returns.
        """
        choice = self.state.pending_choice
        if (
            target_id is None
            or choice is None
            or choice.choice_type != "target"
            or choice.player != player_id
            or choice.source_id != card_id
            or choice.max_choices != 1
        ):
            return []
        options = {o.get("id") if isinstance(o, dict) else o for o in choice.options}
        if target_id not in options:
            return []
        _ok, _reason, answered = self.state._game.submit_choice(choice.id, player_id, [target_id])
        return answered

    # ------------------------------------------------------------------
    # Derivative attachment helpers
    # ------------------------------------------------------------------

    def _attach_derivative_to_trader(self, derivative_id: str, player_id: str) -> None:
        """After a Derivative enters the battlefield, auto-attach to the best
        available Trader (highest power, no summoning sickness).

        Emits a proper ATTACH event so ``_handle_attach`` in attach.py writes
        ``source.state.attached_to = target_id`` and the Derivative's
        QUERY_POWER / QUERY_TOUGHNESS interceptors become live.
        """
        bf = self.state.zones.get("battlefield")
        if not bf:
            return

        # Skip if the derivative is already attached.
        deriv_obj = self.state.objects.get(derivative_id)
        if deriv_obj and getattr(deriv_obj.state, "attached_to", None):
            return

        best_trader = None
        best_power = -1
        for oid in bf.objects:
            obj = self.state.objects.get(oid)
            if obj is None:
                continue
            if obj.controller != player_id:
                continue
            if CardType.FIN_TRADER not in obj.characteristics.types:
                continue
            # Prefer active (non-summoning-sick) Traders; still allow sick ones
            # as a fallback — the Derivative grants stats regardless.
            p = obj.characteristics.power or 0
            if p > best_power:
                best_power = p
                best_trader = obj

        if best_trader is None:
            return

        # Remove from staging desk; once attached the desk no longer tracks it.
        remove_from_deriv_desk(self.state, player_id, derivative_id)

        self._emit(Event(
            type=EventType.ATTACH,
            payload={
                "object_id": derivative_id,
                "target_id": best_trader.id,
            },
            source=derivative_id,
            controller=player_id,
        ))

    def _attach_desk_derivatives_to_trader(self, trader_id: str, player_id: str) -> None:
        """After a Trader enters the battlefield, attach any staged Derivatives
        from the player's Derivatives Desk to it.

        Emits one ATTACH event per Derivative and removes each from the desk.
        """
        desk = get_deriv_desk(self.state, player_id)
        for deriv_id in list(desk):
            deriv_obj = self.state.objects.get(deriv_id)
            if deriv_obj is None:
                continue
            # Only attach un-attached Derivatives.
            if getattr(deriv_obj.state, "attached_to", None):
                continue
            remove_from_deriv_desk(self.state, player_id, deriv_id)
            self._emit(Event(
                type=EventType.ATTACH,
                payload={
                    "object_id": deriv_id,
                    "target_id": trader_id,
                },
                source=deriv_id,
                controller=player_id,
            ))

    # ------------------------------------------------------------------
    # Cleanup helpers
    # ------------------------------------------------------------------

    def _sweep_eot_modifiers(self) -> None:
        """Remove PT modifiers, temporary abilities, and interceptors whose
        duration is end-of-turn. Mirrors the equivalent sweep in turn.py
        and depths_turn.py."""
        eot_aliases = {
            "end_of_turn", "until_end_of_turn", "until_eot", "eot",
            "next_end_step", "end_of_this_turn", "this_turn",
        }

        battlefield = self.state.zones.get("battlefield")
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj is None:
                    continue
                # Clear PT modifiers.
                if hasattr(obj.state, "pt_modifiers") and obj.state.pt_modifiers:
                    obj.state.pt_modifiers = [
                        m for m in obj.state.pt_modifiers
                        if str(m.get("duration", "")).strip().lower().replace(" ", "_")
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
                # Revert end-of-turn control changes.
                if hasattr(obj.state, "_restore_controller_eot"):
                    obj.controller = getattr(obj.state, "_restore_controller_eot")
                    delattr(obj.state, "_restore_controller_eot")

        # Sweep duration='end_of_turn' interceptors from state.interceptors.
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

        # Clear 'this_turn' cost modifiers.
        for player in self.state.players.values():
            mods = getattr(player, "cost_modifiers", None)
            if mods is not None:
                player.cost_modifiers = [
                    m for m in mods if m.get("duration") != "this_turn"
                ]

    # ------------------------------------------------------------------
    # Game-over / SBA
    # ------------------------------------------------------------------

    def _is_game_over(self) -> bool:
        """True if any player has_lost."""
        game = getattr(self.state, "_game", None)
        if game is not None and hasattr(game, "is_game_over"):
            try:
                return bool(game.is_game_over())
            except Exception:
                pass
        alive = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive) <= 1

    def _check_game_over(self) -> None:
        """Set has_lost on any player whose Capital Reserve reached 0, and
        emit PLAYER_LOSES + FIN_BANKRUPTCY events."""
        for player in list(self.state.players.values()):
            if player.has_lost:
                continue
            if player.life <= 0:
                player.has_lost = True
                self._emit(Event(
                    type=EventType.PLAYER_LOSES,
                    payload={"player": player.id, "reason": "bankruptcy"},
                ))
                self._emit(Event(
                    type=EventType.FIN_BANKRUPTCY,
                    payload={"player": player.id},
                ))

    # ------------------------------------------------------------------
    # Turn-pointer advancement
    # ------------------------------------------------------------------

    def _advance_turn(self) -> None:
        """Advance current_player_index to the next player in turn order."""
        if self.turn_order:
            self.current_player_index = (
                (self.current_player_index + 1) % len(self.turn_order)
            )

    # ------------------------------------------------------------------
    # Zone helpers
    # ------------------------------------------------------------------

    def _get_library(self, player_id: str) -> list[str]:
        """Return list of object IDs in player's library (deck)."""
        zone = self.state.zones.get(f"library_{player_id}")
        if zone is None:
            return []
        return list(zone.objects)

    def _get_hand(self, player_id: str) -> list[str]:
        """Return list of object IDs in player's hand."""
        zone = self.state.zones.get(f"hand_{player_id}")
        if zone is None:
            return []
        return list(zone.objects)

    def _card_is_in_player_hand(self, player_id: str, card_id: str) -> bool:
        """Return True only for cards owned/controlled by player_id in their hand."""
        obj = self.state.objects.get(card_id)
        if obj is None:
            return False
        if obj.owner != player_id or obj.controller != player_id:
            return False
        if obj.zone != ZoneType.HAND:
            return False
        return card_id in self._get_hand(player_id)

    def _get_opponent(self, player_id: str) -> Optional[str]:
        """Return the other player's ID."""
        for pid in self.turn_order:
            if pid != player_id:
                return pid
        for pid in self.state.players:
            if pid != player_id:
                return pid
        return None

    # ------------------------------------------------------------------
    # Card movement events
    # ------------------------------------------------------------------

    def _draw(self, player_id: str) -> None:
        """Emit DRAW; the pipeline's DRAW handler moves the card."""
        self._emit(Event(type=EventType.DRAW, payload={"player": player_id, "count": 1}))

    async def _draw_card(self, player_id: str) -> list[Event]:
        start = len(self.state.event_log)
        self._draw(player_id)
        return self.state.event_log[start:]

    def _discard(self, player_id: str, card_id: str) -> None:
        """Move card_id from hand to graveyard via ZONE_CHANGE (discard)."""
        self._emit(Event(
            type=EventType.DISCARD,
            payload={"player": player_id, "card_id": card_id},
            source=card_id,
        ))
        self._emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                "object_id": card_id,
                "from_zone": f"hand_{player_id}",
                "from_zone_type": ZoneType.HAND,
                "to_zone": f"graveyard_{player_id}",
                "to_zone_type": ZoneType.GRAVEYARD,
                "reason": "discard_hand_limit",
            },
            source=card_id,
        ))

    async def _discard_card(self, player_id: str, card_id: str) -> list[Event]:
        start = len(self.state.event_log)
        self._discard(player_id, card_id)
        return self.state.event_log[start:]

    def _fatigue(self, player_id: str, amount: int) -> None:
        """Emit FATIGUE_DAMAGE + a LIFE_CHANGE to apply damage."""
        self._emit(Event(type=EventType.FATIGUE_DAMAGE, payload={"player": player_id, "amount": amount}))
        # Apply Capital Reserve damage.
        self._emit(Event(type=EventType.LIFE_CHANGE, payload={"player": player_id, "amount": -amount}))

    # ------------------------------------------------------------------
    # Discard choice
    # ------------------------------------------------------------------

    def _choose_discard(self, player_id: str, hand: list[str]) -> Optional[str]:
        """Pick a card to discard: a bot's own pick, else the last card in hand."""
        if not hand:
            return None

        if self._is_ai_player(player_id):
            ai = self._get_ai(player_id)
            if ai is not None:
                result = ai.choose_discard(self.state, player_id, hand)
                if result is not None:
                    return result if isinstance(result, str) else None
        return hand[-1]

    def _discard_choice(self, player_id: str, hand: list[str]) -> PendingChoice:
        """Set the choice of which cards to discard down to the hand limit:
        exactly the excess, over the hand's cards. Its heuristic pick (a
        person's timeout) is the last cards in hand."""
        count = len(hand) - _DEFAULT_HAND_LIMIT
        choice = PendingChoice(
            choice_type="discard",
            player=player_id,
            prompt=f"Discard {count} down to {_DEFAULT_HAND_LIMIT}",
            options=[
                {"id": cid, "label": self.state.objects[cid].name,
                 "description": _cost_and_type(self.state.objects[cid])}
                for cid in hand
            ],
            source_id=player_id,
            min_choices=count,
            max_choices=count,
            callback_data={"handler": _record_discards, "heuristic_pick": hand[-count:]},
        )
        self.state.pending_choice = choice
        return choice

    async def _person_discards(self, player_id: str, hand: list[str]) -> list[str]:
        """Ask a person which cards to discard down to the hand limit.

        Sets the discard choice and awaits ``human_choice_handler`` (the
        recorder calls this). Returns the chosen ids still in hand; an
        unanswered or short choice returns fewer.
        """
        count = len(hand) - _DEFAULT_HAND_LIMIT
        choice = self._discard_choice(player_id, hand)
        if self.human_choice_handler is not None and not self._is_game_over():
            await self.human_choice_handler(player_id, self.state)
        if self.state.pending_choice is choice:
            self.state.pending_choice = None
        in_hand = set(self._get_hand(player_id))
        return [cid for cid in dict.fromkeys(choice.callback_data.get("picks", [])) if cid in in_hand][:count]

    # ------------------------------------------------------------------
    # Turn-start / turn-end events
    # These override the base TurnManager helpers so they use
    # fin_turn_state rather than the MTG turn_state.
    # ------------------------------------------------------------------

    def _turn_start(self) -> None:
        self._emit(Event(
            type=EventType.TURN_START,
            payload={
                "player": self.fin_turn_state.active_player_id,
                "turn_number": self.fin_turn_state.turn_number,
            },
        ))

    async def _emit_turn_start(self) -> list[Event]:
        start = len(self.state.event_log)
        self._turn_start()
        return self.state.event_log[start:]

    def _turn_end(self) -> None:
        self._emit(Event(
            type=EventType.TURN_END,
            payload={
                "player": self.fin_turn_state.active_player_id,
                "turn_number": self.fin_turn_state.turn_number,
            },
        ))
        # Clear per-turn scratchpad, but keep Finance-persistent keys
        # (Derivatives Desk staging, Dark Pool, structure counts) which
        # are conceptually part of the board state, not per-turn flags.
        #
        # Bug #6 fix: also preserve ``fin_alpha_struck_alone_<player>`` so
        # Tick Data Archive's "attacked alone last turn" pre-market trigger
        # can read the flag on the controller's NEXT turn. The lifecycle is:
        #   - turn N (P1's turn): P1 alpha-strikes solo → flag set True.
        #   - turn N _emit_turn_end: WITHOUT this fix the flag was wiped.
        #   - turn N+1 (P2's turn) _emit_turn_end: also wipes anything new.
        #   - turn N+2 (P1's turn) pre_market: TDA reads flag → draws card,
        #     then flips flag to False (consumed). Without the preservation,
        #     TDA only ever saw a stale-or-absent flag and never fired.
        if hasattr(self.state, "turn_data"):
            persistent = {
                k: v for k, v in self.state.turn_data.items()
                if k.startswith("finance_deriv_desk_")
                or k.startswith("finance_structure_count_")
                or k == "finance_dark_pool"
                or k.startswith("fin_alpha_struck_alone_")
                # Bug #31: ``fin_dp_played_<player>`` tracks game-wide Dark Pool
                # Order play count for cards like Liquidity Event whose payoff
                # scales with total DPs cast over the entire game (not per-turn).
                # Without preservation, the counter resets every turn and
                # Liquidity Event always saw 0 (or just THIS turn's plays).
                or k.startswith("fin_dp_played_")
                # FINM Buyback text is cumulative: "Each Nth Order or Strategy
                # you cast..." The per-card count must not reset at turn end.
                or k.startswith("finm_buyback_count_")
                # "this game" counts: Dark Pool Orders that triggered (Dark
                # Liquidity Surge, Rho Leverage Amplifier) and Arbitrage
                # triggers (Machine Learning Optimizer).
                or (k.startswith("fin_dp_triggered_") and not k.startswith("fin_dp_triggered_this_turn_"))
                or k.startswith("fin_arb_triggers_")
            }
            self.state.turn_data.clear()
            self.state.turn_data.update(persistent)

    async def _emit_turn_end(self) -> list[Event]:
        start = len(self.state.event_log)
        self._turn_end()
        return self.state.event_log[start:]

    # ------------------------------------------------------------------
    # Phase-event helper
    # ------------------------------------------------------------------

    def _emit_phase(self, phase: str, kind: str, player_id: str) -> list[Event]:
        """Emit PHASE_START or PHASE_END and return [event]."""
        ev_type = EventType.PHASE_START if kind == "start" else EventType.PHASE_END
        return [self._emit(Event(type=ev_type, payload={"phase": phase, "player": player_id}))]

    # ------------------------------------------------------------------
    # Properties for client compatibility
    # ------------------------------------------------------------------

    @property
    def turn_number(self) -> int:
        return self.fin_turn_state.turn_number

    @property
    def active_player(self) -> Optional[str]:
        return self.fin_turn_state.active_player_id

    @property
    def phase(self) -> Phase:
        """Map FinancePhase to MTG Phase for client compatibility."""
        _map = {
            FinancePhase.PRE_MARKET:      Phase.BEGINNING,
            FinancePhase.RESEARCH:        Phase.BEGINNING,
            FinancePhase.TRADING_SESSION: Phase.PRECOMBAT_MAIN,
            FinancePhase.SETTLEMENT:      Phase.POSTCOMBAT_MAIN,
            FinancePhase.MARKET_CLOSE:    Phase.ENDING,
        }
        return _map.get(self.fin_turn_state.phase, Phase.PRECOMBAT_MAIN)

    @property
    def step(self) -> Step:
        """Map FinancePhase to Step for client compatibility."""
        _map = {
            FinancePhase.PRE_MARKET:      Step.UNTAP,
            FinancePhase.RESEARCH:        Step.DRAW,
            FinancePhase.TRADING_SESSION: Step.MAIN,
            FinancePhase.SETTLEMENT:      Step.MAIN,
            FinancePhase.MARKET_CLOSE:    Step.END_STEP,
        }
        return _map.get(self.fin_turn_state.phase, Step.MAIN)
