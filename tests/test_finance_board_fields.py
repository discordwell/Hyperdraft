"""What the Finance board is sent about the cards in play.

``mode_state`` carries, each key only while it applies:

- ``finance_attachments``: each attached Derivative's id mapped to its host
  Trader's id, for every viewer (attachment is public);
- ``finance_combat``: this turn's attack for both seats, ``"declared"`` from
  the attacker's declaration to the turn's end and ``"declare_blockers"``
  while the defender is asked to block;
- ``finance_hand``: each of the viewer's hand cards' price after reductions
  and the engine's reason it cannot be played now (None when it can);
- ``finance_attackers``: at the viewer's Trading Session decision, each of
  their Traders and why it cannot attack;
- ``finance_blockers``: while the viewer is asked to block, each of their
  Traders and why it cannot block;
- ``finance_abilities``: the activated abilities of the viewer's permanents;
- ``finance_end``: once the game is over, the winner and the cause.

Each test plays a real match made by the match route, with a scripted bot
seat (or the real bot, for the seeded response), and sends the board's
requests through ``GameSession.handle_action``.
"""

from __future__ import annotations

import asyncio
import contextlib
import random

from fastapi import BackgroundTasks

from src.cards.finance.fina import FINA_CARDS
from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes.base import ModeAdapter
from src.server.routes.match import concede_match, create_match
from src.server.session import session_manager

SEED = 20261214
TIMEOUT_S = 60.0


def _card(name: str, card_type: CardType, cost: str, power=None, toughness=None) -> CardDefinition:
    """A card with no text, so playing it does only what its type does."""
    return CardDefinition(
        name=name,
        mana_cost=cost,
        characteristics=Characteristics(types={card_type}, power=power, toughness=toughness, mana_cost=cost),
        domain="FINA",
        text="",
    )


class Scripted:
    """A bot seat that plays the listed cards, attacks with the listed
    Traders and does nothing else; ``on_turn`` runs at each of its plays."""

    def __init__(self, attack=(), plays=(), on_turn=None):
        self.attack = list(attack)
        self.plays = list(plays)
        self.on_turn = on_turn

    def choose_play_action(self, state, player_id):
        if self.on_turn is not None:
            self.on_turn()
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0), "targets": []}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return list(self.attack)

    def choose_blockers(self, state, attacker_ids, player_id):
        return {}

    def choose_response_action(self, state, player_id, top):
        return None

    def choose_discard(self, state, player_id, hand):
        return hand[-1]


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


def _put(session, owner: str, card_def: CardDefinition, zone: ZoneType = ZoneType.BATTLEFIELD):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def _asked(session, pid: str) -> bool:
    future = session._pending_action_future
    return future is not None and not future.done() and session._pending_player_id == pid


def _my_turn_prompt(session, pid: str) -> bool:
    return _asked(session, pid) and session.game.get_active_player() == pid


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
    """Run ``body(session, human, bot, loop_task)`` against a live match whose
    first turn is the human's; ``setup`` runs before that turn starts."""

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


def _attachments(session, viewer: str):
    return session.get_client_state(viewer).mode_state.get("finance_attachments")


def test_an_attached_derivative_is_sent_with_its_host_to_both_seats():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["trader"] = _put(session, human, _card("Host Desk", CardType.FIN_TRADER, "{1}", 2, 3))
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert _attachments(session, human) is None

        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")

        assert cards["deriv"].state.attached_to == cards["trader"].id
        sent = {cards["deriv"].id: cards["trader"].id}
        assert _attachments(session, human) == sent
        assert _attachments(session, bot) == sent

    _play(setup, body)


def test_a_derivative_waiting_on_the_desk_is_not_sent_until_a_trader_takes_it():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)
        cards["trader"] = _put(session, human, _card("Late Desk", CardType.FIN_TRADER, "{1}", 2, 3), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")

        # No Trader to host it: it waits on the Derivatives Desk, unattached.
        assert session.get_client_state(human).finance_turn_data[f"finance_deriv_desk_{human}"] == [cards["deriv"].id]
        assert _attachments(session, human) is None
        assert _attachments(session, bot) is None

        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["trader"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        assert _attachments(session, human) == {cards["deriv"].id: cards["trader"].id}

    _play(setup, body)


def test_the_block_prompt_and_the_attachments_are_sent_together():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 5))
        cards["wall"] = _put(session, human, _card("Wall", CardType.FIN_TRADER, "{2}", 1, 5))
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        # Close the market, then end the turn; the bot attacks with Raider.
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human) and session.game.get_active_player() == bot,
                     "the human was asked to block")

        for viewer in (human, bot):
            mode_state = session.get_client_state(viewer).mode_state
            assert mode_state["finance_combat"]["attackers"] == [{"attacker_id": cards["raider"].id}]
            assert mode_state["finance_attachments"] == {cards["deriv"].id: cards["wall"].id}

    _play(setup, body)


