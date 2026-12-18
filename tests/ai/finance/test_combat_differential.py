"""The combat model against the engine (PLAN §1.6): on 210 seeded positions built in a real Finance game from
served Traders, ``combat.resolve`` gives what ``finance_actions.apply`` gives: who is liquidated, the damage on
every survivor, each seat's Capital and who lost.

Each position is the first seat's attack decision on turn 1 of a dealt game, with 1 to 4 Traders a side drawn
from the pool, ready, each with damage below its toughness and some with Leverage counters, and each seat's
Capital drawn from 3 to 30. It is played three ways, each on a fork, through ``finance_actions.apply``:
a random attack against random legal blocks; the same attack against ``best_blocks``; and the attack chooser's
best attack against ``best_blocks``. The model reads the position before the attack (``snapshot_of`` at the
attack decision), so it predicts Alpha Strike's bonus too. The engine takes every declaration the solvers make.

The pool is the served Traders whose combat the model sees: attacking alone unblocked and blocked by a vanilla
Trader, blocking a vanilla attacker, and attacking beside one, each resolves as ``resolve`` says. The served
Traders it leaves out are printed with the first difference found (``-s``), and the test fails when that list
changes without this file's ``LEFT_OUT`` changing with it.
"""
from __future__ import annotations

import random

import pytest

from src.ai.core.fork import fork
from src.ai.finance import combat as C
from src.cards.finance import FINANCE_CARDS, FINANCE_DECKS
from src.engine import finance_actions as A
from src.engine.queries import get_toughness
from src.engine.types import CardType, ZoneType
from tests.test_finance_actions import started

POSITIONS = 210
VANILLA = "Coupon Associate"  # 2/3; its Coupon gains Liquidity at its Pre-Market and does nothing in combat
LEFT_OUT: dict[str, str] = {}
"""Served Traders whose combat the model does not see, each with the reason (filled from the probe below)."""


def served_traders() -> list[str]:
    return sorted({cd.name for deck in FINANCE_DECKS.values() for cd in deck()
                   if CardType.FIN_TRADER in cd.characteristics.types})


@pytest.fixture(scope="module")
def table():
    """A dealt High Frequency game against Quant at the first seat's first main step: the base every position
    forks."""
    return started("FINA_high_frequency", "FINA_quant", 5)


def _put(game, seat, name, damage=0, leverage=0):
    cd = FINANCE_CARDS[name]
    obj = game.create_object(name=name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                             characteristics=cd.characteristics, card_def=cd)
    obj.state.summoning_sickness = False
    if leverage:
        obj.state.counters["leverage"] = leverage
    obj.state.damage = min(damage, max(0, int(get_toughness(obj, game.state) or 0) - 1))
    return obj.id


def _position(table, mine, theirs, lives=(30, 30), rng=None):
    """``table`` forked, with ``mine`` and ``theirs`` (names, or (name, damage, leverage)) on the board and the
    first seat at its attack decision."""
    game = fork(table)
    me, them = game.turn_manager.turn_order
    ids = {}
    for seat, cards in ((me, mine), (them, theirs)):
        ids[seat] = [_put(game, seat, *((c,) if isinstance(c, str) else c)) for c in cards]
    game.state.players[me].life, game.state.players[them].life = lives
    assert A.apply(game, A.FinAction("end", me)).ok
    assert A.decision(game) == A.FinDecision(me, "attack", 1)
    return game, me, them, ids


def _engine(game, me, them, attack, blocks) -> tuple:
    """(liquidated, damage on survivors, Capital of each seat, the defender lost) by the engine."""
    g = fork(game)
    units = set(attack) | {b for b, _ in blocks} | set(g.state.turn_data.get("fin_forced_attackers", []))
    result = A.apply(g, A.FinAction("attack", me, attackers=tuple(attack)))
    assert result.ok, result.reason
    if attack:
        assert A.decision(g).kind == "block"
        pairs = tuple((attacker, blocker) for blocker, attacker in blocks)
        result = A.apply(g, A.FinAction("block", them, blocks=pairs))
        assert result.ok, result.reason
    board = set(g.state.zones["battlefield"].objects)
    dead = frozenset(u for u in units if u not in board)
    damage = {u: g.state.objects[u].state.damage for u in sorted(units - dead)}
    lives = (g.state.players[me].life, g.state.players[them].life)
    return dead, damage, lives, g.state.players[them].has_lost


def _model(snap, game, me, them, attack, blocks) -> tuple:
    out = C.resolve(snap, tuple(attack), tuple(blocks))
    units = set(attack) | {b for b, _ in blocks} | set(snap.forced)
    damage = {u: out.damage.get(u, next(x.damage for x in snap.attackers + snap.blockers if x.id == u))
              for u in sorted(units - out.liquidated)}
    lives = (game.state.players[me].life, out.defender_life)
    return out.liquidated, damage, lives, out.defender_lost


