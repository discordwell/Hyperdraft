"""The Finance game log, written from the engine's events for both seats.

``FinanceModeAdapter.log_line`` turns each engine event a person should see
into one line: an icon, at most 8 words, and its number in ``amount`` only. A
Dark Pool Order staged face down and a draw name no card; the line of an Order
is its cast, not a play; the Leverage tick is one line a Market Close.

The scripted tests play a real match made by the match route, with a scripted
bot seat, and send the person's moves through ``GameSession.handle_action``.
The census plays seeded matches of the served FINA decks with a bot in both
seats, through the same session.
"""

from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks

from src.cards.finance.fina import FINA_CARDS
from src.cards.finance.fina.factories import make_order
from src.engine.types import CardType, Event, EventStatus, EventType, ZoneType
from src.server.models import CreateMatchRequest
from src.server.modes.base import fits_log_line
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_finance_board_fields import _act, _asked, _card, _my_turn_prompt, _play, _put, _until

KIT_ICONS = {"play", "cast", "attack", "block", "damage", "heal", "death", "draw", "discard", "set", "turn", "ability"}


class Scripted:
    """A bot seat that plays the listed cards, attacks with the listed Traders,
    never blocks, responds with ``respond`` once, and discards its last card."""

    def __init__(self, plays=(), attack=(), respond=None):
        self.plays = list(plays)
        self.attack = list(attack)
        self.respond = respond

    def choose_play_action(self, state, player_id):
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0), "targets": []}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return list(self.attack)

    def choose_blockers(self, state, attacker_ids, player_id):
        return {}

    def choose_response_action(self, state, player_id, top):
        if self.respond is None:
            return None
        card_id, self.respond = self.respond, None
        return {"type": "play_response", "card_id": card_id, "targets": [top.card_id]}

    def choose_discard(self, state, player_id, hand):
        return hand[-1]


def _log(session, viewer):
    return session.get_client_state(viewer).game_log


def _texts(session, viewer):
    return [entry.text for entry in _log(session, viewer)]


def _line(session, viewer, text):
    found = [entry for entry in _log(session, viewer) if entry.text == text]
    assert len(found) == 1, f"{text!r} appears {len(found)} times in {_texts(session, viewer)}"
    return found[0]


def _same_for_both(session, human, bot):
    seen = [[entry.model_dump() for entry in _log(session, viewer)] for viewer in (human, bot)]
    assert seen[0] == seen[1]


async def _end_my_turn(session, human, loop_task):
    """From the person's Trading Session: skip combat, then end the turn."""
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's turn")
    assert (await _act(session, human, "FIN_END_TURN"))[0]
    await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's Settlement")
    assert (await _act(session, human, "FIN_END_TURN"))[0]


def _block_asked(session, human, bot):
    return _asked(session, human) and session.game.get_active_player() == bot


def _order(name: str, resolve) -> object:
    return make_order(name, "{1}", text="", rarity="common", resolve=resolve)


# --- The bot's turn, line by line ------------------------------------------


def test_a_bot_attack_a_block_and_a_liquidation_each_write_their_line():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 2))
        cards["wall"] = _put(session, human, _card("Wall", CardType.FIN_TRADER, "{2}", 3, 5))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        raider, wall = cards["raider"], cards["wall"]
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _block_asked(session, human, bot), "the person was asked to block")
        attack = _line(session, human, "Raider attacks.")
        assert (attack.icon, attack.player, attack.card_ids, attack.amount) == ("attack", bot, [raider.id], None)

        assert (await _act(session, human, "FIN_DECLARE_BLOCKERS",
                           blockers=[{"attacker_id": raider.id, "blocker_id": wall.id}]))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        block = _line(session, human, "Wall blocks Raider.")
        assert (block.icon, block.player, block.card_ids) == ("block", human, [wall.id, raider.id])
        hurt = _line(session, human, "Wall took damage.")
        assert (hurt.icon, hurt.amount, hurt.player) == ("damage", 3, bot)
        assert _line(session, human, "Raider took damage.").amount == 3
        death = _line(session, human, "Raider was liquidated.")
        assert (death.icon, death.card_ids) == ("death", [raider.id])
        texts = _texts(session, human)
        assert texts.index("Raider attacks.") < texts.index("Wall blocks Raider.") < texts.index("Raider was liquidated.")
        _same_for_both(session, human, bot)

    _play(setup, body)