# --- What a card costs, and why it cannot be played -----------------------


def _mode_state(session, viewer: str) -> dict:
    return session.get_client_state(viewer).mode_state or {}


def test_a_dark_pool_order_a_reduction_makes_affordable_is_priced_after_it_and_playable():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["engine"] = _put(session, human, FINA_CARDS["Dark Flow Engine"])
        cards["order"] = _put(session, human, FINA_CARDS["Internalization Order"], ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        # Printed {3}; Dark Flow Engine takes {1} off; 2 Liquidity left.
        session.game.state.players[human].mana_crystals_available = 2
        order = cards["order"]
        assert order.characteristics.mana_cost == "{3}"
        assert _mode_state(session, human)["finance_hand"][order.id] == {"cost": 2, "reason": None}

        assert await _act(session, human, "FIN_PLAY_CARD", card_id=order.id) == (True, "")
        assert session.game.state.players[human].mana_crystals_available == 0

    _play(setup, body)


def test_a_card_the_engine_refuses_carries_the_engines_reason():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["dear"] = _put(session, human, _card("Dear Desk", CardType.FIN_TRADER, "{4}", 2, 2), ZoneType.HAND)
        cards["cheap"] = _put(session, human, _card("Cheap Desk", CardType.FIN_TRADER, "{1}", 1, 1), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 1
        hand = _mode_state(session, human)["finance_hand"]
        assert hand[cards["dear"].id] == {"cost": 4, "reason": "Need 4 Liquidity, you have 1"}
        assert hand[cards["cheap"].id] == {"cost": 1, "reason": None}
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["dear"].id) == (
            False, hand[cards["dear"].id]["reason"])

    _play(setup, body)


def test_a_choice_the_bot_left_open_does_not_hold_the_persons_turn():
    """A bot's library search (Dark Inventory Position) can stay in
    state.pending_choice while the engine asks the person to act; the
    person's hand is priced as at any main decision, as the engine plays it."""
    from src.engine.types import PendingChoice

    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["cheap"] = _put(session, human, _card("Cheap Desk", CardType.FIN_TRADER, "{1}", 1, 1), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 1
        session.game.state.pending_choice = PendingChoice(
            choice_type="library_search", player=bot, prompt="You may search your library", options=[], source_id="x",
        )
        assert _mode_state(session, human)["finance_hand"][cards["cheap"].id] == {"cost": 1, "reason": None}
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["cheap"].id) == (True, "")

    _play(setup, body)


def test_while_the_person_chooses_a_dark_pool_target_the_bots_turn_waits_on_them():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["flash"] = _put(session, human, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
        cards["target"] = _put(session, bot, _card("Bot Desk", CardType.FIN_TRADER, "{1}", 1, 3))
        cards["spare"] = _put(session, bot, _card("Spare Desk", CardType.FIN_TRADER, "{1}", 1, 1), ZoneType.HAND)

    def choosing(session, human):
        future = session._pending_choice_future
        return future is not None and not future.done() and session._pending_choice_player_id == human

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert (await _act(session, human, "FIN_PLAY_CARD", card_id=cards["flash"].id))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: choosing(session, human), "the human chooses the Dark Pool's target")
        bot_view = _mode_state(session, bot)
        assert {e["reason"] for e in bot_view["finance_hand"].values()} == {"Wait for Human"}
        assert "finance_attackers" not in bot_view
        assert {e["reason"] for e in _mode_state(session, human)["finance_hand"].values()} <= {"Finish your choice first"}

    _play(setup, body)


def test_on_the_bots_turn_the_persons_hand_says_why_and_the_bots_hand_is_not_priced():
    cards: dict = {}
    seen: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 5))
        cards["mine"] = _put(session, human, _card("Cheap Desk", CardType.FIN_TRADER, "{1}", 1, 1), ZoneType.HAND)

        def look():
            seen.setdefault("bot_turn", _mode_state(session, human))

        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id], on_turn=look))

    async def body(session, human, bot, loop_task):
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human) and session.game.get_active_player() == bot,
                     "the human was asked to block")
        human_hand = set(session.game.state.zones[f"hand_{human}"].objects)
        bot_hand = set(session.game.state.zones[f"hand_{bot}"].objects)
        assert set(seen["bot_turn"]["finance_hand"]) == human_hand
        assert {e["reason"] for e in seen["bot_turn"]["finance_hand"].values()} == {"Not your turn"}
        at_block = _mode_state(session, human)["finance_hand"]
        assert set(at_block) == human_hand and not set(at_block) & bot_hand
        assert {e["reason"] for e in at_block.values()} == {"Choose your blocks first"}
        assert "finance_attackers" not in _mode_state(session, human)

    _play(setup, body)


