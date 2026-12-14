"""A person playing Finance is asked, and answered, by the engine itself.

Each session test plays a real match made by the match route, with a scripted
bot seat, and sends the board's requests through ``GameSession.handle_action``
and ``handle_choice``:

- a refused move answers with its reason, writes no log line, and the engine
  asks again; an accepted one answers ``(True, "")``;
- the block prompt reaches the board in ``mode_state``;
- a choice a person owes (a Dark Pool target, a target the play did not name,
  the discards at Market Close) pauses the engine until it is answered, and
  releases the request that led to it;
- a target sent with a targeted Order is the one it takes;
- a Dark Pool Order staged by one seat is not shown to the other.

The engine tests drive ``FinanceTurnManager`` directly.
"""

from __future__ import annotations

import asyncio
import contextlib
import random
import time

import pytest
from fastapi import BackgroundTasks

from src.cards.finance.fina import FINA_CARDS
from src.engine.finance import get_dark_pool, setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.finance_turn import FinancePhase, FinanceTurnManager
from src.engine.game import Game
from src.engine.queries import get_power
from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261213
TIMEOUT_S = 60.0
BOUND_S = 1.0


def _card(name: str, card_type: CardType, cost: str, power=None, toughness=None, **extra) -> CardDefinition:
    """A card with no text, so its numbers are printed."""
    return CardDefinition(
        name=name,
        mana_cost=cost,
        characteristics=Characteristics(types={card_type}, power=power, toughness=toughness, mana_cost=cost),
        domain="FINA",
        text="",
        **extra,
    )


def _trader(name: str, power: int, toughness: int, cost: str = "{2}") -> CardDefinition:
    return _card(name, CardType.FIN_TRADER, cost, power, toughness)


class Scripted:
    """A bot seat that plays the listed cards, attacks with the listed Traders,
    never blocks or responds, and records each call with ``watch``'s damage."""

    def __init__(self, plays=(), attack=(), watch=None):
        self.plays = list(plays)
        self.attack = list(attack)
        self.watch = watch
        self.calls: list[tuple[str, int | None]] = []

    def _called(self, site: str) -> None:
        self.calls.append((site, self.watch.state.damage if self.watch is not None else None))

    def choose_play_action(self, state, player_id):
        self._called("choose_play_action")
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0), "targets": []}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        self._called("choose_attackers")
        return list(self.attack)

    def choose_blockers(self, state, attacker_ids, player_id):
        return {}

    def choose_response_action(self, state, player_id, top):
        return None

    def choose_discard(self, state, player_id, hand):
        return hand[-1]


# --- A match made by the match route --------------------------------------


async def _new_match():
    random.seed(SEED)
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="finance", player_name="Human", ai_difficulty="medium",
        ),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    session.game.state.rng_seed = SEED
    return session, response.player_id, response.opponent_id


def _put(session, owner: str, card_def: CardDefinition, zone: ZoneType = ZoneType.BATTLEFIELD, *, sick=False):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = sick
    return obj


def _asked(session, pid: str) -> bool:
    future = session._pending_action_future
    return future is not None and not future.done() and session._pending_player_id == pid


def _my_turn_prompt(session, pid: str) -> bool:
    return _asked(session, pid) and session.game.get_active_player() == pid


def _choosing(session, pid: str) -> bool:
    future = session._pending_choice_future
    return future is not None and not future.done() and session._pending_choice_player_id == pid


async def _until(loop_task, check, what: str) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + TIMEOUT_S
    while not check():
        if loop_task.done():
            loop_task.result()
            raise AssertionError(f"the game loop ended before {what}")
        assert loop.time() < deadline, f"timed out waiting until {what}"
        await asyncio.sleep(0.005)


def _act(session, human: str, action_type: str, **fields):
    return session.handle_action(PlayerActionRequest(action_type=action_type, player_id=human, **fields))