def test_an_unblocked_attack_writes_one_hit_line_with_its_damage():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 2))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        before = session.game.state.players[human].life
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _block_asked(session, human, bot), "the person was asked to block")
        assert (await _act(session, human, "FIN_DECLARE_BLOCKERS"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        hit = _line(session, human, "Raider hit Human.")
        assert (hit.icon, hit.amount, hit.player, hit.card_ids) == ("damage", 3, bot, [cards["raider"].id])
        assert session.game.state.players[human].life == before - 3
        assert not [t for t in _texts(session, human) if "Capital" in t]

    _play(setup, body)


def test_the_leverage_tick_is_one_line_with_its_whole_charge():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["a"] = _put(session, human, _card("Geared Desk", CardType.FIN_TRADER, "{2}", 2, 3))
        cards["b"] = _put(session, human, _card("Levered Desk", CardType.FIN_TRADER, "{2}", 2, 3))
        cards["a"].state.counters["leverage"] = 2
        cards["b"].state.counters["leverage"] = 1

    async def body(session, human, bot, loop_task):
        before = session.game.state.players[human].life
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        tick = _line(session, human, "Human paid Leverage.")
        assert (tick.icon, tick.amount, tick.player) == ("damage", 3, human)
        assert sorted(tick.card_ids) == sorted([cards["a"].id, cards["b"].id])
        assert session.game.state.players[human].life == before - 3
        assert not [t for t in _texts(session, human) if "Capital" in t]
        _same_for_both(session, human, bot)

    _play(setup, body)


def test_a_staged_dark_pool_order_is_named_only_when_it_fires():
    cards: dict = {}

    def setup(session, human, bot):
        cards["flash"] = _put(session, bot, FINA_CARDS["Dark Pool Flash Order"], ZoneType.HAND)
        session.game.state.players[bot].mana_crystals = 5
        session.game.turn_manager.set_ai_handler(bot, Scripted(plays=[cards["flash"].id]))

    async def body(session, human, bot, loop_task):
        flash = cards["flash"]
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        staged = _line(session, human, "AI Opponent staged a Dark Pool Order.")
        assert (staged.icon, staged.card_ids, staged.player) == ("play", [], bot)
        fired = _line(session, human, "Dark Pool: Dark Pool Flash Order fired.")
        assert (fired.icon, fired.card_ids, fired.player) == ("cast", [flash.id], bot)
        texts = _texts(session, human)
        assert texts.index("AI Opponent staged a Dark Pool Order.") < texts.index("Dark Pool: Dark Pool Flash Order fired.")
        _same_for_both(session, human, bot)

    _play(setup, body)


def test_a_draw_names_no_card_for_either_seat():
    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        state = session.game.state
        names = {state.objects[oid].name for pid in (human, bot) for oid in state.zones[f"hand_{pid}"].objects}
        draws = [entry for entry in _log(session, human) if entry.icon == "draw"]
        assert {entry.text for entry in draws} >= {"AI Opponent drew a card.", "Human drew a card."}
        for entry in draws:
            assert entry.card_ids == [] and not any(name in entry.text for name in names), entry
            assert entry.text.endswith("drew a card.") == (entry.amount is None)
        _same_for_both(session, human, bot)

    _play(lambda session, human, bot: session.game.turn_manager.set_ai_handler(bot, Scripted()), body)


def test_a_discard_at_the_hand_limit_names_the_card():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["extra"] = [
            _put(session, bot, _card(f"Spare Desk {i}", CardType.FIN_TRADER, "{9}", 1, 1), ZoneType.HAND)
            for i in range(4)
        ]

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's next turn")
        discards = [entry for entry in _log(session, human) if entry.icon == "discard"]
        assert discards, _texts(session, human)
        graveyard = session.game.state.zones[f"graveyard_{bot}"].objects
        for entry in discards:
            card = session.game.state.objects[entry.card_ids[0]]
            assert entry.text == f"AI Opponent discarded {card.name}." and card.id in graveyard

    _play(setup, body)


# --- The person's own moves -------------------------------------------------


def _gain(event, state):
    return [Event(type=EventType.LIFE_CHANGE, payload={"player": event.payload["controller"], "amount": 3},
                  source=event.source, controller=event.payload["controller"])]


def _burn(event, state):
    opponent = next(pid for pid in state.players if pid != event.payload["controller"])
    return [
        Event(type=EventType.DAMAGE, payload={"target": opponent, "amount": 2, "source": event.source},
              source=event.source, controller=event.payload["controller"]),
        Event(type=EventType.LIFE_CHANGE, payload={"player": opponent, "amount": -4},
              source=event.source, controller=event.payload["controller"]),
    ]


@pytest.mark.parametrize("resolve,effect", [
    (_gain, [("Human gained Capital.", "heal", 3)]),
    (_burn, [("AI Opponent took damage.", "damage", 2), ("AI Opponent lost Capital.", "damage", 4)]),
])
def test_an_order_writes_its_cast_its_effect_and_its_resolution_once_each(resolve, effect):
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["order"] = _put(session, human, _order("Plain Order", resolve), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's turn")
        session.game.state.players[human].mana_crystals_available = 5
        session.get_client_state(human)
        log_at = len(session._game_log)
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["order"].id) == (True, "")
        new = session._game_log[log_at:]
        assert [(e.text, e.event_type, e.icon, e.amount) for e in new] == [
            ("Human cast Plain Order.", "fin_card_cast", "cast", None),
            *[(text, kind, icon, amount) for (text, icon, amount), kind
              in zip(effect, ("life_change",) if resolve is _gain else ("damage", "life_change"))],
            ("Plain Order resolved.", "fin_card_resolved", "cast", None),
        ]
        assert new[0].card_ids == [cards["order"].id] and new[0].player == human
        _same_for_both(session, human, bot)

    _play(setup, body)


def test_a_countered_order_and_the_counter_each_write_their_lines():
    cards: dict = {}

    def setup(session, human, bot):
        cards["order"] = _put(session, human, _order("Plain Order", _gain), ZoneType.HAND)
        cards["glitch"] = _put(session, bot, FINA_CARDS["Execution Glitch"], ZoneType.HAND)
        session.game.state.players[bot].mana_crystals_available = 5
        session.game.turn_manager.set_ai_handler(bot, Scripted(respond=cards["glitch"].id))

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["order"].id) == (True, "")
        await _until(loop_task, lambda: _asked(session, human), "the person's response window")
        assert (await _act(session, human, "FIN_PASS_RESPONSE"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human)
                     and session.game.turn_manager.fin_turn_state.pending_response_player is None, "asked again")
        texts = _texts(session, human)
        expected = ["Human cast Plain Order.", "AI Opponent responded with Execution Glitch.",
                    "Execution Glitch resolved.", "Plain Order was countered."]
        assert [t for t in texts if t in expected] == expected
        assert _line(session, human, "Plain Order was countered.").event_type == "fin_card_countered"
        assert "Human gained Capital." not in texts

    _play(setup, body)


def test_an_empty_deck_is_one_line_with_its_damage():
    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        session.game.state.zones[f"library_{human}"].objects.clear()

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's turn")
        empty = _line(session, human, "Human has no cards to draw.")
        assert (empty.icon, empty.amount, empty.player) == ("damage", 1, human)
        assert not [t for t in _texts(session, human) if "Capital" in t]

    _play(setup, body)


def test_a_bankruptcy_by_a_card_ends_the_log_with_who_went_bankrupt():
    def ruin(event, state):
        opponent = next(pid for pid in state.players if pid != event.payload["controller"])
        return [Event(type=EventType.LIFE_CHANGE, payload={"player": opponent, "amount": -40},
                      source=event.source, controller=event.payload["controller"])]

    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["order"] = _put(session, human, _order("Margin Call", ruin), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the person's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert (await _act(session, human, "FIN_PLAY_CARD", card_id=cards["order"].id))[0]
        await _until(loop_task, lambda: session.is_finished, "the game ended")
        assert _texts(session, human)[-3:] == [
            "AI Opponent lost Capital.", "Margin Call resolved.", "AI Opponent went bankrupt.",
        ]
        ended = _line(session, human, "AI Opponent went bankrupt.")
        assert (ended.icon, ended.player, ended.card_ids) == ("turn", bot, [])

    _play(setup, body)


def test_a_bankruptcy_by_combat_ends_the_log_with_who_went_bankrupt():
    """The commonest end: an unblocked attack takes the person's Capital to 0. The engine
    writes PLAYER_LOSES, so the log ends with the bankruptcy (FIN-8's break for FIN-7)."""
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 2))
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))
        session.game.state.players[human].life = 3

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: _block_asked(session, human, bot), "the person was asked to block")
        assert (await _act(session, human, "FIN_DECLARE_BLOCKERS"))[0]
        await _until(loop_task, lambda: session.is_finished, "the game ended")
        assert _texts(session, human)[-2:] == ["Raider hit Human.", "Human went bankrupt."]
        ended = _line(session, human, "Human went bankrupt.")
        assert (ended.icon, ended.player) == ("turn", human)
        assert session.get_client_state(human).mode_state["finance_end"] == {"winner": bot, "cause": "bankruptcy"}

    _play(setup, body)


