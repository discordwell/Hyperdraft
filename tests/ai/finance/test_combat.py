"""Finance's combat model alone (``src/ai/finance/combat.py``): the puzzle file's block and attack positions,
built by hand from their printed numbers and solved by the model with no engine, and the model's rules.

The block positions are answered by ``best_blocks``; the attack positions by ``rank_attacks``' best, except
"swing wide into one blocker", whose expected attack is checked to be among the attacks the bot's port lists
(the planner chooses among them by the evaluation). The differential test against the engine is
``test_combat_differential.py``.
"""
from __future__ import annotations

from dataclasses import replace

import pytest

from src.ai.finance import combat as C
from src.ai.finance.port import ATTACK_CANDIDATES


def unit(uid, power, toughness, damage=0, *, lone=None, hedge=0, trample=False, armor=0, guard=0, extra=0):
    return C.Unit(uid, uid, power, toughness, damage, hedge, trample, power if lone is None else lone,
                  armor, guard, extra)


def snap(attackers, blockers, *, life=20, danger=None, attacker_life=30, attacker_danger=None, declared=True,
         held=(), crack=None, forced=()):
    danger = sum(u.power for u in attackers) if danger is None else danger
    crack = tuple(blockers) if crack is None else tuple(crack)
    attacker_danger = sum(u.power for u in crack) if attacker_danger is None else attacker_danger
    return C.Snapshot(tuple(attackers), tuple(forced), tuple(blockers), tuple(held), crack, life, attacker_life,
                      danger, attacker_danger, declared)


def every(s):
    return tuple(u.id for u in s.attackers)


# ---------------------------------------------------------------------------
# The puzzle file's block positions
# ---------------------------------------------------------------------------

BLOCKS = {
    # Spoofing Algo pumped to 11/1 attacks; Statistical Arb Clerk 1/2 or Risk Manager 1/4 kills it. Quant at 17.
    "finance-block-the-glass-cannon": (
        snap([unit("algo", 11, 1)], [unit("clerk", 1, 2), unit("risk", 1, 4, guard=1)], life=17),
        [{("clerk", "algo")}, {("risk", "algo")}], []),
    # Flash Crash Bot 5/1 (with its Derivative); Factor Model Analyst 1/2 or Correlation Trader 2/4 kills it.
    "finance-block-the-flash-crash-bot": (
        snap([unit("bot", 5, 1)], [unit("fma", 1, 2), unit("ct", 2, 4)], life=16),
        [{("fma", "bot")}, {("ct", "bot")}], []),
    # Latency Arbitrageur 3/2 and Retail Flow Chaser 1/2 attack; one Correlation Trader 2/4; Quant at 4.
    "finance-block-the-bigger-attacker": (
        snap([unit("la", 3, 2, extra=1), unit("rfc", 1, 2)], [unit("ct", 2, 4)], life=4),
        [{("ct", "la")}], []),
    # Market Maker 2/2 into Mean Reversion Bot 1/4 with 2 damage, at 20 Capital: take the 2.
    "finance-no-block-onto-a-hurt-wall": (
        snap([unit("mm", 2, 2)], [unit("mrb", 1, 4, 2)], life=20),
        None, [("mrb", "mm")]),
    # Spoofing Algo 2/1 and Retail Flow Chaser 1/2; Risk Manager 1/4 and Correlation Trader 2/4 kill both.
    "finance-block-what-you-can-kill": (
        snap([unit("spoof", 2, 1), unit("rfc", 1, 2)], [unit("risk", 1, 4, guard=1), unit("ct", 2, 4)], life=20),
        [{("risk", "spoof"), ("ct", "rfc")}], []),
    # Delta Hedger 5/4 (it takes 1 less from every hit) into a lone Clerk 1/2, at 20 Capital: no chump.
    "finance-no-chump-out-of-lethal-range": (
        snap([unit("dh", 5, 4, armor=1)], [unit("clerk", 1, 2)], life=20),
        None, [("clerk", "dh")]),
}


@pytest.mark.parametrize("position", sorted(BLOCKS))
def test_the_block_solver_plays_the_block_position(position):
    s, expect, avoid = BLOCKS[position]
    got = set(C.best_blocks(s, every(s)))
    if expect is not None:
        assert got in expect, got
    assert not any(pair in got for pair in avoid), got


# ---------------------------------------------------------------------------
# The puzzle file's attack positions
# ---------------------------------------------------------------------------

