"""The combat model against the engine's combat (PLAN §1.6; MTG-10 step 3).

Each position is built in a real MTG ``Game``: creatures made as
``tests/test_mtg_combat_rules.py``'s ``_creature`` makes them (or a served card
by its definition), declared through ``CombatManager.run_combat`` with sync
attack and block handlers, whose priority loops run the engine's state-based
check before, between and after the damage steps. The engine's result is then
compared with ``resolve(snapshot_of(game, attacker), attacks, blocks)``: the
creatures and planeswalkers that died, the damage on survivors, life, loyalty
and who lost. The legality the model reads is compared too: who can attack
(``_get_legal_attackers``), each block pair (``_block_refusal`` among
``_get_legal_blockers``) and each drawn assignment as a whole (``check_blocks``).

Each seed is played three ways: a random attack and random legal blocks; the
same attack against ``best_blocks``; and ``best_attack`` against its own reply.
The engine must accept every declaration the solvers make.

A served creature joins the pool only if its combat is one the model can see:
alone, its attack into a vanilla 2/2 and its block of a vanilla 2/2 resolve as
``resolve`` says, and so does a lifelink fight beside it on either side (which
catches a rule like Sunspine Lynx's "Players can't gain life", which the model
reads since MTG-11, as it reads Hired Claw's attack trigger).
"""
from __future__ import annotations

import asyncio
import random
from dataclasses import dataclass
from functools import lru_cache
from typing import Optional

import pytest

from src.ai.mtg.combat import (
    KEYWORDS,
    attack_is_legal,
    blocks_are_legal,
    may_block,
    plan_attack,
    plan_blocks,
    resolve,
    snapshot_of,
)
from src.cards import ALL_CARDS
from src.decks import load_deck
from src.decks.served import ALL_DECKS
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.planeswalker import get_loyalty
from src.engine.types import CardType, Characteristics, ZoneType

SEEDS = range(240)
WALKER = "Vivien Reid"
# Keywords outside the model's that change who may attack or block; the model reads them
# through can_attack and can_block.
OTHER_KEYWORDS = ("haste", "defender", "cant_block", "unblockable")

# The served creatures the model cannot see, and why. The test below derives this from the engine; a
# change on either side shows here. None since MTG-11, which models Hired Claw's attack trigger and Sunspine
# Lynx's "Players can't gain life".
LEFT_OUT: dict = {}


@dataclass(frozen=True)
class Spec:
    """A creature to place: a served card by name, or a synthetic creature."""
    card: Optional[str] = None
    power: int = 0
    toughness: int = 1
    keywords: tuple = ()
    mana_value: int = 0
    damage: int = 0
    tapped: bool = False
    sick: bool = False


@dataclass(frozen=True)
class Position:
    attacking: tuple            # Specs for the attacking player
    defending: tuple            # Specs for the defending player
    life: tuple = (20, 20)
    loyalty: Optional[int] = None  # a planeswalker for the defender, with this loyalty


# ---------------------------------------------------------------------------
# Building a position and running the engine's combat
# ---------------------------------------------------------------------------

def _place(game: Game, owner, spec: Spec):
    if spec.card:
        card_def = ALL_CARDS[spec.card]
        obj = game.create_object(name=card_def.name, owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
                                 characteristics=card_def.characteristics, card_def=card_def)
    else:
        obj = game.create_object(
            name=" ".join([f"{spec.power}/{spec.toughness}", *spec.keywords]), owner_id=owner.id,
            zone=ZoneType.BATTLEFIELD,
            characteristics=Characteristics(
                types={CardType.CREATURE}, power=spec.power, toughness=spec.toughness,
                abilities=[{"keyword": k} for k in spec.keywords],
                mana_cost=f"{{{spec.mana_value}}}" if spec.mana_value else None,
            ),
        )
    obj.entered_zone_at = game.state.turn_start_timestamp if spec.sick else -1
    obj.state.summoning_sickness = spec.sick
    obj.state.tapped = spec.tapped
    obj.state.damage = spec.damage
    return obj