def _play(setup, body):
    """Run ``body(session, human, bot, loop_task)`` against a live match.

    ``setup(session, human, bot)`` runs after ``start_game`` and before the
    game loop's first turn, which is the human's.
    """

    async def run():
        session, human, bot = await _new_match()
        set_up = asyncio.Event()

        async def loop():
            await session.start_game()
            setup(session, human, bot)
            set_up.set()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(loop())
        try:
            await _until(loop_task, set_up.is_set, "the match was set up")
            await body(session, human, bot, loop_task)
        finally:
            if not loop_task.done():
                loop_task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await loop_task

    asyncio.run(run())


def _idle_bot(session, human, bot):
    session.game.turn_manager.set_ai_handler(bot, Scripted())


async def _end_my_turn(session, human, loop_task):
    """From the human's Trading Session prompt: close the market, then end the turn."""
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
    ok, message = await _act(session, human, "FIN_END_TURN")
    assert ok, message
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
    return await _act(session, human, "FIN_END_TURN")


# === Step 1: the engine's answer, and a reason for every refusal ==========


def test_an_unaffordable_play_is_refused_with_its_reason_and_writes_no_line():
    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        state = session.game.state
        state.players[human].mana_crystals_available = 1
        dear = _put(session, human, _trader("Dear Desk", 2, 2, cost="{3}"), ZoneType.HAND)
        cheap = _put(session, human, _trader("Cheap Desk", 1, 1, cost="{1}"), ZoneType.HAND)
        log_at = len(session._game_log)

        answer = await _act(session, human, "FIN_PLAY_CARD", card_id=dear.id)

        assert answer == (False, "Need 3 Liquidity, you have 1")
        assert dear.id in state.zones[f"hand_{human}"].objects
        assert [e.text for e in session._game_log[log_at:] if "Dear Desk" in e.text] == []
        # The engine asks again, and the next move is taken.
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cheap.id) == (True, "")
        assert cheap.zone == ZoneType.BATTLEFIELD
        assert "Human played Cheap Desk." in [e.text for e in session._game_log[log_at:]]

    _play(_idle_bot, body)


def test_an_attack_with_a_trader_that_cannot_attack_is_refused_by_name():
    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        tm = session.game.turn_manager
        ready = _put(session, human, _trader("Ready Desk", 2, 2))
        sick = _put(session, human, _trader("Market Maker", 2, 4), sick=True)
        tapped = _put(session, human, _trader("Sleeper", 1, 3))
        tapped.state.tapped = True
        rival = _put(session, bot, _trader("Rival Desk", 2, 2))

        assert await _act(session, human, "FIN_DECLARE_ATTACKERS", attackers=[{"attacker_id": ready.id}]) == (True, "")
        for obj, why in ((sick, "Market Maker entered this turn"), (tapped, "Sleeper is tapped"),
                         (rival, "Rival Desk is not your Trader")):
            await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
            ok, reason = await _act(session, human, "FIN_DECLARE_ATTACKERS",
                                    attackers=[{"attacker_id": ready.id}, {"attacker_id": obj.id}])
            assert (ok, reason) == (False, why)
            # A refused declaration leaves the last accepted one.
            assert tm.fin_turn_state.attackers_declared == [ready.id]

    _play(_idle_bot, body)


def test_a_block_with_a_tapped_blocker_is_refused_and_asked_again():
    board: dict = {}

    def setup(session, human, bot):
        board["raider"] = _put(session, bot, _trader("Raider", 3, 5))
        board["wall"] = _put(session, human, _trader("Wall", 1, 5))
        board["sleeper"] = _put(session, human, _trader("Sleeper", 1, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[board["raider"].id]))

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block")
        raider, wall, sleeper = board["raider"], board["wall"], board["sleeper"]
        sleeper.state.tapped = True
        life_before = session.game.state.players[human].life

        refused = await _act(session, human, "FIN_DECLARE_BLOCKERS",
                             blockers=[{"attacker_id": raider.id, "blocker_id": sleeper.id}])
        assert refused == (False, "Sleeper is tapped")
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block again")
        assert session.game.turn_manager.fin_turn_state.phase == FinancePhase.TRADING_SESSION
        assert session.game.get_active_player() == bot

        accepted = await _act(session, human, "FIN_DECLARE_BLOCKERS",
                              blockers=[{"attacker_id": raider.id, "blocker_id": wall.id}])
        assert accepted == (True, "")
        assert session.game.state.players[human].life == life_before
        assert wall.state.damage == 3
        assert raider.state.damage == 1

    _play(setup, body)


