"""Finance's one rules path (``src.engine.finance_actions``): decision, apply, state_facts.

A game here is dealt as the server deals it and played through ``start``,
``decision`` and ``apply`` by seats outside ``ai_players`` (no handler wired),
so every decision, a choice included, goes through ``apply``.
"""
from __future__ import annotations

import asyncio

from src.ai.core.fork import fork, state_digest
from src.cards.finance import FINANCE_CARDS, FINANCE_DECKS
from src.engine import finance_actions as A
from src.engine.finance import setup_finance_player
from src.engine.finance_stack import FinanceStackItem
from src.engine.finance_turn import FinancePhase, TurnStep
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import PendingChoice, ZoneType


def deal(deck_a: str, deck_b: str, seed: int) -> Game:
    """Two seats with ``deck_a`` and ``deck_b``, shuffled by the game's RNG, 5 cards each, wired as the
    server wires a Finance game; not started."""
    game = Game(mode="finance")
    game.state.rng_seed = seed
    players = [game.add_player("Player"), game.add_player("Opponent")]
    rng = _get_rng(game.state)
    for player, deck in zip(players, (deck_a, deck_b)):
        setup_finance_player(game, player)
        for card_def in FINANCE_DECKS[deck]():
            game.add_card_to_library(player.id, card_def)
            rng.random()  # the server's foil roll
        game.shuffle_library(player.id)
    tm = game.turn_manager
    tm.set_turn_order([p.id for p in players])
    tm.finance_combat_manager = game.combat_manager
    for player in players:
        game.draw_cards(player.id, 5)
    return game


def started(deck_a="FINA_high_frequency", deck_b="FINA_quant", seed=7) -> Game:
    game = deal(deck_a, deck_b, seed)
    A.start(game)
    return game


def digest(game) -> str:
    return state_digest(game, A.state_facts(game))


def test_a_started_game_waits_on_the_first_seats_main_step():
    game = started()
    first = game.turn_manager.turn_order[0]
    assert A.decision(game) == A.FinDecision(first, "main", 1)
    assert len(game.state.zones[f"hand_{first}"].objects) == 6  # 5 dealt, 1 drawn at Research
    assert game.turn_manager.fin_turn_state.phase == FinancePhase.TRADING_SESSION


def test_an_action_for_a_seat_that_owes_nothing_changes_nothing():
    game = started()
    first, second = game.turn_manager.turn_order
    before = digest(game)
    assert A.apply(game, A.FinAction("end", second)) == A.FinResult(False, "Not your turn", ())
    assert A.apply(game, A.FinAction("block", first)) == A.FinResult(False, "Nothing is attacking you", ())
    assert A.apply(game, A.FinAction("pass", first)) == A.FinResult(False, "Nothing to respond to", ())
    assert digest(game) == before


def test_ending_the_steps_runs_the_turn_into_the_next_seats_main_step():
    game = started()
    first, second = game.turn_manager.turn_order
    assert A.apply(game, A.FinAction("end", first)).ok   # the Trading Session's main step
    assert A.decision(game) == A.FinDecision(first, "attack", 1)
    assert A.apply(game, A.FinAction("attack", first)).ok
    assert A.decision(game) == A.FinDecision(first, "main", 1)
    assert game.turn_manager.fin_turn_state.phase == FinancePhase.SETTLEMENT
    result = A.apply(game, A.FinAction("end", first))
    assert result.ok
    assert A.decision(game) == A.FinDecision(second, "main", 2)
    kinds = [e.type.name for e in result.events]
    assert kinds.index("TURN_END") < kinds.index("TURN_START")


def test_apply_runs_inside_a_running_event_loop():
    """The server calls the rules from its event loop; apply never starts one."""
    game = started()
    first = game.turn_manager.turn_order[0]

    async def inside():
        return A.apply(game, A.FinAction("end", first))

    assert asyncio.run(inside()).ok
    assert A.decision(game) == A.FinDecision(first, "attack", 1)


def _variants(game):
    """Each change of one fact state_facts holds, made on a fork of ``game``."""
    tm = game.turn_manager
    ts = tm.fin_turn_state
    state = game.state
    first, second = tm.turn_order
    hand = list(state.zones[f"hand_{first}"].objects)
    trader = game.create_object(name="Tick Sniper", owner_id=first, zone=ZoneType.BATTLEFIELD,
                                characteristics=FINANCE_CARDS["Tick Sniper"].characteristics,
                                card_def=FINANCE_CARDS["Tick Sniper"])
    trader_id = trader.id

    def player(g, attr, value):
        setattr(g.state.players[first], attr, value)

    def choice(g):
        g.state.pending_choice = PendingChoice(choice_type="target", player=first, prompt="Choose",
                                               options=[{"id": hand[0], "label": "x"}], source_id=hand[0])

    def stack(g):
        g.turn_manager.fin_stack.push(FinanceStackItem(card_id=hand[0], controller=first))

    changes = {
        "liquidity": lambda g: player(g, "mana_crystals_available", state.players[first].mana_crystals_available + 1),
        "liquidity maximum": lambda g: player(g, "mana_crystals", state.players[first].mana_crystals + 1),
        "fatigue": lambda g: player(g, "fatigue_damage", 3),
        "loss": lambda g: player(g, "has_lost", True),
        "Dark Pool slot": lambda g: g.state.turn_data.__setitem__("finance_dark_pool", hand[0]),
        "Derivatives Desk": lambda g: g.state.turn_data[f"finance_deriv_desk_{first}"].append(hand[0]),
        "Structure count": lambda g: g.state.turn_data.__setitem__(f"finance_structure_count_{first}", 2),
        "a turn flag": lambda g: g.state.turn_data.__setitem__(f"fin_cant_attack_{trader_id}", True),
        "turn number": lambda g: setattr(g.turn_manager.fin_turn_state, "turn_number", ts.turn_number + 1),
        "phase": lambda g: setattr(g.turn_manager.fin_turn_state, "phase", FinancePhase.SETTLEMENT),
        "step": lambda g: setattr(g.turn_manager.fin_turn_state, "step", TurnStep.ATTACK),
        "active seat": lambda g: setattr(g.turn_manager.fin_turn_state, "active_player_id", second),
        "priority seat": lambda g: setattr(g.turn_manager.fin_turn_state, "priority_player", second),
        "attackers": lambda g: setattr(g.turn_manager.fin_turn_state, "attackers_declared", [trader_id]),
        "blocks": lambda g: setattr(g.turn_manager.fin_turn_state, "combat_blocks", {trader_id: hand[0]}),
        "stack": stack,
        "pending choice": choice,
        "summoning sickness": lambda g: setattr(g.state.objects[trader_id].state, "summoning_sickness",
                                                not trader.state.summoning_sickness),
    }
    return changes


def test_two_positions_that_differ_in_one_fact_digest_apart():
    game = started()
    changes = _variants(game)
    before = digest(game)
    assert digest(fork(game)) == before
    for name, change in changes.items():
        copy = fork(game)
        change(copy)
        assert digest(copy) != before, name
    assert digest(game) == before