def _build(position: Position):
    """The position as a Magic game in its attacker's turn: (game, attacker, defender, walker)."""
    game = Game()
    a, d = game.add_player("A"), game.add_player("D")
    state = game.state
    game.turn_manager.turn_state.active_player_id = state.active_player = a.id
    for player, life in zip((a, d), position.life):
        game.set_ai_player(player.id)
        player.life = life
        for _ in range(5):
            game.create_object(name="Land", owner_id=player.id, zone=ZoneType.LIBRARY,
                               characteristics=Characteristics(types={CardType.LAND}))
    state.turn_start_timestamp = state.next_timestamp()
    for player, specs in ((a, position.attacking), (d, position.defending)):
        for spec in specs:
            _place(game, player, spec)
    walker = None
    if position.loyalty is not None:
        card_def = ALL_CARDS[WALKER]
        walker = game.create_object(name=card_def.name, owner_id=d.id, zone=ZoneType.BATTLEFIELD,
                                    characteristics=card_def.characteristics, card_def=card_def)
        walker.entered_zone_at = -1
        walker.state.counters["loyalty"] = position.loyalty
    return game, a, d, walker


def _fight(game: Game, attacks: tuple, blocks: tuple) -> list:
    """Run the engine's combat on these declarations; the mismatches between what was
    declared and what the engine took."""
    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(x, t) for x, t in attacks])
    game.set_block_handler(lambda pid, declared, legal: [BlockDeclaration(b, x) for b, x in blocks])
    asyncio.run(game.combat_manager.run_combat())
    combat = game.combat_manager.combat_state
    problems = []
    took_attacks = tuple((x.attacker_id, x.defending_player_id) for x in combat.attackers)
    took_blocks = tuple((x.blocker_id, x.blocking_attacker_id) for x in combat.blockers)
    if took_attacks != tuple(attacks):
        problems.append(f"engine declared attacks {took_attacks}, not {attacks}")
    if took_blocks != tuple(blocks):
        problems.append(f"engine declared blocks {took_blocks}, not {blocks}")
    return problems


def _engine_result(game: Game, snapshot) -> dict:
    state = game.state

    def on(oid):
        return state.objects[oid].zone == ZoneType.BATTLEFIELD

    ids = [u.id for u in snapshot.units] + [pw for pw, _, _ in snapshot.planeswalkers]
    return {
        "dead": frozenset(i for i in ids if not on(i)),
        "damage": tuple((u.id, state.objects[u.id].state.damage) for u in snapshot.units
                        if on(u.id) and state.objects[u.id].state.damage),
        "life": tuple((p, state.players[p].life) for p, _ in snapshot.life),
        "loyalty": tuple((pw, get_loyalty(state.objects[pw])) for pw, _, _ in snapshot.planeswalkers if on(pw)),
        "lost": frozenset(p for p, player in state.players.items() if player.has_lost),
    }


def _model_result(outcome) -> dict:
    return {
        "dead": outcome.dead,
        "damage": outcome.damage,
        "life": outcome.life,
        "loyalty": tuple((pw, loy) for pw, loy in outcome.loyalty if pw not in outcome.dead),
        "lost": outcome.lost,
    }


def _names(game: Game, value):
    """``value`` with each id replaced by its name, for a readable failure."""
    state = game.state
    if isinstance(value, str):
        if value in state.objects:
            return state.objects[value].name
        return state.players[value].name if value in state.players else value
    if isinstance(value, (frozenset, set)):
        return sorted(str(_names(game, v)) for v in value)
    if isinstance(value, (tuple, list)):
        return tuple(_names(game, v) for v in value)
    return value