async def _act_when_asked(session, human, loop_task, action_type, **fields):
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
    return await _act(session, human, action_type, **fields)


def _plain_order(name: str):
    from src.cards.finance.fina.factories import make_order

    return make_order(name, "{1}", text="", rarity="common", resolve=lambda event, state: [])


def _shelve(session, owner: str, count: int) -> None:
    """Put ``count`` opening-hand cards back on the library, so cards a test
    adds leave the hand under its limit at Market Close."""
    hand, library = session.game.state.zones[f"hand_{owner}"], session.game.state.zones[f"library_{owner}"]
    for card_id in hand.objects[:count]:
        hand.objects.remove(card_id)
        library.objects.append(card_id)
        session.game.state.objects[card_id].zone = ZoneType.LIBRARY


def test_in_a_response_window_an_order_is_priced_as_a_response():
    cards: dict = {}

    def setup(session, human, bot):
        _shelve(session, human, 2)
        cards["burst"] = _put(session, bot, _plain_order("Bot Order"), ZoneType.HAND)
        cards["counter"] = _put(session, human, FINA_CARDS["Execution Glitch"], ZoneType.HAND)
        cards["desk"] = _put(session, human, _card("Cheap Desk", CardType.FIN_TRADER, "{1}", 1, 1), ZoneType.HAND)
        cards["bot_desk"] = _put(session, bot, _card("Bot Desk", CardType.FIN_TRADER, "{1}", 1, 1))
        session.game.state.players[bot].mana_crystals = 5
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[cards["burst"].id]))

    async def body(session, human, bot, loop_task):
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: session.game.turn_manager.fin_turn_state.pending_response_player == human
                     and _asked(session, human), "the human's response window")
        session.game.state.players[human].mana_crystals_available = 5
        hand = _mode_state(session, human)["finance_hand"]
        assert hand[cards["counter"].id] == {"cost": 2, "reason": None}
        assert hand[cards["desk"].id] == {"cost": 1, "reason": "Cheap Desk is not an Order"}

    _play(setup, body)


# --- The attack --------------------------------------------------------------


def test_the_attackers_own_board_holds_its_declared_attackers_until_the_turn_ends():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["a"] = _put(session, human, _card("Desk A", CardType.FIN_TRADER, "{1}", 2, 3))
        cards["b"] = _put(session, human, _card("Desk B", CardType.FIN_TRADER, "{1}", 2, 3))

    async def body(session, human, bot, loop_task):
        a, b = cards["a"].id, cards["b"].id
        assert (await _act_when_asked(session, human, loop_task, "FIN_DECLARE_ATTACKERS",
                                      attackers=[{"attacker_id": a}, {"attacker_id": b}])) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "asked again")
        declared = {"phase": "declared", "attacking_player": human, "defending_player": bot,
                    "attackers": [{"attacker_id": a}, {"attacker_id": b}]}
        assert _mode_state(session, human)["finance_combat"] == declared
        assert _mode_state(session, bot)["finance_combat"] == declared

        # Combat runs; in Settlement the attack is still this turn's.
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human)
                     and session.game.turn_manager.fin_turn_state.phase.name == "SETTLEMENT", "Settlement")
        assert _mode_state(session, human)["finance_combat"] == declared
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's next turn")
        assert "finance_combat" not in _mode_state(session, human)

    _play(setup, body)


def test_a_trader_that_entered_this_turn_says_so_and_cannot_be_offered_to_attack():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["old"] = _put(session, human, _card("Old Desk", CardType.FIN_TRADER, "{1}", 2, 3))
        cards["new"] = _put(session, human, _card("New Desk", CardType.FIN_TRADER, "{1}", 2, 3), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["new"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "asked again")
        attackers = _mode_state(session, human)["finance_attackers"]
        assert attackers == {cards["old"].id: None, cards["new"].id: "New Desk entered this turn"}
        assert await _act(session, human, "FIN_DECLARE_ATTACKERS", attackers=[{"attacker_id": cards["new"].id}]) == (
            False, "New Desk entered this turn")
        assert "finance_attackers" not in _mode_state(session, bot)

    _play(setup, body)


def test_at_the_block_prompt_each_of_the_defenders_traders_says_whether_it_can_block():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 5))
        cards["wall"] = _put(session, human, _card("Wall", CardType.FIN_TRADER, "{2}", 1, 5))
        cards["spent"] = _put(session, human, _card("Spent Desk", CardType.FIN_TRADER, "{2}", 1, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human) and session.game.get_active_player() == bot,
                     "the human was asked to block")
        cards["spent"].state.tapped = True
        assert _mode_state(session, human)["finance_blockers"] == {
            cards["wall"].id: None, cards["spent"].id: "Spent Desk is tapped",
        }
        assert "finance_blockers" not in _mode_state(session, bot)
        # The attacker waits on the blocks: its hand is held and it is offered no attack.
        attacker_view = _mode_state(session, bot)
        assert {e["reason"] for e in attacker_view["finance_hand"].values()} == {"Wait for Human"}
        assert "finance_attackers" not in attacker_view
        assert await _act(session, human, "FIN_DECLARE_BLOCKERS",
                          blockers=[{"attacker_id": cards["raider"].id, "blocker_id": cards["spent"].id}]) == (
            False, "Spent Desk is tapped")

    _play(setup, body)


