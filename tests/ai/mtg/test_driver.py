"""The port's driver plays the same Magic game as ``TurnManager.run_turn`` (MTG-9, step 5).

The driver copies only the order of ``run_turn``, of ``run_combat`` and of
``run_priority_loop``'s body (``src/ai/mtg/port.py``); this test holds the two sequences equal.
Path A plays a seeded game with ``run_turn``, both seats wired as the server wires a person
(``get_human_action``, the attack and block handlers; a person's pending choice answered with
``submit_choice`` and None returned, as ``GameSession._get_human_action`` does). Path B plays the
same deal from ``PORT.start`` through ``PORT.apply``. Both answer with one policy:

- priority: the first land, else the first cast with its first legal targets (the port's first
  listed variant), else pass;
- attack: every legal attacker at the opponent; block: none;
- a choice: the first selection it accepts (its first ``min_choices`` options, as a rule);
- mulligan: keep. Once the game is over: no attack, no block, no answer, pass.

After every turn the id-free ``state_digest`` of the two games is equal, and so is the final
sequence of event types. A difference is a defect of the driver.
"""
from __future__ import annotations

import asyncio

import pytest

from src.ai.core.fork import state_digest
from src.ai.mtg import port as mtg_port
from src.ai.mtg.port import PORT, choice_actions, player_action, priority_actions, selection
from src.ai.mtg.registry import deal
from src.engine.combat import AttackDeclaration
from src.engine.priority import ActionType, PlayerAction

TURNS = 30
GAMES = [
    (7, "mono_red_netdeck", "golgari_midrange_netdeck"),
    (11, "azorius_simulacrum_netdeck", "sc32_2026_02_03_4th_izzet_lessons_netdeck"),
    (25, "sc64_2026_02_02_7th_ub_netdeck", "jeskai_control_netdeck"),  # a match without Ultima: only the port ends the turn for it
    (31, "simic_ouroboroid_netdeck", "sc32_2026_02_03_1st_mono_green_landfall_netdeck"),
    (43, "sc32_2026_02_03_4th_izzet_lessons_netdeck", "mono_red_netdeck"),
    (69, "jeskai_control_netdeck", "golgari_midrange_netdeck"),  # without Ultima: only the port ends the turn
]


def _first(actions, kinds):
    return next((a for a in actions if a.kind in kinds), None)


def _priority_choice(game, seat):
    actions = priority_actions(game, seat)
    return _first(actions, ("land",)) or _first(actions, ("cast",)) or actions[0]


# ---------------------------------------------------------------- path A: run_turn

def play_run_turn(seed, deck_a, deck_b, turns=TURNS):
    game = deal(seed, deck_a, deck_b)
    ps = game.priority_system

    def answer_choice():
        choice = game.state.pending_choice
        if choice is None or ps.is_ai_player(choice.player) or game.is_game_over():
            return False
        for action in choice_actions(game, choice.player):
            ok, _reason, _events = game.submit_choice(choice.id, choice.player, selection(action.id))
            if ok:
                return True
        raise AssertionError(f"no selection of {choice.choice_type} is accepted")

    async def person(pid, legal):
        if answer_choice():
            return None
        if game.is_game_over() or game.state.pending_choice is not None:
            return PlayerAction(type=ActionType.PASS, player_id=pid)
        chosen = _priority_choice(game, pid)
        return player_action(game, pid, chosen.id, legal)

    def attacks(pid, legal):
        if game.is_game_over():
            return []
        opp = next(p for p in game.state.players if p != pid)
        return [AttackDeclaration(attacker_id=a, defending_player_id=opp) for a in legal]

    game.set_human_action_handler(person)
    game.set_attack_handler(attacks)
    game.set_block_handler(lambda pid, attackers, legal: [])
    game.set_mulligan_handler(lambda pid, hand, count: True)
    loop = asyncio.new_event_loop()
    try:
        loop.run_until_complete(game.start_game())
        digests = []
        for _ in range(turns):
            if game.is_game_over():
                break
            loop.run_until_complete(game.turn_manager.run_turn())
            digests.append(state_digest(game))
    finally:
        loop.close()
    return game, digests


# ---------------------------------------------------------------- path B: the port

class _Stop(Exception):
    pass


def _bot_action(game, decision):
    legal = PORT.legal(game, decision)
    if decision.kind in ("main", "respond"):
        return _priority_choice(game, decision.seat)
    if decision.kind == "attack":
        opp = next(p for p in game.state.players if p != decision.seat)
        every = game.combat_manager._get_legal_attackers(decision.seat)
        return next(a for a in legal if list(a.attackers) == every and set(a.targets) <= {opp})
    if decision.kind == "block":
        return next(a for a in legal if not a.blocks)
    if decision.kind == "mulligan":
        return next(a for a in legal if a.id == "keep")
    return legal[0]


def play_port(seed, deck_a, deck_b, turns=TURNS, monkeypatch=None):
    game = deal(seed, deck_a, deck_b)
    digests = []
    real = mtg_port._segment_step

    def watched(g):
        cur = mtg_port._cursor(g)
        if cur["seg"] == "turn_begin" and g.state.turn_number > len(digests):
            digests.append(state_digest(g))
            if len(digests) >= turns:
                raise _Stop
        return real(g)

    monkeypatch.setattr(mtg_port, "_segment_step", watched)
    try:
        PORT.start(game)
        while (decision := PORT.decision(game)) is not None:
            result = PORT.apply(game, _bot_action(game, decision))
            assert result.ok, result.reason
    except _Stop:
        pass
    return game, digests


@pytest.mark.parametrize("seed,deck_a,deck_b", GAMES, ids=[f"seed{g[0]}" for g in GAMES])
def test_the_driver_plays_the_game_run_turn_plays(seed, deck_a, deck_b, monkeypatch):
    game_a, digests_a = play_run_turn(seed, deck_a, deck_b)
    game_b, digests_b = play_port(seed, deck_a, deck_b, monkeypatch=monkeypatch)

    over = game_a.is_game_over()
    assert over == game_b.is_game_over()
    if over:  # the port stops at the blow that kills (2026-12-24), run_turn goes on to the end of that turn
        digests_a.pop()
    assert len(digests_a) == len(digests_b) and digests_a, (len(digests_a), len(digests_b))
    for turn, (a, b) in enumerate(zip(digests_a, digests_b), 1):
        assert a == b, f"the games differ after turn {turn}"
    log_a, log_b = ([e.type.name for e in g.state.event_log] for g in (game_a, game_b))
    assert log_a[:len(log_b)] == log_b and (over or len(log_a) == len(log_b))