def _legality(game: Game, a, d, snapshot) -> list:
    """Who can attack, and each block pair, as the model reads them against the engine."""
    combat = game.combat_manager
    problems = []
    model_attackers = {u.id for u in snapshot.units if u.seat == a.id and u.can_attack}
    if model_attackers != set(combat._get_legal_attackers(a.id)):
        problems.append(f"can attack: model {_names(game, model_attackers)}, "
                        f"engine {_names(game, combat._get_legal_attackers(a.id))}")
    legal_blockers = set(combat._get_legal_blockers(d.id))
    for blocker in (u for u in snapshot.units if u.seat == d.id):
        for attacker in (u for u in snapshot.units if u.seat == a.id):
            engine = blocker.id in legal_blockers and combat._block_refusal(blocker.id, attacker.id, d.id) is None
            if may_block(snapshot, blocker, attacker) != engine:
                problems.append(f"{_names(game, blocker.id)} blocking {_names(game, attacker.id)}: "
                                f"model {not engine}, engine {engine}")
    return problems


def _compare(position: Position, attacks_of, blocks_of) -> list:
    """Build ``position``, declare ``attacks_of(...)`` and ``blocks_of(...)``, fight, compare.
    Each chooser takes (game, attacker, defender, walker, snapshot[, attacks])."""
    game, a, d, walker = _build(position)
    snapshot = snapshot_of(game, a.id)
    problems = _legality(game, a, d, snapshot)
    attacks = attacks_of(game, a, d, walker, snapshot)
    if not attack_is_legal(snapshot, attacks):
        problems.append(f"model calls the attack {_names(game, attacks)} illegal")
    blocks = blocks_of(game, a, d, walker, snapshot, attacks)
    accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(b, x) for b, x in blocks])
    if refused:
        problems.append(f"check_blocks refused {[reason for _, reason in refused]}")
    expected = _model_result(resolve(snapshot, attacks, blocks))
    problems += _fight(game, attacks, blocks)
    actual = _engine_result(game, snapshot)
    for key in expected:
        if expected[key] != actual[key]:
            problems.append(f"{key}: model {_names(game, expected[key])}, engine {_names(game, actual[key])}")
    return problems


# ---------------------------------------------------------------------------
# The served pool
# ---------------------------------------------------------------------------

VANILLA = Spec(power=2, toughness=2)
LINK_ATTACKER = Spec(power=3, toughness=3, keywords=("lifelink", "trample"))
LINK_BLOCKER = Spec(power=2, toughness=2, keywords=("lifelink",))


def _first_attacker(name: str):
    def attacks(game, a, d, walker, snapshot):
        mine = [u.id for u in snapshot.units if u.seat == a.id and u.can_attack and game.state.objects[u.id].name == name]
        return tuple((x, d.id) for x in mine[:1])
    return attacks


def _all_attack(game, a, d, walker, snapshot):
    return tuple((u.id, d.id) for u in snapshot.units if u.seat == a.id and u.can_attack
                 and game.state.objects[u.id].card_def is None)


def _block_with(name: Optional[str]):
    """Each attacker blocked by the fewest of the defender's creatures that make a legal block
    (one; two against menace), taken in order from those named ``name`` (synthetic ones when None)."""
    def blocks(game, a, d, walker, snapshot, attacks):
        out, used = [], set()
        for x, _ in attacks:
            able = [u.id for u in snapshot.units
                    if u.seat == d.id and u.id not in used and may_block(snapshot, u, snapshot.by_id[x])
                    and (game.state.objects[u.id].name == name if name else game.state.objects[u.id].card_def is None)]
            need = 2 if "menace" in snapshot.by_id[x].keywords else 1
            if len(able) >= need:
                out += [(b, x) for b in able[:need]]
                used.update(able[:need])
        return tuple(out)
    return blocks


