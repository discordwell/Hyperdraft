"""The Clankers combat model against the core (the differential, PLAN §1.6), and the block solver and attack chooser."""
from __future__ import annotations

import random
from collections import Counter

from src.ai.clankers import combat as C
from src.ai.clankers.port import PORT
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import enabled, game
from tests.cards.clankers.core_setup import build, seat

# Named here, not read from the registry, so CLK-5's MIRTH does not join the differential on the merged head.
DIFFERENTIAL_DECKS = ("CLAN_forge", "CLAN_ethos")


def core_combat(state: core.State, attackers, blocks, rng: random.Random) -> tuple[core.State, list[dict]]:
    """Apply an attack (from an attack decision) or blocks (from a block decision) and the confirms to a clone; answer
    a choice a host-attacks trigger asks with a random option. Return the clone and every event from the confirm on."""
    s = core.clone(state)
    events: list[dict] = []

    def do(action_id: str, kind: str) -> None:
        step = core.apply(s, core.Action(action_id, "", kind))
        assert step.ok, (action_id, step.reason)
        events.extend(step.events)

    if s.phase == core.ATTACK:
        for a in attackers:
            if a not in s.attackers:
                do(f"declare_attacker {a}", "declare_attacker")
        do("confirm_attack", "confirm_attack")
        while (p := core.pending(s)) is not None and p.kind == "choice":
            choice = rng.choice(core.legal_actions(s, p.seat))
            do(choice.id, "choose")
        if core.pending(s) is None or core.pending(s).kind != "block":
            return s, events
    for b, a in blocks:
        if s.blocks.get(a) != b:
            do(f"declare_blocker {b} >{a}", "declare_blocker")
    do("confirm_blocks", "confirm_blocks")
    return s, events


def random_blocks(snap: C.Snapshot, defender: str, attackers, rng: random.Random) -> tuple:
    """Random blocks for the open attackers: each takes a random free ready unit of the defender's, or none."""
    blocks = list(snap.blocks)
    used = {b for b, _ in blocks}
    blocked = {a for _, a in blocks}
    free = [u.id for u in snap.units if u.owner == defender and u.ready and u.id not in used]
    for a in attackers:
        if a in blocked or not free or rng.random() < 0.3:
            continue
        b = rng.choice(free)
        free.remove(b)
        blocks.append((b, a))
    return tuple(blocks)


def differential(games: int = 24, seed: int = 0) -> tuple[Counter, list]:
    """Model against core on every attack decision with a ready unit and every block decision with an open attacker
    and a ready blocker of `games` random games of the FORGE and ETHOS pairings (module docstring of `combat`)."""
    counts, faults = Counter(), []
    for i in range(games):
        g = game(seed + i)
        rng = random.Random(10_000 + seed + i)
        while (d := PORT.decision(g)) is not None:
            state = g.state
            if d.kind in ("attack", "block"):
                snap = C.snapshot(state)
                cases = []
                if d.kind == "attack":
                    ready = [u.id for u in snap.units if u.owner == d.seat and u.ready]
                    if ready:
                        counts["attack positions"] += 1
                        for _ in range(5):
                            subset = [o for o in ready if o in snap.attackers or rng.random() < 0.6]
                            cases.append((subset, random_blocks(snap, snap.other(d.seat), subset, rng)))
                else:
                    attackers, blockers = C._open(snap, d.seat)
                    if attackers and blockers:
                        counts["block positions"] += 1
                        cases.append((list(snap.attackers), C.best_blocks(snap, d.seat)))
                        cases += [(list(snap.attackers), random_blocks(snap, d.seat, snap.attackers, rng))
                                  for _ in range(5)]
                for attackers, blocks in cases:
                    after, events = core_combat(state, attackers, blocks, rng)
                    model = C.resolve(snap, attackers, blocks)
                    real = C.core_result(state, after, events)
                    counts["cases"] += 1
                    counts["armor"] += bool(real.armor)
                    counts["shields"] += bool(real.shields)
                    counts["cascade"] += any(state.objects[o].parts for o in real.destroyed
                                             if state.objects[o].host is None)
                    counts["attack trigger"] += snap.phase == core.ATTACK and any(
                        snap.unit(a).attack_power or snap.unit(a).attack_bonus for a in attackers)
                    if model != real:
                        faults.append((seed + i, state.turn, d.kind, attackers, blocks, model, real))
            assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    return counts, faults


