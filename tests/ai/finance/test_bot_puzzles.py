"""Finance's bot on every position of the puzzle file (PUZ-schema, "How a bot passes a position"): its first action
matches one ``expect`` pattern when there is one, and no ``avoid`` pattern, and the positions of a ``twin`` group
get one action. The positions are the puzzle file's, unchanged; the loader leaves each game at its decision
(``finance_actions.decision``), and the bot is asked through ``PORT``.

The bot's seed is ``seed_for(1, key, k)``, the key being the position's id, or its twin group's name for a twin:
the twin rule asks whether two true states the seat cannot tell apart get one action, so both are asked with one
seed. PLAN §1.10 criterion 4: Hard passes every ``blunder`` position and at least 12 of the 13 ``play_well`` ones
over bot seeds 0 to 4 (``test_hard_plays_every_position``, one id per position and seed); Regular is reported on
all 19 (``-s``).
"""
from __future__ import annotations

import sys
import time

import pytest

from src.ai.core.fork import fork, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.finance.bot import Bot
from src.ai.finance.port import PORT, decode
from src.engine import finance_actions as A
from src.engine.finance_turn import FinancePhase
from tests.ai.finance.puzzle_setup import build, load_positions, matches

POSITIONS = load_positions()
TWINS = sorted({p["twin"] for p in POSITIONS if p.get("twin")})
SEEDS = range(5)
PLAY_WELL_MISSES_ALLOWED = 1  # criterion 4: at least 12 of the 13 play_well positions
_KIND = {"play": "play_card", "attack": "declare_attackers", "block": "declare_blockers",
         "activate": "activate_ability", "respond": "play_response", "pass": "pass_response"}


def normalized(game, action) -> dict:
    """The bot's action in the loader's shape (PUZ-schema, "The normalized action")."""
    fa = decode(action)
    if fa.kind == "end":
        session = game.turn_manager.fin_turn_state.phase == FinancePhase.TRADING_SESSION
        kind = "end_phase" if session else "end_turn"
    else:
        kind = _KIND.get(fa.kind, fa.kind)
    return {"kind": kind, "source": fa.card, "targets": tuple(action.targets), "modes": (), "placement": None,
            "x": None, "attackers": frozenset(fa.attackers), "blocks": {blocker: attacker for attacker, blocker in fa.blocks}}


def first_action(position: dict, difficulty: str = "hard", bot_seed: int = 0) -> tuple[dict, object]:
    built = build(position)
    game = built.game
    decision = PORT.decision(game)
    assert decision is not None and decision.seat == built.seat and decision.kind == position["decision"]
    key = position.get("twin") or position["id"]
    bot = Bot(built.seat, difficulty, bot_rng(seed_for(1, key, bot_seed)))
    return normalized(game, bot.decide(game, decision, PORT)), built


def named(action: dict, built) -> dict:
    """The action with card names in place of ids, to compare two builds."""
    names = {oid: built.game.state.objects[oid].name for oid in built.game.state.objects}
    name = lambda oid: names.get(oid, oid)  # noqa: E731
    return {**action, "source": name(action["source"]), "targets": tuple(map(name, action["targets"])),
            "attackers": sorted(map(name, action["attackers"])),
            "blocks": sorted((name(b), name(a)) for b, a in action["blocks"].items())}


def passes(action: dict, position: dict, built) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(action, pattern, built) for pattern in expect):
        return False
    return not any(matches(action, pattern, built) for pattern in avoid)


def test_every_position_poses_its_decision():
    for position in POSITIONS:
        built = build(position)
        assert A.decision(built.game) == A.FinDecision(built.seat, position["decision"], position["setup"]["turn"])


def test_a_built_block_position_forked_takes_a_block_and_leaves_the_original():
    position = next(p for p in POSITIONS if p["id"] == "finance-block-what-you-can-kill")
    built = build(position)
    before = state_digest(built.game, PORT.facts(built.game))
    copy = fork(built.game)
    d = PORT.decision(copy)
    blocks = [a for a in PORT.legal(copy, d) if a.blocks]
    assert blocks and PORT.apply(copy, blocks[0]).ok
    assert PORT.decision(copy).kind == "main"
    assert state_digest(built.game, PORT.facts(built.game)) == before
    assert PORT.decision(built.game) == d


_RESULTS: dict = {}


def _check(position, difficulty, seed):
    start = time.perf_counter()
    action, built = first_action(position, difficulty, seed)
    ok = passes(action, position, built)
    shown = named(action, built)
    _RESULTS[(position["id"], difficulty, seed)] = (ok, shown, time.perf_counter() - start)
    return ok, shown


@pytest.mark.parametrize("seed", SEEDS)
@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_hard_plays_every_position(position, seed):
    ok, shown = _check(position, "hard", seed)
    print(f"\n{position['id']} seed {seed}: {shown['kind']} {shown['source'] or ''} {shown['attackers'] or ''} "
          f"{shown['blocks'] or ''} in {_RESULTS[(position['id'], 'hard', seed)][2]:.2f} s")
    if position["class"] == "blunder":
        assert ok, shown
    elif not ok:
        misses = _play_well_misses()
        assert len(misses) <= PLAY_WELL_MISSES_ALLOWED, (shown, sorted(misses))


def _play_well_misses() -> set[str]:
    """The play_well positions Hard misses at any bot seed. Every play_well position and seed is checked here if
    no test checked it yet, so the count does not depend on which tests ran before (a ``-k`` run, an order)."""
    for position in POSITIONS:
        if position["class"] == "play_well":
            for seed in SEEDS:
                if (position["id"], "hard", seed) not in _RESULTS:
                    _check(position, "hard", seed)
    play_well = {p["id"] for p in POSITIONS if p["class"] == "play_well"}
    return {pid for (pid, tier, _), (ok, _, _) in _RESULTS.items() if tier == "hard" and not ok and pid in play_well}


def test_a_missed_blunder_position_fails_whatever_the_play_well_count(monkeypatch):
    """Regression (the wave-6 closing; FIN-9's verifier): a blunder miss passed whenever at most one play_well
    position was missed, since the gate counted only play_well misses."""
    here = sys.modules[__name__]
    monkeypatch.setattr(here, "_RESULTS", {})
    monkeypatch.setattr(here, "passes", lambda action, position, built: position["class"] != "blunder")
    blunder = next(p for p in POSITIONS if p["class"] == "blunder")
    with pytest.raises(AssertionError):
        test_hard_plays_every_position(blunder, 0)


@pytest.mark.parametrize("twin", TWINS)
def test_a_twin_group_gets_one_action(twin):
    group = [p for p in POSITIONS if p.get("twin") == twin]
    assert len(group) >= 2
    chosen = [named(*first_action(p)) for p in group]
    assert all(c == chosen[0] for c in chosen), chosen


def test_regular_is_reported_on_every_position():
    lines = []
    for position in POSITIONS:
        ok, shown = _check(position, "regular", 0)
        lines.append(f"{'pass' if ok else 'FAIL'} {position['id']}: {shown['kind']} {shown['source'] or ''} "
                     f"{shown['attackers'] or ''} {shown['blocks'] or ''}")
    print("\nRegular, bot seed 0:\n" + "\n".join(lines))
    assert len(lines) == len(POSITIONS)