def served_check(name: str) -> Optional[str]:
    """Why the model cannot see ``name``'s combat, or None."""
    spec = Spec(card=name)
    cases = {
        "its attack into a vanilla 2/2": (
            Position((spec,), (VANILLA, VANILLA)), _first_attacker(name), _block_with(None)),
        "its block of a vanilla 2/2": (Position((VANILLA,), (spec,)), _all_attack, _block_with(name)),
        "a lifelink fight beside it, attacking side": (
            Position((LINK_ATTACKER, spec), (LINK_BLOCKER,)), _all_attack, _block_with(None)),
        "a lifelink fight beside it, defending side": (
            Position((LINK_ATTACKER,), (LINK_BLOCKER, spec)), _all_attack, _block_with(None)),
    }
    for case, (position, attacks_of, blocks_of) in cases.items():
        problems = _compare(position, attacks_of, blocks_of)
        if problems:
            return f"{case}: {'; '.join(problems)}"
    return None


@lru_cache(maxsize=None)
def served_pool() -> tuple:
    """(the served creatures in the pool, {left out: why})."""
    names = sorted({cd.name for deck in ALL_DECKS.values() for cd in load_deck(ALL_CARDS, deck)
                    if CardType.CREATURE in cd.characteristics.types})
    checked = {name: served_check(name) for name in names}
    return tuple(n for n, why in checked.items() if why is None), {n: why for n, why in checked.items() if why}


def test_the_served_pool_leaves_out_only_the_creatures_named():
    pool, left_out = served_pool()
    assert set(left_out) == set(LEFT_OUT), left_out
    assert len(pool) >= 20, pool


# ---------------------------------------------------------------------------
# The seeded positions
# ---------------------------------------------------------------------------

def _creature(rng: random.Random, served: tuple, taken: set) -> Spec:
    tapped, sick = rng.random() < 0.1, rng.random() < 0.15
    if served and rng.random() < 0.3:
        name = rng.choice(served)
        card = ALL_CARDS[name].characteristics
        if not ("Legendary" in card.supertypes and name in taken):
            taken.add(name)
            toughness = card.toughness or 1
            damage = rng.randint(0, toughness - 1) if rng.random() < 0.3 else 0
            return Spec(card=name, damage=damage, tapped=tapped, sick=sick)
    toughness = rng.randint(1, 6)
    keywords = tuple(k for k in sorted(KEYWORDS) if rng.random() < 0.12)  # sorted: a set's order follows the hash seed
    keywords += tuple(k for k in OTHER_KEYWORDS if rng.random() < 0.05)
    return Spec(power=rng.randint(0, 6), toughness=toughness, keywords=keywords, mana_value=rng.randint(0, 6),
                damage=rng.randint(0, toughness - 1) if rng.random() < 0.3 else 0, tapped=tapped, sick=sick)


def position_for(seed: int) -> Position:
    rng = random.Random(seed)
    served = served_pool()[0]
    sides = []
    for _ in range(2):
        taken: set = set()
        sides.append(tuple(_creature(rng, served, taken) for _ in range(rng.randint(0, 6))))
    life = (rng.randint(1, 20), rng.randint(1, 20))
    loyalty = rng.randint(1, 6) if rng.random() < 0.3 else None
    return Position(sides[0], sides[1], life, loyalty)


def _random_attack(seed: int):
    def attacks(game, a, d, walker, snapshot):
        rng = random.Random(seed * 7919 + 1)
        targets = [d.id] + ([walker.id] if walker else [])
        return tuple((x, rng.choice(targets)) for x in game.combat_manager._get_legal_attackers(a.id)
                     if rng.random() < 0.6)
    return attacks


def _random_blocks(seed: int, verdicts: list):
    """Blocks drawn until ``check_blocks`` accepts one whole; each draw's verdict from the
    model and the engine goes in ``verdicts``."""
    def blocks(game, a, d, walker, snapshot, attacks):
        rng = random.Random(seed * 7919 + 2)
        attacking = [x for x, _ in attacks]
        legal = game.combat_manager._get_legal_blockers(d.id)
        for _ in range(20):
            pairs = [(b, rng.choice(attacking)) for b in legal if attacking and rng.random() < 0.6]
            rng.shuffle(pairs)
            _accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(b, x) for b, x in pairs])
            verdicts.append((blocks_are_legal(snapshot, attacks, tuple(pairs)), not refused, _names(game, pairs)))
            if not refused:
                return tuple(pairs)
        return ()
    return blocks