def test_a_block_naming_one_attacker_twice_is_refused_by_the_server():
    board: dict = {}

    def setup(session, human, bot):
        board["raider"] = _put(session, bot, _trader("Raider", 3, 5))
        board["wall"] = _put(session, human, _trader("Wall", 1, 5))
        board["post"] = _put(session, human, _trader("Post", 1, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[board["raider"].id]))

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block")
        raider = board["raider"]
        ok, reason = await _act(session, human, "FIN_DECLARE_BLOCKERS", blockers=[
            {"attacker_id": raider.id, "blocker_id": board["wall"].id},
            {"attacker_id": raider.id, "blocker_id": board["post"].id},
        ])
        assert (ok, reason) == (False, "Raider can be blocked by one Trader")
        assert _asked(session, human), "the refused block reached the engine"

    _play(setup, body)


def test_end_turn_and_a_pass_answer_ok():
    resolved: list[str] = []
    board: dict = {}

    def setup(session, human, bot):
        order = _put(session, bot, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                         resolve=lambda event, state: resolved.append("resolved") or []),
                     ZoneType.HAND)
        board["order"] = order
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[order.id]))

    async def body(session, human, bot, loop_task):
        assert await _end_my_turn(session, human, loop_task) == (True, "")
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to respond")
        assert await _act(session, human, "FIN_PASS_RESPONSE") == (True, "")
        assert resolved == ["resolved"]

    _play(setup, body)


def test_the_response_window_opens_with_the_bots_order_on_the_stack():
    """A guard: it passes at the base too, once SRV-2 made a pass reach the mode."""
    resolved: list[str] = []
    board: dict = {}

    def setup(session, human, bot):
        order = _put(session, bot, _card("Quick Order", CardType.FIN_ORDER, "{0}",
                                         resolve=lambda event, state: resolved.append("resolved") or []),
                     ZoneType.HAND)
        board["order"] = order
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[order.id]))

    async def body(session, human, bot, loop_task):
        order = board["order"]
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to respond")

        state = session.get_client_state(human)
        assert [(i["card_id"], i["name"], i["controller"]) for i in state.finance_stack] == [
            (order.id, "Quick Order", bot)]
        assert state.finance_pending_response == {
            "prompted_player_id": human, "top_card_id": order.id,
            "top_card_name": "Quick Order", "top_controller": bot,
        }
        assert resolved == []
        ok, _ = await _act(session, human, "FIN_PASS_RESPONSE")
        assert ok
        assert resolved == ["resolved"]
        assert order.id in session.game.state.zones[f"graveyard_{bot}"].objects

    _play(setup, body)


# === Step 2: an exception in the human's handler surfaces =================


