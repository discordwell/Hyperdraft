"""The fight as the bot and the board's forecast work it out (`src/ai/mtg/combat.py`) is the fight the engine then has.

The rules of the fight themselves are shown in `tests/test_magic_rules.py`; here drawn boards are fought both ways."""
from __future__ import annotations

import asyncio
import random

from src.ai.mtg.combat import (
    KEYWORDS, Snapshot, Unit, attack_is_legal, blocks_are_legal, may_block, plan_attack, plan_blocks, resolve, snapshot_of,
)
from src.ai.mtg.worth import BLIND
from src.cards.mtg import CARDS
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.planeswalker import get_loyalty
from src.engine.types import CardType, Characteristics, ZoneType

CREATURES = sorted(c.name for c in CARDS.values() if CardType.CREATURE in c.characteristics.types)
WORDS = sorted(KEYWORDS) + ["haste", "defender", "cant_block"]


def board(rng: random.Random):
    """A game in its attacker's turn, up to five creatures a side, half of them drawn and half the cards of the decks."""
    game = Game()
    seats = [game.add_player(name) for name in "AD"]
    state = game.state
    game.turn_manager.turn_state.active_player_id = state.active_player = seats[0].id
    state.turn_start_timestamp = state.next_timestamp()

    def put(owner, definition, name: str, characteristics, zone=ZoneType.BATTLEFIELD):
        made = game.create_object(name=name, owner_id=owner.id, zone=zone, characteristics=characteristics, card_def=definition)
        made.entered_zone_at = -1
        return made
    for owner in seats:
        game.set_ai_player(owner.id)
        owner.life = rng.randint(1, 20)
        for _ in range(4):
            put(owner, CARDS["Swamp"], "Swamp", CARDS["Swamp"].characteristics, ZoneType.LIBRARY)
        for name in rng.sample(CREATURES, rng.randint(0, 2)):
            put(owner, CARDS[name], name, CARDS[name].characteristics)
        for _ in range(rng.randint(0, 3)):
            words = [w for w in WORDS if rng.random() < 0.12]
            power, toughness = rng.randint(0, 6), rng.randint(1, 6)
            made = put(owner, None, f"{power}/{toughness} {' '.join(words)}",
                       Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness, abilities=[{"keyword": w} for w in words]))
            made.state.damage, made.state.tapped = rng.randint(0, toughness - 1) if rng.random() < 0.3 else 0, rng.random() < 0.1
            made.entered_zone_at = state.turn_start_timestamp if rng.random() < 0.15 else -1
            made.state.summoning_sickness = made.entered_zone_at != -1
    if rng.random() < 0.3:
        put(seats[1], CARDS["Vivien Reid"], "Vivien Reid", CARDS["Vivien Reid"].characteristics).state.counters["loyalty"] = rng.randint(1, 6)
    return game, seats[0].id, seats[1].id