def _solver_blocks(game, a, d, walker, snapshot, attacks):
    return plan_blocks(snapshot, attacks).blocks


def _solver_attack(chosen: dict):
    def attacks(game, a, d, walker, snapshot):
        plan = plan_attack(snapshot)
        chosen["plan"] = plan
        return plan.attacks
    return attacks


@pytest.mark.parametrize("seed", SEEDS)
def test_resolve_equals_the_engine_on_a_random_attack_and_random_blocks(seed):
    verdicts: list = []
    problems = _compare(position_for(seed), _random_attack(seed), _random_blocks(seed, verdicts))
    problems += [f"blocks {pairs}: model legal {model}, engine legal {engine}"
                 for model, engine, pairs in verdicts if model != engine]
    assert not problems, problems


@pytest.mark.parametrize("seed", SEEDS)
def test_the_engine_takes_best_blocks_and_resolve_equals_it(seed):
    problems = _compare(position_for(seed), _random_attack(seed), _solver_blocks)
    assert not problems, problems


@pytest.mark.parametrize("seed", SEEDS)
def test_the_engine_takes_best_attack_and_its_reply_and_resolve_equals_it(seed):
    chosen: dict = {}
    problems = _compare(position_for(seed), _solver_attack(chosen),
                        lambda game, a, d, walker, snapshot, attacks: chosen["plan"].blocks)
    assert not problems, problems


# ---------------------------------------------------------------------------
# Step 0's cases, and the edges between the damage steps
# ---------------------------------------------------------------------------

def _s(power: int, toughness: int, *keywords: str) -> Spec:
    return Spec(power=power, toughness=toughness, keywords=keywords)