def test_the_model_resolves_every_combat_as_the_core_does():
    counts, faults = differential()
    print(f"\ndifferential: {counts['attack positions'] + counts['block positions']} positions "
          f"({counts['attack positions']} attack, {counts['block positions']} block), {counts['cases']} cases; "
          f"with armor {counts['armor']}, shields {counts['shields']}, a cascade {counts['cascade']}, "
          f"an attack trigger's number {counts['attack trigger']}")
    assert not faults, faults[:3]
    assert counts["attack positions"] + counts["block positions"] >= 200
    assert min(counts[k] for k in ("armor", "cascade", "attack trigger")) > 0


def model_and_core(pos, attackers, blocks) -> tuple[C.CombatResult, C.CombatResult]:
    snap = C.snapshot(pos.state)
    after, events = core_combat(pos.state, attackers, blocks, random.Random(0))
    return C.resolve(snap, attackers, blocks), C.core_result(pos.state, after, events)


def test_shields_prevent_first_then_armor_in_object_id_order():
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Bulwark Frame", "counters": {core.COUNTER_SHIELD: 2},
                             "parts": ["Containment Lattice", "Logic Buffer"]}]), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Apex Hulk"]], [(pos["Bulwark Frame"], pos["Apex Hulk"])])
    assert model == real
    # 7 power: 2 stopped by the shields, then the Lattice stops 2 and the Buffer 3; nothing is marked.
    assert model.shields == ((pos["Bulwark Frame"], 2),)
    assert model.armor == {pos["Containment Lattice"], pos["Logic Buffer"]}
    assert dict(model.damage)[pos["Bulwark Frame"]] == 0 and not model.destroyed


def test_armor_that_exhausts_can_destroy_its_host_as_the_core_does():
    """CLK-3's pinned rule: Workshop Prototype with Thick Hide (2/6) blocks 5 power, takes 3, and is then a 2/3."""
    pos = build(seat(floor=["Heavy Assembly"]),
                seat(floor=[{"card": "Workshop Prototype", "parts": ["Thick Hide"]}]), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Heavy Assembly"]], [(pos["Workshop Prototype"], pos["Heavy Assembly"])])
    assert model == real and pos["Workshop Prototype"] in model.destroyed and pos["Thick Hide"] in model.destroyed


def test_every_hit_is_computed_before_any_is_dealt_so_a_dying_blocker_still_hits_back():
    pos = build(seat(floor=[{"card": "Ironclad Foreman", "damage": 2}]), seat(floor=["Bulwark Frame"]), turn=5,
                phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Ironclad Foreman"]], [(pos["Bulwark Frame"], pos["Ironclad Foreman"])])
    assert model == real and model.destroyed == {pos["Ironclad Foreman"]}  # the Frame's 3 meets 2 marked damage


def test_marked_damage_counts_and_a_cascade_takes_the_parts():
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Bulwark Frame", "damage": 2, "parts": ["Logic Lance", "Containment Lattice"]}]),
                turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Apex Hulk"]], [(pos["Bulwark Frame"], pos["Apex Hulk"])])
    assert model == real
    assert model.destroyed == {pos["Bulwark Frame"], pos["Logic Lance"], pos["Containment Lattice"]}


def test_an_attack_triggers_numbers_and_an_unblocked_hit_reach_the_core():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Foundry Bracer", "Anvil Drone"]}]),
                seat(integrity=20), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Heavy Assembly"]], [])
    # 5 + Bracer 1 + Drone 3 power, then the Bracer's +1 power and the Drone's +1 combat damage when it attacks.
    assert model == real and dict(model.cores)["p2"] == 20 - 11