ATTACKS = {
    # Quant at 6 facing 7 power; Market Maker 2/2 alone into four untapped High Frequency Traders.
    "finance-no-lone-attack-into-four": (
        snap([unit("mm", 2, 2)], [unit("spoof", 2, 1, lone=5), unit("fcb", 2, 1, lone=5), unit("fra", 2, 1, lone=5),
                                  unit("rfc", 1, 2, lone=4)], life=30, attacker_life=6, declared=False),
        "mm"),
    # Front-Running Algo is 5/1 alone; Statistical Arb Clerk 1/2 blocks and kills it.
    "finance-no-alpha-into-a-blocker": (
        snap([unit("fra", 2, 1, lone=5)], [unit("clerk", 1, 2)], life=25, declared=False), "fra"),
    # Derivatives at 5 Capital with 3 Leverage (it loses 3 a turn); Quant keeps every Trader home.
    "finance-leverage-clock-hold-the-line": (
        snap([unit("ct", 2, 4), unit("risk", 1, 4, guard=1), unit("mm", 2, 2)],
             [unit("dh", 5, 4, armor=1), unit("uar", 4, 3)], life=5, danger=8, attacker_life=9, declared=False),
        "any"),
    # A lone Clerk 1/2 into Delta Hedger 5/4.
    "finance-no-lone-swing-into-a-wall": (
        snap([unit("clerk", 1, 2)], [unit("dh", 5, 4, armor=1)], life=20, attacker_life=20, declared=False),
        "clerk"),
}


@pytest.mark.parametrize("position", sorted(ATTACKS))
def test_the_attack_chooser_plays_the_attack_position(position):
    s, avoid = ATTACKS[position]
    best = C.rank_attacks(s)[0][0]
    assert (not best) if avoid == "any" else avoid not in best, best


def test_swinging_wide_into_one_blocker_is_among_the_listed_attacks():
    """Three 2/1s with Alpha Strike (5/1 alone) against one Risk Manager 1/4: the attack with all three is one
    the bot's port lists, and the planner's evaluation chooses."""
    s = snap([unit("spoof", 2, 1, lone=5), unit("fcb", 2, 1, lone=5), unit("fra", 2, 1, lone=5)],
             [unit("risk", 1, 4, guard=1)], life=20, declared=False)
    listed = [attack for attack, _ in C.rank_attacks(s) if attack][:ATTACK_CANDIDATES]
    assert ("spoof", "fcb", "fra") in listed, listed


# ---------------------------------------------------------------------------
# The model's rules
# ---------------------------------------------------------------------------

def test_a_lone_attacker_strikes_with_its_alpha_bonus_and_two_do_not():
    s = snap([unit("a", 2, 1, lone=5), unit("b", 2, 1, lone=5)], [], life=20, declared=False)
    assert C.resolve(s, ("a",), ()).through == 5
    assert C.resolve(s, ("a", "b"), ()).through == 4


def test_hedge_prevents_once_a_turn_and_armor_every_hit():
    hedged = unit("h", 0, 3, hedge=1)
    s = snap([unit("a", 3, 5), unit("b", 3, 5)], [hedged, replace(hedged, id="h2", name="h2")])
    out = C.resolve(s, ("a", "b"), (("h", "a"), ("h2", "b")))
    assert out.damage["h"] == 2 and "h" not in out.liquidated
    armored = snap([unit("a", 3, 5)], [unit("d", 0, 3, armor=1)])
    assert C.resolve(armored, ("a",), (("d", "a"),)).damage["d"] == 2


def test_only_trample_carries_blocked_damage_through():
    s = snap([unit("a", 6, 5)], [unit("b", 1, 2)])
    assert C.resolve(s, ("a",), (("b", "a"),)).through == 0
    t = snap([unit("a", 6, 5, trample=True)], [unit("b", 1, 2)])
    assert C.resolve(t, ("a",), (("b", "a"),)).through == 4


def test_a_trader_is_liquidated_the_moment_its_damage_reaches_its_toughness():
    """The engine's pipeline liquidates at once, so an attacker that died in an earlier fight no longer counts
    when a later one hits alone (Latency Arbitrageur's extra damage)."""
    s = snap([unit("x", 2, 2), unit("la", 3, 2, extra=1)], [unit("b", 2, 4)])
    out = C.resolve(s, ("x", "la"), (("b", "x"),))
    assert "x" in out.liquidated and out.through == 4
    both = C.resolve(s, ("x", "la"), ())
    assert both.through == 5


def test_damage_persists_into_the_model():
    s = snap([unit("a", 2, 3)], [unit("w", 1, 4, 2)])
    out = C.resolve(s, ("a",), (("w", "a"),))
    assert "w" in out.liquidated and out.damage["a"] == 1


def test_the_defender_is_not_left_to_die_when_a_block_saves_it():
    s = snap([unit("a", 5, 5), unit("b", 5, 5)], [unit("c", 1, 1)], life=6)
    blocks = C.best_blocks(s, every(s))
    assert C.resolve(s, every(s), blocks).defender_life > 0


def test_the_hungarian_assignment_takes_the_best_matching():
    assert C._assign([[3.0, 1.0], [2.0, 4.0]]) == [0, 1]
    assert C._assign([[5.0, 4.0], [5.0, -1.0]]) in ([1, 0], [0, None])
    assert C._assign([[None, -2.0]]) == [None]