# Each case: the position, its attacks as (attacking creature's index, "player" or "walker"),
# its blocks as (defending creature's index, attacking creature's index) in declaration order,
# and what the engine does (the brief's table, settled by MTG-10's step-0 probe).
TABLE = {
    "a 4/4 blocked by two 2/2s, no trample": (
        Position((_s(4, 4),), (_s(2, 2), _s(2, 2))), [(0, "player")], [(0, 0), (1, 0)],
        "dies ['2/2', '2/2', '4/4']; life A 20 D 20"),
    "a 5/5 trampler blocked by a 1/1": (
        Position((_s(5, 5, "trample"),), (_s(1, 1),)), [(0, "player")], [(0, 0)],
        "dies ['1/1']; life A 20 D 16"),
    "a 3/3 trampler with deathtouch blocked by a 2/2 and a 2/2": (
        Position((_s(3, 3, "trample", "deathtouch"),), (_s(2, 2), _s(2, 2))), [(0, "player")], [(0, 0), (1, 0)],
        "dies ['2/2', '2/2', '3/3 trample deathtouch']; life A 20 D 19"),
    "a 2/2 first striker blocked by a 2/2": (
        Position((_s(2, 2, "first_strike"),), (_s(2, 2),)), [(0, "player")], [(0, 0)],
        "dies ['2/2']; life A 20 D 20"),
    "a 2/2 double striker unblocked": (
        Position((_s(2, 2, "double_strike"),), ()), [(0, "player")], [],
        "dies []; life A 20 D 16"),
    "a double striker whose blocker died in the first-strike step": (
        Position((_s(2, 2, "double_strike"),), (_s(2, 2),)), [(0, "player")], [(0, 0)],
        "dies ['2/2']; life A 20 D 20"),
    "a 1/1 deathtouch blocker on a 5/5": (
        Position((_s(5, 5),), (_s(1, 1, "deathtouch"),)), [(0, "player")], [(0, 0)],
        "dies ['1/1 deathtouch', '5/5']; life A 20 D 20"),
    "an indestructible 2/2 dealt 5": (
        Position((_s(2, 2, "indestructible"),), (_s(5, 5),)), [(0, "player")], [(0, 0)],
        "dies []; life A 20 D 20"),
    "an indestructible 2/2 dealt damage by deathtouch": (
        Position((_s(2, 2, "indestructible"),), (_s(1, 1, "deathtouch"),)), [(0, "player")], [(0, 0)],
        "dies ['1/1 deathtouch']; life A 20 D 20"),
    "a 2/2 lifelink blocker dealt lethal by a 3/3": (
        Position((_s(3, 3),), (_s(2, 2, "lifelink"),)), [(0, "player")], [(0, 0)],
        "dies ['2/2 lifelink']; life A 20 D 22"),
    "an unblocked 3/3 lifelink attacking a planeswalker with 4 loyalty": (
        Position((_s(3, 3, "lifelink"),), (), loyalty=4), [(0, "walker")], [],
        "dies []; life A 23 D 20; loyalty 1"),
    "a planeswalker dead after first strike takes nothing more, and its lifelink attacker gains nothing": (
        Position((_s(2, 2, "first_strike"), _s(3, 3, "lifelink")), (), loyalty=2), [(0, "walker"), (1, "walker")], [],
        "dies ['Vivien Reid']; life A 20 D 20"),
    "a lifelink hit at a planeswalker another attacker took to 0 in the same step gains its life": (
        Position((_s(3, 3), _s(2, 2, "lifelink")), (), loyalty=3), [(0, "walker"), (1, "walker")], [],
        "dies ['Vivien Reid']; life A 22 D 20"),
    "declared first, the lifelink hit lands before the planeswalker dies": (
        Position((_s(3, 3), _s(2, 2, "lifelink")), (), loyalty=3), [(1, "walker"), (0, "walker")], [],
        "dies ['Vivien Reid']; life A 22 D 20"),
    "Hired Claw's attack deals 1 to the defender as it attacks, then its combat damage": (
        Position((Spec(card="Hired Claw"),), ()), [(0, "player")], [],
        "dies []; life A 20 D 18"),
    "a Lizard's attack sets off the Hired Claw that stays home too": (
        Position((Spec(card="Hired Claw"), Spec(card="Hired Claw")), ()), [(0, "player")], [],
        "dies []; life A 20 D 17"),
    "Hired Claw's trigger takes the defender to 0 before combat damage": (
        Position((Spec(card="Hired Claw"), _s(0, 1, "lifelink")), (_s(2, 2, "lifelink"),), life=(20, 1)),
        [(0, "player")], [(0, 0)],
        "dies ['Hired Claw']; life A 20 D 2; lost ['D']"),
    "a lifelink hit beside a Sunspine Lynx gains nothing": (
        Position((_s(3, 3, "lifelink"), Spec(card="Sunspine Lynx")), (_s(2, 2, "lifelink"),)),
        [(0, "player")], [(0, 0)],
        "dies ['2/2 lifelink']; life A 20 D 20"),
    "a Sunspine Lynx killed in the first-strike step lets the regular step's lifelink gain": (
        Position((Spec(card="Sunspine Lynx"), _s(2, 2, "lifelink")), (_s(4, 4, "first_strike"),)),
        [(0, "player"), (1, "player")], [(0, 0)],
        "dies ['Sunspine Lynx']; life A 22 D 18"),
    "a trampler's excess goes to the planeswalker it attacks": (
        Position((_s(5, 5, "trample"),), (_s(2, 2),), loyalty=4), [(0, "walker")], [(0, 0)],
        "dies ['2/2']; life A 20 D 20; loyalty 1"),
    "a player at 0 after first strike has lost, though lifelink then gains": (
        Position((_s(3, 3, "first_strike"), _s(2, 2)), (_s(2, 2, "lifelink"),), life=(20, 3)),
        [(0, "player"), (1, "player")], [(0, 1)],
        "dies ['2/2', '2/2 lifelink']; life A 20 D 2; lost ['D']"),
    "a double-strike trampler gives an indestructible blocker nothing more in the regular step": (
        Position((_s(3, 3, "double_strike", "trample"),), (_s(0, 2, "indestructible"),)), [(0, "player")], [(0, 0)],
        "dies []; life A 20 D 16"),
}