def test_an_error_in_the_human_handler_reaches_the_caller_of_run_turn():
    game = Game(mode="finance")
    a = game.add_player("Bot")
    b = game.add_player("Human")
    setup_finance_player(game, a)
    setup_finance_player(game, b)
    tm = FinanceTurnManager(game.state)
    game.turn_manager = tm
    tm.set_turn_order([a.id, b.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    order_def = _card("Quick Order", CardType.FIN_ORDER, "{0}", resolve=lambda event, state: [])
    order = game.create_object(name=order_def.name, owner_id=a.id, zone=ZoneType.HAND,
                               characteristics=order_def.characteristics, card_def=order_def)
    tm.set_ai_handler(a.id, Scripted(plays=[order.id]))
    asked: list[str] = []

    async def human_handler(player_id, state):
        asked.append(player_id)
        raise RuntimeError("boom")

    tm.human_action_handler = human_handler

    with pytest.raises(RuntimeError, match="boom"):
        asyncio.run(tm.run_turn(a.id))
    assert asked == [b.id]
    assert tm.fin_turn_state.pending_response_player is None


# === Step 3: the block prompt reaches the board ===========================


def test_the_block_prompt_reaches_the_board_in_mode_state():
    board: dict = {}

    def setup(session, human, bot):
        board["raider"] = _put(session, bot, _trader("Raider", 3, 5))
        board["wall"] = _put(session, human, _trader("Wall", 1, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[board["raider"].id]))

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block")

        prompt = {
            "phase": "declare_blockers", "attacking_player": bot, "defending_player": human,
            "attackers": [{"attacker_id": board["raider"].id}],
        }
        assert session.get_client_state(human).mode_state.get("finance_combat") == prompt
        assert session.get_client_state(bot).mode_state.get("finance_combat") == prompt

        assert await _act(session, human, "FIN_DECLARE_BLOCKERS") == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's next turn")
        assert "finance_combat" not in session.get_client_state(human).mode_state

    _play(setup, body)


# === Step 4: a choice a person owes pauses the engine ======================


def test_the_bots_turn_waits_on_the_humans_dark_pool_target():
    board: dict = {}

    def setup(session, human, bot):
        trader = _put(session, bot, _trader("Target Desk", 2, 5))
        board["trader"] = trader
        board["bot"] = Scripted(watch=trader)
        session.game.turn_manager.set_ai_handler(bot, board["bot"])

    async def body(session, human, bot, loop_task):
        trader, scripted = board["trader"], board["bot"]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        flash = _put(session, human, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
        ok, message = await _act(session, human, "FIN_PLAY_CARD", card_id=flash.id)
        assert ok, message
        assert get_dark_pool(session.game.state) == flash.id
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        ok, message = await _act(session, human, "FIN_END_TURN")
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")

        started = time.monotonic()
        ok, message = await _act(session, human, "FIN_END_TURN")
        elapsed = time.monotonic() - started
        assert ok, message
        assert elapsed < BOUND_S, f"FIN_END_TURN took {elapsed:.2f}s"

        choice = session.get_client_state(human).pending_choice
        assert choice is not None and choice.choice_type == "target"
        assert [o["id"] for o in choice.options] == [trader.id]
        assert scripted.calls == [], "the bot acted before the human chose"
        assert trader.state.damage == 0
        assert _choosing(session, human)

        ok, message, _ = await session.handle_choice(choice.id, human, [trader.id])
        assert ok, message
        await _until(loop_task, lambda: bool(scripted.calls), "the bot acted")
        assert trader.state.damage == 2
        assert scripted.calls[0] == ("choose_play_action", 2)

    _play(setup, body)


async def _stage_flash_then_end_turn(session, human, loop_task):
    """Stage the human's Dark Pool Flash Order, then end the turn; the engine
    then waits on its target at the start of the bot's Trading Session."""
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
    session.game.state.players[human].mana_crystals_available = 5
    flash = _put(session, human, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
    ok, message = await _act(session, human, "FIN_PLAY_CARD", card_id=flash.id)
    assert ok, message
    await _end_my_turn(session, human, loop_task)
    await _until(loop_task, lambda: _choosing(session, human), "the human was asked to choose")


def test_an_unanswered_choice_gets_its_heuristic_pick(monkeypatch):
    import src.server.modes.finance as finance_mode

    monkeypatch.setattr(finance_mode, "HUMAN_ACTION_TIMEOUT_S", 0.2)
    board: dict = {}

    def setup(session, human, bot):
        trader = _put(session, bot, _trader("Target Desk", 2, 5))
        board["trader"] = trader
        board["bot"] = Scripted(watch=trader)
        session.game.turn_manager.set_ai_handler(bot, board["bot"])

    async def body(session, human, bot, loop_task):
        await _stage_flash_then_end_turn(session, human, loop_task)
        await _until(loop_task, lambda: bool(board["bot"].calls), "the bot acted")
        assert board["bot"].calls[0] == ("choose_play_action", 2)
        assert session._pending_choice_future is None

    _play(setup, body)


def test_a_game_that_ends_during_the_choice_wait_ends_the_loop():
    def setup(session, human, bot):
        _put(session, bot, _trader("Target Desk", 2, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted())

    async def body(session, human, bot, loop_task):
        await _stage_flash_then_end_turn(session, human, loop_task)
        session.game.state.players[bot].has_lost = True
        session.finish_match()
        await asyncio.wait_for(loop_task, timeout=BOUND_S)
        assert session.is_finished and session.winner_id == human
        assert session._pending_choice_future is None

    _play(setup, body)


# === Step 5: a targeted Order takes the target sent with it ================


def test_quote_stuffing_burst_takes_the_target_sent_with_it():
    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        state = session.game.state
        state.players[human].mana_crystals_available = 5
        big = _put(session, human, _trader("Big Desk", 4, 4))
        small = _put(session, human, _trader("Small Desk", 1, 4))
        burst = _put(session, human, FINA_CARDS["Quote Stuffing Burst"], ZoneType.HAND)
        big_before, small_before = get_power(big, state), get_power(small, state)

        ok, message = await _act(session, human, "FIN_PLAY_CARD", card_id=burst.id, targets=[[small.id]])

        assert ok, message
        assert state.pending_choice is None
        assert not _choosing(session, human)
        assert get_power(small, state) == small_before + 3
        assert get_power(big, state) == big_before

    _play(_idle_bot, body)


def _engine_game():
    game = Game(mode="finance")
    p1 = game.add_player("Human")
    p2 = game.add_player("Other")
    for player in (p1, p2):
        setup_finance_player(game, player)
    p1.mana_crystals = p1.mana_crystals_available = 10
    return game, p1.id, p2.id


def _place(game, owner, card_def, zone=ZoneType.BATTLEFIELD):
    obj = game.create_object(name=card_def.name, owner_id=owner, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    obj.state.summoning_sickness = False
    return obj


def _power(game, obj):
    return get_power(obj, game.state)


def _leverage(game, obj):
    return obj.state.counters.get("leverage", 0)


def _destroyed(game, obj):
    return obj.zone != ZoneType.BATTLEFIELD


# card name, whose Traders it offers, (heuristic pick's power, the sent target's power),
# whether they attack, and what the effect changes.
# Pre-Market Raid is cast only in response, in the opponent's Trading Session
# (tests/test_finance_order_timing.py), so it is not played here.
TARGETED = [
    ("Sub-Penny Intercept", "theirs", (3, 3), True, _power),
    ("Cancel Order", "theirs", (3, 3), False,
     lambda game, obj: bool(game.state.turn_data.get(f"fin_cant_attack_{obj.id}"))),
    ("Quote Stuffing Burst", "mine", (4, 1), False, _power),
    ("Circuit Breaker Trip", "theirs", (6, 4), False, _destroyed),
    ("Pump-and-Dump", "mine", (4, 1), False, _leverage),
    ("Forced Liquidation", "theirs", (4, 1), False, _destroyed),
    ("Capital Structure Arb", "mine", (4, 1), False, _leverage),
]


@pytest.mark.parametrize("name,side,powers,attacking,effect", TARGETED, ids=[row[0] for row in TARGETED])
def test_a_targeted_card_takes_the_target_sent_with_it(name, side, powers, attacking, effect):
    game, me, them = _engine_game()
    owner = me if side == "mine" else them
    # Placed first, so it is the first candidate; it is also the stronger.
    picked = _place(game, owner, _trader("Picked", powers[0], 5))
    sent = _place(game, owner, _trader("Sent", powers[1], 5))
    for obj in (picked, sent):
        obj.state.attacking = attacking
    card = _place(game, me, FINA_CARDS[name], ZoneType.HAND)
    before = {obj.id: effect(game, obj) for obj in (picked, sent)}

    # The board this card resolves on offers both, and the one it picks by itself is not ``sent``.
    probe_game, probe = _engine_game_copy(game, card.id, me)
    choice = probe.pending_choice
    assert choice is not None and {o["id"] for o in choice.options} == {picked.id, sent.id}
    assert choice.callback_data["heuristic_pick"] == [picked.id]

    asyncio.run(game.turn_manager._play_card_action(me, card.id, [sent.id]))

    assert game.state.pending_choice is None
    assert effect(game, sent) != before[sent.id]
    assert effect(game, picked) == before[picked.id]


def _engine_game_copy(game, card_id, player_id):
    """Play ``card_id`` with no target on a fork, and return the fork and its state."""
    from src.ai.core.fork import fork

    copy = fork(game)
    asyncio.run(copy.turn_manager._play_card_action(player_id, card_id, []))
    return copy, copy.state


# === Step 6: the person chooses the discards ===============================


def test_the_human_chooses_the_discards_at_market_close():
    board: dict = {}

    def setup(session, human, bot):
        board["bot"] = Scripted()
        session.game.turn_manager.set_ai_handler(bot, board["bot"])

    async def body(session, human, bot, loop_task):
        state = session.game.state
        tm = session.game.turn_manager
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        ok, message = await _act(session, human, "FIN_END_TURN")
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
        hand_zone = state.zones[f"hand_{human}"]
        library = state.zones[f"library_{human}"]
        while len(hand_zone.objects) > 9:
            spare = hand_zone.objects.pop()
            state.objects[spare].zone = ZoneType.LIBRARY
            library.objects.append(spare)
        for i in range(9 - len(hand_zone.objects)):
            _put(session, human, _trader(f"Spare {i}", 1, 1, cost="{9}"), ZoneType.HAND)
        hand = list(hand_zone.objects)
        assert len(hand) == 9

        started = time.monotonic()
        ok, message = await _act(session, human, "FIN_END_TURN")
        elapsed = time.monotonic() - started
        assert ok, message
        assert elapsed < BOUND_S, f"FIN_END_TURN took {elapsed:.2f}s"

        choice = session.get_client_state(human).pending_choice
        assert choice is not None and choice.choice_type == "discard", "no discard was asked"
        assert (choice.min_choices, choice.max_choices) == (2, 2)
        assert [o["id"] for o in choice.options] == hand
        assert tm.fin_turn_state.active_player_id == human
        assert board["bot"].calls == []
        assert _choosing(session, human)

        gone = [hand[1], hand[4]]
        ok, message, _ = await session.handle_choice(choice.id, human, gone)
        assert ok, message
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's next turn")
        graveyard = state.zones[f"graveyard_{human}"].objects
        assert all(cid in graveyard for cid in gone)
        kept = [cid for cid in hand if cid not in gone]
        assert all(cid in hand_zone.objects for cid in kept)
        assert len(hand_zone.objects) == 8  # the 7 kept and this turn's draw

    _play(setup, body)


# === Step 7: the staged card stays hidden ===================================


def test_the_card_the_bot_stages_is_hidden_from_the_human():
    board: dict = {}

    def setup(session, human, bot):
        flash = _put(session, bot, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
        raider = _put(session, bot, _trader("Raider", 1, 5))
        session.game.state.players[bot].mana_crystals = 5
        board["flash"] = flash
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[flash.id], attack=[raider.id]))

    async def body(session, human, bot, loop_task):
        flash = board["flash"]
        await _end_my_turn(session, human, loop_task)
        # The bot staged, then attacked; the block prompt comes before the Dark Pool fires.
        await _until(loop_task, lambda: _asked(session, human), "the human was asked to block")
        assert get_dark_pool(session.game.state) == flash.id

        seen = session.get_client_state(human)
        assert seen.finance_dark_pool == "staged"
        dump = seen.model_dump_json()
        assert flash.id not in dump
        assert "Dark Pool Flash Order" not in dump
        bot_name = session.player_names[bot]
        assert f"{bot_name} staged a Dark Pool Order." in [e.text for e in seen.game_log]
        assert session.get_client_state(bot).finance_dark_pool == flash.id

    _play(setup, body)


def test_the_card_the_human_stages_is_hidden_from_the_bot_seat():
    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        flash = _put(session, human, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
        ok, message = await _act(session, human, "FIN_PLAY_CARD", card_id=flash.id)
        assert ok, message

        line = session._game_log[-1]
        assert (line.text, line.card_ids) == ("Human staged a Dark Pool Order.", [])
        assert session.get_client_state(bot).finance_dark_pool == "staged"
        assert session.get_client_state(human).finance_dark_pool == flash.id

    _play(_idle_bot, body)