def _random_blocks(rng, snap, attack):
    blockers = [u.id for u in snap.blockers]
    rng.shuffle(blockers)
    pairs = []
    for aid in attack:
        if blockers and rng.random() < 0.6:
            pairs.append((blockers.pop(), aid))
    return tuple(pairs)


def _differs(table, mine, theirs, attack_of, blocks_of) -> str:
    game, me, them, ids = _position(table, mine, theirs)
    snap = C.snapshot_of(game, me)
    attack, blocks = attack_of(ids[me], ids[them]), blocks_of(ids[me], ids[them])
    engine, model = _engine(game, me, them, attack, blocks), _model(snap, game, me, them, attack, blocks)
    return "" if engine == model else f"engine {engine[1:]} model {model[1:]}"


def pool_census(table) -> tuple[list[str], dict[str, str]]:
    """(the pool, the served Traders left out with the first difference found)."""
    pool, left = [], {}
    tries = (
        ("attacking alone, unblocked", lambda m: [m], lambda a, t: a[:1], lambda a, t: ()),
        ("attacking alone into a vanilla blocker", lambda m: [m], lambda a, t: a[:1], lambda a, t: ((t[0], a[0]),)),
        ("blocking a vanilla attacker", lambda m: [m], None, None),
        ("attacking beside a vanilla Trader", lambda m: [m, VANILLA], lambda a, t: a[:2], lambda a, t: ((t[0], a[0]),)),
    )
    for name in served_traders():
        why = ""
        for label, mine, attack_of, blocks_of in tries:
            if attack_of is None:  # the name blocks: the vanilla Trader attacks it
                why = _differs(table, [VANILLA], [name], lambda a, t: a[:1], lambda a, t: ((t[0], a[0]),))
            else:
                why = _differs(table, mine(name), [VANILLA], attack_of, blocks_of)
            if why:
                why = f"{label}: {why}"
                break
        if why:
            left[name] = why
        else:
            pool.append(name)
    return pool, left


@pytest.fixture(scope="module")
def pool(table):
    found, left = pool_census(table)
    print("\nLeft out of the pool:", *(f"{n}: {w}" for n, w in left.items()), sep="\n  ")
    return found, left


def test_the_traders_left_out_are_the_ones_named(pool):
    _found, left = pool
    assert set(left) == set(LEFT_OUT), sorted(left)


def _draw_side(rng, names, most=4):
    side = []
    for _ in range(rng.randint(1, most)):
        name = rng.choice(names)
        side.append((name, rng.randint(0, 3), rng.choice((0, 0, 0, 1, 2))))
    return side


def test_the_model_resolves_every_combat_as_the_engine(table, pool):
    names, _left = pool
    checked = {"random": 0, "solved blocks": 0, "chosen attack": 0}
    for seed in range(POSITIONS):
        rng = random.Random(seed)
        mine, theirs = _draw_side(rng, names), _draw_side(rng, names)
        game, me, them, ids = _position(table, mine, theirs, (rng.randint(3, 30), rng.randint(3, 30)))
        snap = C.snapshot_of(game, me)
        ready = [u.id for u in snap.attackers]
        attack = tuple(a for a in ready if rng.random() < 0.6) or tuple(ready[:1])
        ranked = C.rank_attacks(snap)
        best = ranked[0][0]
        for way, (atk, blocks) in (("random", (attack, _random_blocks(rng, snap, attack))),
                                   ("solved blocks", (attack, C.best_blocks(snap, attack))),
                                   ("chosen attack", (best, C.best_blocks(snap, best)))):
            engine = _engine(game, me, them, atk, blocks)
            model = _model(snap, game, me, them, atk, blocks)
            assert engine == model, (seed, way, mine, theirs, atk, blocks)
            checked[way] += 1
    print("\npositions checked:", checked)
    assert all(n == POSITIONS for n in checked.values())


def test_the_solvers_answer_an_11_against_11_board_within_a_second(table):
    """FIN-7's largest board: 11 ready attackers against 11 blockers. Read through ``tests/time_bounds.py``'s
    ``Meter`` (CPU ms converted to the reference machine), the worst of 5 tries."""
    from tests.time_bounds import Meter

    names = served_traders()
    rng = random.Random(11)
    worst = 0.0
    for _ in range(5):
        mine = [rng.choice(names) for _ in range(11)]
        theirs = [rng.choice(names) for _ in range(11)]
        game, me, them, ids = _position(table, mine, theirs)
        meter = Meter()
        with meter.part():
            snap = C.snapshot_of(game, me)
            ranked = C.rank_attacks(snap)
            C.block_candidates(snap, ranked[0][0] or tuple(u.id for u in snap.attackers))
        worst = max(worst, meter.reference_ms)
    print(f"\n11 against 11: the attack chooser and the block solver, worst of 5: {worst:.1f} ms on the reference machine")
    assert worst <= 1000.0