def _by_index(attack_pairs, block_pairs):
    def attacks(game, a, d, walker, snapshot):
        mine = [u.id for u in snapshot.units if u.seat == a.id]
        return tuple((mine[i], walker.id if where == "walker" else d.id) for i, where in attack_pairs)

    def blocks(game, a, d, walker, snapshot, attacks):
        mine = [u.id for u in snapshot.units if u.seat == a.id]
        theirs = [u.id for u in snapshot.units if u.seat == d.id]
        return tuple((theirs[b], mine[x]) for b, x in block_pairs)
    return attacks, blocks


def _summary(game: Game, a, d, walker) -> str:
    state = game.state
    dead = sorted(o.name for o in state.objects.values()
                  if o.zone == ZoneType.GRAVEYARD and (CardType.CREATURE in o.characteristics.types or o is walker))
    out = f"dies {dead}; life A {a.life} D {d.life}"
    if walker is not None and walker.zone == ZoneType.BATTLEFIELD:
        out += f"; loyalty {get_loyalty(walker)}"
    lost = [p.name for p in (a, d) if p.has_lost]
    return out + (f"; lost {lost}" if lost else "")


@pytest.mark.parametrize("case", list(TABLE))
def test_step_zero_case_resolves_as_the_engine_does(case):
    position, attack_pairs, block_pairs, engine_does = TABLE[case]
    attacks_of, blocks_of = _by_index(attack_pairs, block_pairs)
    seen = {}

    def keep(game, a, d, walker, snapshot, attacks):
        seen["game"] = (game, a, d, walker)
        return blocks_of(game, a, d, walker, snapshot, attacks)

    problems = _compare(position, attacks_of, keep)
    assert not problems, problems
    assert _summary(*seen["game"]) == engine_does


def test_a_lone_blocker_on_a_menace_attacker_is_refused_by_both():
    game, a, d, _ = _build(Position((_s(2, 2, "menace"),), (_s(1, 1),)))
    snapshot = snapshot_of(game, a.id)
    menacer, lone = (u.id for u in snapshot.units)
    _accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(lone, menacer)])
    assert refused and not blocks_are_legal(snapshot, ((menacer, d.id),), ((lone, menacer),))


def test_a_shadow_blocker_on_an_attacker_without_shadow_is_refused_by_both():
    game, a, d, _ = _build(Position((_s(2, 2), _s(2, 2, "shadow")), (_s(2, 2, "shadow"),)))
    snapshot = snapshot_of(game, a.id)
    plain, shadowed, blocker = snapshot.units
    refusal = game.combat_manager._block_refusal
    assert (may_block(snapshot, blocker, plain), refusal(blocker.id, plain.id, d.id) is None) == (False, False)
    assert (may_block(snapshot, blocker, shadowed), refusal(blocker.id, shadowed.id, d.id) is None) == (True, True)
    _accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(blocker.id, plain.id)])
    assert refused and not blocks_are_legal(snapshot, ((plain.id, d.id),), ((blocker.id, plain.id),))


def test_a_flyer_is_blocked_by_reach_and_not_from_the_ground_by_both():
    game, a, d, _ = _build(Position((_s(2, 2, "flying"),), (_s(2, 2), _s(2, 2, "reach"))))
    snapshot = snapshot_of(game, a.id)
    flyer, ground, reach = snapshot.units
    refusal = game.combat_manager._block_refusal
    assert (may_block(snapshot, ground, flyer), refusal(ground.id, flyer.id, d.id) is None) == (False, False)
    assert (may_block(snapshot, reach, flyer), refusal(reach.id, flyer.id, d.id) is None) == (True, True)