def unlike(seed: int, plans: bool) -> list[str]:
    """Where the model and the engine differ over one drawn board: who may attack and block, and what comes of the fight."""
    rng = random.Random(seed)
    game, me, foe = board(rng)
    state, fighting, seen, wrong = game.state, game.combat_manager, snapshot_of(game, me), []
    walkers = [w for w, _, _ in seen.planeswalkers]
    able, may = fighting._get_legal_attackers(me), fighting._get_legal_blockers(foe)
    mine, theirs = ([u for u in seen.units if u.seat == seat] for seat in (me, foe))
    if {u.id for u in mine if u.can_attack} != set(able):
        wrong.append("who may attack")
    for b in theirs:
        for a in mine:
            if may_block(seen, b, a) != (b.id in may and fighting._block_refusal(b.id, a.id, foe) is None):
                wrong.append(f"{state.objects[b.id].name} before {state.objects[a.id].name}")
    plan = plan_attack(seen) if plans else None
    attacks = plan.attacks if plan else tuple((a, rng.choice([foe, *walkers])) for a in able if rng.random() < 0.7)
    blocks = plan.blocks if plan else plan_blocks(seen, attacks).blocks if rng.random() < 0.3 else tuple((b, rng.choice(attacks)[0]) for b in may if attacks and rng.random() < 0.6)
    refused = fighting.check_blocks(foe, [BlockDeclaration(b, a) for b, a in blocks])[1]
    if not attack_is_legal(seen, attacks) or blocks_are_legal(seen, attacks, blocks) == bool(refused):
        wrong.append("which blocks may be declared")
    if refused:
        blocks = ()
    said = resolve(seen, attacks, blocks)
    game.set_attack_handler(lambda seat, legal: [AttackDeclaration(a, at) for a, at in attacks])
    game.set_block_handler(lambda seat, declared, legal: [BlockDeclaration(b, a) for b, a in blocks])
    asyncio.run(fighting.run_combat())
    there = {i for i, o in state.objects.items() if o.zone == ZoneType.BATTLEFIELD}
    came = {
        "who dies": (said.dead, frozenset(i for i in [u.id for u in seen.units] + walkers if i not in there)),
        "damage": (dict(said.damage), {u.id: state.objects[u.id].state.damage for u in seen.units if u.id in there and state.objects[u.id].state.damage}),
        "life": (dict(said.life), {seat: state.players[seat].life for seat in (me, foe)}),
        "loyalty": ({w: n for w, n in said.loyalty if w not in said.dead}, {w: get_loyalty(state.objects[w]) for w in walkers if w in there}),
        "who lost": (said.lost, frozenset(seat for seat in (me, foe) if state.players[seat].has_lost)),
    }
    return wrong + [f"{what}: said {ours}, came {theirs}" for what, (ours, theirs) in came.items() if ours != theirs]


# The forecast on the board, "who dies" at an attacker and each choice of the bot rest on it.
def test_the_fight_is_worked_out_as_the_engine_has_it():
    assert {seed: wrong for seed in range(240) if (wrong := unlike(seed, plans=seed % 3 == 0))} == {}


def fought(attacks, *units, walkers=()):
    return plan_blocks(Snapshot("A", "D", units, (("A", 20), ("D", 20)), walkers), attacks)


BIG = Unit("big", "A", 5, 5, 0, frozenset(), True, True, 10.0)
SMALL = Unit("small", "D", 1, 1, 0, frozenset(), True, True, 2.0)


# No chump was tried when only a planeswalker was attacked, and it died; one that the attack cannot kill is not chumped for.
def test_a_creature_is_given_for_a_planeswalker_that_would_die():
    assert fought((("big", "pw"),), BIG, SMALL, walkers=(("pw", "D", 5),)).blocks == (("small", "big"),)
    assert fought((("big", "pw"),), BIG, SMALL, walkers=(("pw", "D", 6),)).blocks == ()


# A planeswalker returned to the hand after the attack was declared stopped the bot, and with it the match.
def test_an_attack_on_a_planeswalker_that_has_left_strikes_nobody():
    assert dict(fought((("big", "gone"),), BIG, SMALL).outcome.life) == {"A": 20, "D": 20}


def test_whoever_does_not_look_at_the_strike_back_does_not_fear_it_either():
    """Regular cast Craterhoof Behemoth, eight power with trample before one small creature, and stayed at home: the strike
    back, which it is not to see, was held against every attack and not against staying (2026-12-28)."""
    hoof, elves = Unit("hoof", "A", 8, 8, 0, frozenset({"trample"}), True, True, 10.0), Unit("elves", "D", 1, 1, 0, frozenset(), False, True, 2.0)
    wall = Unit("wall", "D", 7, 7, 0, frozenset({"menace"}), False, False, 13.0)
    assert plan_attack(Snapshot("A", "D", (hoof, elves, wall), (("A", 14), ("D", 20)), ()), BLIND).attacks == (("hoof", "D"),)