def test_monopoly_position_at_20_portfolio_value_wins_the_game():
    """"At the start of your Pre-Market, if your Portfolio Value counter total is 20 or greater,
    you win the game": the game ends there, with its line (FIN-8's break for FIN-7)."""
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["monopoly"] = _put(session, bot, FINA_CARDS["Monopoly Position"])
        cards["monopoly"].state.counters["portfolio_value"] = 25

    async def body(session, human, bot, loop_task):
        await _end_my_turn(session, human, loop_task)
        await _until(loop_task, lambda: session.is_finished or _my_turn_prompt(session, human), "the bot's Pre-Market")
        assert session.game.is_game_over()
        assert session.game.state.players[human].has_lost and not session.game.state.players[bot].has_lost
        assert _texts(session, human)[-1] == "AI Opponent won with Monopoly Position."
        assert session.get_client_state(human).mode_state["finance_end"] == {"winner": bot,
                                                                              "cause": "monopoly_position"}

    _play(setup, body)


# --- The census: whole matches of the served FINA decks ---------------------


FINA_DECKS = ("FINA_high_frequency", "FINA_derivatives", "FINA_quant", "FINA_dark_arbitrage")

# Kinds whose every resolved event is one line.
ONE_LINE_EACH = ("ATTACK_DECLARED", "BLOCK_DECLARED", "FIN_CARD_CAST", "FIN_CARD_RESOLVED", "FIN_CARD_COUNTERED",
                 "FIN_MARKET_EVENT", "OBJECT_DESTROYED", "DISCARD", "FATIGUE_DAMAGE")


