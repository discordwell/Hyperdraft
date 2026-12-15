"""Finance's one rules path (``src.engine.finance_actions``): decision, apply, state_facts.

A game here is dealt as the server deals it and played through ``start``,
``decision`` and ``apply`` by seats outside ``ai_players`` (no handler wired),
so every decision, a choice included, goes through ``apply``.
"""
from __future__ import annotations

import asyncio
import pickle
import random
from collections import Counter
from typing import Optional

import pytest

from src.ai.core.fork import _dumps, fork, state_digest
from src.cards.finance import FINANCE_CARDS, FINANCE_DECKS
from src.engine import finance_actions as A
from src.engine.finance import setup_finance_player
from src.engine.finance_stack import FinanceStackItem
from src.engine.finance_turn import FinancePhase, TurnStep
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, PendingChoice, ZoneType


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


# ---------------------------------------------------------------------------
# The property test: legal_actions and apply agree, over random-legal games
# ---------------------------------------------------------------------------

DECKS = list(FINANCE_DECKS)
TURN_CAP, DECISION_CAP = 60, 2000


def _pairing(k: int) -> tuple[str, str]:
    """Game ``k``'s decks: over any 11 games in a row, each served deck sits once in each seat."""
    return DECKS[k % len(DECKS)], DECKS[(7 * k + 3) % len(DECKS)]


def _absent(game, d) -> list:
    """Actions ``legal_actions`` does not list for ``d``: another seat's move, another seat's card, a card
    not in hand, a Trader that cannot attack, a blocker named twice, an option that is not one."""
    tm = game.turn_manager
    state = game.state
    other = next(pid for pid in tm.turn_order if pid != d.seat)
    theirs = list(state.zones[f"hand_{other}"].objects)[:1]
    library = list(state.zones[f"library_{d.seat}"].objects)[:1]
    battlefield = state.zones["battlefield"].objects
    their_traders = [oid for oid in battlefield if state.objects[oid].controller == other
                     and CardType.FIN_TRADER in state.objects[oid].characteristics.types][:1]
    out = [A.FinAction("end", other), A.FinAction("pass", other)]
    if d.kind == "main":
        out += [A.FinAction("play", d.seat, card=c) for c in theirs + library]
        out += [A.FinAction("declare", d.seat, attackers=(t,)) for t in their_traders]
    elif d.kind == "attack":
        out += [A.FinAction("attack", d.seat, attackers=(t,)) for t in their_traders]
        ready = tm.finance_combat_manager.get_legal_attackers(d.seat)[:1]
        out += [A.FinAction("attack", d.seat, attackers=(t, t)) for t in ready]
    elif d.kind == "block":
        attacking = tm.attacking_now(tm.fin_turn_state.attackers_declared)
        blockers = tm.finance_combat_manager.get_legal_blockers(d.seat, attacking)
        if len(attacking) >= 2 and blockers:
            out.append(A.FinAction("block", d.seat, blocks=((attacking[0], blockers[0]), (attacking[1], blockers[0]))))
        out += [A.FinAction("block", d.seat, blocks=((attacking[0], attacking[0]),))] if attacking else []
    elif d.kind == "respond":
        out += [A.FinAction("respond", d.seat, card=c) for c in theirs + library]
    else:
        out.append(A.FinAction("choose", d.seat, picks=("not-an-option",)))
    return out


def _forks(game, n: int):
    """``n`` forks of ``game``. ``fork`` is a dump and a load, so one dump is loaded ``n`` times: the load is
    half a fork's cost, and the slow run below forks every enabled action of every decision."""
    blob = _dumps(game)
    return (pickle.loads(blob) for _ in range(n))


def _play_checked(k: int, fork_every: int, fork_cap: Optional[int]) -> dict:
    """Game ``k``, two random-legal seats, every decision checked; returns what it met. Every
    ``fork_every``-th decision applies its enabled actions to forks: all of them when ``fork_cap`` is None,
    else a random sample of at most ``fork_cap``."""
    deck_a, deck_b = _pairing(k)
    game = deal(deck_a, deck_b, 9000 + k)
    A.start(game)
    rng = random.Random(k)
    met = {"decisions": 0, "forked": 0, "most": {}}
    while (d := A.decision(game)) is not None:
        assert not game.is_game_over()
        if game.state.turn_number > TURN_CAP or met["decisions"] >= DECISION_CAP:
            break
        actions = A.legal_actions(game, d.seat)
        assert A.legal_actions(game, next(p for p in game.turn_manager.turn_order if p != d.seat)) == []
        met["most"][d.kind] = max(met["most"].get(d.kind, 0), len(actions))
        assert len({a.id for a in actions}) == len(actions), "two listed actions share an id"
        enabled = [a for a in actions if a.disabled_reason is None]
        assert enabled, f"{d} lists no enabled action"
        tm = game.turn_manager
        for action in enabled:
            assert A._check(game, tm, d, action)[0] is None, (d, action)
        before = digest(game)
        for action in [a for a in actions if a.disabled_reason is not None] + _absent(game, d):
            result = A.apply(game, action)
            assert not result.ok, (d, action)
            if action.disabled_reason is not None:
                assert result.reason == action.disabled_reason, (d, action, result.reason)
        assert digest(game) == before, d
        if met["decisions"] % fork_every == 0:
            tried = enabled if fork_cap is None else rng.sample(enabled, min(len(enabled), fork_cap))
            for action, copy in zip(tried, _forks(game, len(tried))):
                assert A.apply(copy, action).ok, (d, action)
                met["forked"] += 1
        assert A.apply(game, rng.choice(enabled)).ok
        met["decisions"] += 1
    assert (A.decision(game) is None) == game.is_game_over() or game.state.turn_number > TURN_CAP \
        or met["decisions"] >= DECISION_CAP
    met["over"] = game.is_game_over()
    return met


def _property_run(games: range, fork_every: int, fork_cap: Optional[int]) -> None:
    seats = {0: Counter(), 1: Counter()}
    most: dict[str, int] = {}
    decisions = forked = over = 0
    for k in games:
        for seat, deck in enumerate(_pairing(k)):
            seats[seat][deck] += 1
        met = _play_checked(k, fork_every, fork_cap)
        decisions += met["decisions"]
        forked += met["forked"]
        over += met["over"]
        for kind, n in met["most"].items():
            most[kind] = max(most.get(kind, 0), n)
    assert all(seats[s][deck] >= 2 for s in (0, 1) for deck in DECKS), seats
    print(f"\n{len(games)} games, {over} ended, {decisions} decisions, {forked} forked applies; "
          f"most actions listed: {most}")


def test_legal_actions_and_apply_agree_over_22_random_games():
    """Each served deck in each seat twice; every decision checked, every 4th decision's enabled actions
    (up to 6) applied to forks."""
    _property_run(range(22), fork_every=4, fork_cap=6)


@pytest.mark.slow
def test_legal_actions_and_apply_agree_over_66_random_games():
    """Each served deck in each seat six times; every enabled action of every decision applied to a fork."""
    _property_run(range(66), fork_every=1, fork_cap=None)