# --- Abilities ---------------------------------------------------------------


def test_a_permanents_activated_ability_is_sent_with_its_index_cost_and_target():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["skimmer"] = _put(session, human, FINA_CARDS["Capital Skimmer"])

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        assert _mode_state(session, human)["finance_abilities"] == {cards["skimmer"].id: [{
            "index": 0, "cost": "{T}", "text": "Deal 1 damage to target Trader or opponent.",
            "targets": 1, "target_kind": "trader_or_player",
        }]}
        assert "finance_abilities" not in _mode_state(session, bot)

    _play(setup, body)


def test_an_ability_request_reaches_the_engine_with_the_index_sent():
    seen: list = []
    original = ModeAdapter.submit_human_action

    async def spy(self, session, request, action_dict, log=()):
        seen.append(dict(action_dict))
        return await original(self, session, request, action_dict, log)

    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["skimmer"] = _put(session, human, FINA_CARDS["Capital Skimmer"])

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        await _act(session, human, "FIN_ACTIVATE_ABILITY", source_id=cards["skimmer"].id, ability_index=1,
                   targets=[[bot]])
        assert seen[-1] == {"action_type": "FIN_ACTIVATE_ABILITY", "source_id": cards["skimmer"].id,
                            "ability_index": 1, "targets": [bot]}

    ModeAdapter.submit_human_action = spy
    try:
        _play(setup, body)
    finally:
        ModeAdapter.submit_human_action = original


# --- The end -----------------------------------------------------------------


def test_a_lost_game_names_the_bot_and_bankruptcy():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 9, 5))
        session.game.state.players[human].life = 5
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        assert "finance_end" not in _mode_state(session, human)
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        assert (await _act_when_asked(session, human, loop_task, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human) and session.game.get_active_player() == bot,
                     "the human was asked to block")
        assert (await _act(session, human, "FIN_DECLARE_BLOCKERS"))[0]
        await _until(loop_task, lambda: session.is_finished, "the game ended")
        for viewer in (human, bot):
            assert _mode_state(session, viewer)["finance_end"] == {"winner": bot, "cause": "bankruptcy"}

    _play(setup, body)


def test_an_empty_deck_that_ends_the_game_is_named_as_the_cause():
    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        session.game.state.players[human].life = 1
        session.game.state.zones[f"library_{human}"].objects.clear()

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: session.is_finished, "the game ended")
        assert _mode_state(session, human)["finance_end"] == {"winner": bot, "cause": "fatigue"}

    _play(setup, body)


def test_a_conceded_game_is_named_as_conceded():
    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        await concede_match(session.id, human)
        assert _mode_state(session, human)["finance_end"] == {"winner": bot, "cause": "conceded"}

    _play(lambda session, human, bot: session.game.turn_manager.set_ai_handler(bot, Scripted()), body)


# --- The bot's RNG -------------------------------------------------------------


def _bot_answer() -> bool:
    """Whether the real bot counters the person's Order in a session seeded
    with ``SEED``: its eagerness roll decides (``FinanceAIAdapter.choose_response_action``)."""
    result: dict = {}
    cards: dict = {}

    def setup(session, human, bot):
        cards["order"] = _put(session, human, _plain_order("Plain Order"), ZoneType.HAND)
        cards["glitch"] = _put(session, bot, FINA_CARDS["Execution Glitch"], ZoneType.HAND)
        session.game.state.players[bot].mana_crystals_available = 5

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert (await _act(session, human, "FIN_PLAY_CARD", card_id=cards["order"].id))[0]
        countered = session.game.turn_manager.fin_stack.find(cards["glitch"].id) is not None
        result["answer"] = countered

    _play(setup, body)
    return result["answer"]


def test_one_seed_gives_the_same_bot_response_in_every_session():
    """At the base the roll drew from the OS: ten sessions agreed with
    probability 0.6**10 + 0.4**10, under 1%."""
    answers = [_bot_answer() for _ in range(10)]
    assert len(set(answers)) == 1, answers