async def _bot_match(seed: int, first: str, second: str):
    random.seed(seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="finance", player_name="Human",
                                   ai_difficulty="medium", player_deck_id=first, ai_deck_id=second),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.game.state.rng_seed = seed
    session.human_players.clear()  # a bot in both seats
    try:
        await asyncio.wait_for(session.start_game(), timeout=60)
        await asyncio.wait_for(session.run_until_human_input(), timeout=120)
        views = [session.get_client_state(pid) for pid in session.player_ids]
        return session, list(session._game_log), views
    finally:
        await session_manager.remove_session(session.id)


@pytest.mark.parametrize("seed,first,second", [
    (11, "FINA_high_frequency", "FINA_quant"),
    (12, "FINA_derivatives", "FINA_dark_arbitrage"),
    (13, "FINA_dark_arbitrage", "FINA_high_frequency"),
    (14, "FINA_quant", "FINA_derivatives"),
])
def test_every_line_of_a_whole_match_keeps_the_rules(seed, first, second):
    session, log, views = asyncio.run(_bot_match(seed, first, second))
    assert session.is_finished and session.game.is_game_over()
    assert views[0].game_log == views[1].game_log
    for entry in log:
        assert fits_log_line(entry.text), entry.text
        assert entry.icon in KIT_ICONS, entry
        words = entry.text.replace(".", " ").split()
        assert entry.amount is None or str(entry.amount) not in words, entry.text
        if entry.icon == "draw":
            assert entry.card_ids == [] and entry.text in {"Human drew a card.", "Human drew cards.",
                                                           "AI Opponent drew a card.", "AI Opponent drew cards."}
        if entry.text.endswith("staged a Dark Pool Order."):
            assert entry.card_ids == [], entry
        assert entry.player in session.player_ids, entry

    resolved = [e for e in session.game.state.event_log if e.status == EventStatus.RESOLVED]
    for kind in ONE_LINE_EACH:
        events = sum(1 for e in resolved if e.type.name == kind)
        lines = sum(1 for entry in log if entry.event_type == kind.lower())
        assert lines == events, f"{kind}: {events} events, {lines} lines"
    played = [e for e in resolved if e.type == EventType.FIN_PLAY_CARD and e.payload.get("card_id")]
    permanents = [e for e in played if not session.game.state.objects[e.payload["card_id"]].characteristics.types
                  & {CardType.FIN_ORDER, CardType.FIN_STRATEGY}]
    staged = [e for e in played if getattr(session.game.state.objects[e.payload["card_id"]].card_def, "_dark_pool", False)]
    assert sum(1 for entry in log if entry.event_type == "fin_play_card") == len(permanents) + len(staged)
    assert any(entry.icon == "attack" for entry in log)
